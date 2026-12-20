import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resourceListPath } from '../src/app/shared/utils/resource-query.ts';

test('unpaged resources retain their original path', () => {
  assert.equal(
    resourceListPath('/access-control/roles', false, 3, 'admin', 'ACTIVE'),
    '/access-control/roles',
  );
});

test('paged resources include the page and size', () => {
  assert.equal(resourceListPath('/properties', true, 2, '', ''), '/properties?page=2&size=20');
});

test('search and status are encoded and preserved with pagination', () => {
  const result = resourceListPath('/properties', true, 1, 'KTV & restaurant', 'PENDING_APPROVAL');
  const url = new URL(result, 'https://example.test');
  assert.equal(url.pathname, '/properties');
  assert.equal(url.searchParams.get('page'), '1');
  assert.equal(url.searchParams.get('keyword'), 'KTV & restaurant');
  assert.equal(url.searchParams.get('status'), 'PENDING_APPROVAL');
});
