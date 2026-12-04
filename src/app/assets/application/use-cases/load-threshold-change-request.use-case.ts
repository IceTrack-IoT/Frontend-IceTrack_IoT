import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import type { ThresholdChangeRequest } from '@assets/domain/model/threshold-change-request.entity';
import { ThresholdChangeRequestPort } from '@assets/application/ports/threshold-change-request.port';

/**
 * Reads one threshold change request made on the owner's equipment, for example to learn how it was
 * resolved after a decision on it was refused.
 */
@Injectable({
  providedIn: 'root',
})
export class LoadThresholdChangeRequestUseCase {
  private readonly port = inject(ThresholdChangeRequestPort);

  /**
   * @param requestId - The identifier of the request.
   * @returns An Observable of the request.
   */
  execute(requestId: number): Observable<ThresholdChangeRequest> {
    return this.port.getRequest(requestId);
  }
}
