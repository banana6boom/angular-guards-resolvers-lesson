import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { User } from '../../core/user.service';

@Component({
  selector: 'app-resolve',
  imports: [RouterLink, AsyncPipe],
  templateUrl: './resolve.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResolveComponent {
  private readonly route = inject(ActivatedRoute);

  // Поток: data — Observable, переживает перезапуск резолвера
  readonly users$ = this.route.data.pipe(
    map((data) => data['users'] as User[]),
  );
}
