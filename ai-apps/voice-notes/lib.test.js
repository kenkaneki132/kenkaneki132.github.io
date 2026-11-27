import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sentences, keywords, summarize, actionItems, formatTime, toMarkdown } from './lib.js';

const MEETING = `Okay so quick update on the launch. The payment service is stable after the Redis change. We need to finish the load test by Friday.
Latency dropped a lot after caching. I'll email the vendor about the API limits tomorrow. Marketing wants the launch date confirmed.
Let's schedule a review with the platform team next week. Is the dashboard ready? Remember to update the runbook for the payment service.`;

test('sentences splits on terminal punctuation and drops fragments', () => {
  const s = sentences('Hello there friend. Ok. This is a test! Is it working well?');
  assert.deepEqual(s, ['Hello there friend.', 'This is a test!', 'Is it working well?']);
});

test('keywords ignores stop words and is deterministic', () => {
  const k = keywords(MEETING, 3).map((x) => x.word);
  assert.ok(k.includes('payment'));
  assert.ok(k.includes('service'));
  assert.deepEqual(keywords(MEETING, 3), keywords(MEETING, 3));
  assert.ok(!keywords(MEETING, 50).some((x) => ['the', 'and', 'okay'].includes(x.word)));
});

test('summarize returns n sentences in original order', () => {
  const s = summarize(MEETING, 3);
  assert.equal(s.length, 3);
  const all = sentences(MEETING);
  const idx = s.map((x) => all.indexOf(x));
  assert.deepEqual(idx, [...idx].sort((a, b) => a - b));
});

test('summarize returns everything for short texts', () => {
  assert.deepEqual(summarize('One two three four. Five six seven eight.', 3), ['One two three four.', 'Five six seven eight.']);
});

test('actionItems finds commitments with due dates and skips questions', () => {
  const items = actionItems(MEETING);
  const texts = items.map((i) => i.text);
  assert.ok(texts.some((t) => t.startsWith('We need to finish the load test')));
  assert.ok(texts.some((t) => t.startsWith("I'll email the vendor")));
  assert.ok(texts.some((t) => t.startsWith("Let's schedule a review")));
  assert.ok(texts.some((t) => t.startsWith('Remember to update the runbook')));
  assert.ok(!texts.some((t) => t.includes('dashboard ready')));
  assert.equal(items.find((i) => i.text.includes('load test')).due, 'by Friday');
  assert.equal(items.find((i) => i.text.includes('vendor')).due, 'tomorrow');
  assert.equal(items.find((i) => i.text.includes('platform team')).due, 'next week');
});

test('actionItems strips filler openers', () => {
  assert.equal(actionItems('So we need to ship the fix today.')[0].text, 'we need to ship the fix today.');
});

test('formatTime', () => {
  assert.equal(formatTime(0), '00:00');
  assert.equal(formatTime(75.4), '01:15');
  assert.equal(formatTime(null), '--:--');
});

test('toMarkdown has summary, tasks, keywords and timestamped transcript', () => {
  const md = toMarkdown({ title: 'Standup', transcript: MEETING, chunks: [{ timestamp: [0, 4], text: ' Okay so quick update' }, { timestamp: [64, 70], text: 'Remember to update' }], date: new Date('2026-11-26T10:00:00Z') });
  assert.match(md, /^# Standup/);
  assert.match(md, /## Action items\n- \[ \] /);
  assert.match(md, /\*\*\[01:04\]\*\* Remember to update/);
  assert.match(md, /2026-11-26 10:00/);
});
