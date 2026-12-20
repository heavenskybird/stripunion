import test from 'node:test';
import assert from 'node:assert/strict';
import { xDue } from '../social-outbox-x-due.mjs';

const now = Date.parse('2026-12-20T12:00:00Z');
const ev = (state, extra = {}) => ({ channel: 'x', state, ...extra });

test('due when a ready X event exists, cap and spacing are open', () => {
  assert.equal(xDue([ev('pending')], { now, cap: 3, minIntervalMinutes: 180 }).due, true);
});
test('not due without a ready X event (no provider requests wasted)', () => {
  assert.equal(xDue([ev('delivered', { last_attempt_at: '2026-12-19T01:00:00Z' })], { now, cap: 3, minIntervalMinutes: 180 }).due, false);
});
test('not due inside the spacing window', () => {
  const recent = ev('scheduled', { last_attempt_at: new Date(now - 60 * 60_000).toISOString() });
  assert.equal(xDue([recent, ev('pending')], { now, cap: 3, minIntervalMinutes: 180 }).due, false);
});
test('not due once the daily cap is used', () => {
  const used = [1, 2, 3].map(h => ev('delivered', { last_attempt_at: new Date(now - (4 + h * 3) * 3600_000 + 0).toISOString().replace(/^\d{4}-\d{2}-\d{2}/, '2026-12-20') }));
  assert.equal(xDue([...used, ev('pending')], { now, cap: 3, minIntervalMinutes: 45 }).due, false);
});
test('telegram events are ignored', () => {
  assert.equal(xDue([{ channel: 'telegram', state: 'pending' }], { now }).due, false);
});
