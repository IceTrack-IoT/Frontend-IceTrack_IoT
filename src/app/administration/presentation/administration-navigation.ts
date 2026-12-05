import type { NavigationItem } from '@shared/presentation/components/side-bar/side-bar';

/** The primary navigation of the administration area. */
export const ADMINISTRATION_NAVIGATION: readonly NavigationItem[] = [
  { path: '/admin', labelKey: 'administration.navigation.summary', icon: 'gauge', exact: true },
  { path: '/admin/accounts', labelKey: 'administration.navigation.accounts', icon: 'user' },
  { path: '/admin/equipment', labelKey: 'administration.navigation.equipment', icon: 'fridge' },
  { path: '/admin/alerts', labelKey: 'administration.navigation.alerts', icon: 'bell-ringing' },
  {
    path: '/admin/service-requests',
    labelKey: 'administration.navigation.serviceRequests',
    icon: 'tools',
  },
  { path: '/admin/broadcasts', labelKey: 'administration.navigation.broadcasts', icon: 'bell' },
];
