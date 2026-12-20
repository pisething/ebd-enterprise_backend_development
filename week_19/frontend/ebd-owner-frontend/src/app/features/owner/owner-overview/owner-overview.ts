import { Component, computed, input, output } from '@angular/core';
import { Row } from '../../../core/http/api.models';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge';

@Component({
  selector: 'ebd-owner-overview',
  imports: [StatusBadgeComponent],
  templateUrl: './owner-overview.html',
  styleUrl: './owner-overview.css',
})
export class OwnerOverviewComponent {
  readonly owner = input.required<Row>();
  readonly verified = input.required<boolean>();
  readonly busy = input(false);
  readonly profileRequested = output<void>();
  readonly documentsRequested = output<void>();
  readonly propertiesRequested = output<void>();
  readonly refreshRequested = output<void>();

  protected readonly verificationMessage = computed(() => {
    if (this.verified())
      return 'Your account is verified. You can create properties and submit them for approval.';
    const status = this.owner()['verificationStatus'];
    if (status === 'PENDING_REVIEW')
      return 'Your supporting information is awaiting platform review.';
    if (status === 'REJECTED')
      return 'Review the rejection reason, update your information and submit again.';
    if (status === 'SUSPENDED')
      return 'Your owner account is suspended. Property creation is unavailable.';
    if (status === 'VERIFIED')
      return 'The owner is verified but not active. Property creation is unavailable.';
    return 'Complete your owner profile and supporting documents, then submit for verification.';
  });
}
