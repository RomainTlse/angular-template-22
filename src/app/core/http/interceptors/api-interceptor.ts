import { HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

import { ApiError, type ApiErrorKind } from '@core/http/models/api-error';

interface ErrorDescription {
  kind: ApiErrorKind;
  message: string;
}

const STATUS_ERRORS: Partial<Record<number, ErrorDescription>> = {
  400: { kind: 'bad-request', message: 'La demande est invalide.' },
  401: { kind: 'unauthorized', message: 'Veuillez vous authentifier.' },
  403: { kind: 'forbidden', message: 'Vous ne disposez pas des droits nécessaires.' },
  404: { kind: 'not-found', message: 'La ressource demandée est introuvable.' },
  409: {
    kind: 'conflict',
    message: 'Cette opération est en conflit avec les données actuelles. Actualisez la page puis réessayez.',
  },
  422: { kind: 'validation', message: 'Certaines informations ne sont pas valides. Vérifiez votre saisie.' },
};

const describeNetworkError = (error: HttpErrorResponse): ErrorDescription => {
  const cause = error.error as { name?: string; type?: string } | null;
  if (cause?.name === 'TimeoutError' || cause?.type === 'timeout') {
    return { kind: 'timeout', message: 'La requête a expiré. Veuillez réessayer.' };
  }
  return { kind: 'network', message: 'Connexion impossible. Vérifiez votre connexion réseau.' };
};

const describeError = (error: HttpErrorResponse): ErrorDescription => {
  if (error.status === 0) {
    return describeNetworkError(error);
  }
  if (error.status >= 200 && error.status < 300) {
    return { kind: 'invalid-response', message: 'La réponse du serveur est invalide.' };
  }
  return (
    STATUS_ERRORS[error.status] ?? {
      kind: error.status >= 500 ? 'server' : 'unknown',
      message: 'Une erreur est survenue. Veuillez réessayer.',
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
        return throwError(() => new ApiError('unknown', 0, 'Une erreur inattendue est survenue.', correlationId));
      }

      const { kind, message } = describeError(error);
      return throwError(() => new ApiError(kind, error.status, message, correlationId));
    }),
  );
};
