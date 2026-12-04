import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import type {
  TechnicianCandidatePage,
  TechnicianCandidateSearch,
} from '@service/application/contracts/technician-candidate';
import { TechnicianProfilePort } from '@service/application/ports/technician-profile.port';

/**
 * Loads a page of the technicians an owner can assign, searched by the backend and ordered by name, with
 * the statistics needed to choose one.
 */
@Injectable({
  providedIn: 'root',
})
export class LoadTechnicianCandidatesUseCase {
  private readonly technicianProfiles = inject(TechnicianProfilePort);

  /**
   * @param search - The text and page to read.
   * @returns An Observable of the page of candidates.
   */
  execute(search: TechnicianCandidateSearch): Observable<TechnicianCandidatePage> {
    return this.technicianProfiles.searchTechnicianCandidates(search);
  }
}
