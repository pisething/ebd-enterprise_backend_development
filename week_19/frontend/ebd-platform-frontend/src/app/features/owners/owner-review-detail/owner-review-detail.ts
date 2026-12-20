import { DatePipe } from '@angular/common';
import {
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { Row } from '../../../core/http/api.models';
import { errorMessage } from '../../../core/http/api-error';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge';
import { cellText, fieldLabel } from '../../../shared/utils/display-format';
import { OwnerReviewApiService } from '../owner-review-api.service';
import {
  canReviewOwner,
  OwnerDocument,
  OwnerVerificationHistory,
  ReviewDecision,
} from '../owner-review.models';
import { OwnerReviewDecisionComponent } from '../owner-review-decision/owner-review-decision';

@Component({
  selector: 'ebd-owner-review-detail',
  imports: [DatePipe, StatusBadgeComponent, OwnerReviewDecisionComponent],
  templateUrl: './owner-review-detail.html',
  styleUrl: './owner-review-detail.css',
})
export class OwnerReviewDetailComponent {
  readonly owner = input.required<Row>();
  readonly closed = output<void>();
  readonly decided = output<string>();
  private readonly api = inject(OwnerReviewApiService);
  protected readonly documents = signal<OwnerDocument[]>([]);
  protected readonly history = signal<OwnerVerificationHistory[]>([]);
  protected readonly loading = signal(true);
  protected readonly loadError = signal('');
  protected readonly decisionError = signal('');
  protected readonly submitting = signal(false);
  protected readonly pending = computed(() => canReviewOwner(this.owner()['verificationStatus']));
  protected readonly text = cellText;
  protected readonly label = fieldLabel;
  protected readonly profileFields = [
    'ownerType',
    'businessName',
    'businessRegistrationNumber',
    'taxNumber',
    'email',
    'phoneNumber',
    'telegram',
    'userId',
  ];
  private generation = 0;
  constructor() {
    effect(() => {
      const id = this.owner().id;
      untracked(() => void this.loadEvidence(id));
    });
  }

  protected async loadEvidence(ownerId = this.owner().id): Promise<void> {
    const generation = ++this.generation;
    this.loading.set(true);
    this.loadError.set('');
    this.documents.set([]);
    this.history.set([]);
    try {
      const [documents, history] = await Promise.all([
        this.api.documents(ownerId),
        this.api.history(ownerId),
      ]);
      if (generation !== this.generation) return;
      this.documents.set(documents);
      this.history.set(history);
    } catch (error) {
      if (generation === this.generation) this.loadError.set(errorMessage(error));
    } finally {
      if (generation === this.generation) this.loading.set(false);
    }
  }

  protected async decide(decision: ReviewDecision): Promise<void> {
    if (!this.pending() || this.loading() || this.loadError() || this.submitting()) return;
    const ownerId = this.owner().id;
    const generation = this.generation;
    this.submitting.set(true);
    this.decisionError.set('');
    try {
      await this.api.decide(ownerId, decision);
      if (generation === this.generation) {
        this.decided.emit(
          decision.type === 'verify'
            ? 'Owner approved successfully.'
            : 'Owner application rejected.',
        );
      }
    } catch (error) {
      if (generation === this.generation) this.decisionError.set(errorMessage(error));
    } finally {
      if (generation === this.generation) this.submitting.set(false);
    }
  }
}
