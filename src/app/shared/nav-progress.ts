import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
} from '@angular/router';
import { filter, map } from 'rxjs';

@Component({
  selector: 'app-nav-progress',
  templateUrl: './nav-progress.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavProgressComponent {
  private readonly router = inject(Router);

  // NavigationStart → показать полосу; End/Cancel/Error → скрыть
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
