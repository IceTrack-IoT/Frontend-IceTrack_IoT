import type { Observable } from 'rxjs';
import type { DashboardCardFigures } from '@profiles/application/contracts/dashboard-card-figures';

/**
 * DashboardCardDataPort is the port Profiles uses to read the figures its dashboard cards show. The owning
 * bounded contexts implement it; Profiles never reads their stores or entities.
 *
 * Declared as an abstract class so it can be used as an Angular dependency injection token.
 */
export abstract class DashboardCardDataPort {
  /**
   * @param siteId - The site to restrict the figures to, or null for every site of the owner.
   * @returns An Observable of the figures.
   */
  abstract getFigures(siteId: number | null): Observable<DashboardCardFigures>;
}
