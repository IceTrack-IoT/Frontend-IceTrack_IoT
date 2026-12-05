import type { Observable } from 'rxjs';

/**
 * AlertAcknowledgementPort lets Notifications acknowledge, from a notification, the alert it was raised
 * for. Monitoring and Alerting owns the alert and implements this port with an application facade.
 *
 * Declared as an abstract class so it can be used as an Angular dependency injection token.
 */
export abstract class AlertAcknowledgementPort {
  /**
   * Acknowledges an OPEN alert of the signed-in owner.
   * Fails with a NotificationsError: `ALERT_NOT_OPEN` when somebody already took charge of the alert,
   * `NOT_FOUND` when it does not exist or is not the owner's.
   * @param alertId - The identifier of the alert.
   * @returns An Observable that completes once the alert is acknowledged.
   */
  abstract acknowledgeAlert(alertId: number): Observable<void>;
}
