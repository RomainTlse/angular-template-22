export type ApiErrorKind =
  | 'bad-request'
  | 'validation'
  | 'conflict'
  | 'unauthorized'
  | 'forbidden'
  | 'not-found'
  | 'server'
  | 'network'
  | 'timeout'
  | 'invalid-response'
  | 'unknown';

export class ApiError extends Error {
  constructor(
    readonly kind: ApiErrorKind,
    readonly status: number | null,
    message: string,
    readonly correlationId: string | null = null,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}
