import { note, like, warn, danger, tool, flow, table, cmd } from './helpers.js';
export default [
{ id: 'cloud', title: 'Cloud: AWS and Oracle', desc: 'Private networks, firewalls, servers, permissions, and avoiding surprise bills.', lessons: [
{ id: 'cloud-basics', title: 'What the cloud is', lead: 'Renting parts of someone else’s data centre by the hour. The networking underneath is what you already know.',
body: `<p>A cloud provider splits big physical machines into <b>virtual machines</b> (VMs) and rents them out. You choose how much they manage for you:</p>
${table(['Model', 'You manage', 'They manage', 'Example'], [['<b>IaaS</b>', 'System, updates, app', 'Hardware, network', 'EC2, OCI Compute'], ['<b>PaaS</b>', 'Your code', 'Servers and updates', 'App Runner, Heroku, Render'], ['<b>Serverless</b>', 'Single functions', 'Everything else', 'Lambda, Cloudflare Workers'], ['<b>SaaS</b>', 'Your data and settings', 'The whole product', 'Gmail, Shopify']])}
<h2>Regions and zones</h2>
<p>A <b>region</b> is a place, such as Frankfurt. It contains <b>availability zones</b>: separate data centres that should not fail together. Pick a region near your users. Run copies in two zones if downtime is costly.</p>
<h2>The same ideas under two names</h2>
${table(['What', 'AWS', 'Oracle Cloud (OCI)'], [['Private network', 'VPC', 'VCN'], ['Virtual machine', 'EC2 instance', 'Compute instance'], ['Firewall on the machine’s network card', 'Security group', 'Network security group (NSG)'], ['Firewall on the subnet', 'Network ACL', 'Security list'], ['File storage by URL', 'S3 bucket', 'Object Storage bucket'], ['Disk', 'EBS volume', 'Block volume'], ['Managed database', 'RDS', 'Autonomous Database, MySQL HeatWave'], ['Fixed public address', 'Elastic IP', 'Reserved public IP'], ['Permissions', 'IAM policy (JSON)', 'IAM policy (sentences)'], ['Project grouping', 'Accounts, tags', 'Compartments']])}
<h2>Who is responsible?</h2>
<p>The <b>shared responsibility model</b>: the provider secures the building, hardware and core services. You secure what you put in it: updates on your VM, firewall rules, passwords, who can read your bucket. Most cloud breaches come from the customer’s half.</p>
${note('Do you need it?', 'For a static site, no. Use static hosting. For a small app, one small VM or a simple platform is enough. Cloud services shine when you need to grow, or to learn a skill employers want.')}`,
take: ['Pick a region near users; zones protect against failure.', 'VPC and VCN are the same idea.', 'Your configuration is your responsibility.'],
quiz: [['Your EC2 server runs an old, vulnerable Ubuntu. Whose job is it to fix it?', ['Yours', 'Amazon’s', 'Ubuntu’s sales team', 'Your internet provider’s'], 'With a virtual machine, everything from the operating system up is yours.'],
['What is Oracle’s name for an AWS VPC?', ['VCN', 'NSG', 'EBS', 'OCPU'], 'Virtual Cloud Network.'],
['Why run copies in two availability zones?', ['One data centre can fail without taking you down', 'It halves the price', 'It hides your IP address', 'It is required for HTTPS'], 'Zones have separate power, cooling and networking.']] },

{ id: 'vpc', title: 'Cloud networks: VPC and VCN', lead: 'Your own private network in the cloud. Five things must line up before anyone can reach your server.',
body: `<p>You choose a private range such as <code>10.0.0.0/16</code> and cut it into subnets:</p>
<ul><li><b>Public subnet</b>: its route table sends <code>0.0.0.0/0</code> to an <b>internet gateway</b>. Web servers and load balancers live here.</li><li><b>Private subnet</b>: no such route. Databases and internal apps live here.</li></ul>
<p>Nothing else makes a subnet “public”. It is just a route.</p>
${tool('vpc')}
<h2>The parts</h2>
<ul><li><b>Internet gateway</b>: the door to the internet, both ways.</li><li><b>NAT gateway</b>: lets private machines go <i>out</i> for updates, but nobody in. On AWS it costs about $30 a month plus data even when idle, so do not create one by accident.</li><li><b>Route table</b>: the same as in the routing lesson.</li><li><b>Public IP</b>: a machine without one cannot be reached from outside, even in a public subnet. The machine itself only sees its private address, because the cloud does NAT for you.</li></ul>
<h2>A classic layout</h2>
${table(['Subnet', 'Range', 'Contains', 'Accepts traffic from'], [['Public', '<code>10.0.1.0/24</code>', 'Load balancer or nginx', 'Internet on 80 and 443'], ['Private app', '<code>10.0.2.0/24</code>', 'Application', 'Public subnet only'], ['Private data', '<code>10.0.3.0/24</code>', 'Database', 'App subnet on 5432 only']])}
${note('Plan ranges that do not overlap', 'If two networks both use <code>10.0.0.0/16</code>, you cannot connect them later. Avoid <code>192.168.0.0/24</code> and <code>192.168.1.0/24</code> too, because they clash with home routers when you use a VPN.')}`,
take: ['A public subnet is one with a route to an internet gateway.', 'Reachability needs gateway, route, public IP, firewall and a listening app.', 'NAT gateways allow out, not in, and cost money.'],
quiz: [['What makes a subnet public?', ['A route to an internet gateway', 'A name containing “public”', 'A large range', 'A DNS record'], 'It comes down to its route table.'],
['A database in a private subnet must download updates. What do you add?', ['A NAT gateway', 'A public IP and open firewall', 'A second database', 'An MX record'], 'It allows outgoing connections only.'],
['Your VM has a gateway, a route and an open firewall, but no public IP. Can the internet reach it?', ['No', 'Yes, slowly', 'Yes, on port 80 only', 'Only over IPv4'], 'There is no address on the internet to send packets to.']] },

{ id: 'cloud-firewalls', title: 'Security groups and firewall rules', lead: 'The setting you will change most in the cloud, and the one that causes most accidents.',
body: `<p>A firewall rule answers: which <b>protocol</b>, which <b>port</b>, from <b>where</b>? Security groups block all incoming traffic until you allow something, and allow all outgoing traffic.</p>
<h2>Stateful and stateless</h2>
<ul><li><b>Stateful</b> (AWS security groups, OCI NSGs, most firewalls): if a request is allowed in, the reply goes out automatically.</li><li><b>Stateless</b> (AWS network ACLs): you must also allow the reply, which goes to a high port from 1024 to 65535. Forgetting this is a classic mistake.</li></ul>
<p>Now build some rules. The traffic list shows who gets through.</p>
${tool('firewall')}
<h2>Good habits</h2>
<ul><li>Open 80 and 443 to the world. Almost nothing else.</li><li>Open 22 (SSH) only to your own address with <code>/32</code>, or not at all. AWS Session Manager and OCI Bastion give you a shell without an open port.</li><li>Use another <b>security group</b> as the source: “allow 5432 from the web servers’ group”. It keeps working when addresses change.</li><li>Write a description on every rule. In six months you will not remember.</li></ul>
${danger('The mistake behind many breaches', 'A database or Redis open to <code>0.0.0.0/0</code> “just for testing”. Bots find it within hours, then copy or erase it.')}
${warn('Oracle Cloud’s hidden second firewall', 'OCI’s Ubuntu and Oracle Linux images also run a firewall <i>inside</i> the VM that allows only SSH. If you opened the port in the console and still time out, this is why. See the Oracle lesson for the fix.')}`,
take: ['Rules are protocol, port and source.', 'Stateful firewalls allow replies on their own.', 'SSH from /32 only; databases never public.'],
quiz: [['Which rule is right for SSH on your server?', ['TCP 22 from your address /32', 'TCP 22 from 0.0.0.0/0', 'UDP 22 from anywhere', 'All ports from your country'], 'Allow the smallest source that works.'],
['With a stateless network ACL, you allow 443 in, but pages never load. What is missing?', ['An outgoing rule for high ports', 'A second 443 rule', 'An MX record', 'A larger subnet'], 'Replies go to the visitor’s temporary port.'],
['What is the best source for a database rule?', ['The security group of the app servers', '0.0.0.0/0 with a strong password', 'The office Wi-Fi name', 'Any address starting with 10'], 'Only those servers get in, whatever their addresses are.']] },

{ id: 'aws', title: 'Launch a server on AWS', lead: 'A complete walkthrough: safe account, network, VM, web server, clean-up.',
body: `${note('Free plan', 'New AWS accounts get up to $200 in credits and a free plan that ends after 6 months or when the credits run out. It needs a payment card. Offers change, so read aws.amazon.com/free before signing up.')}
<h2>1. Secure the account first</h2>
<ol><li>Turn on <b>MFA</b> for the root user, then stop using it.</li><li>Create an admin user in IAM Identity Center for daily work.</li><li>In Billing, create a <b>budget</b> with an email alert at $5.</li></ol>
<h2>2. Launch</h2>
<ol><li>Choose a region near you at the top right. Resources only show in their own region.</li><li>Open EC2, then “Launch instance”.</li><li>Image: Ubuntu LTS. Type: one marked “Free tier eligible”.</li><li>Create a key pair and keep the <code>.pem</code> file safe. You cannot download it again.</li><li>Security group: SSH from “My IP”, HTTP and HTTPS from anywhere.</li><li>Launch, and copy the public IPv4 address.</li></ol>
<h2>3. Connect and install</h2>
${cmd('Connect from your computer', 'chmod 400 my-key.pem\nssh -i my-key.pem ubuntu@YOUR_PUBLIC_IP')}
<p>User names: <code>ubuntu</code> for Ubuntu, <code>ec2-user</code> for Amazon Linux.</p>
${cmd('Install a web server', 'sudo apt update && sudo apt install -y nginx\ncurl -I http://localhost')}
<p>Open <code>http://YOUR_PUBLIC_IP</code> on your iPad. You are now running a server on the internet.</p>
<h2>4. Make it real</h2>
<ul><li>The public address changes when you stop and start. An <b>Elastic IP</b> keeps it fixed.</li><li>Point your domain’s A record at it, then add HTTPS as in the nginx lesson.</li></ul>
<h2>S3 for files</h2>
<p>S3 stores files (“objects”) in buckets. New buckets block public access. Leave that on. To publish a site, put <b>CloudFront</b> in front and keep the bucket private.</p>
${cmd('AWS from the command line', 'aws configure sso\naws s3 cp photo.jpg s3://my-unique-bucket/\naws ec2 describe-instances --output table')}
<h2>5. Clean up</h2>
${danger('Stopping is not deleting', 'A stopped VM still pays for its disk, and AWS charges for every public IPv4 address, used or not (about $3.60 a month). When finished: terminate the instance, delete volumes and snapshots, release Elastic IPs, and check every region you used.')}`,
take: ['MFA and a budget alert come before anything else.', 'SSH from My IP only.', 'Terminate, delete, release when finished.'],
quiz: [['ssh to your new instance times out. What do you check first?', ['Whether the security group allows 22 from your current IP', 'Whether nginx is installed', 'Whether your key is encrypted', 'Whether the domain is renewed'], 'A timeout means a firewall. Your home address may have changed too.'],
['SSH says “Permission denied (publickey)”. What does it tell you?', ['The network works; the user name or key is wrong', 'The firewall blocks you', 'The server is off', 'DNS failed'], 'You reached SSH. Check -i and the user name.'],
['You stopped your instance, but the bill continues. Why?', ['Disks and public IPs are still charged', 'Stopping doubles the price', 'AWS never stops billing', 'SSH stays connected'], 'Terminate and release what you no longer need.']] },

{ id: 'oracle', title: 'Launch a server on Oracle Cloud', lead: 'Oracle has a generous Always Free tier, with a few traps to know in advance.',
body: `${note('Always Free, with limits', 'Oracle offers small VMs with no end date. In 2026 it reportedly cut the free Arm (Ampere A1) allowance from 4 cores and 24 GB to 2 cores and 12 GB, and larger free machines were shut down. Idle free machines can also be reclaimed. Check Oracle’s “Always Free Resources” page for today’s numbers, and keep backups elsewhere.')}
<h2>1. Before you start</h2>
<ul><li>Your <b>home region</b> cannot be changed later, and Always Free compute works only there. Choose with care.</li><li>Turn on MFA for your user.</li><li>“Out of capacity” when creating an Arm VM is common. Try another availability domain, or try again later.</li></ul>
<h2>2. Create the network and VM</h2>
<ol><li>Networking, then “Start VCN Wizard”, then “VCN with internet connectivity”. This builds the gateway, routes and subnets for you.</li><li>Compute, then Instances, then Create. Pick an Ubuntu image and an “Always Free-eligible” shape.</li><li>Choose the <b>public subnet</b> and assign a public IPv4 address.</li><li>Paste your own public key (<code>id_ed25519.pub</code>).</li></ol>
${cmd('Connect', 'ssh ubuntu@YOUR_PUBLIC_IP')}
<p>The user is <code>ubuntu</code> on Ubuntu, and <code>opc</code> on Oracle Linux.</p>
<h2>3. Open port 80: two firewalls</h2>
<p><b>First, in the console</b>: VCN, public subnet, security list, “Add Ingress Rules”. Source <code>0.0.0.0/0</code>, TCP, destination port 80. Repeat for 443.</p>
<p><b>Second, inside the VM.</b> This is where most people get stuck:</p>
${cmd('Ubuntu image', 'sudo iptables -I INPUT 5 -p tcp -m multiport --dports 80,443 -m conntrack --ctstate NEW -j ACCEPT\nsudo iptables -L INPUT --line-numbers\nsudo netfilter-persistent save')}
<p>Order matters: your rule must appear <i>above</i> the REJECT line. Check the numbers in the list, and adjust the 5 if you need to.</p>
${cmd('Oracle Linux image', 'sudo firewall-cmd --permanent --add-service=http --add-service=https\nsudo firewall-cmd --reload')}
${cmd('Then install and test', 'sudo apt update && sudo apt install -y nginx\ncurl -I http://localhost')}
<h2>Permissions in Oracle</h2>
<p>Policies read like sentences, and apply to <b>compartments</b>, which are folders for resources:</p>
${cmd('An OCI policy', 'Allow group Developers to manage instance-family in compartment Dev')}
<p>The verbs grow in power: <code>inspect</code>, <code>read</code>, <code>use</code>, <code>manage</code>.</p>
${warn('Arm is not Intel', 'A1 machines use Arm processors. Most software works, but some Docker images do not exist for <code>arm64</code>. The error is “exec format error”.')}`,
take: ['Open the port in the console and inside the VM.', 'Choose your home region carefully.', 'Use the VCN wizard for a working network.'],
quiz: [['You added port 80 to the security list, nginx works on localhost, but the site is unreachable from outside. What is next?', ['Allow port 80 in the VM’s own firewall', 'Reinstall Ubuntu', 'Buy a domain', 'Change the home region'], 'Oracle’s images block everything but SSH inside the machine.'],
['Which user name do you use on an Oracle Linux image?', ['opc', 'root', 'ec2-user', 'admin'], 'ubuntu is for Ubuntu images, ec2-user is for Amazon Linux.'],
['A container fails with “exec format error” on an A1 VM. Why?', ['The image was built for Intel, not Arm', 'The disk is full', 'The port is taken', 'The certificate is wrong'], 'Find or build an arm64 image.']] },

{ id: 'iam-costs', title: 'Permissions and costs', lead: 'The two ways cloud beginners get hurt: a leaked key, and a surprise bill. They are often the same event.',
body: `<h2>IAM: who can do what</h2>
<p><b>Authentication</b> is who you are. <b>Authorisation</b> is what you may do. IAM policies answer the second question.</p>
${cmd('AWS policy: read one bucket, nothing else', `{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": ["s3:GetObject"],
    "Resource": "arn:aws:s3:::my-photos/*"
  }]
}`)}
<ul><li>Everything is denied by default. An explicit <b>Deny</b> always wins.</li><li><b>Least privilege</b>: grant only what is needed. <code>"Action": "*", "Resource": "*"</code> is full control.</li><li><b>Users</b> are for people. <b>Roles</b> are for machines: a VM with a role gets temporary keys that renew themselves, so you never store a key on it.</li></ul>
${danger('How a leaked key becomes a huge bill', 'Someone commits an access key to a public repository. Within minutes a bot uses it to start dozens of large machines to mine cryptocurrency. Prevention: use roles and SSO instead of long-lived keys. If it happens: deactivate the key first, then look at what it did, then contact support.')}
<h2>What costs money</h2>
${table(['Item', 'Surprise'], [['VMs', 'Billed while running, even when idle'], ['Disks and snapshots', 'Billed even when the VM is stopped or gone'], ['Public IPv4 addresses', 'Billed on AWS, used or not'], ['NAT gateways, load balancers', 'Billed per hour just for existing'], ['<b>Outgoing data</b> (egress)', 'Incoming is free, outgoing is not. A popular video can cost more than the server'], ['Managed databases', 'Often larger than you need by default']])}
<h2>Protect yourself</h2>
<ol><li>Set a budget alert on day one. It is an <b>alert</b>, not a limit. It does not stop anything.</li><li>Tag everything with a project name.</li><li>Look at the cost page once a week while learning.</li><li>Delete the whole experiment when you finish. Tools such as <b>Terraform</b> make this one command.</li></ol>
${note('Infrastructure as code', 'Terraform and OpenTofu describe your network and servers in text files. You can review changes, repeat a setup exactly, and remove it with one command. Learn it after building everything once by hand.')}`,
take: ['Deny wins, and nothing is allowed by default.', 'Give machines roles, not stored keys.', 'A budget alert warns you but does not stop spending.'],
quiz: [['Your app on EC2 needs to read an S3 bucket. What is best?', ['Attach a role with access to that bucket', 'Put your root key in the code', 'Make the bucket public', 'Email the files to the server'], 'Roles hand out short-lived credentials automatically.'],
['You accidentally pushed an access key to GitHub. What is the first step?', ['Deactivate the key', 'Delete the file and commit again', 'Make the repository private', 'Wait for the bill'], 'It stays in Git history and may already be copied.'],
['Which traffic do clouds usually charge for?', ['Data going out to the internet', 'Data coming in', 'Pings to localhost', 'DNS cache hits on your laptop'], 'Egress fees are a common surprise.']] },
]},

{ id: 'security', title: 'Cyber security', desc: 'How attacks work, and the few defences that stop most of them.', lessons: [
{ id: 'security-mindset', title: 'Thinking about security', lead: 'Security is not about being unhackable. It is about knowing what you protect, from whom, and making it not worth the effort.',
body: `<h2>Three goals: the CIA triad</h2>
${table(['Goal', 'Meaning', 'Broken by', 'Protected by'], [['<b>Confidentiality</b>', 'Only the right people can read it', 'Leaks, snooping', 'Encryption, permissions'], ['<b>Integrity</b>', 'It has not been changed', 'Tampering', 'Hashes, signatures, logs'], ['<b>Availability</b>', 'It works when needed', 'DDoS, ransomware, disk failure', 'Backups, spare capacity']])}
<h2>Threat modelling in four questions</h2>
<ol><li>What am I building, and what in it is valuable?</li><li>What could go wrong?</li><li>What will I do about it?</li><li>Did it work?</li></ol>
<p>For a personal blog, the realistic threats are automated bots, a reused password and lost data. Not a spy agency. Spend your effort there.</p>
<h2>Words to keep apart</h2>
<ul><li><b>Vulnerability</b>: a weakness. <b>Exploit</b>: a way to use it. <b>Threat</b>: someone or something that might.</li><li><b>CVE</b>: a public ID for a known vulnerability, such as CVE-2021-44228. <b>CVSS</b> scores how severe it is, from 0 to 10.</li><li><b>Zero-day</b>: one that attackers know before a fix exists. Most real attacks use <i>old</i> ones that nobody patched.</li></ul>
<h2>How attacks usually unfold</h2>
${flow('Look around|scan, read staff pages', 'Get in|phishing, old software', 'Gain power|find passwords', 'Spread|to other machines', 'Act|steal, encrypt, sell')}
<p>You do not need to win at every step. Breaking any one link helps. That is <b>defence in depth</b>: several layers, so one failure is not the end.</p>
<h2>What stops most attacks</h2>
<ol><li>Install updates.</li><li>Unique passwords and MFA, ideally passkeys.</li><li>Backups: <b>3</b> copies, on <b>2</b> kinds of storage, <b>1</b> offline or elsewhere. Test restoring them.</li><li>Least privilege: do not work as administrator.</li><li>Expose as little as possible.</li></ol>
${danger('Permission is the line', 'Testing systems you do not own, without written permission, is a crime in most countries, even if you do no harm. Practise on your own machines, or at places built for it: TryHackMe, Hack The Box, PortSwigger Web Security Academy, OWASP Juice Shop.')}`,
take: ['Confidentiality, integrity, availability.', 'Layers of defence: assume one will fail.', 'Only test what you own or have permission to test.'],
quiz: [['Ransomware encrypts your files. Which goal is hit most directly?', ['Availability', 'Authentication', 'Bandwidth', 'Latency'], 'You cannot use your data. Many gangs also steal it, which breaks confidentiality too.'],
['Which backup survives ransomware best?', ['One kept offline or unchangeable', 'A copy in the same folder', 'A drive always plugged in', 'A shortcut on the desktop'], 'Ransomware encrypts everything it can reach.'],
['You find an open port on a company’s server. May you try default passwords on it?', ['No, not without written permission', 'Yes, if you tell them later', 'Yes, open ports are public', 'Yes, if you change nothing'], 'Trying to log in is unauthorised access.']] },

{ id: 'passwords-mfa', title: 'Passwords, MFA and passkeys', lead: 'Most break-ins do not break anything. The attacker logs in.',
body: `<h2>How passwords are lost</h2>
<ul><li><b>Credential stuffing</b>: a site leaks, and attackers try the same email and password everywhere. Reuse is the real danger.</li><li><b>Phishing</b>: you type it into a fake page.</li><li><b>Offline cracking</b>: a stolen database of hashes is guessed at billions of tries per second.</li><li><b>Malware</b> that copies saved passwords and session cookies.</li></ul>
${tool('password')}
<h2>What to do</h2>
<ul><li>Use a <b>password manager</b> (Apple Passwords, Bitwarden, 1Password). Every site gets its own random password.</li><li>Length beats symbols. For the few you must remember, use five or more <i>random</i> words.</li><li>Change a password when it may have leaked, not on a schedule.</li></ul>
<h2>Second factors, weakest to strongest</h2>
${table(['Factor', 'Stops', 'Weakness'], [['SMS code', 'Password reuse', 'SIM swapping, phishing'], ['App code (TOTP)', 'Password reuse, SIM swaps', 'A fake page can still ask for it'], ['Push approval', 'The same', 'People tap “yes” after ten prompts'], ['<b>Passkey or security key</b>', 'All of these, including phishing', 'You need a backup method']])}
<h2>Why passkeys resist phishing</h2>
<p>A passkey is a key pair. The site stores the public key, your device keeps the private key and signs a challenge after Face ID. The browser ties it to the exact domain, so on a fake site it simply is not offered. There is nothing for you to type, and nothing for them to steal.</p>
<h2>If you store users’ passwords</h2>
<ul><li>Best: do not. Use passkeys or “Sign in with…”.</li><li>Otherwise use <b>Argon2id</b>, scrypt or bcrypt from a library. They are slow on purpose and add a unique <b>salt</b>, so equal passwords give different hashes.</li><li>Limit login attempts, and give the same error for a wrong user and a wrong password.</li></ul>`,
take: ['Reuse is more dangerous than a missing symbol.', 'Passkeys cannot be typed into a fake site.', 'Store passwords with Argon2id, scrypt or bcrypt.'],
quiz: [['Your forum password leaks. Why might your email be next?', ['If you reused it, attackers will try it there', 'Email servers share databases', 'Forums can read your email', 'Passwords expire together'], 'Credential stuffing is automated and cheap.'],
['Why does a passkey work where a six-digit code fails?', ['It is tied to the real domain, so a fake site cannot use it', 'It is longer to type', 'It arrives by SMS', 'It never needs a device'], 'A code can be typed into the wrong page. A passkey cannot.'],
['What does a salt do?', ['Makes equal passwords produce different hashes', 'Encrypts the password', 'Makes passwords shorter', 'Hides the user name'], 'It defeats precomputed tables and shows no shared passwords.']] },

{ id: 'phishing-malware', title: 'Phishing and malware', lead: 'It is easier to trick a person than to break encryption. Learn to read a web address and most tricks fail.',
body: `<h2>Read a domain from the right</h2>
<p>Find the first single slash after <code>https://</code>. The name just before it is what counts, and within it, the <b>last two parts</b> (three for endings such as <code>.co.uk</code>).</p>
${table(['Address', 'Who owns it'], [['<code>https://<b>apple.com</b>/support</code>', 'Apple'], ['<code>https://support.<b>apple.com</b></code>', 'Apple'], ['<code>https://apple.com.<b>verify-id.example</b>/login</code>', 'verify-id.example'], ['<code>https://<b>apple-support.example</b></code>', 'Anyone who registered it']])}
${tool('phish')}
<h2>Signs of a trick</h2>
<ul><li><b>Pressure</b>: “your account closes in 24 hours”.</li><li><b>Authority</b>: your boss, the police, your bank.</li><li><b>An odd way to pay</b>: gift cards, crypto, a new bank account.</li><li><b>A request for a code</b>. No real company asks you to read a login code aloud.</li></ul>
<p>AI has removed the bad spelling and can copy voices. So do not judge how it looks. Change the channel: open the app yourself, or call a number you already have.</p>
<h2>Kinds of malware</h2>
${table(['Type', 'What it does'], [['Trojan', 'Pretends to be useful software'], ['Ransomware', 'Encrypts files, demands payment'], ['Infostealer', 'Copies passwords and cookies, then deletes itself'], ['Worm', 'Spreads by itself through a vulnerability'], ['Botnet client', 'Uses your machine to attack others']])}
${danger('“Paste this into your terminal to fix it”', 'Fake CAPTCHAs and help pages ask you to paste a command, and it installs an infostealer. Never run a command you do not understand, including the pattern <code>curl … | bash</code> from an unknown source.')}
<h2>If it happens to you</h2>
<ol><li>Disconnect the device from the network.</li><li>From a <b>different</b> device, change passwords, starting with email. Sign out all sessions.</li><li>Call your bank if payment details were involved.</li><li>Wipe and reinstall the infected device, then restore from backup.</li></ol>`,
take: ['Read the domain from the right.', 'Pressure is the warning sign, not spelling.', 'Never paste commands from strangers.'],
quiz: [['Who controls https://paypal.com.secure-check.example/login?', ['The owner of secure-check.example', 'PayPal', 'The certificate authority', 'Nobody'], 'Everything to the left is just a subdomain they invented.'],
['Your “bank” calls about fraud and asks for the code you just received. What do you do?', ['Hang up and call the number on your card', 'Read the code quickly', 'Read half of the code', 'Ask them to prove it by naming your bank'], 'The code is what they need to log in as you.'],
['You ran an infostealer on your laptop. Where do you change your passwords?', ['On another, clean device', 'On the same laptop at once', 'Nowhere, wait a week', 'In the infected browser’s private mode'], 'The malware could capture the new passwords too.']] },

{ id: 'web-attacks', title: 'Attacks on websites', lead: 'Nearly all of them come from one mistake: treating input from a stranger as if it were code or truth.',
body: `<p>Try the two classics on a pretend site. Then switch on the fix and see why it works.</p>
${tool('webattacks')}
<h2>SQL injection</h2>
<p>Building a query by gluing text together lets input change its meaning. The fix is a <b>parameterised query</b>: the database gets the command and the values separately.</p>
${cmd('Wrong, then right', `// Wrong
db.query("SELECT * FROM users WHERE name = '" + name + "'");

// Right
db.query("SELECT * FROM users WHERE name = $1", [name]);`)}
<h2>Cross-site scripting (XSS)</h2>
<p>If a comment is inserted into a page as HTML, it can run a script in <i>every visitor’s</i> browser, using their login. The fix is to <b>escape output</b>. React, Vue and most template engines do it for you, unless you use an escape hatch such as <code>innerHTML</code> or <code>dangerouslySetInnerHTML</code>. A <b>Content-Security-Policy</b> header is a good second layer.</p>
<h2>The others to know</h2>
${table(['Attack', 'In short', 'Defence'], [['<b>Broken access control</b>', 'Change <code>/orders/17</code> to <code>/orders/18</code> and see someone else’s', 'Check ownership on the server, for every request'], ['<b>CSRF</b>', 'Another site makes your browser send a request with your cookie', 'SameSite cookies, CSRF tokens'], ['<b>SSRF</b>', 'Your server is tricked into fetching internal addresses', 'Allow-list of destinations; IMDSv2 on AWS'], ['<b>Path traversal</b>', '<code>?file=../../etc/passwd</code>', 'Never build file paths from input'], ['<b>Supply chain</b>', 'A library you installed is malicious', 'Few dependencies, lock file, updates']])}
<h2>OWASP Top 10</h2>
<p>A well-known list of the biggest web risks. The 2025 edition starts: broken access control, security misconfiguration, software supply chain failures, cryptographic failures, injection. Notice that number one is a simple forgotten check.</p>
${note('Security headers worth adding', '<code>Content-Security-Policy</code>, <code>Strict-Transport-Security</code>, <code>X-Content-Type-Options: nosniff</code> and <code>Referrer-Policy: strict-origin-when-cross-origin</code>.')}`,
take: ['Use parameterised queries, always.', 'Escape output when you display input.', 'Check permission on the server for every request.'],
quiz: [['What reliably prevents SQL injection?', ['Parameterised queries', 'Hiding error messages', 'Using HTTPS', 'Limiting input to 50 characters'], 'The input can never become part of the command.'],
['A user changes the number in /invoice/1001 to 1002 and sees another customer’s bill. What failed?', ['Access control', 'Encryption', 'DNS', 'The CDN'], 'The server never checked that the invoice belongs to them.'],
['A script in a comment runs in other people’s browsers. What is this?', ['Stored XSS', 'SQL injection', 'A SYN flood', 'ARP spoofing'], 'It was saved on the server and delivered to every reader.']] },

{ id: 'network-attacks', title: 'Network attacks and defences', lead: 'What someone on your Wi-Fi, or anywhere on the internet, can really do.',
body: `<h2>Man in the middle</h2>
<p>An attacker on your network can place themselves between you and the router, with ARP spoofing or a fake access point named “Airport Free WiFi”. With HTTPS they see which sites you visit, not what you do there, and cannot change it. This is why you must never click past a certificate warning on public Wi-Fi.</p>
<h2>Port scanning</h2>
<p>A scan tries many ports to see which answer. Every public address is scanned all day. It is like someone trying the door handles in a street. <b>nmap</b> is the standard tool, and you should run it on your own network.</p>
${cmd('Find devices, then look at one (your own network only)', 'nmap -sn 192.168.1.0/24\nnmap -sV 192.168.1.50', 'PORT     STATE SERVICE VERSION\n80/tcp   open  http    printer admin page\n9100/tcp open  jetdirect')}
<h2>Brute force</h2>
<p>Bots try common passwords on SSH and login pages non-stop. Look at any server’s log and you will see thousands of attempts. With key-only SSH they are harmless noise.</p>
<h2>Denial of service</h2>
${table(['Type', 'How', 'Defence'], [['Volume', 'Fill your connection with junk', 'A CDN such as Cloudflare or AWS Shield. You cannot stop this alone'], ['Protocol', 'SYN flood', 'SYN cookies, on by default'], ['Application', 'Many costly requests, such as search', 'Rate limits, caching']])}
<h2>VPNs, honestly</h2>
<p>A VPN is an encrypted tunnel to another network. It has two quite different uses:</p>
<ul><li><b>Reach a private network</b>, such as home or work. Excellent, and safer than open ports. Look at <b>WireGuard</b> or <b>Tailscale</b>.</li><li><b>Commercial VPN</b>: hides sites from your local network and your address from websites. But the VPN company now sees what your provider saw. It does not stop malware, phishing or tracking by login.</li></ul>
<h2>Kinds of firewall</h2>
<ul><li><b>Network firewall</b>: filters by address and port, on a router or in the cloud.</li><li><b>Host firewall</b>: the same on one machine. Turn on the one built into macOS or Windows.</li><li><b>WAF</b>: reads HTTP and blocks known attack patterns. Useful, but no replacement for fixing your code.</li></ul>
${note('Zero trust', 'The old idea was “inside the network is safe”. Zero trust checks identity and device on every request, wherever it comes from. An attacker who gets inside then gains little.')}`,
take: ['HTTPS protects you on hostile Wi-Fi if you heed warnings.', 'Everything public gets scanned, so expose little.', 'A VPN moves trust; it does not remove it.'],
quiz: [['On hotel Wi-Fi, your bank’s site suddenly shows a certificate warning. What do you do?', ['Stop, and use mobile data instead', 'Click “continue anyway”', 'Try with HTTP', 'Log in quickly'], 'It may be someone intercepting your connection.'],
['Your new server’s log shows hundreds of failed SSH logins per hour. What is the best response?', ['Turn off password login and use keys', 'Panic and delete the server', 'Change your home Wi-Fi password', 'Publish a list of users'], 'It is normal background noise. Keys make guessing pointless.'],
['What does a commercial VPN not protect you from?', ['Phishing sites', 'The café seeing which sites you visit', 'Websites seeing your home IP', 'Your provider seeing which sites you visit'], 'The tunnel happily carries you to a fake site.']] },

{ id: 'harden-server', title: 'Harden a server', lead: 'The first 20 minutes with any new Linux server. Do these in order.',
body: `<p>These steps are for Ubuntu. Keep your current SSH window open until you have tested a new login in a second one. That way you cannot lock yourself out.</p>
${cmd('1. Update everything, and keep it that way', 'sudo apt update && sudo apt full-upgrade -y\nsudo apt install -y unattended-upgrades\nsudo dpkg-reconfigure -plow unattended-upgrades')}
${cmd('2. Create your own user', 'sudo adduser sam\nsudo usermod -aG sudo sam\nsudo rsync -a --chown=sam:sam ~/.ssh /home/sam/')}
<p>Now log in as that user in a second window. Continue only if it works.</p>
${cmd('3. Keys only: create /etc/ssh/sshd_config.d/00-hardening.conf', 'PermitRootLogin no\nPasswordAuthentication no\nKbdInteractiveAuthentication no')}
${cmd('Check and apply', 'sudo sshd -t && sudo systemctl reload ssh')}
${cmd('4. Firewall: allow SSH before you turn it on', 'sudo ufw default deny incoming\nsudo ufw allow OpenSSH\nsudo ufw allow 80,443/tcp\nsudo ufw enable\nsudo ufw status')}
${warn('On Oracle Cloud', 'Skip ufw. Its images manage iptables directly, and mixing them causes trouble. Use the method from the Oracle lesson.')}
${cmd('5. See what is exposed', 'sudo ss -tlnp')}
<p>Anything on <code>0.0.0.0</code> or <code>[::]</code> that is not SSH or your web server needs a reason to be there.</p>
<h2>6. Backups</h2>
<p>Automatic snapshots at the provider, plus a copy somewhere else. Restore one as a test. A backup you never restored is only a hope.</p>
<h2>7. Watch it</h2>
${cmd('Useful looks', 'last -n 10\nsudo journalctl -u ssh -n 50\ndf -h')}
<p>Add a free uptime monitor that emails you when the site goes down. Do not let your visitors be the alarm.</p>
<h2>Good to know</h2>
<ul><li><b>fail2ban</b> blocks addresses after failed logins. Nice for quiet logs, but not essential with key-only SSH.</li><li>Moving SSH to another port reduces noise, not risk.</li><li>Run each app as its own user without sudo. A hacked app then gets very little.</li></ul>`,
take: ['Test a second login before closing the first.', 'Updates, keys only, firewall, backups.', 'Allow SSH before you enable the firewall.'],
quiz: [['Why keep the first SSH session open while you change SSH settings?', ['If the new settings fail, you can still undo them', 'It makes the reload faster', 'SSH needs two sessions', 'To keep the IP address'], 'An existing session survives a reload.'],
['What must you do before ufw enable?', ['Allow SSH', 'Remove nginx', 'Disable updates', 'Open every port'], 'Otherwise you cut yourself off.'],
['ss shows 0.0.0.0:6379 (Redis) on your web server. What should you do?', ['Bind it to 127.0.0.1', 'Nothing, Redis is a cache', 'Move it to port 80', 'Restart the server'], 'It should not be reachable from outside at all.']] },
]},

{ id: 'lab', title: 'Hands-on lab', desc: 'Troubleshoot like a professional, explore your own network, and ship a project.', lessons: [
{ id: 'troubleshooting', title: 'Troubleshooting, step by step', lead: 'Professionals do not know the answer sooner. They ask better questions in a better order.',
body: `<h2>Work up from the bottom</h2>
${table(['Step', 'Question', 'Command', 'If it fails'], [['1', 'Do I have an address?', '<code>ip addr</code> / <code>ipconfig</code>', 'Wi-Fi, cable or DHCP'], ['2', 'Can I reach my router?', '<code>ping 192.168.1.1</code>', 'Local network'], ['3', 'Can I reach the internet?', '<code>ping 1.1.1.1</code>', 'Router or provider'], ['4', 'Do names work?', '<code>dig example.com</code>', 'DNS'], ['5', 'Is the port open?', '<code>nc -zv example.com 443</code>', 'Firewall or service'], ['6', 'Does the app answer?', '<code>curl -v https://example.com</code>', 'TLS or the app; read the logs']])}
<h2>Habits that save time</h2>
<ul><li>Read the <b>exact</b> error message. Twice.</li><li>Ask what changed. Something nearly always did.</li><li>Change <b>one thing at a time</b>, and undo it if it did not help.</li><li>Compare: does it fail from another device or network, or for another user?</li><li>On a server, test from the inside out: first <code>curl localhost</code>, then the private address, then the public one. The point where it stops is where the fault is.</li></ul>
<p>Now fix some broken sites. Each check costs you a step, so choose well.</p>
${tool('fixit')}
${note('The phrase “it’s always DNS”', 'It is a joke because it is so often true. Check for old cached answers before you spend an hour elsewhere.')}`,
take: ['Address, router, internet, DNS, port, app.', 'Change one thing at a time.', 'On a server, test from the inside out.'],
quiz: [['curl localhost works on the server, but the public address times out. Where is the fault?', ['Between the outside and the server: firewall or routing', 'In the app’s code', 'In the database', 'In the HTML'], 'The app answers locally, so look at what lies in between.'],
['You can ping 1.1.1.1, but no site opens by name. What next?', ['Check DNS', 'Replace the router', 'Reinstall the browser', 'Change the Wi-Fi channel'], 'Steps 1 to 3 passed, so step 4 is next.'],
['Why change only one thing at a time?', ['So you know which change fixed or broke it', 'Because servers are slow', 'To use fewer commands', 'It is a legal rule'], 'Otherwise you learn nothing and may add new faults.']] },

{ id: 'explore-network', title: 'Explore your own network', lead: 'A set of safe experiments for your home. Tick them off as you go.',
body: `<p>Do these on your own computer and network only. On work or school networks, ask first: scanning can set off alarms.</p>
<h2>Experiment 1: map your home</h2>
<ol><li>Find your address and your gateway.</li><li>List every device.</li><li>Work out what each one is. An unknown one is worth investigating.</li></ol>
${cmd('Install nmap', { mac: 'brew install nmap', win: 'winget install Insecure.Nmap', linux: 'sudo apt install nmap' })}
${cmd('List devices, then their open ports', 'nmap -sn 192.168.1.0/24\nnmap 192.168.1.1')}
<h2>Experiment 2: inspect your router</h2>
<p>Open its address in a browser. Then check:</p>
<ul><li>Is the admin password still the one on the sticker? Change it.</li><li>Is there a firmware update?</li><li>Turn off <b>WPS</b> and remote administration. Turn off <b>UPnP</b> unless a game needs it, since it lets devices open ports on their own.</li><li>Look at the port forwards. Do you know every one?</li></ul>
<h2>Experiment 3: a raw conversation</h2>
<p><code>nc</code> (netcat) is a bare pipe between two ports. Open two terminals:</p>
${cmd('Terminal 1 listens', { mac: 'nc -l 9000', win: 'ncat -l 9000', linux: 'nc -l 9000' })}
${cmd('Terminal 2 connects. Type, and it appears in the other', { mac: 'nc localhost 9000', win: 'ncat localhost 9000', linux: 'nc localhost 9000' })}
<p>That is TCP with nothing on top. Now start <code>nc -l 9000</code> again and open <code>http://localhost:9000</code> in your browser. You will see the exact HTTP request it sends.</p>
<h2>Experiment 4: speak HTTP by hand</h2>
${cmd('Be the browser yourself', { mac: `printf 'GET / HTTP/1.1\\r\\nHost: example.com\\r\\nConnection: close\\r\\n\\r\\n' | nc example.com 80`, win: '# in WSL, or Git Bash with ncat\nprintf "GET / HTTP/1.1\\r\\nHost: example.com\\r\\nConnection: close\\r\\n\\r\\n" | ncat example.com 80', linux: `printf 'GET / HTTP/1.1\\r\\nHost: example.com\\r\\nConnection: close\\r\\n\\r\\n' | nc example.com 80` })}
<h2>Experiment 5: your own exposure</h2>
<p>Turn off Wi-Fi on your phone, and from mobile data try your home’s public address. Nothing should answer.</p>
<h2>Useful on iPad</h2>
<p>The iPad has no built-in terminal. Apps such as Termius or Blink connect to your servers by SSH, and network scanner apps can list the devices on your Wi-Fi.</p>`,
take: ['Know every device on your network.', 'Change the router password; turn off WPS.', 'netcat shows you what protocols really say.'],
quiz: [['Why might you turn off UPnP on your router?', ['It lets devices open ports without asking you', 'It slows down Wi-Fi', 'It blocks HTTPS', 'It uses up IP addresses'], 'Convenient for games, and for malware too.'],
['What does nmap -sn 192.168.1.0/24 do?', ['Finds which devices are online, without scanning ports', 'Scans every port on the internet', 'Turns off the network', 'Changes your subnet'], '-sn means no port scan.'],
['You see nc -l 9000 print “GET / HTTP/1.1”. What connected?', ['A browser or other HTTP client', 'A DNS server', 'The router’s DHCP', 'A printer'], 'HTTP is just text sent over a TCP connection.']] },

{ id: 'wireshark', title: 'See real packets with Wireshark', lead: 'Everything in this course becomes concrete when you watch your own traffic go by.',
body: `<p><b>Wireshark</b> is free and records every packet your computer sends and receives. Install it from wireshark.org.</p>
<h2>First capture</h2>
<ol><li>Choose your Wi-Fi interface (the one with a moving line).</li><li>Start, open <code>http://example.com</code> in a browser, then stop.</li><li>Type a filter at the top.</li></ol>
${table(['Filter', 'Shows'], [['<code>dns</code>', 'name lookups'], ['<code>tcp.flags.syn == 1</code>', 'connections being opened'], ['<code>http</code>', 'unencrypted web traffic'], ['<code>tls.handshake.type == 1</code>', 'Client Hello, with the site’s name'], ['<code>ip.addr == 198.51.100.10</code>', 'traffic with one machine'], ['<code>tcp.port == 3000</code>', 'your dev server (use the loopback interface)'], ['<code>tcp.analysis.retransmission</code>', 'packets that had to be sent again']])}
<h2>Find these yourself</h2>
<ol><li>The DNS question, and the answer with an IP address.</li><li>The three packets of the TCP handshake.</li><li>In an <b>HTTP</b> request, your browser’s headers in plain text.</li><li>In an <b>HTTPS</b> connection, the server name in the Client Hello, and then only “Application Data”.</li></ol>
<p>Click a packet and look at the middle panel: Ethernet, IP, TCP, HTTP. Those are the layers from the second lesson, for real. Right-click and choose “Follow, TCP Stream” to read a whole conversation.</p>
<h2>In the terminal: tcpdump</h2>
${cmd('Watch DNS queries live', { mac: 'sudo tcpdump -i en0 -n port 53', win: '# use Wireshark, or tcpdump inside WSL', linux: 'sudo tcpdump -i any -n port 53' }, '10:02:11 IP 192.168.1.42.58211 > 192.168.1.1.53: A? example.com.\n10:02:11 IP 192.168.1.1.53 > 192.168.1.42.58211: A 198.51.100.10')}
${cmd('On a server: is traffic arriving at all?', 'sudo tcpdump -i any -n port 80')}
<p>This settles arguments. If you try to connect and nothing appears, the packets are blocked <i>before</i> your server, so check the cloud firewall. If you see SYN after SYN with no reply, it is the machine’s own firewall.</p>
${warn('Your own traffic only', 'Capturing other people’s traffic without permission is illegal in many places, even on open Wi-Fi.')}`,
take: ['Filters turn noise into answers.', 'HTTP is readable; HTTPS shows only the host name.', 'tcpdump proves whether packets arrive.'],
quiz: [['You capture an HTTPS login. What can you read?', ['The server’s name, but not the password', 'The password', 'The page contents', 'The session cookie'], 'After the handshake, it is all encrypted.'],
['tcpdump on your server shows nothing while you try to connect. Where is the block?', ['Before the server, such as the cloud firewall', 'In the app', 'In the database', 'In nginx’s configuration'], 'The packets never reached the machine.'],
['Which filter shows new TCP connections?', ['tcp.flags.syn == 1', 'dns', 'udp', 'http.response'], 'The SYN flag marks the start of the handshake.']] },

{ id: 'capstone', title: 'Final project: ship something real', lead: 'Put it all together: a site on your own domain, on your own server, secured and documented.',
body: `<p>Do this once and you will understand more than any course can teach. Allow a weekend, and take breaks.</p>
<h2>Stage 1: static</h2>
<ol><li>Build a page about something you care about.</li><li>Save it in Git and publish it with GitHub Pages.</li><li>Optional: buy a domain and connect it.</li></ol>
<h2>Stage 2: your own server</h2>
<ol><li>Create a cloud account. MFA and a budget alert first.</li><li>Launch a small Ubuntu VM. Open 22 from your address, 80 and 443 from anywhere.</li><li>Harden it with the checklist from the security module.</li><li>Install nginx or Caddy, and serve your page.</li><li>Point <code>app.yourdomain</code> at it, and add HTTPS.</li></ol>
<h2>Stage 3: a back end</h2>
<ol><li>Write a small API: notes, a guestbook, a link shortener.</li><li>Store data in SQLite or PostgreSQL, with parameterised queries.</li><li>Run it with systemd or Docker, on localhost, behind the proxy.</li><li>Set up a backup, and restore it once.</li></ol>
<h2>Stage 4: attack yourself</h2>
<ol><li>From outside, run <code>nmap your-domain</code>. Only 22 (from your address), 80 and 443 should answer.</li><li>Test TLS at ssllabs.com and headers at securityheaders.com.</li><li>Try the injection tricks from the web attacks lesson on your own forms.</li><li>Break something on purpose, such as stopping the app. Diagnose it as if you did not know.</li></ol>
<h2>Explain it back</h2>
<p>Without looking anything up, describe what happens between typing your address and seeing your page. Name the DNS record, the ports, the firewall rules, the certificate and the proxy. If you can do that, you understand it.</p>
<h2>Where to go next</h2>
${table(['Direction', 'Good free resources'], [['Web development', 'MDN Web Docs, freeCodeCamp, The Odin Project'], ['Networking', 'Cisco Networking Academy, <i>High Performance Browser Networking</i> (free online)'], ['Security', 'PortSwigger Web Security Academy, TryHackMe, OverTheWire: Bandit'], ['Cloud', 'AWS Skill Builder, Oracle University free courses'], ['Certificates', 'CompTIA Network+ and Security+, AWS Cloud Practitioner']])}
${note('Keep it fresh', 'Do a few flashcards in Practice each day, and repeat the Fix-it lab until you need only two checks per case.')}`,
take: ['Start static, then a server, then a back end.', 'Test your own site from outside.', 'If you can explain it, you know it.'],
quiz: [['Your finished server is scanned from the internet. Which ports should answer?', ['80 and 443, and 22 only from your address', '3000 and 5432', 'All of them', 'Only 3306'], 'The app and the database stay on localhost.'],
['Which order do you follow for a new server?', ['Harden, install the proxy, deploy the app, add HTTPS, test from outside', 'Deploy the app, open every port, harden later', 'Buy a certificate, then create the server', 'Test from outside, then launch'], 'Close the doors before you put valuables inside.'],
['What is the best proof that your backup works?', ['You restored from it', 'The file exists', 'It is large', 'The provider’s logo is green'], 'Only a restore shows that it can be used.']] },
]},
];
