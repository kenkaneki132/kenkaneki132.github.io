import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseLabels, parseItems, interpret, group, toCSV, PRESETS } from './lib.js';

test('parseLabels splits on commas/newlines, trims and dedupes case-insensitively', () => {
  assert.deepEqual(parseLabels(' billing,  Bug  report\nbilling, feature request ,, BILLING'), ['billing', 'Bug report', 'feature request']);
});

test('parseItems keeps one item per non-empty line and truncates', () => {
  assert.deepEqual(parseItems('a\n\n  b  \r\nc'), ['a', 'b', 'c']);
  assert.equal(parseItems('x'.repeat(1000))[0].length, 600);
});

test('interpret ranks labels and flags confidence', () => {
  const r = interpret({ labels: ['bug', 'billing', 'praise'], scores: [0.1, 0.8, 0.1] });
  assert.equal(r.top, 'billing');
  assert.equal(r.confident, true);
  assert.deepEqual(r.ranked.map((x) => x.label), ['billing', 'bug', 'praise']);
});

test('interpret is not confident on close calls or low scores', () => {
  assert.equal(interpret({ labels: ['a', 'b'], scores: [0.52, 0.48] }).confident, false);
  assert.equal(interpret({ labels: ['a', 'b', 'c', 'd'], scores: [0.3, 0.25, 0.25, 0.2] }).confident, false);
});

test('group sends uncertain items to review', () => {
  const rows = [{ top: 'billing', confident: true, score: 0.9 }, { top: 'bug', confident: false, score: 0.4 }];
  const g = group(['refund please', 'meh'], rows);
  assert.deepEqual([...g.keys()], ['billing', 'Needs review']);
  assert.equal(g.get('Needs review')[0].text, 'meh');
});

test('toCSV quotes commas and quotes', () => {
  assert.equal(toCSV(['Hi, "there"'], [{ top: 'praise', score: 0.91234, confident: true }]), 'text,label,score,confident\n"Hi, ""there""",praise,0.912,true');
});

test('presets are well-formed', () => {
  for (const [name, p] of Object.entries(PRESETS)) {
    assert.ok(parseLabels(p.labels).length >= 2, name);
    assert.ok(parseItems(p.items).length >= 3, name);
  }
});
