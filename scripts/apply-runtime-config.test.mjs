import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { test } from 'node:test';

const script = resolve('scripts/apply-runtime-config.mjs');

test('validates runtime configuration before copying it', async () => {
  const directory = await mkdtemp(resolve('scripts/runtime-config-test-'));
  try {
    await mkdir(resolve(directory, 'config/environments'), { recursive: true });
    await mkdir(resolve(directory, 'dist/angular-template-v22/browser'), { recursive: true });
    await writeFile(resolve(directory, 'dist/angular-template-v22/browser/index.html'), '');
    const source = resolve(directory, 'config/environments/preprod.json');
    const destination = resolve(directory, 'dist/angular-template-v22/browser/config/app-config.json');
    const config = { environment: 'preprod', apiBaseUrl: 'https://api.example.com/api' };

    for (const nestApiBaseUrl of [undefined, 'http://nest.example.com/api', 'https://nest.example.com/api']) {
      const content = JSON.stringify({ ...config, nestApiBaseUrl });
      await writeFile(source, content);
      execFileSync(process.execPath, [script, 'preprod'], { cwd: directory });
      assert.deepEqual(JSON.parse(await readFile(destination, 'utf8')), JSON.parse(content));
    }

    const configWithLicense = JSON.stringify({ ...config, primeUiLicense: 'valid-license-key' });
    await writeFile(source, configWithLicense);
    execFileSync(process.execPath, [script, 'preprod'], { cwd: directory });
    assert.deepEqual(JSON.parse(await readFile(destination, 'utf8')), JSON.parse(configWithLicense));

    await writeFile(source, JSON.stringify(config));
    execFileSync(process.execPath, [script, 'preprod'], {
      cwd: directory,
      env: { ...process.env, PRIMEUI_LICENSE: 'license-from-deployment-environment' },
    });
    assert.equal(JSON.parse(await readFile(destination, 'utf8')).primeUiLicense, 'license-from-deployment-environment');

    const lastValid = await readFile(destination, 'utf8');
    for (const invalidUrl of [
      '',
      ' ',
      'invalid',
      '/api',
      'ftp://example.com',
      null,
      123,
      'http://localhost/api',
      'http://127.0.0.1/api',
      'http://[::1]/api',
    ]) {
      for (const key of ['apiBaseUrl', 'nestApiBaseUrl']) {
        await writeFile(source, JSON.stringify({ ...config, [key]: invalidUrl }));
        const result = spawnSync(process.execPath, [script, 'preprod'], { cwd: directory, encoding: 'utf8' });
        assert.notEqual(result.status, 0, `accepted ${key}: ${invalidUrl}`);
        assert.equal(await readFile(destination, 'utf8'), lastValid);
      }
    }

    await writeFile(source, JSON.stringify({ ...config, primeUiLicense: ' ' }));
    const invalidLicense = spawnSync(process.execPath, [script, 'preprod'], { cwd: directory, encoding: 'utf8' });
    assert.notEqual(invalidLicense.status, 0, 'accepted an empty primeUiLicense');
    assert.equal(await readFile(destination, 'utf8'), lastValid);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
