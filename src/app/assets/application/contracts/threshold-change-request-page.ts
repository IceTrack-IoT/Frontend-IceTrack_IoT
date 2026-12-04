import type { ThresholdChangeRequest } from '@assets/domain/model/threshold-change-request.entity';
import type { ThresholdChangeRequestStatus } from '@assets/domain/value-objects/threshold-change-request-status';

/** The longest reason, in characters, the owner may give to reject a threshold change request. */
export const THRESHOLD_CHANGE_REJECTION_REASON_MAX_LENGTH = 500;

/**
 * The filters and paging the backend supports when listing threshold change requests. Every filter only
 * narrows the requests made on the owner's own equipment.
 */
export interface ThresholdChangeRequestQuery {
  /** The equipment the requests were made on, or null for every equipment item. */
  readonly equipmentId: number | null;
  /** The statuses to keep; empty keeps every status. */
  readonly statuses: readonly ThresholdChangeRequestStatus[];
  /** The zero-based page index. */
  readonly page: number;
  /** The number of items per page, from 1 to 100. */
  readonly size: number;
}

/**
 * One page of threshold change requests, newest first.
 */
export interface ThresholdChangeRequestPage {
  readonly items: readonly ThresholdChangeRequest[];
  /** The zero-based page index. */
  readonly page: number;
  readonly size: number;
  /** The number of requests matching the filters. */
  readonly totalElements: number;
  readonly totalPages: number;
}
