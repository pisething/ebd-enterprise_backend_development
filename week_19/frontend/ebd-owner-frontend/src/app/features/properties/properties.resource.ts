import { ResourceDefinition } from '../../shared/models/resource-definition';
import { propertyFields } from './property.fields';

export function propertiesResource(ownerId: string, verified: boolean): ResourceDefinition {
  const path = '/properties';
  return {
    title: 'My properties',
    path: path + '/owner/' + ownerId,
    createPath: path,
    columns: ['name', 'businessType', 'provinceCode', 'status', 'active'],
    paged: true,
    detail: true,
    statuses: ['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'SUSPENDED'],
    fields: verified ? propertyFields : undefined,
    actions: [
      {
        label: 'Submit for approval',
        method: 'PATCH',
        path: path + '/:id/submit',
        states: ['DRAFT', 'REJECTED'],
      },
      { label: 'Activate', method: 'PATCH', path: path + '/:id/activate' },
      { label: 'Deactivate', method: 'PATCH', path: path + '/:id/deactivate' },
    ],
  };
}
