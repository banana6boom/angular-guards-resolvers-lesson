import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { User, UserService } from '../../core/user.service';

@Component({
  selector: 'app-user',
  imports: [RouterLink],
  templateUrl: './user-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly userService = inject(UserService);

  readonly loading = signal(true);
  readonly user = signal<User | undefined>(undefined);

  // Текущий таб — потоком из queryParamMap, обновляется при каждой смене ?tab=
  readonly tab = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('tab') ?? 'posts')),
    { initialValue: 'posts' },
  );

  ngOnInit(): void {
    this.userService.getUser(this.route.snapshot.paramMap.get('id') ?? '').subscribe((user) => {
      this.user.set(user);
      this.loading.set(false);
    });
  }
}
