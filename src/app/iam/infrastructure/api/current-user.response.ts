/**
 * CurrentUserResponse is returned by `GET /authentication/me`. `email` is resolved from the profile.
 */
export interface CurrentUserResponse {
  id: number;
  username: string;
  email: string;
  role: string;
  provider: string;
  /** Whether the account still has to accept the legal documents in force. */
  legal_consent_required?: boolean;
  /** The version of the legal documents in force. */
  current_legal_version?: string;
}
