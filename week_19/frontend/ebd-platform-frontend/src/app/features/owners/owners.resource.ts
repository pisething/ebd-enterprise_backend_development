import { ResourceDefinition } from '../../shared/models/resource-definition';

export const ownersResource: ResourceDefinition = {
  title: 'Owner review',
  description: 'Review business owner applications and record verification decisions.',
  detailLabel: 'Review',
  path: '/property-owners',
  columns: ['displayName', 'businessName', 'ownerType', 'verificationStatus', 'active'],
  paged: true,
  detail: true,
  statusKey: 'verificationStatus',
  statuses: ['DRAFT', 'PENDING_REVIEW', 'VERIFIED', 'REJECTED', 'SUSPENDED'],
  readOnly: true,
};
