import { provideHttpClient } from '@angular/common/http';
import { ApplicationConfig, inject, provideBrowserGlobalErrorListeners } from '@angular/core';
import {
  provideRouter,
  RedirectCommand,
  Router,
  withComponentInputBinding,
  withNavigationErrorHandler,
} from '@angular/router';

import { appRoutes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Централизованная альтернатива catchError в каждом резолвере
    provideRouter(
      appRoutes,
      // роутер кладёт params/queryParams/resolve-данные в одноимённые input'ы
      withComponentInputBinding(),
      withNavigationErrorHandler(() => new RedirectCommand(inject(Router).parseUrl('/not-found'))),
    ),
    provideHttpClient(),
  ],
};
