import {
  type ApplicationConfig,
  ErrorHandler,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, TitleStrategy, withInMemoryScrolling } from '@angular/router';
import { MessageService } from 'primeng/api';

import { routes } from './app.routes';
import { AppConfig } from '@core/config/services/app-config';
import { RUNTIME_APP_CONFIG } from '@core/config/tokens/runtime-app-config';
import { ApplicationErrorHandler } from '@core/errors/services/application-error-handler';
import { apiInterceptor } from '@core/http/interceptors/api-interceptor';
import { AppTitleStrategy } from '@core/routing/services/app-title-strategy';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    MessageService,
    { provide: ErrorHandler, useClass: ApplicationErrorHandler },
    provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'enabled' })),
    { provide: TitleStrategy, useClass: AppTitleStrategy },
    provideHttpClient(withInterceptors([apiInterceptor])),
    provideAppInitializer(() => inject(AppConfig).load(inject(RUNTIME_APP_CONFIG))),
  ],
};
