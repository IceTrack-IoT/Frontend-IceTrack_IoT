import { type EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { PlatformSupervisionPort } from '@administration/application/ports/platform-supervision.port';
import { PlatformSupervisionApi } from '@administration/infrastructure/api/platform-supervision-api';

/** Binds the Administration application port to its infrastructure adapter. */
export function provideAdministration(): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: PlatformSupervisionPort, useExisting: PlatformSupervisionApi },
  ]);
}
