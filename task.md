# План демо-приложения для вебинара «Guards & Resolvers»

## Context

Вебинар OTUS `otus-angular-guards-resolvers` (Slidev, 90 мин, 57 слайдов) — вторая часть
маршрутизации: четыре guard'а (canActivate, canActivateChild, canDeactivate, canMatch),
resolve и runGuardsAndResolvers. В презентации **6 LIVE-блоков** (слайды 25, 30, 35, 41,
48, 52), каждый — runbook в SPEAKER_NOTES. Фолбэк-ветки `live-1-done` … `live-6-done`
уже заложены в конспект; LIVE 4 и LIVE 6 по умолчанию идут **показом по готовой ветке**,
а не набором кода.

Нужно демо-приложение (в **отдельном репозитории**), которое является одновременно:

1. **заготовкой для живого кодинга** — `main` содержит всю вёрстку, роутинг и сервисы,
   но **ноль guards и ноль resolve**; лектор в эфире пишет ТОЛЬКО код темы урока;
2. **набором фолбэк-веток** `live-1-done` … `live-6-done` — накопительные снепшоты
   «после LIVE N», на которые можно мгновенно переключиться.

Жанр тот же, что у демо `otus-angular-routing` (см. бриф
`presentations-otus-angular-routing-glistening-stream.md`): ценность — в **дельте между
ветками**, она и есть сценарий live. Легенда для зала: «это приложение с прошлого
занятия» — визуально то же демо (та же палитра, шапка, те же пользователи), но собранное
заново и очищенное от роутинг-фич прошлого урока ради концентрации на guards/resolvers.

Этот документ — **самодостаточный бриф для агента в другом репозитории**: включает
структуру заготовки, точное содержимое каждой ветки, дословный код со слайдов и
требования к внешнему виду.

**Стек:** Angular 22 (standalone, signals, `input()`, `@if/@for`, `toSignal`), **pnpm**.
Zoneless / прочие дефолты — как генерирует актуальный Angular CLI
(`ng new --package-manager pnpm`). Без бэкенда: данные — статические JSON в `public/`,
читаются через HttpClient (нужен «ломаемый» URL для шага с NavigationError).
Максимально концентрированно: без state-менеджеров, UI-китов, тестов, абстракций
«на вырост». **Никаких `any`-кастов** — типизировать через generic / type guard.

---

## Решения (предложения — ключевые вынесены заказчику отдельно)

| Развилка | Решение |
|---|---|
| Внешний вид | **Indigo/slate** — та же система, что в демо routing и http-client (см. «Внешний вид»); детали обсуждаются с заказчиком по ходу |
| Доменная легенда | **Продолжение routing-демо**: шапка, USERS (Ада/Грейс/Маргарет), 404. Разделы — по темам урока |
| Пути маршрутов | **Дословно со слайдов**: `can-activate`, `can-activate/can-activate-child`, `can-deactivate`, `resolve`, `users/:id`; исключение — canMatch живёт на `dashboard` (трюк с двумя одинаковыми path из runbook LIVE 4) |
| Имена классов страниц | **С суффиксом `Component`** (`CanActivateComponent` и т.д.) — дословно как на слайдах регистрации; голый класс `CanActivate` конфликтовал бы с интерфейсом роутера. Файлы — современный style guide: `can-activate.ts` |
| Имена guards/resolvers | Дословно со слайдов: `canActivateAuth`, `canActivateChild`, `canDeactivate`, `canMatch`, `userResolve`. Файлы `*.guard.ts` / `*.resolve.ts` |
| Роль и переключатель | `getRole()` и переключатель роли — **уже в заготовке `main`** (нужны трём LIVE; LIVE 2 иначе не влезает в 5 мин). Требует правки SPEAKER_NOTES — см. «Синхронизация» |
| Диалог canDeactivate | **Нативный `window.confirm`**, обёрнутый в `Observable<boolean>` — минимум кода не по теме; runbook явно допускает |
| «До resolve» | Страница `resolve` в `main` грузит данные **сама из `ngOnInit` со спиннером** — живая иллюстрация проблемы со слайда 44, контраст «до/после» в LIVE 5 |
| Заготовка `main` | Вся вёрстка, роутинг, AuthService, UserService готовы; лектор пишет только guards/resolve-код |
| README | Полный runbook лектора: карта веток, шаги каждого LIVE, команды, фолбэки |

---

## Часть 1. Заготовка — ветка `main`

Состояние, с которого лектор начинает LIVE 1: приложение собирается и запускается,
роутинг настроен (это «прошлое занятие»), **ни одного guard'а и resolve нет** — ни в
конфиге, ни файлами. Все страницы открываются свободно.

### Структура

```
src/app/
  app.config.ts            # provideRouter(appRoutes), provideHttpClient,
                           #   withComponentInputBinding НЕ нужен (данные читаем потоком)
  app.routes.ts            # маршруты БЕЗ guards/resolve (список ниже)
  app.ts / app.html        # shell: шапка (название, nav, auth-контролы) + <router-outlet />
                           #   + <app-nav-progress /> (бонус, см. ниже)
  core/
    auth.service.ts        # см. «AuthService»
    user.service.ts        # см. «UserService»
  pages/
    home/home.ts               # «Главная»: приветствие + карта разделов демо
    can-activate/can-activate.ts        # «Секретный раздел»: карточка с «секретным» контентом
                                        #   + ссылка на дочерний раздел (routerLink="can-activate-child")
    can-activate/can-activate-child.ts  # «Админ-зона» (ребёнок): рендерится во вложенный
                                        #   <router-outlet /> родителя
    can-deactivate/can-deactivate.ts    # «Форма»: два поля (имя, почта), template-driven
                                        #   или ReactiveForms — на вкус агента; флаг изменений
                                        #   (dirty) уже отслеживается и виден бейджем
                                        #   «есть несохранённые изменения»;
                                        #   методов isAllowedToLeave/confirm НЕТ (пишут в LIVE 3)
    dashboard/admin-dashboard.ts        # «Dashboard (админ)»: крупный бейдж ADMIN, пара
                                        #   фейк-метрик; в main НЕ зарегистрирован в роутах
    dashboard/user-dashboard.ts         # «Dashboard»: пользовательская версия;
                                        #   в main НЕ зарегистрирована в роутах
    resolve/resolve.ts                  # «Пользователи»: грузит USERS через UserService
                                        #   в ngOnInit, показывает спиннер (@if (loading))
                                        #   — анти-паттерн со слайда 44, нарочно;
                                        #   элементы списка — ссылки на /users/:id
    users/user-detail.ts                # «Пользователь»: имя по id (пока сам грузит getUser
                                        #   в ngOnInit — упростится в LIVE 6), таб-ссылки
                                        #   «Посты | Фото» меняют ?tab= (queryParams),
                                        #   текущий tab читается потоком queryParamMap
    not-allowed/not-allowed.ts          # «Доступ запрещён» — крупно, кнопка «На главную»
    not-found/not-found.ts              # «404» — цель RedirectCommand в LIVE 5, шаг 6
  shared/
    nav-progress.ts        # БОНУС (расширяет плашку слайда 44): полоса-индикатор
                           #   навигации вверху экрана по Router.events
                           #   (NavigationStart → показать, End/Cancel/Error → скрыть);
                           #   в main незаметна (переходы мгновенные), «оживает» в LIVE 5
public/
  users.json               # [{ "id": 1, "name": "Ада Лавлейс" }, { "id": 2, "name":
                           #   "Грейс Хоппер" }, { "id": 3, "name": "Маргарет Гамильтон" }]
  stats.json               # { "total": 3, "active": 2 } — для второго resolve (LIVE 5, шаг 5)
```

### Маршруты в `main` (без guards/resolve)

```ts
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
```

Примечание: children у `can-activate` уже в `main` (вложенный outlet и ссылка готовы) —
LIVE 2 пишет **только guard и его регистрацию**; runbook-шаг «добавить children»
превращается в «показать готовый дочерний маршрут» (см. «Синхронизация»). Роутов
`dashboard` в `main` нет вообще — их добавляет LIVE 4 (по ветке).

### AuthService

```ts
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly authenticated = signal(false);
  readonly role = signal<'Admin' | 'User'>('User');

  isLoggedIn(): boolean;                    // authenticated()
  isAuthenticated(): Observable<boolean>;   // toObservable(authenticated) — как на слайде 22
  getRole(): 'Admin' | 'User';              // role()
  login(): void;  logout(): void;
}
```

В шапке: кнопка «Войти/Выйти» (меняет подпись и цвет по состоянию) и переключатель
роли `User | Admin` (select или два бейджа-кнопки), с видимой текущей ролью — на
проекторе состояние должно читаться мгновенно.

### UserService

```ts
@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly usersUrl = '/users.json'; // ломается вживую в LIVE 5, шаг 6

  getUsers(): Observable<User[]>;  // http.get + delay(1500) — пауза должна быть видна
  getUser(id: string): Observable<User>;  // из того же users.json, поиск по id + delay(1500)
  getStats(): Observable<Stats>;   // stats.json + delay(1500) — для параллельности в Network
}
```

`interface User { id: number; name: string }`, `interface Stats { total: number; active: number }`.

**Важно для живого кодинга:** никаких «забеганий вперёд» — ни закомментированных
guard'ов, ни пустых файлов-заглушек под них. Единственные допустимые заготовки —
вёрстка, роутинг, данные и сервисы.

---

## Часть 2. Ветки `live-N-done`

Ветки **накопительные**: `live-1-done` от `main`, каждая следующая — от предыдущей.
Каждая ветка = ровно дельта соответствующего runbook'а, собирается (`pnpm build`)
и проходит чек-лист (см. Verification).

### `live-1-done` — canActivate (слайд 25, LIVE 1)

1. `core/can-activate.guard.ts` — `canActivateAuth: CanActivateFn`, финальный вид
   со слайда 22 (асинхронный, через `isAuthenticated().pipe(map(...))`), редирект
   `router.createUrlTree(['/not-allowed'])`.
2. Регистрация на маршруте: `canActivate: [canActivateAuth]` (дословно слайд 24).
3. Второй guard в массив — `canActivateLog: CanActivateFn` (console.log('canActivateLog')
   + `return true`), демонстрация «все должны вернуть true, порядок = порядок в массиве».

Проверка: без логина `/can-activate` → `/not-allowed`; после «Войти» — доступ;
в консоли виден лог второго guard'а.

### `live-2-done` — canActivateChild (слайд 30, LIVE 2)

1. `core/can-activate-child.guard.ts` — `canActivateChild: CanActivateChildFn`
   дословно со слайда 28 (синхронный, `getRole() === 'Admin'` → true, иначе UrlTree
   на `/not-allowed`).
2. Регистрация на родителе — конфиг принимает вид слайда 29 (canActivate +
   canActivateChild + children на одном маршруте).

Проверка: роль User — `/can-activate` открывается, `/can-activate/can-activate-child`
→ `/not-allowed`; роль Admin — всё доступно. (Залогинен: canActivate тоже активен.)

### `live-3-done` — canDeactivate (слайд 35, LIVE 3)

1. В `CanDeactivateComponent` дописываются методы:
   `isAllowedToLeave(): boolean` (форма чистая) и
   `confirm(): Observable<boolean>` (`of(window.confirm('Уйти без сохранения?'))`).
2. `core/can-deactivate.guard.ts` — дословно слайд 33
   (`CanDeactivateFn<CanDeactivateComponent>`).
3. Регистрация — дословно слайд 34.
4. БОНУС-коммит `[bonus]` (расширяет презентацию, показывается при запасе времени):
   `@HostListener('window:beforeunload')` в компоненте формы — guard не ловит закрытие
   вкладки/перезагрузку, для этого нужен beforeunload.

Проверка: изменить поле → клик по меню → confirm; «Отмена» — остаёмся (URL не изменился),
«Ок» — уходим; чистая форма уходит без вопросов.

### `live-4-done` — canMatch (слайд 41, LIVE 4 — показ по ветке!)

Эта ветка — **основной режим показа** (код вживую не набирается), поэтому дельта
должна быть образцово читаемой в диффе.

1. `core/can-match.guard.ts` — `canMatch: CanMatchFn` дословно со слайда 38
   (`getRole() === 'Admin'`, параметры опущены).
2. Два маршрута с одинаковым path (вставить ПЕРЕД `users/:id`):

   ```ts
   {
     path: 'dashboard',
     canMatch: [canMatch],
     loadComponent: () =>
       import('./pages/dashboard/admin-dashboard').then((m) => m.AdminDashboardComponent),
     title: 'Dashboard (админ)',
   },
   { path: 'dashboard', component: UserDashboardComponent, title: 'Dashboard' },
   ```

   Админская версия — через `loadComponent`: у роли User её chunk даже не загружается
   (шаг 4 runbook'а — вкладка Network).
3. Пункт «Dashboard» в nav шапки.

Проверка: Admin → `/dashboard` = админ-версия; переключить на User, повторить —
пользовательская версия, ошибок нет; в Network chunk админки у User отсутствует.

### `live-5-done` — resolve (слайд 48, LIVE 5)

1. `core/user.resolve.ts` — `userResolve: ResolveFn<User[]>` дословно со слайда 45
   (`inject(UserService).getUsers()`).
2. Регистрация на маршруте `resolve` — дословно слайд 46: `resolve: { users: userResolve }`.
3. `ResolveComponent` переводится с ngOnInit-загрузки на поток
   `route.data` (первый способ со слайда 47): `users$ = route.data.pipe(map(...))` или
   `users = toSignal(...)`; спиннер и ngOnInit-код удаляются.
4. Второй resolve: `statsResolve: ResolveFn<Stats>` → `resolve: { users: userResolve,
   stats: statsResolve }`; страница показывает «Всего: N, активных: M» — в Network
   видно два параллельных запроса.
5. Коммит «шаг 6» (отдельный, как требует конспект): в `userResolve` добавляется

   ```ts
   catchError(() => of(new RedirectCommand(router.parseUrl('/not-found'))))
   ```

   (`router` сохранён в переменную ДО pipe — ремарка про injection context со слайда 20).
   URL сервиса в коммите остаётся рабочим — «ломает» его лектор вживую, показывая
   сначала молчаливую отмену навигации + `NavigationError` в консоли (до catchError),
   затем редирект на 404 (после).
6. БОНУС-коммит `[bonus]` (расширяет презентацию): `withNavigationErrorHandler(() =>
   new RedirectCommand(...))` в provideRouter — централизованная альтернатива
   catchError в каждом резолвере (ремарка конспекта к слайду 45).

Эффект для зала: клик «Пользователи» → полоса NavProgress бежит ~1,5 с → страница
появляется **сразу с данными**, без спиннера — контраст с `main`, где был спиннер.

### `live-6-done` — runGuardsAndResolvers (слайд 52, LIVE 6 — показ по ветке, шаги-коммиты)

Ветка демонстрируется **по коммитам** (лектор listает диффы); вживую набирается только
строка `runGuardsAndResolvers` (шаг 4), если идём по графику.

- Коммит 1: `core/user-detail.resolve.ts` — `userDetailResolve: ResolveFn<User>`
  (`inject(UserService).getUser(route.paramMap.get('id') ?? '')` + тот же catchError).
  Маршрут `users/:id` получает `resolve: { user: userDetailResolve }`; `UserComponent`
  переводится на поток `route.data`; ngOnInit-загрузка удаляется.
  ⚠️ На слайде 51 резолвер назван `userResolve` — в демо имя `userDetailResolve`,
  чтобы не конфликтовать с резолвером списка (лектор проговаривает).
  В шаблоне UserComponent — строка «данные загружены в HH:MM:SS»:
  `dataLoadedAt = toSignal(route.data.pipe(map(() => new Date().toLocaleTimeString())))` —
  это индикатор перезапуска резолвера; рядом — текущий `?tab=` из queryParamMap
  (обновляется всегда) и ссылки «следующий/предыдущий пользователь».
- Коммит 2: `runGuardsAndResolvers: 'paramsOrQueryParamsChange'` на `users/:id` —
  дословно слайд 51.

Проверка ключевого концепта: `users/1 → users/2` — время обновилось (резолвер
перезапущен, paramsChange); смена только `?tab=` на коммите 1 — tab обновился,
**время осталось старым** (данные не перезагружены); на коммите 2 — обновляется и время.

---

## Часть 3. Внешний вид

Обсуждается с заказчиком по ходу; стартовая система — та же, что в демо routing и
http-client (демо курса выглядят единообразно):

```
--accent:    #6366f1  (indigo)    — активная навигация (.active), кнопки, ссылки
--bg-dark:   #0f172a  (slate-900) — фон
--surface:   #1e293b  (slate-800) — карточки/шапка
--text:      #e2e8f0
--muted:     #94a3b8
--divider:   #334155
```

- Шрифты: system-ui/Inter; моноширинный для URL/кода — ui-monospace.
- **Крупный кегль** (base ≥ 18px): демо показывается на проекторе.
- Тёмная тема, высокий контраст. Без UI-китов — чистый CSS с токенами в `styles.css`.
- Шапка: название («Guards & Resolvers Demo») слева, `<nav>` + auth-контролы справа;
  состояние «Вы вошли как Admin» должно читаться с последнего ряда.
- Каждая страница — крупный `<h1>` + карточка; страницы различаются с первого взгляда
  (свой emoji в h1). NotAllowed и NotFound — visually loud: их показ — кульминация live.
- NavProgress — тонкая indigo-полоса фиксированно вверху окна.

---

## Часть 4. Код-ориентиры со слайдов (для сверки «один в один»)

Live-код должен визуально совпадать с примерами на слайдах — зал видит их за минуты
до live. Дословные фрагменты:

**Слайд 22 (финальный шаг) — canActivate, асинхронный вариант:**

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

**Слайд 23 — редирект из guard (UrlTree vs RedirectCommand):**

```ts
// UrlTree — стандартный редирект
export const canActivateAuth: CanActivateFn = (route, state) => {
  const router = inject(Router);

  return inject(AuthService).isLoggedIn()
    ? true
    : router.createUrlTree(['/login'], {
        queryParams: { returnUrl: state.url },
      });
};

// RedirectCommand — UrlTree + опции навигации
export const canActivateCommand: CanActivateFn = () =>
  new RedirectCommand(inject(Router).parseUrl('/login'), {
    replaceUrl: true, // без новой записи в истории
  });
```

(Это иллюстрация формы на слайде — в демо `/login` нет, редиректы ведут на `/not-allowed`.)

**Слайд 24 — регистрация canActivate:**

```ts
{
  path: 'can-activate',
  component: CanActivateComponent,
  canActivate: [canActivateAuth],
},
```

**Слайд 28 — canActivateChild:**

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

**Слайд 29 — регистрация canActivateChild (целевой вид конфига после LIVE 2):**

```ts
{
  path: 'can-activate',
  component: CanActivateComponent,
  canActivate: [canActivateAuth],
  canActivateChild: [canActivateChild],
  children: [
    {
      path: 'can-activate-child',
      component: CanActivateChildComponent,
    },
  ],
},
```

**Слайд 33 — canDeactivate:**

```ts
export const canDeactivate: CanDeactivateFn<CanDeactivateComponent> =
  (component, currentRoute, currentState, nextState) => {
    if (!component.isAllowedToLeave()) {
      return component.confirm(); // ваши методы, не API Angular
    }

    return true;
  };
```

**Слайд 34 — регистрация canDeactivate:**

```ts
{
  path: 'can-deactivate',
  component: CanDeactivateComponent,
  canDeactivate: [canDeactivate],
},
```

**Слайд 38 — canMatch:**

```ts
// неиспользуемые параметры можно опустить — здесь не нужен ни один
export const canMatch: CanMatchFn = (): boolean => {
  const authService = inject(AuthService);

  return authService.getRole() === 'Admin';
};
```

**Слайд 45 — resolver:**

```ts
export const userResolve: ResolveFn<User[]> = (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot,
): Observable<User[]> => {
  return inject(UserService).getUsers();
};
```

**Слайд 46 — регистрация resolve:**

```ts
{
  path: 'resolve',
  component: ResolveComponent,
  resolve: { users: userResolve },
},
```

**Слайд 47 — чтение данных (в live используется первый способ, поток):**

```ts
route = inject(ActivatedRoute);

// Поток: data — Observable, переживает перезапуск резолвера
users$ = route.data.pipe(
  map((data) => data['users'] as User[]),
);
```

**Слайд 51 — runGuardsAndResolvers:**

```ts
{
  path: 'users/:id',
  component: UserComponent,
  resolve: { user: userResolve },
  runGuardsAndResolvers: 'paramsOrQueryParamsChange',
},
```

---

## Часть 5. README — runbook лектора

`README.md` в корне демо-репо, разделы:

1. **Запуск**: `pnpm install && pnpm start` (порт 4200), требуемая версия Node.
2. **Карта веток**: таблица `main → live-1-done → … → live-6-done`, одна строка
   «что добавляет» на ветку; пометки «LIVE 4 и LIVE 6 — показ по ветке по умолчанию».
3. **Runbook каждого LIVE** — шаги из Части 2 (согласованы с runbook'ами SPEAKER_NOTES),
   с готовыми сниппетами для набора и предсказаниями в чат:
   - LIVE 1: перед кликом по защищённому маршруту без логина — «что произойдёт?»;
   - LIVE 3: перед «Отменой» в confirm — «останемся или уйдём?»;
   - LIVE 5: перед кликом после регистрации resolve — «когда появится страница?»;
   - LIVE 6: перед сменой `?tab=` — «перезапустится ли резолвер?».
4. **Фолбэк**: `git checkout live-N-done` (+ `git stash` недописанного), dev-сервер
   перезапускать не нужно. Для LIVE 6 — как листать шаги-коммиты
   (`git log --oneline`, `git diff HEAD~1`).
5. **Сброс после репетиции**: `git checkout main && git stash drop` и т.п.

---

## Verification (как проверить готовое демо)

На **каждой** ветке: `pnpm install` (один раз), `pnpm build` — зелёная сборка, ноль ошибок.

Чек-лист `main`: все страницы открываются свободно; кнопка «Войти/Выйти» и переключатель
роли меняют состояние в шапке; форма показывает бейдж «несохранённые изменения»;
«Пользователи» грузятся со спиннером ~1,5 с (нарочно); `users/1` показывает Аду;
`/nope` → 404.

Сквозной ручной чек-лист (финальная ветка `live-6-done`, накопившая всё):

1. Без логина `/can-activate` → `/not-allowed`; в консоли лог `canActivateLog`.
2. «Войти» → `/can-activate` открывается.
3. Роль User: `/can-activate/can-activate-child` → `/not-allowed`; роль Admin — открывается.
4. Форма: изменить поле → клик «Главная» → confirm; «Отмена» — URL не изменился;
   «Ок» — ушли. Чистая форма уходит без вопросов.
5. Admin → `/dashboard` = админ-версия; User → пользовательская; в Network у User
   chunk админ-дашборда не грузится.
6. «Пользователи»: клик → полоса NavProgress ~1,5 с → страница сразу с данными,
   без спиннера; в Network `users.json` и `stats.json` стартуют параллельно.
7. Порча `usersUrl` вручную: на коммите ДО «шага 6» — клик есть, перехода нет,
   в консоли `NavigationError` (молчаливая отмена); на финальном состоянии ветки
   (catchError уже добавлен) — редирект на 404. После проверки URL вернуть.
8. `users/1 → users/2`: время «данные загружены в…» обновилось.
9. Смена только `?tab=` на коммите 1 ветки live-6: tab обновился, время старое;
   на коммите 2 (`runGuardsAndResolvers`) — обновляется и время.
10. Бонусы: beforeunload — при перезагрузке с грязной формой браузер спрашивает
    подтверждение; NavProgress виден на каждом «медленном» переходе.

Дельта-проверка веток: `git diff live-(N-1)-done..live-N-done` — в дельте только
шаги соответствующего runbook'а, ничего лишнего.

---

## Синхронизация со SPEAKER_NOTES (задача в ЭТОМ репо, после сборки демо)

Уточнения для `presentations/otus-angular-guards-resolvers/SPEAKER_NOTES.md`:

1. **LIVE 2 (слайд 30)** — роль и переключатель уже в заготовке: шаг 2 переформулировать
   в «показать переключатель роли в шапке» (снимает ремарку «бюджет плотный — 4 шага
   за 5 минут»); шаг 1 — children уже свёрстаны, добавляется только guard и регистрация.
2. **LIVE 1 (слайд 25)** — шаг 1 уточнить: заготовка = ветка `main` демо-репо
   (роутинг и AuthService уже есть).
3. **LIVE 5 (слайд 48)** — добавить пред-шаг: «показать текущее поведение — спиннер
   на странице (ngOnInit-загрузка из main)» — усиливает мотивацию слайда 44.
4. **LIVE 3 (слайд 35)** — зафиксировать реализацию confirm: `of(window.confirm(...))`.
5. **Бонусы демо, которых нет на слайдах** (лектор проговаривает «это сверх презентации»):
   NavProgress-индикатор (расширяет плашку слайда 44 про цену resolve),
   `withNavigationErrorHandler` (ремарка к слайду 45 — теперь есть живой коммит),
   `beforeunload` при canDeactivate (частый вопрос «а закрытие вкладки?»).
6. **Контрольные точки** — упомянуть, что ветки есть для всех шести LIVE
   (сейчас в тексте фигурируют 3, 4, 5, 6; live-1/live-2 — только как фолбэк-строки).

---

## Открытые вопросы для агента (не блокирующие)

- Точное имя репо (`otus-guards-resolvers-demo` или подобное) — на усмотрение.
- Отдельные html-шаблоны предпочтительнее инлайновых; единообразно по всем компонентам.
- Форма в can-deactivate: Reactive или template-driven — на усмотрение (dirty-флаг
  проще у Reactive); формы не тема урока, код должен быть минимальным.
- Prettier/ESLint — дефолты CLI, без кастомизации.
