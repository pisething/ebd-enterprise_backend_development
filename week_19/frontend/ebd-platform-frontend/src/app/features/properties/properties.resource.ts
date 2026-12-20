import { ResourceDefinition } from '../../shared/models/resource-definition';

export const propertiesResource: ResourceDefinition = {
  title: 'Property review',
  path: '/properties',
  columns: ['name', 'businessType', 'provinceCode', 'status', 'active'],
  paged: true,
  detail: true,
  statuses: ['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'SUSPENDED'],
  readOnly: true,
};
