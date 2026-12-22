import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import type { Observable } from 'rxjs';

import { AppConfig } from '@core/config/services/app-config';
import { retryGet } from '@core/http/utils/retry-get';
import { type ApiRequestOptions } from '@core/http/models/api-request-options';

@Service()
export class Api {
  private readonly http = inject(HttpClient);
  private readonly appConfig = inject(AppConfig);

  private readonly defaultTimeout = 30_000;

  get<T>(endpoint: string, options?: ApiRequestOptions): Observable<T> {
    const { retry: shouldRetry = false, ...httpOptions } = options ?? {};

    const request$ = this.http.get<T>(this.buildUrl(endpoint), this.withDefaults(httpOptions));

    return shouldRetry ? request$.pipe(retryGet<T>()) : request$;
  }

  post<T>(endpoint: string, body: unknown, options?: ApiRequestOptions): Observable<T> {
    return this.http.post<T>(this.buildUrl(endpoint), body, this.withDefaults(options));
  }

  put<T>(endpoint: string, body: unknown, options?: ApiRequestOptions): Observable<T> {
    return this.http.put<T>(this.buildUrl(endpoint), body, this.withDefaults(options));
  }

  patch<T>(endpoint: string, body: unknown, options?: ApiRequestOptions): Observable<T> {
    return this.http.patch<T>(this.buildUrl(endpoint), body, this.withDefaults(options));
  }

  delete<T>(endpoint: string, options?: ApiRequestOptions): Observable<T> {
    return this.http.delete<T>(this.buildUrl(endpoint), this.withDefaults(options));
  }

  private withDefaults(options?: ApiRequestOptions): ApiRequestOptions {
    return {
      ...options,
      timeout: options?.timeout ?? this.defaultTimeout,
    };
  }

  private buildUrl(endpoint: string): string {
    const baseUrl = this.appConfig.settings.apiBaseUrl.replace(/\/+$/, '');
    const path = endpoint.replace(/^\/+/, '');

    return `${baseUrl}/${path}`;
  }
}
