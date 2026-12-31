import { h, btn, field, select, dot, store, seg, esc } from '../lib.js';

export const http = { title: 'HTTP request lab', group: 'Web', desc: 'Send requests to a pretend API and meet every status code you will need.',
  how: 'This little server lives inside the app. Its key is the word secret, sent as “Bearer secret”. Try to complete the missions.',
  mount(root) {
    let notes = [{ id: 1, text: 'Learn TCP' }, { id: 2, text: 'Buy a domain' }], nid = 3; const got = {};
    const M = [['200', 'Read the list of notes'], ['401', 'Try to create a note without a key'], ['201', 'Create a note'], ['400', 'Send broken JSON'], ['404', 'Ask for something that does not exist'], ['301', 'Find the page that moved: /old-home'], ['405', 'Use a method that a path does not allow'], ['204', 'Delete a note'], ['500', 'Visit /crash and see a server fault']];
    const meth = select(['GET', 'POST', 'DELETE', 'PUT'], 'GET', () => draft()), path = h('input', { class: 'in mono', value: '/api/notes', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', oninput: () => draft() }), auth = h('input', { class: 'in mono', placeholder: 'Bearer secret', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', oninput: () => draft() }), body = h('textarea', { class: 'in mono', rows: 3, spellcheck: 'false', autocapitalize: 'off', oninput: () => draft() });
    body.value = '{"text": "Buy milk"}';
    const rq = h('pre', { class: 'raw' }), rs = h('pre', { class: 'raw', role: 'status' }), why = h('p', { style: 'margin-top:12px' }), ms = h('ul', { class: 'miss' }), bw = field('Body (JSON)', body);
    const draft = () => { const b = /POST|PUT/.test(meth.value); bw.hidden = !b; rq.textContent = `${meth.value} ${path.value || '/'} HTTP/1.1\nHost: api.example.com\n${auth.value ? `Authorization: ${auth.value}\n` : ''}${b ? `Content-Type: application/json\nContent-Length: ${new TextEncoder().encode(body.value).length}\n\n${body.value}` : ''}`; };
    const serve = () => {
      const m = meth.value, p = (path.value || '/').split(/[?#]/)[0].replace(/(.)\/$/, '$1'), ok = auth.value.trim() === 'Bearer secret', id = p.match(/^\/api\/notes\/(\d+)$/)?.[1], J = 'application/json';
      const no = [401, 'Unauthorized', J, { error: 'Send Authorization: Bearer <key>' }, 'The server does not know who you are. Add the key and try again.'];
      if (p === '/' ) return m === 'GET' ? [200, 'OK', 'text/html', '<h1>Notes API</h1>', 'A normal page.'] : [405, 'Method Not Allowed', J, { error: 'Use GET' }, 'The path exists, but not for this method.', 'Allow: GET'];
      if (p === '/old-home') return [301, 'Moved Permanently', '', '', 'The Location header says where to go. A browser follows it on its own.', 'Location: /'];
      if (p === '/crash') return [500, 'Internal Server Error', J, { error: 'Something broke' }, 'Your request was fine. The code on the server failed, so the answer is in its logs.'];
      if (p === '/api/notes') {
        if (m === 'GET') return [200, 'OK', J, notes, 'Reading worked. This API lets anyone read, but not write.'];
        if (m !== 'POST') return [405, 'Method Not Allowed', J, { error: 'Use GET or POST' }, 'You cannot delete or replace the whole list. Name one note, such as /api/notes/1.', 'Allow: GET, POST'];
        if (!ok) return no; let d; try { d = JSON.parse(body.value); } catch { return [400, 'Bad Request', J, { error: 'Invalid JSON' }, 'The body is not valid JSON. Names and text need double quotes.']; }
        if (!d || typeof d.text !== 'string' || !d.text) return [422, 'Unprocessable Content', J, { error: '"text" is required' }, 'Valid JSON, but the content is not what the API needs.'];
        const x = { id: nid++, text: d.text }; notes.push(x); return [201, 'Created', J, x, 'The note was made. Send the same POST twice and you get two notes. That is why POST is not safe to repeat.', `Location: /api/notes/${x.id}`];
      }
      if (id) { const n = notes.find(x => x.id === +id); if (m !== 'GET' && !ok) return no; if (!n) return [404, 'Not Found', J, { error: 'No such note' }, 'The path has the right form, but that note does not exist.'];
        if (m === 'GET') return [200, 'OK', J, n, 'One item.']; if (m === 'DELETE') { notes = notes.filter(x => x !== n); return [204, 'No Content', '', '', 'Deleted. There is nothing to send back.']; }
        if (m === 'PUT') { try { const d = JSON.parse(body.value); if (typeof d?.text !== 'string') throw 0; n.text = d.text; return [200, 'OK', J, n, 'Replaced. Repeating it changes nothing more.']; } catch { return [400, 'Bad Request', J, { error: 'Invalid body' }, 'PUT needs JSON with a "text" value.']; } }
        return [405, 'Method Not Allowed', J, { error: 'Use GET, PUT or DELETE' }, 'POST creates new items on the list, not on a single note.', 'Allow: GET, PUT, DELETE']; }
      return [404, 'Not Found', J, { error: 'Not found' }, 'Nothing lives at this path.'];
    };
    const marks = () => ms.replaceChildren(...M.map(([c, t]) => h('li', null, dot(got[c]), h('span', null, t, got[c] ? h('b', null, ` (${c})`) : ''))));
    const send = () => { draft(); const [c, n, ct, b, w, extra] = serve(); got[c] = 1; const s = typeof b === 'string' ? b : JSON.stringify(b, null, 2); rs.textContent = `HTTP/1.1 ${c} ${n}\n${ct ? `Content-Type: ${ct}\n` : ''}${extra ? extra + '\n' : ''}${s ? '\n' + s : ''}`; why.textContent = w; marks(); };
    root.append(h('div', { class: 'two' }, h('div', { style: 'display:grid;gap:12px;align-content:start' }, h('div', { style: 'display:grid;grid-template-columns:120px minmax(0,1fr);gap:10px' }, field('Method', meth), field('Path', path)), field('Authorization header', auth), bw, btn('Send request', send, 'p')),
      h('div', null, h('b', { class: 'sm' }, 'Your request, as sent'), rq)), h('div', { style: 'margin-top:16px' }, h('b', { class: 'sm' }, 'Response'), rs, why), h('h4', { style: 'margin:18px 0 6px' }, 'Missions'), ms);
    draft(); marks();
  } };

const T = {
  'Profile card': [`<main class="card">
  <h1>Hello, I'm Sam</h1>
  <p>I am learning how the web works.</p>
  <button id="wave">Say hello</button>
</main>`, `body {
  font-family: system-ui;
  display: grid;
  place-items: center;
  min-height: 90vh;
  background: #e8eef7;
}
.card {
  background: white;
  padding: 2rem;
  border-radius: 12px;
}`, `const button = document.querySelector('#wave');
let count = 0;
button.addEventListener('click', () => {
  count++;
  button.textContent = 'Hello! x' + count;
});`],
  'To-do list': [`<h1>To do</h1>
<form>
  <input name="task" placeholder="New task" required>
  <button>Add</button>
</form>
<ul></ul>`, `body { font-family: system-ui; padding: 1rem; }
input, button { font-size: 1rem; padding: .5rem; }
li.done { text-decoration: line-through; color: gray; }`, `const form = document.querySelector('form');
const list = document.querySelector('ul');

form.addEventListener('submit', event => {
  event.preventDefault();      // do not reload the page
  const li = document.createElement('li');
  li.textContent = form.task.value;   // textContent is safe from XSS
  li.onclick = () => li.classList.toggle('done');
  list.append(li);
  form.reset();
});`],
  'Page layout': [`<header>My site</header>
<nav><a href="#">Home</a> <a href="#">About</a></nav>
<section>
  <article>One</article>
  <article>Two</article>
  <article>Three</article>
</section>`, `body { margin: 0; font-family: system-ui; }
header { background: #1d4fd7; color: white; padding: 1rem; font-size: 1.4rem; }
nav { padding: 1rem; }
/* As many columns as fit, each at least 140px */
section {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 1rem;
  padding: 1rem;
}
article { background: #e1e9fd; padding: 2rem; border-radius: 8px; }`, `// Try changing 140px in the CSS to 300px.`],
};
export const playground = { title: 'Web page playground', group: 'Web', desc: 'Write HTML, CSS and JavaScript, see it live, and save the file.',
  how: 'Edit any tab and the preview updates. Your work is saved on this device.',
  mount(root) {
    let code = store.get('play', T['Profile card']), tab = 0, tm; const names = ['HTML', 'CSS', 'JavaScript'];
    const ta = h('textarea', { class: 'in code', spellcheck: 'false', autocapitalize: 'off', autocorrect: 'off', 'aria-label': 'Code', oninput: () => { code[tab] = ta.value; store.set('play', code); clearTimeout(tm); tm = setTimeout(show, 400); } });
    const fr = h('iframe', { class: 'prev', sandbox: 'allow-scripts allow-forms', title: 'Preview' });
    const page = () => `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>My page</title>\n<style>\n${code[1]}\n</style>\n</head>\n<body>\n${code[0]}\n<script>\n${code[2]}\n<\/script>\n</body>\n</html>`;
    const show = () => { fr.srcdoc = page(); }, load = () => { ta.value = code[tab]; };
    const save = () => { const a = h('a', { href: URL.createObjectURL(new Blob([page()], { type: 'text/html' })), download: 'index.html' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
    root.append(h('div', { class: 'row end', style: 'margin-bottom:12px' }, seg(names.map((n, i) => [i, n]), 0, v => { tab = v; load(); }, 'File'), field('Start from', select(['Choose an example', ...Object.keys(T)], 'Choose an example', v => { if (T[v]) { code = [...T[v]]; store.set('play', code); load(); show(); } })), btn('Save as index.html', save)),
      h('div', { class: 'two' }, ta, fr));
    load(); show(); return () => clearTimeout(tm);
  } };
