import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import type { SupervisedAlert } from '@administration/application/contracts/platform-supervision';
import { PlatformSupervisionPort } from '@administration/application/ports/platform-supervision.port';

/**
 * Reads every OPEN or ACKNOWLEDGED alert of the platform, most recently opened first.
 */
@Injectable({
  providedIn: 'root',
})
export class ListSupervisedAlertsUseCase {
  private readonly port = inject(PlatformSupervisionPort);

  /** @returns An Observable of the active alerts. */
  execute(): Observable<SupervisedAlert[]> {
    return this.port.listActiveAlerts();
  }
}
