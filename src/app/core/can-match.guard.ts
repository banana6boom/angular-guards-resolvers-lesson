import { inject } from '@angular/core';
import { CanMatchFn, Route } from '@angular/router';
import { AuthService, Role } from './auth.service';
import { demoLog } from './demo-log';

// фабрика guard'ов: одна функция — сколько угодно ролей и маршрутов
export const canMatchRole = (role: Role): CanMatchFn => {
  return (route: Route): boolean => {
    const matches = inject(AuthService).getRole() === role;

    demoLog('canMatch', `canMatchRole(${role})`, `path «${route.path}» подходит?`, matches);

    return matches;
  };
};
