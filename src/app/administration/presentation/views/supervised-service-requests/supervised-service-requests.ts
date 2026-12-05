import { Component, computed, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { AdministrationStore } from '@administration/application/administration-store';
import { Icon } from '@shared/presentation/components/icon/icon';
import { Pagination } from '@shared/presentation/components/pagination/pagination';
import { StatePanel } from '@shared/presentation/components/state-panel/state-panel';
import { LocalizedDatePipe } from '@shared/presentation/pipes/localized-date.pipe';

/** The status filters the administrator chooses from; OPEN keeps the requests still in course. */
const STATUS_FILTERS: Readonly<Record<string, readonly string[]>> = {
  ALL: [],
  OPEN: ['PENDING', 'ACCEPTED', 'IN_PROGRESS'],
  COMPLETED: ['COMPLETED'],
  CANCELED: ['CANCELED'],
};

/**
 * Every request of the platform, newest first, with its unit, owner and technician. Read only.
 */
@Component({
  imports: [ReactiveFormsModule, TranslatePipe, Icon, Pagination, StatePanel, LocalizedDatePipe],
  selector: 'app-supervised-service-requests',
  templateUrl: './supervised-service-requests.html',
})
export class SupervisedServiceRequestList {
  protected readonly store = inject(AdministrationStore);
  protected readonly filters = Object.keys(STATUS_FILTERS);
  protected readonly filter = new FormControl('ALL', { nonNullable: true });
  protected readonly page = computed(() => this.store.requests().value);

  constructor() {
    this.store.loadServiceRequests(0, []);
    this.filter.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((filter) => this.store.loadServiceRequests(0, STATUS_FILTERS[filter] ?? []));
  }

  protected setPage(page: number): void {
    this.store.loadServiceRequests(page - 1);
  }

  protected reload(): void {
    this.store.loadServiceRequests(this.page()?.page ?? 0);
  }
}
