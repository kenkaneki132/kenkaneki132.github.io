import { test } from 'node:test';
import assert from 'node:assert/strict';
import { labelColor, iou, clean, countLabels, describe, scaleBox, toCSV } from './lib.js';

const box = (xmin, ymin, xmax, ymax) => ({ xmin, ymin, xmax, ymax });
const det = (label, score, b) => ({ label, score, box: b });

test('labelColor is stable per label', () => {
  assert.equal(labelColor('cat'), labelColor('cat'));
  assert.notEqual(labelColor('cat'), labelColor('dog'));
});

test('iou', () => {
  assert.equal(iou(box(0, 0, 10, 10), box(0, 0, 10, 10)), 1);
  assert.equal(iou(box(0, 0, 10, 10), box(20, 20, 30, 30)), 0);
  assert.ok(Math.abs(iou(box(0, 0, 10, 10), box(5, 0, 15, 10)) - 50 / 150) < 1e-9);
});

test('clean filters low scores and suppresses same-label duplicates only', () => {
  const out = clean([
    det('cat', 0.99, box(0, 0, 100, 100)),
    det('cat', 0.95, box(2, 2, 100, 100)),     // duplicate of the first cat
    det('remote', 0.97, box(5, 5, 95, 95)),    // overlaps, but a different label → kept
    det('dog', 0.3, box(0, 0, 50, 50)),        // below threshold
  ]);
  assert.deepEqual(out.map((d) => d.label), ['cat', 'remote']);
});

test('countLabels + describe', () => {
  const counts = countLabels([det('person', 1, box(0, 0, 1, 1)), det('person', 1, box(0, 0, 1, 1)), det('dog', 1, box(0, 0, 1, 1)), det('apple', 1, box(0, 0, 1, 1))]);
  assert.deepEqual(counts, [{ label: 'person', count: 2 }, { label: 'apple', count: 1 }, { label: 'dog', count: 1 }]);
  assert.equal(describe(counts), 'Found 2 people, an apple and a dog.');
  assert.equal(describe([{ label: 'bus', count: 3 }]), 'Found 3 buses.');
  assert.match(describe([]), /No objects/);
});

test('scaleBox maps source pixels to the display size', () => {
  assert.deepEqual(scaleBox(box(100, 50, 300, 150), { width: 1000, height: 500 }, { width: 500, height: 250 }), { x: 50, y: 25, w: 100, h: 50 });
});

test('toCSV', () => {
  assert.equal(toCSV([det('cat', 0.98765, box(1.2, 2.6, 3, 4))]), 'label,score,xmin,ymin,xmax,ymax\ncat,0.988,1,3,3,4');
});
