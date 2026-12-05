import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import type { SupervisedEquipment } from '@administration/application/contracts/platform-supervision';
import { PlatformSupervisionPort } from '@administration/application/ports/platform-supervision.port';

/**
 * Reads every unit of the platform, whatever its owner, optionally narrowed by a text in its name, its
 * site's or its owner's.
 */
@Injectable({
  providedIn: 'root',
})
export class ListSupervisedEquipmentUseCase {
  private readonly port = inject(PlatformSupervisionPort);

  /**
   * @param search - The text to look for; empty for every unit.
   * @returns An Observable of the units, by name.
   */
  execute(search: string): Observable<SupervisedEquipment[]> {
    return this.port.listEquipment(search.trim());
  }
}
