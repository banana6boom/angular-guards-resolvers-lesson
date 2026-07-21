import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-user-dashboard',
  templateUrl: './user-dashboard.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserDashboardComponent {}
