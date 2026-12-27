const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const mergeLocalPrimeUiLicense = (runtimeConfig: unknown, localConfig: unknown): unknown => {
  if (!isRecord(runtimeConfig) || !isRecord(localConfig)) {
    return runtimeConfig;
  }

  const license = localConfig['primeUiLicense'];

  if (typeof license !== 'string' || !license.trim() || license.length > 4_096) {
    return runtimeConfig;
  }

  return { ...runtimeConfig, primeUiLicense: license };
};
