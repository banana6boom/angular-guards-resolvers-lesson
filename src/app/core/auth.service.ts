import { Injectable, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';

export type Role = 'Admin' | 'Manager' | 'User';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly authenticated = signal(false);
  private readonly authenticated$ = toObservable(this.authenticated);

  readonly role = signal<Role>('User');

  isLoggedIn(): boolean {
    return this.authenticated();
  }

  isAuthenticated(): Observable<boolean> {
    return this.authenticated$;
  }

  getRole(): Role {
    return this.role();
  }

  login(): void {
    this.authenticated.set(true);
  }

  logout(): void {
    this.authenticated.set(false);
  }
}
