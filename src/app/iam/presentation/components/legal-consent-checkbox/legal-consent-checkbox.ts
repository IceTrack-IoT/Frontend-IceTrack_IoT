import { Component, inject, input } from '@angular/core';
import { type FormControl, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { LEGAL_DOCUMENTS, type LegalDocument } from '@iam/domain/value-objects/legal-documents';
import { LegalDocumentsPort } from '@iam/application/ports/legal-documents.port';

/**
 * Required checkbox with which an owner accepts the legal documents in force, including the visibility
 * of their name and contact details to technicians. Each document opens on the landing site in a new tab.
 * The parent owns the control and validates it with `Validators.requiredTrue`.
 */
@Component({
  imports: [ReactiveFormsModule, TranslatePipe],
  selector: 'app-legal-consent-checkbox',
  styleUrl: './legal-consent-checkbox.css',
  templateUrl: './legal-consent-checkbox.html',
})
export class LegalConsentCheckbox {
  readonly control = input.required<FormControl<boolean>>();
  /** A page-unique id for the checkbox; its hint and error ids derive from it. */
  readonly fieldId = input.required<string>();

  protected readonly documents = LEGAL_DOCUMENTS;
  private readonly legalDocuments = inject(LegalDocumentsPort);

  protected urlOf(document: LegalDocument): string {
    return this.legalDocuments.urlOf(document);
  }

  protected showError(): boolean {
    const control = this.control();
    return control.touched && control.invalid;
  }
}
