import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import type { ThresholdChangeRequest } from '@assets/domain/model/threshold-change-request.entity';
import { ThresholdChangeRequestPort } from '@assets/application/ports/threshold-change-request.port';

/**
 * Approves a technician's pending threshold change request. The backend applies the proposed band to the
 * equipment and raises its configuration and concurrency versions, so the equipment must be read again.
 */
@Injectable({
  providedIn: 'root',
})
export class ApproveThresholdChangeUseCase {
  private readonly port = inject(ThresholdChangeRequestPort);

  /**
   * @param requestId - The identifier of the pending request.
   * @returns An Observable of the approved request.
   */
  execute(requestId: number): Observable<ThresholdChangeRequest> {
    return this.port.approveRequest(requestId);
  }
}
