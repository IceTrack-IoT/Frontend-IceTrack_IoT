import { Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import type { ThresholdChangeRequest } from '@assets/domain/model/threshold-change-request.entity';
import type { TemperatureThreshold } from '@assets/domain/value-objects/temperature-threshold';
import { Dialog } from '@shared/presentation/components/dialog/dialog';
import { Icon } from '@shared/presentation/components/icon/icon';
import { TemperaturePipe } from '@shared/presentation/pipes/temperature.pipe';

/**
 * Confirmation to approve a threshold change request. It shows the range in force next to the proposed
 * one, because approving replaces the threshold the monitoring gateway enforces.
 */
@Component({
  imports: [TranslatePipe, Dialog, Icon, TemperaturePipe],
  selector: 'app-approve-threshold-change-dialog',
  templateUrl: './approve-threshold-change-dialog.html',
})
export class ApproveThresholdChangeDialog {
  readonly request = input.required<ThresholdChangeRequest>();
  /** The threshold the equipment has now. */
  readonly currentThreshold = input.required<TemperatureThreshold>();
  /** Whether the approval is in progress. */
  readonly pending = input(false);
  /** The translation key of the failure of the last approval, if any. */
  readonly errorKey = input<string | null>(null);
  readonly confirmed = output<void>();
  readonly closed = output<void>();

  protected confirm(): void {
    if (!this.pending()) {
      this.confirmed.emit();
    }
  }
}
