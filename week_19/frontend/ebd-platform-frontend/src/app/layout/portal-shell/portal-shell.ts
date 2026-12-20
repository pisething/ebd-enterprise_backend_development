import { Component, computed, input, output, signal } from '@angular/core';
import { User } from '../../core/auth/auth.models';

const navigationIcons: Readonly<Record<string, string>> = {
  Overview: 'ph-squares-four',
  'Owner profile': 'ph-identification-card',
  Documents: 'ph-files',
  'Verification history': 'ph-clock-counter-clockwise',
  Properties: 'ph-buildings',
  'Owner review': 'ph-identification-card',
  'Property review': 'ph-buildings',
  Users: 'ph-users',
  Roles: 'ph-shield-check',
  Permissions: 'ph-key',
};

@Component({
  selector: 'ebd-shell',
  templateUrl: './portal-shell.html',
  styleUrl: './portal-shell.css',
})
export class PortalShellComponent {
  readonly title = input.required<string>();
  readonly user = input.required<User>();
  readonly tabs = input.required<readonly string[]>();
  readonly active = input.required<string>();
  readonly navigate = output<string>();
  readonly logout = output<void>();

  protected readonly menuOpen = signal(false);
  protected readonly initials = computed(
    () =>
      [this.user().firstName, this.user().lastName]
        .map((name) => name?.trim().charAt(0) ?? '')
        .join('')
        .toUpperCase() || '?',
  );
  protected readonly roleLabel = computed(() =>
    this.user().userType.replaceAll('_', ' ').toLowerCase(),
  );

  protected icon(tab: string): string {
    return 'ph ' + (navigationIcons[tab] ?? 'ph-circle');
  }

  protected toggleMenu(): void {
    this.menuOpen.update((value) => !value);
  }

  protected selectTab(tab: string): void {
    this.menuOpen.set(false);
    this.navigate.emit(tab);
  }
}
