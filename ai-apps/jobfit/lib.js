// JobFit core logic: pure functions, no DOM, no model. Unit-tested in lib.test.js (node --test).

// Canonical skill → aliases (lowercase). Matching is whole-word / whole-phrase.
export const SKILLS = {
  python: ['python'], java: ['java'], javascript: ['javascript', 'js', 'es6'], typescript: ['typescript', 'ts'],
  go: ['golang', 'go lang'], 'c++': ['c++', 'cpp'], 'c#': ['c#', 'csharp', '.net'], rust: ['rust'], sql: ['sql'],
  react: ['react', 'react.js', 'reactjs'], angular: ['angular'], vue: ['vue', 'vue.js'], 'node.js': ['node.js', 'nodejs', 'node'],
  'spring boot': ['spring boot', 'springboot', 'spring'], django: ['django'], flask: ['flask'], fastapi: ['fastapi'],
  graphql: ['graphql'], 'rest apis': ['rest', 'restful', 'rest api', 'rest apis'], grpc: ['grpc'],
  microservices: ['microservices', 'microservice'], 'distributed systems': ['distributed systems', 'distributed system'],
  kafka: ['kafka'], redis: ['redis'], postgresql: ['postgresql', 'postgres'], mysql: ['mysql'], mongodb: ['mongodb', 'mongo'],
  dynamodb: ['dynamodb'], elasticsearch: ['elasticsearch', 'opensearch'],
  aws: ['aws', 'amazon web services'], gcp: ['gcp', 'google cloud'], azure: ['azure'], lambda: ['lambda'], s3: ['s3'],
  docker: ['docker', 'containers'], kubernetes: ['kubernetes', 'k8s'], terraform: ['terraform'], 'ci/cd': ['ci/cd', 'cicd', 'continuous integration'],
  jenkins: ['jenkins'], 'github actions': ['github actions'], linux: ['linux', 'unix'], git: ['git'],
  'machine learning': ['machine learning', 'ml'], 'deep learning': ['deep learning'], pytorch: ['pytorch', 'torch'],
  tensorflow: ['tensorflow', 'keras'], 'scikit-learn': ['scikit-learn', 'sklearn'], pandas: ['pandas'], numpy: ['numpy'],
  nlp: ['nlp', 'natural language processing'], 'computer vision': ['computer vision', 'opencv'],
  llm: ['llm', 'llms', 'large language model', 'large language models'], rag: ['rag', 'retrieval-augmented generation', 'retrieval augmented generation'],
  'prompt engineering': ['prompt engineering'], 'vector databases': ['vector database', 'vector databases', 'pinecone', 'faiss', 'pgvector'],
  'data pipelines': ['data pipeline', 'data pipelines', 'etl'], spark: ['spark', 'pyspark'], airflow: ['airflow'],
  testing: ['unit testing', 'unit tests', 'pytest', 'jest', 'tdd', 'testing'], 'system design': ['system design'],
  security: ['security', 'oauth', 'authentication'], agile: ['agile', 'scrum'], communication: ['communication', 'stakeholders'],
  leadership: ['leadership', 'mentoring', 'mentor'],
};

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ALIAS_RES = Object.entries(SKILLS).map(([skill, aliases]) => [
  skill,
  aliases.map((a) => new RegExp(`(^|[^a-z0-9+#])${escapeRe(a)}(?=$|[^a-z0-9+#])`, 'i')),
]);

/** Canonical skills mentioned in a text. */
export function extractSkills(text) {
  const t = ` ${text.toLowerCase()} `;
  const found = new Set();
  for (const [skill, res] of ALIAS_RES) if (res.some((re) => re.test(t))) found.add(skill);
  return found;
}

/** Splits a résumé / JD into meaningful lines: bullets, sentences, list items. */
export function splitLines(text, minWords = 3) {
  return text
    .replace(/\r/g, '')
    .split(/\n|(?<=[.;])\s+(?=[A-Z])|•|▪|◦|·/)
    .map((l) => l.replace(/^[\s\-*–—]+/, '').replace(/^\d+[.)]\s+/, '').trim())   // keep "3+ years"
    .filter((l) => l.split(/\s+/).length >= minWords && l.length <= 400);
}

export function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
  return na && nb ? dot / Math.sqrt(na * nb) : 0;
}

// MiniLM cosine similarities between a requirement and a résumé bullet are typically ~0.15
// for unrelated text, ~0.45-0.55 for clearly related experience and 0.65+ for near-paraphrases.
export const simToStrength = (s, lo = 0.2, hi = 0.6) => Math.max(0, Math.min(1, (s - lo) / (hi - lo)));

/** For each JD requirement, the best-matching résumé line. */
export function matchRequirements(jdLines, jdVecs, resumeLines, resumeVecs) {
  return jdLines.map((req, i) => {
    let best = -1, bestIdx = -1;
    resumeVecs.forEach((v, j) => { const s = cosine(jdVecs[i], v); if (s > best) { best = s; bestIdx = j; } });
    return { requirement: req, evidence: bestIdx >= 0 ? resumeLines[bestIdx] : null, similarity: best, strength: simToStrength(best) };
  });
}

/** Overall fit: 60% semantic coverage of requirements + 40% required-skill coverage. */
export function scoreFit(matches, jdSkills, resumeSkills) {
  const semantic = matches.length ? matches.reduce((a, m) => a + m.strength, 0) / matches.length : 0;
  const required = [...jdSkills];
  const matched = required.filter((s) => resumeSkills.has(s));
  const missing = required.filter((s) => !resumeSkills.has(s));
  const skillCoverage = required.length ? matched.length / required.length : 1;
  const score = Math.round((0.6 * semantic + 0.4 * skillCoverage) * 100);
  return { score, semantic, skillCoverage, matched, missing, extra: [...resumeSkills].filter((s) => !jdSkills.has(s)) };
}

export function verdict(score) {
  if (score >= 75) return { label: 'Strong match', tone: 'ok' };
  if (score >= 55) return { label: 'Good match: tailor a few bullets', tone: 'warn' };
  return { label: 'Weak match: significant gaps', tone: 'bad' };
}

/** Actionable suggestions from the analysis. */
export function suggestions(matches, fit, limit = 5) {
  const out = [];
  if (fit.missing.length) out.push(`Add evidence for: ${fit.missing.slice(0, 6).join(', ')} (only if you genuinely have it).`);
  matches
    .filter((m) => m.strength < 0.35)
    .sort((a, b) => a.strength - b.strength)
    .slice(0, 3)
    .forEach((m) => out.push(`No strong bullet covers "${m.requirement.slice(0, 90)}${m.requirement.length > 90 ? '…' : ''}"`));
  if (fit.semantic > 0.6 && fit.skillCoverage < 0.6) out.push('Your experience matches well, but use the posting’s exact tool names so ATS keyword filters catch them.');
  if (!out.length) out.push('Looks well aligned. Lead with the bullets that matched most strongly.');
  return out.slice(0, limit);
}
