import type { Observable } from 'rxjs';
import type { RemoteCommand } from '@device/application/contracts/remote-command';

/**
 * RemoteCommandsPort is the outbound port through which the owner gives commands to the board of one of
 * their equipment items. The owner may only silence or restore the buzzer of an open excursion; the board
 * keeps showing the excursion.
 *
 * Definitive backend rejections are reported as DeviceError; any other error is transient. Declared as an
 * abstract class so it can be used as an Angular dependency injection token.
 */
export abstract class RemoteCommandsPort {
  /**
   * Gives a buzzer command to the board of an equipment item.
   * Fails with `NOT_FOUND` (the equipment is not the owner's) or `REMOTECOMMAND_CONFLICT` (it has no
   * paired device).
   * @param equipmentId - The equipment item.
   * @param muted - True to silence the buzzer, false to restore it.
   * @returns An Observable of the pending command.
   */
  abstract setBuzzerMuted(equipmentId: number, muted: boolean): Observable<RemoteCommand>;

  /**
   * Reads where a command stands.
   * @param commandId - The command.
   * @returns An Observable of the command.
   */
  abstract getCommand(commandId: number): Observable<RemoteCommand>;
}
