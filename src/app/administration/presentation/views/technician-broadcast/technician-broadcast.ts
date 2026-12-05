import { Component, computed, effect, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { AdministrationStore } from '@administration/application/administration-store';
import {
  BROADCAST_BODY_MAX_LENGTH,
  BROADCAST_TITLE_MAX_LENGTH,
} from '@administration/application/contracts/platform-supervision';
import { administrationErrorKey } from '@administration/presentation/administration-feedback';
import { Icon } from '@shared/presentation/components/icon/icon';

/**
 * Form through which the administrator sends a general notice to every technician signed in on the mobile
 * application. The notice goes to a topic any technician receives, so it must not carry personal data.
 */
@Component({
  imports: [ReactiveFormsModule, TranslatePipe, Icon],
  selector: 'app-technician-broadcast',
  templateUrl: './technician-broadcast.html',
})
export class TechnicianBroadcastForm {
  protected readonly store = inject(AdministrationStore);
  protected readonly titleMax = BROADCAST_TITLE_MAX_LENGTH;
  protected readonly bodyMax = BROADCAST_BODY_MAX_LENGTH;
  protected readonly form = new FormGroup({
    title: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(BROADCAST_TITLE_MAX_LENGTH)],
    }),
    body: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(BROADCAST_BODY_MAX_LENGTH)],
    }),
  });
  protected readonly pending = computed(() => this.store.broadcast()?.status === 'pending');
  protected readonly errorKey = computed(() => {
    const outcome = this.store.broadcast();
    return outcome?.status === 'failed' && outcome.failure !== null
      ? administrationErrorKey(outcome.failure)
      : null;
  });
  protected readonly sent = computed(() => this.store.broadcast()?.status === 'succeeded');

  constructor() {
    this.store.clearBroadcast();
    // Once the notice is sent the form is emptied for the next one.
    effect(() => {
      if (this.sent()) {
        this.form.reset();
      }
    });
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.store.sendBroadcast(this.form.getRawValue());
  }
}
