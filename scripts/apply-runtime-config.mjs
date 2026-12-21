import { copyFile, mkdir, readFile } from 'node:fs/promises';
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

  // Vérifier l'URL de l'API
  if (typeof config.apiBaseUrl !== 'string' || !config.apiBaseUrl.trim()) {
    throw new Error('apiBaseUrl must be a non-empty string');
  }

  const apiUrl = new URL(config.apiBaseUrl);

  if (apiUrl.protocol !== 'https:' && apiUrl.protocol !== 'http:') {
    throw new Error('apiBaseUrl must use HTTP or HTTPS');
  }

  // Empêcher les URL locales en préproduction et production
  if (['localhost', '127.0.0.1', '::1'].includes(apiUrl.hostname)) {
    throw new Error('Local API URLs are not allowed in preprod or prod');
  }

  // Vérifier que le build Angular existe
  await readFile(resolve('dist/angular-template-v22/browser/index.html'));

  // Copier uniquement après validation
  await mkdir(destinationDirectory, { recursive: true });
  await copyFile(source, destination);

  console.log(`Runtime configuration applied: ${environment}`);
} catch (error) {
  console.error(`Failed to apply runtime configuration: ${error instanceof Error ? error.message : String(error)}`);

  process.exitCode = 1;
}
