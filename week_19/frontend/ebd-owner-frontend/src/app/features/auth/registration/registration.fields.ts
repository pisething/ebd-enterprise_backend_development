import { FormField } from '../../../shared/models/form-field';

export const registrationFields: readonly FormField[] = [
  { key: 'firstName', label: 'First name', required: true, max: 100 },
  { key: 'lastName', label: 'Last name', required: true, max: 100 },
  {
    key: 'countryCode',
    label: 'Country code',
    initial: '+855',
    required: true,
    pattern: '\\+[1-9]\\d{0,3}',
  },
  { key: 'phoneNumber', label: 'Phone number', required: true, pattern: '\\d{6,15}' },
  { key: 'email', label: 'Email', type: 'email', max: 150 },
  {
    key: 'password',
    label: 'Password (8–72, uppercase, lowercase, number)',
    type: 'password',
    required: true,
    pattern: '(?=.*[A-Z])(?=.*[a-z])(?=.*\\d).{8,72}',
  },
  { key: 'ownerType', label: 'Owner type', options: ['INDIVIDUAL', 'COMPANY'], required: true },
  { key: 'businessType', label: 'Business type', options: ['RESTAURANT', 'KTV'], required: true },
  { key: 'businessName', label: 'Business name', max: 150 },
  { key: 'telegram', label: 'Telegram', max: 80 },
];
