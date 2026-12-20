import { Component, computed, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { isValidRejectionReason, ReviewDecision } from '../owner-review.models';

@Component({
  selector: 'ebd-owner-review-decision',
  imports: [FormsModule],
  templateUrl: './owner-review-decision.html',
  styleUrl: './owner-review-decision.css',
})
export class OwnerReviewDecisionComponent {
  readonly busy = input(false);
  readonly disabled = input(false);
  readonly decided = output<ReviewDecision>();
  protected readonly selected = signal<'verify' | 'reject' | null>(null);
  protected readonly reason = signal('');
  protected readonly canConfirm = computed(
    () =>
      !this.busy() &&
      !this.disabled() &&
      (this.selected() === 'verify' ||
        (this.selected() === 'reject' && isValidRejectionReason(this.reason()))),
  );

  protected choose(decision: 'verify' | 'reject'): void {
    this.selected.set(decision);
    this.reason.set('');
  }

  protected cancel(): void {
    this.selected.set(null);
    this.reason.set('');
  }

  protected confirm(): void {
    if (!this.canConfirm()) return;
    this.decided.emit(
      this.selected() === 'verify'
        ? { type: 'verify' }
        : { type: 'reject', reason: this.reason().trim() },
    );
  }
}
