import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { User } from '../../core/user.service';

@Component({
  selector: 'app-user',
  imports: [RouterLink],
  templateUrl: './user-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserComponent {
  private readonly route = inject(ActivatedRoute);

  // Способ 3 — input binding: роутер сам кладёт resolve-данные в input
  // по имени ключа ('user'); при runGuardsAndResolvers input тоже обновляется
  readonly user = input.required<User>();

  // Индикатор перезапуска резолвера: время обновляется только при новом data
  readonly dataLoadedAt = toSignal(
    this.route.data.pipe(map(() => new Date().toLocaleTimeString())),
  );

  // Текущий таб — потоком из queryParamMap, обновляется при каждой смене ?tab=
  readonly tab = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('tab') ?? 'posts')),
    { initialValue: 'posts' },
  );
}
