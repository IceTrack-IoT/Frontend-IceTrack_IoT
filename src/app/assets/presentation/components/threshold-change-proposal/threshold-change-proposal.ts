import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import type { ThresholdChangeRequest } from '@assets/domain/model/threshold-change-request.entity';
import type { TemperatureThreshold } from '@assets/domain/value-objects/temperature-threshold';
import { Icon } from '@shared/presentation/components/icon/icon';
import { LocalizedDatePipe } from '@shared/presentation/pipes/localized-date.pipe';
import { TemperaturePipe } from '@shared/presentation/pipes/temperature.pipe';

/**
 * The pending threshold change request of an equipment item: the range in force and the proposed one, the
 * technician, the service request it was made from, the reason and when it was made. The owner asks to
 * approve or reject it from here; the decision itself is confirmed in a dialog.
 */
@Component({
  imports: [RouterLink, TranslatePipe, Icon, LocalizedDatePipe, TemperaturePipe],
  selector: 'app-threshold-change-proposal',
  styleUrl: './threshold-change-proposal.css',
  templateUrl: './threshold-change-proposal.html',
})
export class ThresholdChangeProposal {
  readonly request = input.required<ThresholdChangeRequest>();
  /** The threshold the equipment has now. */
  readonly currentThreshold = input.required<TemperatureThreshold>();
  /** Whether the actions are unavailable, for example while a request is in progress. */
  readonly disabled = input(false);
  readonly approveRequested = output<void>();
  readonly rejectRequested = output<void>();
}
