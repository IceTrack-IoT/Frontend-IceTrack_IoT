import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import type {
  AccountQuery,
  AdministeredAccount,
  SupervisionPage,
} from '@administration/application/contracts/platform-supervision';
import { PlatformSupervisionPort } from '@administration/application/ports/platform-supervision.port';

/**
 * Reads one page of the accounts of the platform. The search is trimmed before it is sent.
 */
@Injectable({
  providedIn: 'root',
})
export class ListAccountsUseCase {
  private readonly port = inject(PlatformSupervisionPort);

  /**
   * @param query - The filters and the page.
   * @returns An Observable of the page of accounts.
   */
  execute(query: AccountQuery): Observable<SupervisionPage<AdministeredAccount>> {
    return this.port.listAccounts({ ...query, search: query.search.trim() });
  }
}
