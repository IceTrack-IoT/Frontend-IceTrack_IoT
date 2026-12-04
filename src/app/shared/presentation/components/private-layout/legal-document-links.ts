import { InjectionToken } from '@angular/core';

/** A legal document of the platform, as the settings view links to it. */
export interface LegalDocumentLink {
  /** The translation key of the document title. */
  readonly labelKey: string;
  /** The absolute URL the document is published at. */
  readonly url: string;
}

/**
 * The legal documents the signed-in owner accepted. The context that owns authentication provides them,
 * so the views that list them do not depend on that context.
 */
export const LEGAL_DOCUMENT_LINKS = new InjectionToken<readonly LegalDocumentLink[]>(
  'LEGAL_DOCUMENT_LINKS',
);
