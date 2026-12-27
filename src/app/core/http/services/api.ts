import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { catchError, map, type Observable, throwError } from 'rxjs';

import { AppConfig } from '@core/config/services/app-config';
import { ErrorHandlingService } from '@core/errors/services/error-handling';
import { retryGet } from '@core/http/utils/retry-get';
import { type ApiRequestOptions } from '@core/http/models/api-request-options';
import { ApiError } from '@core/http/models/api-error';

@Service()
export class Api {
  private readonly http = inject(HttpClient);
  private readonly appConfig = inject(AppConfig);
  private readonly errorHandling = inject(ErrorHandlingService);

  private readonly defaultTimeout = 30_000;

  get<T>(endpoint: string, options?: ApiRequestOptions<T>): Observable<T> {
    const { retry: shouldRetry = false } = options ?? {};

    const request$ = this.http.get<T>(this.buildUrl(endpoint, options?.backend), this.withDefaults(options));

    return this.validate(shouldRetry ? request$.pipe(retryGet<T>()) : request$, options);
  }

  post<T>(endpoint: string, body: unknown, options?: ApiRequestOptions<T>): Observable<T> {
    return this.validate(
      this.http.post<T>(this.buildUrl(endpoint, options?.backend), body, this.withDefaults(options)),
      options,
    );
  }

  put<T>(endpoint: string, body: unknown, options?: ApiRequestOptions<T>): Observable<T> {
    return this.validate(
      this.http.put<T>(this.buildUrl(endpoint, options?.backend), body, this.withDefaults(options)),
      options,
    );
  }

  patch<T>(endpoint: string, body: unknown, options?: ApiRequestOptions<T>): Observable<T> {
    return this.validate(
      this.http.patch<T>(this.buildUrl(endpoint, options?.backend), body, this.withDefaults(options)),
      options,
    );
  }

  delete<T>(endpoint: string, options?: ApiRequestOptions<T>): Observable<T> {
    return this.validate(
      this.http.delete<T>(this.buildUrl(endpoint, options?.backend), this.withDefaults(options)),
      options,
    );
  }

  private withDefaults<T>(options?: ApiRequestOptions<T>) {
    return {
      headers: options?.headers,
      params: options?.params,
      timeout: options?.timeout ?? this.defaultTimeout,
    };
  }

  private validate<T>(request: Observable<T>, options?: ApiRequestOptions<T>): Observable<T> {
    return request.pipe(
      map((value) => {
        if (options?.validate && !options.validate(value)) {
          throw new ApiError('invalid-response', null, 'La réponse du serveur est invalide.');
        }
        return value;
      }),
      catchError((error: unknown) => {
        const apiError =
          error instanceof ApiError
            ? error
            : new ApiError(
                'unknown',
                error instanceof HttpErrorResponse ? error.status : null,
                'Une erreur inattendue est survenue.',
              );
        this.errorHandling.handleApiError(apiError);
        return throwError(() => apiError);
      }),
    );
  }

  private buildUrl(endpoint: string, backend: 'php' | 'nest' = 'php'): string {
    const configuredUrl =
      backend === 'nest' ? this.appConfig.settings.nestApiBaseUrl : this.appConfig.settings.apiBaseUrl;
    if (!configuredUrl) {
      throw new Error('URL du backend NestJS non configurée');
    }
    const baseUrl = configuredUrl.replace(/\/+$/, '');
    const path = endpoint.replace(/^\/+/, '');

    return `${baseUrl}/${path}`;
  }
}
