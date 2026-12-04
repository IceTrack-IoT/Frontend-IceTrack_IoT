import {
  computed,
  type DestroyRef,
  inject,
  Injectable,
  signal,
  type WritableSignal,
} from '@angular/core';
import { finalize, Observable, Subscription } from 'rxjs';
import type { ThresholdChangeRequest } from '@assets/domain/model/threshold-change-request.entity';
import { ThresholdChangeRequestStatus } from '@assets/domain/value-objects/threshold-change-request-status';
import { type AssetsFailure, toAssetsFailure } from '@assets/application/contracts/assets-error';
import type { ThresholdChangeRequestPage } from '@assets/application/contracts/threshold-change-request-page';
import { AssetsStore } from '@assets/application/assets-store';
import { ApproveThresholdChangeUseCase } from '@assets/application/use-cases/approve-threshold-change.use-case';
import { LoadThresholdChangeRequestUseCase } from '@assets/application/use-cases/load-threshold-change-request.use-case';
import { LoadThresholdChangeRequestsUseCase } from '@assets/application/use-cases/load-threshold-change-requests.use-case';
import { RejectThresholdChangeUseCase } from '@assets/application/use-cases/reject-threshold-change.use-case';

/** The number of requests per page of the history of an equipment item. */
export const THRESHOLD_CHANGE_HISTORY_PAGE_SIZE = 5;

/** The decisions the owner takes on a pending threshold change request. */
export type ThresholdChangeDecision = 'approve' | 'reject';

/** The outcome of the last decision, until it is cleared. */
export interface ThresholdChangeDecisionState {
  readonly action: ThresholdChangeDecision;
  readonly status: 'pending' | 'succeeded' | 'failed';
  readonly failure: AssetsFailure | null;
  /**
   * The request as it stands after the decision: the decided one when it succeeded or, when it was refused
   * because the request had been resolved meanwhile, the request read again; null until known.
   */
  readonly request: ThresholdChangeRequest | null;
}

/** The state of an asynchronous read: its data, whether it is in progress and why it last failed. */
interface ReadState<T> {
  readonly value: WritableSignal<T>;
  readonly loading: WritableSignal<boolean>;
  readonly failure: WritableSignal<AssetsFailure | null>;
}

function readState<T>(initial: T): ReadState<T> {
  return {
    value: signal(initial),
    loading: signal(false),
    failure: signal<AssetsFailure | null>(null),
  };
}

function resetReadState<T>(state: ReadState<T>, initial: T): void {
  state.value.set(initial);
  state.loading.set(false);
  state.failure.set(null);
}

/** Failures meaning the request was resolved or changed meanwhile and must be read again. */
const STALE_REQUEST_FAILURES: ReadonlySet<AssetsFailure> = new Set([
  'INVALID_STATUS_TRANSITION',
  'CONCURRENT_MODIFICATION_CONFLICT',
  'NOT_FOUND',
]);

/**
 * Threshold Change Request Store manages the technicians' threshold change requests of the equipment shown
 * in the detail: the pending one, which the owner approves or rejects, and the paged history of every
 * request made on it.
 *
 * It holds signal-based state only and delegates every operation to Assets Management use cases. An
 * approval changes the threshold and the versions of the equipment, so the equipment is read again through
 * the Assets Store. When a decision is refused because the request was resolved meanwhile, the request is
 * read again so its current status can be shown. Once the owner session ends, every operation in progress
 * stops and everything is discarded.
 */
@Injectable({
  providedIn: 'root',
})
export class ThresholdChangeRequestStore {
  private readonly assetsStore = inject(AssetsStore);
  private readonly loadRequestsUseCase = inject(LoadThresholdChangeRequestsUseCase);
  private readonly loadRequestUseCase = inject(LoadThresholdChangeRequestUseCase);
  private readonly approveUseCase = inject(ApproveThresholdChangeUseCase);
  private readonly rejectUseCase = inject(RejectThresholdChangeUseCase);

  private readonly equipmentIdSignal = signal<number | null>(null);
  /** The equipment whose requests are loaded, or null while none is. */
  readonly equipmentId = this.equipmentIdSignal.asReadonly();

  private readonly pendingState = readState<ThresholdChangeRequest | null | undefined>(undefined);
  /** The pending request of the equipment: null when there is none, undefined until it is known. */
  readonly pendingRequest = this.pendingState.value.asReadonly();
  readonly pendingLoading = this.pendingState.loading.asReadonly();
  readonly pendingFailure = this.pendingState.failure.asReadonly();

  private readonly historyState = readState<ThresholdChangeRequestPage | null>(null);
  /** The current page of the history of the equipment, or null until one is loaded. */
  readonly historyPage = this.historyState.value.asReadonly();
  readonly historyLoading = this.historyState.loading.asReadonly();
  readonly historyFailure = this.historyState.failure.asReadonly();

  private readonly decisionSignal = signal<ThresholdChangeDecisionState | null>(null);
  readonly decisionState = this.decisionSignal.asReadonly();
  readonly decisionPending = computed(() => this.decisionSignal()?.status === 'pending');

  private pendingSubscription: Subscription | null = null;
  private historySubscription: Subscription | null = null;
  /** Every read and write of the session in progress, stopped when the session ends. */
  private sessionWork = new Subscription();
  private retainedSession: DestroyRef | null = null;

  /**
   * Keeps the loaded state until the owner session ends; then every operation in progress stops and the
   * state is discarded, so nothing reaches the next session.
   * @param session - The lifetime of the owner session.
   */
  retain(session: DestroyRef): void {
    if (this.retainedSession === session) {
      return;
    }
    this.retainedSession = session;
    session.onDestroy(() => {
      if (this.retainedSession === session) {
        this.retainedSession = null;
        this.release();
      }
    });
  }

  /**
   * Loads the pending request and the first page of the history of an equipment item. The requests of
   * another equipment item are discarded first, so they are never shown as this one's.
   * @param equipmentId - The identifier of the equipment.
   */
  load(equipmentId: number): void {
    if (this.equipmentIdSignal() !== equipmentId) {
      this.equipmentIdSignal.set(equipmentId);
      resetReadState(this.pendingState, undefined);
      resetReadState(this.historyState, null);
      this.decisionSignal.set(null);
    }
    this.loadPending();
    this.loadHistory(0);
  }

  /**
   * Reads the pending request and the current page of the history again, for example after the owner
   * changed the threshold directly, which supersedes the pending request.
   */
  refresh(): void {
    this.loadPending();
    this.loadHistory(this.historyState.value()?.page ?? 0);
  }

  /**
   * Loads the pending request of the equipment, keeping the one in memory until the answer arrives.
   */
  loadPending(): void {
    const equipmentId = this.equipmentIdSignal();
    if (equipmentId === null) {
      return;
    }
    this.pendingSubscription?.unsubscribe();
    this.pendingSubscription = this.run(
      this.loadRequestsUseCase.execute({
        equipmentId,
        statuses: [ThresholdChangeRequestStatus.PENDING],
        page: 0,
        size: 1,
      }),
      this.pendingState,
      (page) => this.pendingState.value.set(page.items[0] ?? null),
    );
  }

  /**
   * Loads a page of the history of the equipment. A newer load supersedes one still in progress.
   * @param page - The zero-based page index.
   */
  loadHistory(page: number): void {
    const equipmentId = this.equipmentIdSignal();
    if (equipmentId === null) {
      return;
    }
    this.historySubscription?.unsubscribe();
    this.historySubscription = this.run(
      this.loadRequestsUseCase.execute({
        equipmentId,
        statuses: [],
        page,
        size: THRESHOLD_CHANGE_HISTORY_PAGE_SIZE,
      }),
      this.historyState,
      (result) => this.historyState.value.set(result),
    );
  }

  /**
   * Approves the pending request, then reads the equipment again, whose threshold, configuration version
   * and concurrency version changed. Ignored without a pending request or while a decision is pending.
   */
  approve(): void {
    const request = this.pendingState.value();
    if (request) {
      this.decide('approve', request, this.approveUseCase.execute(request.id));
    }
  }

  /**
   * Rejects the pending request. Ignored without a pending request or while a decision is pending.
   * @param reason - Why the owner rejects it, not blank and up to 500 characters.
   */
  reject(reason: string): void {
    const request = this.pendingState.value();
    if (request) {
      this.decide('reject', request, this.rejectUseCase.execute(request.id, reason));
    }
  }

  /**
   * Clears the outcome of the last decision.
   */
  clearDecisionState(): void {
    if (!this.decisionPending()) {
      this.decisionSignal.set(null);
    }
  }

  /**
   * Runs a decision on a request. When it succeeds the requests are read again, and so is the equipment
   * after an approval. When it is refused because the request was resolved or changed meanwhile, the
   * request is read again to show how it stands, and the requests and the equipment are read again too.
   */
  private decide(
    action: ThresholdChangeDecision,
    request: ThresholdChangeRequest,
    operation: Observable<ThresholdChangeRequest>,
  ): void {
    if (this.decisionPending()) {
      return;
    }
    this.decisionSignal.set({ action, status: 'pending', failure: null, request: null });
    this.track(operation).subscribe({
      next: (decided) => {
        this.decisionSignal.set({ action, status: 'succeeded', failure: null, request: decided });
        if (action === 'approve') {
          this.assetsStore.loadEquipment(decided.equipment_id);
        }
        this.refresh();
      },
      error: (error: unknown) => {
        const failure = toAssetsFailure(error);
        this.decisionSignal.set({ action, status: 'failed', failure, request: null });
        if (STALE_REQUEST_FAILURES.has(failure)) {
          this.readResolvedRequest(request);
          this.assetsStore.loadEquipment(request.equipment_id);
          this.refresh();
        }
      },
    });
  }

  /** Reads a request again and records it on the failed decision, unless another decision started. */
  private readResolvedRequest(request: ThresholdChangeRequest): void {
    this.track(this.loadRequestUseCase.execute(request.id)).subscribe({
      next: (current) =>
        this.decisionSignal.update((state) =>
          state?.status === 'failed' ? { ...state, request: current } : state,
        ),
      error: () => undefined,
    });
  }

  /**
   * Runs a read: tracks it as in progress, clears its previous failure and applies its result, or keeps
   * the current state and records the failure.
   */
  private run<T>(
    operation: Observable<T>,
    state: Pick<ReadState<unknown>, 'loading' | 'failure'>,
    apply: (result: T) => void,
  ): Subscription {
    state.loading.set(true);
    state.failure.set(null);
    return this.track(operation.pipe(finalize(() => state.loading.set(false)))).subscribe({
      next: apply,
      error: (error: unknown) => state.failure.set(toAssetsFailure(error)),
    });
  }

  /** Runs an operation within the session, so it stops when the session ends. */
  private track<T>(operation: Observable<T>): Observable<T> {
    return new Observable<T>((subscriber) => {
      const subscription = operation.subscribe(subscriber);
      this.sessionWork.add(subscription);
      return () => {
        subscription.unsubscribe();
        this.sessionWork.remove(subscription);
      };
    });
  }

  /** Stops every operation in progress and discards every loaded value once the session ends. */
  private release(): void {
    this.sessionWork.unsubscribe();
    this.sessionWork = new Subscription();
    this.pendingSubscription = null;
    this.historySubscription = null;
    this.equipmentIdSignal.set(null);
    resetReadState(this.pendingState, undefined);
    resetReadState(this.historyState, null);
    this.decisionSignal.set(null);
  }
}
