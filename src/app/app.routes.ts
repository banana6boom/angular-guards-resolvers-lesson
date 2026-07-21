import { Routes } from '@angular/router';
import { CanActivateChildComponent } from './pages/can-activate/can-activate-child';
import { CanActivateComponent } from './pages/can-activate/can-activate';
import { CanDeactivateComponent } from './pages/can-deactivate/can-deactivate';
import { HomeComponent } from './pages/home/home';
import { NotAllowedComponent } from './pages/not-allowed/not-allowed';
import { NotFoundComponent } from './pages/not-found/not-found';
import { ResolveComponent } from './pages/resolve/resolve';
import { UserComponent } from './pages/users/user-detail';

export const appRoutes: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  { path: 'home', component: HomeComponent, title: 'Главная' },
  {
    path: 'can-activate',
    component: CanActivateComponent,
    title: 'Секретный раздел',
    children: [
      { path: 'can-activate-child', component: CanActivateChildComponent },
    ],
  },
  { path: 'can-deactivate', component: CanDeactivateComponent, title: 'Форма' },
  { path: 'resolve', component: ResolveComponent, title: 'Пользователи' },
  { path: 'users/:id', component: UserComponent, title: 'Пользователь' },
  { path: 'not-allowed', component: NotAllowedComponent, title: 'Доступ запрещён' },
  { path: '**', component: NotFoundComponent, title: '404' },
];
