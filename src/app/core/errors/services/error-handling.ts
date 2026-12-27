import { inject, Injectable } from '@angular/core';

import { ApiError, type ApiErrorKind } from '@core/http/models/api-error';
import { NotificationService } from '@core/notifications/services/notification';

const apiMessages: Record<ApiErrorKind, string> = {
  'bad-request': 'La demande est invalide.',
  validation: 'Certaines informations ne sont pas valides. Vérifiez votre saisie.',
  conflict: 'Cette opération est en conflit avec les données actuelles. Actualisez la page puis réessayez.',
  unauthorized: 'Veuillez vous authentifier.',
  forbidden: 'Vous ne disposez pas des droits nécessaires.',
  'not-found': 'La ressource demandée est introuvable.',
  server: 'Une erreur est survenue. Veuillez réessayer.',
  network: 'Connexion impossible. Vérifiez votre connexion réseau.',
  timeout: 'La requête a expiré. Veuillez réessayer.',
  'invalid-response': 'La réponse du serveur est invalide.',
  unknown: 'Une erreur est survenue. Veuillez réessayer.',
};

const warningApiErrors: readonly ApiErrorKind[] = [
  'bad-request',
  'validation',
  'conflict',
  'unauthorized',
  'forbidden',
  'not-found',
];

@Injectable({ providedIn: 'root' })
export class ErrorHandlingService {
  private readonly notifications = inject(NotificationService);

  handleApiError(error: ApiError): void {
    const message = apiMessages[error.kind];

    if (warningApiErrors.includes(error.kind)) {
      this.notifications.warning(message);
    } else {
      this.notifications.error(message);
    }
  }

  handleUnexpectedError(error: unknown): void {
    if (error instanceof ApiError) {
      this.handleApiError(error);
      return;
    }

    this.notifications.critical('Une erreur inattendue est survenue. Rechargez la page si le problème persiste.');
  }
}
