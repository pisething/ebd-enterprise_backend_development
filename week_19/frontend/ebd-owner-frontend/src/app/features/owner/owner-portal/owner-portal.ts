import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { User } from '../../../core/auth/auth.models';
import { Row } from '../../../core/http/api.models';
import { errorMessage } from '../../../core/http/api-error';
import { PortalShellComponent } from '../../../layout/portal-shell/portal-shell';
import { ResourceWorkspaceComponent } from '../../../shared/components/resource-workspace/resource-workspace';
import { OwnerApiService } from '../owner-api.service';
import { OwnerOverviewComponent } from '../owner-overview/owner-overview';
import { OwnerProfileComponent } from '../owner-profile/owner-profile';
import { documentsResource } from '../documents/documents.resource';
import { verificationHistoryResource } from '../verification-history/verification-history.resource';
import { propertiesResource } from '../../properties/properties.resource';

@Component({
  selector: 'ebd-owner-portal',
  imports: [
    PortalShellComponent,
    ResourceWorkspaceComponent,
    OwnerOverviewComponent,
    OwnerProfileComponent,
  ],
  templateUrl: './owner-portal.html',
  styleUrl: './owner-portal.css',
})
export class OwnerPortalComponent implements OnInit {
  readonly user = input.required<User>();
  readonly logout = output<void>();
  private readonly api = inject(OwnerApiService);
  protected readonly tab = signal('Overview');
  protected readonly tabs = [
    'Overview',
    'Owner profile',
    'Documents',
    'Verification history',
    'Properties',
  ];
  protected readonly owner = signal<Row | null>(null);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly editable = computed(() =>
    ['DRAFT', 'REJECTED'].includes(String(this.owner()?.['verificationStatus'])),
  );
  protected readonly verified = computed(
    () => this.owner()?.['verificationStatus'] === 'VERIFIED' && this.owner()?.['active'] === true,
  );
  protected readonly documents = computed(() =>
    documentsResource(this.owner()?.id ?? '', this.editable()),
  );
  protected readonly history = computed(() => verificationHistoryResource(this.owner()?.id ?? ''));
  protected readonly properties = computed(() =>
    propertiesResource(this.owner()?.id ?? '', this.verified()),
  );

  ngOnInit(): void {
    void this.load();
  }

  protected async load(): Promise<void> {
    if (this.busy()) return;
    await this.run(async () => {
      this.owner.set(await this.api.getCurrent());
    });
  }

  protected async update(body: Record<string, unknown>): Promise<void> {
    const owner = this.owner();
    if (!owner || !this.editable() || this.busy()) return;
    await this.run(async () => {
      await this.api.update(owner.id, body);
      this.owner.set(await this.api.getCurrent());
    });
  }

  protected async submit(): Promise<void> {
    const owner = this.owner();
    if (!owner || !this.editable() || this.busy()) return;
    await this.run(async () => {
      await this.api.submit(owner.id);
      this.owner.set(await this.api.getCurrent());
    });
  }

  private async run(operation: () => Promise<void>): Promise<void> {
    this.busy.set(true);
    this.error.set('');
    try {
      await operation();
    } catch (error) {
      this.error.set(errorMessage(error));
    } finally {
      this.busy.set(false);
    }
  }
}
