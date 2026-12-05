import { inject, Injectable } from '@angular/core';
import { filter, map, type Observable, of, switchMap, take, timeout, timer } from 'rxjs';
import {
  type BuzzerCommandOutcome,
  isOpenCommand,
  type RemoteCommand,
} from '@device/application/contracts/remote-command';
import { RemoteCommandsPort } from '@device/application/ports/remote-commands.port';

/** How often the command is read again while the gateway has not answered. */
export const COMMAND_POLL_MS = 2000;

/** How long the page waits for the gateway before reporting that the command is still on its way. */
export const COMMAND_WAIT_MS = 30000;

/**
 * Silences or restores the buzzer of an equipment item in excursion, from anywhere: the command travels
 * through the platform to the site's gateway. The board keeps showing the excursion. The outcome is
 * awaited for a while; after that the command may still be applied.
 */
@Injectable({
  providedIn: 'root',
})
export class SetDeviceBuzzerMutedUseCase {
  private readonly commands = inject(RemoteCommandsPort);

  /**
   * @param equipmentId - The equipment item.
   * @param muted - True to silence the buzzer, false to restore it.
   * @returns An Observable of how the command ended.
   */
  execute(equipmentId: number, muted: boolean): Observable<BuzzerCommandOutcome> {
    return this.commands.setBuzzerMuted(equipmentId, muted).pipe(
      switchMap((command) => (isOpenCommand(command) ? this.awaitAnswer(command) : of(command))),
      map((command) => (command === null ? 'WAITING' : outcomeOf(command))),
    );
  }

  private awaitAnswer(command: RemoteCommand): Observable<RemoteCommand | null> {
    return timer(COMMAND_POLL_MS, COMMAND_POLL_MS).pipe(
      switchMap(() => this.commands.getCommand(command.id)),
      filter((current) => !isOpenCommand(current)),
      take(1),
      timeout({ first: COMMAND_WAIT_MS, with: () => of(null) }),
    );
  }
}

function outcomeOf(command: RemoteCommand): BuzzerCommandOutcome {
  switch (command.status) {
    case 'APPLIED':
      return 'APPLIED';
    case 'REJECTED':
      return 'REJECTED';
    default:
      return 'EXPIRED';
  }
}
