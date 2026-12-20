// Cheap local check: is a native X post actually allowed right now?
// Buffer reconciliation costs several provider requests, so it must only run
// when the worker could really send (cap + spacing open + a ready X event).
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const SENT = ['scheduled', 'delivered', 'reconcile_required'];

export function dayKey(value, timeZone) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}

export function xDue(events, { now = Date.now(), cap = 1, minIntervalMinutes = 1440, timeZone = 'Asia/Shanghai' } = {}) {
  const x = events.filter(event => event.channel === 'x');
  const today = dayKey(now, timeZone);
  const usedToday = x.filter(event => SENT.includes(event.state) &&
    (dayKey(event.provider_due_at, timeZone) === today || dayKey(event.last_attempt_at, timeZone) === today)).length;
  const latest = x.filter(event => SENT.includes(event.state))
    .map(event => new Date(event.last_attempt_at || event.updated_at || 0).getTime())
    .filter(Number.isFinite).reduce((max, value) => Math.max(max, value), 0);
  const spacingOpen = !latest || now - latest >= minIntervalMinutes * 60_000;
  const ready = x.some(event => ['pending', 'retryable'].includes(event.state) &&
    (!event.next_attempt_at || new Date(event.next_attempt_at).getTime() <= now));
  return { due: ready && spacingOpen && usedToday < cap, ready, spacingOpen, usedToday, cap };
}

async function main() {
  const dir = 'ops/social-outbox/events';
  const events = [];
  for (const name of (await fs.readdir(dir).catch(() => [])).filter(n => n.endsWith('.json'))) {
    events.push(JSON.parse(await fs.readFile(path.join(dir, name), 'utf8')));
  }
  const result = xDue(events, {
    cap: Number(process.env.SOCIAL_OUTBOX_X_DAILY_CAP || 3),
    minIntervalMinutes: Number(process.env.SOCIAL_OUTBOX_X_MIN_INTERVAL_MINUTES || 180),
    timeZone: process.env.SOCIAL_OUTBOX_TIMEZONE || 'Asia/Shanghai'
  });
  console.log('SOCIAL_OUTBOX_X_DUE ' + JSON.stringify(result));
  if (process.env.GITHUB_OUTPUT) await fs.appendFile(process.env.GITHUB_OUTPUT, `x_due=${result.due}\n`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
