import { Injectable, inject } from '@angular/core';
import { ApiService } from '../../core/http/api.service';
import {
  OwnerDocument,
  OwnerVerificationHistory,
  ReviewDecision,
  reviewRequest,
} from './owner-review.models';

@Injectable({ providedIn: 'root' })
export class OwnerReviewApiService {
  private readonly api = inject(ApiService);

  documents(ownerId: string): Promise<OwnerDocument[]> {
    return this.api.get('/property-owners/' + encodeURIComponent(ownerId) + '/documents');
  }

  history(ownerId: string): Promise<OwnerVerificationHistory[]> {
    return this.api.get(
      '/property-owners/' + encodeURIComponent(ownerId) + '/verification-history',
    );
  }

  decide(ownerId: string, decision: ReviewDecision): Promise<void> {
    const request = reviewRequest(ownerId, decision);
    return this.api.send('PATCH', request.path, request.body);
  }
}
