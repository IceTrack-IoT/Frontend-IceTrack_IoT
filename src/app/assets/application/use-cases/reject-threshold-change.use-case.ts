import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import type { ThresholdChangeRequest } from '@assets/domain/model/threshold-change-request.entity';
import { ThresholdChangeRequestPort } from '@assets/application/ports/threshold-change-request.port';

/**
 * Rejects a technician's pending threshold change request with a reason. The threshold of the equipment
 * does not change.
 */
@Injectable({
  providedIn: 'root',
})
export class RejectThresholdChangeUseCase {
  private readonly port = inject(ThresholdChangeRequestPort);

  /**
   * @param requestId - The identifier of the pending request.
   * @param reason - Why the owner rejects it; sent without surrounding spaces.
   * @returns An Observable of the rejected request.
   */
  execute(requestId: number, reason: string): Observable<ThresholdChangeRequest> {
    return this.port.rejectRequest(requestId, reason.trim());
  }
}
