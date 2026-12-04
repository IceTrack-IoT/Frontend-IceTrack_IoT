import { computed, type DestroyRef, inject, Injectable, signal } from '@angular/core';
import { finalize, Observable, Subscription } from 'rxjs';
import {
  INITIAL_TECHNICIAN_DIRECTORY_QUERY,
  type TechnicianDirectoryQuery,
} from '@profiles/application/contracts/technician-directory-query';
import type { TechnicianPublicProfilePage } from '@profiles/application/contracts/technician-public-profile-page';
import {
  type ProfilesFailure,
  toProfilesFailure,
} from '@profiles/application/contracts/profiles-error';
import { SearchTechnicianDirectoryUseCase } from '@profiles/application/use-cases/search-technician-directory.use-case';

/** The filters the owner sets on the technician directory; the page is chosen separately. */
export type TechnicianDirectoryFilters = Omit<TechnicianDirectoryQuery, 'page' | 'size'>;

/**
 * Technician Directory Store manages the technician screen of the owner: the search, filters, order and
 * page of the public technician directory, and the page last read. Each read supersedes the one still in
 * progress, so an answer never overwrites a newer query. The loaded state is kept for the owner session
 * the views retain it for; once that session ends, every read in progress stops and everything is
 * discarded.
 */
@Injectable({
  providedIn: 'root',
})
export class TechnicianDirectoryStore {
  private readonly searchTechnicianDirectoryUseCase = inject(SearchTechnicianDirectoryUseCase);

  private readonly querySignal = signal<TechnicianDirectoryQuery>(
    INITIAL_TECHNICIAN_DIRECTORY_QUERY,
  );
  /** The search, filters, order and page of the directory. */
  readonly query = this.querySignal.asReadonly();
  /** Whether any filter narrows the directory. */
  readonly filtered = computed(() => {
    const { search, speciality, minRating, servedMe } = this.querySignal();
    return search.trim() !== '' || speciality.trim() !== '' || minRating !== null || servedMe;
  });
  private readonly pageSignal = signal<TechnicianPublicProfilePage | null>(null);
  /** The page last read, or null until one is read. */
  readonly page = this.pageSignal.asReadonly();
  private readonly loadingSignal = signal(false);
  readonly loading = this.loadingSignal.asReadonly();
  private readonly failureSignal = signal<ProfilesFailure | null>(null);
  /** Why the last read failed; `TOO_MANY_REQUESTS` when the owner searched too often. */
  readonly failure = this.failureSignal.asReadonly();

  private pageSubscription: Subscription | null = null;
  private sessionWork = new Subscription();
  private retainedSession: DestroyRef | null = null;

  /**
   * Keeps the loaded state until the owner session ends; then every read in progress stops and the state
   * is discarded, so nothing reaches the next session.
   * @param session - The lifetime of the owner session.
   */
  retain(session: DestroyRef): void {
    if (this.retainedSession === session) {
      return;
    }
    this.retainedSession = session;
    session.onDestroy(() => {
      if (this.retainedSession === session) {
        this.retainedSession = null;
        this.release();
      }
    });
  }

  /**
   * Reads a page of the directory. A newer read supersedes one still in progress.
   * @param change - The filters or page to apply; the rest of the current query is kept. Changing any
   * filter or the order returns to the first page.
   */
  load(
    change: Partial<TechnicianDirectoryFilters & Pick<TechnicianDirectoryQuery, 'page'>> = {},
  ): void {
    const filtersChanged = (
      ['search', 'speciality', 'minRating', 'servedMe', 'sort'] as const
    ).some((key) => change[key] !== undefined && change[key] !== this.querySignal()[key]);
    this.querySignal.update((query) => ({
      ...query,
      ...change,
      page: change.page ?? (filtersChanged ? 0 : query.page),
    }));
    this.pageSubscription?.unsubscribe();
    this.loadingSignal.set(true);
    this.failureSignal.set(null);
    this.pageSubscription = this.track(
      this.searchTechnicianDirectoryUseCase
        .execute(this.querySignal())
        .pipe(finalize(() => this.loadingSignal.set(false))),
    ).subscribe({
      next: (page) => this.pageSignal.set(page),
      error: (error: unknown) => this.failureSignal.set(toProfilesFailure(error)),
    });
  }

  /**
   * Clears every filter and reads the first page again, keeping the order.
   */
  clearFilters(): void {
    const { search, speciality, minRating, servedMe } = INITIAL_TECHNICIAN_DIRECTORY_QUERY;
    this.load({ search, speciality, minRating, servedMe });
  }

  /** Runs an operation within the session, so it stops when the session ends. */
  private track<T>(operation: Observable<T>): Observable<T> {
    return new Observable<T>((subscriber) => {
      const subscription = operation.subscribe(subscriber);
      this.sessionWork.add(subscription);
      return () => {
        subscription.unsubscribe();
        this.sessionWork.remove(subscription);
      };
    });
  }

  /** Stops every read in progress and discards every loaded value once the session ends. */
  private release(): void {
    this.sessionWork.unsubscribe();
    this.sessionWork = new Subscription();
    this.pageSubscription = null;
    this.querySignal.set(INITIAL_TECHNICIAN_DIRECTORY_QUERY);
    this.pageSignal.set(null);
    this.loadingSignal.set(false);
    this.failureSignal.set(null);
  }
}
