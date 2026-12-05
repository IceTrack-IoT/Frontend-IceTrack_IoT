import { Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import type { DashboardTone } from '@profiles/presentation/dashboard-tone';
import { LocalizedNumberPipe } from '@shared/presentation/pipes/localized-number.pipe';

/** One part of the whole: its translated label key, its count and its color meaning. */
export interface DashboardSegment {
  readonly labelKey: string;
  readonly value: number;
  readonly tone: DashboardTone;
}

/**
 * A single bar split into parts that add up to the whole, with a legend listing each part and its count.
 */
@Component({
  imports: [TranslatePipe, LocalizedNumberPipe],
  selector: 'app-dashboard-stacked-bar',
  styleUrl: './dashboard-stacked-bar.css',
  templateUrl: './dashboard-stacked-bar.html',
})
export class DashboardStackedBar {
  readonly segments = input.required<readonly DashboardSegment[]>();
  /** The translated name of the chart, announced to assistive technologies. */
  readonly chartLabel = input.required<string>();

  protected readonly total = computed(() =>
    this.segments().reduce((sum, segment) => sum + segment.value, 0),
  );

  protected share(segment: DashboardSegment): number {
    const total = this.total();
    return total === 0 ? 0 : (segment.value / total) * 100;
  }
}
