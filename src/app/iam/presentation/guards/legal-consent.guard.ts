import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import { IamStore } from '@iam/application/iam-store';
import { afterSessionResolved } from '@iam/presentation/guards/session-access';
import { ROLE_LANDING_URLS, roleLandingOf } from '@iam/presentation/role-landing';

/**
 * Allows the legal consent view only to an authenticated owner who still has to accept the legal
 * documents in force. Without a session it redirects to sign-in; anyone else goes to the landing of
 * their role.
 */
export const legalConsentGuard: CanActivateFn = () => {
  const router = inject(Router);
  const iamStore = inject(IamStore);
  return afterSessionResolved((user) => {
    if (user === null) {
      return router.parseUrl('/iam/login');
    }
    const landing = roleLandingOf(user.role);
    if ((landing === 'owner-home' || landing === 'admin-home') && iamStore.legalConsentRequired()) {
      return true;
    }
    return router.parseUrl(ROLE_LANDING_URLS[landing]);
  });
};
