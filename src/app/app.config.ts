import {
  type ApplicationConfig,
  ErrorHandler,
  inject,
  isDevMode,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, TitleStrategy, withInMemoryScrolling } from '@angular/router';
import { provideTransloco, translocoConfig } from '@jsverse/transloco';
import { provideTranslocoLocale } from '@jsverse/transloco-locale';
import { MessageService } from 'primeng/api';

import { routes } from './app.routes';
import { AppConfig } from '@core/config/services/app-config';
import { RUNTIME_APP_CONFIG } from '@core/config/tokens/runtime-app-config';
import { ApplicationErrorHandler } from '@core/errors/services/application-error-handler';
import { APP_LOCALE_CONFIG, APP_TRANSLATION_CONFIG } from '@core/i18n/i18n.config';
import { apiInterceptor } from '@core/http/interceptors/api-interceptor';
import { Language } from '@core/i18n/services/language';
import { TranslocoHttpLoader } from '@core/i18n/services/transloco-http-loader';
import { AppTitleStrategy } from '@core/routing/services/app-title-strategy';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    MessageService,
    ...provideTransloco({
      config: translocoConfig({
        ...APP_TRANSLATION_CONFIG,
        prodMode: !isDevMode(),
      }),
      loader: TranslocoHttpLoader,
    }),
    ...provideTranslocoLocale(APP_LOCALE_CONFIG),
    { provide: ErrorHandler, useClass: ApplicationErrorHandler },
    provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'enabled' })),
    { provide: TitleStrategy, useClass: AppTitleStrategy },
    provideHttpClient(withInterceptors([apiInterceptor])),
    provideAppInitializer(() => inject(Language).initialize()),
    provideAppInitializer(() => inject(AppConfig).load(inject(RUNTIME_APP_CONFIG))),
  ],
};
