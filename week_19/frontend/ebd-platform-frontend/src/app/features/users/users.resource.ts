import { ResourceDefinition } from '../../shared/models/resource-definition';

export const usersResource: ResourceDefinition = {
  title: 'Platform users',
  path: '/users',
  columns: ['username', 'firstName', 'lastName', 'userType', 'accountStatus'],
  paged: true,
  detail: true,
  readOnly: true,
};
