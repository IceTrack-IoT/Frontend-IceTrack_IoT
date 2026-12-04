import type { LegalDocument } from '@iam/domain/value-objects/legal-documents';

/**
 * LegalDocumentsPort tells where the legal documents are published, so the views can link to them.
 *
 * Declared as an abstract class so it can be used as an Angular dependency injection token.
 */
export abstract class LegalDocumentsPort {
  /**
   * @param document - The legal document.
   * @returns The absolute URL the document is published at.
   */
  abstract urlOf(document: LegalDocument): string;
}
