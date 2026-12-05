import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { AlertPolicy } from '@monitoring/domain/model/alert-policy.entity';
import { AlertPolicyPort } from '@monitoring/application/ports/alert-policy.port';

/**
 * Replaces the excursion time before alerting of an equipment item, keeping the rest of its alert policy,
 * door policy included. The edge gateway downloads the change on its next configuration poll.
 */
@Injectable({
  providedIn: 'root',
})
export class UpdateExcursionTimeUseCase {
  private readonly port = inject(AlertPolicyPort);

  /**
   * @param equipmentId - The identifier of the equipment.
   * @param policy - The alert policy that applies today; its other values are kept.
   * @param sustainedExcursionMinutes - The new minutes an excursion must last before it alerts.
   * @returns An Observable of the equipment's policy after the change.
   */
  execute(
    equipmentId: number,
    policy: AlertPolicy,
    sustainedExcursionMinutes: number,
  ): Observable<AlertPolicy> {
    const updated = new AlertPolicy({
      id: policy.id,
      equipment_id: policy.equipment_id,
      sustained_excursion_minutes: sustainedExcursionMinutes,
      hysteresis_margin_celsius: policy.hysteresis_margin_celsius,
      missed_sync_windows_for_offline: policy.missed_sync_windows_for_offline,
      active: policy.active,
      door: policy.door,
    });
    return this.port.updatePolicy(equipmentId, updated, policy.door);
  }
}
