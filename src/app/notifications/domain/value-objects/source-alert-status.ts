/**
 * SourceAlertStatus is the last known status of the alert a notification was raised for. While the alert
 * is OPEN nobody has taken charge of it yet; any other status means somebody acknowledged, resolved or
 * dismissed it.
 */
export enum SourceAlertStatus {
  OPEN = 'OPEN',
  ACKNOWLEDGED = 'ACKNOWLEDGED',
  RESOLVED = 'RESOLVED',
  DISMISSED = 'DISMISSED',
}

/**
 * Checks whether a value is one of the confirmed source alert statuses.
 * @param value - The value to check.
 * @returns True when the value is a SourceAlertStatus.
 */
export function isSourceAlertStatus(value: unknown): value is SourceAlertStatus {
  return Object.values(SourceAlertStatus).some((status) => status === value);
}
