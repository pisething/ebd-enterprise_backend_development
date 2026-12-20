import { ResourceDefinition } from '../../../shared/models/resource-definition';
import { FormField } from '../../../shared/models/form-field';

const documentFields: readonly FormField[] = [
  { key: 'documentTypeCode', label: 'Document type code', required: true, max: 50 },
  { key: 'documentNumber', label: 'Document number', max: 100 },
  {
    key: 'mediaId',
    label: 'Existing media UUID',
    required: true,
    pattern: '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}',
  },
];

export function documentsResource(id: string, editable: boolean): ResourceDefinition {
  const path = '/property-owners/' + id + '/documents';
  return {
    title: 'Supporting documents',
    path,
    columns: ['documentTypeCode', 'documentNumber', 'mediaId', 'status'],
    fields: editable ? documentFields : undefined,
    readOnly: !editable,
    actions: editable ? [{ label: 'Delete document', method: 'DELETE', path: path + '/:id' }] : [],
  };
}
