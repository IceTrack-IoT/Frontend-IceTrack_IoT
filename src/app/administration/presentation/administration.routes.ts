import { Routes } from '@angular/router';

const summary = () =>
  import('./views/platform-summary/platform-summary').then((m) => m.PlatformSummaryView);
const accounts = () => import('./views/account-list/account-list').then((m) => m.AccountList);
const equipment = () =>
  import('./views/supervised-equipment/supervised-equipment').then(
    (m) => m.SupervisedEquipmentList,
  );
const alerts = () =>
  import('./views/supervised-alerts/supervised-alerts').then((m) => m.SupervisedAlertList);
const serviceRequests = () =>
  import('./views/supervised-service-requests/supervised-service-requests').then(
    (m) => m.SupervisedServiceRequestList,
  );
const broadcast = () =>
  import('./views/technician-broadcast/technician-broadcast').then(
    (m) => m.TechnicianBroadcastForm,
  );

export const AdministrationRoutes: Routes = [
  { path: '', loadComponent: summary },
  { path: 'accounts', loadComponent: accounts },
  { path: 'equipment', loadComponent: equipment },
  { path: 'alerts', loadComponent: alerts },
  { path: 'service-requests', loadComponent: serviceRequests },
  { path: 'broadcasts', loadComponent: broadcast },
];
