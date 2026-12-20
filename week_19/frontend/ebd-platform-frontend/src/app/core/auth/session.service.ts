import { Injectable, signal } from '@angular/core';
import { LoginResponse } from './auth.models';

@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly session = signal<LoginResponse | null>(null);
  readonly current = this.session.asReadonly();

  start(session: LoginResponse): void {
    this.session.set(session);
  }

  clear(): void {
    this.session.set(null);
  }
}
