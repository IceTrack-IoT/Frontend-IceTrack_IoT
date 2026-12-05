import { inject, Injectable } from '@angular/core';
import { map, type Observable } from 'rxjs';
import type { DashboardCardFigures } from '@profiles/application/contracts/dashboard-card-figures';
import { DashboardCardDataPort } from '@profiles/application/ports/dashboard-card-data.port';
import { DashboardSummaryPort } from '@monitoring/application/ports/dashboard-summary.port';

/**
 * DashboardCardDataFacade implements the DashboardCardDataPort of Profiles with the owner dashboard
 * summary of Monitoring. It exposes only the figures the dashboard cards show, scoped to one site or to
 * every site of the owner.
 */
@Injectable({
  providedIn: 'root',
})
export class DashboardCardDataFacade implements DashboardCardDataPort {
  private readonly summary = inject(DashboardSummaryPort);

  getFigures(siteId: number | null): Observable<DashboardCardFigures> {
    return this.summary.getSummary(siteId).pipe(
      map((summary) => ({
        equipment: {
          total: summary.equipment.total,
          reporting: summary.equipment.reporting,
          silent: summary.equipment.silent,
          neverReported: summary.equipment.neverReported,
        },
        alerts: {
          open: summary.alerts.open,
          acknowledged: summary.alerts.acknowledged,
          critical: summary.alerts.activeCritical,
        },
        activeServiceRequests: summary.activeServiceRequests,
        activeServiceRequestsByStatus: {
          pending: summary.activeServiceRequestsByStatus.pending,
          accepted: summary.activeServiceRequestsByStatus.accepted,
          inProgress: summary.activeServiceRequestsByStatus.inProgress,
        },
      })),
    );
  }
}
