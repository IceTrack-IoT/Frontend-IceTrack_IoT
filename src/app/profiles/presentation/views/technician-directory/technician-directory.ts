import { Component, computed, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { debounceTime } from 'rxjs';
import {
  TECHNICIAN_DIRECTORY_SORTS,
  TECHNICIAN_SEARCH_MAX_LENGTH,
  TECHNICIAN_SEARCH_MIN_LENGTH,
  type TechnicianDirectorySort,
} from '@profiles/application/contracts/technician-directory-query';
import {
  type TechnicianDirectoryFilters,
  TechnicianDirectoryStore,
} from '@profiles/application/technician-directory-store';
import { Icon } from '@shared/presentation/components/icon/icon';
import { Pagination } from '@shared/presentation/components/pagination/pagination';
import { SHELL_LIFETIME } from '@shared/presentation/components/private-layout/shell-lifetime';
import { StatePanel } from '@shared/presentation/components/state-panel/state-panel';
import { LocalizedNumberPipe } from '@shared/presentation/pipes/localized-number.pipe';

/** How long the filters wait for the owner to stop typing before the directory is read again. */
const FILTER_DEBOUNCE_MS = 300;

/** The minimum ratings the owner can filter by; `ANY` keeps every technician. */
const MIN_RATINGS = [4.5, 4, 3] as const;

/** The asynchronous states of the directory while it is not populated. */
type DirectoryStatus = 'loading' | 'error' | 'throttled' | 'ready';

/**
 * The technician directory of the owner: every technician of the platform, searched by name, speciality
 * or certification number, filtered by speciality, minimum rating and whether they already served the
 * owner, ordered and paged by the backend. Contact data is never shown here.
 */
@Component({
  imports: [
    ReactiveFormsModule,
    RouterLink,
    TranslatePipe,
    Icon,
    Pagination,
    StatePanel,
    LocalizedNumberPipe,
  ],
  selector: 'app-technician-directory',
  styleUrl: './technician-directory.css',
  templateUrl: './technician-directory.html',
})
export class TechnicianDirectory {
  protected readonly store = inject(TechnicianDirectoryStore);
  protected readonly sorts = TECHNICIAN_DIRECTORY_SORTS;
  protected readonly minRatings = MIN_RATINGS;
  protected readonly searchMinLength = TECHNICIAN_SEARCH_MIN_LENGTH;
  protected readonly searchMaxLength = TECHNICIAN_SEARCH_MAX_LENGTH;

  protected readonly filters = inject(NonNullableFormBuilder).group({
    search: [this.store.query().search],
    speciality: [this.store.query().speciality],
    minRating: [(this.store.query().minRating ?? 'ANY') as number | 'ANY'],
    servedMe: [this.store.query().servedMe],
    sort: [this.store.query().sort as TechnicianDirectorySort],
  });

  protected readonly items = computed(() => this.store.page()?.items ?? []);
  protected readonly total = computed(() => this.store.page()?.totalElements ?? 0);
  protected readonly page = computed(() => this.store.query().page + 1);
  protected readonly pageCount = computed(() => Math.max(1, this.store.page()?.totalPages ?? 1));
  protected readonly status = computed<DirectoryStatus>(() => {
    if (this.store.loading()) {
      return 'loading';
    }
    const failure = this.store.failure();
    if (failure === 'TOO_MANY_REQUESTS') {
      return 'throttled';
    }
    if (failure !== null) {
      return 'error';
    }
    return this.store.page() === null ? 'loading' : 'ready';
  });
  /** Whether the search typed is too short to be sent. */
  protected readonly searchTooShort = computed(() => this.store.query().search.trim().length === 1);

  constructor() {
    this.store.retain(inject(SHELL_LIFETIME));
    this.store.load();
    this.filters.valueChanges
      .pipe(debounceTime(FILTER_DEBOUNCE_MS), takeUntilDestroyed())
      .subscribe(() => this.store.load(this.toFilters()));
  }

  protected reload(): void {
    this.store.load();
  }

  protected setPage(page: number): void {
    this.store.load({ page: page - 1 });
  }

  protected clearFilters(): void {
    this.filters.reset({
      search: '',
      speciality: '',
      minRating: 'ANY',
      servedMe: false,
      sort: this.filters.controls.sort.value,
    });
  }

  private toFilters(): TechnicianDirectoryFilters {
    const { search, speciality, minRating, servedMe, sort } = this.filters.getRawValue();
    return {
      search,
      speciality,
      minRating: minRating === 'ANY' ? null : minRating,
      servedMe,
      sort,
    };
  }
}
