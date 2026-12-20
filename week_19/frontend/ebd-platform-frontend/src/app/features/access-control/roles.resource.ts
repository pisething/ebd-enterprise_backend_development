import { ResourceDefinition } from '../../shared/models/resource-definition';

export const rolesResource: ResourceDefinition = {
  title: 'Roles',
  path: '/access-control/roles',
  columns: ['code', 'name', 'roleType', 'scopeType', 'active'],

  readOnly: true,
};
