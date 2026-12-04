import { Component, computed, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { debounceTime, distinctUntilChanged, map } from 'rxjs';
import type { TechnicianCandidate } from '@service/application/contracts/technician-candidate';
import { Dialog } from '@shared/presentation/components/dialog/dialog';
import { Icon } from '@shared/presentation/components/icon/icon';
import { Pagination } from '@shared/presentation/components/pagination/pagination';
import { StatePanel } from '@shared/presentation/components/state-panel/state-panel';
import { LocalizedNumberPipe } from '@shared/presentation/pipes/localized-number.pipe';

/** How long the search waits for the owner to stop typing before it is sent. */
const SEARCH_DEBOUNCE_MS = 300;

/** The fewest characters the backend searches by; a shorter text lists every technician. */
const SEARCH_MIN_LENGTH = 2;

/**
 * Lets the owner search the technician to assign to a service request, one page at a time, from the
 * read-only profile data needed to decide (speciality, certification number, average rating and completed
 * services), then confirm the assignment. The search runs on the backend and matches the name, the
 * speciality or the certification number. A technician whose profile is unavailable cannot be picked.
 */
@Component({
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    Dialog,
    Icon,
    Pagination,
    StatePanel,
    LocalizedNumberPipe,
  ],
  selector: 'app-assign-technician-dialog',
  styleUrl: './assign-technician-dialog.css',
  templateUrl: './assign-technician-dialog.html',
})
export class AssignTechnicianDialog {
  /** The translated description of the service request. */
  readonly requestLabel = input.required<string>();
  /** The candidates of the page shown. */
  readonly candidates = input.required<readonly TechnicianCandidate[]>();
  /** The 1-based page shown. */
  readonly page = input(1);
  readonly pageCount = input(1);
  /** The number of technicians matching the search, across every page. */
  readonly total = input(0);
  /** Whether a page of candidates is being loaded. */
  readonly loading = input(false);
  /** Whether the candidates could not be loaded. */
  readonly failed = input(false);
  /** Whether the owner searched too often and must wait before searching again. */
  readonly throttled = input(false);
  /** The technician currently assigned, if any. */
  readonly currentTechnicianId = input<number | null>(null);
  /** Whether the assignment is in progress. */
  readonly pending = input(false);
  /** The translation key of the last failure of the assignment, if any. */
  readonly errorKey = input<string | null>(null);
  readonly assigned = output<number>();
  /** The text to search by, once the owner stops typing; empty when it is shorter than 2 characters. */
  readonly searched = output<string>();
  /** The 1-based page the owner moves to. */
  readonly pageChange = output<number>();
  readonly retry = output<void>();
  readonly closed = output<void>();

  protected readonly searchControl = inject(NonNullableFormBuilder).control('');
  /** The technician the owner picked, kept while other pages or searches are shown. */
  protected readonly chosen = signal<TechnicianCandidate | null>(null);
  /** Whether the owner tried to continue, so a missing choice is reported. */
  protected readonly attempted = signal(false);
  /** Whether the owner is confirming the chosen technician. */
  protected readonly confirming = signal(false);
  /** Whether the text typed is too short to be searched by. */
  protected readonly tooShort = signal(false);
  protected readonly searchMinLength = SEARCH_MIN_LENGTH;

  /** The text last searched by, empty for none. */
  private readonly searchText = signal('');
  /** Whether the owner typed a search, so an empty page means no match rather than no technician. */
  protected readonly searching = computed(() => this.searchText() !== '');

  constructor() {
    this.searchControl.valueChanges
      .pipe(
        map((text) => text.trim()),
        debounceTime(SEARCH_DEBOUNCE_MS),
        map((text) => (text.length < SEARCH_MIN_LENGTH ? '' : text)),
        distinctUntilChanged(),
        takeUntilDestroyed(),
      )
      .subscribe((text) => {
        this.searchText.set(text);
        this.searched.emit(text);
      });
    this.searchControl.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((text) => this.tooShort.set(text.trim().length === 1));
  }

  protected select(candidate: TechnicianCandidate): void {
    if (candidate.profileAvailable) {
      this.chosen.set(candidate);
    }
  }

  protected review(): void {
    const candidate = this.chosen();
    if (candidate === null || !candidate.profileAvailable) {
      this.attempted.set(true);
      return;
    }
    this.confirming.set(true);
  }

  protected confirm(): void {
    const candidate = this.chosen();
    if (this.pending() || candidate === null || !candidate.profileAvailable) {
      return;
    }
    this.assigned.emit(candidate.technicianId);
  }

  protected clearSearch(): void {
    this.searchControl.setValue('');
  }
}
