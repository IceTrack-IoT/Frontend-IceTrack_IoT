import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AdministrationStore } from '@administration/application/administration-store';
import { Icon } from '@shared/presentation/components/icon/icon';
import { StatePanel } from '@shared/presentation/components/state-panel/state-panel';
import { LocalizedNumberPipe } from '@shared/presentation/pipes/localized-number.pipe';

/**
 * Landing of the administrator: the counts of the whole platform, each linking to its listing.
 */
@Component({
  imports: [RouterLink, TranslatePipe, Icon, StatePanel, LocalizedNumberPipe],
  selector: 'app-platform-summary',
  styleUrl: './platform-summary.css',
  templateUrl: './platform-summary.html',
})
export class PlatformSummaryView {
  protected readonly store = inject(AdministrationStore);
  protected readonly summary = computed(() => this.store.summary().value);

  constructor() {
    this.store.loadSummary();
  }
}
