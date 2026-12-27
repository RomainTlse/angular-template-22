import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { setupServer } from 'msw/node';
import { firstValueFrom } from 'rxjs';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { AppConfig } from '../app/core/config/services/app-config';
import { ErrorHandlingService } from '../app/core/errors/services/error-handling';
import { apiInterceptor } from '../app/core/http/interceptors/api-interceptor';
import { Api } from '../app/core/http/services/api';
import { createDemoHandlers } from './handlers/demo-items';

const php = 'https://php.example.test/api';
const nest = 'https://nest.example.test/api';
const server = setupServer(...createDemoHandlers([php, nest]));

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('Api avec MSW', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([apiInterceptor])),
        { provide: AppConfig, useValue: { settings: { apiBaseUrl: php, nestApiBaseUrl: nest } } },
        { provide: ErrorHandlingService, useValue: { handleApiError: () => undefined } },
      ],
    });
  });

  it('utilise les handlers pour les deux backends', async () => {
    const api = TestBed.inject(Api);
    for (const backend of ['php', 'nest'] as const) {
      const page = await firstValueFrom(api.get<{ total: number }>('mock-demo/items', { backend }));
      expect(page.total).toBe(3);
    }
  });

  it('normalise les erreurs simulées', async () => {
    const api = TestBed.inject(Api);
    await expect(firstValueFrom(api.get('mock-demo/items?status=401'))).rejects.toMatchObject({ status: 401 });
  });
});
