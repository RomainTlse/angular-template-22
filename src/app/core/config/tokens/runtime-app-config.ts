import { InjectionToken } from '@angular/core';

export const RUNTIME_APP_CONFIG = new InjectionToken<unknown>('RUNTIME_APP_CONFIG', {
  providedIn: 'root',
  factory: () => undefined,
});
