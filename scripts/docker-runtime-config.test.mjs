import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';

const entrypoint = resolve('docker/entrypoint.sh');
let webRoot;

beforeEach(async () => {
  webRoot = await mkdtemp(join(tmpdir(), 'angular-runtime-config-'));
});

afterEach(async () => {
  await rm(webRoot, { recursive: true, force: true });
});

function runEntrypoint(overrides = {}) {
  return spawnSync('sh', [entrypoint, 'true'], {
    encoding: 'utf8',
    env: {
      ...process.env,
      APP_ENVIRONMENT: 'prod',
      API_BASE_URL: 'https://api.example.test/api',
      WEB_ROOT: webRoot,
      ...overrides,
    },
  });
}

async function readRuntimeConfig() {
  return JSON.parse(await readFile(join(webRoot, 'config', 'app-config.json'), 'utf8'));
}

describe('Docker runtime configuration', () => {
  it('writes validated public settings and omits optional empty values', async () => {
    const result = runEntrypoint({
      NEST_API_BASE_URL: 'https://nest.example.test/api',
      PRIMEUI_LICENSE: 'public_license-123.abc',
    });

    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(await readRuntimeConfig(), {
      environment: 'prod',
      apiBaseUrl: 'https://api.example.test/api',
      nestApiBaseUrl: 'https://nest.example.test/api',
      primeUiLicense: 'public_license-123.abc',
    });
  });

  it('overwrites the config on container startup without rebuilding assets', async () => {
    const production = runEntrypoint();
    assert.equal(production.status, 0, production.stderr);

    const preproduction = runEntrypoint({
      APP_ENVIRONMENT: 'preprod',
      API_BASE_URL: 'https://preprod.example.test/api',
    });

    assert.equal(preproduction.status, 0, preproduction.stderr);
    assert.deepEqual(await readRuntimeConfig(), {
      environment: 'preprod',
      apiBaseUrl: 'https://preprod.example.test/api',
    });
  });

  it('rejects invalid environments and local production API URLs without writing a config', async () => {
    for (const overrides of [
      { APP_ENVIRONMENT: 'dev' },
      { API_BASE_URL: 'ftp://api.example.test/api' },
      { API_BASE_URL: 'https://localhost:3000/api' },
      { NEST_API_BASE_URL: 'http://127.0.0.1:3001/api' },
    ]) {
      const result = runEntrypoint(overrides);

      assert.notEqual(result.status, 0);
      await assert.rejects(readFile(join(webRoot, 'config', 'app-config.json')));
    }
  });

  it('rejects JSON injection characters and malformed license values', async () => {
    for (const overrides of [
      { API_BASE_URL: 'https://api.example.test/"onload' },
      { PRIMEUI_LICENSE: 'license\";alert(1)' },
    ]) {
      const result = runEntrypoint(overrides);

      assert.notEqual(result.status, 0);
      assert.equal(result.stderr.includes('alert(1)'), false);
      await assert.rejects(readFile(join(webRoot, 'config', 'app-config.json')));
    }
  });
});
