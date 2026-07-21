import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-can-activate-child',
  templateUrl: './can-activate-child.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CanActivateChildComponent {}
