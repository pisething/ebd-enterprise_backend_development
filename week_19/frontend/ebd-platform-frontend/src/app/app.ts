import { Component, inject } from '@angular/core';
import { SessionService } from './core/auth/session.service';
import { LoginComponent } from './features/auth/login/login';
import { PlatformPortalComponent } from './features/platform/platform-portal/platform-portal';

@Component({
  selector: 'ebd-root',
  imports: [LoginComponent, PlatformPortalComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly session = inject(SessionService);
}
