import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-allowed',
  imports: [RouterLink],
  templateUrl: './not-allowed.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotAllowedComponent {}
