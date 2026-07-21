import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-can-activate',
  imports: [RouterLink, RouterOutlet],
  templateUrl: './can-activate.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CanActivateComponent {}
