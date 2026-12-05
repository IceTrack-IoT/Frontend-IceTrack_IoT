import type { Observable } from 'rxjs';
import type {
  AccountQuery,
  AdministeredAccount,
  PlatformSummary,
  SupervisedAlert,
  SupervisedEquipment,
  SupervisedServiceRequest,
  SupervisionPage,
  TechnicianBroadcast,
} from '@administration/application/contracts/platform-supervision';

/**
 * PlatformSupervisionPort is the outbound port through which the administrator reads the whole platform,
 * suspends accounts and sends general notices to the technicians. Definitive backend rejections are reported
 * as AdministrationError; any other error is transient. Declared as an abstract class so it can be used as
 * an Angular dependency injection token.
 */
export abstract class PlatformSupervisionPort {
  /** @returns An Observable of the counts of the whole platform. */
  abstract getSummary(): Observable<PlatformSummary>;

  /**
   * @param query - The filters and the page.
   * @returns An Observable of the page of accounts, by username.
   */
  abstract listAccounts(query: AccountQuery): Observable<SupervisionPage<AdministeredAccount>>;

  /**
   * Suspends an account or lifts its suspension. Fails with `NOT_FOUND`, or `ACCOUNT_CONFLICT` for the
   * administrator's own account.
   * @param accountId - The account.
   * @param disabled - True to suspend it.
   * @returns An Observable of whether the account is now suspended.
   */
  abstract changeAccountStatus(accountId: number, disabled: boolean): Observable<boolean>;

  /**
   * @param search - Text in the unit, site or owner name; empty for every unit.
   * @returns An Observable of the units, by name.
   */
  abstract listEquipment(search: string): Observable<SupervisedEquipment[]>;

  /** @returns An Observable of the active alerts, most recently opened first. */
  abstract listActiveAlerts(): Observable<SupervisedAlert[]>;

  /**
   * @param statuses - The statuses to keep; empty for every status.
   * @param page - The zero-based page index.
   * @returns An Observable of the page of requests, newest first.
   */
  abstract listServiceRequests(
    statuses: readonly string[],
    page: number,
  ): Observable<SupervisionPage<SupervisedServiceRequest>>;

  /**
   * Sends a general notice to every technician.
   * @param broadcast - The title and the text.
   * @returns An Observable of whether the push service accepted it.
   */
  abstract broadcastToTechnicians(broadcast: TechnicianBroadcast): Observable<boolean>;
}
