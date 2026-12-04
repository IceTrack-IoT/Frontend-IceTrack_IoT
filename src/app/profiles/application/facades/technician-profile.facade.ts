import { inject, Injectable } from '@angular/core';
import { catchError, map, type Observable, throwError } from 'rxjs';
import type { TechnicianPublicProfile } from '@profiles/domain/model/technician-public-profile.entity';
import { LoadTechnicianDirectoryUseCase } from '@profiles/application/use-cases/load-technician-directory.use-case';
import { LoadTechnicianPublicProfileUseCase } from '@profiles/application/use-cases/load-technician-public-profile.use-case';
import { SearchTechnicianDirectoryUseCase } from '@profiles/application/use-cases/search-technician-directory.use-case';
import { INITIAL_TECHNICIAN_DIRECTORY_QUERY } from '@profiles/application/contracts/technician-directory-query';
import { ProfilesError } from '@profiles/application/contracts/profiles-error';
import { ServiceRequestsError } from '@service/application/contracts/service-requests-error';
import type {
  TechnicianCandidate,
  TechnicianCandidatePage,
  TechnicianCandidateSearch,
  TechnicianSummary,
} from '@service/application/contracts/technician-candidate';
import type { TechnicianProfilePort } from '@service/application/ports/technician-profile.port';

/** The candidates shown per page of the assignment dialog. */
const CANDIDATES_PAGE_SIZE = 10;

/**
 * TechnicianProfileFacade implements the TechnicianProfilePort of Service Request Management with the
 * Profiles use cases. It exposes only the read-only technician data needed for assignment decisions:
 * identifier, name, speciality, certification and the statistics of the public profile, all read from the
 * public technician directory. Contact data and account identifiers never leave Profiles.
 */
@Injectable({
  providedIn: 'root',
})
export class TechnicianProfileFacade implements TechnicianProfilePort {
  private readonly loadTechnicianDirectoryUseCase = inject(LoadTechnicianDirectoryUseCase);
  private readonly loadTechnicianPublicProfileUseCase = inject(LoadTechnicianPublicProfileUseCase);
  private readonly searchTechnicianDirectoryUseCase = inject(SearchTechnicianDirectoryUseCase);

  listTechnicians(): Observable<TechnicianSummary[]> {
    return this.loadTechnicianDirectoryUseCase
      .execute()
      .pipe(map((profiles) => profiles.map((profile) => toSummary(profile))));
  }

  searchTechnicianCandidates(
    search: TechnicianCandidateSearch,
  ): Observable<TechnicianCandidatePage> {
    return this.searchTechnicianDirectoryUseCase
      .execute({
        ...INITIAL_TECHNICIAN_DIRECTORY_QUERY,
        search: search.search,
        page: search.page,
        size: CANDIDATES_PAGE_SIZE,
      })
      .pipe(
        map((page) => ({
          items: page.items.map((profile) => toCandidate(profile)),
          page: page.page,
          totalPages: page.totalPages,
          totalElements: page.totalElements,
        })),
        // Service Request Management tells a throttled search apart to ask the owner to wait.
        catchError((error: unknown) =>
          throwError(() =>
            error instanceof ProfilesError && error.code === 'TOO_MANY_REQUESTS'
              ? new ServiceRequestsError(
                  'TOO_MANY_REQUESTS',
                  'The technician search was throttled.',
                )
              : error,
          ),
        ),
      );
  }

  getTechnicianCandidate(technicianId: number): Observable<TechnicianCandidate> {
    return this.loadTechnicianPublicProfileUseCase
      .execute(technicianId)
      .pipe(map((publicProfile) => toCandidate(publicProfile)));
  }
}

function toSummary(profile: TechnicianPublicProfile): TechnicianSummary {
  return {
    technicianId: profile.id,
    fullName: profile.full_name,
    speciality: profile.speciality,
    certificationNumber: profile.certification_number,
  };
}

function toCandidate(profile: TechnicianPublicProfile): TechnicianCandidate {
  return {
    ...toSummary(profile),
    profileAvailable: true,
    completedServices: profile.completed_services,
    // A technician without reviews has no average, never an average of zero.
    averageRating: profile.rating,
  };
}
