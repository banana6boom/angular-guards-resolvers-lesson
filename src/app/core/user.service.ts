import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { delay, map, Observable } from 'rxjs';

export interface User {
  id: number;
  name: string;
}

export interface Stats {
  total: number;
  active: number;
}

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly usersUrl = '/users.json';
  private readonly statsUrl = '/stats.json';

  // delay(1500) — пауза загрузки должна быть видна на проекторе
  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.usersUrl).pipe(delay(1500));
  }

  getUser(id: string): Observable<User> {
    return this.getUsers().pipe(
      map((users) => {
        const user = users.find((u) => u.id === Number(id));
        if (!user) {
          throw new Error(`Пользователь ${id} не найден`);
        }
        return user;
      }),
    );
  }

  getStats(): Observable<Stats> {
    return this.http.get<Stats>(this.statsUrl).pipe(delay(1500));
  }
}
