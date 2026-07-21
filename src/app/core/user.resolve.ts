import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { catchError, of, tap } from 'rxjs';
import { demoLog } from './demo-log';
import { User, UserService } from './user.service';

export const userResolve: ResolveFn<User[]> = (route, state) => {
  // router — в переменную ДО pipe: внутри catchError injection context уже потерян
  const router = inject(Router);

  demoLog('resolve', 'userResolve', 'загрузка списка пользователей…');
  return inject(UserService)
    .getUsers()
    .pipe(
      tap((users) => demoLog('resolve', 'userResolve', 'загружено:', users.length)),
      catchError((error: unknown) => {
        demoLog('resolve', 'userResolve', 'ошибка → RedirectCommand на /not-found', error);
        return of(new RedirectCommand(router.parseUrl('/not-found')));
      }),
    );
};
