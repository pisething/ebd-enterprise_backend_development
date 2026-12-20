import { Component } from '@angular/core';
import { ResourceWorkspaceComponent } from '../../../shared/components/resource-workspace/resource-workspace';
import { OwnerReviewDetailComponent } from '../owner-review-detail/owner-review-detail';
import { ownersResource } from '../owners.resource';

@Component({
  selector: 'ebd-owner-review-page',
  imports: [ResourceWorkspaceComponent, OwnerReviewDetailComponent],
  templateUrl: './owner-review-page.html',
  styleUrl: './owner-review-page.css',
})
export class OwnerReviewPageComponent {
  protected readonly resource = ownersResource;
}
