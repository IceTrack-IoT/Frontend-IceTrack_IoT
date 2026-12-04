import { Component, inject, input, output } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { THRESHOLD_CHANGE_REJECTION_REASON_MAX_LENGTH } from '@assets/application/contracts/threshold-change-request-page';
import { Dialog } from '@shared/presentation/components/dialog/dialog';
import { Icon } from '@shared/presentation/components/icon/icon';

/**
 * Confirmation to reject a threshold change request. The technician is told the reason, so the owner
 * must give one (not blank, up to 500 characters) before confirming. The threshold does not change.
 */
@Component({
  imports: [ReactiveFormsModule, TranslatePipe, Dialog, Icon],
  selector: 'app-reject-threshold-change-dialog',
  templateUrl: './reject-threshold-change-dialog.html',
})
export class RejectThresholdChangeDialog {
  /** Whether the rejection is in progress. */
  readonly pending = input(false);
  /** The translation key of the failure of the last rejection, if any. */
  readonly errorKey = input<string | null>(null);
  readonly rejected = output<string>();
  readonly closed = output<void>();

  protected readonly reasonMaxLength = THRESHOLD_CHANGE_REJECTION_REASON_MAX_LENGTH;
  protected readonly form = inject(NonNullableFormBuilder).group({
    reason: [
      '',
      [
        Validators.required,
        Validators.pattern(/\S/),
        Validators.maxLength(THRESHOLD_CHANGE_REJECTION_REASON_MAX_LENGTH),
      ],
    ],
  });

  protected confirm(): void {
    if (this.pending()) {
      return;
    }
    const { reason } = this.form.controls;
    if (reason.invalid) {
      reason.markAsTouched();
      return;
    }
    this.rejected.emit(reason.value.trim());
  }

  protected reasonErrorKey(): string | null {
    const { reason } = this.form.controls;
    if (!reason.touched || reason.valid) {
      return null;
    }
    return reason.hasError('maxlength')
      ? 'shared.validation.tooLong'
      : 'assets.thresholdChange.reasonRequired';
  }
}
