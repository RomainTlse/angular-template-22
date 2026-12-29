import { applicationConfig, definePreview } from '@storybook/angular-vite';
import '@fontsource-variable/nunito/index.css';
import '@fontsource-variable/quicksand/index.css';
import 'primeicons/primeicons.css';
import '../src/styles/tailwind.css';
import { providePrimeNG } from 'primeng/config';

import { RmPreset } from '../src/app/core/theme/rm-preset';

export default definePreview({
  decorators: [
    applicationConfig({
      providers: [
        providePrimeNG({
          theme: { preset: RmPreset, options: { darkModeSelector: '.app-dark' } },
        }),
      ],
    }),
    (story, context) => {
      document.documentElement.classList.toggle('app-dark', context.globals['theme'] === 'dark');

      return story();
    },
  ],
  globalTypes: {
    theme: {
      name: 'Thème',
      description: 'Choisir le thème de la charte rm-',
      toolbar: {
        icon: 'circlehollow',
        items: [
          { value: 'light', title: 'Clair' },
          { value: 'dark', title: 'Sombre' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'light' },
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
});
