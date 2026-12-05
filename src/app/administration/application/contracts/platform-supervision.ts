import type { AccountRole } from '@administration/domain/value-objects/account-role';

/** The counts that describe the whole platform. */
export interface PlatformSummary {
  readonly owners: number;
  readonly technicians: number;
  readonly suspendedAccounts: number;
  readonly sites: number;
  readonly equipment: number;
  readonly equipmentOnline: number;
  readonly pairedDevices: number;
  readonly activeAlerts: number;
  readonly criticalAlerts: number;
  readonly serviceRequests: number;
  readonly openServiceRequests: number;
}

/** An account of the platform and the person behind it. */
export interface AdministeredAccount {
  readonly id: number;
  readonly username: string;
  readonly role: AccountRole;
  /** The name on its profile; null for the administrator, who has none. */
  readonly fullName: string | null;
  readonly email: string | null;
  readonly disabled: boolean;
}

/** What a read of the account listing asks for. */
export interface AccountQuery {
  readonly role: AccountRole | null;
  /** True for suspended accounts, false for active ones, null for both. */
  readonly suspended: boolean | null;
  readonly search: string;
  readonly page: number;
  readonly size: number;
}

/** The accounts shown per page. */
export const ACCOUNT_PAGE_SIZE = 20;

/** One page of a listing. */
export interface SupervisionPage<T> {
  readonly items: readonly T[];
  readonly page: number;
  readonly totalElements: number;
  readonly totalPages: number;
}

/** A unit of the platform with its site, owner and alerts. */
export interface SupervisedEquipment {
  readonly id: number;
  readonly name: string;
  readonly status: string;
  readonly online: boolean;
  readonly siteName: string | null;
  readonly ownerName: string | null;
  readonly lastReadingAt: Date | null;
  readonly lastKnownTemperature: number | null;
  readonly minCelsius: number | null;
  readonly maxCelsius: number | null;
  readonly activeAlerts: number;
}

/** An OPEN or ACKNOWLEDGED alert of the platform. */
export interface SupervisedAlert {
  readonly id: number;
  readonly equipmentName: string | null;
  readonly siteName: string | null;
  readonly ownerName: string | null;
  readonly type: string;
  readonly severity: string;
  readonly status: string;
  readonly openedAt: Date;
  readonly temperature: number | null;
}

/** A request of the platform with its unit, owner and technician. */
export interface SupervisedServiceRequest {
  readonly id: number;
  readonly status: string;
  readonly type: string;
  readonly priority: string;
  readonly equipmentName: string | null;
  readonly ownerName: string | null;
  readonly technicianName: string | null;
  readonly createdAt: Date;
}

/** The requests shown per page. */
export const SERVICE_REQUEST_PAGE_SIZE = 20;

/** A general notice for every technician; it must not carry personal data. */
export interface TechnicianBroadcast {
  readonly title: string;
  readonly body: string;
}

/** The most characters of a notice title. */
export const BROADCAST_TITLE_MAX_LENGTH = 65;

/** The most characters of a notice text. */
export const BROADCAST_BODY_MAX_LENGTH = 240;
