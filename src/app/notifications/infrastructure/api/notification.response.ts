/**
 * NotificationResource is returned by `PUT /notifications/{notificationId}/read` and `.../dismiss`, and is
 * embedded in PagedNotificationResource. Nullable properties are written as `null`; they are typed
 * optional as well so a missing one is read as null.
 */
export interface NotificationResource {
  id: number;
  recipient_user_id: number;
  equipment_id?: number | null;
  device_id?: number | null;
  source_alert_id?: number | null;
  service_request_id?: number | null;
  /** The English text, shown when `message_key` is unknown. */
  message: string;
  message_key?: string | null;
  /** Values filled into the template: strings or numbers, never markup; possibly `{}`. */
  message_params?: Record<string, unknown> | null;
  type: string;
  severity: string;
  is_read: boolean;
  created_at: string;
  read_at?: string | null;
  dismissed_at?: string | null;
  /** OPEN, ACKNOWLEDGED, RESOLVED or DISMISSED; null when raised for no alert or stored before it was recorded. */
  source_alert_status?: string | null;
}

/**
 * PagedNotificationResource is returned by `GET /notifications`. Its items are named `items`, not
 * `content` as in other paged lists.
 */
export interface PagedNotificationResource {
  items: NotificationResource[];
  page: number;
  size: number;
  total_elements: number;
  total_pages: number;
}

/**
 * UnreadNotificationCountResource is returned by `GET /notifications/unread-count`.
 */
export interface UnreadNotificationCountResource {
  unread_count: number;
}

/**
 * BulkReadResultResource is returned by `PUT /notifications/read-all` and `PUT /notifications/read`.
 */
export interface BulkReadResultResource {
  updated_count: number;
  unread_count: number;
}
