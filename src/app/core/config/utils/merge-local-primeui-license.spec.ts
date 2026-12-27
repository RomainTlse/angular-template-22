import { mergeLocalPrimeUiLicense } from './merge-local-primeui-license';

describe('mergeLocalPrimeUiLicense', () => {
  it('overrides only the PrimeUI license in the runtime configuration', () => {
    const runtimeConfig = { environment: 'dev', apiBaseUrl: 'http://localhost:3000/api' };

    expect(mergeLocalPrimeUiLicense(runtimeConfig, { primeUiLicense: 'local-license' })).toEqual({
      ...runtimeConfig,
      primeUiLicense: 'local-license',
    });
  });

  it.each([
    undefined,
    null,
    [],
    {},
    { primeUiLicense: '' },
    { primeUiLicense: ' '.repeat(2) },
    { primeUiLicense: 'x'.repeat(4_097) },
  ])('ignores an invalid local override: %o', (localConfig) => {
    const runtimeConfig = { environment: 'dev' };

    expect(mergeLocalPrimeUiLicense(runtimeConfig, localConfig)).toBe(runtimeConfig);
  });
});
