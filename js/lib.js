// Small DOM + storage helpers shared by every view and tool.
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'class') el.className = v;
    else if (k === 'value') el.value = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(Infinity)) if (c != null && c !== false) el.append(c);
  return el;
}

export const store = {
  get(k, d) { try { const v = localStorage.getItem('lb.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('lb.' + k, JSON.stringify(v)); } catch { /* storage full or blocked: keep running */ } },
};

export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const field = (label, input) => h('label', { class: 'fld' }, label, input);
export const btn = (label, onclick, cls = '') => h('button', { type: 'button', class: 'btn ' + cls, onclick }, label);
export const select = (opts, value, onchange) => {
  const s = h('select', { class: 'in', onchange: e => onchange?.(e.target.value) }, opts.map(o => Array.isArray(o) ? h('option', { value: o[0] }, o[1]) : h('option', { value: o }, o)));
  if (value != null) s.value = value;
  return s;
};
export function seg(opts, value, onpick, label) {
  const root = h('div', { class: 'seg', role: 'group', 'aria-label': label || 'Options' });
  opts.forEach(([v, t]) => root.append(h('button', { type: 'button', 'aria-pressed': String(v === value), onclick: e => {
    root.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
    onpick(v);
  } }, t)));
  return root;
}
export const pill = (ok, yes, no) => h('span', { class: 'pill ' + (ok ? 'ok' : 'bad') }, ok ? yes : no);
export const dot = done => h('span', { class: 'dot' + (done ? ' d' : ''), role: 'img', 'aria-label': done ? 'Done' : 'Not done' });

// IPv4 maths
export function parseIp(s) {
  const p = String(s).trim().split('.');
  if (p.length !== 4 || p.some(x => !/^\d{1,3}$/.test(x) || +x > 255)) return null;
  return p.reduce((n, x) => n * 256 + +x, 0);
}
export const ipStr = n => [24, 16, 8, 0].map(b => Math.floor(n / 2 ** b) % 256).join('.');
export const netOf = (ip, p) => Math.floor(ip / 2 ** (32 - p)) * 2 ** (32 - p);
export function parseCidr(s) {
  const [a, b] = String(s).trim().split('/');
  const ip = parseIp(a), p = b === undefined ? 32 : /^\d{1,2}$/.test(b) ? +b : 99;
  return ip == null || p > 32 ? null : { ip, p, net: netOf(ip, p) };
}
export const inCidr = (ip, c) => netOf(ip, c.p) === c.net;
export function ipKind(n) {
  const t = [['10.0.0.0/8', 'Private (10.x)'], ['172.16.0.0/12', 'Private (172.16 to 172.31)'], ['192.168.0.0/16', 'Private (192.168.x)'], ['127.0.0.0/8', 'Loopback (this computer)'], ['169.254.0.0/16', 'Link-local (no DHCP answer)'], ['100.64.0.0/10', 'Carrier NAT (shared by your ISP)'], ['224.0.0.0/4', 'Multicast'], ['0.0.0.0/8', 'Special ("this network")'], ['240.0.0.0/4', 'Reserved'],
    ['192.0.2.0/24', 'Documentation example'], ['198.51.100.0/24', 'Documentation example'], ['203.0.113.0/24', 'Documentation example']];
  return (t.find(([c]) => inCidr(n, parseCidr(c))) || [0, 'Public (routable on the internet)'])[1];
}
