import { Component, inject, output, signal } from '@angular/core';
import { ApiService } from '../../../core/http/api.service';
import { errorMessage } from '../../../core/http/api-error';
import { DynamicFormComponent } from '../../../shared/components/dynamic-form/dynamic-form';
import { AuthLayoutComponent } from '../../../layout/auth-layout/auth-layout';
import { registrationFields } from './registration.fields';

@Component({
  selector: 'ebd-registration',
  imports: [DynamicFormComponent, AuthLayoutComponent],
  templateUrl: './registration.html',
  styleUrl: './registration.css',
})
export class RegistrationComponent {
  readonly completed = output<void>();
  readonly cancelled = output<void>();
  private readonly api = inject(ApiService);
  protected readonly fields = registrationFields;
  protected readonly busy = signal(false);
  protected readonly error = signal('');

  protected async register(body: Record<string, unknown>): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    try {
      await this.api.send('POST', '/users/register/business-owner', body);
      this.completed.emit();
    } catch (error) {
      this.error.set(errorMessage(error));
    } finally {
      this.busy.set(false);
    }
  }
}
