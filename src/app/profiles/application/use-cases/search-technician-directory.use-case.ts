import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { ProfilesPort } from '@profiles/application/ports/profiles.port';
import type { TechnicianPublicProfilePage } from '@profiles/application/contracts/technician-public-profile-page';
import {
  type TechnicianDirectoryQuery,
  TECHNICIAN_SEARCH_MAX_LENGTH,
  TECHNICIAN_SEARCH_MIN_LENGTH,
} from '@profiles/application/contracts/technician-directory-query';

/**
 * Reads one page of the public technician directory, searched, filtered, ordered and paged by the backend.
 * A search shorter than the minimum is not sent, so the directory is read without it; a longer one is cut
 * to the maximum.
 */
@Injectable({
  providedIn: 'root',
})
export class SearchTechnicianDirectoryUseCase {
  private readonly port = inject(ProfilesPort);

  /**
   * @param query - The search, filters, order and page.
   * @returns An Observable of the page.
   */
  execute(query: TechnicianDirectoryQuery): Observable<TechnicianPublicProfilePage> {
    const search = query.search.trim();
    return this.port.listTechnicianPublicProfiles({
      ...query,
      search:
        search.length < TECHNICIAN_SEARCH_MIN_LENGTH
          ? ''
          : search.slice(0, TECHNICIAN_SEARCH_MAX_LENGTH),
      speciality: query.speciality.trim(),
    });
  }
}
