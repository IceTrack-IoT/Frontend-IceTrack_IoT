import type { AdministrationFailure } from '@administration/application/contracts/administration-error';

/**
 * Resolves the translation key shown when an administration operation fails. Backend messages are never
 * shown.
 * @param failure - Why it failed.
 * @returns The translation key.
 */
export function administrationErrorKey(failure: AdministrationFailure): string {
  switch (failure) {
    case 'ACCOUNT_CONFLICT':
      return 'administration.errors.adminCannotBeSuspended';
    case 'NOT_FOUND':
      return 'administration.errors.notFound';
    case 'ACCESS_DENIED':
    case 'UNAUTHORIZED':
      return 'administration.errors.accessDenied';
    case 'VALIDATION_ERROR':
      return 'administration.errors.invalid';
    default:
      return 'administration.errors.unexpected';
  }
}
