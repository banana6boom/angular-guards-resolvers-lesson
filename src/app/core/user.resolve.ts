import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, ResolveFn, RouterStateSnapshot } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { demoLog } from './demo-log';
import { User, UserService } from './user.service';

export const userResolve: ResolveFn<User[]> = (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot,
): Observable<User[]> => {
  demoLog('resolve', 'userResolve', 'загрузка списка пользователей…');
  return inject(UserService)
    .getUsers()
    .pipe(tap((users) => demoLog('resolve', 'userResolve', 'загружено:', users.length)));
};
