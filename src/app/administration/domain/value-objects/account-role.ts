/** The role of an account of the platform, as the administrator supervises it. */
export type AccountRole = 'OWNER_ROLE' | 'TECHNICIAN_ROLE' | 'ADMIN_ROLE';

export const ACCOUNT_ROLES: readonly AccountRole[] = [
  'OWNER_ROLE',
  'TECHNICIAN_ROLE',
  'ADMIN_ROLE',
];

/**
 * Checks whether a value is one of the account roles.
 * @param value - The value to check.
 * @returns True when the value is an AccountRole.
 */
export function isAccountRole(value: unknown): value is AccountRole {
  return ACCOUNT_ROLES.some((role) => role === value);
}

/**
 * Tells whether an account may be suspended: every account but the administrator's own.
 * @param role - The role of the account.
 * @returns True when the account may be suspended.
 */
export function canBeSuspended(role: AccountRole): boolean {
  return role !== 'ADMIN_ROLE';
}
