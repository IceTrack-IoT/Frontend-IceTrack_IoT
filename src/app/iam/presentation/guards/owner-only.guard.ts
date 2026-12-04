import { inject } from '@angular/core';
import { type CanMatchFn, Router } from '@angular/router';
import { IamStore } from '@iam/application/iam-store';
import { afterSessionResolved } from '@iam/presentation/guards/session-access';
import {
  LEGAL_CONSENT_URL,
  ROLE_LANDING_URLS,
  roleLandingOf,
} from '@iam/presentation/role-landing';

/**
 * Matches owner routes only for authenticated owners, so owner chunks are never loaded for anyone else.
 * Without a session it redirects to sign-in; any other role goes to the landing of its role. An owner who
 * has not accepted the legal documents in force is sent to accept them first.
 */
export const ownerOnlyGuard: CanMatchFn = () => {
  const router = inject(Router);
  const iamStore = inject(IamStore);
  return afterSessionResolved((user) => {
    if (user === null) {
      return router.parseUrl('/iam/login');
    }
    const landing = roleLandingOf(user.role);
    if (landing !== 'owner-home') {
      return router.parseUrl(ROLE_LANDING_URLS[landing]);
    }
    return iamStore.legalConsentRequired() ? router.parseUrl(LEGAL_CONSENT_URL) : true;
  });
};
