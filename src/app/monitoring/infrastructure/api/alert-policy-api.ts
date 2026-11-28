import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, type Observable } from 'rxjs';
import { BaseApi } from '@shared/infrastructure/api/base-api';
import type { AlertPolicy } from '@monitoring/domain/model/alert-policy.entity';
import type { DoorPolicy } from '@monitoring/domain/value-objects/door-policy';
import type { AlertPolicyPort } from '@monitoring/application/ports/alert-policy.port';
import { MonitoringApiEndpoint } from '@monitoring/infrastructure/api/monitoring-api-endpoint';
import { MonitoringAssembler } from '@monitoring/infrastructure/api/monitoring-assembler';
import { mapMonitoringErrors } from '@monitoring/infrastructure/api/monitoring-error-mapping';

/**
 * AlertPolicyApi implements the AlertPolicyPort with `GET /alert-policies/equipment/{equipmentId}` and
 * `PUT /alert-policies`.
 */
@Injectable({
  providedIn: 'root',
})
export class AlertPolicyApi extends BaseApi implements AlertPolicyPort {
  private readonly endpoint = new MonitoringApiEndpoint(inject(HttpClient));
  private readonly assembler = new MonitoringAssembler();

  getApplicablePolicy(equipmentId: number): Observable<AlertPolicy> {
    return this.endpoint.getApplicablePolicy(equipmentId).pipe(
      mapMonitoringErrors(),
      map((resource) => this.assembler.toAlertPolicyFromResource(resource)),
    );
  }

  updatePolicy(
    equipmentId: number,
    policy: AlertPolicy,
    door: DoorPolicy,
  ): Observable<AlertPolicy> {
    return this.endpoint
      .updatePolicy({
        equipment_id: equipmentId,
        sustained_excursion_minutes: policy.sustained_excursion_minutes,
        hysteresis_margin_celsius: policy.hysteresis_margin_celsius,
        missed_sync_windows_for_offline: policy.missed_sync_windows_for_offline,
        door_open_light_threshold_percent: door.door_open_light_threshold_percent,
        door_open_alert_minutes: door.door_open_alert_minutes,
        light_debounce_seconds: door.light_debounce_seconds,
      })
      .pipe(
        mapMonitoringErrors(),
        map((resource) => this.assembler.toAlertPolicyFromResource(resource)),
      );
  }
}
