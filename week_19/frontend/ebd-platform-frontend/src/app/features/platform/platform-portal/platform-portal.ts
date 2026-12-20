import { Component, input, output, signal } from '@angular/core';
import { User } from '../../../core/auth/auth.models';
import { PortalShellComponent } from '../../../layout/portal-shell/portal-shell';
import { ResourceWorkspaceComponent } from '../../../shared/components/resource-workspace/resource-workspace';
import { PlatformOverviewComponent } from '../overview/overview';
import { OwnerReviewPageComponent } from '../../owners/owner-review-page/owner-review-page';
import { propertiesResource } from '../../properties/properties.resource';
import { usersResource } from '../../users/users.resource';
import { rolesResource } from '../../access-control/roles.resource';
import { permissionsResource } from '../../access-control/permissions.resource';

@Component({
  selector: 'ebd-platform-portal',
  imports: [
    PortalShellComponent,
    ResourceWorkspaceComponent,
    PlatformOverviewComponent,
    OwnerReviewPageComponent,
  ],
  templateUrl: './platform-portal.html',
  styleUrl: './platform-portal.css',
})
export class PlatformPortalComponent {
  readonly user = input.required<User>();
  readonly logout = output<void>();
  protected readonly tab = signal('Overview');
  protected readonly tabs = [
    'Overview',
    'Owner review',
    'Property review',
    'Users',
    'Roles',
    'Permissions',
  ];
  protected readonly properties = propertiesResource;
  protected readonly users = usersResource;
  protected readonly roles = rolesResource;
  protected readonly permissions = permissionsResource;
}
