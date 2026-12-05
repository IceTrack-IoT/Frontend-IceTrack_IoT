import { Component, computed, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { AdministrationStore } from '@administration/application/administration-store';
import type { AdministeredAccount } from '@administration/application/contracts/platform-supervision';
import {
  ACCOUNT_ROLES,
  type AccountRole,
  canBeSuspended,
  isAccountRole,
} from '@administration/domain/value-objects/account-role';
import { administrationErrorKey } from '@administration/presentation/administration-feedback';
import { Icon } from '@shared/presentation/components/icon/icon';
import { Pagination } from '@shared/presentation/components/pagination/pagination';
import { StatePanel } from '@shared/presentation/components/state-panel/state-panel';
import {
  type StatusAppearance,
  StatusTag,
} from '@shared/presentation/components/status-tag/status-tag';

/** How long the search waits for the administrator to stop typing. */
const SEARCH_DEBOUNCE_MS = 300;

const ACTIVE: StatusAppearance = { tone: 'success', icon: 'circle-check' };
const SUSPENDED: StatusAppearance = { tone: 'critical', icon: 'lock' };

/**
 * Every account of the platform, filtered by role, status and text, with the action that suspends an
 * account or lifts its suspension. The administrator's own account cannot be suspended.
 */
@Component({
  imports: [ReactiveFormsModule, TranslatePipe, Icon, Pagination, StatePanel, StatusTag],
  selector: 'app-account-list',
  styleUrl: './account-list.css',
  templateUrl: './account-list.html',
})
export class AccountList {
  protected readonly store = inject(AdministrationStore);
  protected readonly roles = ACCOUNT_ROLES;
  protected readonly activeAppearance = ACTIVE;
  protected readonly suspendedAppearance = SUSPENDED;

  protected readonly search = new FormControl(this.store.accountQuery().search, {
    nonNullable: true,
  });
  protected readonly role = new FormControl<string>(this.store.accountQuery().role ?? '', {
    nonNullable: true,
  });
  protected readonly status = new FormControl<string>(this.statusValue(), { nonNullable: true });

  protected readonly page = computed(() => this.store.accounts().value);
  protected readonly actionErrorKey = computed(() => {
    const action = this.store.accountAction();
    return action?.status === 'failed' && action.failure !== null
      ? administrationErrorKey(action.failure)
      : null;
  });

  constructor() {
    this.store.loadAccounts();
    this.search.valueChanges
      .pipe(debounceTime(SEARCH_DEBOUNCE_MS), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((search) => this.store.loadAccounts({ search }));
    this.role.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((role) => this.store.loadAccounts({ role: isAccountRole(role) ? role : null }));
    this.status.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((status) =>
        this.store.loadAccounts({ suspended: status === '' ? null : status === 'SUSPENDED' }),
      );
  }

  protected canBeSuspended(role: AccountRole): boolean {
    return canBeSuspended(role);
  }

  protected isPending(account: AdministeredAccount): boolean {
    const action = this.store.accountAction();
    return action?.accountId === account.id && action.status === 'pending';
  }

  protected toggle(account: AdministeredAccount): void {
    this.store.changeAccountStatus(account, !account.disabled);
  }

  protected setPage(page: number): void {
    this.store.loadAccounts({ page: page - 1 });
  }

  private statusValue(): string {
    const suspended = this.store.accountQuery().suspended;
    return suspended === null ? '' : suspended ? 'SUSPENDED' : 'ACTIVE';
  }
}
