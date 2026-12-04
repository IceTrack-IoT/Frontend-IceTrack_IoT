import type { BaseEntity } from '@shared/domain/model/base-entity';
import type { TemperatureThreshold } from '@assets/domain/value-objects/temperature-threshold';
import { ThresholdChangeRequestStatus } from '@assets/domain/value-objects/threshold-change-request-status';

/**
 * Represents a technician's proposal to change the temperature threshold of an equipment item, decided by
 * its owner. Proposing changes nothing on the equipment: only an approval applies the proposed band.
 *
 * `previous_threshold` is the band in force when the proposal was made and `proposed_threshold` the one
 * the technician asks for. `equipment_name` and `technician_name` are null when unknown. The proposal keeps
 * the service request the technician was working on, even after that request ended.
 */
export class ThresholdChangeRequest implements BaseEntity {
  readonly id: number;
  readonly equipment_id: number;
  readonly equipment_name: string | null;
  readonly technician_id: number;
  readonly technician_name: string | null;
  readonly service_request_id: number;
  readonly previous_threshold: TemperatureThreshold;
  readonly proposed_threshold: TemperatureThreshold;
  readonly reason: string;
  readonly status: ThresholdChangeRequestStatus;
  readonly requested_at: Date;
  /** When the proposal left PENDING; null while it is pending. */
  readonly resolved_at: Date | null;
  /** Why the owner rejected it; null in any other status. */
  readonly rejection_reason: string | null;

  /**
   * Creates a new instance of the ThresholdChangeRequest class.
   *
   * @param request - An object containing the properties of the proposal.
   */
  public constructor(request: {
    id: number;
    equipment_id: number;
    equipment_name: string | null;
    technician_id: number;
    technician_name: string | null;
    service_request_id: number;
    previous_threshold: TemperatureThreshold;
    proposed_threshold: TemperatureThreshold;
    reason: string;
    status: ThresholdChangeRequestStatus;
    requested_at: Date;
    resolved_at: Date | null;
    rejection_reason: string | null;
  }) {
    this.id = request.id;
    this.equipment_id = request.equipment_id;
    this.equipment_name = request.equipment_name;
    this.technician_id = request.technician_id;
    this.technician_name = request.technician_name;
    this.service_request_id = request.service_request_id;
    this.previous_threshold = request.previous_threshold;
    this.proposed_threshold = request.proposed_threshold;
    this.reason = request.reason;
    this.status = request.status;
    this.requested_at = request.requested_at;
    this.resolved_at = request.resolved_at;
    this.rejection_reason = request.rejection_reason;
  }

  /**
   * Whether the owner can still approve or reject the proposal.
   * @returns True while the proposal is pending.
   */
  isPending(): boolean {
    return this.status === ThresholdChangeRequestStatus.PENDING;
  }
}
