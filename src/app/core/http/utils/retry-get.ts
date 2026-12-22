import { HttpErrorResponse } from '@angular/common/http';
import { retry, timer } from 'rxjs';
import type { MonoTypeOperatorFunction } from 'rxjs';

import { ApiError } from '@core/http/models/api-error';

export function retryGet<T>(maxRetries = 2): MonoTypeOperatorFunction<T> {
  return retry({
    count: maxRetries,
    delay: (error: unknown, retryCount: number) => {
      if (
        !(error instanceof HttpErrorResponse || error instanceof ApiError) ||
        (error.status !== 0 && error.status !== 503)
      ) {
        throw error;
      }

      return timer(500 * 2 ** (retryCount - 1));
    },
  });
}
