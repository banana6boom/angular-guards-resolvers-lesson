import { provideHttpClient } from '@angular/common/http';
import { ApplicationConfig, inject, provideBrowserGlobalErrorListeners } from '@angular/core';
import {
  provideRouter,
  RedirectCommand,
  Router,
  withNavigationErrorHandler,
} from '@angular/router';

import { appRoutes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Централизованная альтернатива catchError в каждом резолвере
    provideRouter(
      appRoutes,
      withNavigationErrorHandler(() => new RedirectCommand(inject(Router).parseUrl('/not-found'))),
    ),
    provideHttpClient(),
  ],
};
