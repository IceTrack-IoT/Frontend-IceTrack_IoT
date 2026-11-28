import { Component, inject, input, type OnInit, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import {
  CALIBRATION_HIGHEST_OFFSET_CELSIUS,
  CALIBRATION_LOWEST_OFFSET_CELSIUS,
} from '@assets/domain/value-objects/calibration-offset';

/**
 * Form of the calibration offset of an equipment item's temperature probe, in degrees Celsius. It checks
 * that the offset is present and within the accepted range; the backend stays authoritative.
 */
@Component({
  imports: [ReactiveFormsModule, TranslatePipe],
  selector: 'app-equipment-calibration-form',
  styleUrl: './equipment-calibration-form.css',
  templateUrl: './equipment-calibration-form.html',
})
export class EquipmentCalibrationForm implements OnInit {
  readonly offsetCelsius = input.required<number>();
  /** Whether the save is in progress. */
  readonly pending = input(false);
  readonly saved = output<number>();

  protected readonly lowestCelsius = CALIBRATION_LOWEST_OFFSET_CELSIUS;
  protected readonly highestCelsius = CALIBRATION_HIGHEST_OFFSET_CELSIUS;

  private readonly formBuilder = inject(FormBuilder);
  protected readonly form = this.formBuilder.group({
    offsetCelsius: this.formBuilder.control<number | null>(null, [
      Validators.required,
      Validators.min(CALIBRATION_LOWEST_OFFSET_CELSIUS),
      Validators.max(CALIBRATION_HIGHEST_OFFSET_CELSIUS),
    ]),
  });

  ngOnInit(): void {
    this.discard();
  }

  protected discard(): void {
    this.form.reset({ offsetCelsius: this.offsetCelsius() });
  }

  protected submit(): void {
    if (this.pending()) {
      return;
    }
    const { offsetCelsius } = this.form.getRawValue();
    if (this.form.invalid || offsetCelsius === null) {
      this.form.markAllAsTouched();
      return;
    }
    this.saved.emit(offsetCelsius);
  }

  /**
   * Resolves the translation key of the offset error, once the owner has edited it.
   * @returns The translation key, or null when the offset is valid or untouched.
   */
  protected errorKey(): string | null {
    const control = this.form.controls.offsetCelsius;
    if (!control.touched || control.valid) {
      return null;
    }
    return control.hasError('required')
      ? 'shared.validation.required'
      : 'assets.calibrationForm.outOfRange';
  }
}
