import { inject, Injectable, signal } from '@angular/core';
import { finalize, Subscription } from 'rxjs';
import type { DashboardCardFigures } from '@profiles/application/contracts/dashboard-card-figures';
import { LoadDashboardCardFiguresUseCase } from '@profiles/application/use-cases/load-dashboard-card-figures.use-case';

/**
 * Dashboard Card Data Store holds the figures the dashboard cards show for the scope the owner picked.
 * It holds signal-based state only and delegates the read to a Profiles use case. A newer request replaces
 * the one in progress, and reset discards the figures when the owner session ends.
 */
@Injectable({
  providedIn: 'root',
})
export class DashboardCardDataStore {
  private readonly loadFiguresUseCase = inject(LoadDashboardCardFiguresUseCase);

  private readonly figuresSignal = signal<DashboardCardFigures | null>(null);
  /** The figures of the last successful read, or null until one succeeds. */
  readonly figures = this.figuresSignal.asReadonly();
  private readonly loadingSignal = signal(false);
  readonly loading = this.loadingSignal.asReadonly();
  private readonly failureSignal = signal(false);
  readonly failure = this.failureSignal.asReadonly();

  private request = new Subscription();

  /**
   * Reads the figures of a site, or of every site when the scope is null.
   * @param siteId - The site to restrict the figures to, or null for every site.
   */
  load(siteId: number | null): void {
    this.request.unsubscribe();
    this.loadingSignal.set(true);
    this.failureSignal.set(false);
    this.request = this.loadFiguresUseCase
      .execute(siteId)
      .pipe(finalize(() => this.loadingSignal.set(false)))
      .subscribe({
        next: (figures) => {
          this.figuresSignal.set(figures);
          this.failureSignal.set(false);
        },
        error: () => this.failureSignal.set(true),
      });
  }

  /** Stops the read in progress and discards every figure. */
  reset(): void {
    this.request.unsubscribe();
    this.figuresSignal.set(null);
    this.loadingSignal.set(false);
    this.failureSignal.set(false);
  }
}
