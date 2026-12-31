import { h, btn, seg, field, pill, shuffle, esc } from '../lib.js';
const enc = new TextEncoder(), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const area = (v, on, rows = 2) => { const t = h('textarea', { class: 'in', rows, spellcheck: 'false', oninput: on }); t.value = v; return t; };


const cryptoLab = { title: 'Crypto lab', group: 'Security', desc: 'Hash, encrypt and sign real data with your browser’s own cryptography.',
  how: 'This uses real algorithms: SHA-256, AES-256-GCM and ECDSA P-256. Nothing leaves your device.',
  mount(root) {
    const pane = h('div', { style: 'margin-top:16px' }), S = globalThis.crypto?.subtle;
    if (!S) return void root.append(h('p', null, 'Browsers allow cryptography only on secure pages. Open this app over HTTPS.'));
    const hash = () => {
      let base; const out = h('div', { role: 'status' });
      const a = area('Hello', () => go()), run = async () => { const d = hex(await S.digest('SHA-256', enc.encode(a.value))); base ??= d; const bits = [...d].reduce((n, c, i) => n + (parseInt(c, 16) ^ parseInt(base[i], 16)).toString(2).replace(/0/g, '').length, 0);
        out.replaceChildren(h('pre', { class: 'raw' }, d), h('p', { style: 'margin-top:10px' }, bits ? `${bits} of 256 bits changed (${Math.round(bits / 2.56)}%) compared with the first text. Even one letter changes about half.` : 'Now change one letter, or type a whole paragraph. The length stays at 64 characters.')); }, go = () => run();
      pane.replaceChildren(field('Text', a), h('p', { class: 'sm', style: 'margin:12px 0 0;font-weight:600' }, 'SHA-256 fingerprint'), out); run();
    };
    const encrypt = () => {
      const m = area('Meet me at noon'), k = h('input', { class: 'in', value: 'correct horse battery', autocapitalize: 'off' }), out = h('div', { role: 'status' }), k2 = h('input', { class: 'in', placeholder: 'Type the passphrase', autocapitalize: 'off' }), res = h('div', { role: 'status' }); let box;
      const key = async (p, salt) => S.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 200000 }, await S.importKey('raw', enc.encode(p), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
      const lock = async () => { const salt = globalThis.crypto.getRandomValues(new Uint8Array(16)), iv = globalThis.crypto.getRandomValues(new Uint8Array(12)); box = { salt, iv, ct: new Uint8Array(await S.encrypt({ name: 'AES-GCM', iv }, await key(k.value, salt), enc.encode(m.value))) }; res.replaceChildren();
        out.replaceChildren(h('pre', { class: 'raw' }, hex(box.ct)), h('p', { class: 'mut sm', style: 'margin-top:8px' }, 'Encrypt again, and the result differs. A fresh random value goes in each time, so equal messages do not look equal.'), h('div', { class: 'row end' }, field('Passphrase to open it', k2), btn('Decrypt', () => open(box.ct)), btn('Change one bit, then decrypt', () => { const c = box.ct.slice(); c[0] ^= 1; open(c, true); }))); };
      const open = async (ct, bent) => { try { const p = await S.decrypt({ name: 'AES-GCM', iv: box.iv }, await key(k2.value, box.salt), ct); res.replaceChildren(h('div', { class: 'res good' }, h('b', null, 'Opened: '), new TextDecoder().decode(p))); } catch { res.replaceChildren(h('div', { class: 'res fail' }, h('b', null, 'Refused. '), bent ? 'Changed data is rejected, even with the right passphrase. This is the integrity check in AES-GCM.' : 'Wrong passphrase. You get nothing, not even a hint.')); } };
      pane.replaceChildren(h('div', { class: 'two' }, field('Message', m), field('Passphrase', k)), h('div', { style: 'margin-top:12px' }, btn('Encrypt', lock, 'p')), out, res);
    };
    const sign = async () => {
      const kp = await S.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']), alg = { name: 'ECDSA', hash: 'SHA-256' }, m = area('Pay Alex 10 euros'), out = h('div'), res = h('div', { role: 'status' }); let sig;
      const check = async () => { const ok = await S.verify(alg, kp.publicKey, sig, enc.encode(m.value)); res.replaceChildren(h('div', { class: 'res ' + (ok ? 'good' : 'fail') }, h('b', null, ok ? 'Valid. ' : 'Not valid. '), ok ? 'This is exactly what was signed, by the owner of the private key.' : 'The text differs from what was signed. Change it back and check again.')); };
      pane.replaceChildren(field('Message (not hidden)', m), h('div', { class: 'row', style: 'margin-top:12px' }, btn('Sign with private key', async () => { sig = await S.sign(alg, kp.privateKey, enc.encode(m.value)); out.replaceChildren(h('pre', { class: 'raw' }, hex(sig)), h('p', { style: 'margin-top:10px' }, 'Now change 10 to 1000 in the message, and check the signature.'), btn('Check with public key', check)); res.replaceChildren(); }, 'p')), out, res);
    };
    root.append(seg([['h', 'Hash'], ['e', 'Encrypt'], ['s', 'Sign']], 'h', v => ({ h: hash, e: encrypt, s: sign })[v](), 'Operation'), pane); hash();
  } };

export const dh = { title: 'Key exchange with small numbers', group: 'Security', desc: 'Watch two people create a shared secret in the open.',
  how: 'Everyone knows the prime 23 and the base 5. Move each secret. The two results always match.',
  mount(root) {
    const pw = (b, e, m) => { let r = 1; while (e--) r = r * b % m; return r; }; let a = 6, b = 15; const out = h('div', { role: 'status' });
    const sl = (n, v, f) => { const l = h('span'), i = h('input', { type: 'range', min: 2, max: 21, value: v, oninput: () => { f(+i.value); l.textContent = `${n}: ${i.value}`; draw(); } }); l.textContent = `${n}: ${v}`; return h('label', { class: 'fld' }, l, i); };
    const draw = () => { const A = pw(5, a, 23), B = pw(5, b, 23), s = pw(B, a, 23), t = pw(A, b, 23);
      out.replaceChildren(h('div', { class: 'two', style: 'margin-top:8px' }, h('div', { class: 'res' }, h('b', null, 'You'), h('p', { class: 'mono' }, `send 5^${a} mod 23 = ${A}`), h('p', { class: 'mono' }, `compute ${B}^${a} mod 23 = ${s}`)), h('div', { class: 'res' }, h('b', null, 'Server'), h('p', { class: 'mono' }, `sends 5^${b} mod 23 = ${B}`), h('p', { class: 'mono' }, `computes ${A}^${b} mod 23 = ${t}`))),
        h('div', { class: 'res good' }, h('b', null, `Shared secret: ${s}. `), 'It was never sent.'), h('div', { class: 'res' }, h('b', null, 'A listener has '), `23, 5, ${A} and ${B}. To get the secret, they must find which power of 5 gives ${A}. Easy by trying here, hopeless with real sizes.`)); };
    root.append(h('div', { class: 'two' }, sl('Your secret', 6, v => { a = v; }), sl('Server’s secret', 15, v => { b = v; })), out); draw();
  } };

export const tls = { title: 'TLS handshake, step by step', group: 'Security', desc: 'Read each message, then switch to the eavesdropper’s view.',
  how: 'This is TLS 1.3. Switch views to compare what the two sides know with what a snooper sees. Then compare plain HTTP.',
  mount(root) {
    const S = [['→', 'Client Hello', 'TLS 1.3 · AES-256-GCM, ChaCha20 · X25519 public value: 8f3a… · site: shop.example', 'You offer encryption methods and your half of the key exchange. The site’s name is needed so the server can choose a certificate.', 1],
      ['←', 'Server Hello', 'chosen: AES-256-GCM · X25519 public value: c41d…', 'The server picks a method and sends its half. Both can now compute the same secret. Everything after this is encrypted.', 1],
      ['←', 'Certificate', 'shop.example · signed by: Example CA · public key: 04b7…', 'The server shows who it is. Your browser checks the name, the dates and the signature chain.'],
      ['←', 'Certificate Verify', 'signature over this whole conversation: 3045…', 'Anyone can copy a certificate. This signature proves the server holds the matching private key, right now.'],
      ['←', 'Finished', 'check value over all messages: a91e…', 'If an attacker had altered any message, this would not match, and the connection would stop.'],
      ['→', 'Finished', 'check value over all messages: 7bd2…', 'You confirm too. That was one round trip.'],
      ['→', 'HTTP request', 'GET /cart HTTP/1.1 · Cookie: session=9f2c…', 'The real request, protected by the keys you just made.'],
      ['←', 'HTTP response', '200 OK · 2 items, total 48.00', 'And the reply.']];
    const P = [['→', 'HTTP request', 'GET /cart HTTP/1.1 · Cookie: session=9f2c…', 'No handshake. The session cookie travels in the open. Anyone who copies it is logged in as you.', 1], ['←', 'HTTP response', '200 OK · 2 items, total 48.00', 'Anyone on the path can read this, and change it before you see it.', 1]];
    let n = 1, spy = false, plain = false; const list = h('div', { role: 'status', style: 'margin-top:14px' }), next = btn('Next message', () => { n = n >= D().length ? 1 : n + 1; draw(); }, 'p'), D = () => plain ? P : S;
    const junk = s => [...s].map((_, i) => '0123456789abcdef'[(i * 7 + s.length * 3 + i * i) % 16]).join('').slice(0, 48);
    const draw = () => { next.textContent = n >= D().length ? 'Start again' : 'Next message'; list.replaceChildren(...D().slice(0, n).map(([d, t, c, x, open]) => h('div', { class: 'nest l-' + (open ? (plain ? 'app' : 'tls') : 'lnk'), style: d === '→' ? 'margin-right:12%' : 'margin-left:12%' }, h('b', null, `${d === '→' ? 'You → server' : 'Server → you'}: ${spy && !open ? 'encrypted data' : t}`), h('code', null, spy && !open ? junk(c) : c), h('p', { style: 'margin:6px 0 0;font-size:.92rem;color:var(--ink)' }, spy ? (open ? 'The snooper can read this message.' : 'The snooper sees only that data passed, and its size.') : x)))); };
    root.append(h('div', { class: 'row' }, seg([[0, 'Your view'], [1, 'Snooper’s view']], 0, v => { spy = !!v; draw(); }, 'View'), seg([[0, 'HTTPS'], [1, 'Plain HTTP']], 0, v => { plain = !!v; n = 1; draw(); }, 'Protocol'), next), list); draw();
  } };

export const cert = { title: 'Certificate checker', group: 'Security', desc: 'Break a certificate in different ways and see what the browser says.',
  how: 'You open https://shop.example. Turn each condition on or off.',
  mount(root) {
    const C = [['name', 'Certificate is for shop.example', 'NET::ERR_CERT_COMMON_NAME_INVALID', 'The certificate belongs to another name. Request one that lists this exact name. Remember www separately.'], ['date', 'Today is within its valid dates', 'NET::ERR_CERT_DATE_INVALID', 'It expired, or your device’s clock is wrong. Automate renewal.'], ['chain', 'Server sends the intermediate certificate', 'NET::ERR_CERT_AUTHORITY_INVALID (in some browsers)', 'Your device cannot link the certificate to a root it trusts. Serve the full chain, called fullchain.pem by certbot.'], ['ca', 'Signed by a trusted authority', 'NET::ERR_CERT_AUTHORITY_INVALID', 'It is self-signed, or signed by an unknown CA. Fine for testing, not for visitors. Could also be an attacker.'], ['key', 'Server holds the matching private key', 'ERR_SSL_PROTOCOL_ERROR', 'Copying someone’s public certificate is easy, but useless without the private key. The handshake fails.']];
    const st = Object.fromEntries(C.map(c => [c[0], true])), out = h('div', { role: 'status' });
    const draw = () => { const f = C.filter(c => !st[c[0]]); out.replaceChildren(f.length ? h('div', { class: 'res fail' }, h('b', null, 'Your connection is not private'), f.map(c => h('p', { style: 'margin:8px 0 0' }, h('code', null, c[2]), h('br'), c[3]))) : h('div', { class: 'res good' }, h('b', null, 'Padlock shown. '), 'The connection is private, and this really is shop.example. Whether shop.example is an honest shop is another question.')); };
    root.append(...C.map(([k, t]) => h('label', { class: 'chk' }, h('input', { type: 'checkbox', checked: true, onchange: e => { st[k] = e.target.checked; draw(); } }), t)), out); draw();
  } };

export const password = { title: 'Password strength lab', group: 'Security', desc: 'Estimate how long a password would survive, and make a strong one.',
  how: 'Try different styles. Nothing is saved or sent, but do not type a password you really use.',
  mount(root) {
    const COMMON = ['password', '123456', 'qwerty', 'letmein', 'welcome', 'admin', 'iloveyou', 'monkey', 'dragon', 'football', 'baseball', 'sunshine', 'princess', 'summer', 'winter', 'spring', 'autumn', 'abc123', 'login', 'master', 'liverpool', 'secret', 'hello', 'charlie', 'superman', 'batman', 'trustno'];
    const out = h('div', { role: 'status' }), inp = h('input', { class: 'in mono', value: 'Summer2026!', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', oninput: () => draw() });
    const time = s => s < 1 ? 'instantly' : s < 60 ? 'seconds' : s < 3600 ? `${Math.round(s / 60)} minutes` : s < 86400 ? `${Math.round(s / 3600)} hours` : s < 3.15e7 ? `${Math.round(s / 86400)} days` : s < 3.15e10 ? `${Math.round(s / 3.15e7).toLocaleString('en')} years` : s < 3.15e13 ? 'thousands of years' : 'millions of years or more';
    const draw = () => { const p = inp.value; if (!p) return out.replaceChildren(h('p', { style: 'margin-top:12px' }, 'Type something to test.'));
      const plain = p.toLowerCase().replace(/0/g, 'o').replace(/[1!]/g, 'i').replace(/3/g, 'e').replace(/[4@]/g, 'a').replace(/[5$]/g, 's'), notes = []; const pool = (/[a-z]/.test(p) && 26) + (/[A-Z]/.test(p) && 26) + (/\d/.test(p) && 10) + (/[^a-zA-Z0-9]/.test(p) && 33);
      let bits = p.length * Math.log2(pool || 1); const w = COMMON.find(c => p.toLowerCase().includes(c) || plain.includes(c)), words = p.trim().split(/[\s\-_.]+/).filter(x => /^[a-z]{3,}$/i.test(x));
      if (w) { bits = Math.min(bits, 12 + (p.length - w.length) * 3); notes.push(`Contains “${w}”, one of the first words attackers try. Swapping letters for symbols does not help.`); }
      else if (words.length >= 3 && words.join('').length >= p.replace(/[\s\-_.]/g, '').length - 2) { bits = Math.min(bits, words.length * 12.9); notes.push(`Counted as ${words.length} words from a list of 7,776. That is only true if they were picked at random, not a phrase or lyric.`); }
      if (/(19|20)\d\d/.test(p)) { bits -= 7; notes.push('Contains a year, a very common ending.'); } if (/(.)\1\1/.test(p) || /(0123|1234|2345|3456|abcd|qwer|asdf)/i.test(p)) { bits -= 10; notes.push('Contains a repeat or a keyboard pattern.'); }
      bits = Math.max(1, bits); if (p.length < 12) notes.push('Shorter than 12 characters. Add length first.');
      const g = 2 ** (bits - 1), v = bits < 40 ? ['bad', 'Weak'] : bits < 60 ? ['neu', 'Fair'] : ['ok', 'Strong'];
      out.replaceChildren(h('div', { class: 'res' }, h('p', null, h('span', { class: 'pill ' + v[0] }, v[1]), ` about ${Math.round(bits)} bits of guesswork`), h('dl', { class: 'kv' }, [['Guessing on a login page, 10 per second', g / 10], ['Stolen, stored with bcrypt, 100,000 per second', g / 1e5], ['Stolen, stored with fast SHA-256, 100 billion per second', g / 1e11]].map(([a, s]) => [h('dt', null, a), h('dd', null, time(s))]))), ...notes.map(n => h('p', { style: 'margin:10px 0 0' }, n)), h('p', { class: 'mut sm', style: 'margin-top:12px' }, 'A rough estimate. If the password has leaked before, or you reuse it, strength does not matter.')); };
    const gen = () => { const A = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789-_!?'; let s = ''; while (s.length < 20) { const x = globalThis.crypto.getRandomValues(new Uint8Array(1))[0]; if (x < 240) s += A[x % 60]; } inp.value = s; draw(); };
    root.append(h('div', { class: 'row end' }, h('div', { style: 'flex:1;min-width:220px' }, field('Example password', inp)), btn('Make a random one', gen)), out); draw();
  } };

export const phish = { title: 'Spot the fake address', group: 'Security', desc: 'Ten web addresses. Which would you trust?',
  how: 'Read the domain from the right. Decide whether each address really belongs to the company in brackets.',
  mount(root) {
    const Q = [['https://support.apple.com/billing', 'Apple', 1, 'apple.com', 'support is a subdomain of apple.com, so Apple controls it.'], ['https://apple.com.billing-check.example/login', 'Apple', 0, 'billing-check.example', 'apple.com is only the start of a longer name. The real domain is at the end.'], ['https://www.paypaI.com/signin', 'PayPal', 0, 'paypaI.com', 'The last letter is a capital i, not an L. Bookmarks and password managers are not fooled.'], ['https://github.com/login?return_to=/settings', 'GitHub', 1, 'github.com', 'Everything after the slash is just a path on github.com.'], ['https://google.com@198.51.100.7/drive', 'Google', 0, '198.51.100.7', 'Anything before @ is treated as a user name. The real host is the IP address.'], ['http://accounts.google.com.signin.example', 'Google', 0, 'signin.example', 'A long subdomain that looks right, on a domain that is not Google’s.'], ['https://docs.aws.amazon.com/vpc/', 'Amazon Web Services', 1, 'amazon.com', 'Two subdomain levels, but the end is amazon.com.'], ['https://amazon-refunds.example/order/114', 'Amazon', 0, 'amazon-refunds.example', 'A hyphen makes a completely new domain that anyone can register.'], ['https://www.bbc.co.uk/news', 'the BBC', 1, 'bbc.co.uk', 'co.uk works like one ending, so the domain is bbc.co.uk.'], ['https://microsoft.com-security.example/alert', 'Microsoft', 0, 'com-security.example', 'Look at the last dot: the domain is com-security.example.']];
    let d, i, good; const box = h('div');
    const start = () => { d = shuffle(Q); i = 0; good = 0; show(); };
    const show = () => { if (i === d.length) return box.replaceChildren(h('div', { class: 'res good' }, h('b', null, `${good} of ${d.length} correct. `), good === 10 ? 'Excellent eyes.' : 'Go again and read from the right.'), h('p', { style: 'margin-top:14px' }, btn('Play again', start, 'p')));
      const [u, who, ok, dom, why] = d[i], fb = h('div', { role: 'status' }), ans = v => { b1.disabled = b2.disabled = true; good += v === ok; fb.replaceChildren(h('div', { class: 'res ' + (v === ok ? 'good' : 'fail') }, h('b', null, v === ok ? 'Correct. ' : 'Not quite. '), 'The real domain is ', h('code', null, dom), '. ', why), h('p', { style: 'margin-top:12px' }, btn(i === d.length - 1 ? 'See result' : 'Next address', () => { i++; show(); }, 'p'))); }, b1 = btn('Real', () => ans(1)), b2 = btn('Fake', () => ans(0));
      box.replaceChildren(h('p', { class: 'mut sm' }, `${i + 1} of ${d.length}`), h('pre', { class: 'raw', style: 'font-size:1.05rem;min-height:0' }, u), h('p', { style: 'margin:12px 0' }, `Does this belong to ${who}?`), h('div', { class: 'row' }, b1, b2), fb); };
    root.append(box); start();
  } };

export const webattacks = { title: 'Injection lab', group: 'Security', desc: 'Break a pretend login and comment page, then fix them.',
  how: 'Nothing here is real, so attack freely. Never try this on a site you do not own.',
  mount(root) {
    const pane = h('div', { style: 'margin-top:14px' });
    const sql = () => {
      let safe = false; const u = h('input', { class: 'in mono', value: 'sam', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', oninput: () => q() }), p = h('input', { class: 'in mono', value: 'wrong-password', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', oninput: () => q() }), code = h('pre', { class: 'raw' }), res = h('div', { role: 'status' });
      const text = () => `SELECT * FROM users WHERE name = '${u.value}' AND password = '${p.value}'`, q = () => { code.textContent = safe ? `SELECT * FROM users WHERE name = $1 AND password = $2\n\n$1 = ${JSON.stringify(u.value)}\n$2 = ${JSON.stringify(p.value)}` : text(); res.replaceChildren(); };
      const go = () => { const say = (k, t, x) => res.replaceChildren(h('div', { class: 'res ' + k }, h('b', null, t + ' '), x)), U = u.value.replace(/[‘’]/g, "'"), P = p.value.replace(/[‘’]/g, "'"); u.value = U; p.value = P; q();
        if (U === 'sam' && P === 'blue-Kettle-92') return say('good', 'Logged in as sam.', 'The normal way.');
        if (safe) return say('good', 'Login failed.', 'The database looked for a user literally named that. The input stayed data.');
        const s = text(), code2 = s.replace(/'[^']*'/g, "''").split('--')[0], un = (s.split('--')[0].match(/'/g) || []).length % 2; // very small SQL model
        if (/'\s*(--|#)/.test(U)) { const n = U.split("'")[0]; return n === 'admin' || n === 'sam' ? say('fail', `Logged in as ${n}, without a password!`, 'The quote ended the name, and -- turned the password check into a comment.') : say('good', 'Login failed.', `Your trick works, but there is no user named “${n}”. Try admin.`); }
        if (un) return say('', 'Database error: unterminated string.', 'You broke the query. To an attacker, this error is the sign that injection is possible.');
        if (/\bor\b/i.test(code2) && /or\s+('([^']*)'\s*=\s*'\2'|(\d+)\s*=\s*\3|true)/i.test(s)) return say('fail', 'Logged in as admin!', 'The condition is now always true, so the database returned every user, and the app took the first: admin.');
        say('good', 'Login failed.', 'Wrong name or password. The attack did not change the meaning of the query.'); };
      pane.replaceChildren(h('div', { class: 'two' }, field('User name', u), field('Password', p)), h('label', { class: 'chk' }, h('input', { type: 'checkbox', onchange: e => { safe = e.target.checked; q(); } }), 'Fix: use a parameterised query'), h('b', { class: 'sm' }, 'What the database receives'), code, h('div', { class: 'row', style: 'margin:12px 0' }, btn('Log in', go, 'p'), btn('Fill in attack 1', () => { u.value = "admin' --"; q(); }), btn('Fill in attack 2', () => { u.value = 'x'; p.value = "' OR '1'='1"; q(); })), res); q();
    };
    const xss = () => {
      let safe = false; const c = h('textarea', { class: 'in mono', rows: 3, spellcheck: 'false', autocapitalize: 'off' }), view = h('div', { role: 'status' }); c.value = 'Nice post! <img src=x onerror="stealCookies()">';
      const post = () => { const v = c.value, bad = /<script|on\w+\s*=|javascript:/i.test(v), tag = /<[a-z]/i.test(v);
        view.replaceChildren(h('b', { class: 'sm', style: 'display:block;margin-top:14px' }, 'HTML the server sends to every reader'), h('pre', { class: 'raw' }, `<p class="comment">${safe ? esc(v) : v}</p>`), h('div', { class: 'res ' + (!safe && bad ? 'fail' : 'good') }, h('b', null, !safe && bad ? 'The script runs in every reader’s browser. ' : 'Harmless. '), !safe && bad ? 'It can act as them on this site: read messages, change their email, send their data away. (This app only pretends. Nothing ran.)' : safe && tag ? 'The < became &lt;, so the browser shows the text as text.' : 'Plain text. Now try adding a tag with a script.')); };
      pane.replaceChildren(field('Write a comment', c), h('label', { class: 'chk' }, h('input', { type: 'checkbox', onchange: e => { safe = e.target.checked; post(); } }), 'Fix: escape output'), btn('Post comment', post, 'p'), view);
    };
    root.append(seg([['s', 'SQL injection'], ['x', 'Cross-site scripting']], 's', v => v === 's' ? sql() : xss(), 'Attack'), pane); sql();
  } };
export { cryptoLab as crypto };
