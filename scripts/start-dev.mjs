import { spawn } from 'node:child_process';
import { readFile, unlink, writeFile } from 'node:fs/promises';
import { constants as osConstants } from 'node:os';
import { resolve } from 'node:path';

import { createLocalPrimeUiLicenseConfig } from './local-primeui-license.mjs';

const localConfigPath = resolve('public/config/app-config.local.json');
const localConfig = createLocalPrimeUiLicenseConfig(process.env['PRIMEUI_LICENSE']);
let createdLocalConfig = false;
let child;

const cleanup = async () => {
  if (!createdLocalConfig) {
    return;
  }

  try {
    const currentConfig = await readFile(localConfigPath, 'utf8');

    if (currentConfig === localConfig) {
      await unlink(localConfigPath);
    }
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
  }
};

try {
  if (localConfig !== undefined) {
    await writeFile(localConfigPath, localConfig, { flag: 'wx', mode: 0o600 });
    createdLocalConfig = true;
    console.log('PrimeUI development license enabled for this local server.');
  }

  child = spawn(process.execPath, [resolve('node_modules/@angular/cli/bin/ng.js'), 'serve', ...process.argv.slice(2)], {
    stdio: 'inherit',
  });

  const handleSignal = (signal) => {
    child.kill(signal);
  };

  const handleSigint = () => handleSignal('SIGINT');
  const handleSigterm = () => handleSignal('SIGTERM');
  process.once('SIGINT', handleSigint);
  process.once('SIGTERM', handleSigterm);

  const result = await new Promise((resolveResult) => {
    child.once('error', (error) => {
      console.error(`Unable to start the Angular development server: ${error.message}`);
      resolveResult({ code: 1, signal: undefined });
    });
    child.once('exit', (code, signal) => resolveResult({ code, signal }));
  });

  process.removeListener('SIGINT', handleSigint);
  process.removeListener('SIGTERM', handleSigterm);
  process.exitCode = result.code ?? (result.signal ? 128 + (osConstants.signals[result.signal] ?? 1) : 1);
} catch (error) {
  console.error(`Unable to prepare the local development server: ${error.message}`);
  process.exitCode = 1;
} finally {
  try {
    await cleanup();
  } catch (error) {
    console.error(`Unable to remove the temporary local PrimeUI configuration: ${error.message}`);
    process.exitCode = 1;
  }
}
