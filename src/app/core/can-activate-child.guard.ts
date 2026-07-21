import { inject } from '@angular/core';
import { CanActivateChildFn, Router, UrlTree } from '@angular/router';
import { AuthService } from './auth.service';
import { demoLog } from './demo-log';

export const canActivateChild: CanActivateChildFn =
  (childRoute, state): boolean | UrlTree => {
    const authService = inject(AuthService);
    const router = inject(Router);

    demoLog('canActivateChild', 'canActivateChild', 'role =', authService.getRole());

    if (authService.getRole() === 'Admin') {
      return true;
    }

    return router.createUrlTree(['/not-allowed']);
  };
