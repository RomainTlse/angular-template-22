import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const environment = process.argv[2];

const allowedEnvironments = ['preprod', 'prod'];

if (!allowedEnvironments.includes(environment)) {
  console.error('Usage: node scripts/apply-runtime-config.mjs <preprod|prod>');
  process.exit(1);
}

const source = resolve('config/environments', `${environment}.json`);
const destinationDirectory = resolve('dist/angular-template-v22/browser/config');
const destination = resolve(destinationDirectory, 'app-config.json');

try {
  // Lire et analyser la configuration
  const content = await readFile(source, 'utf8');
  const config = JSON.parse(content);

  // Vérifier la structure du JSON
  if (typeof config !== 'object' || config === null || Array.isArray(config)) {
    throw new Error('Configuration must be a JSON object');
  }

  // Vérifier l'environnement
  if (config.environment !== environment) {
    throw new Error(`Expected environment "${environment}", received "${String(config.environment)}"`);
  }

  if (process.env['PRIMEUI_LICENSE'] !== undefined) {
    config.primeUiLicense = process.env['PRIMEUI_LICENSE'];
  }

  // Vérifier les URL des API et empêcher les URL locales
  for (const key of ['apiBaseUrl', 'nestApiBaseUrl']) {
    if (key === 'nestApiBaseUrl' && !(key in config)) {
      continue;
    }

    if (typeof config[key] !== 'string' || !config[key].trim()) {
      throw new Error(`${key} must be a non-empty string`);
    }

    const apiUrl = new URL(config[key]);

    if (apiUrl.protocol !== 'https:' && apiUrl.protocol !== 'http:') {
      throw new Error(`${key} must use HTTP or HTTPS`);
    }

    if (['localhost', '127.0.0.1', '[::1]'].includes(apiUrl.hostname)) {
      throw new Error('Local API URLs are not allowed in preprod or prod');
    }
  }

  if (
    'primeUiLicense' in config &&
    (typeof config.primeUiLicense !== 'string' || !config.primeUiLicense.trim() || config.primeUiLicense.length > 4_096)
  ) {
    throw new Error('primeUiLicense must be a non-empty string of at most 4096 characters');
  }

  // Vérifier que le build Angular existe
  await readFile(resolve('dist/angular-template-v22/browser/index.html'));

  // Écrire uniquement après validation
  await mkdir(destinationDirectory, { recursive: true });
  await writeFile(destination, `${JSON.stringify(config, null, 2)}\n`);

  console.log(`Runtime configuration applied: ${environment}`);
} catch (error) {
  console.error(`Failed to apply runtime configuration: ${error instanceof Error ? error.message : String(error)}`);

  process.exitCode = 1;
}
