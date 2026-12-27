import { type HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { AppConfig } from '@core/config/services/app-config';
import { ErrorHandlingService } from '@core/errors/services/error-handling';
import { ApiError } from '@core/http/models/api-error';

import { Api } from './api';

let service: Api;
let httpMock: HttpTestingController;

const apiBaseUrl = 'https://api.example.com/api';

beforeEach(() => {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
      {
        provide: AppConfig,
        useValue: {
          settings: {
            environment: 'prod',
            apiBaseUrl,
          },
        },
      },
      { provide: ErrorHandlingService, useValue: { handleApiError: vi.fn() } },
    ],
  });

  service = TestBed.inject(Api);
  httpMock = TestBed.inject(HttpTestingController);
});

afterEach(() => {
  httpMock.verify();
});

describe('Api', () => {
  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

describe('Api GET', () => {
  it('should retrieve data', () => {
    const response = { id: 1, name: 'Test' };

    service.get<typeof response>('users/1').subscribe((data) => {
      expect(data).toEqual(response);
    });

    const request = httpMock.expectOne(`${apiBaseUrl}/users/1`);

    expect(request.request.method).toBe('GET');

    request.flush(response);
  });
});

describe('Api POST', () => {
  it('should send data', () => {
    const body = { name: 'Test' };
    const response = { id: 1, ...body };

    service.post<typeof response>('users', body).subscribe((data) => {
      expect(data).toEqual(response);
    });

    const request = httpMock.expectOne(`${apiBaseUrl}/users`);

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(body);

    request.flush(response);
  });
});

describe('Api PUT', () => {
  it('should replace data', () => {
    const body = { name: 'Updated' };

    service.put<typeof body>('users/1', body).subscribe((data) => {
      expect(data).toEqual(body);
    });

    const request = httpMock.expectOne(`${apiBaseUrl}/users/1`);

    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(body);

    request.flush(body);
  });
});

describe('Api PATCH', () => {
  it('should partially update data', () => {
    const body = { name: 'Updated' };

    service.patch<typeof body>('users/1', body).subscribe((data) => {
      expect(data).toEqual(body);
    });

    const request = httpMock.expectOne(`${apiBaseUrl}/users/1`);

    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual(body);

    request.flush(body);
  });
});

describe('Api DELETE', () => {
  it('should delete data', () => {
    service.delete<void>('users/1').subscribe((data) => {
      expect(data).toBeNull();
    });

    const request = httpMock.expectOne(`${apiBaseUrl}/users/1`);

    expect(request.request.method).toBe('DELETE');

    request.flush(null);
  });
});

describe('Api URL construction', () => {
  it('should normalize leading slashes', () => {
    service.get<unknown>('/users').subscribe();

    const request = httpMock.expectOne(`${apiBaseUrl}/users`);

    expect(request.request.method).toBe('GET');

    request.flush([]);
  });

  it('should use the runtime API base URL', () => {
    service.get<unknown>('products').subscribe();

    const request = httpMock.expectOne(`${apiBaseUrl}/products`);

    expect(request.request.url).toBe(`${apiBaseUrl}/products`);

    request.flush([]);
  });
});

describe('Api HTTP errors', () => {
  it('should propagate HTTP 404 errors', () => {
    service.get<unknown>('users/999').subscribe({
      next: () => {
        throw new Error('Expected request to fail');
      },
      error: (error: unknown) => {
        expect(error).toBeInstanceOf(ApiError);
        expect(error).toMatchObject({ status: 404 });
        expect(error).not.toHaveProperty('statusText');
      },
    });

    const request = httpMock.expectOne(`${apiBaseUrl}/users/999`);

    request.flush(
      { message: 'User not found' },
      {
        status: 404,
        statusText: 'Not Found',
      },
    );
  });

  it('should propagate network errors', () => {
    service.get<unknown>('users').subscribe({
      next: () => {
        throw new Error('Expected request to fail');
      },
      error: (error: unknown) => {
        expect(error).toBeInstanceOf(ApiError);
        expect(error).toMatchObject({
          status: 0,
        });
      },
    });

    const request = httpMock.expectOne(`${apiBaseUrl}/users`);

    request.error(new ProgressEvent('error'));
  });

  it('does not propagate sensitive details from unexpected validator errors', () => {
    const sensitiveError = new Error('password=private-value');
    let receivedError: unknown;

    service
      .get<unknown>('users', {
        validate: (_value): _value is unknown => {
          throw sensitiveError;
        },
      })
      .subscribe({
        error: (error: unknown) => {
          receivedError = error;
        },
      });

    httpMock.expectOne(`${apiBaseUrl}/users`).flush({});

    expect(receivedError).toBeInstanceOf(ApiError);
    expect(receivedError).not.toBe(sensitiveError);
    expect((receivedError as Error).message).not.toContain('private-value');
  });
});

describe('Api HTTP options', () => {
  it('should send pagination and filtering parameters', () => {
    service
      .get<unknown>('users', {
        params: {
          page: 2,
          limit: 20,
          active: true,
        },
      })
      .subscribe();

    const request = httpMock.expectOne((req) => req.url === `${apiBaseUrl}/users`);

    expect(request.request.method).toBe('GET');
    expect(request.request.params.get('page')).toBe('2');
    expect(request.request.params.get('limit')).toBe('20');
    expect(request.request.params.get('active')).toBe('true');

    request.flush([]);
  });

  it('should send custom headers with GET', () => {
    service
      .get<unknown>('users', {
        headers: {
          'X-Request-ID': 'test-123',
        },
      })
      .subscribe();

    const request = httpMock.expectOne(`${apiBaseUrl}/users`);

    expect(request.request.headers.get('X-Request-ID')).toBe('test-123');

    request.flush([]);
  });
});

describe('Api HTTP headers on writes', () => {
  it('should send custom headers with POST', () => {
    const body = { name: 'Test' };

    service
      .post<unknown>('users', body, {
        headers: {
          'X-Request-ID': 'post-123',
        },
      })
      .subscribe();

    const request = httpMock.expectOne(`${apiBaseUrl}/users`);

    expect(request.request.method).toBe('POST');
    expect(request.request.headers.get('X-Request-ID')).toBe('post-123');
    expect(request.request.body).toEqual(body);

    request.flush({});
  });

  it('should send custom headers with PUT', () => {
    const body = { name: 'Updated' };

    service
      .put<unknown>('users/1', body, {
        headers: {
          'X-Request-ID': 'put-123',
        },
      })
      .subscribe();

    const request = httpMock.expectOne(`${apiBaseUrl}/users/1`);

    expect(request.request.method).toBe('PUT');
    expect(request.request.headers.get('X-Request-ID')).toBe('put-123');

    request.flush({});
  });

  it('should send custom headers with PATCH', () => {
    const body = { name: 'Updated' };

    service
      .patch<unknown>('users/1', body, {
        headers: {
          'X-Request-ID': 'patch-123',
        },
      })
      .subscribe();

    const request = httpMock.expectOne(`${apiBaseUrl}/users/1`);

    expect(request.request.method).toBe('PATCH');
    expect(request.request.headers.get('X-Request-ID')).toBe('patch-123');

    request.flush({});
  });

  it('should send custom headers with DELETE', () => {
    service
      .delete<unknown>('users/1', {
        headers: {
          'X-Request-ID': 'delete-123',
        },
      })
      .subscribe();

    const request = httpMock.expectOne(`${apiBaseUrl}/users/1`);

    expect(request.request.method).toBe('DELETE');
    expect(request.request.headers.get('X-Request-ID')).toBe('delete-123');

    request.flush(null);
  });
});

describe('Api HTTP timeout', () => {
  it('should apply the default timeout of 30 seconds', () => {
    service.get<unknown>('users').subscribe();

    const request = httpMock.expectOne(`${apiBaseUrl}/users`);

    expect(request.request.timeout).toBe(30_000);

    request.flush([]);
  });

  it('should allow a custom timeout', () => {
    service
      .get<unknown>('users', {
        timeout: 5_000,
      })
      .subscribe();

    const request = httpMock.expectOne(`${apiBaseUrl}/users`);

    expect(request.request.timeout).toBe(5_000);

    request.flush([]);
  });

  it('should preserve the default timeout when using headers and params', () => {
    service
      .get<unknown>('users', {
        headers: {
          'X-Request-ID': 'test-123',
        },
        params: {
          page: 1,
        },
      })
      .subscribe();

    const request = httpMock.expectOne((req) => req.url === `${apiBaseUrl}/users`);

    expect(request.request.timeout).toBe(30_000);
    expect(request.request.headers.get('X-Request-ID')).toBe('test-123');
    expect(request.request.params.get('page')).toBe('1');

    request.flush([]);
  });
});

describe('Api HTTP retry', () => {
  it('should retry GET requests on HTTP 503', async () => {
    vi.useFakeTimers();

    try {
      const response = { id: 1 };

      const results: (typeof response)[] = [];

      service.get<typeof response>('users/1', { retry: true }).subscribe({
        next: (data) => results.push(data),
      });

      const firstRequest = httpMock.expectOne(`${apiBaseUrl}/users/1`);

      firstRequest.flush(null, {
        status: 503,
        statusText: 'Service Unavailable',
      });

      await vi.advanceTimersByTimeAsync(500);

      const secondRequest = httpMock.expectOne(`${apiBaseUrl}/users/1`);

      secondRequest.flush(response);

      expect(results).toEqual([response]);
    } finally {
      vi.useRealTimers();
    }
  });

  it('should retry GET requests on network errors', async () => {
    vi.useFakeTimers();

    try {
      const response = { id: 1 };
      const results: (typeof response)[] = [];

      service.get<typeof response>('users/1', { retry: true }).subscribe({
        next: (data) => results.push(data),
      });

      const url = `${apiBaseUrl}/users/1`;

      // Simuler une erreur réseau
      const firstRequest = httpMock.expectOne(url);
      firstRequest.error(new ProgressEvent('error'));

      // Attendre le premier retry
      await vi.advanceTimersByTimeAsync(500);

      const secondRequest = httpMock.expectOne(url);
      secondRequest.flush(response);

      expect(results).toEqual([response]);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('Api HTTP retry limits', () => {
  it('should not retry GET requests on HTTP 404', () => {
    let receivedStatus: number | undefined;

    service.get<unknown>('users/999', { retry: true }).subscribe({
      error: (error: HttpErrorResponse) => {
        receivedStatus = error.status;
      },
    });

    const request = httpMock.expectOne(`${apiBaseUrl}/users/999`);

    request.flush(null, {
      status: 404,
      statusText: 'Not Found',
    });

    expect(receivedStatus).toBe(404);

    // Aucune nouvelle requête ne doit être créée.
    httpMock.expectNone(`${apiBaseUrl}/users/999`);
  });

  it('should stop after two retries on HTTP 503', async () => {
    vi.useFakeTimers();

    try {
      let receivedStatus: number | undefined;

      service.get<unknown>('users', { retry: true }).subscribe({
        error: (error: HttpErrorResponse) => {
          receivedStatus = error.status;
        },
      });

      const url = `${apiBaseUrl}/users`;

      // Première tentative
      const firstRequest = httpMock.expectOne(url);

      firstRequest.flush(null, {
        status: 503,
        statusText: 'Service Unavailable',
      });

      // Premier retry après 500 ms
      await vi.advanceTimersByTimeAsync(500);

      const secondRequest = httpMock.expectOne(url);

      secondRequest.flush(null, {
        status: 503,
        statusText: 'Service Unavailable',
      });

      // Deuxième retry après 1 000 ms
      await vi.advanceTimersByTimeAsync(1_000);

      const thirdRequest = httpMock.expectOne(url);

      thirdRequest.flush(null, {
        status: 503,
        statusText: 'Service Unavailable',
      });

      expect(receivedStatus).toBe(503);

      // Aucune quatrième tentative
      httpMock.expectNone(url);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('Api without retry', () => {
  it('should not retry GET requests by default', () => {
    let receivedStatus: number | undefined;

    service.get<unknown>('users').subscribe({
      error: (error: HttpErrorResponse) => {
        receivedStatus = error.status;
      },
    });

    const url = `${apiBaseUrl}/users`;

    const request = httpMock.expectOne(url);

    request.flush(null, {
      status: 503,
      statusText: 'Service Unavailable',
    });

    expect(receivedStatus).toBe(503);

    // Aucune nouvelle requête ne doit être créée.
    httpMock.expectNone(url);
  });
});
