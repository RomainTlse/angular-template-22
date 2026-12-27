import { defineConfig, devices } from '@playwright/test';

const isGitHubActions = process.env['GITHUB_ACTIONS'] === 'true';
// Port réservé aux tests : le serveur de développement (4200) peut rester ouvert
const baseURL = 'http://localhost:4300';

export default defineConfig({
  // Répertoire contenant les tests E2E
  testDir: './tests',

  // Exécution parallèle des tests
  fullyParallel: true,

  // Empêche l'utilisation accidentelle de test.only en CI
  forbidOnly: !!process.env['CI'],

  // Deux nouvelles tentatives en CI uniquement
  retries: process.env['CI'] ? 2 : 0,

  // Un seul worker en CI pour améliorer la stabilité
  workers: process.env['CI'] ? 1 : undefined,

  // Durée maximale de l'ensemble des tests en CI : 20 minutes
  globalTimeout: process.env['CI'] ? 20 * 60 * 1000 : 0,

  // Rapports adaptés à l'environnement
  reporter: process.env['CI'] ? [['list'], ['html', { open: 'never' }]] : 'html',

  // Configuration commune aux navigateurs
  use: {
    baseURL,

    // Trace lors de la première nouvelle tentative
    trace: 'on-first-retry',

    // Capture d'écran uniquement en cas d'échec
    screenshot: 'only-on-failure',
  },

  // Navigateurs utilisés pour les tests E2E
  projects: isGitHubActions
    ? [
        {
          name: 'chromium',
          use: { ...devices['Desktop Chrome'] },
        },
        {
          name: 'firefox',
          use: { ...devices['Desktop Firefox'] },
        },
      ]
    : [
        {
          name: 'chromium',
          use: {
            ...devices['Desktop Chrome'],
            // Utilise Google Chrome installé sur le système en local
            channel: 'chrome',
          },
        },
      ],

  // Démarrage automatique du serveur Angular
  webServer: {
    // Sans `npm start`, qui échouerait si un autre serveur a déjà créé la configuration locale PrimeUI
    command: 'npx ng serve --port 4300',
    url: baseURL,
    reuseExistingServer: !process.env['CI'],
    timeout: 120_000,
  },
});
