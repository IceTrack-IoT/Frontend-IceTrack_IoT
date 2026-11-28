import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import type { AlertPolicy } from '@monitoring/domain/model/alert-policy.entity';
import type { DoorPolicy } from '@monitoring/domain/value-objects/door-policy';
import { AlertPolicyPort } from '@monitoring/application/ports/alert-policy.port';

/**
 * Replaces the door policy of an equipment item, keeping the rest of its alert policy. The edge gateway
 * downloads the change on its next configuration poll; the client never detects door openings itself.
 */
@Injectable({
  providedIn: 'root',
})
export class UpdateDoorPolicyUseCase {
  private readonly port = inject(AlertPolicyPort);

  /**
   * @param equipmentId - The identifier of the equipment.
   * @param policy - The alert policy that applies today; its other values are kept.
   * @param door - The new door policy.
   * @returns An Observable of the equipment's policy after the change.
   */
  execute(equipmentId: number, policy: AlertPolicy, door: DoorPolicy): Observable<AlertPolicy> {
    return this.port.updatePolicy(equipmentId, policy, door);
  }
}
