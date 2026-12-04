/**
 * ThresholdChangeRequestResource is returned by the endpoints of `ThresholdChangeRequestsController`.
 * `min_celsius` and `max_celsius` are the proposed band; `previous_*` the band in force when it was proposed.
 */
export interface ThresholdChangeRequestResource {
  id: number;
  equipment_id: number;
  equipment_name?: string | null;
  technician_id: number;
  technician_name?: string | null;
  service_request_id: number;
  previous_min_celsius: number;
  previous_max_celsius: number;
  min_celsius: number;
  max_celsius: number;
  reason: string;
  status: string;
  requested_at: string;
  resolved_at?: string | null;
  rejection_reason?: string | null;
}

/**
 * PagedThresholdChangeRequestResource is returned by `GET /assets/threshold-change-requests`, newest first.
 */
export interface PagedThresholdChangeRequestResource {
  content: ThresholdChangeRequestResource[];
  page: number;
  size: number;
  total_elements: number;
  total_pages: number;
}
