import { InjectionToken } from '@angular/core';
import type { NavigationItem } from '@shared/presentation/components/side-bar/side-bar';

/**
 * The primary navigation a route group shows in the shell instead of the owner navigation. Provided by the
 * route group that renders the shell, so the shell does not depend on any context.
 */
export const SHELL_NAVIGATION = new InjectionToken<readonly NavigationItem[]>('SHELL_NAVIGATION');

/** The absolute path the signed-in account links to in the shell, instead of the owner settings. */
export const SHELL_SETTINGS_PATH = new InjectionToken<string>('SHELL_SETTINGS_PATH');
