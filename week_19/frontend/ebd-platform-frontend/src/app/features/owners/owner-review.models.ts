export interface OwnerDocument {
  id: string;
  documentTypeCode: string;
  documentNumber: string | null;
  mediaId: string | null;
  status: string;
  rejectionReason: string | null;
  active: boolean;
  createdAt: string;
}

export interface OwnerVerificationHistory {
  id: string;
  oldStatus: string;
  newStatus: string;
  reason: string | null;
  reviewedBy: string;
  reviewedAt: string;
}

export type ReviewDecision = { type: 'verify' } | { type: 'reject'; reason: string };

export function canReviewOwner(status: unknown): boolean {
  return status === 'PENDING_REVIEW';
}

export function isValidRejectionReason(reason: string): boolean {
  const trimmed = reason.trim();
  return trimmed.length > 0 && trimmed.length <= 1000;
}

export function reviewRequest(ownerId: string, decision: ReviewDecision) {
  if (decision.type === 'reject' && !isValidRejectionReason(decision.reason)) {
    throw new Error('Enter a rejection reason of 1–1000 characters.');
  }
  return {
    path: '/property-owners/admin/' + encodeURIComponent(ownerId) + '/' + decision.type,
    body: decision.type === 'reject' ? { reason: decision.reason.trim() } : null,
  };
}
