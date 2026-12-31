import { h, btn, seg, field, select, pill, pick, esc, parseIp, ipStr, netOf, ipKind, store } from '../lib.js';
import { PORTS } from '../content/reference.js';

export const layers = { title: 'Packet builder', group: 'Networking', desc: 'Wrap a message in each layer’s header, then unwrap it.',
  how: 'Type a message and send it down through the layers. Each one adds its own label outside the last.',
  mount(root) {
    const L = [
      ['app', 'HTTP request', m => `GET /search?q=${encodeURIComponent(m)} HTTP/1.1`, 'The browser writes what it wants. No addresses yet.'],
      ['tra', 'TCP segment', () => 'from port 51514 → to port 443 · seq 1001', 'TCP adds port numbers, so the right program gets it, and a sequence number, so it can be put in order.'],
      ['net', 'IP packet', () => 'from 192.168.1.42 → to 198.51.100.10 · TTL 64', 'IP adds the machine addresses. They stay the same for the whole trip, except where NAT rewrites them.'],
      ['lnk', 'Ethernet or Wi-Fi frame', () => 'from 3c:22:fb:9a:41:07 → to 40:3f:8c:11:20:5e (router)', 'The link layer adds MAC addresses for the next step only. Every router removes this wrapper and puts on a new one.']];
    let n = 1, up = false;
    const inp = h('input', { class: 'in', value: 'cat pictures', maxlength: 60, oninput: draw }), view = h('div'), txt = h('p', { role: 'status', style: 'margin:14px 0' });
    const next = btn('Add next layer', () => { if (!up) { n++; if (n === 4) up = true; } else { n--; if (n === 1) up = false; } draw(); }, 'p');
    function draw() {
      let inner = null;
      for (let i = 0; i < n; i++) { const [c, name, f] = L[i]; inner = h('div', { class: 'nest l-' + c }, h('b', null, name), h('code', null, f(inp.value)), inner); }
      view.replaceChildren(inner);
      next.textContent = !up ? 'Add the next layer' : n === 4 ? 'Arrived: remove outer layer' : 'Remove outer layer';
      txt.textContent = up && n < 4 ? `The receiver opened a wrapper. Now it reads the ${L[n - 1][1]}.` : L[n - 1][3];
    }
    root.append(field('Your search', inp), txt, h('div', { class: 'row' }, next, btn('Start again', () => { n = 1; up = false; draw(); })), view);
    draw();
  } };

export const journey = { title: 'Journey of a web request', group: 'Networking', desc: 'Follow one tap from your iPad to a server and back, packet by packet.',
  how: 'You open https://shop.example. Move through each step. The packet shows its real addresses, and the last box shows what a snooper on your Wi-Fi would see.',
  mount(root) {
    const me = '192.168.1.42', srv = '198.51.100.10', pub = '203.0.113.25', dns = '1.1.1.1';
    // [title, text, from, to, link, net, transport, app, snooper]; positions: 0 iPad, 1 router, 2 DNS, 3 server
    const S = [
      ['Is the answer already known?', 'Safari checks its own cache, then the iPad’s. Nothing there, so it must ask DNS for the address of shop.example.', 0, 0],
      ['ARP: find the router', 'The DNS server is not on your network, so the packet must go to the router first. If its MAC address is unknown, the iPad asks for it.', 0, 1, 'iPad → everyone', null, null, 'Who has 192.168.1.1?', 'The question, and who asked'],
      ['DNS question', 'The iPad asks the resolver for the address. This is one small UDP packet.', 0, 2, 'iPad → router', `${me} → ${dns}`, 'UDP 58211 → 53', 'A record for shop.example?', 'The site name, unless DNS is encrypted'],
      ['DNS answer', 'The resolver replies with an IP address and how long it may be cached.', 2, 0, 'router → iPad', `${dns} → ${me}`, 'UDP 53 → 58211', `shop.example = ${srv}, TTL 300`, 'The site name and its address'],
      ['TCP: SYN', 'Now there is somewhere to connect. The iPad asks to open a connection on port 443.', 0, 3, 'iPad → router', `${me} → ${srv}`, 'TCP 51514 → 443 · SYN', null, 'You are connecting to 198.51.100.10'],
      ['NAT at the router', 'The router swaps your private address for the public one, and writes it down so the reply can find you.', 1, 3, 'router → provider', `${pub} → ${srv}`, 'TCP 40001 → 443 · SYN', null, 'Outside your home, only the public address shows'],
      ['TCP: SYN-ACK and ACK', 'The server agrees, and the iPad confirms. The connection is open after one round trip.', 3, 0, 'router → iPad', `${srv} → ${me}`, 'TCP 443 → 51514 · SYN-ACK', null, 'A connection was opened'],
      ['TLS: Client Hello', 'The iPad offers its encryption methods and half of a key exchange. It also names the site, so the server can pick the right certificate.', 0, 3, 'iPad → router', `${me} → ${srv}`, 'TCP 51514 → 443', 'TLS Client Hello · name: shop.example', 'The site name (SNI)'],
      ['TLS: certificate', 'The server sends its half of the key exchange, then its certificate, already encrypted. The iPad checks name, dates and signature.', 3, 0, 'router → iPad', `${srv} → ${me}`, 'TCP 443 → 51514', 'TLS Server Hello · encrypted certificate', 'Encrypted data. Not the certificate'],
      ['HTTP request', 'Only now does the browser ask for the page. The request is inside the encryption.', 0, 3, 'iPad → router', `${me} → ${srv}`, 'TCP 51514 → 443', 'Encrypted: GET / HTTP/1.1', 'Encrypted data, and its size'],
      ['The server works', 'nginx decrypts the request and passes it to the app. The app may read a database, then builds the HTML.', 3, 3],
      ['HTTP response', 'The page comes back in several packets. TCP puts them in order.', 3, 0, 'router → iPad', `${srv} → ${me}`, 'TCP 443 → 51514', 'Encrypted: 200 OK, <!doctype html>…', 'Encrypted data, and its size'],
      ['Drawing the page', 'Safari reads the HTML and finds CSS, scripts and images. Each is another request, over the same connection. Done, often in under half a second.', 0, 0]];
    const X = [80, 270, 480, 720], Y = [130, 130, 52, 130], N = ['Your iPad', 'Router', 'DNS resolver', 'Web server'];
    const svg = h('div', { html: `<svg class="dia" viewBox="0 0 800 200" role="img" aria-label="iPad, router, DNS resolver and web server"><g stroke="var(--line)" stroke-width="3" fill="none"><path d="M80 130H720M270 130L480 52"/></g>${N.map((n, i) => `<circle cx="${X[i]}" cy="${Y[i]}" r="26" fill="var(--panel)" stroke="var(--mut)" stroke-width="3" data-n="${i}"/><text x="${X[i]}" y="${i === 2 ? 18 : 184}" text-anchor="middle" font-size="19" font-weight="600">${n}</text>`).join('')}<g class="p"><rect x="-15" y="-10" width="30" height="20" rx="4" fill="var(--acc)"/><path d="M-13 -8L0 3L13 -8" stroke="var(--on)" stroke-width="2" fill="none"/></g></svg>` });
    const p = svg.querySelector('.p'), body = h('div', { role: 'status' }), prog = h('span', { class: 'mut sm' });
    let i = 0, raf;
    const path = (a, b) => (a === 2 || b === 2) ? [a, 1, b] : [a, b];
    const at = (x, y) => p.setAttribute('transform', `translate(${x} ${y})`);
    const back = btn('Back', () => { i--; go(); }), next = btn('Next step', () => { i = i === S.length - 1 ? 0 : i + 1; go(); }, 'p');
    function go() {
      cancelAnimationFrame(raf);
      const [t, x, a, b, lnk, net, tra, app, spy] = S[i];
      back.disabled = i === 0; next.textContent = i === S.length - 1 ? 'Start again' : 'Next step'; prog.textContent = `Step ${i + 1} of ${S.length}`;
      svg.querySelectorAll('circle').forEach((c, k) => c.setAttribute('stroke', k === a || k === b ? 'var(--acc)' : 'var(--mut)'));
      const rows = [['app', 'Application', app], ['tra', 'Transport', tra], ['net', 'Internet', net], ['lnk', 'Link', lnk]].filter(r => r[2]);
      body.replaceChildren(h('h3', { style: 'margin:14px 0 6px' }, t), h('p', { style: 'max-width:68ch' }, x),
        lnk && h('div', { class: 'two' }, h('div', { class: 'pkt' }, rows.map(([c, n, v]) => h('div', { class: 'l-' + c }, h('b', null, n), h('span', null, v)))), h('div', { class: 'res', style: 'margin-top:10px' }, h('b', null, 'A snooper sees'), h('p', { style: 'margin-top:6px' }, spy))) || '');
      const pts = path(a, b); p.style.display = a === b ? 'none' : '';
      if (a === b) return;
      if (matchMedia('(prefers-reduced-motion:reduce)').matches) return at(X[b], Y[b]);
      const t0 = performance.now(), D = 900;
      const step = now => { const k = Math.min(1, (now - t0) / D) * (pts.length - 1), s = Math.min(pts.length - 2, Math.floor(k)), f = k - s; at(X[pts[s]] + (X[pts[s + 1]] - X[pts[s]]) * f, Y[pts[s]] + (Y[pts[s + 1]] - Y[pts[s]]) * f); if (now - t0 < D) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    }
    root.append(svg, h('div', { class: 'row', style: 'margin-top:8px' }, back, next, prog), body); go();
    return () => cancelAnimationFrame(raf);
  } };

export const subnet = { title: 'Subnet explorer', group: 'Networking', desc: 'See how an address and prefix split into network and device bits.',
  how: 'Change the address or drag the prefix. Blue bits are the network, grey bits are the device. Tap any bit to flip it.',
  mount(root) {
    let ip = parseIp('192.168.1.42'), p = 24;
    const inp = h('input', { class: 'in mono', value: ipStr(ip), inputmode: 'decimal', autocomplete: 'off', oninput: () => { let v = inp.value.trim(); const m = v.match(/^(.+)\/(\d{1,2})$/); if (m && +m[2] <= 32) { p = +m[2]; rng.value = p; v = m[1]; } const n = parseIp(v); err.hidden = n != null; if (n != null) { ip = n; draw(false); } } });
    const err = h('p', { class: 'sm', style: 'color:var(--bad)', hidden: true, role: 'alert' }, 'Enter four numbers from 0 to 255, such as 10.0.5.20.');
    const rng = h('input', { type: 'range', min: 0, max: 32, value: p, oninput: () => { p = +rng.value; draw(false); } }), pl = h('span', null, 'Prefix /24');
    const other = h('input', { class: 'in mono', value: '192.168.1.200', inputmode: 'decimal', oninput: () => draw(false) }), same = h('p', { role: 'status', style: 'margin:8px 0 0' });
    const bits = h('div', { class: 'bits' }), out = h('div', { class: 'res' });
    function draw(sync = true) {
      if (sync) inp.value = ipStr(ip);
      pl.textContent = `Prefix /${p}`;
      const b = ip.toString(2).padStart(32, '0');
      bits.replaceChildren(...[0, 1, 2, 3].map(o => h('div', null, h('output', null, String(parseInt(b.slice(o * 8, o * 8 + 8), 2))), [...b.slice(o * 8, o * 8 + 8)].map((x, k) => { const i = o * 8 + k; return h('button', { type: 'button', class: i < p ? 'n' : '', 'aria-label': `Bit ${i + 1}, value ${2 ** (7 - k)}, is ${x}`, onclick: () => { ip += (x === '1' ? -1 : 1) * 2 ** (31 - i); draw(); bits.querySelectorAll('button')[i].focus({ preventScroll: true }); } }, x); }))));
      const size = 2 ** (32 - p), net = netOf(ip, p), last = net + size - 1, f = n => n.toLocaleString('en');
      const kv = [['Network', `${ipStr(net)}/${p}`], ['Subnet mask', ipStr(p ? 2 ** 32 - size : 0)], ['Total addresses', f(size)], ['Usable for devices', p >= 31 ? f(size) : f(size - 2)], ['First to last device', p >= 31 ? `${ipStr(net)} to ${ipStr(last)}` : `${ipStr(net + 1)} to ${ipStr(last - 1)}`], ['Broadcast', p >= 31 ? 'none' : ipStr(last)], ['Kind of address', ipKind(ip)]];
      if (p >= 16 && p <= 28) kv.push(['Usable in an AWS subnet', f(size - 5)]);
      out.replaceChildren(h('dl', { class: 'kv' }, kv.map(([a, c]) => [h('dt', null, a), h('dd', null, c)])));
      const o = parseIp(other.value);
      same.replaceChildren(o == null ? 'Enter a full address to compare.' : h('span', null, pill(netOf(o, p) === net, 'Same network', 'Different network'), netOf(o, p) === net ? ' Delivered directly.' : ' Sent through the router.'));
    }
    root.append(h('div', { class: 'two' }, h('div', null, field('IP address', inp), err), h('label', { class: 'fld' }, pl, rng)), bits, out, h('div', { style: 'margin-top:18px;max-width:420px' }, field('Can it talk directly to', other), same));
    draw();
  } };

export const subnetquiz = { title: 'Subnet trainer', group: 'Networking', desc: 'Endless questions on sizes, networks and neighbours.',
  how: 'Do ten in a row and subnets stop being scary. Work it out before you tap.',
  mount(root) {
    let streak = 0; const area = h('div');
    const make = () => {
      const p = pick([22, 23, 24, 25, 26, 27, 28, 29, 30]), ip = pick([10 * 2 ** 24, parseIp('192.168.0.0'), parseIp('172.16.0.0')]) + Math.floor(Math.random() * 60000), size = 2 ** (32 - p), net = netOf(ip, p);
      return pick([
        () => ({ q: `How many addresses are in a /${p}?`, a: String(size), w: [size * 2, size / 2, size * 4].map(String), e: `32 − ${p} = ${32 - p} device bits, and 2 to the power ${32 - p} is ${size}.` }),
        () => ({ q: `What is the network address of ${ipStr(ip)}/${p}?`, a: ipStr(net), w: [net + size, net - size, net + size * 2].map(ipStr), e: `Networks of size ${size} start at multiples of ${size}. The block runs from ${ipStr(net)} to ${ipStr(net + size - 1)}.` }),
        () => { const y = Math.random() < .5, o = y ? net + 1 + Math.floor(Math.random() * (size - 2)) : net + size + 1 + Math.floor(Math.random() * (size - 2)); return { q: `Are ${ipStr(ip)} and ${ipStr(o)} in the same /${p}?`, a: y ? 'Yes' : 'No', w: [y ? 'No' : 'Yes'], e: `The block runs from ${ipStr(net)} to ${ipStr(net + size - 1)}.` }; },
      ])();
    };
    const show = () => {
      const { q, a, w, e } = make(), fb = h('div', { role: 'status' }), opts = [a, ...w].sort(() => Math.random() - .5);
      const bs = opts.map(o => h('button', { type: 'button', class: 'opt mono', onclick: ev => { bs.forEach(b => { b.disabled = true; if (b.textContent === a) b.classList.add('right'); }); const ok = o === a; if (!ok) ev.currentTarget.classList.add('wrong'); streak = ok ? streak + 1 : 0; const best = Math.max(streak, store.get('subbest', 0)); store.set('subbest', best); fb.replaceChildren(h('p', null, h('b', null, ok ? 'Correct. ' : 'Not quite. '), e), h('div', { class: 'row' }, btn('Next question', show, 'p'), h('span', { class: 'mut' }, `Streak ${streak}, best ${best}`))); } }, o));
      area.replaceChildren(h('p', { style: 'font-weight:600' }, q), ...bs, fb);
    };
    root.append(area); show();
  } };

export const nat = { title: 'NAT simulator', group: 'Networking', desc: 'See how a router shares one address, and why strangers can’t get in.',
  how: 'Your home has the public address 203.0.113.25. Send traffic out and in, and watch the router’s table.',
  mount(root) {
    let table = [], fwd = false, port = 40001; const log = h('div', { role: 'status' }), tb = h('div', { class: 'tw' });
    const say = (ok, t, s) => log.replaceChildren(h('div', { class: 'res fade ' + (ok ? 'good' : 'fail') }, h('b', null, t), h('p', { style: 'margin-top:4px' }, s)));
    const draw = () => { const rows = [...(fwd ? [['Port forward', '203.0.113.25:8080', '192.168.1.42:8080', 'anyone']] : []), ...table.map(t => ['Connection', `203.0.113.25:${t.pub}`, `${t.ip}:${t.src}`, t.dst])];
      tb.replaceChildren(h('table', null, h('thead', null, h('tr', null, ['Entry', 'Public side', 'Goes to', 'Accepts from'].map(x => h('th', { scope: 'col' }, x)))), h('tbody', null, rows.length ? rows.map(r => h('tr', null, r.map((c, i) => h('td', { class: i ? 'mono' : '' }, c)))) : h('tr', null, h('td', { colspan: 4, class: 'mut' }, 'The table is empty. Nothing from outside can get in.'))))); };
    const out = (name, ip) => () => { const src = 49152 + Math.floor(Math.random() * 16000), t = { ip, src, pub: port++, dst: '198.51.100.10:443', name }; table = [...table, t].slice(-5); draw(); say(true, `${name} opens a website`, `The packet leaves as ${ip}:${src}. The router rewrites it to 203.0.113.25:${t.pub} and saves the pair. The website only ever sees the public address.`); };
    const reply = () => { const t = table[table.length - 1]; if (!t) return say(false, 'No connection to answer', 'Open a website from a device first.'); say(true, 'Reply delivered', `A packet arrives for port ${t.pub}. The table says that belongs to ${t.ip}:${t.src}, so ${t.name} gets it.`); };
    const stranger = () => fwd ? say(true, 'Let in by your port forward', 'The rule sends port 8080 to the laptop. Anyone on the internet can use it, so the program there had better be secure.') : say(false, 'Dropped', 'A stranger tries 203.0.113.25:8080. No entry matches, so the router throws the packet away without answering.');
    root.append(h('div', { class: 'row' }, btn('Laptop opens a site', out('The laptop', '192.168.1.42'), 'p'), btn('iPad opens a site', out('The iPad', '192.168.1.77'), 'p'), btn('Website replies', reply), btn('Stranger connects to port 8080', stranger)),
      h('label', { class: 'chk' }, h('input', { type: 'checkbox', onchange: e => { fwd = e.target.checked; draw(); say(true, fwd ? 'Port forward added' : 'Port forward removed', fwd ? 'Now try the stranger again.' : 'Port 8080 is closed to the outside again.'); } }), 'Forward port 8080 to the laptop'), tb, log);
    draw();
  } };

export const ports = { title: 'Port explorer', group: 'Networking', desc: 'Look up what a port is for, and whether it should be public.',
  how: 'Search by number or name.',
  mount(root) {
    const out = h('div', { class: 'tw', style: 'max-height:420px;overflow-y:auto', tabindex: 0 });
    const draw = v => { const s = v.toLowerCase().trim(), r = PORTS.filter(p => p.join(' ').toLowerCase().includes(s)); const n = /^\d+$/.test(s) ? +s : null;
      out.replaceChildren(r.length ? h('table', null, h('tbody', null, r.map(p => h('tr', null, h('td', null, h('b', { class: 'mono' }, p[0])), h('td', null, p[1], h('br'), h('span', { class: 'mut sm' }, p[2])), h('td', null, h('span', { class: 'pill ' + (/^Yes/.test(p[3]) ? 'ok' : /^(Never|No)/.test(p[3]) ? 'bad' : 'neu') }, p[3].split(/[.,]/)[0]), h('div', { class: 'sm mut' }, p[3].split(/[.,]\s*/).slice(1).join('. ')))))))
        : h('p', null, n > 65535 ? 'Ports end at 65535.' : n >= 49152 ? 'This is in the temporary range that computers pick for outgoing connections.' : 'Not one of the common ports. Find the program with lsof, ss or Get-NetTCPConnection.')); };
    root.append(h('div', { style: 'max-width:360px;margin-bottom:8px' }, field('Port or service', h('input', { class: 'in', type: 'search', placeholder: '443 or database', oninput: e => draw(e.target.value) }))), h('p', { class: 'mut sm', style: 'margin:0' }, 'Should it be open to the internet?'), out); draw('');
  } };

export const tcp = { title: 'TCP and UDP simulator', group: 'Networking', desc: 'Send a message, lose a packet, and see who notices.',
  how: 'Choose a protocol and which packet gets lost. Then step through the conversation.',
  mount(root) {
    let proto = 'tcp', lost = 0, msg = 'HELLO WORLD!', ev = [], n = 0;
    const svg = h('div'), txt = h('p', { role: 'status', style: 'min-height:4.8em;margin-top:12px' });
    const next = btn('Next', () => { if (n < ev.length) n++; else n = 1; draw(); }, 'p');
    const build = () => {
      const c = Math.ceil(msg.length / 3) || 1, parts = [0, 1, 2].map(i => msg.slice(i * c, i * c + c)); ev = []; n = 1;
      const add = (d, l, t, x) => ev.push({ d, l, t, x }); // d: 1 right, -1 left, 0 note
      if (proto === 'tcp') {
        add(1, 'SYN seq=0', 'Client: “Can we talk? I start counting at 0.” Real connections start at a random number.');
        add(-1, 'SYN-ACK seq=0 ack=1', 'Server: “Yes. I also start at 0, and I expect your byte 1 next.”');
        add(1, 'ACK ack=1', 'Client: “Agreed.” The connection is open. No data has moved yet, and one round trip is gone.');
        let s = 1; const seq = parts.map(q => { const v = s; s += q.length; return v; }), end = s; let ack = 1;
        parts.forEach((q, i) => { const L = i + 1 === lost; add(1, `seq=${seq[i]} “${q}”`, L ? 'This one is lost on the way. Nobody knows yet.' : `${q.length} bytes, starting at position ${seq[i]}.`, L); });
        for (let i = 0; i < 3; i++) { if (i + 1 === lost) continue; if (!lost || i + 1 < lost) { ack = seq[i] + parts[i].length; add(-1, `ACK ack=${ack}`, `“I have everything before ${ack}. Send ${ack} next.”`); } else add(-1, `ACK ack=${seq[lost - 1]} (repeat)`, `The server got a later part, but still asks for ${seq[lost - 1]}. It keeps the later part and waits. This tells the client something is missing.`); }
        if (lost) { add(1, `resend seq=${seq[lost - 1]} “${parts[lost - 1]}”`, `${lost === 3 ? 'No ACK came in time' : 'Repeated ACKs or a timer show the gap'}, so the client sends it again. (Real TCP waits for three repeats, or a timeout.)`); add(-1, `ACK ack=${end}`, `The gap is filled, so the server confirms everything at once: “I have it all up to ${end}.”`); }
        add(1, 'FIN', 'Client: “I have nothing more to send.”'); add(-1, 'FIN, ACK', 'Server: “Neither do I.” One last ACK, and it is closed.');
        add(0, `App receives “${msg}”`, lost ? 'Complete and in order, although a packet was lost. It cost some extra time.' : 'Complete and in order.');
      } else {
        parts.forEach((q, i) => { const L = i + 1 === lost; add(1, `“${q}”`, L ? 'Lost. UDP has no numbers and no ACKs, so nobody will ever know.' : 'Sent at once, with no handshake and no confirmation.', L); });
        add(0, `App receives “${parts.map((q, i) => i + 1 === lost ? '' : q).join('')}”`, lost ? 'A piece is missing. For a call that is a tiny click. For a file it would be a disaster.' : 'All arrived this time, faster than TCP could. No promises for next time.');
      }
      draw();
    };
    function draw() {
      const H = 58 + ev.length * 44;
      svg.innerHTML = `<svg class="dia" style="max-width:640px" viewBox="0 0 640 ${H}" role="img" aria-label="Messages between client and server"><text x="70" y="22" text-anchor="middle" font-weight="600" font-size="18">Client</text><text x="570" y="22" text-anchor="middle" font-weight="600" font-size="18">Server</text><g stroke="var(--line)" stroke-width="3"><path d="M70 34V${H}M570 34V${H}"/></g>${ev.slice(0, n).map((e, i) => {
        const y = 62 + i * 44, c = e.x ? 'var(--bad)' : e.d === 0 ? 'var(--ok)' : i === n - 1 ? 'var(--acc)' : 'var(--mut)';
        if (e.d === 0) return `<text x="320" y="${y + 8}" text-anchor="middle" font-size="17" font-weight="600" style="fill:${c}">${esc(e.t2 || e.l)}</text>`;
        const a = e.d > 0 ? 76 : 564, b = e.x ? 330 : e.d > 0 ? 564 : 76, k = e.d > 0 ? -10 : 10;
        return `<g stroke="${c}" stroke-width="2.5" fill="none"><path d="M${a} ${y}L${b} ${y + 12}"/>${e.x ? `<path d="M322 ${y + 4}l16 16m0 -16l-16 16" stroke-width="3.5"/>` : `<path d="M${b + k} ${y + 5}L${b} ${y + 12}L${b + k} ${y + 18}"/>`}</g><text x="${e.x ? 200 : 320}" y="${y - 3}" text-anchor="middle" font-size="16" style="fill:${c}">${esc(e.l)}</text>`;
      }).join('')}</svg>`;
      txt.textContent = ev[n - 1].t; next.textContent = n === ev.length ? 'Play again' : 'Next';
    }
    root.append(h('div', { class: 'row end', style: 'margin-bottom:16px' }, seg([['tcp', 'TCP'], ['udp', 'UDP']], 'tcp', v => { proto = v; build(); }, 'Protocol'),
      field('Lose a packet', select([[0, 'None'], [1, 'First part'], [2, 'Second part'], [3, 'Third part']], 0, v => { lost = +v; build(); })), field('Message', h('input', { class: 'in', value: msg, maxlength: 24, oninput: e => { msg = e.target.value || 'HI!'; build(); } }))),
      h('div', { class: 'row' }, next, btn('Show all', () => { n = ev.length; draw(); })), txt, svg); build();
  } };

export const dns = { title: 'DNS lookup simulator', group: 'Networking', desc: 'Walk from the root servers to the final answer, then see caching at work.',
  how: 'Look up a name, then look it up again. Clear the cache to repeat the whole walk.',
  mount(root) {
    const Z = { 'example.com': { A: '198.51.100.10', AAAA: '2001:db8::10', MX: '10 mail.example.com', TXT: 'v=spf1 mx -all' }, 'www.example.com': { CNAME: 'example.com' }, 'blog.example.org': { CNAME: 'yourname.github.io' }, 'yourname.github.io': { A: '203.0.113.80' }, 'shop.example.co.uk': { A: '192.0.2.44', AAAA: '2001:db8:4::44' } };
    let cache = {}, timer; const name = select(['example.com', 'www.example.com', 'blog.example.org', 'shop.example.co.uk', 'typo.example.com'], 'example.com'), type = select(['A', 'AAAA', 'MX', 'TXT'], 'A'), out = h('div', { class: 'hops', role: 'status', style: 'margin-top:14px' });
    const zone = n => { const p = n.split('.'); const k = n.endsWith('.co.uk') ? 3 : 2; return p.slice(-k).join('.'); };
    const run = () => {
      clearTimeout(timer); const steps = []; let ms = 0; const q = name.value, t = type.value;
      const ask = (n, depth) => {
        const key = n + t;
        if (cache[key]) { ms += depth ? 0 : 8; steps.push(['pass', `Resolver cache: ${cache[key]}`, 'It already knows. No other server is asked.']); return; }
        const z = zone(n), tld = z.split('.').slice(1).join('.');
        if (!cache['ns' + tld]) { steps.push(['', `Root server: “for .${tld}, ask its servers”`, `The resolver asks a root server who runs .${tld}.`]); ms += 25; cache['ns' + tld] = 1; } else steps.push(['', `The resolver remembers who runs .${tld}`, 'Skips the root server.']);
        if (!cache['ns' + z]) { steps.push(['', `.${tld} server: “for ${z}, ask ns1.${z}”`, 'It does not know the address, only who is in charge.']); ms += 28; cache['ns' + z] = 1; } else steps.push(['', `The resolver remembers the nameserver for ${z}`, 'Skips the TLD server.']);
        ms += 32; const r = Z[n];
        if (!r) { steps.push(['stop', `ns1.${z}: NXDOMAIN`, `The name ${n} does not exist. Check the spelling, or add the record.`]); return; }
        if (r.CNAME) { cache[key] = `CNAME ${r.CNAME}`; steps.push(['', `ns1.${z}: ${n} is an alias of ${r.CNAME}`, 'A CNAME, so the resolver starts again with that name.']); return ask(r.CNAME, 1); }
        if (!r[t]) { steps.push(['stop', `ns1.${z}: no ${t} record`, 'The name exists, but has no record of this type.']); return; }
        cache[key] = r[t]; steps.push(['pass', `ns1.${z}: ${t} ${r[t]}`, 'The final, authoritative answer. The resolver keeps it for the TTL, 300 seconds.']);
      };
      const direct = cache[q + t]; ask(q, 0);
      if (direct?.startsWith('CNAME')) { const target = direct.slice(6); if (cache[target + t]) steps.push(['pass', `Resolver cache: ${t} ${cache[target + t]}`, 'The alias target is cached too.']); else ask(target, 1); }
      out.replaceChildren(h('div', { class: 'hop' }, h('span', null, h('b', null, `Your device asks the resolver: ${t} record of ${q}?`)))); let i = 0;
      const tick = () => { if (i < steps.length) { const [c, a, b] = steps[i++]; out.append(h('div', { class: 'hop fade ' + c }, h('span', null, h('b', null, a), h('br'), h('span', { style: 'font-weight:400' }, b)))); timer = setTimeout(tick, 550); } else out.append(h('p', { style: 'margin:8px 0 0' }, `Total: about ${ms} ms. `, ms > 40 ? 'Look it up again to see the cache at work.' : 'That is what caching saves.')); }; tick();
    };
    root.append(h('div', { class: 'row end' }, field('Name', name), field('Record', type), btn('Look up', run, 'p'), btn('Clear cache', () => { clearTimeout(timer); cache = {}; out.replaceChildren(h('p', null, 'Cache is empty.')); })), out);
    return () => clearTimeout(timer);
  } };
