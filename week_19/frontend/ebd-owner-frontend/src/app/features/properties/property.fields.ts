import { FormField } from '../../shared/models/form-field';
import { fieldLabel } from '../../shared/utils/display-format';

export const propertyFields: readonly FormField[] = [
  { key: 'name', label: 'Property name', required: true, max: 150 },
  { key: 'businessType', label: 'Business type', options: ['RESTAURANT', 'KTV'], required: true },
  ...[
    'description',
    'phoneNumber',
    'email',
    'telegram',
    'facebookPage',
    'provinceCode',
    'districtCode',
    'communeCode',
    'villageCode',
    'streetAddress',
    'latitude',
    'longitude',
    'thumbnailMediaId',
    'galleryMediaIds',
  ].map((key) => ({
    key,
    label: fieldLabel(key),
    required: ['provinceCode', 'districtCode'].includes(key),
    type: ['latitude', 'longitude'].includes(key)
      ? 'number'
      : key === 'galleryMediaIds'
        ? 'uuid-list'
        : key === 'email'
          ? 'email'
          : 'text',
  })),
];
