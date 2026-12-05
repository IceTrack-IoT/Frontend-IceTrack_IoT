import { inject, Injectable } from '@angular/core';
import { map, type Observable, throwError } from 'rxjs';
import type { Notification } from '@notifications/domain/model/notification.entity';
import { SourceAlertStatus } from '@notifications/domain/value-objects/source-alert-status';
import { NotificationsError } from '@notifications/application/contracts/notifications-error';
import { AlertAcknowledgementPort } from '@notifications/application/ports/alert-acknowledgement.port';

/**
 * Acknowledges, from a notification, the OPEN alert it was raised for: the owner takes charge of it
 * without resolving it yet. The backend then reads every notification of that alert; the one answered here
 * already reflects it, so the inbox need not wait for that.
 */
@Injectable({
  providedIn: 'root',
})
export class AcknowledgeNotifiedAlertUseCase {
  private readonly alerts = inject(AlertAcknowledgementPort);

  /**
   * @param notification - The notification whose alert is acknowledged.
   * @returns An Observable of the notification as it stands once the alert is acknowledged.
   */
  execute(notification: Notification): Observable<Notification> {
    const alertId = notification.source_alert_id;
    if (alertId === null || !notification.hasOpenAlert()) {
      return throwError(
        () =>
          new NotificationsError('ALERT_NOT_OPEN', 'The alert of the notification is not open.'),
      );
    }
    return this.alerts
      .acknowledgeAlert(alertId)
      .pipe(
        map(() => notification.followingSourceAlert(SourceAlertStatus.ACKNOWLEDGED, new Date())),
      );
  }
}
