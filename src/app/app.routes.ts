import { Routes } from '@angular/router';
import { authenticatedLandingRedirect } from '@iam/presentation/guards/authenticated-landing.redirect';
import { adminOnlyGuard } from '@iam/presentation/guards/admin-only.guard';
import { ownerOnlyGuard } from '@iam/presentation/guards/owner-only.guard';
import { createLegalDocumentLinks } from '@iam/presentation/legal-document-links';
import { createSignOutAction } from '@iam/presentation/sign-out-action';
import { createSignedInAccount } from '@iam/presentation/signed-in-account';
import { HEADER_ACTIONS_OUTLET } from '@shared/presentation/components/private-layout/header-actions-outlet';
import { LEGAL_DOCUMENT_LINKS } from '@shared/presentation/components/private-layout/legal-document-links';
import { SIGN_OUT_ACTION } from '@shared/presentation/components/private-layout/sign-out-action';
import { SIGNED_IN_ACCOUNT } from '@shared/presentation/components/private-layout/signed-in-account';
import {
  SHELL_NAVIGATION,
  SHELL_SETTINGS_PATH,
} from '@shared/presentation/components/private-layout/shell-navigation';
import { ADMINISTRATION_NAVIGATION } from '@administration/presentation/administration-navigation';

const iamRoutes = () => import('@iam/presentation/iam.routes').then((m) => m.IamRoutes);
const privateLayout = () =>
  import('@shared/presentation/components/private-layout/private-layout').then(
    (m) => m.PrivateLayout,
  );
const notificationBell = () =>
  import('@notifications/presentation/components/notification-bell/notification-bell').then(
    (m) => m.NotificationBell,
  );
const ownerProfileSettings = () =>
  import('@profiles/presentation/views/owner-profile-settings/owner-profile-settings').then(
    (m) => m.OwnerProfileSettings,
  );
const technicianDirectory = () =>
  import('@profiles/presentation/views/technician-directory/technician-directory').then(
    (m) => m.TechnicianDirectory,
  );
const technicianPublicProfile = () =>
  import('@profiles/presentation/views/technician-public-profile/technician-public-profile').then(
    (m) => m.TechnicianPublicProfileView,
  );
const monitoringRoutes = () =>
  import('@monitoring/presentation/monitoring.routes').then((m) => m.MonitoringRoutes);
const assetsRoutes = () => import('@assets/presentation/assets.routes').then((m) => m.AssetsRoutes);
const deviceRoutes = () => import('@device/presentation/device.routes').then((m) => m.DeviceRoutes);
const serviceRequestsRoutes = () =>
  import('@service/presentation/service-requests.routes').then((m) => m.ServiceRequestsRoutes);
const notificationsRoutes = () =>
  import('@notifications/presentation/notifications.routes').then((m) => m.NotificationsRoutes);
const administrationRoutes = () =>
  import('@administration/presentation/administration.routes').then((m) => m.AdministrationRoutes);
const reportingRoutes = () =>
  import('@reporting/presentation/reporting.routes').then((m) => m.ReportingRoutes);

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: authenticatedLandingRedirect },
  {
    path: 'iam',
    loadChildren: iamRoutes,
  },
  {
    // Administrator-only area, rendered in the shell with the administration navigation.
    path: 'admin',
    canMatch: [adminOnlyGuard],
    loadComponent: privateLayout,
    providers: [
      { provide: SIGN_OUT_ACTION, useFactory: createSignOutAction },
      { provide: SIGNED_IN_ACCOUNT, useFactory: createSignedInAccount },
      { provide: LEGAL_DOCUMENT_LINKS, useFactory: createLegalDocumentLinks },
      { provide: SHELL_NAVIGATION, useValue: ADMINISTRATION_NAVIGATION },
      { provide: SHELL_SETTINGS_PATH, useValue: '/admin' },
    ],
    loadChildren: administrationRoutes,
  },
  {
    // Owner-only area: every owner feature route belongs inside this group, rendered in the owner shell.
    path: '',
    canMatch: [ownerOnlyGuard],
    loadComponent: privateLayout,
    providers: [
      { provide: SIGN_OUT_ACTION, useFactory: createSignOutAction },
      { provide: SIGNED_IN_ACCOUNT, useFactory: createSignedInAccount },
      { provide: LEGAL_DOCUMENT_LINKS, useFactory: createLegalDocumentLinks },
    ],
    children: [
      { path: '', outlet: HEADER_ACTIONS_OUTLET, loadComponent: notificationBell },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('@profiles/presentation/views/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'home',
        title: 'Home',
        loadComponent: () => import('@shared/presentation/views/home/home').then((m) => m.Home),
      },
      { path: 'monitoring', loadChildren: monitoringRoutes },
      { path: 'assets', loadChildren: assetsRoutes },
      { path: 'devices', loadChildren: deviceRoutes },
      { path: 'service-requests', loadChildren: serviceRequestsRoutes },
      { path: 'technicians', loadComponent: technicianDirectory },
      { path: 'technicians/:technicianId', loadComponent: technicianPublicProfile },
      { path: 'notifications', loadChildren: notificationsRoutes },
      { path: 'reports', loadChildren: reportingRoutes },
      {
        path: 'settings',
        loadComponent: () =>
          import('@shared/presentation/views/settings/settings').then((m) => m.Settings),
        children: [{ path: '', loadComponent: ownerProfileSettings }],
      },
    ],
  },
  {
    path: '**',
    title: 'Page not found',
    loadComponent: () =>
      import('@shared/presentation/views/page-not-found/page-not-found').then(
        (m) => m.PageNotFound,
      ),
  },
];
