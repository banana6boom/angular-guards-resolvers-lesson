import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { User, UserService } from '../../core/user.service';

@Component({
  selector: 'app-resolve',
  imports: [RouterLink],
  templateUrl: './resolve.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResolveComponent implements OnInit {
  private readonly userService = inject(UserService);

  readonly loading = signal(true);
  readonly users = signal<User[]>([]);

  // Загрузка в ngOnInit: страница появляется пустой, со спиннером.
  // Именно эту проблему решит resolve.
  ngOnInit(): void {
    this.userService.getUsers().subscribe((users) => {
      this.users.set(users);
      this.loading.set(false);
    });
  }
}
