import { Injectable, inject } from '@angular/core';
import { ApiService } from '../http/api.service';
import { LoginResponse } from './auth.models';
import { SessionService } from './session.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly session = inject(SessionService);

  async login(body: Record<string, unknown>, allowedTypes: readonly string[]): Promise<void> {
    const result = await this.api.send<LoginResponse>('POST', '/users/auth/login', body);
    if (!allowedTypes.includes(result.user.userType)) {
      throw new Error('Account is not eligible for this portal.');
    }
    this.session.start(result);
  }
}
