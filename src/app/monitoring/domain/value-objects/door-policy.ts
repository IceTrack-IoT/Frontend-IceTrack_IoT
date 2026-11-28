/**
 * DoorPolicy is how the edge gateway turns the light level inside an equipment item into door openings,
 * and when an opening becomes a DOOR_OPEN alert.
 */
export interface DoorPolicy {
  /** Light level, in percent, above which the door counts as open. */
  readonly door_open_light_threshold_percent: number;
  /** Minutes a door may stay open before the alert opens. */
  readonly door_open_alert_minutes: number;
  /** Seconds the light must stay above the threshold before an opening is recorded. */
  readonly light_debounce_seconds: number;
}

/** The door policy every equipment item uses until its owner changes it. */
export const DEFAULT_DOOR_POLICY: DoorPolicy = {
  door_open_light_threshold_percent: 30,
  door_open_alert_minutes: 3,
  light_debounce_seconds: 5,
};

/** Accepted range of the light threshold, in percent. */
export const DOOR_LIGHT_THRESHOLD_RANGE = { min: 1, max: 100 } as const;

/** Accepted range of the open-door alert delay, in minutes. */
export const DOOR_ALERT_MINUTES_RANGE = { min: 1, max: 60 } as const;

/** Accepted range of the light debounce, in seconds. */
export const LIGHT_DEBOUNCE_SECONDS_RANGE = { min: 1, max: 60 } as const;
