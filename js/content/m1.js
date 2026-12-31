import { note, like, warn, danger, tool, flow, table, cmd } from './helpers.js';
export default [
{ id: 'basics', title: 'How networks work', desc: 'Packets, layers, Wi-Fi and what really happens when you open a page.', lessons: [
{ id: 'what-is-a-network', title: 'What a network is', lead: 'Two computers that can send each other messages make a network. The internet is many of those networks joined together.',
body: `<p>Strip away the jargon and networking answers four questions: <b>who</b> am I talking to, <b>how</b> do I reach them, <b>which program</b> should get the message, and <b>what language</b> are we speaking? Every technology in this course answers one of them.</p>
<h2>Clients and servers</h2>
<p>A <b>server</b> is a program that waits for requests. A <b>client</b> is a program that makes them. Safari is a client. The program at the other end that sends back the web page is a server. “Server” also gets used for the machine it runs on, but any computer can be one, including your laptop.</p>
${flow('Client|Safari on your iPad', 'Request|“Give me the home page”', 'Server|a program waiting for requests', 'Response|the page')}
<h2>Local network and internet</h2>
<ul><li><b>LAN</b> (local area network): the devices in your home or office, usually joined by Wi-Fi or cable.</li><li><b>WAN</b> (wide area network): a network covering long distances. Your router’s “WAN port” faces your internet provider.</li><li><b>Internet</b>: roughly 80,000 independent networks that agree to pass traffic to one another.</li></ul>
<p>Your <b>router</b> is the door between your LAN and everything else. The box from your provider is often a router, a switch, a Wi-Fi access point and a modem in one case.</p>
${like('Think of it like the post', 'Your home is the LAN. You can hand a note to a housemate directly. To reach another city you give the letter to the post office (your router), which knows where to send it next.')}
<h2>Speed has two parts</h2>
<p><b>Bandwidth</b> is how much data can move per second (Mbps). <b>Latency</b> is how long one message takes to make the trip (ms). Video needs bandwidth. Games, calls and websites that make many small requests need low latency. Buying more bandwidth does not shorten the distance to a server across an ocean.</p>
${note('Bits and bytes', 'Network speeds are in megabits (Mb), file sizes in megabytes (MB). There are 8 bits in a byte, so a 100 Mbps line downloads at about 12 MB per second.')}`,
take: ['A client asks; a server waits and answers.', 'A router joins your LAN to other networks.', 'Bandwidth is volume, latency is delay.'],
quiz: [['Your laptop runs a program that waits for web requests. What is your laptop doing?', ['Acting as a server', 'Acting as a router', 'Acting as a client', 'Acting as a modem'], '“Server” describes a role. Any computer running a program that waits for requests is one.'],
['Pages from a server in Australia feel slow to start, though big downloads run fast. What is the likely cause?', ['High latency', 'Low bandwidth', 'A small screen', 'Too few bits per byte'], 'Fast downloads mean bandwidth is fine. The long distance adds delay to each round trip.'],
['About how long does a 100 MB file take on a 100 Mbps connection?', ['8 seconds', '1 second', '100 seconds', '80 seconds'], '100 MB is 800 megabits. 800 divided by 100 per second is 8 seconds.']] },

{ id: 'packets-layers', title: 'Packets and layers', lead: 'Data travels in small chunks called packets, and each layer of the network adds its own label to them.',
body: `<p>A photo does not cross the internet in one piece. It is cut into <b>packets</b> of about 1,500 bytes. Each carries addresses, so it can travel on its own. If one is lost, only that one is sent again, and many people can share the same wire.</p>
<h2>Four layers, four jobs</h2>
<p>Networking is split into layers so each part can change without breaking the others. You can swap Wi-Fi for a cable and your browser never notices.</p>
${table(['Layer', 'Question it answers', 'Examples', 'Address used'], [['<span class="pill l-app">Application</span>', 'What are we saying?', 'HTTP, DNS, SSH', 'Names and URLs'], ['<span class="pill l-tra">Transport</span>', 'Which program, and did it arrive?', 'TCP, UDP', 'Port number'], ['<span class="pill l-net">Internet</span>', 'Which machine, anywhere?', 'IP', 'IP address'], ['<span class="pill l-lnk">Link</span>', 'Which device on this wire or Wi-Fi?', 'Ethernet, Wi-Fi', 'MAC address']])}
<p>These colours mean the same thing throughout the app.</p>
<h2>Wrapping and unwrapping</h2>
<p>Sending works from top to bottom: each layer puts the data in an envelope with its own label, called a <b>header</b>. This is <b>encapsulation</b>. The receiver opens the envelopes in reverse. Build one below.</p>
${tool('layers')}
<h2>The OSI model</h2>
<p>People often quote seven layers instead of four. That is the OSI teaching model. You will hear its numbers constantly, so learn these: <b>layer 2</b> is link, <b>layer 3</b> is IP, <b>layer 4</b> is TCP/UDP, and <b>layer 7</b> is the application. A “layer 7 load balancer” is one that understands HTTP.</p>
${note('Why this matters when things break', 'Layers give you a checklist. Is Wi-Fi connected (2)? Can I reach the machine (3)? Is the port open (4)? Does the app answer correctly (7)? Start at the bottom and you will find most faults quickly.')}`,
take: ['Data is split into packets that travel independently.', 'Each layer adds a header: port, then IP, then MAC.', 'Layer 3 is IP, layer 4 is TCP/UDP, layer 7 is the app.'],
quiz: [['Which layer uses port numbers?', ['Transport', 'Internet', 'Link', 'Application'], 'TCP and UDP put port numbers in the transport header to pick the right program.'],
['You switch from Wi-Fi to a cable and your browser keeps working. Why?', ['Only the link layer changed', 'The browser has its own cable', 'HTTP needs no lower layers', 'The website moved closer'], 'Each layer hides its details from the ones above.'],
['What does a “layer 7” firewall look at that a “layer 4” one does not?', ['The contents of HTTP requests', 'The port numbers', 'The cable type', 'The IP addresses'], 'Layer 7 is the application, so it can read URLs, headers and bodies.']] },

{ id: 'local-network', title: 'Your local network: MAC, switches and Wi-Fi', lead: 'Inside one network, devices find each other with hardware addresses, not IP addresses.',
body: `<p>Every network card has a <b>MAC address</b>, such as <code>3c:22:fb:9a:41:07</code>. It identifies a device on the local link only. It never travels past your router.</p>
<h2>Switches</h2>
<p>A <b>switch</b> connects devices in one network. It learns which MAC address sits on which port and sends each frame only there. A <b>router</b> connects different networks and works with IP addresses. A Wi-Fi access point does the switch’s job over radio.</p>
<h2>ARP: from IP to MAC</h2>
<p>Your laptop knows it wants <code>192.168.1.50</code>, but the link layer needs a MAC address. So it shouts to everyone on the LAN:</p>
${flow('Laptop asks all|Who has 192.168.1.50?', 'Printer replies|I do, at 00:1b:a9:…', 'Laptop stores it|in its ARP cache')}
${cmd('See the devices your computer has talked to', { mac: 'arp -a', win: 'arp -a', linux: 'ip neigh' }, '? (192.168.1.1) at 40:3f:8c:11:20:5e on en0\n? (192.168.1.50) at 00:1b:a9:77:0c:31 on en0')}
<p>For anything outside the LAN, your computer uses the <b>router’s</b> MAC address instead, and leaves the rest to the router.</p>
${warn('ARP has no security', 'Any device can answer “that’s me”. An attacker on the same Wi-Fi can pretend to be the router and see your traffic pass by. This is ARP spoofing, and a main reason why everything should be encrypted with HTTPS.')}
<h2>Wi-Fi in practice</h2>
<ul><li><b>2.4 GHz</b> reaches further but is slower and crowded. <b>5 GHz</b> and <b>6 GHz</b> are faster with a shorter range.</li><li>Use <b>WPA3</b>, or <b>WPA2</b> with a long password. Never WEP or an open network at home.</li><li>Put smart plugs, cameras and visitors on the <b>guest network</b>, so a hacked bulb cannot reach your computer.</li><li>iPads use a <b>private Wi-Fi address</b> (a random MAC) so shops cannot track you between networks.</li></ul>`,
take: ['MAC addresses work only inside the local network.', 'ARP finds the MAC address for a local IP.', 'Switches join devices; routers join networks.'],
quiz: [['Your laptop sends a packet to a website. Whose MAC address goes on the outgoing frame?', ['Your router’s', 'The website’s', 'Your provider’s DNS server’s', 'None, MAC is only for printers'], 'The website is not on your link. The next local step is the router, so its MAC is used.'],
['What does ARP do?', ['Finds the MAC address for a local IP address', 'Finds the IP address for a domain name', 'Encrypts Wi-Fi traffic', 'Gives new devices an IP address'], 'DNS handles names, DHCP hands out addresses, WPA encrypts Wi-Fi.'],
['Why put smart home gadgets on a guest network?', ['A compromised gadget cannot reach your main devices', 'They get a faster connection', 'They stop needing passwords', 'Their MAC addresses become public'], 'Separating networks limits how far an attacker can move.']] },

{ id: 'journey', title: 'What happens when you open a website', lead: 'One tap sets off DNS, TCP, TLS and HTTP in order. This is the map for the rest of the course.',
body: `<p>Step through the whole trip below. Do not try to memorise it. Notice the order, and what someone watching the wire can see at each point. You will come back to each stage in detail.</p>
${tool('journey')}
<h2>The order to remember</h2>
${flow('DNS|name to IP address', 'TCP|open a reliable connection', 'TLS|prove identity, encrypt', 'HTTP|ask for the page')}
<p>Each stage depends on the one before it, so the error message tells you how far you got:</p>
${table(['Browser says', 'Stage that failed', 'Look at'], [['Server not found', 'DNS', 'Spelling, DNS records, your resolver'], ['Connection timed out', 'IP or TCP', 'Firewall dropping packets, wrong IP, server off'], ['Connection refused', 'TCP', 'Server is up, but nothing listens on that port'], ['Your connection is not private', 'TLS', 'Expired certificate, wrong name'], ['404 or 500', 'HTTP', 'Everything below works. Look at the website itself']])}
${note('Timed out or refused?', 'Refused means a machine answered “no”. Timed out means silence, which usually points to a firewall. This one distinction will save you hours.')}`,
take: ['The order is DNS, TCP, TLS, HTTP.', 'Refused is an answer; a timeout is silence.', 'A 404 proves the network underneath is working.'],
quiz: [['You get “connection refused”. What do you know?', ['The machine answered, but nothing is listening on that port', 'The domain name does not exist', 'The certificate has expired', 'The page was deleted'], 'A refusal is a reply, so the machine is reachable. The program is not running or uses another port.'],
['Which step comes first when you open https://example.com for the first time?', ['DNS lookup', 'TLS handshake', 'TCP handshake', 'HTTP request'], 'Without an IP address your computer has nobody to connect to.'],
['A site returns a 500 error. Which layers are working?', ['All the ones below HTTP', 'None of them', 'Only DNS', 'Only Wi-Fi'], 'A 500 is an HTTP response. It could only arrive if DNS, TCP and TLS all worked.']] },
]},

{ id: 'ip', title: 'IP addresses and routing', desc: 'Addresses, subnets, gateways and NAT: how packets find their way.', lessons: [
{ id: 'ip-addresses', title: 'IP addresses', lead: 'An IP address says where a machine is on a network. Some only work inside your home; others work everywhere.',
body: `<p>An <b>IPv4</b> address is 32 bits, written as four numbers from 0 to 255: <code>192.168.1.42</code>. That allows about 4.3 billion addresses, which is not enough for everyone. The shortage explains a lot of what follows.</p>
<h2>Private and public</h2>
<p>Three ranges are reserved for private use. Anyone can reuse them, so they are never routed on the internet:</p>
${table(['Range', 'Typical home'], [['<code>10.0.0.0</code> to <code>10.255.255.255</code>', 'Companies, cloud networks'], ['<code>172.16.0.0</code> to <code>172.31.255.255</code>', 'Docker, some cloud defaults'], ['<code>192.168.0.0</code> to <code>192.168.255.255</code>', 'Home routers']])}
<p>Your laptop has a private address. Your router holds a <b>public</b> one from your provider. Websites see only the public one, and every device at home shares it.</p>
<h2>Addresses with a special meaning</h2>
<ul><li><code>127.0.0.1</code>: this computer itself, also called <b>localhost</b> or loopback.</li><li><code>0.0.0.0</code>: “every address on this machine” when a server listens on it.</li><li><code>169.254.x.x</code>: “I asked for an address and nobody answered.” A sign of a DHCP problem.</li><li><code>100.64.x.x</code> to <code>100.127.x.x</code>: your provider shares one public address between customers.</li></ul>
<h2>Find yours</h2>
${cmd('Your private address', { mac: 'ipconfig getifaddr en0', win: 'ipconfig', linux: 'ip -br addr' }, '192.168.1.42')}
${cmd('Your public address, as websites see it', { mac: 'curl https://checkip.amazonaws.com', win: 'curl.exe https://checkip.amazonaws.com', linux: 'curl https://checkip.amazonaws.com' }, '203.0.113.25')}
<p>On the iPad: Settings, Wi-Fi, then the info button next to your network.</p>
${note('Is my IP address a secret?', 'Not really. Every site you visit sees it. It gives a rough location and your provider, not your street. It becomes a risk only if you leave services open on it.')}`,
take: ['10.x, 172.16 to 172.31, and 192.168.x are private.', '127.0.0.1 always means this computer.', 'A 169.254 address means DHCP failed.'],
quiz: [['Which of these is a private address?', ['172.20.4.9', '172.40.4.9', '11.0.0.5', '193.168.1.1'], 'The private 172 range runs only from 172.16 to 172.31.'],
['A friend abroad tries to open http://192.168.1.42 to see your site. What happens?', ['It looks for that address on their own network', 'It opens your site slowly', 'It opens your router’s settings', 'Your provider blocks it as spam'], 'Private addresses are local to each network. Theirs may have a completely different device there.'],
['Your laptop shows 169.254.12.7. What went wrong?', ['It never got an address from DHCP', 'It was hacked', 'It is using IPv6 only', 'The website is down'], 'The computer made up a link-local address because nothing answered its request.']] },

{ id: 'subnets', title: 'Subnets and CIDR', lead: 'The /24 after an address says which part names the network and which part names the device.',
body: `<p>An address has two parts, like a street and a house number. The <b>prefix length</b> after the slash says how many of the 32 bits belong to the network.</p>
<p>In <code>192.168.1.42/24</code>, the first 24 bits (<code>192.168.1</code>) are the network, and the last 8 bits (<code>42</code>) are the device. Every device starting with <code>192.168.1</code> is a neighbour that can be reached directly. This notation is called <b>CIDR</b>.</p>
${tool('subnet')}
<h2>How big is it?</h2>
<p>Subtract the prefix from 32 and raise 2 to that power. A /24 leaves 8 bits, so 2⁸ = 256 addresses. Each step down doubles the size: /23 is 512, /22 is 1,024. Each step up halves it: /25 is 128.</p>
<p>Two addresses are not for devices: the first (the <b>network</b> address) and the last (<b>broadcast</b>). A /24 therefore has 254 usable ones.</p>
${table(['Prefix', 'Mask', 'Addresses', 'Remember it as'], [['/32', '255.255.255.255', '1', 'exactly one machine'], ['/24', '255.255.255.0', '256', 'a home network'], ['/16', '255.255.0.0', '65,536', 'a whole cloud network'], ['/0', '0.0.0.0', 'all', 'the entire internet']])}
${note('You will use this in the cloud every day', '<code>0.0.0.0/0</code> in a firewall rule means “anyone on the internet”. <code>203.0.113.25/32</code> means “only this one address”.')}
<h2>Why split networks?</h2>
<p>To separate things that should not touch: visitors from staff, web servers from databases. Traffic between subnets has to pass a router, where you can filter it. In the cloud, AWS keeps five addresses per subnet for itself and Oracle keeps three.</p>
${tool('subnetquiz')}`,
take: ['Prefix /n means n network bits; 32 − n are for devices.', 'A /24 has 256 addresses, 254 usable.', '0.0.0.0/0 is everyone; /32 is one address.'],
quiz: [['How many addresses are in a /26?', ['64', '26', '128', '62'], '32 − 26 = 6 bits, and 2⁶ = 64. Of those, 62 are usable for devices.'],
['Which address is in the same network as 10.0.5.20/24?', ['10.0.5.200', '10.0.6.20', '10.1.5.20', '11.0.5.20'], 'With /24 the first three numbers must match.'],
['A firewall allows port 22 from 0.0.0.0/0. Who can try to log in?', ['Anyone on the internet', 'Nobody', 'Only this machine', 'Only the local network'], '/0 means no bits have to match, so every address matches.']] },

{ id: 'routing', title: 'Routers and the default gateway', lead: 'No router knows the whole path. Each one only knows the next step.',
body: `<p>Before sending a packet, your computer asks one question: <b>is this address in my own subnet?</b></p>
<ul><li>Yes: deliver it directly, using ARP.</li><li>No: hand it to the <b>default gateway</b>, your router.</li></ul>
<p>The router asks the same question using its <b>routing table</b>, then passes it on. A packet usually crosses 8 to 20 routers this way. Each crossing is a <b>hop</b>.</p>
<h2>Reading a routing table</h2>
${cmd('Show your routes', { mac: 'netstat -rn -f inet', win: 'route print -4', linux: 'ip route' }, 'default via 192.168.1.1 dev wlan0\n192.168.1.0/24 dev wlan0 scope link')}
<p>Read it as: “for my own /24, send directly. For everything else, use 192.168.1.1.” When several routes match, the <b>most specific</b> one (longest prefix) wins. <code>default</code> is the same as <code>0.0.0.0/0</code>, so it only wins when nothing else does.</p>
<h2>Watch the hops</h2>
${cmd('Trace the path to a site', { mac: 'traceroute example.com', win: 'tracert example.com', linux: 'traceroute example.com' }, ' 1  192.168.1.1     2.1 ms\n 2  203.0.113.1     9.8 ms\n 3  198.18.4.17    11.2 ms\n 4  * * *\n 5  198.51.100.10  24.6 ms')}
<p>Stars mean that router chose not to answer. It is not a fault if later hops still respond.</p>
<h2>How traceroute works</h2>
<p>Each packet has a <b>TTL</b> (time to live), a counter that drops by one at each hop. At zero, the router throws the packet away and reports back. Traceroute sends packets with a TTL of 1, 2, 3 and so on, and collects the reports. The real purpose of TTL is to stop lost packets from circling forever.</p>
<h2>Ping</h2>
<p><code>ping</code> asks a machine to echo a small message back, using a protocol called <b>ICMP</b>. It shows whether you can reach it and how long the round trip takes. Many servers block ping on purpose, so no reply does not prove it is down.</p>
${note('BGP in one sentence', 'Large networks tell each other which addresses they can reach using a protocol called BGP. A mistake there can take a large part of the internet offline.')}`,
take: ['Same subnet: deliver directly. Otherwise: use the gateway.', 'The most specific route wins.', 'A failed ping does not prove a server is down.'],
quiz: [['Your computer is 192.168.1.42/24. Where does it send a packet for 192.168.2.9?', ['To the default gateway', 'Directly to 192.168.2.9', 'To the DNS server', 'It cannot send it'], '192.168.2 is a different /24, so it goes to the router.'],
['Routes exist for 10.0.0.0/16 and 0.0.0.0/0. Which is used for 10.0.3.4?', ['10.0.0.0/16', '0.0.0.0/0', 'Both, half each', 'Neither'], 'Both match, and the longer prefix wins.'],
['Traceroute shows * * * at hop 4 but replies at hop 5. What does it mean?', ['Hop 4 does not answer probes, but forwards traffic', 'Hop 4 is broken', 'Your Wi-Fi dropped', 'The site has been blocked'], 'Hop 5 can only reply if packets passed hop 4.']] },

{ id: 'nat', title: 'NAT and port forwarding', lead: 'How a house full of devices shares one public address, and why nobody outside can reach your laptop by default.',
body: `<p><b>NAT</b> (network address translation) rewrites addresses as packets pass your router. Outgoing: your private address is swapped for the public one, and the router notes it in a table. Replies: it looks up the table and swaps back.</p>
${tool('nat')}
<h2>What you should notice</h2>
<ul><li>Outgoing connections just work, because they create the table entry.</li><li>An uninvited incoming packet has no entry, so the router drops it.</li><li>A <b>port forward</b> is an entry you write by hand: “send port 8080 to this computer”.</li></ul>
<h2>Opening your home server to the internet</h2>
<ol><li>Give the computer a fixed local address (a DHCP reservation in the router).</li><li>Add a port forward in the router’s settings.</li><li>Allow the port in the computer’s own firewall.</li><li>Connect from outside, for example from your phone on mobile data.</li></ol>
${danger('Think before you forward', 'Automated scanners will find an open port within minutes to hours. Never forward remote desktop (3389), file sharing (445), a database or your router’s admin page. A VPN or a tunnel such as Tailscale or Cloudflare Tunnel is safer than an open port.')}
<h2>When forwarding cannot work</h2>
<p>If your router’s own WAN address is private or starts with <code>100.64</code> to <code>100.127</code>, your provider is using <b>CGNAT</b>. You share a public address with other customers, and your forward never receives traffic. Use a tunnel, or run it on a cloud server.</p>
${note('NAT is not a firewall', 'It blocks uninvited traffic only as a side effect. IPv6 usually has no NAT, so a real firewall still matters.')}`,
take: ['NAT swaps private and public addresses at the router.', 'No table entry means incoming packets are dropped.', 'A port forward is a permanent entry you choose to add.'],
quiz: [['Why can’t someone on the internet connect to your laptop by default?', ['The router has no table entry for uninvited traffic', 'Laptops have no ports', 'Private addresses are encrypted', 'Your provider reads every packet first'], 'Only replies to connections you started, or forwards you added, have an entry.'],
['Your port forward is right, but it never works, and the router’s WAN address is 100.72.3.9. Why?', ['Your provider uses CGNAT', 'The port number is too high', 'The laptop has two MAC addresses', 'DNS is slow'], 'That range is shared address space, so traffic stops at the provider’s NAT.'],
['Which is the safest way to reach your home files while travelling?', ['A VPN into your home network', 'Forwarding port 445', 'Forwarding port 3389', 'Turning off the firewall'], 'A VPN exposes one well-protected service instead of a frequent attack target.']] },

{ id: 'dhcp-ipv6', title: 'DHCP and IPv6', lead: 'How your devices get their settings automatically, and the bigger address system replacing IPv4.',
body: `<h2>DHCP: settings on arrival</h2>
<p>When you join Wi-Fi, your device asks for its settings. The router answers with a <b>lease</b>: use this address, for this long.</p>
${flow('Discover|Is there a DHCP server?', 'Offer|You could have 192.168.1.42', 'Request|I’ll take it', 'Acknowledge|Yours for 24 hours')}
<p>The lease brings four things: an IP address, a subnet mask, a default gateway and DNS servers. If one is wrong, the internet appears “half broken”. Working by IP but not by name means the DNS setting is bad.</p>
${cmd('Get a new lease', { mac: 'sudo ipconfig set en0 DHCP', win: 'ipconfig /release\nipconfig /renew', linux: 'sudo nmcli device reapply wlan0' })}
<p>For a printer or home server, set a <b>DHCP reservation</b> in the router. It ties an address to a MAC address, so it never changes.</p>
<h2>IPv6</h2>
<p>IPv6 addresses are 128 bits long, written in hexadecimal: <code>2001:db8:0:0:0:0:0:1</code>. Leading zeros can be dropped, and one run of zeros becomes <code>::</code>, so this is <code>2001:db8::1</code>. There are enough for every device to have a public one, so NAT is not needed.</p>
${table(['IPv4', 'IPv6', 'Meaning'], [['<code>127.0.0.1</code>', '<code>::1</code>', 'this computer'], ['<code>0.0.0.0/0</code>', '<code>::/0</code>', 'everyone'], ['<code>192.168.x.x</code>', '<code>fd…</code>', 'private'], ['<code>169.254.x.x</code>', '<code>fe80::…</code>', 'link-local, always present'], ['DNS A record', 'DNS AAAA record', 'name to address']])}
<p>Most networks run both at once (<b>dual stack</b>). In a URL, an IPv6 address needs brackets: <code>http://[::1]:3000</code>.</p>
${warn('Check both in firewalls', 'If you close a port only for <code>0.0.0.0/0</code> but leave <code>::/0</code> open, IPv6 users can still get in.')}`,
take: ['DHCP gives you an IP, mask, gateway and DNS servers.', 'Reserve addresses for servers and printers.', '::1 is localhost and ::/0 is everyone in IPv6.'],
quiz: [['You can ping 1.1.1.1 but not open example.com. What is most likely wrong?', ['The DNS setting', 'The Wi-Fi signal', 'The default gateway', 'The MAC address'], 'Reaching an IP proves the gateway works. Only names are failing.'],
['What is the shortest correct form of 2001:db8:0:0:0:0:0:5?', ['2001:db8::5', '2001:db8:5', '2001::db8::5', '2001:db8:0:5'], 'One run of zeros becomes ::, and it can be used only once.'],
['Your firewall blocks port 5432 from 0.0.0.0/0 only. What did you miss?', ['IPv6 visitors, ::/0', 'Private addresses', 'Port 22', 'Nothing'], '0.0.0.0/0 covers IPv4 only.']] },
]},

{ id: 'transport', title: 'Ports, TCP and UDP', desc: 'How one machine runs many services, and how data arrives complete.', lessons: [
{ id: 'ports', title: 'Ports and sockets', lead: 'The IP address gets a packet to the right machine. The port gets it to the right program.',
body: `<p>A <b>port</b> is a number from 0 to 65535. A server program <b>listens</b> on one, and clients connect to it. Only one program can normally listen on a given address and port at a time.</p>
${like('An apartment building', 'The IP address is the building. The port is the apartment number. The letter needs both.')}
${table(['Range', 'Name', 'Used for'], [['0 to 1023', 'Well-known', 'Standard services. Often needs admin rights to listen'], ['1024 to 49151', 'Registered', 'Apps and databases: 3000, 5432, 8080'], ['49152 to 65535', 'Ephemeral', 'Temporary ports your computer picks for outgoing connections']])}
<h2>Two ports per connection</h2>
<p>Your browser connects <i>to</i> port 443, but <i>from</i> a random high port such as 51514. The full set (your IP, your port, their IP, their port, protocol) identifies one connection. That is how twenty tabs to the same site never mix up.</p>
<h2>What does “open” mean?</h2>
<ul><li><b>Open</b>: a program is listening and answers.</li><li><b>Closed</b>: the machine answers “nothing here”. You see “refused”.</li><li><b>Filtered</b>: a firewall drops the packet silently. You see a timeout.</li></ul>
<p>A port with no program behind it is not a danger. A port is as risky as the program listening on it.</p>
<h2>What is listening on my computer?</h2>
${cmd('List listening ports with their program', { mac: 'sudo lsof -nP -iTCP -sTCP:LISTEN', win: 'Get-NetTCPConnection -State Listen | Select-Object LocalAddress,LocalPort,OwningProcess', linux: 'sudo ss -tlnp' }, 'COMMAND   PID USER   TYPE  NAME\nnode     4821 sam    IPv4  127.0.0.1:3000 (LISTEN)\npostgres  912 sam    IPv4  127.0.0.1:5432 (LISTEN)')}
${cmd('Test whether a port is open', { mac: 'nc -zv example.com 443', win: 'Test-NetConnection example.com -Port 443', linux: 'nc -zv example.com 443' }, 'Connection to example.com port 443 [tcp/https] succeeded!')}
${tool('ports')}`,
take: ['IP picks the machine, port picks the program.', 'Web is 80 and 443, SSH is 22.', 'Refused means closed; a timeout means filtered.'],
quiz: [['Your dev server says “port 3000 already in use”. What does it mean?', ['Another program is already listening there', 'Your firewall blocks 3000', 'Your provider reserved it', 'Port 3000 is only for databases'], 'Find it with lsof or ss, stop it, or choose another port.'],
['Where does the source port of your browser’s connection come from?', ['Your computer picks a temporary high port', 'It is always 443', 'The server assigns it', 'DNS returns it'], 'Only the destination port is fixed at 443.'],
['A scan reports port 22 as “filtered”. What is happening?', ['A firewall silently drops the packets', 'SSH answered', 'The password was wrong', 'The machine refused it'], 'No answer of any kind points to a firewall.']] },

{ id: 'localhost', title: 'Localhost and who can reach your app', lead: 'The address your server listens on decides whether only you, your home, or the world can connect.',
body: `<p>When a program starts listening, it <b>binds</b> to an address and a port. The address is a security decision.</p>
${table(['Bound to', 'Who can connect'], [['<code>127.0.0.1:3000</code>', 'Only programs on this same computer'], ['<code>192.168.1.42:3000</code>', 'Devices on your LAN, using that address'], ['<code>0.0.0.0:3000</code>', 'Anyone who can reach any address of this machine']])}
<h2>See your site on your iPad</h2>
<p>This is a useful first experiment. On your computer, in a folder with an <code>index.html</code>:</p>
${cmd('Start a simple web server on all addresses', { mac: 'python3 -m http.server 8000', win: 'py -m http.server 8000', linux: 'python3 -m http.server 8000' }, 'Serving HTTP on 0.0.0.0 port 8000 (http://0.0.0.0:8000/) ...')}
<ol><li>Find your computer’s private address, for example <code>192.168.1.42</code>.</li><li>Make sure the iPad is on the same Wi-Fi.</li><li>Open <code>http://192.168.1.42:8000</code> in Safari on the iPad.</li></ol>
<p>If it fails, check in this order: same Wi-Fi (not guest), server bound to <code>0.0.0.0</code>, then the computer’s firewall prompt.</p>
${warn('Stop it when you finish', 'This server shows every file in the folder to anyone on your network, without encryption. Press Control and C to stop it. Never use it on café Wi-Fi.')}
<h2>The classic trap</h2>
<p>“It works on the server, but not from outside.” Very often the app listens on <code>127.0.0.1</code>. The same happens in containers: inside Docker, localhost means the container itself, not your computer.</p>
${note('A good default', 'Bind databases and internal tools to <code>127.0.0.1</code>. Expose only the web server. If something should not be public, make it unreachable instead of relying on a password.')}`,
take: ['127.0.0.1 means only this computer.', '0.0.0.0 means listen on every address.', 'In a container, localhost is the container.'],
quiz: [['Your app works with curl on the server but not from your laptop. ss shows 127.0.0.1:3000. What is the fix?', ['Bind it to 0.0.0.0, or put a reverse proxy in front', 'Buy a bigger server', 'Change the DNS record', 'Renew the certificate'], 'It only accepts local connections. A reverse proxy on the same machine can reach it.'],
['Where should a database used only by an app on the same machine listen?', ['127.0.0.1', '0.0.0.0', 'The public address', 'Port 80'], 'Then nobody outside can even try to connect.'],
['On your iPad, what does http://localhost:8000 point to?', ['The iPad itself', 'Your computer', 'Your router', 'The nearest server'], 'Localhost always means the device you are using. Use the computer’s LAN address.']] },

{ id: 'tcp', title: 'TCP: reliable delivery', lead: 'The internet loses packets all the time. TCP hides that by numbering, confirming and resending.',
body: `<p>IP makes no promises: packets can be lost, duplicated or arrive out of order. <b>TCP</b> builds a reliable stream on top of it. HTTP/1.1, HTTP/2, SSH, email and most databases use it.</p>
<h2>The three-way handshake</h2>
${flow('SYN|Can we talk? My numbers start at x', 'SYN-ACK|Yes. Mine start at y', 'ACK|Got it. Connected')}
<p>Both sides now know the other can hear them, and have agreed starting numbers. This costs one round trip before any data moves, which is why distance makes sites feel slow.</p>
<p>Now try losing a packet on purpose:</p>
${tool('tcp')}
<h2>The parts</h2>
<ul><li><b>Sequence number</b>: the position of this data in the stream, so it can be put in order.</li><li><b>ACK</b>: “I have everything up to here. Send this byte next.”</li><li><b>Retransmission</b>: no ACK in time means send it again.</li><li><b>Window</b>: how much the receiver can take right now, so a fast sender does not flood it.</li><li><b>Congestion control</b>: TCP starts slowly and speeds up until packets get lost, then backs off. It is why many users can share a link fairly.</li></ul>
<h2>Closing</h2>
<p>A polite close uses <b>FIN</b> in each direction. <b>RST</b> (reset) ends it abruptly. “Connection refused” is an RST answering your SYN. “Connection reset by peer” is an RST in the middle.</p>
${cmd('See your live TCP connections', { mac: 'netstat -an -p tcp | grep ESTABLISHED', win: 'netstat -ano | findstr ESTABLISHED', linux: 'ss -tn' }, 'ESTAB  0  0  192.168.1.42:51514  198.51.100.10:443')}
${warn('SYN flood', 'An attacker can send thousands of SYNs and never finish the handshake, filling the server’s waiting list. Modern systems defend with SYN cookies, which avoid storing anything until the final ACK arrives.')}`,
take: ['SYN, SYN-ACK, ACK opens a connection.', 'Lost data is noticed by missing ACKs and sent again.', 'RST means refused or cut off.'],
quiz: [['What is the correct order of the handshake?', ['SYN, SYN-ACK, ACK', 'ACK, SYN, SYN-ACK', 'SYN, ACK, FIN', 'SYN-ACK, SYN, ACK'], 'The client asks, the server agrees and asks back, the client confirms.'],
['How does the sender learn that a segment was lost?', ['The matching ACK never arrives, or repeated ACKs ask for it', 'The router sends an email', 'DNS reports it', 'The receiver closes the connection'], 'TCP infers loss from missing or duplicate ACKs.'],
['A server sends RST in reply to your SYN. What do you see?', ['Connection refused', 'Connection timed out', '404 Not Found', 'Certificate error'], 'RST at this point means nothing is listening.']] },

{ id: 'udp', title: 'UDP and QUIC', lead: 'Sometimes a late packet is worse than a lost one. UDP skips the guarantees.',
body: `<p><b>UDP</b> adds only ports and a checksum to IP. No handshake, no order, no resending. You send, and hope.</p>
${table(['', 'TCP', 'UDP'], [['Connection first', 'Yes, one round trip', 'No'], ['Lost data', 'Sent again', 'Gone, unless the app handles it'], ['Order', 'Guaranteed', 'Not guaranteed'], ['Good for', 'Web pages, files, SSH, databases', 'DNS, calls, games, live video, VPNs']])}
<p>On a video call, a missing 20 ms of sound is a tiny click. Waiting for it to be resent would freeze everyone. For a bank transfer, you want TCP.</p>
<h2>QUIC and HTTP/3</h2>
<p><b>QUIC</b> is a newer transport built on UDP, with reliability and encryption built in. HTTP/3 runs on it. Compared with TCP plus TLS:</p>
<ul><li>Connection and encryption are set up together in <b>one</b> round trip.</li><li>One lost packet delays only its own stream, not every file on the page.</li><li>The connection survives switching from Wi-Fi to mobile, because it is identified by an ID, not by IP address.</li></ul>
${note('Practical effect', 'To serve HTTP/3, your firewall must allow <b>UDP 443</b> as well as TCP 443. If UDP is blocked, browsers quietly fall back to HTTP/2.')}
${warn('Amplification attacks', 'With no handshake, the source address of a UDP packet can be faked. Attackers send small questions “from” a victim to open DNS or NTP servers, which send large answers to the victim. Never run an open DNS resolver on the internet.')}`,
take: ['UDP is fast and makes no promises.', 'Use it when late data is useless.', 'HTTP/3 uses QUIC on UDP port 443.'],
quiz: [['Why does a voice call use UDP?', ['A late packet is useless, so waiting would only add delay', 'UDP is encrypted by default', 'TCP cannot carry sound', 'UDP guarantees order'], 'Real-time data prefers small gaps to long pauses.'],
['HTTP/3 does not work on your server, but HTTPS does. What do you check?', ['That UDP 443 is allowed', 'That port 21 is open', 'That ICMP is blocked', 'That the A record exists'], 'QUIC runs on UDP, and many firewall rules allow only TCP.'],
['Why can the source address be faked with UDP more easily than with TCP?', ['There is no handshake to prove the sender receives replies', 'UDP has no ports', 'UDP is older', 'UDP packets skip routers'], 'A TCP connection needs a reply to the server’s numbers, which a faker never sees.']] },
]},
];
