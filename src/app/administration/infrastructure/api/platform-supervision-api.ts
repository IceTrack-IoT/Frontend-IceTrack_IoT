import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, type Observable } from 'rxjs';
import { environment } from '@env/environment';
import { BaseApi } from '@shared/infrastructure/api/base-api';
import type {
  AccountQuery,
  AdministeredAccount,
  PlatformSummary,
  SupervisedAlert,
  SupervisedEquipment,
  SupervisedServiceRequest,
  SupervisionPage,
  TechnicianBroadcast,
} from '@administration/application/contracts/platform-supervision';
import { SERVICE_REQUEST_PAGE_SIZE } from '@administration/application/contracts/platform-supervision';
import type { PlatformSupervisionPort } from '@administration/application/ports/platform-supervision.port';
import { isAccountRole } from '@administration/domain/value-objects/account-role';
import type {
  AdministeredAccountResource,
  PagedResource,
  PlatformSummaryResource,
  SupervisedAlertResource,
  SupervisedEquipmentResource,
  SupervisedServiceRequestResource,
  TechnicianBroadcastResultResource,
} from '@administration/infrastructure/api/administration.response';
import { mapAdministrationErrors } from '@administration/infrastructure/api/administration-error-mapping';

const baseUrl = `${environment.iceTrackProviderApiBaseUrl}${environment.iceTrackProviderAdminEndpointPath}`;

/**
 * PlatformSupervisionApi implements the PlatformSupervisionPort against the administrator endpoints
 * (`/admin/**`), which only an `ADMIN_ROLE` session reaches.
 */
@Injectable({
  providedIn: 'root',
})
export class PlatformSupervisionApi extends BaseApi implements PlatformSupervisionPort {
  private readonly http = inject(HttpClient);

  getSummary(): Observable<PlatformSummary> {
    return this.http.get<PlatformSummaryResource>(`${baseUrl}/summary`).pipe(
      mapAdministrationErrors(),
      map((resource) => ({
        owners: resource.owners,
        technicians: resource.technicians,
        suspendedAccounts: resource.suspended_accounts,
        sites: resource.sites,
        equipment: resource.equipment,
        equipmentOnline: resource.equipment_online,
        pairedDevices: resource.paired_devices,
        activeAlerts: resource.active_alerts,
        criticalAlerts: resource.critical_alerts,
        serviceRequests: resource.service_requests,
        openServiceRequests: resource.open_service_requests,
      })),
    );
  }

  listAccounts(query: AccountQuery): Observable<SupervisionPage<AdministeredAccount>> {
    let params = new HttpParams().set('page', query.page).set('size', query.size);
    if (query.role !== null) {
      params = params.set('role', query.role);
    }
    if (query.suspended !== null) {
      params = params.set('status', query.suspended ? 'SUSPENDED' : 'ACTIVE');
    }
    if (query.search !== '') {
      params = params.set('search', query.search);
    }
    return this.http
      .get<PagedResource<AdministeredAccountResource>>(`${baseUrl}/accounts`, { params })
      .pipe(
        mapAdministrationErrors(),
        map((resource) => toPage(resource, toAccount)),
      );
  }

  changeAccountStatus(accountId: number, disabled: boolean): Observable<boolean> {
    return this.http
      .put<AdministeredAccountResource>(`${baseUrl}/accounts/${accountId}/status`, { disabled })
      .pipe(
        mapAdministrationErrors(),
        map((resource) => resource.disabled),
      );
  }

  listEquipment(search: string): Observable<SupervisedEquipment[]> {
    const params = search === '' ? new HttpParams() : new HttpParams().set('search', search);
    return this.http.get<SupervisedEquipmentResource[]>(`${baseUrl}/equipment`, { params }).pipe(
      mapAdministrationErrors(),
      map((resources) =>
        resources.map((resource) => ({
          id: resource.id,
          name: resource.name,
          status: resource.status,
          online: resource.online,
          siteName: resource.site_name,
          ownerName: resource.owner_name,
          lastReadingAt:
            resource.last_reading_at === null ? null : new Date(resource.last_reading_at),
          lastKnownTemperature: resource.last_known_temperature,
          minCelsius: resource.min_celsius,
          maxCelsius: resource.max_celsius,
          activeAlerts: resource.active_alerts,
        })),
      ),
    );
  }

  listActiveAlerts(): Observable<SupervisedAlert[]> {
    return this.http.get<SupervisedAlertResource[]>(`${baseUrl}/alerts`).pipe(
      mapAdministrationErrors(),
      map((resources) =>
        resources.map((resource) => ({
          id: resource.id,
          equipmentName: resource.equipment_name,
          siteName: resource.site_name,
          ownerName: resource.owner_name,
          type: resource.type,
          severity: resource.severity,
          status: resource.status,
          openedAt: new Date(resource.opened_at),
          temperature: resource.temperature,
        })),
      ),
    );
  }

  listServiceRequests(
    statuses: readonly string[],
    page: number,
  ): Observable<SupervisionPage<SupervisedServiceRequest>> {
    let params = new HttpParams().set('page', page).set('size', SERVICE_REQUEST_PAGE_SIZE);
    if (statuses.length > 0) {
      params = params.set('status', statuses.join(','));
    }
    return this.http
      .get<PagedResource<SupervisedServiceRequestResource>>(`${baseUrl}/service-requests`, {
        params,
      })
      .pipe(
        mapAdministrationErrors(),
        map((resource) =>
          toPage(resource, (item) => ({
            id: item.id,
            status: item.status,
            type: item.type,
            priority: item.priority,
            equipmentName: item.equipment_name,
            ownerName: item.owner_name,
            technicianName: item.technician_name,
            createdAt: new Date(item.created_at),
          })),
        ),
      );
  }

  broadcastToTechnicians(broadcast: TechnicianBroadcast): Observable<boolean> {
    return this.http
      .post<TechnicianBroadcastResultResource>(`${baseUrl}/technician-broadcasts`, broadcast)
      .pipe(
        mapAdministrationErrors(),
        map((resource) => resource.accepted),
      );
  }
}

function toPage<R, T>(resource: PagedResource<R>, toItem: (item: R) => T): SupervisionPage<T> {
  return {
    items: resource.content.map(toItem),
    page: resource.page,
    totalElements: resource.total_elements,
    totalPages: resource.total_pages,
  };
}

function toAccount(resource: AdministeredAccountResource): AdministeredAccount {
  return {
    id: resource.id,
    username: resource.username,
    // An unknown role is shown as an owner's, the least privileged reading.
    role: isAccountRole(resource.role) ? resource.role : 'OWNER_ROLE',
    fullName: resource.full_name,
    email: resource.email,
    disabled: resource.disabled,
  };
}
