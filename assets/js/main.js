/* ===== Portfolio interactions (vanilla JS, no dependencies) ===== */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EMAIL = 'sreevatsavmourila2@gmail.com';
  const GH_USER = 'kenkaneki132';
  const LINKS = {
    github: 'https://github.com/' + GH_USER,
    linkedin: 'https://www.linkedin.com/in/sreevatsav-mourila-704905210/',
    resume: 'Sreevatsav_Mourila_Resume.pdf',
  };
  const DEMOS = {
    payflow: { name: 'PayFlow Simulator', url: 'projects/payment-sim/' },
    rag: { name: 'RAG + RBAC Search', url: 'projects/rag-search/' },
    treasure: { name: 'Treasure Hunt', url: 'projects/treasure-hunt/' },
    expenses: { name: 'Expense Tracker', url: 'projects/expense-tracker/' },
  };

  $('#yr').textContent = new Date().getFullYear();

  /* ---------- toasts ---------- */
  function toast(msg, ms = 2200) {
    const t = document.createElement('div');
    t.className = 'toast'; t.textContent = msg;
    $('#toasts').appendChild(t);
    setTimeout(() => t.remove(), ms);
  }
  async function copyEmail() {
    try { await navigator.clipboard.writeText(EMAIL); toast('✓ Email copied to clipboard'); }
    catch { toast(EMAIL); }
  }
  $('#copyEmail').addEventListener('click', copyEmail);

  /* ---------- nav, progress, to-top ---------- */
  const nav = $('#nav'), links = $('#links'), burger = $('#burger'), prog = $('#progress'), toTop = $('#toTop');
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle('scrolled', y > 20);
    prog.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    toTop.classList.toggle('show', y > 900);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
  burger.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('a', links).forEach(a => a.addEventListener('click', () => { links.classList.remove('open'); burger.setAttribute('aria-expanded', false); }));

  const navLinks = $$('a[href^="#"]', links);
  const so = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('section[id]').forEach(s => so.observe(s));

  /* ---------- theme controls ---------- */
  const T = window.SMTheme;
  const pop = $('#pop'), palBtn = $('#paletteBtn');
  const swatchColors = { teal: '#5eead4', violet: '#a78bfa', amber: '#fbbf24', rose: '#fb7185', blue: '#60a5fa' };
  $('#swatches').innerHTML = T.accents.map(a =>
    `<button class="swatch" data-a="${a}" style="background:${swatchColors[a]}" aria-label="${a} accent" title="${a}"></button>`).join('');
  const syncTheme = () => {
    $$('.swatch').forEach(s => s.classList.toggle('on', s.dataset.a === T.accent()));
    $$('#modeSeg button').forEach(b => b.classList.toggle('on', b.dataset.mode === T.get()));
    document.querySelector('meta[name="theme-color"]').content = T.get() === 'dark' ? '#07090d' : '#f6f7fb';
  };
  addEventListener('themechange', syncTheme); syncTheme();
  $('#swatches').addEventListener('click', e => { const a = e.target.closest('.swatch'); if (a) T.accent(a.dataset.a); });
  $('#modeSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) T.set(b.dataset.mode); });
  $('#themeBtn').addEventListener('click', () => T.toggle());
  palBtn.addEventListener('click', e => {
    e.stopPropagation();
    const open = pop.classList.toggle('open');
    palBtn.setAttribute('aria-expanded', open);
  });
  document.addEventListener('click', e => { if (!pop.contains(e.target)) { pop.classList.remove('open'); palBtn.setAttribute('aria-expanded', false); } });

  /* ---------- reveal + counters ---------- */
  const count = el => {
    const t = parseFloat(el.dataset.count), d = +(el.dataset.dec || 0);
    const suf = el.querySelector('small') ? el.querySelector('small').outerHTML : '';
    if (reduce) { el.innerHTML = t.toFixed(d) + suf; return; }
    const st = performance.now(), dur = 1400;
    const step = n => {
      const p = Math.min((n - st) / dur, 1), v = t * (1 - Math.pow(1 - p, 3));
      el.innerHTML = v.toFixed(d) + suf;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const ro = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    $$('[data-count]', e.target).forEach(count);
    ro.unobserve(e.target);
  }), { threshold: .12 });
  $$('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; ro.observe(el); });

  /* ---------- pointer glow ---------- */
  if (matchMedia('(pointer:fine)').matches) {
    addEventListener('pointermove', e => {
      document.documentElement.style.setProperty('--mx', e.clientX + 'px');
      document.documentElement.style.setProperty('--my', e.clientY + 'px');
    }, { passive: true });
    document.addEventListener('pointermove', e => {
      const c = e.target.closest && e.target.closest('.card');
      if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty('--x', e.clientX - r.left + 'px');
      c.style.setProperty('--y', e.clientY - r.top + 'px');
    }, { passive: true });
  }

  /* ---------- typed roles ---------- */
  const roles = ['Software Engineer', 'LLM & Multi-Agent Systems', 'Distributed Backend Engineer', 'Payments Infrastructure', 'MS CS @ Arizona State'];
  const ty = $('#typed');
  if (reduce) ty.textContent = roles[0];
  else {
    let r = 0, i = 0, del = false;
    const tick = () => {
      const w = roles[r];
      ty.textContent = w.slice(0, i += del ? -1 : 1);
      let d = del ? 35 : 75;
      if (!del && i === w.length) { del = true; d = 1800; }
      else if (del && i === 0) { del = false; r = (r + 1) % roles.length; d = 350; }
      setTimeout(tick, d);
    };
    tick();
  }

  /* ---------- terminal: animated profile.py ---------- */
  const code = [
    ['c', '# profile.py\n\n'],
    ['k', 'class '], ['', 'Engineer:\n'],
    ['', '    name     = '], ['s', '"Sreevatsav Mourila"\n'],
    ['', '    location = '], ['s', '"Tempe, AZ"\n'],
    ['', '    school   = '], ['s', '"Arizona State University"\n'],
    ['', '    gpa      = '], ['n', '4.00\n'],
    ['', '    focus    = ['], ['s', '"LLM agents"'], ['', ', '], ['s', '"RAG"'], ['', ',\n                '], ['s', '"microservices"'], ['', ', '], ['s', '"payments"'], ['', ']\n\n'],
    ['', '    '], ['k', 'def '], ['p', 'impact'], ['', '(self):\n'],
    ['', '        '], ['k', 'return '], ['', '{'], ['s', '"txns"'], ['', ': '], ['s', '"millions"'], ['', ',\n'],
    ['', '                '], ['s', '"upi_reliability"'], ['', ': '], ['n', '"+40%"'], ['', ',\n'],
    ['', '                '], ['s', '"mpgs_speed"'], ['', ': '], ['n', '"+35%"'], ['', '}\n\n'],
    ['c', '# status: open to work ✓\n'],
    ['c', '# psst, open the ~/shell tab and type "help"'],
  ];
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const pre = $('#code');
  const render = n => {
    let out = '', left = n;
    for (const [cls, txt] of code) {
      if (left <= 0) break;
      const t = txt.slice(0, left); left -= txt.length;
      out += cls ? `<span class="${cls}">${esc(t)}</span>` : esc(t);
    }
    return out;
  };
  const total = code.reduce((a, [, t]) => a + t.length, 0);
  let codeTimer;
  const playCode = () => {
    clearTimeout(codeTimer);
    if (reduce) { pre.innerHTML = render(total); return; }
    let n = 0;
    const go = () => {
      n += 2;
      pre.innerHTML = render(n) + (n < total ? '<span class="caret" style="width:8px;height:1em;vertical-align:-2px"></span>' : '');
      if (n < total) codeTimer = setTimeout(go, 16);
    };
    codeTimer = setTimeout(go, 500);
  };
  playCode();

  /* ---------- terminal: interactive shell ---------- */
  const tabs = $$('.term-tabs button'), paneCode = $('#termCode'), paneShell = $('#termShell');
  const out = $('#shellOut'), inp = $('#shellIn');
  out.setAttribute('aria-live', 'polite');
  let shellBooted = false;

  /* Site content (experience + projects) lives in a JSON block that the admin page regenerates. */
  const SITE = (() => {
    try { return JSON.parse($('#site-data').textContent); } catch { return { experience: [], projects: [] }; }
  })();
  const PROJECTS = (SITE.projects || []).filter(p => !p.hidden);
  const JOBS = (SITE.experience || []).filter(j => !j.hidden);
  const plain = s => String(s || '').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1').replace(/`([^`]+)`/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  const cmdLink = (cmd, label = cmd) => `<button type="button" class="cmd-link" data-cmd="${esc(cmd)}">${esc(label)}</button>`;
  const SECTIONS = ['about', 'experience', 'projects', 'lab', 'skills', 'education', 'github', 'contact'];

  // Each output line keeps its indent when it wraps (hanging indent), so narrow screens stay readable.
  const print = (html, cls = '') => {
    const d = document.createElement('div');
    if (cls) d.className = cls;
    d.innerHTML = html.split('\n').map(l => {
      const n = l.match(/^ */)[0].length;
      return `<div class="ln" style="padding-left:${n + 2}ch">${l.slice(n) || '&nbsp;'}</div>`;
    }).join('');
    out.appendChild(d);
    paneShell.scrollTop = paneShell.scrollHeight;
  };
  const jump = id => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); };
  const findProject = q => {
    const s = String(q || '').toLowerCase().trim();
    if (!s) return null;
    if (/^\d+$/.test(s)) return PROJECTS[+s - 1] || null;
    return PROJECTS.find(p => p.id === s || p.title.toLowerCase() === s)
      || PROJECTS.find(p => p.title.toLowerCase().startsWith(s) || p.id.startsWith(s))
      || PROJECTS.find(p => p.title.toLowerCase().includes(s)) || null;
  };
  const showCard = id => {
    const card = document.querySelector(`#projGrid [data-id="${CSS.escape(id)}"]`);
    if (!card) return;
    if (card.classList.contains('hide')) document.querySelector('#filters [data-f="all"]')?.click();
    card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    card.classList.remove('flash'); void card.offsetWidth; card.classList.add('flash');
  };
  const hist = []; let hi = 0;

  const welcome = () => print(
    `<span class="s">Hi, I'm Sreevatsav.</span> <span class="c">This is a guide to my work, not a real shell.</span>\n` +
    `Tap a command or type one. <span class="c">Tab completes, ↑ ↓ recall.</span>\n` +
    ['recruiter', 'projects', 'experience', 'skills', 'contact', 'help'].map(c => cmdLink(c)).join(' '));

  const CMDS = {
    help: { g: 'Start here', d: 'everything I can show you', f: () => {
      const groups = {};
      Object.entries(CMDS).forEach(([k, v]) => { if (!v.hidden) (groups[v.g] = groups[v.g] || []).push([k, v]); });
      return Object.entries(groups).map(([g, list]) => `<span class="k">${g}</span>\n` + list.map(([k, v]) => `  ${cmdLink(k, (k + (v.args ? ' ' + v.args : '')).padEnd(17))}<span class="c">${v.d}</span>`).join('\n')).join('\n');
    } },
    recruiter: { g: 'Start here', d: 'the 20-second summary', f: () => {
      const top = PROJECTS.slice(0, 3).map(p => `${cmdLink('project ' + p.id, p.title)} <span class="c">${esc(p.terminal || '')}</span>`).join('\n  ');
      return `<span class="s">Software engineer · LLM systems + payments</span>\n` +
        `  2.5 yrs shipping fintech at Wibmo (PayU)\n` +
        `  +40% UPI reliability · +35% MPGS efficiency\n` +
        `  MS CS @ Arizona State · 4.00 GPA · Dec 2027\n` +
        `  Looking for SWE and AI/ML roles\n` +
        `<span class="k">Start with</span>\n  ${top}\n` +
        `${cmdLink('resume', 'open résumé')}  ${cmdLink('contact', 'get in touch')}  ${cmdLink('hire')}`;
    } },
    about: { g: 'About me', d: 'short intro', f: () => `Software engineer working on LLM systems and distributed backends.\nMS CS @ Arizona State (4.00 GPA). Previously 2.5 years at Wibmo (PayU).\n${cmdLink('goto about', 'read more on the page')}` },
    now: { g: 'About me', d: 'what I am working on now', f: () => esc($('.now span')?.textContent || 'Studying at ASU and building ML projects.') },
    experience: { g: 'About me', d: 'work history', f: () => JOBS.map(j => `  <span class="n">${esc((j.short || j.dates || '').padEnd(8))}</span> ${esc(j.role)} · ${esc(j.company)}`).join('\n') + `\n${cmdLink('goto experience', 'see details on the page')}` },
    timeline: { g: 'About me', d: 'my path in five lines', f: () => [
      ['2019', 'BE (Hons) Computer Science, BITS Pilani Hyderabad'],
      ...[...JOBS].reverse().map(j => [j.short || '', `${j.role} · ${j.company}`]),
      ['2026', 'MS Computer Science, Arizona State University'],
    ].map(([y, t]) => `  <span class="n">${esc(y.padEnd(8))}</span>${esc(t)}`).join('\n') },
    skills: { g: 'About me', d: 'tech stack', f: () => '<span class="k">lang</span>   Python · Java · Go · C++ · TypeScript · SQL\n<span class="k">ai</span>     PyTorch · RAG · tool calling · evals · guardrails\n<span class="k">back</span>   Spring Boot · Node · FastAPI · Redis · Kafka · GraphQL\n<span class="k">infra</span>  AWS · Docker · Kubernetes · Jenkins' },
    education: { g: 'About me', d: 'degrees', f: () => 'MS CS, Arizona State University   2026–27  GPA 4.00\nBE (Hons) CS, BITS Pilani Hyd.    2019–23' },

    projects: { g: 'Explore', d: 'numbered list of projects', f: () => PROJECTS.map((p, i) => `  <span class="n">${String(i + 1).padStart(2)}</span>  ${cmdLink('project ' + p.id, p.title.padEnd(18))}<span class="c">${esc(p.terminal || plain(p.badge))}</span>`).join('\n') + '\n<span class="c">Type project 2, project scholar, or tap a name.</span>' },
    project: { g: 'Explore', args: '<n|name>', d: 'details for one project', f: a => {
      const p = findProject(a.join(' '));
      if (!p) return { err: a.length ? `No project matches "${esc(a.join(' '))}". Try ${cmdLink('projects')}.` : `Which one? ${cmdLink('projects', 'list projects')}` };
      const links = [...(p.links || []), ...(p.github ? [{ label: 'Code', url: p.github }] : [])]
        .map(l => `<a href="${esc(l.url)}"${/^https?:/.test(l.url) ? ' target="_blank" rel="noopener"' : ''}>${esc(l.label)}</a>`).join('  ');
      setTimeout(() => showCard(p.id), 150);
      return `<span class="s">${esc(p.title)}</span>  <span class="c">${esc(plain(p.badge))}</span>\n${esc(plain(p.description))}\n` +
        ((p.tags || []).length ? `<span class="k">stack</span>  ${esc(p.tags.join(' · '))}\n` : '') + (links ? `<span class="k">links</span>  ${links}` : '');
    } },
    random: { g: 'Explore', d: 'surprise me with a project', f: () => CMDS.project.f([String(1 + Math.floor(Math.random() * PROJECTS.length))]) },
    demos: { g: 'Explore', d: 'runnable browser demos', f: () => Object.entries(DEMOS).map(([k, v]) => `  ${cmdLink('open ' + k, ('open ' + k).padEnd(15))}<span class="c">${v.name}</span>`).join('\n') },
    open: { g: 'Explore', args: '<demo|link>', d: 'open a demo, résumé or profile', f: a => {
      const k = (a[0] || '').toLowerCase();
      if (DEMOS[k]) { location.href = DEMOS[k].url; return 'opening ' + DEMOS[k].name + '…'; }
      if (LINKS[k]) { window.open(LINKS[k], '_blank', 'noopener'); return 'opening ' + k + '…'; }
      return { err: 'open what? ' + Object.keys(DEMOS).concat(Object.keys(LINKS)).map(x => cmdLink('open ' + x, x)).join(' ') };
    } },
    goto: { g: 'Explore', args: '<section>', d: 'jump to a part of the page', f: a => {
      const s = (a[0] || '').toLowerCase();
      if (!SECTIONS.includes(s)) return { err: 'goto where? ' + SECTIONS.map(x => cmdLink('goto ' + x, x)).join(' ') };
      jump(s); return '→ ' + s;
    } },

    contact: { g: 'Reach me', d: 'email and profiles', f: () => `email     <a href="mailto:${EMAIL}">${EMAIL}</a>  ${cmdLink('email', 'copy')}\ngithub    <a href="${LINKS.github}" target="_blank" rel="noopener">${GH_USER}</a>\nlinkedin  <a href="${LINKS.linkedin}" target="_blank" rel="noopener">sreevatsav-mourila</a>` },
    email: { g: 'Reach me', d: 'copy my email address', f: () => { copyEmail(); return 'copied ' + EMAIL; } },
    resume: { g: 'Reach me', d: 'open my résumé (PDF)', f: () => { window.open(LINKS.resume, '_blank', 'noopener'); return 'opening résumé…'; } },
    hire: { g: 'Reach me', d: 'the best command here', f: () => { confetti(); return `<span class="s">Great choice.</span> Reach me at <a href="mailto:${EMAIL}">${EMAIL}</a> or ${cmdLink('resume', 'grab my résumé')}.`; } },

    theme: { g: 'Customize', args: '[dark|light]', d: 'switch the page theme', f: a => { a[0] ? T.set(a[0]) : T.toggle(); return 'theme → ' + T.get(); } },
    accent: { g: 'Customize', args: '[color]', d: 'change the accent color', f: a => { if (!a[0]) return 'current: ' + T.accent() + '\n' + T.accents.map(x => cmdLink('accent ' + x, x)).join(' '); if (!T.accents.includes(a[0])) return { err: 'unknown accent. ' + T.accents.map(x => cmdLink('accent ' + x, x)).join(' ') }; T.accent(a[0]); return 'accent → ' + a[0]; } },
  };

  // Typed system commands get a friendly redirect instead of a fake file system.
  const SYSTEM = new Set(['ls', 'cd', 'pwd', 'cat', 'less', 'more', 'head', 'tail', 'rm', 'rmdir', 'mv', 'cp', 'mkdir', 'touch', 'chmod', 'chown', 'sudo', 'su', 'echo', 'whoami', 'man', 'vi', 'vim', 'nano', 'emacs', 'top', 'htop', 'ps', 'kill', 'ssh', 'curl', 'wget', 'ping', 'git', 'npm', 'node', 'python', 'pip', 'apt', 'brew', 'grep', 'find', 'history', 'date', 'exit', 'clear', 'cls', 'dir', 'uname', 'ifconfig', 'shutdown', 'reboot', 'export', 'env', 'alias', 'bash', 'sh', 'zsh']);
  const dist = (a, b) => {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  };

  const run = line => {
    const raw = line.trim();
    print(`<span class="ps">›</span> ${esc(raw)}`);
    if (!raw) return;
    hist.push(raw); hi = hist.length;
    const [c0, ...args] = raw.split(/\s+/);
    const c = c0.toLowerCase();
    const cmd = CMDS[c];
    if (cmd) {
      const res = cmd.f(args);
      if (res && res.err) print(res.err, 'err'); else if (res) print(res);
      return;
    }
    if (SYSTEM.has(c)) { print(`This is a portfolio guide, not a real shell, so system commands are switched off. Try ${cmdLink('help')} or ${cmdLink('recruiter')}.`, 'err'); return; }
    const near = Object.keys(CMDS).map(k => [k, dist(c, k)]).sort((a, b) => a[1] - b[1])[0];
    if (near && near[1] <= 2) print(`Did you mean ${cmdLink([near[0], ...args].join(' '), near[0])}?`, 'err');
    else if (findProject(raw)) print(CMDS.project.f(raw.split(/\s+/)));
    else print(`I don't know "${esc(c0)}". Try ${cmdLink('help')}.`, 'err');
  };

  const setTab = name => {
    tabs.forEach(b => { const on = b.dataset.tab === name; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    paneCode.hidden = name !== 'code'; paneShell.hidden = name !== 'shell';
    if (name === 'shell') {
      if (!shellBooted) { shellBooted = true; welcome(); }
      inp.focus({ preventScroll: true });
    }
  };
  tabs.forEach(b => b.addEventListener('click', () => setTab(b.dataset.tab)));
  paneShell.addEventListener('click', e => { if (!e.target.closest('a, button')) inp.focus({ preventScroll: true }); });
  out.addEventListener('click', e => {
    const b = e.target.closest('.cmd-link');
    if (b) { e.preventDefault(); run(b.dataset.cmd); inp.focus({ preventScroll: true }); }
  });
  $('#shellChips')?.addEventListener('click', e => {
    const b = e.target.closest('button[data-cmd]');
    if (!b) return;
    if (b.dataset.cmd === ':clear') { out.innerHTML = ''; welcome(); } else run(b.dataset.cmd);
    inp.focus({ preventScroll: true });
  });

  const completions = v => {
    const [head, ...rest] = v.split(/\s+/);
    if (!rest.length) return Object.keys(CMDS).filter(k => k.startsWith(head)).map(k => k + ' ');
    const arg = rest.join(' ').toLowerCase();
    const pool = head === 'project' ? PROJECTS.map(p => p.id) : head === 'goto' ? SECTIONS : head === 'open' ? Object.keys(DEMOS).concat(Object.keys(LINKS)) : head === 'theme' ? ['dark', 'light'] : head === 'accent' ? T.accents : [];
    return pool.filter(x => x.startsWith(arg)).map(x => `${head} ${x}`);
  };
  inp.addEventListener('keydown', e => {
    if (e.key === 'Enter') { run(inp.value); inp.value = ''; }
    else if (e.key === 'ArrowUp') { if (hi > 0) inp.value = hist[--hi]; e.preventDefault(); }
    else if (e.key === 'ArrowDown') { hi = Math.min(hist.length, hi + 1); inp.value = hist[hi] || ''; e.preventDefault(); }
    else if (e.key === 'Tab') {
      e.preventDefault();
      const m = completions(inp.value.toLowerCase().replace(/^\s+/, ''));
      if (m.length === 1) inp.value = m[0];
      else if (m.length > 1) print(m.map(x => cmdLink(x.trim())).join(' '), 'c');
    }
    else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); out.innerHTML = ''; }
  });

  /* ---------- project filters ---------- */
  const cards = $$('#projGrid .proj');
  const fBtns = $$('#filters button');
  fBtns.forEach(b => {
    const f = b.dataset.f;
    const n = f === 'all' ? cards.length : cards.filter(c => c.dataset.cat.split(' ').includes(f)).length;
    b.insertAdjacentHTML('beforeend', `<span>${n}</span>`);
    b.addEventListener('click', () => {
      fBtns.forEach(x => x.classList.toggle('on', x === b));
      cards.forEach(c => {
        const show = f === 'all' || c.dataset.cat.split(' ').includes(f);
        c.classList.toggle('hide', !show);
        if (show && !reduce) c.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 350, easing: 'ease-out' });
      });
    });
  });

  /* ---------- skill filter ---------- */
  const skillTags = $$('#skillGrid .tag');
  $('#skillQ').addEventListener('input', e => {
    const q = e.target.value.trim().toLowerCase();
    skillTags.forEach(t => {
      const hit = q && t.textContent.toLowerCase().includes(q);
      t.classList.toggle('lit', !!hit);
      t.classList.toggle('dimmed', !!q && !hit);
    });
  });

  /* ---------- treasure thumb ---------- */
  const tg = $('#tgrid');
  if (tg) {
    const cls = ['', '', '', '', 'c', 'c', 'w', 'h', 'g'];
    tg.innerHTML = Array.from({ length: 48 }, () => '<i></i>').join('');
    const cells = $$('i', tg);
    const shuffle = () => cells.forEach(c => { c.className = Math.random() < .35 ? cls[Math.floor(Math.random() * cls.length)] : ''; });
    shuffle();
    if (!reduce) setInterval(shuffle, 1800);
  }

  /* ---------- GitHub feed ---------- */
  const langColors = { JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572A5', Java: '#b07219', 'C++': '#f34b7d', HTML: '#e34c26', CSS: '#563d7c', 'Jupyter Notebook': '#DA5B0B', Go: '#00ADD8' };
  const ago = iso => {
    const s = (Date.now() - new Date(iso)) / 1000;
    const u = [[31536000, 'y'], [2592000, 'mo'], [86400, 'd'], [3600, 'h'], [60, 'm']];
    for (const [n, l] of u) if (s >= n) return Math.floor(s / n) + l + ' ago';
    return 'just now';
  };
  const ghGrid = $('#ghGrid'), ghMeta = $('#ghMeta');
  const fallback = () => {
    ghGrid.innerHTML = `<a class="card repo" href="${LINKS.github}" target="_blank" rel="noopener" style="grid-column:1/-1;text-align:center;align-items:center"><h4><svg><use href="#i-gh"/></svg>github.com/${GH_USER}</h4><p>Couldn't reach the GitHub API right now. Browse my repositories directly →</p></a>`;
  };
  // Fallback descriptions for repos that have none on GitHub (GitHub's own description wins when set).
  const REPO_INFO = {
    'Village-hackathon-2026': ['ID Verify AI: 4-level ID document verification with Claude Vision, FastAPI and React. VillageHacks \'26.', 'Python'],
    'Hackathon-2026': ['FinGuard AI: emergency financial-preparedness coach with a score dashboard and AI chat (React + FastAPI). State Farm track.', 'JavaScript'],
    'riskpulse': ['RiskPulse: real-time fraud scoring with a model registry, drift monitoring, Prometheus alerts and gated retraining.', 'Python'],
    'scholar': ['Scholar: ask questions about your PDFs and notes; hybrid retrieval, reranking and cited answers, all in the browser.', 'JavaScript'],
    'photofind': ['PhotoFind: search your photos by description on-device with CLIP and a from-scratch HNSW index.', 'JavaScript'],
    'Expense_Tracker': ['Full-stack expense tracker: React + TypeScript SPA, Node/Express REST API, PostgreSQL.'],
    'treasure-hunt': ['Browser Treasure Hunt game on a 48-cell board with hot/cold hints.'],
    'codeforces_solutions': ['Competitive programming solutions from Codeforces contests.'],
    'ML_projects': ['Machine-learning notebooks: classic supervised learning experiments.'],
    'ML_projects2': ['More machine-learning notebooks and experiments.'],
    'DesignPatternLearning': ['Exercises implementing classic GoF design patterns.'],
  };
  const HIDE = new Set(['VillageHacks-2026', 'kenkaneki132-Treasure-hunt', 'Learning_Git_UI_Project', 'wibmo-repo', 'Wibmo_microservice_project_repo']);
  const renderRepos = (user, repos) => {
    repos = repos.map(r => {
      const info = REPO_INFO[r.name];
      return info ? { ...r, description: r.description || info[0], language: r.language || info[1] || null } : r;
    });
    const own = repos.filter(r => !r.fork && !r.archived && !HIDE.has(r.name)).sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));
    const langs = new Set(repos.filter(r => !r.fork).map(r => r.language).filter(Boolean));
    ghMeta.innerHTML = `<div><b>${user.public_repos}</b>public repos</div><div><b>${langs.size}</b>languages</div><div><b>${new Date(user.created_at).getFullYear()}</b>coding on GitHub since</div>`;
    const pick = own.slice(0, 6);
    if (!pick.length) return fallback();
    ghGrid.innerHTML = pick.map(r => `
      <a class="card repo" href="${esc(r.html_url)}" target="_blank" rel="noopener">
        <h4><svg><use href="#i-repo"/></svg>${esc(r.name)}</h4>
        <p>${esc(r.description || 'No description yet.')}</p>
        <div class="rm">${r.language ? `<span class="lang"><i style="background:${langColors[r.language] || 'var(--accent2)'}"></i>${esc(r.language)}</span>` : ''}<span>★ ${r.stargazers_count}</span><span>${ago(r.pushed_at)}</span></div>
      </a>`).join('');
  };
  (async () => {
    const KEY = 'sm-gh-cache-v1';
    try {
      const c = JSON.parse(sessionStorage.getItem(KEY) || 'null');
      if (c && Date.now() - c.t < 36e5) return renderRepos(c.user, c.repos);
    } catch {}
    try {
      const [u, r] = await Promise.all([
        fetch(`https://api.github.com/users/${GH_USER}`).then(x => { if (!x.ok) throw 0; return x.json(); }),
        fetch(`https://api.github.com/users/${GH_USER}/repos?per_page=100&sort=pushed`).then(x => { if (!x.ok) throw 0; return x.json(); }),
      ]);
      renderRepos(u, r);
      try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), user: u, repos: r })); } catch {}
    } catch { fallback(); }
  })();

  /* ---------- command palette ---------- */
  const ck = $('#cmdk'), ckIn = $('#cmdkIn'), ckList = $('#cmdkList');
  const go = id => () => jump(id);
  const ITEMS = [
    ['Navigate', '🏠', 'Home', go('top')],
    ['Navigate', '👤', 'About', go('about')],
    ['Navigate', '💼', 'Experience', go('experience')],
    ['Navigate', '🧩', 'Projects', go('projects')],
    ['Navigate', '🧪', 'Interactive Lab', go('lab')],
    ['Navigate', '🛠', 'Skills', go('skills')],
    ['Navigate', '🎓', 'Education', go('education')],
    ['Navigate', '🐙', 'GitHub activity', go('github')],
    ['Navigate', '✉️', 'Contact', go('contact')],
    ...Object.values(DEMOS).map(d => ['Live demos', '▶', d.name, () => { location.href = d.url; }]),
    ['Actions', '📄', 'Open résumé (PDF)', () => window.open(LINKS.resume, '_blank', 'noopener')],
    ['Actions', '📋', 'Copy email address', copyEmail],
    ['Actions', '⌨️', 'Open interactive terminal', () => { jump('top'); setTimeout(() => setTab('shell'), 400); }],
    ['Actions', '🌓', 'Toggle light / dark mode', () => T.toggle(), 'T'],
    ...T.accents.map(a => ['Actions', '🎨', `Accent color: ${a}`, () => T.accent(a)]),
    ['Actions', '🎉', 'Celebrate', () => confetti()],
    ['Links', '🐙', 'GitHub profile', () => window.open(LINKS.github, '_blank', 'noopener')],
    ['Links', '💼', 'LinkedIn profile', () => window.open(LINKS.linkedin, '_blank', 'noopener')],
  ].map(([group, icon, label, run, hint]) => ({ group, icon, label, run, hint }));
  let ckSel = 0, ckFiltered = ITEMS;
  const fuzzy = (q, s) => { s = s.toLowerCase(); let i = 0; for (const ch of q) { i = s.indexOf(ch, i); if (i < 0) return false; i++; } return true; };
  const ckRender = () => {
    const q = ckIn.value.trim().toLowerCase();
    ckFiltered = q ? ITEMS.filter(it => fuzzy(q, it.label + ' ' + it.group)) : ITEMS;
    if (!ckFiltered.length) { ckList.innerHTML = '<div class="cmdk-empty">No results. Try "demo", "theme" or "resume".</div>'; return; }
    ckSel = Math.min(ckSel, ckFiltered.length - 1);
    let g = '', html = '';
    ckFiltered.forEach((it, i) => {
      if (it.group !== g) { g = it.group; html += `<div class="cmdk-group">${g}</div>`; }
      html += `<div class="cmdk-item${i === ckSel ? ' on' : ''}" role="option" data-i="${i}" aria-selected="${i === ckSel}"><span class="ci">${it.icon}</span>${esc(it.label)}${it.hint ? `<small>${it.hint}</small>` : ''}</div>`;
    });
    ckList.innerHTML = html;
    const on = $('.cmdk-item.on', ckList); if (on) on.scrollIntoView({ block: 'nearest' });
  };
  const ckOpen = () => { ck.classList.add('open'); ckIn.value = ''; ckSel = 0; ckRender(); ckIn.focus(); };
  const ckClose = () => ck.classList.remove('open');
  const ckRun = i => { const it = ckFiltered[i]; if (!it) return; ckClose(); it.run(); };
  ckIn.addEventListener('input', () => { ckSel = 0; ckRender(); });
  ckIn.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { ckSel = (ckSel + 1) % ckFiltered.length; ckRender(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { ckSel = (ckSel - 1 + ckFiltered.length) % ckFiltered.length; ckRender(); e.preventDefault(); }
    else if (e.key === 'Enter') ckRun(ckSel);
  });
  ckList.addEventListener('click', e => { const it = e.target.closest('.cmdk-item'); if (it) ckRun(+it.dataset.i); });
  ckList.addEventListener('mousemove', e => { const it = e.target.closest('.cmdk-item'); if (it && +it.dataset.i !== ckSel) { ckSel = +it.dataset.i; ckRender(); } });
  ck.addEventListener('click', e => { if (e.target === ck) ckClose(); });
  $('#cmdkBtn').addEventListener('click', ckOpen);
  $('#footCmdk').addEventListener('click', ckOpen);

  /* ---------- global keys ---------- */
  const typing = () => { const a = document.activeElement; return a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.isContentEditable); };
  const konami = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let kpos = 0;
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); ck.classList.contains('open') ? ckClose() : ckOpen(); return; }
    if (e.key === 'Escape') { ckClose(); pop.classList.remove('open'); links.classList.remove('open'); return; }
    if (!typing() && !ck.classList.contains('open')) {
      if (e.key === '/') { e.preventDefault(); ckOpen(); return; }
      if (e.key.toLowerCase() === 't' && !e.ctrlKey && !e.metaKey && !e.altKey) T.toggle();
    }
    kpos = (e.key === konami[kpos] || e.key.toLowerCase() === konami[kpos]) ? kpos + 1 : (e.key === konami[0] ? 1 : 0);
    if (kpos === konami.length) { kpos = 0; confetti(); toast('🎮 Konami unlocked: you clearly read the footer. Let\'s talk!', 3500); }
  });

  /* ---------- confetti ---------- */
  function confetti() {
    if (reduce) { toast('🎉'); return; }
    const cv = $('#confetti'), ctx = cv.getContext('2d');
    cv.hidden = false; cv.width = innerWidth; cv.height = innerHeight;
    const cols = [T.css('--accent'), T.css('--accent2'), T.css('--warm'), '#f472b6', '#34d399'];
    const P = Array.from({ length: 170 }, () => ({
      x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .35,
      vx: (Math.random() - .5) * 16, vy: Math.random() * -14 - 4,
      s: Math.random() * 7 + 4, r: Math.random() * 6, vr: (Math.random() - .5) * .3,
      c: cols[Math.floor(Math.random() * cols.length)],
    }));
    const st = performance.now();
    const frame = n => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      P.forEach(p => {
        p.vy += .35; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
        ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore();
      });
      if (n - st < 3200) requestAnimationFrame(frame); else { cv.hidden = true; ctx.clearRect(0, 0, cv.width, cv.height); }
    };
    requestAnimationFrame(frame);
  }
  window.SMConfetti = confetti;
})();
