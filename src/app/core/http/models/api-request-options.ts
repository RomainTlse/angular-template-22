import type { HttpHeaders, HttpParams } from '@angular/common/http';

export interface ApiRequestOptions {
  headers?: HttpHeaders | Record<string, string | string[]>;
  params?: HttpParams | Record<string, string | number | boolean | readonly (string | number | boolean)[]>;
  timeout?: number;
  retry?: boolean;
}
