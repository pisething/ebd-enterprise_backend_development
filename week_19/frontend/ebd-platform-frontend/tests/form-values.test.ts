import assert from 'node:assert/strict';
import { test } from 'node:test';
import { initialFormValues, serializeFormValues } from '../src/app/shared/utils/form-values.ts';
import type { FormField } from '../src/app/shared/models/form-field.ts';

const fields: readonly FormField[] = [
  { key: 'countryCode', label: 'Country code', initial: '+855' },
  { key: 'latitude', label: 'Latitude', type: 'number' },
  { key: 'galleryMediaIds', label: 'Gallery', type: 'uuid-list' },
  { key: 'description', label: 'Description' },
];

test('existing data overrides defaults and retains a numeric zero', () => {
  assert.deepEqual(initialFormValues(fields, { latitude: 0, galleryMediaIds: ['a', 'b'] }), {
    countryCode: '+855',
    latitude: '0',
    galleryMediaIds: 'a,b',
    description: '',
  });
});

test('form serialization preserves API types and maps blanks to null', () => {
  assert.deepEqual(
    serializeFormValues(fields, {
      countryCode: '+855',
      latitude: '0.25',
      galleryMediaIds: 'a, , b,',
      description: '',
    }),
    { countryCode: '+855', latitude: 0.25, galleryMediaIds: ['a', 'b'], description: null },
  );
});

test('missing values become null and unexpected keys are not submitted', () => {
  assert.deepEqual(serializeFormValues(fields, { unexpected: 'not a field' }), {
    countryCode: null,
    latitude: null,
    galleryMediaIds: null,
    description: null,
  });
});
