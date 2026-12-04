import { Component, computed, effect, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { IamStore } from '@iam/application/iam-store';
import { LegalConsentCheckbox } from '@iam/presentation/components/legal-consent-checkbox/legal-consent-checkbox';
import { ROLE_LANDING_URLS } from '@iam/presentation/role-landing';
import { Icon } from '@shared/presentation/components/icon/icon';
import { PublicLayout } from '@shared/presentation/components/public-layout/public-layout';

/**
 * Asks a signed-in owner who registered before the legal documents in force, or before their last
 * change, to accept them. The platform stays closed until they do; they may sign out instead.
 */
@Component({
  imports: [ReactiveFormsModule, TranslatePipe, PublicLayout, LegalConsentCheckbox, Icon],
  selector: 'app-legal-consent',
  styleUrls: ['../../styles/iam-card.css', '../../styles/iam-form.css', './legal-consent.css'],
  templateUrl: './legal-consent.html',
})
export class LegalConsent {
  protected readonly iamStore = inject(IamStore);
  private readonly router = inject(Router);

  protected readonly form = inject(NonNullableFormBuilder).group({
    acceptLegalDocuments: [false, Validators.requiredTrue],
  });

  /** The translation key of the last failure, if any. */
  protected readonly errorKey = computed(() => {
    switch (this.iamStore.legalConsentFailure()) {
      case null:
        return null;
      case 'LEGAL_DOCUMENTS_VERSION_CONFLICT':
        return 'iam.errors.legalDocumentsOutdated';
      default:
        return 'iam.legalConsent.failed';
    }
  });

  constructor() {
    // Once accepted, the owner continues to the platform.
    effect(() => {
      if (this.iamStore.isAuthenticated() && !this.iamStore.legalConsentRequired()) {
        void this.router.navigateByUrl(ROLE_LANDING_URLS['owner-home']);
      }
    });
  }

  protected submit(): void {
    if (this.iamStore.legalConsentPending()) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.iamStore.acceptLegalDocuments();
  }

  protected signOut(): void {
    this.iamStore.signOut();
    void this.router.navigateByUrl('/iam/login');
  }
}
