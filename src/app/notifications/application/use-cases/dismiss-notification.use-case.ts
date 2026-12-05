import { inject, Injectable } from '@angular/core';
import { type Observable, throwError } from 'rxjs';
import type { Notification } from '@notifications/domain/model/notification.entity';
import { NotificationsError } from '@notifications/application/contracts/notifications-error';
import { NotificationsPort } from '@notifications/application/ports/notifications.port';

/**
 * Archives one of the signed-in user's notifications: it leaves the active inbox and is read. It is not
 * deleted. A notification whose alert is still open cannot be archived: the alert must be taken charge of
 * first.
 */
@Injectable({
  providedIn: 'root',
})
export class DismissNotificationUseCase {
  private readonly notifications = inject(NotificationsPort);

  /**
   * @param notification - The notification to dismiss.
   * @returns An Observable of the dismissed notification, as the backend recorded it.
   */
  execute(notification: Notification): Observable<Notification> {
    if (notification.hasOpenAlert()) {
      return throwError(
        () =>
          new NotificationsError(
            'NOTIFICATION_CONFLICT',
            'The alert of the notification is still open.',
          ),
      );
    }
    if (!notification.canBeDismissed()) {
      return throwError(
        () => new NotificationsError('VALIDATION_ERROR', 'The notification is already archived.'),
      );
    }
    return this.notifications.dismiss(notification.id);
  }
}
