import { FormField } from '../../../shared/models/form-field';
import { fieldLabel } from '../../../shared/utils/display-format';

export const ownerFields: readonly FormField[] = [
  { key: 'ownerType', label: 'Owner type', options: ['INDIVIDUAL', 'COMPANY'], required: true },
  { key: 'displayName', label: 'Display name', required: true, max: 150 },
  ...[
    'businessName',
    'businessRegistrationNumber',
    'taxNumber',
    'phoneNumber',
    'email',
    'telegram',
  ].map((key) => ({ key, label: fieldLabel(key), type: key === 'email' ? 'email' : 'text' })),
];
