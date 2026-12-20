import { ResourceDefinition } from '../../../shared/models/resource-definition';

export function verificationHistoryResource(id: string): ResourceDefinition {
  return {
    title: 'Verification history',
    path: '/property-owners/' + id + '/verification-history',
    columns: ['oldStatus', 'newStatus', 'reason', 'reviewedAt'],
    readOnly: true,
  };
}
