import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { Stats, User } from '../../core/user.service';

@Component({
  selector: 'app-resolve',
  imports: [RouterLink, AsyncPipe],
  templateUrl: './resolve.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResolveComponent {
  private readonly route = inject(ActivatedRoute);

  // Способ 1 — поток: route.data — Observable, переживает перезапуск резолвера
  readonly users$ = this.route.data.pipe(
    map((data) => data['users'] as User[]),
  );

  // Способ 2 — snapshot: разовое чтение; безопасно здесь — маршрут без
  // параметров, компонент не переиспользуется и данные не обновятся «под ногами»
  readonly stats = this.route.snapshot.data['stats'] as Stats;
}
