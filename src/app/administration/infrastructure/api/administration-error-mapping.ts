import { HttpErrorResponse } from '@angular/common/http';
import { catchError, type MonoTypeOperatorFunction, throwError } from 'rxjs';
import { isErrorResource } from '@shared/infrastructure/api/error.response';
import {
  AdministrationError,
  type AdministrationErrorCode,
  isAdministrationErrorCode,
} from '@administration/application/contracts/administration-error';

/** The code of statuses whose body may be empty or non-standard. */
const STATUS_CODES: Readonly<Record<number, AdministrationErrorCode>> = {
  400: 'VALIDATION_ERROR',
  401: 'UNAUTHORIZED',
  403: 'ACCESS_DENIED',
  404: 'NOT_FOUND',
};

/**
 * Maps a definitive backend rejection (any 4xx answer) to AdministrationError, keeping only the
 * machine-readable `code` of the error body. Every `404` becomes `NOT_FOUND`. Backend messages are never
 * carried over. Any other error is returned unchanged as transient.
 * @param error - The error of an administration request.
 * @returns The AdministrationError, or the original error.
 */
export function toAdministrationError(error: unknown): unknown {
  if (!(error instanceof HttpErrorResponse) || error.status < 400 || error.status >= 500) {
    return error;
  }
  const body: unknown = error.error;
  const bodyCode = isErrorResource(body) ? body.code : null;
  const code =
    error.status === 404
      ? 'NOT_FOUND'
      : isAdministrationErrorCode(bodyCode)
        ? bodyCode
        : (STATUS_CODES[error.status] ?? null);
  return new AdministrationError(
    code,
    `The backend rejected the administration request (HTTP ${error.status}).`,
  );
}

/**
 * RxJS operator that rethrows the errors of an administration request mapped by `toAdministrationError`.
 * @returns The operator.
 */
export function mapAdministrationErrors<T>(): MonoTypeOperatorFunction<T> {
  return catchError((error: unknown) => throwError(() => toAdministrationError(error)));
}
