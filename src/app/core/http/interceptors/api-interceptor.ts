import { HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

import { ApiError, type ApiErrorKind } from '@core/http/models/api-error';

interface ErrorDescription {
  kind: ApiErrorKind;
}

const STATUS_ERRORS: Partial<Record<number, ErrorDescription>> = {
  400: { kind: 'bad-request' },
  401: { kind: 'unauthorized' },
  403: { kind: 'forbidden' },
  404: { kind: 'not-found' },
  409: { kind: 'conflict' },
  422: { kind: 'validation' },
};

const describeNetworkError = (error: HttpErrorResponse): ErrorDescription => {
  const cause = error.error as { name?: string; type?: string } | null;
  if (cause?.name === 'TimeoutError' || cause?.type === 'timeout') {
    return { kind: 'timeout' };
  }
  return { kind: 'network' };
};

const describeError = (error: HttpErrorResponse): ErrorDescription => {
  if (error.status === 0) {
    return describeNetworkError(error);
  }
  if (error.status >= 200 && error.status < 300) {
    return { kind: 'invalid-response' };
  }
  return (
    STATUS_ERRORS[error.status] ?? {
      kind: error.status >= 500 ? 'server' : 'unknown',
    }
  );
};

// `crypto` et `randomUUID` sont absents hors contexte sécurisé (HTTP), malgré les types du DOM.
const createCorrelationId = (): string | null => {
  const webCrypto = globalThis.crypto as Partial<Crypto> | undefined;
  return webCrypto?.randomUUID?.() ?? null;
};

export const apiInterceptor: HttpInterceptorFn = (request, next) => {
  const correlationId = request.headers.get('X-Correlation-ID') ?? createCorrelationId();
  const outgoing =
    correlationId && !request.headers.has('X-Correlation-ID')
      ? request.clone({ setHeaders: { 'X-Correlation-ID': correlationId } })
      : request;

  return next(outgoing).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse)) {
        return throwError(() => new ApiError('unknown', 0, 'errors.api.unknown', correlationId));
      }

      const { kind } = describeError(error);
      return throwError(() => new ApiError(kind, error.status, `errors.api.${kind}`, correlationId));
    }),
  );
};
