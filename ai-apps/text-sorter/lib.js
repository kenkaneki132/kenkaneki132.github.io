// Text Sorter helpers: pure functions (tested in lib.test.js).

/** Parses "billing, bug report, feature request" (or one per line) into unique labels. */
export function parseLabels(input) {
  const seen = new Set();
  return input
    .split(/[,\n]/)
    .map((s) => s.trim().replace(/\s+/g, ' '))
    .filter((s) => s && !seen.has(s.toLowerCase()) && seen.add(s.toLowerCase()));
}

/** One item per non-empty line; very long lines are truncated for the model. */
export function parseItems(input, maxChars = 600) {
  return input.split(/\r?\n/).map((s) => s.trim()).filter(Boolean).map((s) => (s.length > maxChars ? s.slice(0, maxChars) : s));
}

/** Turns a zero-shot result ({labels, scores}) into {top, score, confident, ranked}. */
export function interpret(result, { minScore = 0.45, margin = 0.1 } = {}) {
  const ranked = result.labels.map((label, i) => ({ label, score: result.scores[i] })).sort((a, b) => b.score - a.score);
  const [first, second] = ranked;
  const confident = first.score >= minScore && (!second || first.score - second.score >= margin);
  return { top: first.label, score: first.score, confident, ranked };
}

/** Groups interpreted items by top label; uncertain ones go to "Needs review". */
export function group(items, rows, review = 'Needs review') {
  const g = new Map();
  rows.forEach((r, i) => {
    const key = r.confident ? r.top : review;
    if (!g.has(key)) g.set(key, []);
    g.get(key).push({ text: items[i], ...r });
  });
  return g;
}

const q = (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
export function toCSV(items, rows) {
  return ['text,label,score,confident', ...rows.map((r, i) => [q(items[i]), q(r.top), r.score.toFixed(3), r.confident].join(','))].join('\n');
}

export const PRESETS = {
  'Support inbox': {
    labels: 'billing, bug report, feature request, account access, praise',
    items: `I was charged twice for my subscription this month\nThe export button crashes the app on Android\nCould you add dark mode to the dashboard?\nI can't log in after resetting my password\nYour support team was amazing, thank you!\nPlease refund the duplicate payment\nIt would be great to schedule reports weekly`,
  },
  'Product reviews (sentiment)': {
    labels: 'positive, negative, mixed',
    items: `Battery lasts two days, absolutely love it\nStopped working after a week, very disappointed\nGreat screen but the speakers are weak\nBest purchase I made this year\nShipping took forever and the box was damaged`,
  },
  'News headlines': {
    labels: 'technology, sports, politics, business, health',
    items: `New chip promises twice the AI performance per watt\nLocal team clinches the championship in overtime\nSenate passes the infrastructure bill\nStartup raises $40M to expand into Europe\nStudy links daily walks to better sleep`,
  },
};
