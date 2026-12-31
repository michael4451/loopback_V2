import { esc } from '../lib.js';
export const note = (title, text, kind = '') => `<div class="note ${kind}"><b>${title}</b><p>${text}</p></div>`;
export const like = (title, text) => note(title, text, 'like');
export const warn = (title, text) => note(title, text, 'warn');
export const danger = (title, text) => note(title, text, 'danger');
export const tool = id => `<div data-tool="${id}"></div>`;
export const flow = (...s) => `<div class="flow">${s.map(x => { const [a, b] = x.split('|'); return `<span>${a}${b ? `<small>${b}</small>` : ''}</span>`; }).join('<i aria-hidden="true">→</i>')}</div>`;
export const table = (head, rows) => `<div class="tw"><table><thead><tr>${head.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
/** Command block. `c` is a string, or {mac, win, linux} for per-system tabs. */
export function cmd(title, c, out) {
  const multi = typeof c !== 'string', names = { mac: 'macOS', win: 'Windows', linux: 'Linux' };
  return `<div class="cmd"${multi ? ' data-multi' : ''}><header><span>${title}</span><span class="os">${multi ? Object.keys(names).map(k => `<button type="button" data-os="${k}">${names[k]}</button>`).join('') : ''}<button type="button" class="cp">Copy</button></span></header>${multi ? Object.keys(names).map(k => `<pre class="c" data-for="${k}" tabindex="0">${esc(c[k])}</pre>`).join('') : `<pre class="c" tabindex="0">${esc(c)}</pre>`}${out ? `<pre class="out" tabindex="0">${esc(out)}</pre>` : ''}</div>`;
}
