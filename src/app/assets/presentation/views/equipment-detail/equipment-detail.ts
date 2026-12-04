import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import type { StatusEquipment } from '@assets/domain/value-objects/status-equipment';
import type { TemperatureThreshold } from '@assets/domain/value-objects/temperature-threshold';
import type { EquipmentChanges } from '@assets/application/contracts/equipment-registration';
import { AssetsStore, type EquipmentAction } from '@assets/application/assets-store';
import { ThresholdChangeRequestStore } from '@assets/application/threshold-change-request-store';
import {
  EQUIPMENT_ACTION_SUCCESS_KEYS,
  equipmentActionErrorKey,
  thresholdChangeDecisionErrorKey,
  thresholdChangeDecisionSuccessKey,
} from '@assets/presentation/assets-feedback';
import { EquipmentFormDialog } from '@assets/presentation/components/equipment-form-dialog/equipment-form-dialog';
import { EquipmentStatusDialog } from '@assets/presentation/components/equipment-status-dialog/equipment-status-dialog';
import { EquipmentThresholdForm } from '@assets/presentation/components/equipment-threshold-form/equipment-threshold-form';
import { EquipmentCalibrationForm } from '@assets/presentation/components/equipment-calibration-form/equipment-calibration-form';
import { ThresholdChangeProposal } from '@assets/presentation/components/threshold-change-proposal/threshold-change-proposal';
import { ApproveThresholdChangeDialog } from '@assets/presentation/components/approve-threshold-change-dialog/approve-threshold-change-dialog';
import { RejectThresholdChangeDialog } from '@assets/presentation/components/reject-threshold-change-dialog/reject-threshold-change-dialog';
import { ThresholdChangeHistory } from '@assets/presentation/components/threshold-change-history/threshold-change-history';
import {
  connectivityAppearanceOf,
  STATUS_EQUIPMENT_APPEARANCE,
} from '@assets/presentation/equipment-appearance';
import { Icon } from '@shared/presentation/components/icon/icon';
import { Pagination } from '@shared/presentation/components/pagination/pagination';
import { SHELL_LIFETIME } from '@shared/presentation/components/private-layout/shell-lifetime';
import { StatePanel } from '@shared/presentation/components/state-panel/state-panel';
import { StatusTag } from '@shared/presentation/components/status-tag/status-tag';
import { LocalizedDatePipe } from '@shared/presentation/pipes/localized-date.pipe';
import { RelativeTimePipe } from '@shared/presentation/pipes/relative-time.pipe';
import { TemperaturePipe } from '@shared/presentation/pipes/temperature.pipe';

/** The dialogs of the detail. */
type DetailDialog = 'edit' | 'status' | 'approve-threshold-change' | 'reject-threshold-change';

/** The dialogs that decide on the pending threshold change request. */
const DECISION_DIALOGS: ReadonlySet<DetailDialog | null> = new Set<DetailDialog | null>([
  'approve-threshold-change',
  'reject-threshold-change',
]);

/** Failures meaning the threshold change request was resolved meanwhile, so its dialog closes. */
const RESOLVED_DECISION_FAILURES: ReadonlySet<string | null> = new Set<string | null>([
  'INVALID_STATUS_TRANSITION',
  'CONCURRENT_MODIFICATION_CONFLICT',
  'NOT_FOUND',
]);

/** The asynchronous states of the detail. */
type DetailStatus = 'loading' | 'error' | 'not-found' | 'ready';

const isEquipmentId = (value: number): boolean => Number.isInteger(value) && value > 0;

/**
 * Detail of an equipment item: identity, lifecycle status, last known temperature, threshold and
 * maintenance interval. The owner edits the item, changes its threshold and moves it to another status
 * from here, and approves or rejects the threshold change a technician proposed, next to the history of
 * the proposals made on the item. Device, telemetry, alert and service information belong to other
 * contexts, so the view links to them by equipment identifier instead of composing their data.
 */
@Component({
  imports: [
    RouterLink,
    TranslatePipe,
    Icon,
    StatePanel,
    StatusTag,
    EquipmentFormDialog,
    EquipmentStatusDialog,
    EquipmentThresholdForm,
    EquipmentCalibrationForm,
    ThresholdChangeProposal,
    ApproveThresholdChangeDialog,
    RejectThresholdChangeDialog,
    ThresholdChangeHistory,
    Pagination,
    LocalizedDatePipe,
    RelativeTimePipe,
    TemperaturePipe,
  ],
  selector: 'app-equipment-detail',
  styleUrl: './equipment-detail.css',
  templateUrl: './equipment-detail.html',
})
export class EquipmentDetail {
  protected readonly store = inject(AssetsStore);
  protected readonly proposals = inject(ThresholdChangeRequestStore);
  protected readonly statusAppearance = STATUS_EQUIPMENT_APPEARANCE;
  protected readonly connectivityOf = connectivityAppearanceOf;
  protected readonly dialog = signal<DetailDialog | null>(null);

  private readonly equipmentId = signal(0);

  /** The selected equipment, once it is the one of the route. */
  protected readonly equipment = computed(() => {
    const equipment = this.store.selectedEquipment();
    return equipment?.id === this.equipmentId() ? equipment : null;
  });
  protected readonly status = computed<DetailStatus>(() => {
    if (this.equipment() !== null) {
      return 'ready';
    }
    if (!isEquipmentId(this.equipmentId())) {
      return 'not-found';
    }
    switch (this.store.selectedEquipmentFailure()) {
      case null:
        return 'loading';
      case 'NOT_FOUND':
        return 'not-found';
      default:
        return 'error';
    }
  });

  /** The confirmation of the last action, announced once its dialog is closed. */
  protected readonly announcement = computed(() => {
    const state = this.store.equipmentActionState();
    return this.dialog() === null && state?.status === 'succeeded' && !isInlineAction(state.action)
      ? EQUIPMENT_ACTION_SUCCESS_KEYS[state.action]
      : null;
  });
  protected readonly thresholdSaved = computed(() => {
    const state = this.store.equipmentActionState();
    return state?.action === 'threshold' && state.status === 'succeeded';
  });
  protected readonly calibrationSaved = computed(() => {
    const state = this.store.equipmentActionState();
    return state?.action === 'calibration' && state.status === 'succeeded';
  });
  protected readonly calibrationPending = computed(() => {
    const state = this.store.equipmentActionState();
    return state?.action === 'calibration' && state.status === 'pending';
  });
  protected readonly calibrationErrorKey = computed(() =>
    this.store.equipmentActionState()?.action === 'calibration' ? this.failureKey() : null,
  );
  protected readonly thresholdPending = computed(() => {
    const state = this.store.equipmentActionState();
    return state?.action === 'threshold' && state.status === 'pending';
  });
  /** The failure of the last action, shown in its dialog or next to the threshold form. */
  private readonly failureKey = computed(() => {
    const state = this.store.equipmentActionState();
    return state?.status === 'failed' && state.failure !== null
      ? equipmentActionErrorKey(state.action, state.failure)
      : null;
  });
  protected readonly dialogErrorKey = computed(() =>
    this.dialog() === null ? null : this.failureKey(),
  );
  protected readonly thresholdErrorKey = computed(() =>
    this.store.equipmentActionState()?.action === 'threshold' ? this.failureKey() : null,
  );
  /** A failure that closed its dialog, such as a status transition the backend refused. */
  protected readonly pageErrorKey = computed(() => {
    const state = this.store.equipmentActionState();
    return this.dialog() === null && (state === null || !isInlineAction(state.action))
      ? this.failureKey()
      : null;
  });

  /** Whether the threshold change requests loaded are the ones of the equipment of the route. */
  private readonly proposalsLoaded = computed(
    () => this.proposals.equipmentId() === this.equipmentId(),
  );
  /** The pending threshold change request of the equipment, null when there is none or it is unknown. */
  protected readonly pendingProposal = computed(() =>
    this.proposalsLoaded() ? (this.proposals.pendingRequest() ?? null) : null,
  );
  /** Whether the pending request is still being read for the first time. */
  protected readonly pendingProposalLoading = computed(
    () =>
      this.proposalsLoaded() &&
      this.proposals.pendingRequest() === undefined &&
      this.proposals.pendingFailure() === null,
  );
  /** Whether the pending request could not be read, so whether there is one is unknown. */
  protected readonly pendingProposalFailed = computed(
    () =>
      this.proposalsLoaded() &&
      this.proposals.pendingFailure() !== null &&
      this.proposals.pendingRequest() === undefined,
  );
  protected readonly proposalHistory = computed(() =>
    this.proposalsLoaded() ? this.proposals.historyPage() : null,
  );
  protected readonly proposalHistoryPage = computed(() => (this.proposalHistory()?.page ?? 0) + 1);
  protected readonly proposalHistoryPageCount = computed(() =>
    Math.max(1, this.proposalHistory()?.totalPages ?? 1),
  );
  /** Whether a decision can be taken now: none is in progress and the equipment is not changing. */
  protected readonly decisionDisabled = computed(
    () => this.proposals.decisionPending() || this.store.equipmentActionPending(),
  );
  protected readonly decisionSuccessKey = computed(() =>
    this.dialog() === null
      ? thresholdChangeDecisionSuccessKey(this.proposals.decisionState())
      : null,
  );
  protected readonly decisionErrorKey = computed(() =>
    thresholdChangeDecisionErrorKey(this.proposals.decisionState()),
  );
  /** The current status of a request resolved meanwhile, as the decision failure names it. */
  protected readonly resolvedStatus = computed(
    () => this.proposals.decisionState()?.request?.status ?? null,
  );

  constructor() {
    const session = inject(SHELL_LIFETIME);
    this.store.retain(session);
    this.proposals.retain(session);
    this.store.loadSites();
    inject(ActivatedRoute)
      .paramMap.pipe(takeUntilDestroyed())
      .subscribe((params) => {
        this.equipmentId.set(Number(params.get('equipmentId')));
        this.dialog.set(null);
        this.load();
      });

    // A successful action, or a refused status transition (the item was reloaded), closes its dialog.
    effect(() => {
      const state = this.store.equipmentActionState();
      if (
        state?.status === 'succeeded' ||
        (state?.status === 'failed' && state.failure === 'INVALID_STATUS_TRANSITION')
      ) {
        untracked(() => {
          if (!DECISION_DIALOGS.has(this.dialog())) {
            this.dialog.set(null);
          }
        });
      }
    });

    // A decision that succeeded, or that was refused because the request was resolved meanwhile, closes
    // its dialog, and so does a pending request that is gone.
    effect(() => {
      const state = this.proposals.decisionState();
      if (
        state?.status === 'succeeded' ||
        (state?.status === 'failed' && RESOLVED_DECISION_FAILURES.has(state.failure)) ||
        this.pendingProposal() === null
      ) {
        untracked(() => {
          if (DECISION_DIALOGS.has(this.dialog())) {
            this.dialog.set(null);
          }
        });
      }
    });

    // Saving a threshold different from the one in force supersedes the pending request.
    effect(() => {
      if (this.thresholdSaved()) {
        untracked(() => this.proposals.refresh());
      }
    });
  }

  protected load(): void {
    this.store.clearEquipmentActionState();
    const equipmentId = this.equipmentId();
    if (isEquipmentId(equipmentId)) {
      this.store.loadEquipment(equipmentId);
      this.proposals.clearDecisionState();
      this.proposals.load(equipmentId);
    }
  }

  protected openDecisionDialog(
    dialog: 'approve-threshold-change' | 'reject-threshold-change',
  ): void {
    this.proposals.clearDecisionState();
    this.dialog.set(dialog);
  }

  protected approveProposal(): void {
    this.proposals.approve();
  }

  protected rejectProposal(reason: string): void {
    this.proposals.reject(reason);
  }

  protected setProposalHistoryPage(page: number): void {
    this.proposals.loadHistory(page - 1);
  }

  protected openDialog(dialog: DetailDialog): void {
    this.store.clearEquipmentActionState();
    this.dialog.set(dialog);
  }

  protected closeDialog(): void {
    const decision = DECISION_DIALOGS.has(this.dialog());
    this.dialog.set(null);
    if (decision) {
      if (this.proposals.decisionState()?.status === 'failed') {
        this.proposals.clearDecisionState();
      }
    } else if (this.store.equipmentActionState()?.status === 'failed') {
      this.store.clearEquipmentActionState();
    }
  }

  protected saveChanges(changes: EquipmentChanges): void {
    this.store.updateEquipment(changes);
  }

  protected saveThreshold(threshold: TemperatureThreshold): void {
    this.store.changeThreshold(threshold);
  }

  protected saveCalibration(offsetCelsius: number): void {
    this.store.changeCalibration(offsetCelsius);
  }

  protected changeStatus(status: StatusEquipment): void {
    this.store.changeStatus(status);
  }
}

/**
 * Whether an action reports its outcome next to its own form instead of in a dialog or the page.
 * @param action - The equipment action.
 * @returns True for the threshold and calibration forms.
 */
function isInlineAction(action: EquipmentAction): boolean {
  return action === 'threshold' || action === 'calibration';
}
