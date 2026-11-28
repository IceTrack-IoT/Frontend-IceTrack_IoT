import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import type { Equipment } from '@assets/domain/model/equipment.entity';
import { EquipmentPort } from '@assets/application/ports/equipment.port';

/**
 * Replaces the calibration offset of the temperature probe of one of the owner's equipment items. The
 * edge gateway adds it to the raw reading and keeps both values; the client never applies it itself.
 */
@Injectable({
  providedIn: 'root',
})
export class ChangeEquipmentCalibrationUseCase {
  private readonly port = inject(EquipmentPort);

  /**
   * @param equipment - The equipment as it was read; the change is refused when it changed since.
   * @param offsetCelsius - The new offset, from -5 to +5 °C.
   * @returns An Observable of the updated equipment.
   */
  execute(equipment: Equipment, offsetCelsius: number): Observable<Equipment> {
    return this.port.changeCalibration(equipment.id, equipment.version, offsetCelsius);
  }
}
