/** PlatformSummaryResponse, returned by `GET /admin/summary`. */
export interface PlatformSummaryResource {
  owners: number;
  technicians: number;
  suspended_accounts: number;
  sites: number;
  equipment: number;
  equipment_online: number;
  paired_devices: number;
  active_alerts: number;
  critical_alerts: number;
  service_requests: number;
  open_service_requests: number;
}

/** AdministeredAccountResponse, returned by `GET /admin/accounts` and `PUT /admin/accounts/{id}/status`. */
export interface AdministeredAccountResource {
  id: number;
  username: string;
  role: string;
  full_name: string | null;
  email: string | null;
  disabled: boolean;
}

/** One page of a listing, as every paged administration endpoint returns it. */
export interface PagedResource<T> {
  content: T[];
  page: number;
  size: number;
  total_elements: number;
  total_pages: number;
}

/** SupervisedEquipmentResponse, returned as an array by `GET /admin/equipment`. */
export interface SupervisedEquipmentResource {
  id: number;
  name: string;
  status: string;
  online: boolean;
  site_name: string | null;
  owner_name: string | null;
  last_reading_at: string | null;
  last_known_temperature: number | null;
  min_celsius: number | null;
  max_celsius: number | null;
  active_alerts: number;
}

/** SupervisedAlertResponse, returned as an array by `GET /admin/alerts`. */
export interface SupervisedAlertResource {
  id: number;
  equipment_name: string | null;
  site_name: string | null;
  owner_name: string | null;
  type: string;
  severity: string;
  status: string;
  opened_at: string;
  temperature: number | null;
}

/** SupervisedServiceRequestResponse, inside the page returned by `GET /admin/service-requests`. */
export interface SupervisedServiceRequestResource {
  id: number;
  status: string;
  type: string;
  priority: string;
  equipment_name: string | null;
  owner_name: string | null;
  technician_name: string | null;
  created_at: string;
}

/** TechnicianBroadcastResult, returned by `POST /admin/technician-broadcasts`. */
export interface TechnicianBroadcastResultResource {
  topic: string;
  accepted: boolean;
}
