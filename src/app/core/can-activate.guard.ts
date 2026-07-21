import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from './auth.service';
import { demoLog } from './demo-log';

export const canActivateAuth: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  demoLog('canActivate', 'canActivateAuth', 'запуск, url:', state.url);
  return authService.isAuthenticated().pipe(
    map((isAuthenticated) => {
      demoLog('canActivate', 'canActivateAuth', 'isAuthenticated =', isAuthenticated);
      return isAuthenticated ? true : router.createUrlTree(['/not-allowed']);
    }),
  );
};

// Все guard'ы массива должны вернуть true; порядок выполнения = порядок в массиве
export const canActivateLog: CanActivateFn = () => {
  demoLog('canActivate', 'canActivateLog', 'второй guard в массиве');
  return true;
};
