import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { demoLog } from './demo-log';
import { Stats, UserService } from './user.service';

export const statsResolve: ResolveFn<Stats> = (): Observable<Stats> => {
  demoLog('resolve', 'statsResolve', 'загрузка статистики…');
  return inject(UserService)
    .getStats()
    .pipe(tap((stats) => demoLog('resolve', 'statsResolve', 'загружено:', stats)));
};
