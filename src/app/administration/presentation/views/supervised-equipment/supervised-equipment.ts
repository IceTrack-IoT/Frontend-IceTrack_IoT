import { Component, computed, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { AdministrationStore } from '@administration/application/administration-store';
import { Icon } from '@shared/presentation/components/icon/icon';
import { StatePanel } from '@shared/presentation/components/state-panel/state-panel';
import {
  type StatusAppearance,
  StatusTag,
} from '@shared/presentation/components/status-tag/status-tag';
import { LocalizedDatePipe } from '@shared/presentation/pipes/localized-date.pipe';
import { TemperaturePipe } from '@shared/presentation/pipes/temperature.pipe';

/** How long the search waits for the administrator to stop typing. */
const SEARCH_DEBOUNCE_MS = 300;

/**
 * Every unit of the platform, whatever its owner, with its site, owner, last reading and active alerts.
 * Read only: the administrator never changes an owner's units.
 */
@Component({
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    Icon,
    StatePanel,
    StatusTag,
    LocalizedDatePipe,
    TemperaturePipe,
  ],
  selector: 'app-supervised-equipment',
  templateUrl: './supervised-equipment.html',
})
export class SupervisedEquipmentList {
  protected readonly store = inject(AdministrationStore);
  protected readonly online: StatusAppearance = { tone: 'success', icon: 'activity' };
  protected readonly offline: StatusAppearance = { tone: 'warning', icon: 'wifi-off' };
  protected readonly search = new FormControl('', { nonNullable: true });
  protected readonly units = computed(() => this.store.equipment().value);

  constructor() {
    this.store.loadEquipment();
    this.search.valueChanges
      .pipe(debounceTime(SEARCH_DEBOUNCE_MS), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((search) => this.store.loadEquipment(search));
  }

  protected reload(): void {
    this.store.loadEquipment(this.search.value);
  }
}
