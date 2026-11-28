import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import type { TelemetryPoint } from '@monitoring/application/contracts/telemetry-history';
import {
  type DateDisplay,
  LocalizedDatePipe,
} from '@shared/presentation/pipes/localized-date.pipe';
import { LocalizedNumberPipe } from '@shared/presentation/pipes/localized-number.pipe';
import { TemperaturePipe } from '@shared/presentation/pipes/temperature.pipe';

const HEIGHT = 280;
const MARGIN = { top: 32, right: 20, bottom: 32, left: 48 } as const;
const MIN_WIDTH = 320;

interface ChartPoint {
  readonly x: number;
  readonly y: number;
  readonly sample: TelemetryPoint;
  readonly outside: boolean;
  /** Whether the point lies within an excursion period the backend reported. */
  readonly inExcursion: boolean;
}

/** A period during which the backend reports a temperature excursion alert; `to` is null while open. */
export interface ExcursionPeriod {
  readonly from: Date;
  readonly to: Date | null;
}

/**
 * Returns evenly spaced round values covering a range, for an axis.
 * @param low - The lowest value to cover.
 * @param high - The highest value to cover.
 * @param count - The approximate number of ticks.
 * @returns The tick values, ascending.
 */
function niceTicks(low: number, high: number, count: number): number[] {
  const raw = (high - low) / count;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const residual = raw / magnitude;
  const step = (residual > 5 ? 10 : residual > 2 ? 5 : residual > 1 ? 2 : 1) * magnitude;
  const ticks: number[] = [];
  for (let value = Math.floor(low / step) * step; value <= high + step / 2; value += step) {
    ticks.push(Math.round(value * 100) / 100);
  }
  return ticks;
}

/**
 * Historical temperature chart of an equipment item: the average temperature as a line over the min–max
 * range of each reading, the threshold limits, markers on the readings outside the threshold, and hatched
 * areas over the excursion periods the backend reports. The line breaks on data gaps instead of
 * interpolating. Pointer users get a crosshair and tooltip; keyboard and screen reader users move through
 * the readings as a slider with arrow keys. The parent provides a table view of the same readings.
 */
@Component({
  imports: [TranslatePipe, LocalizedDatePipe, LocalizedNumberPipe, TemperaturePipe],
  selector: 'app-temperature-chart',
  styleUrl: './temperature-chart.css',
  templateUrl: './temperature-chart.html',
})
export class TemperatureChart {
  /** The reading batches or aggregated periods to chart, oldest first. */
  readonly points = input.required<readonly TelemetryPoint[]>();
  readonly minCelsius = input.required<number>();
  readonly maxCelsius = input.required<number>();
  /** Consecutive readings further apart than this many seconds are a data gap: the line breaks. */
  readonly gapSeconds = input.required<number>();
  /** How the time axis labels are shown. */
  readonly timeDisplay = input<DateDisplay>('time');
  /** The excursion periods the backend reports for the equipment. */
  readonly excursions = input<readonly ExcursionPeriod[]>([]);

  protected readonly height = HEIGHT;
  protected readonly margin = MARGIN;
  protected readonly width = signal(720);
  protected readonly activeIndex = signal<number | null>(null);

  protected readonly layout = computed(() => {
    const samples = this.points();
    const width = this.width();
    const left = MARGIN.left;
    const right = width - MARGIN.right;
    const top = MARGIN.top;
    const bottom = HEIGHT - MARGIN.bottom;
    const first = samples[0]?.at.getTime() ?? 0;
    const last = samples.at(-1)?.at.getTime() ?? 1;
    const span = Math.max(last - first, 1);

    const values = samples.flatMap((sample) => [sample.minTemperature, sample.maxTemperature]);
    const low = Math.min(...values, this.minCelsius());
    const high = Math.max(...values, this.maxCelsius());
    const padding = (high - low) * 0.1 || 1;
    const ticks = niceTicks(low - padding, high + padding, 5);
    const domainLow = ticks[0];
    const domainHigh = ticks[ticks.length - 1];

    const x = (time: number): number => left + ((time - first) / span) * (right - left);
    const y = (value: number): number =>
      bottom - ((value - domainLow) / (domainHigh - domainLow)) * (bottom - top);

    const periods = this.excursions().map((period) => ({
      from: period.from.getTime(),
      to: period.to?.getTime() ?? Number.POSITIVE_INFINITY,
    }));
    const points: ChartPoint[] = samples.map((sample) => {
      const time = sample.at.getTime();
      return {
        x: x(time),
        y: y(sample.avgTemperature),
        sample,
        outside:
          sample.avgTemperature < this.minCelsius() || sample.avgTemperature > this.maxCelsius(),
        inExcursion: periods.some((period) => time >= period.from && time <= period.to),
      };
    });
    const excursionAreas = periods
      .map((period) => ({
        start: Math.max(period.from, first),
        end: Math.min(period.to, last),
      }))
      .filter((area) => area.start <= area.end)
      .map((area) => ({ x: x(area.start), width: Math.max(x(area.end) - x(area.start), 2) }));

    const gapMs = this.gapSeconds() * 1000;
    const segments: ChartPoint[][] = [];
    points.forEach((point, index) => {
      const previous = samples[index - 1];
      const gap = previous && point.sample.at.getTime() - previous.at.getTime() > gapMs;
      if (index === 0 || gap) {
        segments.push([]);
      }
      segments[segments.length - 1].push(point);
    });

    // Time ticks are evenly spaced in time, not by reading index: clustered readings would otherwise
    // stack their labels on top of each other. The edge labels anchor inward so they are not clipped.
    const xTickCount =
      points.length < 2 ? points.length : Math.max(2, Math.floor((right - left) / 120));
    const xTicks = Array.from({ length: xTickCount }, (_, index) => {
      const time = xTickCount < 2 ? first : first + (index * span) / (xTickCount - 1);
      const isFirst = xTickCount > 1 && index === 0;
      const isLast = xTickCount > 1 && index === xTickCount - 1;
      const anchor = isFirst ? 'start' : isLast ? 'end' : 'middle';
      return { x: x(time), time: new Date(time), anchor };
    });

    return {
      left,
      right,
      top,
      bottom,
      points,
      lines: segments.map(
        (segment) => 'M' + segment.map((point) => `${point.x},${point.y}`).join('L'),
      ),
      bands: segments.map((segment) => {
        const upper = segment.map((point) => `${point.x},${y(point.sample.maxTemperature)}`);
        const lower = [...segment]
          .reverse()
          .map((point) => `${point.x},${y(point.sample.minTemperature)}`);
        return `M${[...upper, ...lower].join('L')}Z`;
      }),
      yTicks: ticks.map((value) => ({ value, y: y(value) })),
      xTicks,
      excursionAreas,
      maxY: y(this.maxCelsius()),
      minY: y(this.minCelsius()),
    };
  });

  protected readonly activePoint = computed(() => {
    const index = this.activeIndex();
    return index === null ? null : (this.layout().points[index] ?? null);
  });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    const destroyRef = inject(DestroyRef);
    // The chart is drawn at the rendered width so its text keeps a legible size on any screen.
    afterNextRender(() => {
      if (typeof ResizeObserver === 'undefined') {
        return;
      }
      const observer = new ResizeObserver(([entry]) =>
        this.width.set(Math.max(MIN_WIDTH, Math.round(entry.contentRect.width))),
      );
      observer.observe(this.host.nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected track(event: PointerEvent): void {
    const target = event.currentTarget;
    if (!(target instanceof Element)) {
      return;
    }
    const bounds = target.getBoundingClientRect();
    const position = ((event.clientX - bounds.left) / bounds.width) * this.width();
    this.activeIndex.set(this.nearestIndex(position));
  }

  protected step(event: KeyboardEvent): void {
    const count = this.layout().points.length;
    const current = this.activeIndex() ?? count - 1;
    const next: Record<string, number> = {
      ArrowLeft: current - 1,
      ArrowDown: current - 1,
      ArrowRight: current + 1,
      ArrowUp: current + 1,
      Home: 0,
      End: count - 1,
    };
    if (event.key in next) {
      event.preventDefault();
      this.activeIndex.set(Math.min(count - 1, Math.max(0, next[event.key])));
    }
  }

  protected focusLatest(): void {
    if (this.activeIndex() === null) {
      this.activeIndex.set(this.layout().points.length - 1);
    }
  }

  private nearestIndex(position: number): number {
    let nearest = 0;
    this.layout().points.forEach((point, index, points) => {
      if (Math.abs(point.x - position) < Math.abs(points[nearest].x - position)) {
        nearest = index;
      }
    });
    return nearest;
  }
}
