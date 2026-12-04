import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import type {
  ThresholdChangeRequestPage,
  ThresholdChangeRequestQuery,
} from '@assets/application/contracts/threshold-change-request-page';
import { ThresholdChangeRequestPort } from '@assets/application/ports/threshold-change-request.port';

/**
 * Loads one page of the threshold change requests made on the owner's equipment, newest first.
 */
@Injectable({
  providedIn: 'root',
})
export class LoadThresholdChangeRequestsUseCase {
  private readonly port = inject(ThresholdChangeRequestPort);

  /**
   * @param query - The filters and paging.
   * @returns An Observable of the page.
   */
  execute(query: ThresholdChangeRequestQuery): Observable<ThresholdChangeRequestPage> {
    return this.port.listRequests(query);
  }
}
