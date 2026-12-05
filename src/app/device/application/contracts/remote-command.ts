/** Where a command given to a board through the platform stands. */
export type RemoteCommandStatus = 'PENDING' | 'DELIVERED' | 'APPLIED' | 'REJECTED' | 'EXPIRED';

/**
 * A command given to the board of an equipment item. The site's edge gateway collects it within seconds,
 * applies it and answers; the board shows it after its next reading.
 */
export interface RemoteCommand {
  readonly id: number;
  readonly status: RemoteCommandStatus;
  /** Whether the excursion buzzer is silenced once applied; null until the gateway answered. */
  readonly buzzerMuted: boolean | null;
}

/**
 * How a buzzer command ended for the owner: applied, refused by the gateway (no excursion is open),
 * expired (the gateway or its internet link is down), or still waiting when the page stopped asking.
 */
export type BuzzerCommandOutcome = 'APPLIED' | 'REJECTED' | 'EXPIRED' | 'WAITING';

/**
 * Tells whether the gateway may still collect or answer a command.
 * @param command - The command.
 * @returns True while the command is PENDING or DELIVERED.
 */
export function isOpenCommand(command: RemoteCommand): boolean {
  return command.status === 'PENDING' || command.status === 'DELIVERED';
}
