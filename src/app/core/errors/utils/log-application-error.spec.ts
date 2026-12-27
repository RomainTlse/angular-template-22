import { vi } from 'vitest';

import { logApplicationError } from './log-application-error';

describe('logApplicationError', () => {
  const error = new Error('token=private-value');

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('logs the full error in development', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    logApplicationError('Failure.', error, true);

    expect(consoleError).toHaveBeenCalledWith('Failure.', error);
  });

  it('logs only the generic message in production', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    logApplicationError('Failure.', error, false);

    expect(consoleError.mock.calls).toEqual([['Failure.']]);
  });
});
