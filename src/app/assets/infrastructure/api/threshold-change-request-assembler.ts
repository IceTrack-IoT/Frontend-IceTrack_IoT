import { ThresholdChangeRequest } from '@assets/domain/model/threshold-change-request.entity';
import { isThresholdChangeRequestStatus } from '@assets/domain/value-objects/threshold-change-request-status';
import type { ThresholdChangeRequestPage } from '@assets/application/contracts/threshold-change-request-page';
import type {
  PagedThresholdChangeRequestResource,
  ThresholdChangeRequestResource,
} from '@assets/infrastructure/api/threshold-change-request.response';

/**
 * ThresholdChangeRequestAssembler converts the threshold change request resources into domain entities and
 * application contracts.
 *
 * A resource carrying a status outside the documented enumeration or an unreadable instant is rejected with
 * an error instead of being shown wrongly.
 */
export class ThresholdChangeRequestAssembler {
  /**
   * Converts a ThresholdChangeRequestResource to a ThresholdChangeRequest entity.
   * @param resource - The resource to convert.
   * @returns The corresponding ThresholdChangeRequest entity.
   */
  toRequestFromResource(resource: ThresholdChangeRequestResource): ThresholdChangeRequest {
    if (!isThresholdChangeRequestStatus(resource.status)) {
      throw new Error('The threshold change request has an unknown status.');
    }
    return new ThresholdChangeRequest({
      id: resource.id,
      equipment_id: resource.equipment_id,
      equipment_name: resource.equipment_name ?? null,
      technician_id: resource.technician_id,
      technician_name: resource.technician_name ?? null,
      service_request_id: resource.service_request_id,
      previous_threshold: {
        min_celsius: resource.previous_min_celsius,
        max_celsius: resource.previous_max_celsius,
      },
      proposed_threshold: { min_celsius: resource.min_celsius, max_celsius: resource.max_celsius },
      reason: resource.reason,
      status: resource.status,
      requested_at: toInstant(resource.requested_at),
      resolved_at:
        resource.resolved_at === null || resource.resolved_at === undefined
          ? null
          : toInstant(resource.resolved_at),
      rejection_reason: resource.rejection_reason ?? null,
    });
  }

  /**
   * Converts a PagedThresholdChangeRequestResource to a ThresholdChangeRequestPage.
   * @param resource - The resource to convert.
   * @returns The corresponding page.
   */
  toPageFromResource(resource: PagedThresholdChangeRequestResource): ThresholdChangeRequestPage {
    return {
      items: resource.content.map((item) => this.toRequestFromResource(item)),
      page: resource.page,
      size: resource.size,
      totalElements: resource.total_elements,
      totalPages: resource.total_pages,
    };
  }
}

function toInstant(value: string): Date {
  const instant = new Date(value);
  if (Number.isNaN(instant.getTime())) {
    throw new Error('The threshold change request resource has an unreadable instant.');
  }
  return instant;
}
