import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import type { DashboardCardFigures } from '@profiles/application/contracts/dashboard-card-figures';
import { DashboardCardDataPort } from '@profiles/application/ports/dashboard-card-data.port';

/**
 * Loads the figures the dashboard cards show, for every site or for one site.
 */
@Injectable({
  providedIn: 'root',
})
export class LoadDashboardCardFiguresUseCase {
  private readonly cardData = inject(DashboardCardDataPort);

  /**
   * @param siteId - The site to restrict the figures to, or null for every site of the owner.
   * @returns An Observable of the figures.
   */
  execute(siteId: number | null): Observable<DashboardCardFigures> {
    return this.cardData.getFigures(siteId);
  }
}
