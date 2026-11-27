// Site integrity checks for the static portfolio. Zero dependencies: run with `npm test` (Node 20+).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const html = read('index.html');
const data = JSON.parse(html.match(/<script type="application\/json" id="site-data">([\s\S]*?)<\/script>/)[1]);
const between = (start, end) => html.slice(html.indexOf(start), html.indexOf(end));

test('site-data block is valid and complete', () => {
  assert.ok(Array.isArray(data.experience) && data.experience.length > 0, 'experience list');
  assert.ok(Array.isArray(data.projects) && data.projects.length > 0, 'project list');
  for (const [kind, list] of [['experience', data.experience], ['projects', data.projects]]) {
    const ids = list.map((x) => x.id);
    assert.equal(new Set(ids).size, ids.length, `${kind} ids are unique`);
    ids.forEach((id) => assert.match(id, /^[a-z0-9-]+$/, `${kind} id "${id}" is a slug`));
  }
  data.projects.forEach((p) => {
    assert.ok(p.title && p.description, `project ${p.id} has a title and description`);
    assert.ok(['feature', 'half', 'third'].includes(p.layout || 'third'), `project ${p.id} layout`);
  });
});

test('every visible project and job has its card on the page, in order', () => {
  const grid = between('<!-- @content projects', '<!-- @end projects -->');
  const cards = [...grid.matchAll(/<article class="card proj[^"]*"[^>]*data-id="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(cards, data.projects.filter((p) => !p.hidden).map((p) => p.id));
  const timeline = between('<!-- @content experience', '<!-- @end experience -->');
  const jobs = [...timeline.matchAll(/<div class="job reveal" data-id="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(jobs, data.experience.filter((j) => !j.hidden).map((j) => j.id));
});

test('JSON-LD structured data parses', () => {
  const ld = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(ld, 'JSON-LD present');
  assert.equal(JSON.parse(ld[1])['@type'], 'Person');
});

// All public pages: the home page, the 404 page, the Lab demos and the AI apps.
function pages() {
  const out = ['index.html', '404.html'];
  for (const dir of ['projects', 'ai-apps']) {
    if (!existsSync(join(ROOT, dir))) continue;
    for (const name of readdirSync(join(ROOT, dir))) {
      const p = join(dir, name, 'index.html');
      if (statSync(join(ROOT, dir, name)).isDirectory() && existsSync(join(ROOT, p))) out.push(p);
    }
    if (existsSync(join(ROOT, dir, 'index.html'))) out.push(join(dir, 'index.html'));
  }
  return out;
}

test('every local link, script, stylesheet and image exists', () => {
  const missing = [];
  for (const page of pages()) {
    const src = read(page).replace(/<script type="application\/json"[\s\S]*?<\/script>/g, '');
    for (const [, url] of src.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(https?:|mailto:|tel:|data:|#|javascript:)/i.test(url) || url.includes('${')) continue;
      const clean = url.split(/[?#]/)[0];
      if (!clean) continue;
      const target = clean.startsWith('/') ? join(ROOT, clean) : join(ROOT, dirname(page), clean);
      const ok = existsSync(target) && (statSync(target).isFile() || existsSync(join(target, 'index.html')));
      if (!ok) missing.push(`${page} → ${url}`);
    }
  }
  assert.deepEqual(missing, []);
});

test('the terminal only offers portfolio commands (no Linux commands)', () => {
  const js = read('assets/js/main.js');
  const block = js.slice(js.indexOf('const CMDS = {'), js.indexOf('// Typed system commands'));
  const commands = [...block.matchAll(/^ {4}([a-z]+): \{/gm)].map((m) => m[1]);
  assert.ok(commands.includes('help') && commands.includes('projects') && commands.includes('recruiter'));
  for (const linux of ['ls', 'cd', 'cat', 'sudo', 'rm', 'echo', 'pwd', 'whoami', 'clear', 'history', 'date', 'exit']) {
    assert.ok(!commands.includes(linux), `"${linux}" must not be a terminal command`);
  }
});

test('the private admin is never linked from public pages', () => {
  for (const page of pages()) assert.doesNotMatch(read(page), /href="[^"]*admin\//, `${page} links to admin/`);
  assert.match(read('.gitignore'), /^admin\/$/m, 'admin/ is git-ignored');
});
