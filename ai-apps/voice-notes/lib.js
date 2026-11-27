// Voice Notes text processing: pure functions (tested in lib.test.js).

const STOP = new Set(('a an the and or but if then so of to in on at by for with from as is are was were be been being it its ' +
  'this that these those i you he she we they me him her us them my your our their mine yours do does did done have has had ' +
  'not no yes just very really also can could would should will shall may might must about into over under again more most ' +
  'some any all each other such only own same than too s t now um uh like okay ok yeah gonna wanna got get going go know think ' +
  'what which who whom when where why how there here out up down off one two three lot thing things kind sort ' +
  'after before because while still even well back way much many make made said say says then them than once ever around through').split(/\s+/));

/** Splits a transcript into sentences. */
export function sentences(text) {
  return text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"'])/)
    .map((s) => s.trim())
    .filter((s) => s.split(' ').length >= 3);
}

export const words = (s) => (s.toLowerCase().match(/[a-z][a-z'-]+/g) || []).filter((w) => !STOP.has(w) && w.length > 2);

/** Top keywords by frequency (ties broken alphabetically for determinism). */
export function keywords(text, k = 8) {
  const freq = new Map();
  for (const w of words(text)) freq.set(w, (freq.get(w) || 0) + 1);
  return [...freq.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, k).map(([w, n]) => ({ word: w, count: n }));
}

/** Extractive summary: top-n sentences by normalized keyword weight, returned in original order. */
export function summarize(text, n = 3) {
  const sents = sentences(text);
  if (sents.length <= n) return sents;
  const freq = new Map();
  for (const w of words(text)) freq.set(w, (freq.get(w) || 0) + 1);
  const max = Math.max(...freq.values());
  const scored = sents.map((s, i) => {
    const ws = words(s);
    const score = ws.reduce((a, w) => a + (freq.get(w) || 0) / max, 0) / Math.sqrt(ws.length || 1);
    return { s, i, score };
  });
  return scored.sort((a, b) => b.score - a.score).slice(0, n).sort((a, b) => a.i - b.i).map((x) => x.s);
}

const ACTION_CUES = [
  /\b(i|we|you)('ll| will| need to| have to| should| must| gotta)\b/i,
  /\b(need to|needs to|have to|has to|remember to|don't forget to|make sure to|follow up|todo|to-do|action item)\b/i,
  /\blet's\b/i,
  /^(please|send|email|call|schedule|book|buy|fix|review|update|finish|submit|prepare|draft|ask|check)\b/i,
];
const DUE = /\b(today|tonight|tomorrow|(next|this) (week|month)|by (monday|tuesday|wednesday|thursday|friday|saturday|sunday|eod|end of (the )?(day|week|month)|next week)|(on|this|next) (monday|tuesday|wednesday|thursday|friday|saturday|sunday)|asap)\b/i;

/** Sentences that look like commitments / tasks, with a detected due phrase when present. */
export function actionItems(text) {
  return sentences(text)
    .filter((s) => ACTION_CUES.some((re) => re.test(s)) && !/\?$/.test(s))
    .map((s) => ({ text: s.replace(/^(so|and|also|okay|ok|um|uh),?\s+/i, ''), due: (s.match(DUE) || [null])[0] }));
}

export function formatTime(sec) {
  if (sec == null || !Number.isFinite(sec)) return '--:--';
  const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/** Markdown export of a note. */
export function toMarkdown({ title = 'Voice note', transcript, chunks = [], date = new Date() }) {
  const items = actionItems(transcript);
  const lines = [`# ${title}`, '', `_${date.toISOString().slice(0, 16).replace('T', ' ')}_`, '', '## Summary', ...summarize(transcript).map((s) => `- ${s}`), ''];
  if (items.length) lines.push('## Action items', ...items.map((a) => `- [ ] ${a.text}${a.due ? ` _(due: ${a.due})_` : ''}`), '');
  lines.push('## Keywords', keywords(transcript).map((k) => `\`${k.word}\``).join(' '), '', '## Transcript');
  if (chunks.length) lines.push(...chunks.map((c) => `**[${formatTime(c.timestamp?.[0])}]** ${c.text.trim()}`));
  else lines.push(transcript);
  return lines.join('\n') + '\n';
}
