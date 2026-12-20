import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../../../core/auth/auth.service';
import { errorMessage } from '../../../core/http/api-error';
import { DynamicFormComponent } from '../../../shared/components/dynamic-form/dynamic-form';
import { AuthLayoutComponent } from '../../../layout/auth-layout/auth-layout';
import { FormField } from '../../../shared/models/form-field';

@Component({
  selector: 'ebd-login',
  imports: [DynamicFormComponent, AuthLayoutComponent],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class LoginComponent {
  private readonly auth = inject(AuthService);

  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly fields: readonly FormField[] = [
    { key: 'username', label: 'Username', required: true },
    { key: 'password', label: 'Password', type: 'password', required: true },
    {
      key: 'userType',
      label: 'Account type',
      options: ['SYSTEM_ADMIN', 'PLATFORM_STAFF'],
      required: true,
    },
  ];

  protected async login(body: Record<string, unknown>): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    try {
      await this.auth.login(body, ['SYSTEM_ADMIN', 'PLATFORM_STAFF']);
    } catch (error) {
      this.error.set(errorMessage(error));
    } finally {
      this.busy.set(false);
    }
  }
}
