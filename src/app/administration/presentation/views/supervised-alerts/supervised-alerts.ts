import { Component, computed, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { AdministrationStore } from '@administration/application/administration-store';
import { Icon } from '@shared/presentation/components/icon/icon';
import { StatePanel } from '@shared/presentation/components/state-panel/state-panel';
import {
  type StatusAppearance,
  StatusTag,
} from '@shared/presentation/components/status-tag/status-tag';
import { LocalizedDatePipe } from '@shared/presentation/pipes/localized-date.pipe';
import { TemperaturePipe } from '@shared/presentation/pipes/temperature.pipe';

/**
 * Every OPEN or ACKNOWLEDGED alert of the platform, most recently opened first, with its unit, site and
 * owner. Read only: the owner of the unit handles its alerts.
 */
@Component({
  imports: [TranslatePipe, Icon, StatePanel, StatusTag, LocalizedDatePipe, TemperaturePipe],
  selector: 'app-supervised-alerts',
  templateUrl: './supervised-alerts.html',
})
export class SupervisedAlertList {
  protected readonly store = inject(AdministrationStore);
  protected readonly critical: StatusAppearance = { tone: 'critical', icon: 'alert-triangle' };
  protected readonly warning: StatusAppearance = { tone: 'warning', icon: 'alert-triangle' };
  protected readonly alerts = computed(() => this.store.alerts().value);

  constructor() {
    this.store.loadAlerts();
  }
}
