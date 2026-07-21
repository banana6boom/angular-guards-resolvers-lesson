import { Routes } from '@angular/router';
import { canActivateChild } from './core/can-activate-child.guard';
import { canActivateAuth, canActivateLog } from './core/can-activate.guard';
import { canDeactivate } from './core/can-deactivate.guard';
import { canMatchRole } from './core/can-match.guard';
import { statsResolve } from './core/stats.resolve';
import { userDetailResolve } from './core/user-detail.resolve';
import { userResolve } from './core/user.resolve';

export const appRoutes: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  {
    path: 'home',
    loadComponent: () => import('./pages/home/home').then((m) => m.HomeComponent),
    title: 'Главная',
  },
  {
    path: 'can-activate',
    loadComponent: () =>
      import('./pages/can-activate/can-activate').then((m) => m.CanActivateComponent),
    title: 'Секретный раздел',
    canActivate: [canActivateAuth, canActivateLog],
    canActivateChild: [canActivateChild],
    children: [
      {
        path: 'can-activate-child',
        loadComponent: () =>
          import('./pages/can-activate/can-activate-child').then(
            (m) => m.CanActivateChildComponent,
          ),
      },
    ],
  },
  {
    path: 'can-deactivate',
    loadComponent: () =>
      import('./pages/can-deactivate/can-deactivate').then((m) => m.CanDeactivateComponent),
    title: 'Форма',
    canDeactivate: [canDeactivate],
  },
  {
    path: 'resolve',
    loadComponent: () => import('./pages/resolve/resolve').then((m) => m.ResolveComponent),
    title: 'Пользователи',
    resolve: { users: userResolve, stats: statsResolve },
  },
  // три маршрута с одним path: canMatch выбирает первый подходящий, дефолт — последним
  {
    path: 'dashboard',
    canMatch: [canMatchRole('Admin')],
    loadComponent: () =>
      import('./pages/dashboard/admin-dashboard').then((m) => m.AdminDashboardComponent),
    title: 'Dashboard (админ)',
  },
  {
    path: 'dashboard',
    canMatch: [canMatchRole('Manager')],
    loadComponent: () =>
      import('./pages/dashboard/manager-dashboard').then((m) => m.ManagerDashboardComponent),
    title: 'Dashboard (менеджер)',
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./pages/dashboard/user-dashboard').then((m) => m.UserDashboardComponent),
    title: 'Dashboard',
  },
  {
    path: 'users/:id',
    loadComponent: () => import('./pages/users/user-detail').then((m) => m.UserComponent),
    title: 'Пользователь',
    resolve: { user: userDetailResolve },
    runGuardsAndResolvers: 'paramsOrQueryParamsChange',
  },
  {
    path: 'not-allowed',
    loadComponent: () => import('./pages/not-allowed/not-allowed').then((m) => m.NotAllowedComponent),
    title: 'Доступ запрещён',
  },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFoundComponent),
    title: '404',
  },
];
