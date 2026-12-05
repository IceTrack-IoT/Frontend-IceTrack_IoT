import { Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import type { DashboardTone } from '@profiles/presentation/dashboard-tone';
import { LocalizedNumberPipe } from '@shared/presentation/pipes/localized-number.pipe';

/** One bar of the chart: its translated label key, its count and its color meaning. */
export interface DashboardBar {
  readonly labelKey: string;
  readonly value: number;
  readonly tone: DashboardTone;
}

/**
 * Horizontal bars that compare counts against the largest one. Each row keeps its label and its number as
 * text, so the chart reads the same without the bar.
 */
@Component({
  imports: [TranslatePipe, LocalizedNumberPipe],
  selector: 'app-dashboard-bar-list',
  styleUrl: './dashboard-bar-list.css',
  templateUrl: './dashboard-bar-list.html',
})
export class DashboardBarList {
  readonly bars = input.required<readonly DashboardBar[]>();
  /** The translated name of the chart, announced to assistive technologies. */
  readonly chartLabel = input.required<string>();

  protected readonly maximum = computed(() => Math.max(1, ...this.bars().map((bar) => bar.value)));

  protected width(bar: DashboardBar): number {
    return (bar.value / this.maximum()) * 100;
  }
}
