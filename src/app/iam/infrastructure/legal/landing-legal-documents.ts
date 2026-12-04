import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import type { LegalDocument } from '@iam/domain/value-objects/legal-documents';
import type { LegalDocumentsPort } from '@iam/application/ports/legal-documents.port';

/** The page of the landing site each legal document is published at. */
const LEGAL_DOCUMENT_PAGES: Readonly<Record<LegalDocument, string>> = {
  privacy: 'privacy.html',
  terms: 'terms.html',
  dpa: 'dpa.html',
  compliance: 'compliance.html',
};

/**
 * LandingLegalDocuments implements the LegalDocumentsPort with the pages of the IceTrack landing site.
 */
@Injectable({
  providedIn: 'root',
})
export class LandingLegalDocuments implements LegalDocumentsPort {
  private readonly baseUrl = environment.iceTrackLandingBaseUrl.replace(/\/+$/, '');

  urlOf(document: LegalDocument): string {
    return `${this.baseUrl}/${LEGAL_DOCUMENT_PAGES[document]}`;
  }
}
