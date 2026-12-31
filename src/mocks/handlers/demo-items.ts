import { delay, http, HttpResponse } from 'msw';

import type { ApiPage } from '@core/http/models/api-response';
import type { DemoItem } from '../../app/features/demo-items/models/demo-item';
import { demoItems } from '../data/demo-items';

const errorStatuses = new Set([400, 401, 403, 404, 500]);

function endpoint(baseUrl: string): RegExp {
  const url = new URL(baseUrl);
  if (!['http:', 'https:'].includes(url.protocol) || url.search || url.hash || url.username || url.password) {
    throw new TypeError('Expected an HTTP(S) base URL without credentials, query or fragment');
  }
  const path = `${url.href.replace(/\/+$/, '')}/mock-demo/items`;
  return new RegExp(`^${path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);
}

async function scenario(request: Request): Promise<Response | undefined> {
  const params = new URL(request.url).searchParams;
  const delayMs = Number(params.get('delayMs'));
  if (Number.isFinite(delayMs) && delayMs > 0) {
    await delay(Math.min(delayMs, 5000));
  }
  if (params.get('network') === 'error') {
    return HttpResponse.error();
  }
  const status = Number(params.get('status'));
  if (errorStatuses.has(status)) {
    return HttpResponse.json({ error: `Demo error ${status}` }, { status });
  }
  return undefined;
}

function positiveInteger(value: string | null, fallback: number): number {
  if (!value || !/^[1-9]\d*$/.test(value)) return fallback;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : fallback;
}

export function createDemoHandlers(baseUrls: readonly string[]) {
  return baseUrls.flatMap((baseUrl) => {
    const path = endpoint(baseUrl);
    return [
      http.get(path, async ({ request }) => {
        const response = await scenario(request);
        if (response) return response;
        const params = new URL(request.url).searchParams;
        const page = positiveInteger(params.get('page'), 1);
        const pageSize = positiveInteger(params.get('pageSize'), 10);
        const items = params.get('empty') === 'true' ? [] : demoItems;
        return HttpResponse.json({
          items: items.slice((page - 1) * pageSize, page * pageSize),
          page,
          pageSize,
          total: items.length,
        } satisfies ApiPage<DemoItem>);
      }),
      http.post(path, async ({ request }) => {
        const response = await scenario(request);
        if (response) return response;
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return HttpResponse.json({ error: 'Invalid JSON' }, { status: 400 });
        }
        if (
          !body ||
          typeof body !== 'object' ||
          !('name' in body) ||
          typeof body.name !== 'string' ||
          !body.name.trim()
        ) {
          return HttpResponse.json({ error: 'A non-empty name is required' }, { status: 400 });
        }
        return HttpResponse.json({ id: 4, name: body.name.trim() }, { status: 201 });
      }),
    ];
  });
}
