// @vitest-environment node
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

import { createDemoHandlers } from './demo-items';

const php = 'https://php.example.test/api/index.php';
const nest = 'https://nest.example.test/v1';
const server = setupServer(...createDemoHandlers([php, `${nest}/`]));

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('demo item handlers', () => {
  it.each([php, nest])('matches the configured base %s', async (base) => {
    const response = await fetch(`${base}/mock-demo/items?page=2&pageSize=1`);
    expect(await response.json()).toEqual({
      items: [{ id: 2, name: 'Bravo' }],
      page: 2,
      pageSize: 1,
      total: 3,
    });
  });

  it('returns empty collections and defaults invalid pagination', async () => {
    const response = await fetch(`${php}/mock-demo/items?empty=true&page=0&pageSize=bad`);
    expect(await response.json()).toEqual({ items: [], page: 1, pageSize: 10, total: 0 });
    const beyond = await fetch(`${php}/mock-demo/items?page=5&pageSize=1`);
    expect(await beyond.json()).toEqual({ items: [], page: 5, pageSize: 1, total: 3 });
  });

  it('creates an item without persisting it and rejects invalid bodies', async () => {
    const created = await fetch(`${nest}/mock-demo/items`, {
      method: 'POST',
      body: JSON.stringify({ name: ' New ' }),
    });
    expect(created.status).toBe(201);
    expect(await created.json()).toEqual({ id: 4, name: 'New' });
    for (const body of ['{', '{}', '{"name":" "}']) {
      const response = await fetch(`${nest}/mock-demo/items`, { method: 'POST', body });
      expect(response.status).toBe(400);
    }
    expect(await (await fetch(`${nest}/mock-demo/items`)).json()).toEqual(expect.objectContaining({ total: 3 }));
  });

  it.each([400, 401, 403, 404, 500])('simulates HTTP %i', async (status) => {
    for (const method of ['GET', 'POST']) {
      const response = await fetch(`${php}/mock-demo/items?status=${status}`, { method });
      expect(response.status).toBe(status);
      expect(await response.json()).toEqual({ error: `Demo error ${status}` });
    }
  });

  it('simulates network failure and delay', async () => {
    await expect(fetch(`${php}/mock-demo/items?network=error`)).rejects.toThrow();
    const start = performance.now();
    await fetch(`${php}/mock-demo/items?delayMs=60`);
    expect(performance.now() - start).toBeGreaterThanOrEqual(45);
  });

  it.each([
    'https://other.example.test/api/index.php/mock-demo/items',
    'https://php.example.test/other/mock-demo/items',
    'https://php.example.test/api/index.php/mock-demo/items/extra',
  ])('does not intercept %s', async (url) => {
    await expect(fetch(url)).rejects.toThrow();
  });

  it('rejects invalid base URLs', () => {
    expect(() => createDemoHandlers(['/api'])).toThrow();
    expect(() => createDemoHandlers(['https://example.test/api?x=1'])).toThrow();
  });
});
