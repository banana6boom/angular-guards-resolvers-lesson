# Демо-приложение «Guards & Resolvers» — план реализации

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Собрать в этом репозитории демо-приложение для вебинара OTUS «Guards & Resolvers»: ветка `main` — заготовка для живого кодинга (вся вёрстка/роутинг/сервисы, ноль guards и resolve), плюс шесть накопительных фолбэк-веток `live-1-done` … `live-6-done`, каждая — точная дельта соответствующего LIVE-блока.

**Architecture:** Angular 22 standalone-приложение (zoneless, signals, `@if/@for`, `toSignal`), без бэкенда — статические JSON в `public/` через HttpClient c `delay(1500)`. Вся дидактическая ценность — в git-дельтах между ветками, поэтому `main` доводится до идеала и верифицируется ДО создания веток; ветки создаются строго последовательно, каждая от предыдущей.

**Tech Stack:** Angular 22.0.x (CLI 22.0.7 в registry), pnpm 11.7.0, Node v24.18.0 (`.nvmrc` уже в репо), TypeScript, чистый CSS.

**Источник истины:** `task.md` в корне репозитория — самодостаточный бриф. Дословный код слайдов — в его Части 4. При любом расхождении план проигрывает брифу.

## Global Constraints

- **Никаких `any`-кастов** — типизация через generic / type guard (`as User[]` со слайда 47 — допустимое исключение, это дословный код слайда).
- **Никаких «забеганий вперёд» в `main`**: ни guard-файлов, ни заглушек, ни закомментированного кода. Единственные заготовки — вёрстка, роутинг, данные, сервисы.
- Классы страниц — с суффиксом `Component` (`CanActivateComponent`), файлы — по современному style guide (`can-activate.ts`).
- Имена guards/resolvers — дословно со слайдов: `canActivateAuth`, `canActivateChild`, `canDeactivate`, `canMatch`, `userResolve`. Файлы `*.guard.ts` / `*.resolve.ts`.
- Шаблоны — **отдельные .html-файлы**, единообразно во всех компонентах.
- Без тестов, state-менеджеров, UI-китов, абстракций «на вырост» (явное требование брифа — TDD-цикл скилла здесь сознательно не применяется; верификация = `pnpm build` + ручной чек-лист).
- Prettier/ESLint — дефолты CLI, без кастомизации.
- База кегля ≥ 18px, тёмная тема indigo/slate (токены — Часть 3 брифа).
- Ветки накопительные: `main → live-1-done → … → live-6-done`; каждая собирается (`pnpm build`); `git diff live-(N-1)-done..live-N-done` содержит только шаги своего runbook'а.
- Раздел брифа «Синхронизация со SPEAKER_NOTES» — задача в ДРУГОМ репозитории (репо презентации), **вне скоупа** этого плана.

---

## Структура файлов (итог `main`)

```
src/
  styles.css                 # токены + вся стилизация (глобально, без per-component css)
  app/
    app.config.ts            # + provideRouter(appRoutes), provideHttpClient()
    app.routes.ts            # маршруты БЕЗ guards/resolve
    app.ts / app.html        # shell: NavProgress + шапка (brand, nav, auth-контролы) + <main><router-outlet/></main>
    core/
      auth.service.ts        # AuthService (signals + toObservable)
      user.service.ts        # UserService + interface User, Stats
    shared/
      nav-progress.ts/.html  # NavProgressComponent — полоса по Router.events
    pages/
      home/home.ts/.html
      can-activate/can-activate.ts/.html          # + вложенный <router-outlet/>
      can-activate/can-activate-child.ts/.html
      can-deactivate/can-deactivate.ts/.html      # ReactiveForms, dirty-бейдж; БЕЗ isAllowedToLeave/confirm
      dashboard/admin-dashboard.ts/.html          # в main НЕ в роутах
      dashboard/user-dashboard.ts/.html           # в main НЕ в роутах
      resolve/resolve.ts/.html                    # ngOnInit-загрузка со спиннером (анти-паттерн, нарочно)
      users/user-detail.ts/.html                  # class UserComponent (по слайду); ngOnInit + snapshot
      not-allowed/not-allowed.ts/.html
      not-found/not-found.ts/.html
public/
  users.json                 # Ада, Грейс, Маргарет
  stats.json                 # { "total": 3, "active": 2 }
README.md                    # runbook лектора (Часть 5 брифа)
```

---

### Task 1: Скаффолд Angular 22 в корне репо

**Files:**
- Delete: `README.md` (стоковая заглушка — будет заменена runbook'ом; конфликтует с `ng new`)
- Create: весь скаффолд `ng new` в корне (`package.json`, `angular.json`, `src/**`, …)

- [ ] **Step 1: Удалить стоковый README и заскаффолдить приложение в корень**

```bash
cd /workspaces/angular-guards-resolvers-lesson
rm README.md
pnpm dlx @angular/cli@22 new guards-resolvers-demo \
  --directory . --package-manager pnpm --style css --ssr false \
  --skip-git --skip-tests --defaults
```

Если CLI задаст не покрытые флагами вопросы (zoneless, AI-конфиги и т.п.) — принимать дефолты / «none». Zoneless — как генерирует CLI (требование брифа). Проверить, что `.devcontainer/`, `.nvmrc`, `task.md`, `docs/` не задеты.

- [ ] **Step 2: Проверить сборку и dev-сервер**

Run: `pnpm build` → зелёная сборка. `pnpm start` → отвечает на `http://localhost:4200`.

- [ ] **Step 3: Удалить сгенерированный демо-контент**

Очистить `app.html` до `<router-outlet />`, убрать остатки generated-шаблона (стили приветствия и т.п.). `pnpm build` снова зелёный.

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "chore: scaffold Angular 22 app (pnpm, zoneless, standalone)"
```

Отдельным коммитом (или этим же) закоммитить `task.md` и `docs/` — бриф остаётся в репо как документация.

---

### Task 2: Данные и дизайн-токены

**Files:**
- Create: `public/users.json`, `public/stats.json`
- Modify: `src/styles.css`

**Interfaces (produces):** URL `/users.json`, `/stats.json`; CSS-классы `header`, `brand`, `nav`, `active`, `auth`, `role-switch`, `btn`, `btn-auth`, `card`, `page`, `badge`, `badge-warn`, `badge-admin`, `spinner`, `nav-progress`, `loud`.

- [ ] **Step 1: JSON-данные**

`public/users.json`:
```json
[
  { "id": 1, "name": "Ада Лавлейс" },
  { "id": 2, "name": "Грейс Хоппер" },
  { "id": 3, "name": "Маргарет Гамильтон" }
]
```

`public/stats.json`:
```json
{ "total": 3, "active": 2 }
```

- [ ] **Step 2: Токены и базовые стили в `styles.css`**

```css
:root {
  --accent:  #6366f1;
  --bg-dark: #0f172a;
  --surface: #1e293b;
  --text:    #e2e8f0;
  --muted:   #94a3b8;
  --divider: #334155;
}
html { font-size: 18px; } /* проектор: base ≥ 18px */
body {
  margin: 0; background: var(--bg-dark); color: var(--text);
  font-family: system-ui, 'Inter', sans-serif;
}
code, .mono { font-family: ui-monospace, monospace; }
```

Плюс (полный CSS пишется в этом шаге, ориентиры):
- `.header` — flex, фон `--surface`, нижняя граница `--divider`; `.brand` крупный; `nav a` — muted, `.active` — фон/цвет `--accent`, скругление.
- `.auth-state` — крупный текст «Вы вошли как Admin» / «Вы не вошли», читается с последнего ряда; `.role-switch button.active` — indigo.
- `.page` — контейнер `max-width: 60rem`, крупный `h1` (с emoji); `.card` — фон `--surface`, скругление, padding.
- `.loud` — для NotAllowed/NotFound: огромный h1 (например `clamp(3rem, 8vw, 6rem)`), центрирование.
- `.spinner` — CSS-анимация вращения.
- `.nav-progress` — `position: fixed; top: 0; left: 0; right: 0; height: 4px;` indigo-полоса с indeterminate-анимацией (бегущий градиент).
- `.badge-warn` — янтарный, `.badge-admin` — крупный indigo/красный бейдж ADMIN.
- формы: тёмные input'ы с indigo focus-ring.

- [ ] **Step 3: Commit**

```bash
git add public src/styles.css && git commit -m "feat: design tokens, dark theme, demo data"
```

---

### Task 3: Сервисы core

**Files:**
- Create: `src/app/core/auth.service.ts`, `src/app/core/user.service.ts`

**Interfaces (produces):**
- `AuthService`: `role: WritableSignal<'Admin' | 'User'>`, `isLoggedIn(): boolean`, `isAuthenticated(): Observable<boolean>`, `getRole(): 'Admin' | 'User'`, `login(): void`, `logout(): void`.
- `UserService`: `getUsers(): Observable<User[]>`, `getUser(id: string): Observable<User>`, `getStats(): Observable<Stats>`; `interface User { id: number; name: string }`, `interface Stats { total: number; active: number }`.

- [ ] **Step 1: `auth.service.ts`**

```ts
import { Injectable, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly authenticated = signal(false);
  private readonly authenticated$ = toObservable(this.authenticated);

  readonly role = signal<'Admin' | 'User'>('User');

  isLoggedIn(): boolean {
    return this.authenticated();
  }

  // как на слайде 22
  isAuthenticated(): Observable<boolean> {
    return this.authenticated$;
  }

  getRole(): 'Admin' | 'User' {
    return this.role();
  }

  login(): void {
    this.authenticated.set(true);
  }

  logout(): void {
    this.authenticated.set(false);
  }
}
```

(`toObservable` — на уровне поля, чтобы не требовать injection context в методе.)

- [ ] **Step 2: `user.service.ts`**

```ts
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, delay, map } from 'rxjs';

export interface User {
  id: number;
  name: string;
}

export interface Stats {
  total: number;
  active: number;
}

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly usersUrl = '/users.json'; // ломается вживую в LIVE 5, шаг 6
  private readonly statsUrl = '/stats.json';

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.usersUrl).pipe(delay(1500));
  }

  getUser(id: string): Observable<User> {
    return this.getUsers().pipe(
      map((users) => {
        const user = users.find((u) => u.id === Number(id));
        if (!user) {
          throw new Error(`Пользователь ${id} не найден`);
        }
        return user;
      }),
    );
  }

  getStats(): Observable<Stats> {
    return this.http.get<Stats>(this.statsUrl).pipe(delay(1500));
  }
}
```

- [ ] **Step 3: Подключить HttpClient в `app.config.ts`** — добавить `provideHttpClient()` в providers.

- [ ] **Step 4: `pnpm build` зелёный → Commit**

```bash
git add src/app && git commit -m "feat: AuthService and UserService"
```

---

### Task 4: Страницы

**Files:**
- Create: все компоненты из структуры выше (`pages/**`), каждый — `.ts` + `.html`.

**Interfaces (produces):** классы `HomeComponent`, `CanActivateComponent`, `CanActivateChildComponent`, `CanDeactivateComponent` (public-поле `form: FormGroup` — понадобится guard'у в LIVE 3), `AdminDashboardComponent`, `UserDashboardComponent`, `ResolveComponent`, `UserComponent` (файл `users/user-detail.ts`!), `NotAllowedComponent`, `NotFoundComponent`.

Общий шаблон компонента (пример; селекторы `app-*`, `templateUrl`, без styleUrl — стили глобальные):

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-home',
  templateUrl: './home.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {}
```

- [ ] **Step 1: `home` — «Главная»** 🏠. Приветствие + карта разделов: карточки-ссылки (routerLink) на «Секретный раздел», «Форма», «Пользователи» с одной строкой «какой guard/resolve тут будет жить».

- [ ] **Step 2: `can-activate` — «Секретный раздел»** 🔐. Карточка с «секретным» контентом, ссылка `<a routerLink="can-activate-child">В админ-зону →</a>` (относительная!) и вложенный `<router-outlet />`.

- [ ] **Step 3: `can-activate-child` — «Админ-зона»** 👑. Карточка «контент только для админов», рендерится во вложенный outlet родителя.

- [ ] **Step 4: `can-deactivate` — «Форма»** 📝. ReactiveForms, два поля; dirty-флаг — через `form.events` (надёжно при zoneless):

```ts
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { map } from 'rxjs';

@Component({
  selector: 'app-can-deactivate',
  imports: [ReactiveFormsModule],
  templateUrl: './can-deactivate.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CanDeactivateComponent {
  private readonly fb = inject(NonNullableFormBuilder);

  readonly form = this.fb.group({ name: '', email: '' });

  readonly dirty = toSignal(this.form.events.pipe(map(() => this.form.dirty)), {
    initialValue: false,
  });

  save(): void {
    this.form.markAsPristine();
  }
}
```

Шаблон: поля «Имя», «Почта», кнопка «Сохранить» (`(click)="save()"`), бейдж `@if (dirty()) { <span class="badge badge-warn">есть несохранённые изменения</span> }`. **Методов `isAllowedToLeave`/`confirm` НЕТ** — их пишут в LIVE 3.

- [ ] **Step 5: `dashboard/admin-dashboard` и `dashboard/user-dashboard`** 🛠️/📊. Админ: крупный `<span class="badge badge-admin">ADMIN</span>` + пара фейк-метрик в карточках; пользовательский — скромная версия. **В роуты `main` НЕ добавлять.**

- [ ] **Step 6: `resolve` — «Пользователи»** 👥, анти-паттерн со слайда 44 (нарочно):

```ts
export class ResolveComponent implements OnInit {
  private readonly userService = inject(UserService);

  readonly loading = signal(true);
  readonly users = signal<User[]>([]);

  ngOnInit(): void {
    this.userService.getUsers().subscribe((users) => {
      this.users.set(users);
      this.loading.set(false);
    });
  }
}
```

Шаблон: `@if (loading()) { <div class="spinner"></div> } @else { @for (user of users(); track user.id) { <a [routerLink]="['/users', user.id]">{{ user.name }}</a> } }`.

- [ ] **Step 7: `users/user-detail.ts` — class `UserComponent`** 👤 (имя класса — по слайду 51, имя файла — по брифу):

```ts
export class UserComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly userService = inject(UserService);

  readonly loading = signal(true);
  readonly user = signal<User | undefined>(undefined);

  readonly tab = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('tab') ?? 'posts')),
    { initialValue: 'posts' },
  );

  ngOnInit(): void {
    this.userService
      .getUser(this.route.snapshot.paramMap.get('id') ?? '')
      .subscribe((user) => {
        this.user.set(user);
        this.loading.set(false);
      });
  }
}
```

Шаблон: имя пользователя (или спиннер), таб-ссылки `<a [routerLink]="[]" [queryParams]="{ tab: 'posts' }">Посты</a> | … 'photos' …` (меняют только `?tab=`), текущий таб крупно: `Активный таб: {{ tab() }}`. Ссылок «следующий/предыдущий» в `main` НЕТ — появятся в LIVE 6.

- [ ] **Step 8: `not-allowed`** 🚫 и **`not-found`** 🧭 — visually loud (`class="loud"`): огромный заголовок («Доступ запрещён» / «404»), кнопка «На главную» (`routerLink="/home"`).

- [ ] **Step 9: `pnpm build` зелёный → Commit**

```bash
git add src/app/pages && git commit -m "feat: demo pages (no guards, no resolvers)"
```

---

### Task 5: Роутинг, shell и NavProgress

**Files:**
- Create: `src/app/app.routes.ts`, `src/app/shared/nav-progress.ts/.html`
- Modify: `src/app/app.config.ts`, `src/app/app.ts`, `src/app/app.html`

- [ ] **Step 1: `app.routes.ts` — дословно из брифа (Часть 1), без guards/resolve**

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

В `app.config.ts`: `provideRouter(appRoutes)` (сгенерированный CLI файл `app.routes.ts` переименовать/переиспользовать под экспорт `appRoutes`). `withComponentInputBinding` НЕ нужен.

- [ ] **Step 2: `shared/nav-progress.ts` — БОНУС-индикатор навигации**

```ts
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router,
} from '@angular/router';
import { filter, map } from 'rxjs';

@Component({
  selector: 'app-nav-progress',
  templateUrl: './nav-progress.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavProgressComponent {
  private readonly router = inject(Router);

  readonly navigating = toSignal(
    this.router.events.pipe(
      filter(
        (event) =>
          event instanceof NavigationStart ||
          event instanceof NavigationEnd ||
          event instanceof NavigationCancel ||
          event instanceof NavigationError,
      ),
      map((event) => event instanceof NavigationStart),
    ),
    { initialValue: false },
  );
}
```

Шаблон: `@if (navigating()) { <div class="nav-progress"></div> }`.

- [ ] **Step 3: Shell `app.ts` / `app.html`**

`app.ts`: `protected readonly auth = inject(AuthService);` + imports `RouterOutlet, RouterLink, RouterLinkActive, NavProgressComponent`.

`app.html`:
```html
<app-nav-progress />
<header class="header">
  <a class="brand" routerLink="/home">🛡️ Guards &amp; Resolvers Demo</a>
  <nav>
    <a routerLink="/home" routerLinkActive="active">Главная</a>
    <a routerLink="/can-activate" routerLinkActive="active">Секретный раздел</a>
    <a routerLink="/can-deactivate" routerLinkActive="active">Форма</a>
    <a routerLink="/resolve" routerLinkActive="active">Пользователи</a>
  </nav>
  <div class="auth">
    <span class="auth-state">
      @if (auth.isLoggedIn()) { Вы вошли как {{ auth.role() }} } @else { Вы не вошли }
    </span>
    <span class="role-switch">
      <button [class.active]="auth.role() === 'User'" (click)="auth.role.set('User')">User</button>
      <button [class.active]="auth.role() === 'Admin'" (click)="auth.role.set('Admin')">Admin</button>
    </span>
    @if (auth.isLoggedIn()) {
      <button class="btn-auth logged-in" (click)="auth.logout()">Выйти</button>
    } @else {
      <button class="btn-auth" (click)="auth.login()">Войти</button>
    }
  </div>
</header>
<main class="page">
  <router-outlet />
</main>
```

(Кнопка «Войти/Выйти» меняет подпись и цвет; состояние читается с проектора.)

- [ ] **Step 4: `pnpm build` зелёный → Commit**

```bash
git add -A && git commit -m "feat: routing, app shell, nav progress bar"
```

---

### Task 6: Верификация `main` + README-runbook

⚠️ **Гейт**: пока чек-лист `main` не пройден полностью — ветки НЕ создавать (любой фикс после ветвления = rebase всех шести веток).

- [ ] **Step 1: Ручной чек-лист `main`** (dev-сервер + браузер / Playwright MCP):
  - все страницы открываются свободно (guards нет);
  - «Войти/Выйти» и переключатель роли меняют состояние в шапке;
  - форма: изменить поле → бейдж «есть несохранённые изменения»; «Сохранить» убирает бейдж;
  - «Пользователи» — спиннер ~1,5 с (нарочно); `users/1` — Ада Лавлейс; таб-ссылки меняют `?tab=` и подпись активного таба;
  - `/nope` → 404; `/not-allowed` открывается напрямую.

- [ ] **Step 2: `README.md` — runbook лектора** (Часть 5 брифа), разделы:
  1. Запуск: `pnpm install && pnpm start` (порт 4200), Node из `.nvmrc` (v24).
  2. Карта веток: таблица `main → live-1-done → … → live-6-done`, одна строка «что добавляет»; пометка «LIVE 4 и LIVE 6 — показ по ветке по умолчанию».
  3. Runbook каждого LIVE: шаги (= Task 7–12 ниже), готовые сниппеты для набора (код из Части 4 брифа), предсказания в чат (LIVE 1 «что произойдёт?», LIVE 3 «останемся или уйдём?», LIVE 5 «когда появится страница?», LIVE 6 «перезапустится ли резолвер?»).
  4. Фолбэк: `git checkout live-N-done` (+ `git stash` недописанного); dev-сервер не перезапускать. LIVE 6: `git log --oneline`, `git diff HEAD~1`.
  5. Сброс после репетиции: `git checkout main && git stash drop`.

- [ ] **Step 3: Commit**

```bash
git add README.md && git commit -m "docs: lecturer runbook"
```

---

### Task 7: Ветка `live-1-done` — canActivate (LIVE 1, слайд 25)

```bash
git checkout -b live-1-done main
```

**Files:** Create `src/app/core/can-activate.guard.ts`; Modify `src/app/app.routes.ts`.

- [ ] **Step 1: `can-activate.guard.ts`** — `canActivateAuth` дословно со слайда 22 (task.md, Часть 4) + второй guard:

```ts
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from './auth.service';

export const canActivateAuth: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  return authService.isAuthenticated().pipe(
    map((isAuthenticated) => isAuthenticated
      ? true
      : router.createUrlTree(['/not-allowed'])),
  );
};

// «все должны вернуть true, порядок = порядок в массиве»
export const canActivateLog: CanActivateFn = () => {
  console.log('canActivateLog');
  return true;
};
```

- [ ] **Step 2: Регистрация** на маршруте `can-activate` (форма слайда 24): `canActivate: [canActivateAuth, canActivateLog],`.

- [ ] **Step 3: Проверка**: `pnpm build`; без логина `/can-activate` → `/not-allowed`; после «Войти» — доступ; в консоли `canActivateLog`.

- [ ] **Step 4: Commit** — `feat(live-1): canActivate guard + registration`.

---

### Task 8: Ветка `live-2-done` — canActivateChild (LIVE 2, слайд 30)

```bash
git checkout -b live-2-done live-1-done
```

**Files:** Create `src/app/core/can-activate-child.guard.ts`; Modify `src/app/app.routes.ts`.

- [ ] **Step 1: Guard дословно со слайда 28** (task.md, Часть 4):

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

- [ ] **Step 2: Регистрация на родителе** — конфиг `can-activate` принимает целевой вид слайда 29: canActivate + `canActivateChild: [canActivateChild]` + существующие children.

- [ ] **Step 3: Проверка**: build; залогинен + роль User — `/can-activate` открывается, `…/can-activate-child` → `/not-allowed`; роль Admin — всё доступно.

- [ ] **Step 4: Commit** — `feat(live-2): canActivateChild guard`.

---

### Task 9: Ветка `live-3-done` — canDeactivate (LIVE 3, слайд 35)

```bash
git checkout -b live-3-done live-2-done
```

**Files:** Create `src/app/core/can-deactivate.guard.ts`; Modify `pages/can-deactivate/can-deactivate.ts`, `app.routes.ts`.

- [ ] **Step 1: Методы в `CanDeactivateComponent`** (+ импорт `Observable, of`):

```ts
isAllowedToLeave(): boolean {
  return !this.form.dirty;
}

confirm(): Observable<boolean> {
  return of(window.confirm('Уйти без сохранения?'));
}
```

- [ ] **Step 2: `can-deactivate.guard.ts`** — дословно слайд 33 (`CanDeactivateFn<CanDeactivateComponent>`, `if (!component.isAllowedToLeave()) return component.confirm(); return true;`).

- [ ] **Step 3: Регистрация** — дословно слайд 34: `canDeactivate: [canDeactivate]` на маршруте `can-deactivate`.

- [ ] **Step 4: Проверка + Commit** — build; изменить поле → клик по меню → confirm; «Отмена» — URL не изменился; «Ок» — ушли; чистая форма уходит молча. Commit `feat(live-3): canDeactivate guard`.

- [ ] **Step 5: БОНУС-коммит `[bonus]`** — в `CanDeactivateComponent`:

```ts
@HostListener('window:beforeunload', ['$event'])
onBeforeUnload(event: BeforeUnloadEvent): void {
  if (!this.isAllowedToLeave()) {
    event.preventDefault();
  }
}
```

Commit: `feat(live-3): [bonus] beforeunload — guard не ловит закрытие вкладки`.

---

### Task 10: Ветка `live-4-done` — canMatch (LIVE 4, слайд 41 — показ по ветке!)

```bash
git checkout -b live-4-done live-3-done
```

Дельта должна быть **образцово читаемой в диффе** — это основной режим показа.

**Files:** Create `src/app/core/can-match.guard.ts`; Modify `app.routes.ts`, `app.html` (пункт nav).

- [ ] **Step 1: Guard дословно со слайда 38** (параметры опущены):

```ts
// неиспользуемые параметры можно опустить — здесь не нужен ни один
export const canMatch: CanMatchFn = (): boolean => {
  const authService = inject(AuthService);

  return authService.getRole() === 'Admin';
};
```

- [ ] **Step 2: Два маршрута с одинаковым path — вставить ПЕРЕД `users/:id`** (дословно из брифа, Часть 2):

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

- [ ] **Step 3: Пункт «Dashboard»** в nav шапки (`app.html`).

- [ ] **Step 4: Проверка + Commit** — build; Admin → `/dashboard` = админ-версия; User → пользовательская, ошибок нет; в Network chunk админки у User **не** загружается. Commit `feat(live-4): canMatch — два маршрута dashboard`.

---

### Task 11: Ветка `live-5-done` — resolve (LIVE 5, слайд 48). Коммиты — по шагам runbook'а!

```bash
git checkout -b live-5-done live-4-done
```

**Files:** Create `core/user.resolve.ts`, `core/stats.resolve.ts`; Modify `app.routes.ts`, `pages/resolve/resolve.ts/.html`, `app.config.ts` (бонус).

- [ ] **Step 1 (commit 1): `user.resolve.ts`** дословно слайд 45 + регистрация дословно слайд 46:

```ts
export const userResolve: ResolveFn<User[]> = (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot,
): Observable<User[]> => {
  return inject(UserService).getUsers();
};
```

Маршрут: `{ path: 'resolve', component: ResolveComponent, title: 'Пользователи', resolve: { users: userResolve } }`.

`ResolveComponent` — на поток `route.data` (первый способ со слайда 47); спиннер, `loading`, `ngOnInit`, `OnInit`, `UserService` — удаляются:

```ts
export class ResolveComponent {
  private readonly route = inject(ActivatedRoute);

  readonly users$ = this.route.data.pipe(
    map((data) => data['users'] as User[]),
  );
}
```

Шаблон: `@for (user of users$ | async; …)` (imports: `AsyncPipe`). Commit: `feat(live-5): userResolve + переход ResolveComponent на route.data`.

- [ ] **Step 2 (commit 2): второй resolve.** `stats.resolve.ts` (`statsResolve: ResolveFn<Stats>` → `inject(UserService).getStats()`), маршрут: `resolve: { users: userResolve, stats: statsResolve }`; в шаблоне «Всего: N, активных: M» (`stats$` аналогично). В Network — два параллельных запроса. Commit: `feat(live-5): второй resolve (stats) — параллельные запросы`.

- [ ] **Step 3 (commit 3 — «шаг 6», отдельный, как требует конспект): catchError + RedirectCommand** в `userResolve`:

```ts
export const userResolve: ResolveFn<User[]> = (route, state) => {
  const router = inject(Router); // ДО pipe — injection context (слайд 20)

  return inject(UserService).getUsers().pipe(
    catchError(() => of(new RedirectCommand(router.parseUrl('/not-found')))),
  );
};
```

⚠️ Явную аннотацию `: Observable<User[]>` в этом коммите убрать/расширить — тип потока теперь `User[] | RedirectCommand`. URL сервиса остаётся рабочим — «ломает» его лектор вживую. Commit: `feat(live-5): catchError → RedirectCommand на /not-found`.

- [ ] **Step 4 (commit 4, `[bonus]`): `withNavigationErrorHandler`** в `app.config.ts`:

```ts
provideRouter(appRoutes, withNavigationErrorHandler(() =>
  new RedirectCommand(inject(Router).parseUrl('/not-found')),
)),
```

Commit: `feat(live-5): [bonus] withNavigationErrorHandler — централизованная альтернатива`.

- [ ] **Step 5: Проверка**: build; клик «Пользователи» → полоса NavProgress ~1,5 с → страница **сразу с данными**, без спиннера; в Network `users.json` и `stats.json` параллельно. На коммите 2 (до catchError) порча `usersUrl` → молчаливая отмена + `NavigationError` в консоли; на коммите 3+ → редирект на 404 (вернуть URL после проверки!).

---

### Task 12: Ветка `live-6-done` — runGuardsAndResolvers (LIVE 6, слайд 52 — показ по коммитам!)

```bash
git checkout -b live-6-done live-5-done
```

**Files:** Create `core/user-detail.resolve.ts`; Modify `app.routes.ts`, `pages/users/user-detail.ts/.html`.

- [ ] **Step 1 (commit 1): `userDetailResolve` + перевод UserComponent на route.data**

```ts
export const userDetailResolve: ResolveFn<User> = (route) => {
  const router = inject(Router);

  return inject(UserService).getUser(route.paramMap.get('id') ?? '').pipe(
    catchError(() => of(new RedirectCommand(router.parseUrl('/not-found')))),
  );
};
```

(⚠️ на слайде 51 он назван `userResolve` — в демо `userDetailResolve`, чтобы не конфликтовать с резолвером списка; лектор проговаривает.)

Маршрут: `{ path: 'users/:id', component: UserComponent, title: 'Пользователь', resolve: { user: userDetailResolve } }`.

`UserComponent` — ngOnInit-загрузка, `loading`, `UserService` удаляются:

```ts
export class UserComponent {
  private readonly route = inject(ActivatedRoute);

  readonly user = toSignal(
    this.route.data.pipe(map((data) => data['user'] as User)),
  );

  // индикатор перезапуска резолвера
  readonly dataLoadedAt = toSignal(
    this.route.data.pipe(map(() => new Date().toLocaleTimeString())),
  );

  readonly tab = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('tab') ?? 'posts')),
    { initialValue: 'posts' },
  );
}
```

В шаблон добавить: строку «данные загружены в {{ dataLoadedAt() }}» и ссылки «← предыдущий / следующий →»:

```html
@if (user(); as u) {
  <a [routerLink]="['/users', u.id - 1]">← предыдущий</a>
  <a [routerLink]="['/users', u.id + 1]">следующий →</a>
}
```

Commit: `feat(live-6): userDetailResolve + UserComponent на route.data`.

- [ ] **Step 2 (commit 2):** `runGuardsAndResolvers: 'paramsOrQueryParamsChange'` на `users/:id` — дословно слайд 51. Commit: `feat(live-6): runGuardsAndResolvers paramsOrQueryParamsChange`.

- [ ] **Step 3: Проверка концепта**: build; `users/1 → users/2` — время обновилось; на коммите 1 смена только `?tab=` — таб обновился, **время старое**; на коммите 2 — обновляется и время.

---

### Task 13: Финальная верификация

- [ ] **Step 1: Сборка всех веток**

```bash
for b in main live-1-done live-2-done live-3-done live-4-done live-5-done live-6-done; do
  git checkout $b && pnpm build || break
done
```

Все семь — зелёные.

- [ ] **Step 2: Дельта-проверка**: `git diff live-(N-1)-done..live-N-done` для N=1…6 (для N=1 — от `main`) — в дельте только шаги соответствующего runbook'а, ничего лишнего.

- [ ] **Step 3: Сквозной ручной чек-лист на `live-6-done`** (10 пунктов из Verification брифа): canActivate-редирект + лог, вход, роли и child, confirm формы («Отмена»/«Ок»/чистая), dashboard по ролям + отсутствие admin-chunk у User в Network, resolve без спиннера + параллельные запросы, порча URL (до/после catchError по коммитам live-5), обновление времени на смене id, поведение `?tab=` на коммитах 1 и 2 ветки live-6, бонусы (beforeunload, NavProgress). Прогнать в браузере (Playwright MCP или вручную).

- [ ] **Step 4: Вернуться на `main`**: `git checkout main`.

---

## Verification (сводно)

1. `pnpm build` зелёный на каждой из 7 веток.
2. Чек-лист `main` (Task 6, Step 1) и сквозной чек-лист `live-6-done` (Task 13, Step 3) пройдены.
3. Диффы между соседними ветками содержат только материал своего LIVE.
4. README-runbook соответствует фактическим шагам и именам веток.

## Заметки для исполнителя

- Точное содержимое сгенерированных CLI файлов (`app.config.ts`, `main.ts`) может отличаться от примеров — сохранять дефолты CLI, добавляя только providers из плана.
- В `main` не должно остаться ни одного упоминания guard/resolve — финальный грep перед Task 6: `grep -ri "canActivate\|canDeactivate\|canMatch\|resolve" src/` находит только имена файлов/маршрутов страниц (pages/can-activate и т.п.), не router-API.
- Ветки после создания не «чинить» точечно: любой фикс `main` → пересоздать/rebase последующие ветки заново, дельты должны остаться чистыми.
