# Guards & Resolvers Demo

Демо-приложение к вебинару OTUS «Guards & Resolvers» (вторая часть маршрутизации).
Легенда для зала: «это приложение с прошлого занятия» — та же палитра, шапка и
пользователи, но очищенное от роутинг-фич прошлого урока.

- `main` — заготовка для живого кодинга: вся вёрстка, роутинг и сервисы готовы,
  **ни одного guard'а и resolve нет**. Лектор в эфире пишет только код темы урока.
- `live-1-done` … `live-6-done` — накопительные фолбэк-ветки «после LIVE N».

## Запуск

```bash
pnpm install
pnpm start        # http://localhost:4200
```

Node — из `.nvmrc` (v24), пакетный менеджер — pnpm.

Все маршруты — lazy (`loadComponent`). В коде guards/resolvers веток стоят цветные
логи `demoLog(...)` (`src/app/core/demo-log.ts`): бейдж с именем guard'а/резолвера
в консоли, свой цвет на каждый тип — работа механики видна на проекторе.

## Карта веток

| Ветка | Что добавляет | Режим |
|---|---|---|
| `main` | заготовка: вёрстка, роутинг, AuthService/UserService, ноль guards/resolve | старт LIVE 1 |
| `live-1-done` | `canActivateAuth` + `canActivateLog`, регистрация на `can-activate` | набор кода |
| `live-2-done` | `canActivateChild`, регистрация на родителе | набор кода |
| `live-3-done` | методы формы + `canDeactivate` (+ бонус-коммит `beforeunload`) | набор кода |
| `live-4-done` | фабрика `canMatchRole`, три маршрута `dashboard` по ролям, пункт в nav | **показ по ветке** |
| `live-5-done` | `userResolve` + `statsResolve`, переход на `route.data`, коммит с `catchError → RedirectCommand`, бонус `withNavigationErrorHandler` | набор кода, шаги-коммиты |
| `live-6-done` | `userDetailResolve`, `UserComponent` на `route.data`, `runGuardsAndResolvers`, input binding (`withComponentInputBinding`) | **показ по коммитам** |

## Runbook

### LIVE 1 — canActivate (слайд 25)

Старт: ветка `main`. Роутинг и AuthService уже есть.

1. 💬 Предсказание в чат: «Открываю `/can-activate` без логина. Что произойдёт?»
   (пока — откроется: guard'ов нет).
2. Создать `src/app/core/can-activate.guard.ts`:

   ```ts
   export const canActivateAuth: CanActivateFn = (route, state) => {
     const authService = inject(AuthService);
     const router = inject(Router);
     return authService.isAuthenticated().pipe(
       map((isAuthenticated) => isAuthenticated
         ? true
         : router.createUrlTree(['/not-allowed'])),
     );
   };
   ```

3. Зарегистрировать на маршруте: `canActivate: [canActivateAuth]`.
4. Показать: без логина `/can-activate` → `/not-allowed`; после «Войти» — доступ.
5. Второй guard в массив:

   ```ts
   export const canActivateLog: CanActivateFn = () => {
     console.log('canActivateLog');
     return true;
   };
   ```

   Порядок в массиве = порядок выполнения; все должны вернуть `true`.

**Фолбэк:** `git stash && git checkout live-1-done`

### LIVE 2 — canActivateChild (слайд 30)

Дочерний маршрут и переключатель роли **уже в заготовке** — показать их, не писать.

1. Показать переключатель роли User/Admin в шапке (`getRole()` в AuthService).
2. Показать готовый дочерний маршрут `can-activate-child` и вложенный outlet.
3. Создать `src/app/core/can-activate-child.guard.ts`:

   ```ts
   export const canActivateChild: CanActivateChildFn =
     (childRoute, state): boolean | UrlTree => {
       const authService = inject(AuthService);
       const router = inject(Router);

       if (authService.getRole() === 'Admin') {
         return true;
       }

       return router.createUrlTree(['/not-allowed']);
     };
   ```

4. Зарегистрировать на родителе: `canActivateChild: [canActivateChild]`.
5. Показать: роль User — родитель открывается, ребёнок → `/not-allowed`;
   роль Admin — всё доступно.

**Фолбэк:** `git stash && git checkout live-2-done`

### LIVE 3 — canDeactivate (слайд 35)

1. Дописать методы в `CanDeactivateComponent`:

   ```ts
   isAllowedToLeave(): boolean {
     return !this.form.dirty;
   }

   confirm(): Observable<boolean> {
     return of(window.confirm('Уйти без сохранения?'));
   }
   ```

2. Создать `src/app/core/can-deactivate.guard.ts` (слайд 33):

   ```ts
   export const canDeactivate: CanDeactivateFn<CanDeactivateComponent> =
     (component, currentRoute, currentState, nextState) => {
       if (!component.isAllowedToLeave()) {
         return component.confirm(); // ваши методы, не API Angular
       }

       return true;
     };
   ```

3. Зарегистрировать: `canDeactivate: [canDeactivate]`.
4. Изменить поле → клик по меню. 💬 Предсказание в чат перед «Отменой»:
   «останемся или уйдём?» — остаёмся, URL не меняется. «Ок» — уходим.
   Чистая форма уходит без вопросов.
5. Бонус при запасе времени (коммит `[bonus]` в ветке): `beforeunload` —
   guard не ловит закрытие вкладки/перезагрузку.

**Фолбэк:** `git stash && git checkout live-3-done`

### LIVE 4 — canMatch (слайд 41) — показ по ветке

```bash
git checkout live-4-done
git diff live-3-done..live-4-done   # дельта = весь сценарий
```

1. Показать фабрику `canMatchRole` в `can-match.guard.ts` (слайд 38):
   принимает роль, возвращает `CanMatchFn` со сравнением `getRole() === role`.
2. Показать **три маршрута с одинаковым path** `dashboard`: первый — с
   `canMatchRole('Admin')` (админ-версия), второй — с `canMatchRole('Manager')`
   (менеджерская), третий — без guard'а (дефолт для остальных).
   **Порядок важен**: дефолт обязан быть последним.
3. Admin → `/dashboard` = админ-версия; переключить на Manager — менеджерская;
   на User — дефолтная, **ошибок нет** (canMatch не блокирует, а «снимает» маршрут).
4. Вкладка Network: у роли User chunks админ- и менеджер-дашбордов даже не
   загружаются.
5. Переиспользование: одна фабрика — сколько угодно ролей и маршрутов.

### LIVE 5 — resolve (слайд 48)

Пред-шаг: показать текущее поведение — «Пользователи» открываются пустыми со
спиннером ~1,5 с (загрузка в `ngOnInit`, слайд 44).

1. Создать `src/app/core/user.resolve.ts` (слайд 45):

   ```ts
   export const userResolve: ResolveFn<User[]> = (
     route: ActivatedRouteSnapshot,
     state: RouterStateSnapshot,
   ): Observable<User[]> => {
     return inject(UserService).getUsers();
   };
   ```

2. Зарегистрировать (слайд 46): `resolve: { users: userResolve }`.
3. Перевести `ResolveComponent` на поток (слайд 47, способ 1 из трёх —
   `route.data` как Observable):

   ```ts
   users$ = this.route.data.pipe(
     map((data) => data['users'] as User[]),
   );
   ```

   Спиннер и `ngOnInit` удалить.
4. 💬 Предсказание в чат перед кликом: «когда появится страница?» —
   полоса навигации бежит ~1,5 с, страница появляется **сразу с данными**.
5. Второй resolve `statsResolve` → в Network два параллельных запроса.
   Забрать его через **snapshot** (способ 2): `route.snapshot.data['stats']` —
   разовое чтение; здесь безопасно: маршрут без параметров, компонент не
   переиспользуется. Бонус-акцент: `@if` не нужен — резолвер гарантирует
   данные до активации.
6. Отдельный шаг: сломать `usersUrl` в UserService → клик есть, перехода нет,
   в консоли `NavigationError` (молчаливая отмена). Добавить в резолвер:

   ```ts
   catchError(() => of(new RedirectCommand(router.parseUrl('/not-found'))))
   ```

   (`router` сохранить в переменную ДО pipe — injection context, слайд 20.)
   Теперь ошибка ведёт на 404. Вернуть URL!
7. Бонус (коммит `[bonus]`): `withNavigationErrorHandler` в `provideRouter` —
   централизованная альтернатива catchError в каждом резолвере.

**Фолбэк:** `git stash && git checkout live-5-done`

### LIVE 6 — runGuardsAndResolvers (слайд 52) — показ по коммитам

```bash
git checkout live-6-done
git log --oneline main..live-6-done   # шаги
git diff HEAD~1                       # последний шаг отдельно
```

1. Коммит 1: `userDetailResolve` (на слайде 51 назван `userResolve` — здесь имя
   другое, чтобы не конфликтовать с резолвером списка), `UserComponent` на
   `route.data`, строка «данные загружены в HH:MM:SS» + ссылки след./пред.
2. Показать: `users/1 → users/2` — время обновилось (params изменились).
3. 💬 Предсказание в чат: «меняю только `?tab=`. Перезапустится ли резолвер?» —
   таб обновился, **время старое**: по умолчанию резолвер не перезапускается.
4. Коммит 2 (или набрать вживую одну строку):
   `runGuardsAndResolvers: 'paramsOrQueryParamsChange'` — теперь обновляется и время.
5. Коммит 3: **input binding** (способ 3): `withComponentInputBinding()` в
   `provideRouter` + `readonly user = input.required<User>()` — роутер сам
   кладёт resolve-данные в input по имени ключа. При `runGuardsAndResolvers`
   input тоже обновляется — ничего дополнительно делать не нужно.
6. Ошибка резолвера без порчи кода: ссылка «💥 Несуществующий пользователь»
   на странице «Пользователи» (`/users/99`) — `getUser` бросает ошибку,
   `catchError` → `RedirectCommand` → 404. То же самое даёт пейджер за границами
   списка (`users/0`, `users/4`).

## Фолбэк и сброс

- Мгновенный фолбэк: `git stash && git checkout live-N-done` — dev-сервер
  перезапускать не нужно.
- Сброс после репетиции: `git checkout main && git stash drop` (если что-то
  прятали), `git status` — рабочее дерево должно быть чистым.
