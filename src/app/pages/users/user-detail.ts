import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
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

  // Поток: data — Observable, переживает перезапуск резолвера
  readonly user = toSignal(this.route.data.pipe(map((data) => data['user'] as User)));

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
