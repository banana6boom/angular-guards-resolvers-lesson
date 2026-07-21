import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { catchError, of, tap } from 'rxjs';
import { demoLog } from './demo-log';
import { User, UserService } from './user.service';

// На слайде 51 резолвер назван userResolve; здесь — userDetailResolve,
// чтобы не конфликтовать с резолвером списка пользователей
export const userDetailResolve: ResolveFn<User> = (route) => {
  const router = inject(Router);
  const id = route.paramMap.get('id') ?? '';

  demoLog('resolve', 'userDetailResolve', 'загрузка пользователя id =', id);
  return inject(UserService)
    .getUser(id)
    .pipe(
      tap((user) => demoLog('resolve', 'userDetailResolve', 'загружен:', user.name)),
      catchError((error: unknown) => {
        demoLog('resolve', 'userDetailResolve', 'ошибка → RedirectCommand на /not-found', error);
        return of(new RedirectCommand(router.parseUrl('/not-found')));
      }),
    );
};
