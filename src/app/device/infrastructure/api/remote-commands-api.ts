import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, type Observable } from 'rxjs';
import { environment } from '@env/environment';
import { BaseApi } from '@shared/infrastructure/api/base-api';
import type { RemoteCommand } from '@device/application/contracts/remote-command';
import type { RemoteCommandsPort } from '@device/application/ports/remote-commands.port';
import type { IssueRemoteCommandRequest } from '@device/infrastructure/api/device.requests';
import type { RemoteCommandResource } from '@device/infrastructure/api/device.response';
import { mapDeviceErrors } from '@device/infrastructure/api/device-error-mapping';

const baseUrl = environment.iceTrackProviderApiBaseUrl;

/**
 * RemoteCommandsApi implements the RemoteCommandsPort against `POST /device-commands` and
 * `GET /device-commands/{commandId}`.
 */
@Injectable({
  providedIn: 'root',
})
export class RemoteCommandsApi extends BaseApi implements RemoteCommandsPort {
  private readonly http = inject(HttpClient);
  private readonly commandsUrl = `${baseUrl}${environment.iceTrackProviderDeviceCommandsEndpointPath}`;

  setBuzzerMuted(equipmentId: number, muted: boolean): Observable<RemoteCommand> {
    const request: IssueRemoteCommandRequest = {
      equipment_id: equipmentId,
      type: 'BUZZER_MUTE',
      active: muted,
    };
    return this.http.post<RemoteCommandResource>(this.commandsUrl, request).pipe(
      mapDeviceErrors(),
      map((resource) => toRemoteCommand(resource)),
    );
  }

  getCommand(commandId: number): Observable<RemoteCommand> {
    return this.http.get<RemoteCommandResource>(`${this.commandsUrl}/${commandId}`).pipe(
      mapDeviceErrors(),
      map((resource) => toRemoteCommand(resource)),
    );
  }
}

function toRemoteCommand(resource: RemoteCommandResource): RemoteCommand {
  return {
    id: resource.id,
    status: resource.status,
    buzzerMuted: resource.resulting_state?.buzzer_muted ?? null,
  };
}
