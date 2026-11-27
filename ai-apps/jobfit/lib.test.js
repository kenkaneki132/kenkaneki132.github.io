import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractSkills, splitLines, cosine, simToStrength, matchRequirements, scoreFit, verdict, suggestions } from './lib.js';

test('extractSkills finds canonical skills via aliases', () => {
  const s = extractSkills('Built REST APIs in Node.js and Spring Boot on AWS Lambda, deployed with k8s and Docker.');
  for (const k of ['rest apis', 'node.js', 'spring boot', 'aws', 'lambda', 'kubernetes', 'docker']) assert.ok(s.has(k), k);
});

test('extractSkills avoids substring false positives', () => {
  const s = extractSkills('Strong communication; javascript expert; Java not required? Gopher fan; rusty bike');
  assert.ok(s.has('javascript'));
  assert.ok(s.has('java'));          // the word "Java" really appears
  assert.ok(!s.has('go'));           // "Gopher" is not Go
  assert.ok(!s.has('rust'));         // "rusty" is not Rust
});

test('extractSkills handles C++ / C#', () => {
  const s = extractSkills('Experience with C++ and C# required');
  assert.ok(s.has('c++') && s.has('c#'));
});

test('splitLines splits bullets and sentences, drops fragments', () => {
  const lines = splitLines('• Designed payment microservices in Java\n- Led a team of 4 engineers. Shipped weekly releases\nSkills:\n3) Improved latency by 40% with Redis');
  assert.deepEqual(lines, ['Designed payment microservices in Java', 'Led a team of 4 engineers.', 'Shipped weekly releases', 'Improved latency by 40% with Redis']);
});

test('splitLines keeps leading numbers that are part of the text', () => {
  assert.deepEqual(splitLines('- 3+ years building RESTful services\n2. Five years of Python experience'), ['3+ years building RESTful services', 'Five years of Python experience']);
});

test('cosine basics', () => {
  assert.equal(cosine([1, 0], [1, 0]), 1);
  assert.equal(cosine([1, 0], [0, 1]), 0);
  assert.equal(cosine([0, 0], [1, 1]), 0);
  assert.ok(Math.abs(cosine([1, 1], [2, 2]) - 1) < 1e-12);
});

test('simToStrength is clamped and monotonic', () => {
  assert.equal(simToStrength(0.1), 0);
  assert.equal(simToStrength(0.9), 1);
  assert.ok(simToStrength(0.5) > simToStrength(0.4));
});

test('matchRequirements picks the most similar evidence', () => {
  const m = matchRequirements(['req A', 'req B'], [[1, 0], [0, 1]], ['line X', 'line Y'], [[0.9, 0.1], [0.1, 0.9]]);
  assert.equal(m[0].evidence, 'line X');
  assert.equal(m[1].evidence, 'line Y');
  assert.ok(m[0].similarity > 0.9);
});

test('scoreFit blends semantic + skill coverage', () => {
  const matches = [{ strength: 1 }, { strength: 0.5 }];
  const fit = scoreFit(matches, new Set(['python', 'aws', 'kafka', 'sql']), new Set(['python', 'aws', 'react']));
  assert.equal(fit.skillCoverage, 0.5);
  assert.equal(fit.score, Math.round((0.6 * 0.75 + 0.4 * 0.5) * 100));
  assert.deepEqual(fit.missing, ['kafka', 'sql']);
  assert.deepEqual(fit.extra, ['react']);
});

test('scoreFit with no listed skills does not penalize', () => {
  assert.equal(scoreFit([{ strength: 1 }], new Set(), new Set()).score, 100);
});

test('verdict thresholds', () => {
  assert.equal(verdict(80).tone, 'ok');
  assert.equal(verdict(60).tone, 'warn');
  assert.equal(verdict(30).tone, 'bad');
});

test('suggestions mention missing skills and weak requirements', () => {
  const matches = [{ requirement: 'Experience with Kafka streaming', strength: 0.1 }, { requirement: 'Python', strength: 0.9 }];
  const fit = scoreFit(matches, new Set(['kafka', 'python']), new Set(['python']));
  const s = suggestions(matches, fit);
  assert.match(s[0], /kafka/);
  assert.ok(s.some((x) => x.includes('Kafka streaming')));
});
