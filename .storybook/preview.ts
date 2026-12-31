import { provideHttpClient } from '@angular/common/http';
import { inject, isDevMode, provideAppInitializer } from '@angular/core';
import { applicationConfig, definePreview } from '@storybook/angular-vite';
import { provideTransloco, translocoConfig } from '@jsverse/transloco';
import { provideTranslocoLocale } from '@jsverse/transloco-locale';
import '@fontsource-variable/nunito/index.css';
import '@fontsource-variable/quicksand/index.css';
import 'primeicons/primeicons.css';
import '../src/styles/tailwind.css';
import { providePrimeNG } from 'primeng/config';

import { Language } from '../src/app/core/i18n/services/language';
import { TranslocoHttpLoader } from '../src/app/core/i18n/services/transloco-http-loader';
import { APP_LOCALE_CONFIG, APP_TRANSLATION_CONFIG } from '../src/app/core/i18n/i18n.config';
import { RmPreset } from '../src/app/core/theme/rm-preset';

export default definePreview({
  decorators: [
    applicationConfig({
      providers: [
        provideHttpClient(),
        ...provideTransloco({
          config: translocoConfig({
            ...APP_TRANSLATION_CONFIG,
            prodMode: !isDevMode(),
          }),
          loader: TranslocoHttpLoader,
        }),
        ...provideTranslocoLocale(APP_LOCALE_CONFIG),
        provideAppInitializer(() => inject(Language).initialize()),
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
