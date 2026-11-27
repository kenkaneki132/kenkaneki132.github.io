// Lens helpers: pure functions for detection post-processing (tested in lib.test.js).

/** Stable color per label (same label → same color across runs). */
export function labelColor(label) {
  let h = 0;
  for (const ch of label) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return `hsl(${h % 360} 85% 55%)`;
}

const area = (b) => Math.max(0, b.xmax - b.xmin) * Math.max(0, b.ymax - b.ymin);
export function iou(a, b) {
  const inter = area({ xmin: Math.max(a.xmin, b.xmin), ymin: Math.max(a.ymin, b.ymin), xmax: Math.min(a.xmax, b.xmax), ymax: Math.min(a.ymax, b.ymax) });
  const u = area(a) + area(b) - inter;
  return u > 0 ? inter / u : 0;
}

/** Filters by confidence and removes same-label duplicates (non-max suppression). */
export function clean(detections, { threshold = 0.6, iouThreshold = 0.5 } = {}) {
  const kept = [];
  for (const d of [...detections].filter((d) => d.score >= threshold).sort((a, b) => b.score - a.score)) {
    if (!kept.some((k) => k.label === d.label && iou(k.box, d.box) > iouThreshold)) kept.push(d);
  }
  return kept;
}

/** Counts per label, most frequent first. */
export function countLabels(detections) {
  const m = new Map();
  for (const d of detections) m.set(d.label, (m.get(d.label) || 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([label, count]) => ({ label, count }));
}

/** Human-readable scene description: "2 people, a dog and a bicycle". */
export function describe(counts) {
  if (!counts.length) return 'No objects detected above the confidence threshold.';
  const plural = (w, n) => (n === 1 ? (/^[aeiou]/i.test(w) ? `an ${w}` : `a ${w}`) : `${n} ${w === 'person' ? 'people' : /(s|x|ch|sh)$/.test(w) ? `${w}es` : `${w}s`}`);
  const parts = counts.map((c) => plural(c.label, c.count));
  return parts.length === 1 ? `Found ${parts[0]}.` : `Found ${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}.`;
}

/** Scales a pixel box from the source image to a displayed canvas size. */
export function scaleBox(box, from, to) {
  const sx = to.width / from.width, sy = to.height / from.height;
  return { x: box.xmin * sx, y: box.ymin * sy, w: (box.xmax - box.xmin) * sx, h: (box.ymax - box.ymin) * sy };
}

export function toCSV(detections) {
  return ['label,score,xmin,ymin,xmax,ymax', ...detections.map((d) => [d.label, d.score.toFixed(3), ...['xmin', 'ymin', 'xmax', 'ymax'].map((k) => Math.round(d.box[k]))].join(','))].join('\n');
}
