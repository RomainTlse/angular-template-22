import { inject, Injectable } from '@angular/core';

import { ApiError, type ApiErrorKind } from '@core/http/models/api-error';
import { NotificationService } from '@core/notifications/services/notification';
import { TranslocoService } from '@jsverse/transloco';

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
  private readonly transloco = inject(TranslocoService);

  handleApiError(error: ApiError): void {
    const message = this.transloco.translate(`errors.api.${error.kind}`);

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

    this.notifications.critical(this.transloco.translate('errors.unexpected'));
  }
}
