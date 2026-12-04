import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, type Observable } from 'rxjs';
import { BaseApi } from '@shared/infrastructure/api/base-api';
import type { ThresholdChangeRequest } from '@assets/domain/model/threshold-change-request.entity';
import type {
  ThresholdChangeRequestPage,
  ThresholdChangeRequestQuery,
} from '@assets/application/contracts/threshold-change-request-page';
import type { ThresholdChangeRequestPort } from '@assets/application/ports/threshold-change-request.port';
import { mapAssetsErrors } from '@assets/infrastructure/api/assets-error-mapping';
import { ThresholdChangeRequestAssembler } from '@assets/infrastructure/api/threshold-change-request-assembler';
import { ThresholdChangeRequestsApiEndpoint } from '@assets/infrastructure/api/threshold-change-requests-api-endpoint';

/**
 * ThresholdChangeRequestsApi implements the ThresholdChangeRequestPort against the owner endpoints of the
 * threshold change requests of Assets Management.
 */
@Injectable({
  providedIn: 'root',
})
export class ThresholdChangeRequestsApi extends BaseApi implements ThresholdChangeRequestPort {
  private readonly endpoint = new ThresholdChangeRequestsApiEndpoint(inject(HttpClient));
  private readonly assembler = new ThresholdChangeRequestAssembler();

  listRequests(query: ThresholdChangeRequestQuery): Observable<ThresholdChangeRequestPage> {
    return this.endpoint
      .listRequests({
        equipmentId: query.equipmentId,
        statuses: query.statuses,
        page: query.page,
        size: query.size,
      })
      .pipe(
        mapAssetsErrors(),
        map((resource) => this.assembler.toPageFromResource(resource)),
      );
  }

  getRequest(requestId: number): Observable<ThresholdChangeRequest> {
    return this.endpoint.getRequest(requestId).pipe(
      mapAssetsErrors(),
      map((resource) => this.assembler.toRequestFromResource(resource)),
    );
  }

  approveRequest(requestId: number): Observable<ThresholdChangeRequest> {
    return this.endpoint.approveRequest(requestId).pipe(
      mapAssetsErrors(),
      map((resource) => this.assembler.toRequestFromResource(resource)),
    );
  }

  rejectRequest(requestId: number, reason: string): Observable<ThresholdChangeRequest> {
    return this.endpoint.rejectRequest(requestId, { reason }).pipe(
      mapAssetsErrors(),
      map((resource) => this.assembler.toRequestFromResource(resource)),
    );
  }
}
