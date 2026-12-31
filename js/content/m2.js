import { note, like, warn, danger, tool, flow, table, cmd } from './helpers.js';
export default [
{ id: 'web', title: 'DNS and HTTP', desc: 'Names, requests, cookies and APIs: the parts you touch when you build websites.', lessons: [
{ id: 'dns', title: 'How DNS works', lead: 'DNS turns a name people can remember into an address computers can use.',
body: `<p>Your device asks a <b>resolver</b>, usually run by your provider or a public service such as 1.1.1.1 or 8.8.8.8. If the resolver does not know, it finds out by asking down a tree, starting from the right-hand end of the name.</p>
${tool('dns')}
<h2>Who holds what</h2>
<ul><li><b>Root servers</b> know who runs each ending (<code>.com</code>, <code>.org</code>).</li><li><b>TLD servers</b> know which nameservers are in charge of <code>example.com</code>.</li><li><b>Authoritative nameservers</b> hold the real records. When you buy a domain, you edit these.</li></ul>
<h2>Caching and TTL</h2>
<p>Every answer comes with a <b>TTL</b> in seconds. Resolvers keep the answer that long. This is why a DNS change can take a while to appear. People say it “propagates”, but nothing is being pushed out. Old copies are expiring.</p>
${note('Before moving a site', 'Lower the TTL to 300 seconds the day before. Make the change. Raise it again once everything works.')}
${cmd('Look up a name', { mac: 'dig example.com +short', win: 'Resolve-DnsName example.com', linux: 'dig example.com +short' }, '198.51.100.10')}
${cmd('Clear your own DNS cache', { mac: 'sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder', win: 'ipconfig /flushdns', linux: 'resolvectl flush-caches' })}
<h2>The hosts file</h2>
<p>Your computer checks a local file before DNS: <code>/etc/hosts</code> on macOS and Linux, <code>C:\\Windows\\System32\\drivers\\etc\\hosts</code> on Windows. Add <code>127.0.0.1 mysite.test</code> to try a name before you own it.</p>
${warn('Classic DNS is not private', 'Ordinary DNS queries are plain text on port 53. <b>DNS over HTTPS</b> hides them from the local network. <b>DNSSEC</b> is something else: it signs answers so they cannot be faked, but does not hide them.')}`,
take: ['Resolvers ask root, then TLD, then the authoritative server.', 'TTL decides how long an old answer survives.', 'The hosts file overrides DNS on your machine.'],
quiz: [['You changed an A record with a TTL of 86400. Why do some people still see the old site?', ['Their resolver may cache the old answer for up to a day', 'Browsers ignore DNS changes', 'The registrar must approve it', 'Their IP address is private'], '86,400 seconds is 24 hours.'],
['Which server gives the final answer for example.com?', ['Its authoritative nameserver', 'The root server', 'The .com server', 'Your router'], 'Root and TLD servers only point you closer.'],
['What does DNSSEC provide?', ['Proof that answers were not altered', 'Hidden queries', 'Faster lookups', 'Free domain names'], 'It is about authenticity. DNS over HTTPS or TLS gives privacy.']] },

{ id: 'domain-records', title: 'Your own domain and its records', lead: 'A domain is a rented name plus a small table of records that you control.',
body: `<p>You rent a domain each year from a <b>registrar</b>. The <b>DNS host</b> stores its records. It is often the same company, but need not be. The link between them is the <b>NS</b> records at the registrar.</p>
${table(['Type', 'Points to', 'Example use'], [['<b>A</b>', 'an IPv4 address', '<code>example.com → 198.51.100.10</code>'], ['<b>AAAA</b>', 'an IPv6 address', '<code>example.com → 2001:db8::10</code>'], ['<b>CNAME</b>', 'another name', '<code>www → example.com</code>'], ['<b>MX</b>', 'mail servers', 'where email for you is delivered'], ['<b>TXT</b>', 'free text', 'prove ownership, SPF, DKIM, DMARC'], ['<b>NS</b>', 'nameservers', 'who holds the records'], ['<b>CAA</b>', 'certificate authorities', 'who may issue certificates for you']])}
<h2>Records for a typical website</h2>
${cmd('Zone for example.com', '@      A      198.51.100.10\nwww    CNAME  example.com.\nblog   CNAME  yourname.github.io.\n@      TXT    "v=spf1 -all"')}
<p><code>@</code> means the domain itself, also called the <b>apex</b>. A CNAME cannot sit at the apex, because other records must live there too. Some DNS hosts offer ALIAS or “flattened” records to get around that.</p>
<h2>Email that cannot be faked</h2>
<ul><li><b>SPF</b>: which servers may send mail for this domain.</li><li><b>DKIM</b>: a signature on each message.</li><li><b>DMARC</b>: what receivers should do when those checks fail.</li></ul>
<p>If your domain never sends email, publish <code>v=spf1 -all</code> and a DMARC policy of <code>p=reject</code>, so nobody can send mail in your name.</p>
${danger('Protect the registrar account', 'Whoever controls your domain controls your website, your email and every password reset sent to it. Use a passkey or MFA, turn on auto-renew and the transfer lock.')}
${warn('Dangling records', 'If you delete a cloud site but leave its CNAME, someone else may claim that name at the provider and publish on <i>your</i> subdomain. Remove the DNS record first.')}`,
take: ['A and AAAA point to addresses; CNAME points to a name.', 'The apex cannot be a CNAME.', 'Your registrar account needs the strongest protection.'],
quiz: [['You want www.example.com to follow whatever example.com points to. Which record?', ['CNAME', 'MX', 'TXT', 'NS'], 'A CNAME says “look up this other name instead”.'],
['What does the MX record control?', ['Where email for the domain is delivered', 'Where the website is hosted', 'Who owns the domain', 'How long records are cached'], 'MX means mail exchanger.'],
['You shut down a cloud site at shop.example.com. What must you also do?', ['Delete its DNS record', 'Buy the domain again', 'Lower the TTL', 'Change your IP address'], 'A dangling record can let someone else take over that subdomain.']] },

{ id: 'http', title: 'HTTP: requests and responses', lead: 'HTTP is a text conversation: one request, one response. Read it once and the web stops being magic.',
body: `<h2>Anatomy of a URL</h2>
${table(['Part', 'In https://shop.example.com:443/shoes?size=42#reviews'], [['Scheme', '<code>https</code>: use TLS'], ['Host', '<code>shop.example.com</code>: looked up in DNS'], ['Port', '<code>443</code>: the default for https, so normally hidden'], ['Path', '<code>/shoes</code>: which resource'], ['Query', '<code>size=42</code>: options'], ['Fragment', '<code>reviews</code>: stays in the browser, never sent']])}
<h2>A request and its response</h2>
${cmd('What the browser sends', 'GET /shoes?size=42 HTTP/1.1\nHost: shop.example.com\nAccept: text/html\nUser-Agent: Safari', 'HTTP/1.1 200 OK\nContent-Type: text/html; charset=utf-8\nCache-Control: max-age=60\n\n<!doctype html><h1>Shoes</h1>…')}
<p>The <code>Host</code> header lets one server hold hundreds of sites on one address.</p>
<h2>Methods</h2>
${table(['Method', 'Meaning', 'Safe to repeat?'], [['GET', 'Read. Must not change anything', 'Yes'], ['POST', 'Create or submit', 'No, may create two'], ['PUT', 'Replace completely', 'Yes'], ['PATCH', 'Change part', 'Depends'], ['DELETE', 'Remove', 'Yes']])}
<h2>Status codes</h2>
<p><b>2xx</b> it worked, <b>3xx</b> look elsewhere, <b>4xx</b> you made a mistake, <b>5xx</b> the server did.</p>
<p>Two pairs people mix up: <b>401</b> means “I do not know who you are”, <b>403</b> means “I know you, and no”. <b>502</b> means the proxy got a bad answer or none from the app, <b>504</b> means the app took too long.</p>
${tool('http')}
${cmd('Look at a real exchange', { mac: 'curl -v https://example.com', win: 'curl.exe -v https://example.com', linux: 'curl -v https://example.com' })}
${note('Versions', 'HTTP/1.1 is plain text. HTTP/2 sends many requests over one connection at once. HTTP/3 does so over QUIC. Methods, headers and status codes mean the same in all three.')}`,
take: ['Every exchange is a method, path and headers, then a status.', '4xx is the client’s fault, 5xx the server’s.', '401 is unknown, 403 is not allowed.'],
quiz: [['You are logged in, but opening the admin page gives 403. What does it mean?', ['The server knows you, but you lack permission', 'You are not logged in', 'The page does not exist', 'The server crashed'], '401 would mean you are not authenticated.'],
['Your site shows 502 Bad Gateway. Where do you look first?', ['Whether the app behind the proxy is running', 'The visitor’s Wi-Fi', 'The domain’s renewal date', 'The page’s HTML'], 'The proxy works, but it got no valid answer from the app.'],
['Which part of a URL is never sent to the server?', ['The fragment after #', 'The query after ?', 'The path', 'The host'], 'The browser uses it to scroll or to run page code.']] },

{ id: 'cookies-cors', title: 'Cookies, sessions and CORS', lead: 'HTTP forgets you after every request. Cookies fix that, and bring some rules.',
body: `<h2>How login works</h2>
<ol><li>You send your password over HTTPS.</li><li>The server checks it and creates a <b>session</b> with a long random ID.</li><li>It replies with <code>Set-Cookie</code>. Your browser sends that cookie with every later request.</li></ol>
<p>Whoever has the cookie <i>is</i> you, as far as the server knows. So these settings matter:</p>
${cmd('A safe session cookie', 'Set-Cookie: session=9f2c…; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=86400')}
<ul><li><b>HttpOnly</b>: JavaScript cannot read it, so injected scripts cannot steal it.</li><li><b>Secure</b>: sent only over HTTPS.</li><li><b>SameSite=Lax</b>: not sent with form posts from other sites, which stops most CSRF attacks.</li></ul>
<p>The other common approach is a <b>token</b> (often a JWT) sent in an <code>Authorization: Bearer …</code> header. A JWT is signed, <i>not</i> encrypted. Anyone who holds it can read what is inside.</p>
<h2>Same origin</h2>
<p>An <b>origin</b> is scheme + host + port. Code on one origin cannot read data from another. Without this rule, any page you visit could read your webmail.</p>
<h2>CORS</h2>
<p>Your site at <code>https://app.example.com</code> calls an API at <code>https://api.example.com</code>. Different host, so a different origin. The browser blocks your code from reading the reply unless the <b>API</b> allows it:</p>
${cmd('Response header the API must send', 'Access-Control-Allow-Origin: https://app.example.com')}
<p>For anything beyond simple requests, the browser first sends an <code>OPTIONS</code> request to ask permission, called a <b>preflight</b>.</p>
${note('Three CORS facts that save hours', 'You fix it on the server being called, not in your page. It works in curl because only browsers enforce it. It protects users, not your API, so the API still needs its own login checks.')}
<h2>Caching</h2>
<p><code>Cache-Control: max-age=31536000, immutable</code> suits files whose name changes with each version (<code>app.3f9a.js</code>). Use <code>no-cache</code> for HTML, which means “check with me before using your copy”. <code>no-store</code> means never keep it.</p>`,
take: ['A stolen session cookie is a stolen login.', 'Use HttpOnly, Secure and SameSite.', 'CORS is set on the API and enforced by browsers.'],
quiz: [['Your page gets a CORS error calling your API. Where is the fix?', ['In the API’s response headers', 'In the user’s browser settings', 'In the DNS records', 'In the page’s CSS'], 'The server being called decides which origins may read its replies.'],
['Which cookie flag stops JavaScript from reading it?', ['HttpOnly', 'Secure', 'SameSite', 'Max-Age'], 'It limits the damage of XSS.'],
['Why not store a password inside a JWT?', ['Anyone holding the token can decode its contents', 'JWTs are too short', 'JWTs expire too quickly', 'Browsers delete them'], 'The signature prevents changes, not reading.']] },

{ id: 'apis', title: 'APIs, JSON and WebSockets', lead: 'An API is a website for programs. Once you can call one, you can connect almost anything.',
body: `<p>A web <b>API</b> uses the same HTTP, but returns data instead of pages. The usual style is <b>REST</b>: paths name things, methods say what to do.</p>
${table(['Request', 'Meaning'], [['<code>GET /api/notes</code>', 'list notes'], ['<code>POST /api/notes</code>', 'create one'], ['<code>GET /api/notes/7</code>', 'read number 7'], ['<code>DELETE /api/notes/7</code>', 'delete number 7']])}
<p>The data is usually <b>JSON</b>: text with named values.</p>
${cmd('Create a note with curl', `curl -X POST https://api.example.com/notes \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer $TOKEN" \\
  -d '{"text": "Buy milk", "done": false}'`, '{"id": 7, "text": "Buy milk", "done": false}')}
${cmd('The same from a web page', `const res = await fetch('/api/notes', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ text: 'Buy milk', done: false })
});
if (!res.ok) throw new Error('Server said ' + res.status);
const note = await res.json();`)}
<p>Note the check on <code>res.ok</code>. <code>fetch</code> does not fail on a 404 or 500; it only fails when no response arrives at all.</p>
<h2>API keys</h2>
${danger('Never put a secret key in a web page', 'Everything sent to the browser can be read by the visitor, however it is hidden. Keep secret keys on a server, in environment variables, and let your page call your server. Never commit them to Git. If one leaks, revoke it at once: deleting the file does not remove it from history.')}
<h2>Good manners</h2>
<ul><li><b>429</b> means you are asking too fast. Wait, then retry with growing delays.</li><li>Set a timeout, so a slow API does not freeze your app.</li><li>Long lists come in pages. Look for a “next” link or cursor.</li></ul>
<h2>When the server needs to speak first</h2>
${table(['Way', 'How', 'Good for'], [['Polling', 'Ask again every few seconds', 'Simple, small'], ['Server-sent events', 'One long response that keeps going', 'Live feeds, progress'], ['WebSocket', 'HTTP upgraded to a two-way channel (<code>wss://</code>)', 'Chat, games'], ['Webhook', 'The service calls <i>your</i> URL', 'Payments, GitHub events']])}`,
take: ['REST: the path is the thing, the method is the action.', 'fetch succeeds on a 404, so check res.ok.', 'Secret keys stay on the server.'],
quiz: [['Where should a payment provider’s secret key live?', ['In an environment variable on your server', 'In a hidden form field', 'In minified JavaScript', 'In a private CSS comment'], 'Visitors can read anything sent to the browser.'],
['fetch() gets a 500 response. What happens by default?', ['It resolves normally, with res.ok set to false', 'It throws an error', 'It retries three times', 'It reloads the page'], 'Only network-level failures reject the promise.'],
['A payment service must tell your app when a payment clears. What fits best?', ['A webhook', 'A CNAME record', 'A cookie', 'A port scan'], 'The service sends an HTTP request to your URL when it happens. Check its signature.']] },
]},

{ id: 'https', title: 'HTTPS and encryption', desc: 'What the padlock proves, what it hides, and how to get one.', lessons: [
{ id: 'crypto', title: 'Hashing, encryption and signatures', lead: 'Three tools do nearly all the work in security. They are easy to confuse, so try each one.',
body: `${table(['Tool', 'What it does', 'Reversible?', 'Used for'], [['<b>Hash</b>', 'Makes a fixed-size fingerprint', 'No', 'Checking files, storing passwords'], ['<b>Encryption</b>', 'Hides content', 'Yes, with the key', 'Private messages, HTTPS'], ['<b>Signature</b>', 'Proves who made it and that it is unchanged', 'Not hidden at all', 'Certificates, software updates']])}
${tool('crypto')}
<h2>Two kinds of encryption</h2>
<ul><li><b>Symmetric</b>: one shared key locks and unlocks. Very fast. AES and ChaCha20. Problem: how do you share the key?</li><li><b>Asymmetric</b>: a <b>public key</b> you give to everyone and a <b>private key</b> you never share. Slow, but solves sharing. RSA and elliptic curves.</li></ul>
<p>HTTPS uses both: asymmetric methods to agree on a key and prove identity, then symmetric encryption for the data.</p>
${like('Padlocks', 'A public key is like handing out open padlocks. Anyone can snap one shut on a box for you. Only you have the key that opens them.')}
<p>For signatures the roles flip: you sign with your <b>private</b> key, and anyone can check with your <b>public</b> key.</p>
<h2>Rules that keep you safe</h2>
<ul><li>Never invent your own cryptography. Use a well-known library with its defaults.</li><li>Base64 is not encryption. It is just another way to write bytes.</li><li>MD5 and SHA-1 are broken for security. Use SHA-256 or newer.</li><li>Do not store passwords with plain SHA-256. It is too fast to guess against. Use Argon2id, scrypt or bcrypt.</li></ul>`,
take: ['Hashes cannot be reversed; encryption can, with the key.', 'Sign with the private key, verify with the public one.', 'HTTPS uses asymmetric to start, symmetric for speed.'],
quiz: [['You download an installer and compare its SHA-256 with the one on the official site. What does a match tell you?', ['The file is identical to the one they published', 'The file is encrypted', 'The file has no bugs', 'Nobody else has downloaded it'], 'Any change would give a completely different hash.'],
['Someone sends you a message only you can read. Which key do they use?', ['Your public key', 'Your private key', 'Their private key', 'Their public key'], 'Anyone can lock with your public key, only your private key opens it.'],
['Why is plain SHA-256 a poor choice for passwords?', ['It is so fast that attackers can try billions of guesses per second', 'It can be reversed', 'It is too long to store', 'It needs internet access'], 'Password hashes are slow on purpose and use a unique salt.']] },

{ id: 'key-exchange', title: 'Agreeing on a secret in public', lead: 'Two strangers can create a shared secret while everyone listens. It sounds impossible, and it runs every time you open a site.',
body: `<p>Diffie–Hellman key exchange relies on maths that is easy forwards and extremely hard backwards.</p>
${like('Mixing paint', 'You both start with yellow. You each add a secret colour and swap the mixtures in public. Then each adds their own secret colour to what they received. You both end with the same colour, and nobody watching can un-mix the paint.')}
<p>Here it is with real, tiny numbers. Change the secrets and watch both sides arrive at the same result.</p>
${tool('dh')}
<p>With numbers this small, you could try every option. Real exchanges use elliptic curves (<b>X25519</b>) with secrets of around 2²⁵², far beyond any search.</p>
<h2>Forward secrecy</h2>
<p>Modern TLS makes fresh secrets for each connection and throws them away. If someone records your traffic today and steals the server’s private key next year, they still cannot read it.</p>
<h2>What it does not solve</h2>
<p>You have a secret shared with <i>someone</i>. But who? An attacker in the middle could do one exchange with you and another with the server, and pass messages along. That is a <b>man-in-the-middle</b> attack. You need proof of identity, and that is what certificates are for.</p>
${note('Quantum computers', 'A large quantum computer could break today’s key exchange. None exists that can, but recorded traffic could be opened later. So browsers and servers already combine X25519 with a quantum-resistant method called ML-KEM.')}`,
take: ['Both sides reach one secret without sending it.', 'Forward secrecy protects old recordings.', 'Key exchange alone does not prove who is there.'],
quiz: [['What can a listener see during the exchange?', ['The public values, but not the shared secret', 'Everything, including the secret', 'Nothing at all', 'Only the private keys'], 'Computing the secret from the public values is not practical.'],
['A server’s private key is stolen. With forward secrecy, what about last year’s recorded traffic?', ['It stays unreadable', 'It can all be read', 'Half can be read', 'It gets deleted'], 'The per-connection secrets were thrown away long ago.'],
['Which problem remains after a key exchange?', ['Knowing who you exchanged keys with', 'Keeping the data secret from listeners', 'Making a shared key', 'Working over Wi-Fi'], 'Certificates close that gap.']] },

{ id: 'tls', title: 'The TLS handshake', lead: 'TLS is the S in HTTPS. In one round trip it agrees keys, proves identity and starts encrypting.',
body: `<p>TLS gives three guarantees: <b>privacy</b> (nobody can read it), <b>integrity</b> (nobody can change it unnoticed) and <b>authentication</b> (you are talking to the real site).</p>
${tool('tls')}
<h2>What HTTPS hides, and what it does not</h2>
${table(['Hidden', 'Still visible to your network or provider'], [['Page paths and searches', 'The server’s IP address'], ['Page contents', 'The host name, usually (SNI)'], ['Passwords and cookies', 'How much data, and when'], ['Headers and forms', 'DNS queries, unless they are encrypted too']])}
<p>The host name is sent in the first message, because the server needs to know which certificate to show. This is <b>SNI</b>. A newer feature, Encrypted Client Hello, hides it when both sides support it.</p>
${danger('The padlock does not mean “trustworthy”', 'It means your connection to <i>that name</i> is private. A scammer can get a certificate for <code>paypa1-login.example</code> in seconds. Always read the domain.')}
<h2>For your own site</h2>
<ul><li>Allow TLS 1.2 and 1.3 only. SSL and TLS 1.0/1.1 are obsolete.</li><li>Redirect HTTP to HTTPS with a 301.</li><li>Then add <b>HSTS</b>, so browsers never try plain HTTP again: <code>Strict-Transport-Security: max-age=31536000</code>. Start with a short time, since you cannot take it back quickly.</li><li>Avoid <b>mixed content</b>: an HTTPS page that loads a script over HTTP gets blocked.</li></ul>
${cmd('Inspect a site’s TLS connection', { mac: 'openssl s_client -connect example.com:443 -servername example.com', win: 'curl.exe -vI https://example.com', linux: 'openssl s_client -connect example.com:443 -servername example.com' })}`,
take: ['TLS gives privacy, integrity and authentication.', 'Observers still see the IP and usually the host name.', 'A padlock proves the name, not honesty.'],
quiz: [['You read https://news.example/health/article-9 on café Wi-Fi. What can the café see?', ['That you connected to news.example, but not the article', 'The full address of the article', 'Your password for the site', 'Nothing at all'], 'The path is encrypted. The host name usually is not.'],
['A phishing site has a valid padlock. How is that possible?', ['Certificates prove control of a domain, not good intentions', 'The padlock was hacked', 'It uses an old browser', 'TLS is broken'], 'The owner of a fake domain really does control that domain.'],
['Which three things does TLS guarantee?', ['Privacy, integrity, authentication', 'Speed, privacy, backups', 'Anonymity, speed, integrity', 'Uptime, privacy, authentication'], 'It does not make you anonymous.']] },

{ id: 'certificates', title: 'Certificates and Let’s Encrypt', lead: 'A certificate is a signed statement: this public key belongs to this domain.',
body: `<p>Your browser cannot know every website. Instead, your device trusts about 150 <b>certificate authorities</b> (CAs). A CA checks that you control a domain, then signs your certificate.</p>
<h2>The chain of trust</h2>
${flow('Root CA|already in your device', 'Intermediate CA|signed by the root', 'Your certificate|signed by the intermediate')}
<p>Your server must send its own certificate <i>and</i> the intermediate. Forgetting the intermediate is a classic fault: it works in some browsers and fails in others.</p>
<p>Your browser makes several checks. Break one and see:</p>
${tool('cert')}
<h2>Get one free</h2>
<p><b>Let’s Encrypt</b> issues certificates automatically using a protocol called <b>ACME</b>. You prove control of the domain with a <b>challenge</b>:</p>
<ul><li><b>HTTP-01</b>: put a given file on your site. Needs port 80 open.</li><li><b>DNS-01</b>: add a given TXT record. Works without a public server, and allows wildcards such as <code>*.example.com</code>.</li></ul>
${cmd('On an Ubuntu server with nginx', 'sudo apt install certbot python3-certbot-nginx\nsudo certbot --nginx -d example.com -d www.example.com\nsudo certbot renew --dry-run')}
<p>GitHub Pages, Cloudflare, Netlify and AWS do this for you. The Caddy web server does it by default.</p>
${warn('Lifetimes are getting shorter, so automate', 'Let’s Encrypt moves from 90 days to 64 days in February 2027 and 45 days in February 2028. The limit for all public certificates falls to 47 days in March 2029. Renewing by hand will not be realistic.')}
<h2>HTTPS on your own machine</h2>
<p>Browsers treat <code>http://localhost</code> as secure, so you rarely need it. If you do, <code>mkcert</code> creates a local CA that your computer trusts. A <b>self-signed</b> certificate encrypts, but nobody vouches for it, so browsers warn.</p>`,
take: ['A CA vouches that a key belongs to a domain.', 'Send the full chain, including the intermediate.', 'Automate renewal from the first day.'],
quiz: [['What does a CA normally check before issuing a basic certificate?', ['That you control the domain', 'That your site is safe', 'That your company is real', 'That your code has no bugs'], 'Domain validation is all that most certificates prove.'],
['Your server is not reachable from the internet, but needs a real certificate. Which challenge works?', ['DNS-01', 'HTTP-01', 'Neither', 'A captcha'], 'You prove control with a TXT record instead of a web page.'],
['Your site works on your laptop, but some phones say the issuer is unknown. What is likely?', ['The server does not send the intermediate certificate', 'The phones are offline', 'The site has no JavaScript', 'The A record is missing'], 'Some browsers fill in a missing link, others do not.']] },
]},

{ id: 'build', title: 'Build and host a website', desc: 'From a file on your computer to a site on your own domain.', lessons: [
{ id: 'web-pages', title: 'How a web page is made', lead: 'HTML is the content, CSS the look, JavaScript the behaviour. Edit all three here and see the result.',
body: `<p>A browser downloads an HTML file, finds links to other files, and fetches those too. That is all a website is: files sent over HTTP.</p>
${tool('playground')}
<h2>Front end and back end</h2>
<ul><li><b>Front end</b>: code that runs in the visitor’s browser. They can read and change all of it.</li><li><b>Back end</b>: code on your server. It keeps secrets, checks permissions and talks to the database.</li><li><b>Database</b>: where data lives. Only the back end talks to it.</li></ul>
${flow('Browser|HTML, CSS, JS', 'Back end|Node, Python, PHP, Go', 'Database|PostgreSQL, SQLite')}
${danger('Never trust the browser', 'Form checks in JavaScript help honest users. An attacker skips your page and calls your server directly with curl. Check everything again on the server.')}
<h2>Static or dynamic?</h2>
<p>A <b>static</b> site sends the same files to everyone: a portfolio, documentation, this app. It is cheap, fast and hard to hack. A <b>dynamic</b> site builds responses per user: a shop, a forum. You need a server only for the second kind. Start static whenever you can.</p>
<h2>A path to follow</h2>
<ol><li>HTML and CSS: build one page about yourself.</li><li>JavaScript: make a button do something.</li><li>Git: save versions of your work.</li><li>Publish it, in a later lesson of this module.</li><li>Then a back end: Node with Express, or Python with Flask or FastAPI.</li></ol>`,
take: ['Front-end code is public and can be changed.', 'Validate everything again on the server.', 'Choose static until you need a server.'],
quiz: [['Your price check runs only in browser JavaScript. What can an attacker do?', ['Send any price straight to your server', 'Nothing, the code is hidden', 'Only slow down the page', 'Only change the colours'], 'They control their browser, and can skip it entirely.'],
['Which of these can be a static site?', ['A portfolio with a gallery', 'A bank’s account page', 'A shop with stock levels', 'A private chat'], 'Everyone gets the same files.'],
['Which part should talk to the database?', ['The back end', 'The front end', 'The visitor’s router', 'The DNS server'], 'Direct access from a browser would give every visitor the database login.']] },

{ id: 'local-dev', title: 'Your local development setup', lead: 'Build and test on your own computer first. This is also the best place to play with ports.',
body: `<h2>Install three things</h2>
<ul><li>A code editor: <b>VS Code</b> is free.</li><li><b>Git</b>, to save versions.</li><li><b>Node.js</b> (LTS version) or <b>Python</b>.</li></ul>
<h2>Write a real server</h2>
<p>This is a complete web server, with no libraries. Save it as <code>server.mjs</code>:</p>
${cmd('server.mjs', `import { createServer } from 'node:http';

createServer((req, res) => {
  console.log(req.method, req.url);
  if (req.url === '/api/time') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ time: new Date() }));
  }
  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end('<h1>It works</h1>');
}).listen(3000, '127.0.0.1');`)}
${cmd('Run it, then test it from a second terminal', { mac: 'node server.mjs\ncurl -i http://localhost:3000/api/time', win: 'node server.mjs\ncurl.exe -i http://localhost:3000/api/time', linux: 'node server.mjs\ncurl -i http://localhost:3000/api/time' }, 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{"time":"2026-01-05T10:00:00.000Z"}')}
<h2>Experiments</h2>
<ol><li>Start it twice. Read the error: <code>EADDRINUSE</code>. One port, one listener.</li><li>Stop it and run curl again. That is “connection refused”.</li><li>Change <code>127.0.0.1</code> to <code>0.0.0.0</code> and open it from your iPad.</li><li>Find it in the list of listening ports.</li></ol>
${cmd('Free a stuck port', { mac: 'lsof -ti :3000 | xargs kill', win: 'Stop-Process -Id (Get-NetTCPConnection -LocalPort 3000 -State Listen).OwningProcess', linux: 'fuser -k 3000/tcp' })}
<h2>Browser developer tools</h2>
<p>Open them with F12, or Option-Command-I on a Mac. The <b>Network</b> tab lists every request with status, headers and timing. The <b>Console</b> shows errors. Learn these two before any framework.</p>
<h2>Git in five commands</h2>
${cmd('Save a version', 'git init\ngit add .\ngit commit -m "First version"\ngit status\ngit log --oneline')}
${warn('Keep secrets out of Git', 'Put them in a file called <code>.env</code> and add that name to <code>.gitignore</code> before your first commit.')}`,
take: ['A web server can be ten lines of code.', 'EADDRINUSE means the port is taken.', 'The Network tab is your best friend.'],
quiz: [['You see EADDRINUSE. What do you do?', ['Stop the program using that port, or pick another', 'Buy a domain', 'Restart your router', 'Renew your IP address'], 'Something is already listening there.'],
['Which browser tool shows a failed API call and its status code?', ['The Network tab', 'The bookmarks bar', 'Reader mode', 'The history page'], 'It shows each request with headers, body and timing.'],
['Where should an API key go in a project?', ['In .env, listed in .gitignore', 'In README.md', 'In the commit message', 'In index.html'], 'Then it never enters your Git history.']] },

{ id: 'static-hosting', title: 'Publish for free with static hosting', lead: 'Put a site online in minutes, with HTTPS, and no server to look after.',
body: `<p>Static hosts copy your files to a <b>CDN</b> (content delivery network): servers in many cities that each keep a copy. Visitors get the nearest one, so latency drops.</p>
<h2>GitHub Pages, step by step</h2>
<ol><li>Create a repository on GitHub.</li><li>Upload your files, with <code>index.html</code> at the top level.</li><li>Open <b>Settings</b>, then <b>Pages</b>.</li><li>Under “Build and deployment”, choose “Deploy from a branch”, then <code>main</code> and <code>/ (root)</code>. Save.</li><li>After a minute it is live at <code>https://yourname.github.io/repository/</code>.</li></ol>
${note('This app works that way', 'Loopback is only HTML, CSS and JavaScript on static hosting. A <b>service worker</b> saves every file on your iPad, so it opens without internet.')}
<h2>Add your own domain</h2>
<ol><li>In Pages settings, enter <code>www.example.com</code>.</li><li>At your DNS host, add a CNAME: <code>www → yourname.github.io</code>.</li><li>Wait for the DNS check, then tick “Enforce HTTPS”.</li></ol>
<p>For the bare domain, use the A records listed in GitHub’s documentation.</p>
<h2>Two common faults</h2>
<ul><li><b>404 for CSS or images</b>: your site lives in a subfolder. Write <code>css/style.css</code>, not <code>/css/style.css</code>.</li><li><b>Works on your computer, 404 online</b>: hosting treats <code>Photo.JPG</code> and <code>photo.jpg</code> as different files.</li></ul>
<h2>Other options</h2>
${table(['Host', 'Good for'], [['GitHub Pages', 'Simple static sites from a repository'], ['Cloudflare Pages, Netlify, Vercel', 'Build steps, previews, small server functions'], ['AWS S3 + CloudFront', 'Learning AWS, large sites'], ['A virtual server (VPS)', 'Full control, any back end']])}
${warn('It is public', 'Never upload private files or keys to a public repository. Bots scan new commits for keys within seconds.')}`,
take: ['A CDN serves copies from near the visitor.', 'Use relative paths on GitHub Pages.', 'A CNAME links your domain to the host.'],
quiz: [['Your page loads on GitHub Pages without styling. The link is /css/style.css. Why?', ['The site is in a subfolder, so the path misses it', 'GitHub blocks CSS', 'CSS needs a database', 'The certificate expired'], 'A leading slash points to the domain root, not to your project folder.'],
['How does a CDN make a site faster?', ['It serves files from a server close to the visitor', 'It increases the visitor’s bandwidth', 'It removes images', 'It skips DNS'], 'Shorter distance means lower latency.'],
['Which project needs more than static hosting?', ['A shop that stores orders', 'A photo portfolio', 'Documentation', 'A landing page'], 'Storing orders needs a back end and a database, your own or a service’s.']] },

{ id: 'ssh-linux', title: 'Linux servers and SSH', lead: 'Most of the internet runs on Linux, and you control it by typing over an encrypted connection.',
body: `<p><b>SSH</b> gives you a terminal on another machine, on port 22. Use a <b>key pair</b> instead of a password: the private key stays on your computer, the public key goes on the server.</p>
${cmd('Create a key', 'ssh-keygen -t ed25519 -C "my laptop"', 'Your identification has been saved in ~/.ssh/id_ed25519      (private, never share)\nYour public key has been saved in ~/.ssh/id_ed25519.pub  (safe to share)')}
${cmd('Connect', 'ssh ubuntu@198.51.100.10')}
<p>The first time, SSH shows the server’s <b>fingerprint</b>. If it later warns that the fingerprint <i>changed</i>, stop. Either the server was rebuilt, or someone is in the middle.</p>
<h2>Survival commands</h2>
${table(['Command', 'Does'], [['<code>pwd</code>, <code>ls -la</code>, <code>cd folder</code>', 'where am I, what is here, move'], ['<code>cat file</code>, <code>less file</code>, <code>nano file</code>', 'print, scroll, edit'], ['<code>cp</code>, <code>mv</code>, <code>mkdir</code>, <code>rm</code>', 'copy, move, make a folder, delete for good'], ['<code>sudo command</code>', 'run as administrator'], ['<code>sudo apt update && sudo apt upgrade</code>', 'install updates (Ubuntu, Debian)'], ['<code>systemctl status nginx</code>', 'is this service running?'], ['<code>journalctl -u nginx -n 50</code>', 'its last 50 log lines'], ['<code>df -h</code>, <code>free -h</code>, <code>top</code>', 'disk, memory, processes']])}
<h2>Permissions</h2>
<p><code>-rw-r--r--</code> reads as: owner can read and write, group can read, others can read. As numbers, read is 4, write 2, execute 1, so this is <code>644</code>. SSH refuses a private key that others can read:</p>
${cmd('Fix “permissions are too open”', 'chmod 600 ~/.ssh/my-key.pem')}
<h2>Copy files and tunnel</h2>
${cmd('Copy a folder to the server', 'scp -r ./site ubuntu@198.51.100.10:/home/ubuntu/')}
${cmd('Reach a private database through SSH', 'ssh -L 5432:localhost:5432 ubuntu@198.51.100.10')}
<p>That second command is a gem. Port 5432 on your computer now leads, encrypted, to the database on the server, and it never has to be public.</p>
<p>Practise in the terminal below. It has a pretend server with a real problem to fix.</p>
${tool('terminal')}`,
take: ['The private key never leaves your computer.', 'systemctl and journalctl tell you what is wrong.', 'ssh -L reaches private services safely.'],
quiz: [['Which file do you copy to the server?', ['id_ed25519.pub', 'id_ed25519', 'known_hosts', '.bashrc'], '.pub is the public half. The other one is your secret.'],
['SSH warns that the host identification has changed, and you did not rebuild the server. What now?', ['Stop and find out why before connecting', 'Ignore it and type yes', 'Delete your private key', 'Turn off your firewall'], 'It can mean someone is intercepting the connection.'],
['How do you use a server’s database from your laptop without opening its port?', ['Use an SSH tunnel with ssh -L', 'Set the port to 0', 'Allow 0.0.0.0/0', 'Email yourself the database'], 'The traffic travels inside your SSH connection.']] },

{ id: 'nginx', title: 'Web servers and reverse proxies', lead: 'Put one solid program at the front door, and keep your apps safely behind it.',
body: `<p>A <b>reverse proxy</b> such as <b>nginx</b> or <b>Caddy</b> takes requests from the internet and passes them to your app. It handles HTTPS, static files, compression and many sites on one machine.</p>
${flow('Visitor|https, port 443', 'nginx|decrypts, routes by host name', 'Your app|127.0.0.1:3000')}
<p>Only ports 80 and 443 are public. The app listens on localhost, so nobody can go around the proxy.</p>
<h2>From empty server to live site</h2>
${cmd('1. Install nginx on Ubuntu', 'sudo apt update && sudo apt install nginx')}
${cmd('2. Create /etc/nginx/sites-available/example.com', `server {
    listen 80;
    server_name example.com www.example.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}`)}
${cmd('3. Turn it on, test and reload', 'sudo ln -s /etc/nginx/sites-available/example.com /etc/nginx/sites-enabled/\nsudo nginx -t\nsudo systemctl reload nginx')}
${cmd('4. Add HTTPS', 'sudo certbot --nginx -d example.com -d www.example.com')}
<p>With Caddy, the whole configuration, HTTPS included, is this:</p>
${cmd('Caddyfile', 'example.com {\n    reverse_proxy 127.0.0.1:3000\n}')}
<h2>Keep your app running</h2>
<p>If you start the app by hand, it stops when you log out. A <b>systemd</b> service starts it at boot and restarts it after a crash.</p>
${cmd('/etc/systemd/system/myapp.service', `[Unit]
Description=My web app
After=network.target

[Service]
User=myapp
WorkingDirectory=/srv/myapp
ExecStart=/usr/bin/node server.mjs
Restart=always
EnvironmentFile=/srv/myapp/.env

[Install]
WantedBy=multi-user.target`)}
${cmd('Start it now and at every boot', 'sudo systemctl enable --now myapp')}
<h2>Load balancers</h2>
<p>A <b>load balancer</b> is a reverse proxy in front of several copies of your app. If one fails its health check, traffic goes to the others.</p>`,
take: ['The proxy is public; the app stays on localhost.', 'Always run nginx -t before reloading.', 'systemd restarts your app for you.'],
quiz: [['Why should the app listen on 127.0.0.1 behind nginx?', ['So nobody can bypass the proxy', 'Because it is faster to type', 'Because nginx needs port 3000', 'So DNS can find it'], 'HTTPS, limits and logging happen at the proxy.'],
['nginx is up but returns 502. What is most likely?', ['The app on port 3000 is not running', 'The domain has expired', 'Port 443 is closed', 'The browser is outdated'], 'The proxy tried to reach the app and failed.'],
['What does nginx -t do?', ['Checks the configuration for mistakes', 'Turns nginx off', 'Opens a terminal', 'Tests your internet speed'], 'It saves you from taking the site down with a missing semicolon.']] },

{ id: 'docker', title: 'Containers and Docker', lead: 'Pack an app with everything it needs, so it runs the same on your laptop and in the cloud.',
body: `<p>An <b>image</b> is a packed app: code, runtime and libraries. A <b>container</b> is a running copy of it. Unlike a virtual machine, it shares the host’s kernel, so it starts in about a second.</p>
${cmd('Dockerfile', `FROM node:22-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
USER node
EXPOSE 3000
CMD ["node", "server.mjs"]`)}
${cmd('Build and run', 'docker build -t myapp .\ndocker run -d --name web -p 8080:3000 myapp\ndocker logs -f web')}
<h2>Ports: read left to right</h2>
<p><code>-p 8080:3000</code> means: port 8080 on <b>your computer</b> leads to port 3000 <b>in the container</b>. Open <code>http://localhost:8080</code>. <code>EXPOSE</code> only documents a port and opens nothing.</p>
${warn('Two traps', 'Your app must listen on <code>0.0.0.0</code> inside the container, or <code>-p</code> cannot reach it. And on Linux, <code>-p 5432:5432</code> goes around the <code>ufw</code> firewall. Write <code>-p 127.0.0.1:5432:5432</code> to keep it local.')}
<h2>Several containers together</h2>
${cmd('compose.yaml', `services:
  web:
    build: .
    ports: ["8080:3000"]
    environment:
      DATABASE_URL: postgres://app:\${DB_PASSWORD}@db:5432/app
    depends_on: [db]
  db:
    image: postgres:17
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: \${DB_PASSWORD}
    volumes: ["data:/var/lib/postgresql/data"]
volumes:
  data:`)}
${cmd('Start everything', 'docker compose up -d')}
<p>Look at <code>@db:5432</code>. Compose gives containers a private network with its own DNS, so the web app reaches the database by its name. The database has no <code>ports</code>, so the outside cannot reach it.</p>
<p>A container’s files vanish when it is removed. Data you want to keep belongs in a <b>volume</b>.</p>
${note('And Kubernetes?', 'It runs containers across many machines. It is powerful, and far more than a first project needs. Learn Docker and Compose first.')}`,
take: ['-p host:container.', 'Containers reach each other by service name.', 'Keep data in volumes.'],
quiz: [['You run docker run -p 9000:80 nginx. Which address do you open?', ['http://localhost:9000', 'http://localhost:80', 'http://nginx:9000', 'http://localhost:9080'], 'The left number is on your computer.'],
['In Compose, how does the web container reach the db container?', ['By the name db', 'By localhost', 'By the public IP', 'By its MAC address'], 'Inside a container, localhost is that container alone.'],
['You remove a database container that had no volume. What happens to the data?', ['It is gone', 'It moves to the image', 'It is backed up to Docker Hub', 'It stays on port 5432'], 'Use a volume for anything you want to keep.']] },
]},
];
