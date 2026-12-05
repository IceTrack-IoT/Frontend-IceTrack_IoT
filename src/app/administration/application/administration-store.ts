import { inject, Injectable, signal, type WritableSignal } from '@angular/core';
import { finalize, type Observable, type Subscription } from 'rxjs';
import {
  type AdministrationFailure,
  toAdministrationFailure,
} from '@administration/application/contracts/administration-error';
import {
  ACCOUNT_PAGE_SIZE,
  type AccountQuery,
  type AdministeredAccount,
  type PlatformSummary,
  type SupervisedAlert,
  type SupervisedEquipment,
  type SupervisedServiceRequest,
  type SupervisionPage,
  type TechnicianBroadcast,
} from '@administration/application/contracts/platform-supervision';
import { BroadcastToTechniciansUseCase } from '@administration/application/use-cases/broadcast-to-technicians.use-case';
import { ChangeAccountStatusUseCase } from '@administration/application/use-cases/change-account-status.use-case';
import { ListAccountsUseCase } from '@administration/application/use-cases/list-accounts.use-case';
import { ListSupervisedAlertsUseCase } from '@administration/application/use-cases/list-supervised-alerts.use-case';
import { ListSupervisedEquipmentUseCase } from '@administration/application/use-cases/list-supervised-equipment.use-case';
import { ListSupervisedServiceRequestsUseCase } from '@administration/application/use-cases/list-supervised-service-requests.use-case';
import { LoadPlatformSummaryUseCase } from '@administration/application/use-cases/load-platform-summary.use-case';

/** A read the store holds: the value last read, whether a read is running and why the last one failed. */
interface ReadState<T> {
  readonly value: T | null;
  readonly loading: boolean;
  readonly failure: AdministrationFailure | null;
}

/** The outcome of the last action on an account or of the last notice. */
export interface ActionOutcome {
  readonly status: 'pending' | 'succeeded' | 'failed';
  readonly failure: AdministrationFailure | null;
}

const EMPTY: ReadState<never> = { value: null, loading: false, failure: null };

/** The account listing of a new screen: every role and status, first page. */
export const INITIAL_ACCOUNT_QUERY: AccountQuery = {
  role: null,
  suspended: null,
  search: '',
  page: 0,
  size: ACCOUNT_PAGE_SIZE,
};

/**
 * Administration Store holds the administrator's view of the platform: its counts, the accounts and their
 * suspensions, every unit, every active alert, every request and the outcome of the last general notice.
 * Each read supersedes the same read still in progress, so an answer never overwrites a newer one.
 */
@Injectable({
  providedIn: 'root',
})
export class AdministrationStore {
  private readonly loadPlatformSummaryUseCase = inject(LoadPlatformSummaryUseCase);
  private readonly listAccountsUseCase = inject(ListAccountsUseCase);
  private readonly changeAccountStatusUseCase = inject(ChangeAccountStatusUseCase);
  private readonly listSupervisedEquipmentUseCase = inject(ListSupervisedEquipmentUseCase);
  private readonly listSupervisedAlertsUseCase = inject(ListSupervisedAlertsUseCase);
  private readonly listSupervisedServiceRequestsUseCase = inject(
    ListSupervisedServiceRequestsUseCase,
  );
  private readonly broadcastToTechniciansUseCase = inject(BroadcastToTechniciansUseCase);

  private readonly summarySignal = signal<ReadState<PlatformSummary>>(EMPTY);
  readonly summary = this.summarySignal.asReadonly();

  private readonly accountQuerySignal = signal<AccountQuery>(INITIAL_ACCOUNT_QUERY);
  readonly accountQuery = this.accountQuerySignal.asReadonly();
  private readonly accountsSignal = signal<ReadState<SupervisionPage<AdministeredAccount>>>(EMPTY);
  readonly accounts = this.accountsSignal.asReadonly();
  private readonly accountActionSignal = signal<(ActionOutcome & { accountId: number }) | null>(
    null,
  );
  /** The outcome of the last suspension or reactivation, with the account it concerned. */
  readonly accountAction = this.accountActionSignal.asReadonly();

  private readonly equipmentSignal = signal<ReadState<SupervisedEquipment[]>>(EMPTY);
  readonly equipment = this.equipmentSignal.asReadonly();

  private readonly alertsSignal = signal<ReadState<SupervisedAlert[]>>(EMPTY);
  readonly alerts = this.alertsSignal.asReadonly();

  private readonly requestStatusesSignal = signal<readonly string[]>([]);
  readonly requestStatuses = this.requestStatusesSignal.asReadonly();
  private readonly requestsSignal =
    signal<ReadState<SupervisionPage<SupervisedServiceRequest>>>(EMPTY);
  readonly requests = this.requestsSignal.asReadonly();

  private readonly broadcastSignal = signal<ActionOutcome | null>(null);
  /** The outcome of the last general notice. */
  readonly broadcast = this.broadcastSignal.asReadonly();

  private readonly running = new Map<string, Subscription>();

  /** Reads the counts of the platform. */
  loadSummary(): void {
    this.read('summary', this.summarySignal, this.loadPlatformSummaryUseCase.execute());
  }

  /**
   * Reads a page of the accounts. Changing a filter returns to the first page.
   * @param change - The filters or page to apply; the rest of the current query is kept.
   */
  loadAccounts(change: Partial<AccountQuery> = {}): void {
    const current = this.accountQuerySignal();
    const filtersChanged = (['role', 'suspended', 'search'] as const).some(
      (key) => change[key] !== undefined && change[key] !== current[key],
    );
    const query = {
      ...current,
      ...change,
      page: change.page ?? (filtersChanged ? 0 : current.page),
    };
    this.accountQuerySignal.set(query);
    this.read('accounts', this.accountsSignal, this.listAccountsUseCase.execute(query));
  }

  /**
   * Suspends an account or lifts its suspension, then shows the change in the page already read.
   * @param account - The account.
   * @param disabled - True to suspend it.
   */
  changeAccountStatus(account: AdministeredAccount, disabled: boolean): void {
    this.accountActionSignal.set({ accountId: account.id, status: 'pending', failure: null });
    this.changeAccountStatusUseCase.execute(account, disabled).subscribe({
      next: (nowDisabled) => {
        this.accountsSignal.update((state) =>
          state.value === null
            ? state
            : {
                ...state,
                value: {
                  ...state.value,
                  items: state.value.items.map((item) =>
                    item.id === account.id ? { ...item, disabled: nowDisabled } : item,
                  ),
                },
              },
        );
        this.accountActionSignal.set({ accountId: account.id, status: 'succeeded', failure: null });
      },
      error: (error: unknown) =>
        this.accountActionSignal.set({
          accountId: account.id,
          status: 'failed',
          failure: toAdministrationFailure(error),
        }),
    });
  }

  /**
   * Reads every unit of the platform.
   * @param search - Text in the unit, site or owner name; empty for every unit.
   */
  loadEquipment(search = ''): void {
    this.read(
      'equipment',
      this.equipmentSignal,
      this.listSupervisedEquipmentUseCase.execute(search),
    );
  }

  /** Reads every active alert of the platform. */
  loadAlerts(): void {
    this.read('alerts', this.alertsSignal, this.listSupervisedAlertsUseCase.execute());
  }

  /**
   * Reads a page of the requests of the platform.
   * @param page - The zero-based page index.
   * @param statuses - The statuses to keep; the current ones when omitted, and the first page when changed.
   */
  loadServiceRequests(page: number, statuses?: readonly string[]): void {
    if (statuses !== undefined) {
      this.requestStatusesSignal.set(statuses);
    }
    this.read(
      'requests',
      this.requestsSignal,
      this.listSupervisedServiceRequestsUseCase.execute(this.requestStatusesSignal(), page),
    );
  }

  /**
   * Sends a general notice to every technician.
   * @param broadcast - The title and the text.
   */
  sendBroadcast(broadcast: TechnicianBroadcast): void {
    this.broadcastSignal.set({ status: 'pending', failure: null });
    this.broadcastToTechniciansUseCase.execute(broadcast).subscribe({
      next: (accepted) =>
        this.broadcastSignal.set(
          accepted
            ? { status: 'succeeded', failure: null }
            : { status: 'failed', failure: 'UNEXPECTED' },
        ),
      error: (error: unknown) =>
        this.broadcastSignal.set({ status: 'failed', failure: toAdministrationFailure(error) }),
    });
  }

  /** Forgets the outcome of the last notice, before writing a new one. */
  clearBroadcast(): void {
    this.broadcastSignal.set(null);
  }

  /**
   * Runs a read, superseding the same read still in progress.
   * @param key - Names the read.
   * @param state - Where its outcome is held.
   * @param operation - The read.
   */
  private read<T>(
    key: string,
    state: WritableSignal<ReadState<T>>,
    operation: Observable<T>,
  ): void {
    this.running.get(key)?.unsubscribe();
    state.update((current) => ({ ...current, loading: true, failure: null }));
    this.running.set(
      key,
      operation
        .pipe(finalize(() => state.update((current) => ({ ...current, loading: false }))))
        .subscribe({
          next: (value) => state.set({ value, loading: true, failure: null }),
          error: (error: unknown) =>
            state.update((current) => ({ ...current, failure: toAdministrationFailure(error) })),
        }),
    );
  }
}
