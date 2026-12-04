/** The orders the public technician directory can be read in. */
export type TechnicianDirectorySort = 'name' | 'rating' | 'completed_services';

export const TECHNICIAN_DIRECTORY_SORTS: readonly TechnicianDirectorySort[] = [
  'name',
  'rating',
  'completed_services',
];

/** The fewest characters a search holds; a shorter one is not sent. */
export const TECHNICIAN_SEARCH_MIN_LENGTH = 2;

/** The most characters a search holds. */
export const TECHNICIAN_SEARCH_MAX_LENGTH = 100;

/** The technicians shown per page of the directory. */
export const TECHNICIAN_DIRECTORY_PAGE_SIZE = 20;

/**
 * What a read of the public technician directory asks for. The backend searches, filters, orders and
 * pages it, ignoring case and accents.
 */
export interface TechnicianDirectoryQuery {
  /** Text matched against the name, the speciality or the certification number; empty for none. */
  readonly search: string;
  /** An exact speciality, whatever its case; empty for every speciality. */
  readonly speciality: string;
  /** The lowest average rating, from 0 to 5, which leaves out unrated technicians; null for any. */
  readonly minRating: number | null;
  /** Whether only the technicians that completed one of the owner's requests are kept. */
  readonly servedMe: boolean;
  readonly sort: TechnicianDirectorySort;
  /** The zero-based page index. */
  readonly page: number;
  /** The number of technicians per page, from 1 to 100. */
  readonly size: number;
}

/** The directory query of a new screen: no filter, by name, first page. */
export const INITIAL_TECHNICIAN_DIRECTORY_QUERY: TechnicianDirectoryQuery = {
  search: '',
  speciality: '',
  minRating: null,
  servedMe: false,
  sort: 'name',
  page: 0,
  size: TECHNICIAN_DIRECTORY_PAGE_SIZE,
};
