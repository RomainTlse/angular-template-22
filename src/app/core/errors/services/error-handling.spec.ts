import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { ApiError } from '@core/http/models/api-error';
import { NotificationService } from '@core/notifications/services/notification';
import { translocoTestingModule } from '../../../../testing/transloco-testing';
import { ErrorHandlingService } from './error-handling';

describe('ErrorHandlingService', () => {
  const notifications = {
    warning: vi.fn(),
    error: vi.fn(),
    critical: vi.fn(),
  };
  let service: ErrorHandlingService;

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      imports: [translocoTestingModule()],
      providers: [ErrorHandlingService, { provide: NotificationService, useValue: notifications }],
    });
    service = TestBed.inject(ErrorHandlingService);
  });

  it('uses a safe message instead of the error message for HTTP errors', () => {
    service.handleApiError(new ApiError('bad-request', 400, 'token=private-value'));

    expect(notifications.warning).toHaveBeenCalledWith('La demande est invalide.');
    expect(notifications.warning).not.toHaveBeenCalledWith(expect.stringContaining('private-value'));
  });

  it.each([
    ['validation', 'Certaines informations ne sont pas valides. Vérifiez votre saisie.'],
    ['conflict', 'Cette opération est en conflit avec les données actuelles. Actualisez la page puis réessayez.'],
  ] as const)('handles the expected %s business error', (kind, message) => {
    service.handleApiError(new ApiError(kind, kind === 'validation' ? 422 : 409, 'private response text'));

    expect(notifications.warning).toHaveBeenCalledWith(message);
    expect(notifications.error).not.toHaveBeenCalled();
  });

  it('uses a critical generic notification for unexpected errors', () => {
    service.handleUnexpectedError(new Error('sensitive details'));

    expect(notifications.critical).toHaveBeenCalledWith(
      'Une erreur inattendue est survenue. Rechargez la page si le problème persiste.',
    );
  });
});
