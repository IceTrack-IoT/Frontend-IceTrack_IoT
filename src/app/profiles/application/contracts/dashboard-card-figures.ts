/**
 * The figures the dashboard cards show, for every site of the owner or for one site. Profiles receives only
 * these totals; the cards never receive the monitoring or service request entities behind them.
 */
export interface DashboardCardFigures {
  readonly equipment: {
    readonly total: number;
    /** Units reporting within their offline window. */
    readonly reporting: number;
    readonly silent: number;
    readonly neverReported: number;
  };
  readonly alerts: {
    readonly open: number;
    readonly acknowledged: number;
    /** OPEN and ACKNOWLEDGED alerts of CRITICAL severity. */
    readonly critical: number;
  };
  /** Service requests PENDING, ACCEPTED or IN_PROGRESS. */
  readonly activeServiceRequests: number;
  /** The active service requests of each status. */
  readonly activeServiceRequestsByStatus: {
    readonly pending: number;
    readonly accepted: number;
    readonly inProgress: number;
  };
}
