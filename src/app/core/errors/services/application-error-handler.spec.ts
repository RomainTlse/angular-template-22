import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { ErrorHandlingService } from './error-handling';
import { ApplicationErrorHandler } from './application-error-handler';

describe('ApplicationErrorHandler', () => {
  const errorHandling = { handleUnexpectedError: vi.fn() };
  let handler: ApplicationErrorHandler;

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [ApplicationErrorHandler, { provide: ErrorHandlingService, useValue: errorHandling }],
    });
    handler = TestBed.inject(ApplicationErrorHandler);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('delegates the error and logs it in development', () => {
    const error = new Error('token=private-value');
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    handler.handleError(error);

    expect(errorHandling.handleUnexpectedError).toHaveBeenCalledWith(error);
    expect(consoleError).toHaveBeenCalledWith('[ApplicationErrorHandler] Unhandled application error.', error);
  });
});
