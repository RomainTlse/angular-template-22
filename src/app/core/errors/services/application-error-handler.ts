import { inject, Injectable } from '@angular/core';
import type { ErrorHandler } from '@angular/core';

import { logApplicationError } from '../utils/log-application-error';
import { ErrorHandlingService } from './error-handling';

@Injectable()
export class ApplicationErrorHandler implements ErrorHandler {
  private readonly errorHandling = inject(ErrorHandlingService);

  handleError(error: unknown): void {
    this.errorHandling.handleUnexpectedError(error);
    logApplicationError('[ApplicationErrorHandler] Unhandled application error.', error);
  }
}
