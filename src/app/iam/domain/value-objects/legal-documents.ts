/**
 * The legal documents an account accepts: the privacy policy, the terms of service, the data processing
 * agreement and the compliance center, published together on the landing page.
 */
export type LegalDocument = 'privacy' | 'terms' | 'dpa' | 'compliance';

/** The legal documents in the order they are listed to the user. */
export const LEGAL_DOCUMENTS: readonly LegalDocument[] = ['privacy', 'terms', 'dpa', 'compliance'];

/**
 * The version of the legal documents this client shows: the date they were published. It must be the
 * version in force on the backend, which rejects any other one.
 */
export const LEGAL_DOCUMENTS_VERSION = '2026-12-04';
