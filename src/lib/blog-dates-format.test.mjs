import assert from 'node:assert/strict';
import test from 'node:test';
import { formatPostDate, formatUpdatedDate } from './blog-dates-format.ts';

test('a post changed on a later day shows its updated date', () => {
  assert.equal(formatPostDate('2026-06-14T09:00:00Z'), 'June 14, 2026');
  assert.equal(formatUpdatedDate('2026-06-14T09:00:00Z', '2026-12-22T11:22:36Z'), 'December 22, 2026');
});

test('no updated date without a real later change', () => {
  assert.equal(formatUpdatedDate('2026-06-14T09:00:00Z', '2026-06-14T18:00:00Z'), null);
  assert.equal(formatUpdatedDate('2026-06-14T09:00:00Z', '2026-06-01T09:00:00Z'), null);
  assert.equal(formatUpdatedDate('2026-06-14T09:00:00Z', null), null);
  assert.equal(formatUpdatedDate(null, '2026-12-22T11:22:36Z'), null);
  assert.equal(formatUpdatedDate('2026-06-14T09:00:00Z', 'not a date'), null);
});
