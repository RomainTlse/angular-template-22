import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createLocalPrimeUiLicenseConfig } from './local-primeui-license.mjs';

test('does not create a local override when no license is provided', () => {
  assert.equal(createLocalPrimeUiLicenseConfig(undefined), undefined);
});

test('creates an override containing only the PrimeUI license', () => {
  assert.deepEqual(JSON.parse(createLocalPrimeUiLicenseConfig('local-license')), {
    primeUiLicense: 'local-license',
  });
});

test('rejects empty or oversized license values', () => {
  for (const license of ['', ' ', 'x'.repeat(4_097)]) {
    assert.throws(() => createLocalPrimeUiLicenseConfig(license), /PRIMEUI_LICENSE/);
  }
});
