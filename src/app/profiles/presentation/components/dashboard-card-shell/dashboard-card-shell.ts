import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import type { CardType } from '@profiles/domain/value-objects/card-type';
import { CARD_TYPE_ICONS, CARD_TYPE_ROUTES } from '@profiles/presentation/dashboard-appearance';
import { Icon } from '@shared/presentation/components/icon/icon';

/**
 * The state of a card's data: still loading, failed to load, loaded (the projected figures are shown), or
 * not available on the dashboard yet.
 */
export type DashboardCardState = 'loading' | 'error' | 'ready' | 'unavailable';

/**
 * Frame of a configured dashboard card: its icon, title, description, the state of its data, its figures
 * (projected content, shown when ready) and a link to the feature that owns its data.
 */
@Component({
  imports: [RouterLink, TranslatePipe, Icon],
  selector: 'app-dashboard-card-shell',
  styleUrl: '../../styles/dashboard-card.css',
  templateUrl: './dashboard-card-shell.html',
})
export class DashboardCardShell {
  readonly cardType = input.required<CardType>();
  readonly state = input<DashboardCardState>('unavailable');
  readonly retry = output<void>();

  protected readonly icon = computed(() => CARD_TYPE_ICONS[this.cardType()]);
  protected readonly route = computed(() => CARD_TYPE_ROUTES[this.cardType()]);
  protected readonly titleId = computed(() => `dashboard-card-${this.cardType()}-title`);
}
