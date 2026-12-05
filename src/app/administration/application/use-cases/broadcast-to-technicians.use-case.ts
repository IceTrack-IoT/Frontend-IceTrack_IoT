import { inject, Injectable } from '@angular/core';
import { type Observable, throwError } from 'rxjs';
import { AdministrationError } from '@administration/application/contracts/administration-error';
import {
  BROADCAST_BODY_MAX_LENGTH,
  BROADCAST_TITLE_MAX_LENGTH,
  type TechnicianBroadcast,
} from '@administration/application/contracts/platform-supervision';
import { PlatformSupervisionPort } from '@administration/application/ports/platform-supervision.port';

/**
 * Sends a general notice to every technician signed in on the mobile application. An empty or too long
 * title or text is refused before it is sent.
 */
@Injectable({
  providedIn: 'root',
})
export class BroadcastToTechniciansUseCase {
  private readonly port = inject(PlatformSupervisionPort);

  /**
   * @param broadcast - The title and the text; they must not carry personal data.
   * @returns An Observable of whether the push service accepted the notice.
   */
  execute(broadcast: TechnicianBroadcast): Observable<boolean> {
    const title = broadcast.title.trim();
    const body = broadcast.body.trim();
    if (
      title === '' ||
      body === '' ||
      title.length > BROADCAST_TITLE_MAX_LENGTH ||
      body.length > BROADCAST_BODY_MAX_LENGTH
    ) {
      return throwError(
        () =>
          new AdministrationError(
            'VALIDATION_ERROR',
            'The notice title or text is empty or too long.',
          ),
      );
    }
    return this.port.broadcastToTechnicians({ title, body });
  }
}
