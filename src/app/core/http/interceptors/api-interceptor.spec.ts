import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { AppConfig } from '@core/config/services/app-config';
import { ErrorHandlingService } from '@core/errors/services/error-handling';
import { ApiError } from '@core/http/models/api-error';
import { Api } from '@core/http/services/api';
import { apiInterceptor } from './api-interceptor';

let api: Api;
let http: HttpTestingController;

beforeEach(() => {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(withInterceptors([apiInterceptor])),
      provideHttpClientTesting(),
      {
        provide: AppConfig,
        useValue: { settings: { apiBaseUrl: 'https://php.example/api', nestApiBaseUrl: 'https://nest.example/api' } },
      },
      { provide: ErrorHandlingService, useValue: { handleApiError: vi.fn() } },
    ],
  });
  api = TestBed.inject(Api);
  http = TestBed.inject(HttpTestingController);
});

afterEach(() => http.verify());

describe('API HTTP integration', () => {
  it('sélectionne NestJS et conserve un identifiant fourni', () => {
    api.get('users', { backend: 'nest', headers: { 'X-Correlation-ID': 'client-id' } }).subscribe();
    const request = http.expectOne('https://nest.example/api/users');
    expect(request.request.headers.get('X-Correlation-ID')).toBe('client-id');
    expect(request.request.timeout).toBe(30_000);
    request.flush([]);
  });

  it.each([
    [400, 'bad-request'],
    [409, 'conflict'],
    [401, 'unauthorized'],
    [403, 'forbidden'],
    [404, 'not-found'],
    [422, 'validation'],
    [500, 'server'],
  ])('normalise HTTP %i sans exposer la réponse serveur', (status, kind) => {
    let received: ApiError | undefined;
    api.get('users').subscribe({
      error: (error: ApiError) => {
        received = error;
      },
    });
    const request = http.expectOne('https://php.example/api/users');
    request.flush({ secret: 'sensible' }, { status, statusText: 'Erreur technique sensible' });
    expect(received).toBeInstanceOf(ApiError);
    expect(received?.kind).toBe(kind);
    expect(JSON.stringify(received)).not.toContain('sensible');
    expect(received?.message).not.toContain('sensible');
    expect(received?.correlationId).toBe(request.request.headers.get('X-Correlation-ID'));
  });

  it('distingue les erreurs réseau et de délai', () => {
    for (const [event, kind] of [
      [new ProgressEvent('error'), 'network'],
      [new ProgressEvent('timeout'), 'timeout'],
    ] as const) {
      let received: ApiError | undefined;
      api.get('users').subscribe({
        error: (error: ApiError) => {
          received = error;
        },
      });
      http.expectOne('https://php.example/api/users').error(event);
      expect(received?.kind).toBe(kind);
    }
  });

  it('rejette une réponse incompatible avec le contrat fourni', () => {
    let received: ApiError | undefined;
    api.get('users', { validate: (value): value is string => typeof value === 'string' }).subscribe({
      error: (error: ApiError) => {
        received = error;
      },
    });
    http.expectOne('https://php.example/api/users').flush({ unexpected: true });
    expect(received?.kind).toBe('invalid-response');
  });

  it('normalise une erreur de décodage JSON', () => {
    let received: ApiError | undefined;
    api.get('users').subscribe({
      error: (error: ApiError) => {
        received = error;
      },
    });
    const request = http.expectOne('https://php.example/api/users');
    request.error(new ProgressEvent('error'), { status: 200, statusText: 'OK' });
    expect(received?.kind).toBe('invalid-response');
  });
});

describe('API HTTP retry integration', () => {
  it('reprend un GET après une erreur 503 normalisée', async () => {
    vi.useFakeTimers();
    try {
      let result: unknown;
      api.get('users', { retry: true }).subscribe((value) => {
        result = value;
      });
      http.expectOne('https://php.example/api/users').flush(null, { status: 503, statusText: 'Unavailable' });
      await vi.advanceTimersByTimeAsync(500);
      http.expectOne('https://php.example/api/users').flush(['ok']);
      expect(result).toEqual(['ok']);
    } finally {
      vi.useRealTimers();
    }
  });

  it('annule une reprise en attente au désabonnement', async () => {
    vi.useFakeTimers();
    try {
      const subscription = api.get('users', { retry: true }).subscribe();
      http.expectOne('https://php.example/api/users').flush(null, { status: 503, statusText: 'Unavailable' });
      subscription.unsubscribe();
      await vi.advanceTimersByTimeAsync(1000);
      http.expectNone('https://php.example/api/users');
    } finally {
      vi.useRealTimers();
    }
  });
});
