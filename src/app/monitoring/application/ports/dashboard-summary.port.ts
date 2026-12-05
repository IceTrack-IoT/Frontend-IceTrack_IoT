import type { Observable } from 'rxjs';
import type { DashboardSummary } from '@monitoring/application/contracts/dashboard-summary';

/**
 * DashboardSummaryPort reads the totals of the owner's dashboard, computed by the backend.
 *
 * Definitive backend rejections are reported as MonitoringError; any other error is transient. Declared as
 * an abstract class so it can be used as an Angular dependency injection token.
 */
export abstract class DashboardSummaryPort {
  /**
   * @param siteId - The site to restrict the figures to, or null for every site of the owner.
   * @returns An Observable of the summary.
   */
  abstract getSummary(siteId?: number | null): Observable<DashboardSummary>;
}
