import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import type { PlatformSummary } from '@administration/application/contracts/platform-supervision';
import { PlatformSupervisionPort } from '@administration/application/ports/platform-supervision.port';

/**
 * Reads the counts that describe the whole platform: accounts, sites, units, boards, alerts and requests.
 */
@Injectable({
  providedIn: 'root',
})
export class LoadPlatformSummaryUseCase {
  private readonly port = inject(PlatformSupervisionPort);

  /** @returns An Observable of the counts. */
  execute(): Observable<PlatformSummary> {
    return this.port.getSummary();
  }
}
