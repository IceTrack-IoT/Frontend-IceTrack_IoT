import { inject, Injectable } from '@angular/core';
import { map, type Observable } from 'rxjs';
import { LEGAL_DOCUMENTS_VERSION } from '@iam/domain/value-objects/legal-documents';
import { AuthenticationPort } from '@iam/application/ports/iam.port';
import { SessionStoragePort } from '@iam/application/ports/session-storage.port';
import type { ClientSession } from '@iam/application/state/client-session';

/**
 * Records that the signed-in owner accepts the legal documents this client shows, and updates the
 * persisted session so the platform is no longer blocked behind the consent.
 */
@Injectable({
  providedIn: 'root',
})
export class AcceptLegalDocumentsUseCase {
  private readonly authentication = inject(AuthenticationPort);
  private readonly clientSessionStorage = inject(SessionStoragePort);

  /**
   * @returns An Observable of the updated session, or null when no session is persisted anymore.
   */
  execute(): Observable<ClientSession | null> {
    return this.authentication.acceptLegalDocuments(LEGAL_DOCUMENTS_VERSION).pipe(
      map(() => {
        const stored = this.clientSessionStorage.load();
        if (stored === null) {
          return null;
        }
        const updated: ClientSession = { ...stored, legalConsentRequired: false };
        this.clientSessionStorage.save(updated);
        return updated;
      }),
    );
  }
}
