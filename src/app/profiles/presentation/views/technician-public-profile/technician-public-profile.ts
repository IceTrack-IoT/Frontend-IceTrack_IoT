import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ProfilesStore } from '@profiles/application/profiles-store';
import { Icon } from '@shared/presentation/components/icon/icon';
import { SHELL_LIFETIME } from '@shared/presentation/components/private-layout/shell-lifetime';
import { StatePanel } from '@shared/presentation/components/state-panel/state-panel';
import { LocalizedNumberPipe } from '@shared/presentation/pipes/localized-number.pipe';

/** The asynchronous states of the profile while it is not shown. */
type ProfileStatus = 'loading' | 'error' | 'not-found' | 'ready';

/**
 * The public profile of a technician on its own route, so it can be opened from the technician directory
 * and shared: speciality, certification, completed services, average rating and whether the technician
 * already served the owner. Contact data is never shown. The owner assigns the technician from one of
 * their pending service requests.
 */
@Component({
  imports: [RouterLink, TranslatePipe, Icon, StatePanel, LocalizedNumberPipe],
  selector: 'app-technician-public-profile',
  styleUrl: './technician-public-profile.css',
  templateUrl: './technician-public-profile.html',
})
export class TechnicianPublicProfileView {
  protected readonly store = inject(ProfilesStore);
  private readonly technicianId = signal(0);

  /** The profile loaded for the technician of the route, or null while another one is shown. */
  protected readonly profile = computed(() => {
    const profile = this.store.technicianPublicProfile();
    return profile?.id === this.technicianId() ? profile : null;
  });
  protected readonly status = computed<ProfileStatus>(() => {
    const failure = this.store.technicianPublicProfileFailure();
    if (!Number.isInteger(this.technicianId()) || this.technicianId() <= 0) {
      return 'not-found';
    }
    if (failure === 'TECHNICIAN_NOT_FOUND' || failure === 'VALIDATION_ERROR') {
      return 'not-found';
    }
    if (failure !== null) {
      return 'error';
    }
    return this.profile() === null ? 'loading' : 'ready';
  });

  constructor() {
    this.store.retain(inject(SHELL_LIFETIME));
    inject(ActivatedRoute)
      .paramMap.pipe(takeUntilDestroyed())
      .subscribe((params) => {
        this.technicianId.set(Number(params.get('technicianId')));
        this.load();
      });
  }

  protected load(): void {
    const technicianId = this.technicianId();
    if (Number.isInteger(technicianId) && technicianId > 0) {
      this.store.loadTechnicianPublicProfile(technicianId);
    }
  }
}
