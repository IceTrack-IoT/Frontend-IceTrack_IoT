import type { Observable } from 'rxjs';
import type {
  TechnicianCandidate,
  TechnicianCandidatePage,
  TechnicianCandidateSearch,
  TechnicianSummary,
} from '@service/application/contracts/technician-candidate';

/**
 * TechnicianProfilePort gives Service Request Management the read-only technician data it needs for
 * assignment decisions and service history. Profiles owns the technician profiles and implements this
 * port with an application facade; it exposes no technician editing or service-request behavior.
 *
 * Declared as an abstract class so it can be used as an Angular dependency injection token.
 */
export abstract class TechnicianProfilePort {
  /**
   * Lists the technician directory, without statistics.
   * @returns An Observable of the technician summaries.
   */
  abstract listTechnicians(): Observable<TechnicianSummary[]>;

  /**
   * Searches the technicians an owner can choose from, one page at a time, ordered by name, each with the
   * statistics of its public profile. The search ignores case and accents and is only applied from 2
   * characters.
   * @param search - The text and page to read.
   * @returns An Observable of the page of candidates.
   */
  abstract searchTechnicianCandidates(
    search: TechnicianCandidateSearch,
  ): Observable<TechnicianCandidatePage>;

  /**
   * Retrieves the public profile of one technician, with its statistics.
   * @param technicianId - The identifier of the technician profile.
   * @returns An Observable of the technician candidate.
   */
  abstract getTechnicianCandidate(technicianId: number): Observable<TechnicianCandidate>;
}
