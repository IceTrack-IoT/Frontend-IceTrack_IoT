/**
 * ThresholdChangeRequestStatus enum represents the lifecycle of a technician's proposal to change the
 * temperature threshold of an equipment item. Every status but PENDING is final: APPROVED applied the
 * proposed band, REJECTED and CANCELED left the threshold unchanged, and SUPERSEDED means the owner set
 * the threshold directly while the proposal was pending.
 */
export enum ThresholdChangeRequestStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  CANCELED = 'CANCELED',
  SUPERSEDED = 'SUPERSEDED',
}

/**
 * Checks whether a value is one of the confirmed statuses of a threshold change request.
 * @param value - The value to check.
 * @returns True when the value is a ThresholdChangeRequestStatus.
 */
export function isThresholdChangeRequestStatus(
  value: unknown,
): value is ThresholdChangeRequestStatus {
  return Object.values(ThresholdChangeRequestStatus).some((status) => status === value);
}
