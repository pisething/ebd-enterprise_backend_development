import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cellText, fieldLabel, isStatusField } from '../src/app/shared/utils/display-format.ts';

test('display formatting handles null, booleans, numbers and structured values', () => {
  assert.equal(cellText(null), '—');
  assert.equal(cellText(false), 'false');
  assert.equal(cellText(0), '0');
  assert.equal(cellText(['a', 'b']), '["a","b"]');
  assert.equal(fieldLabel('businessType'), 'Business type');
});

test('status rendering is restricted to status fields and active flags', () => {
  assert.equal(isStatusField('verificationStatus'), true);
  assert.equal(isStatusField('active'), true);
  assert.equal(isStatusField('businessName'), false);
  assert.equal(fieldLabel('thumbnailMediaId'), 'Thumbnail media ID');
});
