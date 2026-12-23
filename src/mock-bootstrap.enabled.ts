import { isDevMode } from '@angular/core';
import { setupWorker } from 'msw/browser';
import { AppConfig } from './app/core/config/services/app-config';
import { createDemoHandlers } from './mocks/handlers/demo-items';

export async function startMocks(): Promise<void> {
  if (!isDevMode()) return;

  const config = new AppConfig();
  await config.load();
  const { apiBaseUrl, nestApiBaseUrl } = config.settings;
  const worker = setupWorker(...createDemoHandlers([apiBaseUrl, ...(nestApiBaseUrl ? [nestApiBaseUrl] : [])]));
  await worker.start({ onUnhandledFrame: 'bypass' });
}
