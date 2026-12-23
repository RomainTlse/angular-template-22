import { HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

import { ApiError, type ApiErrorKind } from '@core/http/models/api-error';

export const apiInterceptor: HttpInterceptorFn = (request, next) => {
  const correlationId = request.headers.get('X-Correlation-ID') ?? globalThis.crypto?.randomUUID?.() ?? null;
  const outgoing =
    correlationId && !request.headers.has('X-Correlation-ID')
      ? request.clone({ setHeaders: { 'X-Correlation-ID': correlationId } })
      : request;

  return next(outgoing).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse)) {
        return throwError(() => new ApiError('unknown', 0, 'Une erreur inattendue est survenue.', correlationId));
      }

      let kind: ApiErrorKind;
      let message: string;
      if (error.status === 0) {
        const cause = error.error as { name?: string; type?: string } | null;
        const timedOut = cause?.name === 'TimeoutError' || cause?.type === 'timeout';
        kind = timedOut ? 'timeout' : 'network';
        message = timedOut
          ? 'La requête a expiré. Veuillez réessayer.'
          : 'Connexion impossible. Vérifiez votre connexion réseau.';
      } else if (error.status >= 200 && error.status < 300) {
        kind = 'invalid-response';
        message = 'La réponse du serveur est invalide.';
      } else {
        switch (error.status) {
          case 400:
            kind = 'bad-request';
            message = 'La demande est invalide.';
            break;
          case 401:
            kind = 'unauthorized';
            message = 'Veuillez vous authentifier.';
            break;
          case 403:
            kind = 'forbidden';
            message = 'Vous ne disposez pas des droits nécessaires.';
            break;
          case 404:
            kind = 'not-found';
            message = 'La ressource demandée est introuvable.';
            break;
          default:
            kind = error.status >= 500 ? 'server' : 'unknown';
            message = 'Une erreur est survenue. Veuillez réessayer.';
        }
      }
      return throwError(() => new ApiError(kind, error.status, message, correlationId));
    }),
  );
};
