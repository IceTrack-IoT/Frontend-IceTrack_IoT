/**
 * DismissAlertResource is the body of `PUT /alerts/{alertId}/dismiss`: a non-blank reason of up to 500
 * characters and optional evidence of up to 1000.
 */
export interface DismissAlertRequest {
  reason: string;
  evidence: string | null;
}

/**
 * UpdateAlertPolicyRequest is the body of `PUT /alert-policies`: the equipment's whole policy, with its
 * door policy.
 */
export interface UpdateAlertPolicyRequest {
  equipment_id: number;
  sustained_excursion_minutes: number;
  hysteresis_margin_celsius: number;
  missed_sync_windows_for_offline: number;
  door_open_light_threshold_percent: number;
  door_open_alert_minutes: number;
  light_debounce_seconds: number;
}
