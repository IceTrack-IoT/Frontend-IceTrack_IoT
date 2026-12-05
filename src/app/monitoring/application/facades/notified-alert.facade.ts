import { inject, Injectable } from '@angular/core';
import { catchError, map, type Observable, throwError } from 'rxjs';
import { MonitoringError } from '@monitoring/application/contracts/monitoring-error';
import { AlertsPort } from '@monitoring/application/ports/alerts.port';
import { NotificationsError } from '@notifications/application/contracts/notifications-error';
import type { AlertAcknowledgementPort } from '@notifications/application/ports/alert-acknowledgement.port';

/**
 * NotifiedAlertFacade implements the AlertAcknowledgementPort of Notifications with the alerts of
 * Monitoring and Alerting, so an owner can acknowledge an alert from its notification. Only the outcome
 * crosses the boundary: a rejection is translated into the Notifications error vocabulary.
 */
@Injectable({
  providedIn: 'root',
})
export class NotifiedAlertFacade implements AlertAcknowledgementPort {
  private readonly alerts = inject(AlertsPort);

  acknowledgeAlert(alertId: number): Observable<void> {
    return this.alerts.acknowledgeAlert(alertId).pipe(
      map(() => undefined),
      catchError((error: unknown) => throwError(() => toNotificationsError(error))),
    );
  }
}

function toNotificationsError(error: unknown): unknown {
  if (!(error instanceof MonitoringError)) {
    return error;
  }
  switch (error.code) {
    case 'INVALID_STATUS_TRANSITION':
      return new NotificationsError('ALERT_NOT_OPEN', 'The alert is no longer open.');
    case 'NOT_FOUND':
      return new NotificationsError('NOT_FOUND', 'The alert does not exist.');
    case 'ACCESS_DENIED':
      return new NotificationsError('ACCESS_DENIED', 'The alert cannot be acknowledged.');
    default:
      return error;
  }
}
