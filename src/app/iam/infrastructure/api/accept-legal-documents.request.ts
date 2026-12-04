/**
 * AcceptLegalDocumentsRequest is the request body of `POST /authentication/legal-consent`.
 */
export interface AcceptLegalDocumentsRequest {
  /** The version of the legal documents the user accepted; it must be the one in force. */
  accepted_legal_version: string;
}
