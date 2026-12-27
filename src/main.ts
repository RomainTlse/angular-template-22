import { isDevMode } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { providePrimeNG } from 'primeng/config';

import { appConfig } from './app/app.config';
import { App } from './app/app';
import { RUNTIME_APP_CONFIG } from '@core/config/tokens/runtime-app-config';
import { mergeLocalPrimeUiLicense } from '@core/config/utils/merge-local-primeui-license';
import { logApplicationError } from '@core/errors/utils/log-application-error';
import { RmPreset } from '@core/theme/rm-preset';
import { startMocks } from './mock-bootstrap';

const loadRuntimeConfig = async (): Promise<unknown> => {
  const response = await fetch('/config/app-config.json', { cache: 'no-store' });

  if (!response.ok) {
    throw new Error(`Unable to load application configuration: HTTP ${response.status}`);
  }

  const runtimeConfig: unknown = await response.json();

  if (!isDevMode()) {
    return runtimeConfig;
  }

  const localConfigResponse = await fetch('/config/app-config.local.json', { cache: 'no-store' });
  const contentType = localConfigResponse.headers.get('content-type');

  if (!localConfigResponse.ok || !contentType?.includes('application/json')) {
    return runtimeConfig;
  }

  return mergeLocalPrimeUiLicense(runtimeConfig, await localConfigResponse.json());
};

const getPrimeUiLicense = (config: unknown): string | undefined => {
  if (typeof config !== 'object' || config === null) {
    return undefined;
  }

  const license = (config as Record<string, unknown>)['primeUiLicense'];
  return typeof license === 'string' && license.trim() ? license : undefined;
};

const bootstrap = async (): Promise<void> => {
  const runtimeConfig = await loadRuntimeConfig();
  const primeUiLicense = getPrimeUiLicense(runtimeConfig);

  await startMocks();
  await bootstrapApplication(App, {
    ...appConfig,
    providers: [
      ...appConfig.providers,
      providePrimeNG({
        theme: {
          preset: RmPreset,
          options: {
            darkModeSelector: '.app-dark',
            cssLayer: { name: 'primeng', order: 'theme, base, primeng, components, utilities' },
          },
        },
        license: primeUiLicense,
      }),
      { provide: RUNTIME_APP_CONFIG, useValue: runtimeConfig },
    ],
  });
};

bootstrap().catch((error: unknown) => logApplicationError('[Application] Failed to start.', error));
