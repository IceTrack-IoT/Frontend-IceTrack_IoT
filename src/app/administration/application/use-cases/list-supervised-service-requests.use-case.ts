import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import type {
  SupervisedServiceRequest,
  SupervisionPage,
} from '@administration/application/contracts/platform-supervision';
import { PlatformSupervisionPort } from '@administration/application/ports/platform-supervision.port';

/**
 * Reads one page of every request of the platform, newest first.
 */
@Injectable({
  providedIn: 'root',
})
export class ListSupervisedServiceRequestsUseCase {
  private readonly port = inject(PlatformSupervisionPort);

  /**
   * @param statuses - The statuses to keep; empty for every status.
   * @param page - The zero-based page index.
   * @returns An Observable of the page of requests.
   */
  execute(
    statuses: readonly string[],
    page: number,
  ): Observable<SupervisionPage<SupervisedServiceRequest>> {
    return this.port.listServiceRequests(statuses, page);
  }
}
