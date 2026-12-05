import { inject, Injectable } from '@angular/core';
import { type Observable, throwError } from 'rxjs';
import { AdministrationError } from '@administration/application/contracts/administration-error';
import type { AdministeredAccount } from '@administration/application/contracts/platform-supervision';
import { PlatformSupervisionPort } from '@administration/application/ports/platform-supervision.port';
import { canBeSuspended } from '@administration/domain/value-objects/account-role';

/**
 * Suspends an account or lifts its suspension. A suspended account can no longer sign in and loses the
 * sessions it has. The administrator's own account is never suspended.
 */
@Injectable({
  providedIn: 'root',
})
export class ChangeAccountStatusUseCase {
  private readonly port = inject(PlatformSupervisionPort);

  /**
   * @param account - The account.
   * @param disabled - True to suspend it, false to lift its suspension.
   * @returns An Observable of whether the account is now suspended.
   */
  execute(account: AdministeredAccount, disabled: boolean): Observable<boolean> {
    if (disabled && !canBeSuspended(account.role)) {
      return throwError(
        () =>
          new AdministrationError(
            'ACCOUNT_CONFLICT',
            'The administrator account cannot be suspended.',
          ),
      );
    }
    return this.port.changeAccountStatus(account.id, disabled);
  }
}
