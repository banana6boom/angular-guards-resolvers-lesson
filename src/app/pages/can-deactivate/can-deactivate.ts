import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { map } from 'rxjs';

@Component({
  selector: 'app-can-deactivate',
  imports: [ReactiveFormsModule],
  templateUrl: './can-deactivate.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CanDeactivateComponent {
  private readonly fb = inject(NonNullableFormBuilder);

  readonly form = this.fb.group({ name: '', email: '' });

  readonly dirty = toSignal(this.form.events.pipe(map(() => this.form.dirty)), {
    initialValue: false,
  });

  save(): void {
    this.form.markAsPristine();
  }
}
