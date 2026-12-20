import { Component, inject, signal } from '@angular/core';
import { SessionService } from './core/auth/session.service';
import { LoginComponent } from './features/auth/login/login';
import { RegistrationComponent } from './features/auth/registration/registration';
import { OwnerPortalComponent } from './features/owner/owner-portal/owner-portal';

@Component({
  selector: 'ebd-root',
  imports: [LoginComponent, RegistrationComponent, OwnerPortalComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly session = inject(SessionService);
  protected readonly registering = signal(false);
  protected readonly registered = signal(false);

  protected registrationCompleted(): void {
    this.registered.set(true);
    this.registering.set(false);
  }

  protected logout(): void {
    this.session.clear();
    this.registered.set(false);
  }
}
