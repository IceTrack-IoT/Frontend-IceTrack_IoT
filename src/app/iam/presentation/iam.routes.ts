import { Routes } from '@angular/router';
import { legalConsentGuard } from './guards/legal-consent.guard';
import { publicIamGuard } from './guards/public-iam.guard';
import { technicianRedirectGuard } from './guards/technician-redirect.guard';

const login = () => import('./views/login/login').then(m => m.Login);
const register = () => import('./views/register/register').then(m => m.Register);
const completeGoogleRegistration = () =>
  import('./views/complete-google-registration/complete-google-registration').then(
    m => m.CompleteGoogleRegistration,
  );
const linkGoogleAccount = () =>
  import('./views/link-google-account/link-google-account').then(m => m.LinkGoogleAccount);
const technicianRedirect = () =>
  import('./views/technician-redirect/technician-redirect').then(m => m.TechnicianRedirect);
const unauthorized = () => import('./views/unauthorized/unauthorized').then(m => m.Unauthorized);
const legalConsent = () =>
  import('./views/legal-consent/legal-consent').then(m => m.LegalConsent);

export const IamRoutes: Routes = [
  { path: 'login', canActivate: [publicIamGuard], loadComponent: login },
  { path: 'register', canActivate: [publicIamGuard], loadComponent: register },
  {
    path: 'complete-google-registration',
    canActivate: [publicIamGuard],
    loadComponent: completeGoogleRegistration,
  },
  { path: 'link-google-account', canActivate: [publicIamGuard], loadComponent: linkGoogleAccount },
  {
    path: 'technician-redirect',
    canActivate: [technicianRedirectGuard],
    loadComponent: technicianRedirect,
  },
  { path: 'unauthorized', canActivate: [publicIamGuard], loadComponent: unauthorized },
  { path: 'legal-consent', canActivate: [legalConsentGuard], loadComponent: legalConsent },
];
