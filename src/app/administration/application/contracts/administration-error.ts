/**
 * Machine-readable error codes with which the backend rejects administration requests. Every `404` is
 * reported as `NOT_FOUND`; `ACCOUNT_CONFLICT` means the account cannot change, such as the administrator's
 * own.
 */
export const ADMINISTRATION_ERROR_CODES = [
  'VALIDATION_ERROR',
  'UNAUTHORIZED',
  'ACCESS_DENIED',
  'NOT_FOUND',
  'ACCOUNT_CONFLICT',
] as const;

export type AdministrationErrorCode = (typeof ADMINISTRATION_ERROR_CODES)[number];

/**
 * Checks whether a value is a confirmed administration error code.
 * @param value - The value to check.
 * @returns True when the value is an AdministrationErrorCode.
 */
export function isAdministrationErrorCode(value: unknown): value is AdministrationErrorCode {
  return ADMINISTRATION_ERROR_CODES.some((code) => code === value);
}

/**
 * AdministrationError means the backend definitively rejected an administration request (any 4xx answer),
 * or a use case refused it before sending. Errors of any other type are transient.
 */
export class AdministrationError extends Error {
  override name = 'AdministrationError';

  /**
   * @param code - The confirmed error code, or null when the backend returned an unrecognized one.
   * @param message - A fixed technical description for diagnostics; it never contains backend text.
   */
  constructor(
    readonly code: AdministrationErrorCode | null,
    message: string,
  ) {
    super(message);
  }
}

/** The outcome of a failed administration operation: the confirmed code, or `UNEXPECTED`. */
export type AdministrationFailure = AdministrationErrorCode | 'UNEXPECTED';

/**
 * Resolves the failure of an administration operation from its error.
 * @param error - The error of the operation.
 * @returns The confirmed error code, or `UNEXPECTED`.
 */
export function toAdministrationFailure(error: unknown): AdministrationFailure {
  return error instanceof AdministrationError && error.code !== null ? error.code : 'UNEXPECTED';
}
