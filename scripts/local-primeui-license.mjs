export const createLocalPrimeUiLicenseConfig = (license) => {
  if (license === undefined) {
    return undefined;
  }

  if (typeof license !== 'string' || !license.trim() || license.length > 4_096) {
    throw new Error('PRIMEUI_LICENSE must be a non-empty string of at most 4096 characters');
  }

  return `${JSON.stringify({ primeUiLicense: license }, null, 2)}\n`;
};
