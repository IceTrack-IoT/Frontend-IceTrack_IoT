import { type HttpClient, HttpParams } from '@angular/common/http';
import type { Observable } from 'rxjs';
import { environment } from '@env/environment';
import type { RejectThresholdChangeRequest } from '@assets/infrastructure/api/assets.requests';
import type {
  PagedThresholdChangeRequestResource,
  ThresholdChangeRequestResource,
} from '@assets/infrastructure/api/threshold-change-request.response';

const baseUrl = environment.iceTrackProviderApiBaseUrl;

/** The threshold change request list filters and paging, as query parameter values. */
export interface ThresholdChangeRequestListParams {
  equipmentId: number | null;
  statuses: readonly string[];
  page: number;
  size: number;
}

/**
 * ThresholdChangeRequestsApiEndpoint sends the owner requests of the `ThresholdChangeRequestsController`.
 */
export class ThresholdChangeRequestsApiEndpoint {
  private readonly requestsUrl = `${baseUrl}${environment.iceTrackProviderThresholdChangeRequestsEndpointPath}`;
  private readonly requestByIdUrl = `${baseUrl}${environment.iceTrackProviderThresholdChangeRequestByIdEndpointPath}`;
  private readonly approveUrl = `${baseUrl}${environment.iceTrackProviderApproveThresholdChangeRequestEndpointPath}`;
  private readonly rejectUrl = `${baseUrl}${environment.iceTrackProviderRejectThresholdChangeRequestEndpointPath}`;

  constructor(private readonly http: HttpClient) {}

  /**
   * `GET /assets/threshold-change-requests?status&equipment_id&page&size`. The statuses are sent
   * comma-separated; none keeps every status.
   */
  listRequests(
    params: ThresholdChangeRequestListParams,
  ): Observable<PagedThresholdChangeRequestResource> {
    let query = new HttpParams().set('page', params.page).set('size', params.size);
    if (params.statuses.length > 0) {
      query = query.set('status', params.statuses.join(','));
    }
    if (params.equipmentId !== null) {
      query = query.set('equipment_id', params.equipmentId);
    }
    return this.http.get<PagedThresholdChangeRequestResource>(this.requestsUrl, { params: query });
  }

  /** `GET /assets/threshold-change-requests/{requestId}` */
  getRequest(requestId: number): Observable<ThresholdChangeRequestResource> {
    return this.http.get<ThresholdChangeRequestResource>(withId(this.requestByIdUrl, requestId));
  }

  /** `PUT /assets/threshold-change-requests/{requestId}/approve`, without a body. */
  approveRequest(requestId: number): Observable<ThresholdChangeRequestResource> {
    return this.http.put<ThresholdChangeRequestResource>(withId(this.approveUrl, requestId), null);
  }

  /** `PUT /assets/threshold-change-requests/{requestId}/reject` */
  rejectRequest(
    requestId: number,
    request: RejectThresholdChangeRequest,
  ): Observable<ThresholdChangeRequestResource> {
    return this.http.put<ThresholdChangeRequestResource>(
      withId(this.rejectUrl, requestId),
      request,
    );
  }
}

function withId(url: string, id: number): string {
  return url.replace('{requestId}', encodeURIComponent(String(id)));
}
