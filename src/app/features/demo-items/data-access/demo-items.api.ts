import { inject, Service } from '@angular/core';
import type { Observable } from 'rxjs';

import { Api } from '@core/http/services/api';
import type { ApiPage } from '@core/http/models/api-response';
import type { DemoItem } from '../models/demo-item';

@Service()
export class DemoItemsApi {
  private readonly api = inject(Api);

  getPage(): Observable<ApiPage<DemoItem>> {
    return this.api.get<ApiPage<DemoItem>>('mock-demo/items', { validate: isDemoItemsPage });
  }
}

function isDemoItemsPage(value: unknown): value is ApiPage<DemoItem> {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const page = value as Record<string, unknown>;
  return (
    Array.isArray(page['items']) &&
    page['items'].every(isDemoItem) &&
    isPositiveInteger(page['page']) &&
    isPositiveInteger(page['pageSize']) &&
    isNonNegativeInteger(page['total'])
  );
}

function isDemoItem(value: unknown): value is DemoItem {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const item = value as Record<string, unknown>;
  return isPositiveInteger(item['id']) && typeof item['name'] === 'string' && item['name'].trim().length > 0;
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}
