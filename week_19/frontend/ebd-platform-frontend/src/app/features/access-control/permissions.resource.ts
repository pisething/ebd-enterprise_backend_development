import { ResourceDefinition } from '../../shared/models/resource-definition';

export const permissionsResource: ResourceDefinition = {
  title: 'Permissions',
  path: '/access-control/permissions',
  columns: ['code', 'name', 'module', 'active'],

  readOnly: true,
};
