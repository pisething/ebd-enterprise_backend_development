import { Component, output } from '@angular/core';

@Component({
  selector: 'ebd-platform-overview',
  templateUrl: './overview.html',
  styleUrl: './overview.css',
})
export class PlatformOverviewComponent {
  readonly navigate = output<string>();
  protected readonly reviews = [
    {
      tab: 'Owner review',
      title: 'Owner verification',
      icon: 'ph-identification-card',
      description: 'Review applications, documents and verification decisions.',
    },
    {
      tab: 'Property review',
      title: 'Property review',
      icon: 'ph-buildings',
      description: 'Review restaurant and KTV locations and their approval status.',
    },
  ];
  protected readonly access = [
    {
      tab: 'Users',
      title: 'Platform users',
      icon: 'ph-users',
      description: 'Browse registered user accounts.',
    },
    {
      tab: 'Roles',
      title: 'Roles',
      icon: 'ph-shield-check',
      description: 'Inspect role definitions and scopes.',
    },
    {
      tab: 'Permissions',
      title: 'Permissions',
      icon: 'ph-key',
      description: 'View available permissions.',
    },
  ];
}
