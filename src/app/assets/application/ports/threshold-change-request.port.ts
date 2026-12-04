import type { Observable } from 'rxjs';
import type { ThresholdChangeRequest } from '@assets/domain/model/threshold-change-request.entity';
import type {
  ThresholdChangeRequestPage,
  ThresholdChangeRequestQuery,
} from '@assets/application/contracts/threshold-change-request-page';

/**
 * ThresholdChangeRequestPort is the outbound port used by Assets Management use cases to read the
 * threshold change requests technicians made on the owner's equipment and to decide on them.
 *
 * Definitive backend rejections are reported as AssetsError; any other error is transient. Declared as an
 * abstract class so it can be used as an Angular dependency injection token.
 */
export abstract class ThresholdChangeRequestPort {
  /**
   * Lists one page of the requests made on the owner's equipment, newest first.
   * Fails with `VALIDATION_ERROR` for an invalid filter or page.
   * @param query - The filters and paging.
   * @returns An Observable of the page.
   */
  abstract listRequests(query: ThresholdChangeRequestQuery): Observable<ThresholdChangeRequestPage>;

  /**
   * Retrieves one request made on the owner's equipment.
   * Fails with `NOT_FOUND` when it does not exist or is not on the owner's equipment.
   * @param requestId - The identifier of the request.
   * @returns An Observable of the request.
   */
  abstract getRequest(requestId: number): Observable<ThresholdChangeRequest>;

  /**
   * Approves a pending request: the proposed band becomes the threshold of the equipment and its
   * configuration version grows. Fails with `NOT_FOUND`, `INVALID_STATUS_TRANSITION` (already resolved)
   * or `CONCURRENT_MODIFICATION_CONFLICT` (another decision was stored at the same time).
   * @param requestId - The identifier of the request.
   * @returns An Observable of the approved request.
   */
  abstract approveRequest(requestId: number): Observable<ThresholdChangeRequest>;

  /**
   * Rejects a pending request; the threshold does not change. Fails with `VALIDATION_ERROR` (a blank
   * reason or one longer than 500 characters), `NOT_FOUND`, `INVALID_STATUS_TRANSITION` or
   * `CONCURRENT_MODIFICATION_CONFLICT`.
   * @param requestId - The identifier of the request.
   * @param reason - Why the owner rejects it.
   * @returns An Observable of the rejected request.
   */
  abstract rejectRequest(requestId: number, reason: string): Observable<ThresholdChangeRequest>;
}
