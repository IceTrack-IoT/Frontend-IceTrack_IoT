import { inject } from '@angular/core';
import { LEGAL_DOCUMENTS } from '@iam/domain/value-objects/legal-documents';
import { LegalDocumentsPort } from '@iam/application/ports/legal-documents.port';
import type { LegalDocumentLink } from '@shared/presentation/components/private-layout/legal-document-links';

/**
 * Creates the links to the legal documents the owner accepted. Must be called in an injection context,
 * such as a provider factory.
 * @returns The legal documents, in the order they are listed to the user.
 */
export function createLegalDocumentLinks(): readonly LegalDocumentLink[] {
  const legalDocuments = inject(LegalDocumentsPort);
  return LEGAL_DOCUMENTS.map((document) => ({
    labelKey: `iam.legal.documents.${document}`,
    url: legalDocuments.urlOf(document),
  }));
}
