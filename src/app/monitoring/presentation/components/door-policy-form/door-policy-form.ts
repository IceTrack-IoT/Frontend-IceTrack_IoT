import { Component, inject, input, type OnInit, output } from '@angular/core';
import { type AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import {
  DOOR_ALERT_MINUTES_RANGE,
  DOOR_LIGHT_THRESHOLD_RANGE,
  type DoorPolicy,
  LIGHT_DEBOUNCE_SECONDS_RANGE,
} from '@monitoring/domain/value-objects/door-policy';

type DoorPolicyControl = 'lightThreshold' | 'alertMinutes' | 'debounceSeconds';

/** The accepted range of each control, shown in its error message. */
const RANGES: Readonly<Record<DoorPolicyControl, { readonly min: number; readonly max: number }>> =
  {
    lightThreshold: DOOR_LIGHT_THRESHOLD_RANGE,
    alertMinutes: DOOR_ALERT_MINUTES_RANGE,
    debounceSeconds: LIGHT_DEBOUNCE_SECONDS_RANGE,
  };

/**
 * Form of the door policy of an equipment item: the light level that means an open door, how long it may
 * stay open before the alert, and how long the light must last before an opening counts. It only guides
 * the owner; the backend stays authoritative.
 */
@Component({
  imports: [ReactiveFormsModule, TranslatePipe],
  selector: 'app-door-policy-form',
  templateUrl: './door-policy-form.html',
})
export class DoorPolicyForm implements OnInit {
  readonly policy = input.required<DoorPolicy>();
  /** Whether the save is in progress. */
  readonly pending = input(false);
  readonly saved = output<DoorPolicy>();

  protected readonly ranges = RANGES;

  private readonly formBuilder = inject(FormBuilder);
  protected readonly form = this.formBuilder.group({
    lightThreshold: this.formBuilder.control<number | null>(
      null,
      this.validators('lightThreshold'),
    ),
    alertMinutes: this.formBuilder.control<number | null>(null, this.validators('alertMinutes')),
    debounceSeconds: this.formBuilder.control<number | null>(
      null,
      this.validators('debounceSeconds'),
    ),
  });

  ngOnInit(): void {
    this.discard();
  }

  protected discard(): void {
    const policy = this.policy();
    this.form.reset({
      lightThreshold: policy.door_open_light_threshold_percent,
      alertMinutes: policy.door_open_alert_minutes,
      debounceSeconds: policy.light_debounce_seconds,
    });
  }

  protected submit(): void {
    if (this.pending()) {
      return;
    }
    const { lightThreshold, alertMinutes, debounceSeconds } = this.form.getRawValue();
    if (
      this.form.invalid ||
      lightThreshold === null ||
      alertMinutes === null ||
      debounceSeconds === null
    ) {
      this.form.markAllAsTouched();
      return;
    }
    this.saved.emit({
      door_open_light_threshold_percent: lightThreshold,
      door_open_alert_minutes: alertMinutes,
      light_debounce_seconds: debounceSeconds,
    });
  }

  /**
   * Resolves the translation key of the error of one control, once the owner has edited it.
   * @param name - The control.
   * @returns The translation key, or null when the value is valid or untouched.
   */
  protected fieldErrorKey(name: DoorPolicyControl): string | null {
    const control: AbstractControl = this.form.controls[name];
    if (!control.touched || control.valid) {
      return null;
    }
    return control.hasError('required')
      ? 'shared.validation.required'
      : 'monitoring.doorPolicyForm.outOfRange';
  }

  protected describedBy(name: DoorPolicyControl): string {
    return [`door-${name}-hint`, this.fieldErrorKey(name) ? `door-${name}-error` : null]
      .filter((id) => id !== null)
      .join(' ');
  }

  private validators(name: DoorPolicyControl) {
    const range = RANGES[name];
    return [Validators.required, Validators.min(range.min), Validators.max(range.max)];
  }
}
