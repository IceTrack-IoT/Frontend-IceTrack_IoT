import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import type { ThresholdChangeRequest } from '@assets/domain/model/threshold-change-request.entity';
import { THRESHOLD_CHANGE_STATUS_APPEARANCE } from '@assets/presentation/equipment-appearance';
import { StatusTag } from '@shared/presentation/components/status-tag/status-tag';
import { LocalizedDatePipe } from '@shared/presentation/pipes/localized-date.pipe';
import { TemperaturePipe } from '@shared/presentation/pipes/temperature.pipe';

/**
 * The threshold change requests made on an equipment item, newest first: status, range in force when
 * proposed, proposed range, technician, reason and, when rejected, the owner's reason.
 */
@Component({
  imports: [RouterLink, TranslatePipe, StatusTag, LocalizedDatePipe, TemperaturePipe],
  selector: 'app-threshold-change-history',
  styleUrl: './threshold-change-history.css',
  templateUrl: './threshold-change-history.html',
})
export class ThresholdChangeHistory {
  readonly requests = input.required<readonly ThresholdChangeRequest[]>();

  protected readonly statusAppearance = THRESHOLD_CHANGE_STATUS_APPEARANCE;
}
