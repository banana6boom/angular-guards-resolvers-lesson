import { ChangeDetectionStrategy, Component, HostListener, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { map, Observable, of } from 'rxjs';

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

  isAllowedToLeave(): boolean {
    return !this.form.dirty;
  }

  confirm(): Observable<boolean> {
    return of(window.confirm('Уйти без сохранения?'));
  }

  // canDeactivate не ловит закрытие вкладки и перезагрузку — для этого нужен beforeunload
  @HostListener('window:beforeunload', ['$event'])
  onBeforeUnload(event: BeforeUnloadEvent): void {
    if (!this.isAllowedToLeave()) {
      event.preventDefault();
    }
  }
}
