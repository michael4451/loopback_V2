import { h, store, shuffle, btn, dot, seg, esc } from './lib.js';
import { MODULES } from './content/index.js';
import { TOOLS } from './tools/index.js';
import { GLOSSARY, PORTS, STATUS, COMMANDS, CIDRS } from './content/reference.js';

const LESSONS = MODULES.flatMap(m => m.lessons.map(l => ({ ...l, mod: m })));
const byId = Object.fromEntries(LESSONS.map(l => [l.id, l]));
const main = document.getElementById('main');
let cleanup = [];
const done = () => store.get('done', {});
const markDone = id => { const d = done(); if (!d[id]) { d[id] = Date.now(); store.set('done', d); drawSide(); } };
const nextLesson = () => LESSONS.find(l => !done()[l.id]);

const ICON = {
  learn: '<path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z"/>',
  tools: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3M13 15h4"/>',
  practice: '<rect x="7" y="7" width="13" height="13" rx="2"/><path d="M4 16V6a2 2 0 0 1 2-2h10"/>',
  reference: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
};
const icon = n => { const s = h('span', { html: `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>` }); return s.firstChild; };
const NAV = [['learn', 'Learn', '#/'], ['tools', 'Tools', '#/tools'], ['terminal', 'Terminal', '#/terminal'], ['practice', 'Practice', '#/practice'], ['reference', 'Reference', '#/reference']];
const brand = () => h('a', { class: 'brand', href: '#/' }, h('img', { src: 'icons/icon.svg', alt: '' }), 'Loopback');

let route = { tab: 'learn' };
function drawSide() {
  const side = document.getElementById('side'), top = side.scrollTop, d = done();
  const cur = t => route.tab === t && !route.lesson ? 'page' : null;
  side.replaceChildren(brand(),
    ...NAV.map(([k, t, u]) => h('a', { class: 'nl', href: u, 'aria-current': cur(k) }, icon(k), t)),
    h('a', { class: 'nl', href: '#/search', 'aria-current': cur('search') }, icon('search'), 'Search'),
    h('a', { class: 'nl', href: '#/settings', 'aria-current': cur('settings') }, icon('settings'), 'Settings'),
    h('hr'),
    ...MODULES.map(m => h('details', { open: byId[route.lesson]?.mod === m || route.module === m.id },
      h('summary', null, h('span', null, m.title), h('span', null, `${m.lessons.filter(l => d[l.id]).length}/${m.lessons.length}`)),
      m.lessons.map(l => h('a', { class: 'll', href: '#/learn/' + l.id, 'aria-current': route.lesson === l.id ? 'page' : null }, dot(d[l.id]), l.title)))));
  side.scrollTop = top;
  document.getElementById('tabs').replaceChildren(...NAV.map(([k, t, u]) => h('a', { href: u, 'aria-current': route.tab === k ? 'page' : null }, icon(k), t)));
}
document.getElementById('top').append(brand(), h('div', null, h('a', { href: '#/search', 'aria-label': 'Search' }, icon('search')), h('a', { href: '#/settings', 'aria-label': 'Settings' }, icon('settings'))));

function mountTool(id, embedded) {
  const t = TOOLS[id], body = h('div');
  const c = t.mount(body);
  if (typeof c === 'function') cleanup.push(c);
  return h('section', { class: 'toolbox', 'aria-label': t.title }, embedded && h('h3', null, t.title), h('p', { class: 'how' }, t.how), body);
}

/* ---------- quiz ---------- */
// In the content files the first option is always the correct one; options are shuffled here.
function question([text, opts, why], onAnswer) {
  const fs = h('fieldset', { class: 'q' }, h('legend', { html: text }));
  const fb = h('div', { class: 'why', role: 'status' });
  const bs = shuffle(opts.map((o, i) => ({ o, i }))).map(({ o, i }) => {
    const b = h('button', { type: 'button', class: 'opt', html: o, onclick: () => {
      bs.forEach(x => { x.disabled = true; if (x.right) x.classList.add('right'); });
      if (i) b.classList.add('wrong');
      fb.innerHTML = `<b>${i ? 'Not quite.' : 'Correct.'}</b> ${why}`;
      onAnswer(!i);
    } });
    b.right = !i;
    return b;
  });
  fs.append(...bs, fb);
  return fs;
}

/* ---------- views ---------- */
function home() {
  const d = done(), n = Object.keys(d).filter(k => byId[k]).length, nx = nextLesson();
  const layer = (c, t, s, id) => h('a', { class: 'l-' + c, href: '#/learn/' + id }, t, h('small', null, s));
  main.append(
    h('div', { class: 'hero' },
      h('div', null, h('h1', null, n ? (nx ? 'Pick up where you left off' : 'Course complete') : 'Understand the internet by taking it apart'),
        h('p', null, n ? `${n} of ${LESSONS.length} lessons done.${nx ? ` Next: ${nx.title}.` : ' Keep your skills fresh in Practice and Fix-it lab.'}` : 'Networking, HTTPS, hosting, cloud and security, from zero. Short lessons, working simulators, and a safe terminal. It all runs offline.'),
        h('div', { class: 'row' }, h('a', { class: 'btn p', href: nx ? '#/learn/' + nx.id : '#/tools/fixit' }, n ? (nx ? 'Continue' : 'Open Fix-it lab') : 'Start lesson 1'), h('a', { class: 'btn', href: '#/tools/journey' }, 'Watch a web request'))),
      h('div', { class: 'stack', 'aria-label': 'The layers you will learn' },
        layer('app', 'Application', 'HTTP, DNS, SSH', 'http'), layer('tls', 'Encryption', 'TLS, the S in HTTPS', 'tls'), layer('tra', 'Transport', 'TCP, UDP, ports', 'tcp'), layer('net', 'Internet', 'IP addresses, routing', 'ip-addresses'), layer('lnk', 'Link', 'Wi-Fi, Ethernet, MAC', 'local-network'))),
    h('h2', null, 'Course'),
    h('ol', { class: 'mods' }, MODULES.map(m => {
      const k = m.lessons.filter(l => d[l.id]).length;
      return h('li', null, h('a', { href: '#/module/' + m.id }, h('div', null, h('h3', null, m.title), h('p', null, m.desc)),
        h('div', null, h('span', { class: 'sm mut' }, `${k} of ${m.lessons.length}`), h('div', { class: 'bar' }, h('i', { style: `width:${k / m.lessons.length * 100}%` })))));
    })));
  if (!matchMedia('(display-mode: standalone)').matches && !navigator.standalone)
    main.append(h('div', { class: 'note', style: 'margin-top:32px' }, h('b', null, 'Use it offline on your iPad'), h('p', null, 'In Safari, tap Share, then Add to Home Screen. Open it once from the new icon while online, and it works without internet after that.')));
}

function moduleView(id) {
  const m = MODULES.find(x => x.id === id); if (!m) return missing();
  const d = done();
  main.append(h('p', { class: 'crumb' }, h('a', { href: '#/' }, 'Course')), h('h1', null, m.title), h('p', { class: 'lead' }, m.desc),
    h('ol', { class: 'mods' }, m.lessons.map(l => h('li', null, h('a', { href: '#/learn/' + l.id, style: 'grid-template-columns:auto minmax(0,1fr);gap:14px' }, dot(d[l.id]), h('div', null, h('h3', null, l.title), h('p', null, l.lead)))))));
}

function lesson(id) {
  const l = byId[id]; if (!l) return missing();
  const i = LESSONS.findIndex(x => x.id === id), prev = LESSONS[i - 1], next = LESSONS[i + 1];
  const body = h('div', { class: 'prose', html: l.body });
  body.querySelectorAll('[data-tool]').forEach(p => p.replaceWith(mountTool(p.dataset.tool, true)));
  const mark = btn('', () => { markDone(id); label(); });
  const label = () => { const y = !!done()[id]; mark.textContent = y ? 'Lesson complete' : 'Mark as complete'; mark.disabled = y; };
  label();
  let ans = 0, good = 0;
  const score = h('p', { role: 'status', style: 'font-weight:600' });
  main.append(h('article', null,
    h('p', { class: 'crumb' }, h('a', { href: '#/module/' + l.mod.id }, l.mod.title), ` · Lesson ${i + 1} of ${LESSONS.length}`),
    h('h1', null, l.title), h('p', { class: 'lead' }, l.lead), body,
    h('div', { class: 'prose' }, h('h2', null, 'Remember'), h('ul', { class: 'take', html: l.take.map(t => `<li>${t}</li>`).join('') }), h('h2', null, 'Check yourself')),
    l.quiz.map(q => question(q, ok => {
      ans++; good += ok; miss(q, ok);
      if (ans === l.quiz.length) { score.textContent = `${good} of ${ans} correct.` + (good === ans ? ' Lesson complete.' : ' Read the explanations, then carry on.'); markDone(id); label(); }
    })), score,
    h('div', { class: 'pn' }, prev ? h('a', { class: 'btn', href: '#/learn/' + prev.id }, 'Back') : h('span'), h('div', { class: 'row' }, mark, next && h('a', { class: 'btn p', href: '#/learn/' + next.id }, 'Next: ' + next.title)))));
}
const miss = (q, ok) => { const m = store.get('miss', {}); if (ok) delete m[q[0]]; else m[q[0]] = 1; store.set('miss', m); };

function toolsIndex() {
  main.append(h('h1', null, 'Tools and labs'), h('p', { class: 'lead' }, 'Everything here runs on this device. Break things freely.'));
  for (const g of ['Networking', 'Web', 'Security', 'Cloud and servers'])
    main.append(h('section', { class: 'sect', style: 'margin-top:28px' }, h('h2', null, g), h('div', { class: 'grid' },
      Object.entries(TOOLS).filter(([, t]) => t.group === g).map(([id, t]) => h('a', { class: 'card', href: id === 'terminal' ? '#/terminal' : '#/tools/' + id }, h('h3', null, t.title), h('p', null, t.desc))))));
}
function toolView(id) {
  const t = TOOLS[id]; if (!t) return missing();
  const used = LESSONS.filter(l => l.body.includes(`data-tool="${id}"`));
  main.append(h('p', { class: 'crumb' }, h('a', { href: '#/tools' }, 'Tools and labs')), h('h1', null, t.title), mountTool(id));
  if (used.length) main.append(h('p', null, 'Explained in: ', used.map((l, i) => [i ? ', ' : '', h('a', { href: '#/learn/' + l.id }, l.title)])));
}

/* ---------- practice: Leitner flashcards + mixed quiz ---------- */
const GAP = [0, 1, 3, 7, 16, 35]; // days before a card in box n is due again
function practice() {
  const area = h('div', { style: 'margin-top:24px' });
  const cards = () => {
    const st = store.get('cards', {}), now = Date.now();
    const seen = GLOSSARY.filter(g => st[g[0]]), due = seen.filter(g => st[g[0]].due <= now);
    const fresh = GLOSSARY.filter(g => !st[g[0]]).slice(0, Math.max(0, 12 - due.length));
    let deck = shuffle([...due, ...fresh]), k = 0;
    const total = deck.length;
    const show = () => {
      if (k >= deck.length) return area.replaceChildren(h('div', { class: 'res good' }, h('h3', null, total ? 'Session finished' : 'Nothing due right now'), h('p', null, 'Cards you knew come back in a few days; the ones you missed come back sooner.')), h('p', { style: 'margin-top:14px' }, btn('Study more cards', cards)));
      const [t, def] = deck[k];
      let open = false;
      const card = h('button', { type: 'button', class: 'flip', onclick: () => flip() }, h('div', null, h('strong', null, t), h('p', { class: 'mut sm', style: 'margin:12px 0 0' }, 'Say what it means, then tap to check')));
      const grade = h('div', { class: 'row', style: 'justify-content:center;margin-top:16px', hidden: true },
        btn('Missed it', () => rate(0)), btn('Knew it', () => rate(1), 'p'));
      const flip = () => { if (open) return; open = true; card.replaceChildren(h('div', { class: 'fade' }, h('strong', null, t), h('p', { style: 'margin:14px auto 0;max-width:52ch' }, def))); grade.hidden = false; };
      const rate = ok => {
        const s = store.get('cards', {}), b = ok ? Math.min(5, (s[t]?.b || 0) + 1) : 0;
        s[t] = { b, due: Date.now() + GAP[b] * 864e5 }; store.set('cards', s);
        if (!ok) deck.push(deck[k]);
        k++; show();
      };
      area.replaceChildren(h('p', { class: 'mut' }, `${deck.length - k} left in this session`), card, grade);
    };
    show();
  };
  const quiz = () => {
    const m = store.get('miss', {}), all = LESSONS.flatMap(l => l.quiz.map(q => ({ q, l })));
    const missed = shuffle(all.filter(x => m[x.q[0]])).slice(0, 5);
    const set = [...missed, ...shuffle(all.filter(x => !m[x.q[0]]))].slice(0, 10);
    let n = 0, good = 0;
    const res = h('div');
    area.replaceChildren(h('p', { class: 'mut' }, missed.length ? `10 mixed questions, including ${missed.length} you missed before.` : '10 mixed questions from the whole course.'),
      ...set.map(({ q, l }) => { const el = question(q, ok => { n++; good += ok; miss(q, ok); el.append(h('p', { class: 'sm' }, h('a', { href: '#/learn/' + l.id }, 'Lesson: ' + l.title))); if (n === set.length) res.replaceChildren(h('div', { class: 'res good' }, h('h3', null, `${good} of ${n} correct`)), h('p', { style: 'margin-top:14px' }, btn('New set of questions', () => { quiz(); scrollTo(0, 0); }, 'p'))); }); return el; }), res);
  };
  main.append(h('h1', null, 'Practice'), h('p', { class: 'lead' }, 'Short, repeated recall is what makes this stick. A few minutes a day beats an hour a week.'),
    seg([['c', 'Flashcards'], ['q', 'Mixed quiz']], 'c', v => v === 'c' ? cards() : quiz(), 'Practice type'), area);
  cards();
}

/* ---------- reference ---------- */
function reference(tab = 'glossary') {
  const area = h('div', { style: 'margin-top:20px' });
  const tbl = (heads, rows) => h('div', { class: 'tw' }, h('table', null, h('thead', null, h('tr', null, heads.map(x => h('th', { scope: 'col' }, x)))), h('tbody', null, rows.map(r => h('tr', null, r.map((c, i) => h('td', { html: i === 0 ? `<b>${esc(c)}</b>` : esc(c) })))))));
  const DATA = { glossary: [['Term', 'Meaning'], GLOSSARY], ports: [['Port', 'Service', 'Protocol', 'Open to the internet?'], PORTS], status: [['Code', 'Meaning', 'What to do'], STATUS], commands: [['Goal', 'macOS', 'Windows', 'Linux'], COMMANDS], cidr: [['Prefix', 'Mask', 'Addresses', 'Typical use'], CIDRS] };
  const q = h('input', { class: 'in', type: 'search', placeholder: 'Filter this table', 'aria-label': 'Filter this table', oninput: () => draw() });
  const draw = () => { const [hd, rows] = DATA[tab], s = q.value.toLowerCase(); const r = rows.filter(x => x.join(' ').toLowerCase().includes(s)); area.replaceChildren(r.length ? tbl(hd, r) : h('p', null, 'No matches. Try a shorter word.')); };
  main.append(h('h1', null, 'Reference'), h('p', { class: 'lead' }, 'Look things up while you work.'),
    seg([['glossary', 'Glossary'], ['commands', 'Commands'], ['ports', 'Ports'], ['status', 'HTTP status'], ['cidr', 'CIDR sizes']], tab, v => { tab = v; draw(); }, 'Table'),
    h('div', { style: 'margin-top:16px;max-width:420px' }, q), area);
  draw();
}

const plain = s => { const d = document.createElement('div'); d.innerHTML = s; return d.textContent.replace(/\s+/g, ' '); };
let index;
function search() {
  index ||= [...LESSONS.map(l => ({ t: l.title, u: '#/learn/' + l.id, k: 'Lesson', x: l.lead + ' ' + plain(l.body) })), ...Object.entries(TOOLS).map(([id, t]) => ({ t: t.title, u: '#/tools/' + id, k: 'Tool', x: t.desc })), ...GLOSSARY.map(g => ({ t: g[0], u: '#/reference', k: 'Glossary', x: g[1] }))];
  const out = h('div', { role: 'region', 'aria-label': 'Results' });
  const run = v => {
    const w = v.toLowerCase().trim(); store.set('q', v);
    if (w.length < 2) return out.replaceChildren(h('p', { class: 'mut' }, 'Try “port forwarding”, “CORS” or “refused”.'));
    const hits = index.map(x => { const a = x.t.toLowerCase().indexOf(w), b = x.x.toLowerCase().indexOf(w); return { ...x, s: a === 0 ? 3 : a > 0 ? 2 : b >= 0 ? 1 : 0, b }; }).filter(x => x.s).sort((a, b) => b.s - a.s).slice(0, 25);
    out.replaceChildren(hits.length ? h('ul', { class: 'mods' }, hits.map(x => h('li', null, h('a', { href: x.u, style: 'grid-template-columns:minmax(0,1fr) auto' }, h('div', null, h('h3', null, x.t), h('p', null, x.b > 50 ? '…' + x.x.slice(x.b - 40, x.b + 110) + '…' : x.x.slice(0, 150))), h('span', { class: 'pill neu' }, x.k))))) : h('p', null, 'Nothing found. Try a simpler word.'));
  };
  const inp = h('input', { class: 'in', type: 'search', 'aria-label': 'Search lessons, tools and glossary', placeholder: 'Lessons, tools, terms', value: store.get('q', ''), oninput: e => run(e.target.value) });
  main.append(h('h1', null, 'Search'), h('div', { style: 'max-width:520px;margin:18px 0' }, inp), out);
  run(inp.value); inp.focus({ preventScroll: true });
}

function settings() {
  const ta = h('textarea', { class: 'in', rows: 4, spellcheck: 'false' }), msg = h('p', { role: 'status', class: 'sm' });
  const KEYS = ['done', 'miss', 'cards'];
  main.append(h('h1', null, 'Settings'),
    h('section', { class: 'sect', style: 'margin-top:24px' }, h('h2', null, 'Appearance'), h('p', { style: 'margin-top:10px' }, seg([['auto', 'Match iPad'], ['light', 'Light'], ['dark', 'Dark']], store.get('theme', 'auto'), v => { store.set('theme', v); if (v === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = v; }, 'Theme'))),
    h('section', { class: 'sect' }, h('h2', null, 'Your computer'), h('p', { style: 'margin-top:6px' }, 'Command examples open on this system first.'), seg([['mac', 'macOS'], ['win', 'Windows'], ['linux', 'Linux']], os(), setOs, 'Computer system')),
    h('section', { class: 'sect' }, h('h2', null, 'Back up or move your progress'), h('p', { style: 'margin-top:6px;max-width:64ch' }, 'Progress is saved only on this device. Make a backup, keep the text somewhere safe, and paste it here to restore. Safari and the Home Screen app keep separate progress.'),
      field2('Backup text', ta), h('div', { class: 'row', style: 'margin-top:10px' },
        btn('Make backup', () => { ta.value = btoa(unescape(encodeURIComponent(JSON.stringify(Object.fromEntries(KEYS.map(k => [k, store.get(k, {})])))))); ta.select(); msg.textContent = 'Backup is in the box. Copy it.'; }),
        btn('Restore from text', () => { try { const o = JSON.parse(decodeURIComponent(escape(atob(ta.value.trim())))); if (!o.done) throw 0; KEYS.forEach(k => o[k] && store.set(k, o[k])); drawSide(); msg.textContent = 'Progress restored.'; } catch { msg.textContent = 'That text is not a Loopback backup. Copy all of it and try again.'; } })), msg),
    h('section', { class: 'sect' }, h('h2', null, 'Start over'), h('p', { style: 'margin-top:6px' }, 'Clears finished lessons, quiz history and flashcards.'), btn('Reset progress', () => { if (confirm('Clear all your progress on this device?')) { KEYS.forEach(k => store.set(k, {})); drawSide(); toast('Progress cleared'); } })));
}
const field2 = (l, i) => h('label', { class: 'fld', style: 'max-width:640px' }, l, i);
function missing() { main.append(h('h1', null, 'Page not found'), h('p', { class: 'lead' }, 'That link does not match a lesson or tool.'), h('a', { class: 'btn p', href: '#/' }, 'Go to the course')); }

/* ---------- command blocks: OS tabs + copy ---------- */
const os = () => store.get('os', /Win/.test(navigator.platform) ? 'win' : /Linux/.test(navigator.platform) ? 'linux' : 'mac');
function setOs(v) { store.set('os', v); applyOs(); }
function applyOs() {
  const v = os();
  document.querySelectorAll('.cmd[data-multi]').forEach(c => {
    c.querySelectorAll('[data-os]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.os === v)));
    c.querySelectorAll('[data-for]').forEach(p => { p.hidden = p.dataset.for !== v; });
  });
}
document.addEventListener('click', async e => {
  const b = e.target.closest('.cmd [data-os]'); if (b) return setOs(b.dataset.os);
  const c = e.target.closest('.cp');
  if (c) { try { await navigator.clipboard.writeText(c.closest('.cmd').querySelector('pre.c:not([hidden])').textContent); c.textContent = 'Copied'; } catch { c.textContent = 'Select and copy'; } setTimeout(() => { c.textContent = 'Copy'; }, 1500); }
});

let tt;
function toast(text, action, fn) {
  const t = document.getElementById('toast'); clearTimeout(tt);
  t.replaceChildren(h('div', null, text, action && btn(action, fn)));
  if (!action) tt = setTimeout(() => t.replaceChildren(), 3500);
}

/* ---------- router ---------- */
function render() {
  cleanup.forEach(f => f()); cleanup = [];
  const [a = '', b] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  route = { tab: { '': 'learn', learn: 'learn', module: 'learn' }[a] || a, lesson: a === 'learn' ? b : null, module: a === 'module' ? b : null };
  main.replaceChildren();
  ({ '': home, learn: () => lesson(b), module: () => moduleView(b), tools: () => b ? toolView(b) : toolsIndex(), terminal: () => { main.append(h('h1', null, TOOLS.terminal.title), mountTool('terminal')); }, practice, reference: () => reference(), search, settings }[a] || missing)();
  drawSide(); applyOs();
  document.title = (main.querySelector('h1')?.textContent || 'Learn') + ' · Loopback';
  scrollTo(0, 0);
  document.querySelector('#side .ll[aria-current]')?.scrollIntoView({ block: 'nearest' });
  if (a !== 'search') main.focus({ preventScroll: true });
}
document.querySelector('.skip').addEventListener('click', e => { e.preventDefault(); main.focus(); });
addEventListener('hashchange', render);
render();

/* ---------- offline ---------- */
if ('serviceWorker' in navigator) {
  const had = !!navigator.serviceWorker.controller;
  let asked = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (asked) location.reload(); else if (!had) toast('Ready to use offline'); });
  navigator.serviceWorker.register('sw.js').then(reg => {
    const offer = w => toast('A new version is ready.', 'Update', () => { asked = true; w.postMessage('update'); });
    if (reg.waiting && had) offer(reg.waiting);
    reg.addEventListener('updatefound', () => { const w = reg.installing; w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w); }); });
  }).catch(() => { /* unsupported or private mode: app still works online */ });
  navigator.storage?.persist?.();
}
