import { type HttpClient, HttpParams } from '@angular/common/http';
import type { Observable } from 'rxjs';
import { environment } from '@env/environment';
import type { TechnicianDirectoryQuery } from '@profiles/application/contracts/technician-directory-query';
import type { TechnicianProfileResource } from '@profiles/infrastructure/api/technician-profile.response';
import type {
  PagedTechnicianPublicProfileResource,
  TechnicianPublicProfileResource,
} from '@profiles/infrastructure/api/technician-public-profile.response';

/**
 * TechnicianProfileApiEndpoint sends the owner-facing, read-only requests of the
 * `TechnicianProfilesController`.
 */
export class TechnicianProfileApiEndpoint {
  private readonly directoryEndpointUrl = `${environment.iceTrackProviderApiBaseUrl}${environment.iceTrackProviderTechnicianProfilesEndpointPath}`;
  private readonly publicDirectoryEndpointUrl = `${environment.iceTrackProviderApiBaseUrl}${environment.iceTrackProviderTechnicianPublicDirectoryEndpointPath}`;
  private readonly publicProfileEndpointUrl = `${environment.iceTrackProviderApiBaseUrl}${environment.iceTrackProviderTechnicianPublicProfileEndpointPath}`;

  constructor(private readonly http: HttpClient) {}

  /**
   * Retrieves the technician directory (`GET /profiles/technicians`).
   * @returns An Observable of the TechnicianProfileResource array.
   */
  getAll(): Observable<TechnicianProfileResource[]> {
    return this.http.get<TechnicianProfileResource[]>(this.directoryEndpointUrl);
  }

  /**
   * Retrieves one page of the public technician directory
   * (`GET /profiles/technicians/public?search&speciality&min_rating&served_me&sort&page&size`). Filters
   * left empty are not sent.
   * @param query - The search, filters, order and page; the search is sent as it comes.
   * @returns An Observable of the PagedTechnicianPublicProfileResource.
   */
  getPublicDirectory(
    query: TechnicianDirectoryQuery,
  ): Observable<PagedTechnicianPublicProfileResource> {
    let params = new HttpParams()
      .set('sort', query.sort)
      .set('page', query.page)
      .set('size', query.size);
    if (query.search !== '') {
      params = params.set('search', query.search);
    }
    if (query.speciality !== '') {
      params = params.set('speciality', query.speciality);
    }
    if (query.minRating !== null) {
      params = params.set('min_rating', query.minRating);
    }
    if (query.servedMe) {
      params = params.set('served_me', true);
    }
    return this.http.get<PagedTechnicianPublicProfileResource>(this.publicDirectoryEndpointUrl, {
      params,
    });
  }

  /**
   * Retrieves the public profile of a technician (`GET /profiles/technicians/{technicianId}/public`).
   * @param technicianId - The identifier of the technician profile.
   * @returns An Observable of the TechnicianPublicProfileResource.
   */
  getPublicProfile(technicianId: number): Observable<TechnicianPublicProfileResource> {
    return this.http.get<TechnicianPublicProfileResource>(
      this.publicProfileEndpointUrl.replace('{technicianId}', String(technicianId)),
    );
  }
}
