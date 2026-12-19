module('home', { group: 'Start' }, add => {
const home = add('home', 'Start here', `
 <div class="hero"><h1>Lock every conversation between your Splunk servers</h1><p class="lead">What a certificate is, how TLS and mutual TLS use it, which file formats Splunk wants, how to make, convert and check certificates, and how to secure each link between forwarders, indexers, search heads and management servers. Includes what changed in 9.4 and 10.x.</p></div>
 <div class="callout"><b>Upgrading right now?</b> Jump to <a href="#up94">Moving to 9.4 and later</a> and <a href="#ten">What changes in 10.x</a>, then use the <a href="#check">certificate inspector</a> on your own certificates.</div>
 <h2>Pick a path</h2><div class="grid" id="paths"></div>
 <h2>All modules</h2><input type="search" id="find" placeholder="Search modules: PEM, mTLS, KV store…" aria-label="Search modules"><div class="grid tiles" id="tiles"></div>
 <p><small>Unofficial training material. Not affiliated with or endorsed by Splunk. Working on a customer rollout? The <a href="#engage">Customer project</a> section has the questions to ask, a request kit, a mixed-state simulator and a phased runbook.<br>Checked against Splunk Enterprise 10.4 documentation (and the 9.4 and 10.0 release notes) in December 2026; confirm against your version before touching production. Commands use OpenSSL; on a Splunk server run them as <code>$SPLUNK_HOME/bin/splunk cmd openssl …</code> so you use Splunk's own copy.</small></p>`);
const d = 'M110 60H490';
home.querySelector('.hero').insertAdjacentHTML('beforeend', `<svg class="banner" viewBox="0 0 600 120" aria-hidden="true"><path d="${d}" fill="none" stroke="var(--line)" stroke-width="2"/>${calm ? '' : `<circle r="6" fill="#12a574"><animateMotion dur="2.4s" repeatCount="indefinite" path="${d}"/></circle><circle r="6" fill="#3f7fb5"><animateMotion dur="2.4s" begin="-1.2s" repeatCount="indefinite" path="M490 60H110"/></circle>`}<rect class="core" x="10" y="30" width="100" height="60" rx="14"/><text x="60" y="65">Forwarder</text><rect class="core" x="490" y="30" width="100" height="60" rx="14"/><text x="540" y="65">Indexer</text><text x="300" y="45">🔒 TLS</text></svg>`);
});

module('why', {
  group: 'Understand', docs: ['intro'],
  plain: 'Splunk servers talk to each other all day: forwarders send events, search heads ask indexers for results, the deployment server hands out apps. Without encryption anyone who can see the network can read that traffic, and anyone who can reach a port can pretend to be one of your servers. TLS fixes both problems.',
  words: '<b>TLS</b> (Transport Layer Security): the standard way to encrypt a network connection and prove who is on the other end. <b>SSL</b>: its old name; Splunk settings still say "ssl". <b>Plain text</b>: data sent without encryption.',
  learned: ['TLS gives privacy, integrity and identity', 'Some Splunk links are encrypted by default, others are not', 'Encrypted with default certificates is not the same as trusted']
}, add => {
const el = add('why', 'Why encrypt Splunk traffic', `<h1>What travels between your servers?</h1><p class="lead">Pick a link to see what an attacker on the network could do if it were not protected.</p>
<div class="card"><div class="row" id="links"></div><div id="risk" aria-live="polite"></div></div>
<h2>TLS gives you three things</h2><div class="grid">
<div class="card"><b>Privacy</b><p>The data is encrypted, so someone capturing packets sees noise instead of passwords, card numbers or security alerts.</p></div>
<div class="card"><b>Integrity</b><p>Every record carries a check value. A changed byte is detected and the connection is dropped, so events cannot be altered on the way.</p></div>
<div class="card"><b>Identity</b><p>The server proves who it is with a certificate. With mutual TLS the client proves it too, so a stranger cannot pose as a forwarder or an indexer.</p></div></div>
<h2>What Splunk Enterprise does out of the box</h2>${table(['Link', 'Encrypted by default?', 'Notes'], [
 ['Management port 8089 (splunkd REST)', '<span class="ok">Yes</span>', 'Uses the default certificates. The other side is not checked unless you turn verification on.'],
 ['KV store 8191', '<span class="ok">Yes</span>', 'Uses the splunkd server certificate.'],
 ['HTTP Event Collector 8088', '<span class="ok">Yes</span>', 'HTTPS with the default certificate.'],
 ['Forwarding 9997 (S2S)', '<span class="bad">No</span>', 'Plain text until you use a <code>splunktcp-ssl</code> input and give the forwarder TLS settings.'],
 ['Splunk Web 8000', '<span class="bad">No</span>', 'Plain HTTP until you set <code>enableSplunkWebSSL = true</code>.'],
 ['Index replication between peers', '<span class="bad">No</span>', 'Plain text until you use a <code>replication_port-ssl</code> stanza.']])}
<div class="callout"><b>Common mistake:</b> <code>pass4SymmKey</code> is a shared password that lets cluster members, license peers and deployment clients recognise each other. It does <b>not</b> encrypt anything. Encryption always comes from TLS.</div>`);
const L = [['Forwarder → indexer', 'Every event you collect: authentication logs, firewall logs, application data. <b>Without TLS</b> an attacker can read them, and with access to port 9997 can send fake events into your indexes.'],
 ['Search head → indexers', 'The search itself and the results, which may hold anything you index. Also the knowledge bundle (your lookups and field extractions).'],
 ['Browser → Splunk Web', 'User names and passwords at login, session cookies, and every dashboard a user opens.'],
 ['Deployment server → clients', 'The apps your clients install. If someone can impersonate the deployment server, they can push code that runs on every forwarder.'],
 ['Peer → peer replication', 'Whole copies of buckets: all the raw data of an index.']];
$('#links', el).innerHTML = L.map((x, i) => `<button data-i="${i}">${x[0]}</button>`).join('');
const pick = i => { $('#risk', el).innerHTML = `<p>${L[i][1]}</p>`; $$('#links button', el).forEach((b, k) => b.classList.toggle('sel', k === i)); };
$('#links', el).onclick = e => { const b = e.target.closest('[data-i]'); if (b) pick(+b.dataset.i); }; pick(0);
});

module('basics', {
  group: 'Understand', docs: ['intro', 'prepare'],
  plain: 'A certificate is like an ID card for a server. It holds the server\'s name and its public key, and it is signed by someone everyone agrees to trust, a certificate authority. The matching private key stays secret on the server and is how the server proves the ID card is really its own.',
  words: '<b>Key pair</b>: a public key (shared) and a private key (secret) that belong together. <b>CA</b> (certificate authority): the issuer that signs certificates. <b>Chain</b>: leaf → intermediate → root. <b>SAN</b> (Subject Alternative Name): the list of names a certificate is valid for. <b>Trust store</b>: the file of CA certificates you trust; in Splunk, <code>sslRootCAPath</code>.',
  learned: ['The private key never leaves the server', 'A certificate is trusted because a trusted CA signed it', 'Validity dates, names and key usage are all checked']
}, add => {
const el = add('basics', 'Certificates 101', `<h1>Keys, certificates and the chain of trust</h1><p class="lead">Four ideas are enough to understand everything else in this course.</p>
<h2>1. A key pair</h2><p>A <b>private key</b> and a <b>public key</b> are made together. What one locks only the other can unlock. You publish the public key; you guard the private key. In Splunk the private key usually sits inside the same PEM file as the certificate, which is why that file must be protected.</p>
<h2>2. A certificate</h2><p>A certificate is the public key plus facts about its owner, signed by an issuer. Click a field to see why it matters.</p>
<div class="card"><div class="row" id="fields"></div><div id="field" aria-live="polite"></div></div>
<h2>3. The chain of trust</h2><p>Nobody can know every server, so we trust a few <b>root CAs</b>. A root signs an <b>intermediate CA</b>, the intermediate signs your server's <b>leaf certificate</b>. To trust the leaf, the other side must be able to walk the chain up to a root it already trusts.</p>
<div class="card"><b>Watch a chain being checked.</b> Pick a situation, then run the check.<div class="row" id="chm"></div><svg id="chain" class="vz" role="img" aria-label="Animated chain of trust check"></svg><div id="chr" aria-live="polite"></div><button id="chgo" class="primary">▶ Run the check</button></div>
<div id="ord" class="card"></div>
<h2>4. Who must trust whom</h2><p>The side that <b>checks</b> a certificate needs the CA chain in its trust store. The side that <b>presents</b> a certificate needs the leaf, its private key and usually the intermediates. In a Splunk deployment almost every server does both, so every server needs both.</p>`);
const F = [['Subject (CN)', 'The owner\'s name, for example <code>CN = idx1.example.com</code>. Old software matched host names against the CN; modern TLS clients look at the SAN instead.'],
 ['Subject Alternative Name', 'The list of DNS names and IP addresses the certificate is valid for. If Splunk connects to <code>idx1.example.com</code> with host name validation on, that name must be in this list.'],
 ['Issuer', 'Who signed it. If Issuer equals Subject, the certificate is <b>self-signed</b> (a root, or a test certificate).'],
 ['Validity', '<b>Not Before</b> and <b>Not After</b> dates. An expired certificate fails everywhere, including the KV store check from 9.4 onwards.'],
 ['Public key', 'Algorithm and size, for example RSA 2048 bits. Use at least 2048-bit RSA or an elliptic curve key.'],
 ['Key Usage', 'What the key may do: <code>digitalSignature</code>, <code>keyEncipherment</code>; for a CA, <code>keyCertSign</code>.'],
 ['Extended Key Usage (EKU)', 'What the certificate may be used for: <code>serverAuth</code> (TLS Web Server Authentication), <code>clientAuth</code> (TLS Web Client Authentication). <b>This field is the heart of the 9.4 change</b>: the KV store needs both.'],
 ['Basic Constraints', '<code>CA:TRUE</code> on CA certificates, <code>CA:FALSE</code> on leaves. Strict checks reject a CA without it.'],
 ['Signature algorithm', 'How the issuer signed it, for example <code>sha256WithRSAEncryption</code>. SHA-1 signatures are obsolete.']];
$('#fields', el).innerHTML = F.map((x, i) => `<button data-i="${i}">${x[0]}</button>`).join('');
const pick = i => { $('#field', el).innerHTML = `<p>${F[i][1]}</p>`; $$('#fields button', el).forEach((b, k) => b.classList.toggle('sel', k === i)); };
$('#fields', el).onclick = e => { const b = e.target.closest('[data-i]'); if (b) pick(+b.dataset.i); }; pick(6);
/* Chain-of-trust check, animated stage by stage. */
const CM = { ok: ['Everything right', 'The chain verifies: leaf → intermediate → root, and the root is in the trust store.', ''],
  miss: ['Missing intermediate', 'The server sent only its leaf and the intermediate is not in the trust store, so nothing links the leaf to a root.', 'unable to get local issuer certificate'],
  exp: ['Expired intermediate', 'The intermediate CA is past its Not After date. One expired certificate anywhere in the chain fails the whole check.', 'certificate has expired'],
  untr: ['Root not trusted', 'The chain is complete, but this root is not in the checking side\'s sslRootCAPath file.', 'self-signed certificate in certificate chain / unknown ca'] };
const STOP = { ok: 7, miss: 2, exp: 3, untr: 6 };
let cm = 'ok', ctimer = null;
function chainSvg(stage, mode) {
  const stop = STOP[mode], red = stage >= stop && mode !== 'ok', g = [];
  const card = (x, kind, t, sub, k) => { const lit = stage >= k, bad = red && stop === (k === 1 ? 1 : k), gone = mode === 'miss' && kind === 'inter';
    return `<g class="${lit && stage === k ? 'pop' : ''}" opacity="${gone ? .35 : 1}"><rect x="${x}" y="30" width="160" height="74" rx="10" fill="${VZ.KIND[kind][1]}" stroke="${bad ? VZ.C.bad : lit ? 'var(--ok)' : 'transparent'}" stroke-width="4" ${gone ? 'stroke-dasharray="6 6"' : ''}/>${VZ.certIcon(x + 10, 42, '#ffffff33')}<text x="${x + 92}" y="58" style="fill:#fff;font-weight:700">${t}</text><text x="${x + 92}" y="78" style="fill:#fff;font-size:11px;font-weight:500">${sub}</text>${lit && !gone ? `<text x="${x + 148}" y="25" style="fill:${bad ? VZ.C.bad : 'var(--ok)'};font-size:18px;font-weight:800">${bad ? '✗' : '✓'}</text>` : ''}</g>`; };
  const arrow = (x1, x2, k) => { const done = stage >= k, bad = red && stop === k; return `<path d="M${x1} 67H${x2}" stroke="${bad ? VZ.C.bad : done ? 'var(--ok)' : VZ.C.idle}" stroke-width="${done ? 4 : 2}" stroke-dasharray="${done ? '' : '5 5'}"/><text class="s" x="${(x1 + x2) / 2}" y="122">${bad ? "✗ no link" : "signed by"}</text>`; };
  g.push(arrow(190, 240, 2), arrow(400, 450, 4));
  g.push(card(30, 'leaf', 'Leaf', 'idx1.example.com', 1), card(240, 'inter', 'Intermediate', mode === 'exp' ? 'expired 2025-11-30' : mode === 'miss' ? 'not available' : 'Issuing CA', 3), card(450, 'root', 'Root', 'Customer Root CA', 5));
  const sOk = stage >= 6 && mode === 'ok', sBad = stage >= 6 && mode === 'untr';
  g.push(`<path d="M530 104V150" stroke="${sBad ? VZ.C.bad : sOk ? 'var(--ok)' : VZ.C.idle}" stroke-width="${stage >= 6 ? 4 : 2}" stroke-dasharray="${stage >= 6 ? '' : '5 5'}"/>
   <rect x="400" y="150" width="230" height="56" rx="10" fill="var(--card)" stroke="${sBad ? VZ.C.bad : sOk ? 'var(--ok)' : 'var(--line)'}" stroke-width="3"/>
   <text x="515" y="172">Trust store</text><text class="s" x="515" y="190">${mode === 'untr' ? 'holds: Other Root CA only' : 'sslRootCAPath: Customer Root CA'}</text>
   ${stage >= 6 && (sOk || sBad) ? `<text x="640" y="185" style="fill:${sBad ? VZ.C.bad : 'var(--ok)'};font-size:22px;font-weight:800">${sBad ? '✗' : '✓'}</text>` : ''}`);
  g.push(`<text class="s" x="110" y="140">The checker starts at the leaf</text><text class="s" x="110" y="156">and climbs to a root it trusts.</text>`);
  return g.join('');
}
const cdraw = s => { const svgc = $('#chain', el); svgc.setAttribute('viewBox', '0 0 680 220'); svgc.innerHTML = chainSvg(s, cm);
  const done = s >= STOP[cm]; $('#chr', el).innerHTML = done ? (cm === 'ok' ? `<p class="ok"><b>Verified.</b> ${CM.ok[1]}</p>` : `<p class="bad"><b>Refused.</b> ${CM[cm][1]}</p><p>OpenSSL and Splunk logs say: <code>${CM[cm][2]}</code></p>`) : '<p>Checking…</p>'; };
const crun = () => { clearInterval(ctimer); if (calm) return cdraw(STOP[cm]); let s = 0; cdraw(0); ctimer = setInterval(() => { s++; cdraw(s); if (s >= STOP[cm]) clearInterval(ctimer); }, 750); };
$('#chm', el).innerHTML = Object.entries(CM).map(([k, v]) => `<button data-c="${k}" class="${k === cm ? 'sel' : ''}">${v[0]}</button>`).join('');
$('#chm', el).onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; cm = b.dataset.c; $$('#chm button', el).forEach(x => x.classList.toggle('sel', x === b)); crun(); };
$('#chgo', el).onclick = crun; cdraw(STOP.ok);
order($('#ord', el), ['Read the leaf certificate the server sent', 'Find the intermediate that signed it', 'Find the root that signed the intermediate', 'Check the root is in the local trust store', 'Check dates, names and key usage on every certificate']);
});

module('handshake', {
  group: 'Understand', docs: ['intro', 'versions'],
  plain: 'Before any data flows, client and server run a short conversation called the handshake. They agree on a TLS version and cipher, the server shows its certificate, the client checks it, and both derive a secret key used to encrypt everything after that.',
  words: '<b>Client</b>: the side that opens the connection (a forwarder sending to an indexer). <b>Server</b>: the side that listens. <b>Cipher suite</b>: the set of algorithms used. <b>Session key</b>: the temporary key that encrypts the data.',
  learned: ['The server always sends its certificate', 'The client checks it only if told to verify', 'The certificate proves identity; the session key does the encryption']
}, add => {
const el = add('handshake', 'The TLS handshake', `<h1>The handshake, step by step</h1><p class="lead">Example: a universal forwarder opens a TLS connection to an indexer on port 9997. Switch between normal TLS and mutual TLS, then step through and watch each message travel.</p>
<div class="row" id="hsm"><button data-m="tls" class="sel">TLS (server proves who it is)</button><button data-m="mtls">mTLS (both sides prove it)</button></div>
<div class="card"><svg id="hs" class="vz" role="img" aria-label="Handshake sequence diagram"></svg><div class="dots" id="hsd"></div><h3 id="hst"></h3><div id="hsx" aria-live="polite"></div><div class="foot"><button id="hsb">Back</button><button class="primary" id="hsn">Next step</button></div></div>
<div class="callout"><b>Verification is a choice.</b> The "checks" steps only reject a bad certificate if the checking side is told to. In Splunk that is <code>sslVerifyServerCert = true</code> on the client and <code>requireClientCert = true</code> on the server. Without them the connection is encrypted but you do not know who is on the other end.</div>`);
const T = [['1. Client hello', 'The forwarder says which TLS versions (for example 1.2 and 1.3) and cipher suites it supports.'],
 ['2. Server hello and certificate', 'The indexer picks a version and cipher, then sends its leaf certificate and the intermediates from its <code>serverCert</code> file.'],
 ['3. Client checks the server', 'If <code>sslVerifyServerCert = true</code>, the forwarder walks the chain to a root in its <code>sslRootCAPath</code>, checks the dates, and, with <code>sslVerifyServerName = true</code>, checks that the name it dialled is in the certificate.'],
 ['4. Key exchange', 'Both sides combine random values to derive a shared session key. Nobody watching can compute it.'],
 ['5. Encrypted data', 'Events now flow encrypted with the session key. Integrity checks catch any change.']];
const M = [T[0], ['2. Server hello, certificate and request', 'As before, plus the indexer asks: "show me your certificate too". It does this because <code>requireClientCert = true</code>.'], T[2],
 ['4. Client sends its certificate', 'The forwarder sends the certificate named in <code>clientCert</code> and proves it holds the private key by signing part of the handshake.'],
 ['5. Server checks the client', 'The indexer walks the forwarder\'s chain to a root in its own <code>sslRootCAPath</code>. It may also check the name against <code>sslCommonNameToCheck</code> or <code>sslAltNameToCheck</code>. The certificate must allow <b>clientAuth</b>.'],
 ['6. Key exchange', 'Shared session key, as in normal TLS.'], ['7. Encrypted data', 'Both sides now know who they are talking to.']];
/* diagram rows: type, side ('c' client / 's' server), label, detail, icon */
const DT = [['msg', 'c', 'ClientHello', 'TLS versions, cipher suites'], ['msg', 's', 'ServerHello + certificate', 'leaf + intermediates from serverCert', 'cert'],
 ['self', 'c', 'Checks the server certificate', 'chain to a trusted root, dates, name'], ['both', '', 'Key exchange', 'both derive the same session key'], ['data', '', 'Encrypted events', 'nobody on the network can read them']];
const DM = [DT[0], ['msg', 's', 'ServerHello + certificate + request', '"show me your certificate too"', 'cert'], DT[2], ['msg', 'c', 'Client certificate + signature', 'from clientCert; proves it holds the key', 'ccert'],
 ['self', 's', 'Checks the client certificate', 'chain to a trusted root, clientAuth EKU'], DT[3], DT[4]];
const CX = 120, SX = 520, ROW = 54;
function draw(D, i) {
  const H = 96 + D.length * ROW, y0 = 100;
  let g = `<defs><marker id="hsa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${VZ.C.idle}"/></marker></defs>`;
  g += box(CX - 85, 8, 170, 'Forwarder', 'TLS client') + box(SX - 85, 8, 170, 'Indexer :9997', 'TLS server');
  g += `<path d="M${CX} 64V${H - 6}M${SX} 64V${H - 6}" stroke="var(--line)" stroke-width="2" stroke-dasharray="5 5"/>`;
  D.forEach(([type, side, label, sub, icon], k) => { if (k > i) return; const y = y0 + k * ROW, cur = k === i, op = cur ? 1 : .5, mid = (CX + SX) / 2;
    const ic = icon === 'cert' ? VZ.certIcon(-13, -10, VZ.C.leaf) + VZ.certIcon(-6, -4, VZ.C.inter, .7) : icon === 'ccert' ? VZ.certIcon(-13, -10, VZ.C.new) : `<rect x="-12" y="-8" width="24" height="16" rx="3" fill="var(--card)" stroke="${VZ.C.idle}" stroke-width="1.5"/><path d="M-12 -8l12 9 12-9" fill="none" stroke="${VZ.C.idle}" stroke-width="1.5"/>`;
    g += `<g opacity="${op}">`;
    if (type === 'msg') { const x1 = side === 'c' ? CX : SX, x2 = side === 'c' ? SX : CX;
      g += `<path d="M${x1} ${y}H${x2 + (x2 > x1 ? -4 : 4)}" stroke="${VZ.C.idle}" stroke-width="2" marker-end="url(#hsa)"/><text x="${mid}" y="${y - 10}">${label}</text><text class="s" x="${mid}" y="${y + 20}">${sub}</text>`;
      g += cur && !calm ? `<g>${ic}<animateMotion dur="1.1s" fill="freeze" path="M${x1} ${y}H${x2}"/></g>` : `<g transform="translate(${x2 + (x2 > x1 ? -30 : 30)} ${y})">${ic}</g>`; }
    if (type === 'self') { const x = side === 'c' ? CX : SX, dir = side === 'c' ? 1 : -1;
      g += `<circle cx="${x}" cy="${y}" r="13" fill="var(--ok)" class="${cur ? 'pop' : ''}"/><path d="M${x - 6} ${y}l4 4 8-8" stroke="#fff" stroke-width="2.6" fill="none"/><text x="${x + dir * 22}" y="${y - 2}" style="text-anchor:${dir > 0 ? 'start' : 'end'}">${label}</text><text class="s" x="${x + dir * 22}" y="${y + 15}" style="text-anchor:${dir > 0 ? 'start' : 'end'}">${sub}</text>`; }
    if (type === 'both') g += `<path d="M${CX + 4} ${y}H${SX - 4}" stroke="${VZ.C.root}" stroke-width="2.5" marker-start="url(#hsa)" marker-end="url(#hsa)"/>${VZ.keyIcon(CX + 10, y - 26, VZ.C.root)}${VZ.keyIcon(SX - 38, y - 26, VZ.C.root)}<text x="${mid}" y="${y - 10}">${label}</text><text class="s" x="${mid}" y="${y + 20}">${sub}</text>`;
    if (type === 'data') { const d = `M${CX + 6} ${y}H${SX - 6}`;
      g += `<path d="${d}" stroke="var(--ok)" stroke-width="5" stroke-dasharray="2 9" stroke-linecap="round"/>${VZ.lockIcon(mid - 12, y - 46, 'var(--ok)')}<text class="s" x="${mid}" y="${y + 22}">${label}: ${sub}</text>`;
      g += calm ? '' : [0, 1, 2].map(n => `<g>${VZ.lockIcon(-8, -9, 'var(--ok)', false, .62)}<animateMotion dur="2.4s" begin="${-n * .8}s" repeatCount="indefinite" path="${d}"/></g>`).join(''); }
    g += '</g>'; });
  const s = $('#hs', el); s.setAttribute('viewBox', `0 0 640 ${H}`); s.innerHTML = g;
}
let mode = 'tls', i = 0;
const run = () => { const D = mode === 'tls' ? DT : DM, X = mode === 'tls' ? T : M; draw(D, i);
  $('#hsd', el).innerHTML = X.map((_, k) => `<button aria-label="Step ${k + 1}" class="${k === i ? 'sel' : k < i ? 'past' : ''}" data-k="${k}">${k + 1}</button>`).join('');
  $('#hst', el).textContent = X[i][0]; $('#hsx', el).innerHTML = X[i][1]; $('#hsb', el).disabled = !i; $('#hsn', el).textContent = i + 1 < X.length ? 'Next step' : 'Start again'; };
$('#hsd', el).onclick = e => { const b = e.target.closest('[data-k]'); if (b) { i = +b.dataset.k; run(); } };
$('#hsb', el).onclick = () => { if (i) { i--; run(); } };
$('#hsn', el).onclick = () => { const n = (mode === 'tls' ? T : M).length; i = i + 1 < n ? i + 1 : 0; run(); };
$('#hsm', el).onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; mode = b.dataset.m; i = 0; $$('#hsm button', el).forEach(x => x.classList.toggle('sel', x === b)); run(); };
run();
});

module('mtls', {
  group: 'Understand', docs: ['mtls', 'blog', 'eku'],
  plain: 'Normal TLS proves the server is genuine. Mutual TLS (mTLS) also makes the client prove itself with its own certificate. Only clients with a certificate signed by a CA you trust can connect, so a random machine cannot send data to your indexers or call your REST API.',
  words: '<b>mTLS</b>: mutually authenticated TLS. <b>EKU</b>: Extended Key Usage, the field that says a certificate may act as a TLS server (<code>serverAuth</code>), a TLS client (<code>clientAuth</code>) or both.',
  learned: ['mTLS needs a client certificate with the clientAuth EKU', 'Most Splunk servers act as both client and server', 'Splunk 10.0 supports mTLS on ten connection types']
}, add => {
const el = add('mtls', 'Mutual TLS and EKU', `<h1>When both sides show ID</h1><p class="lead">Why one certificate often needs two purposes.</p>
<h2>Every Splunk server is a client too</h2><p>An indexer listens on 9997 (server) but also opens connections to the manager node on 8089 (client). A search head member is a server for its peers and a client when it replicates to them. Splunk usually uses the same <code>serverCert</code> for both directions. So with mTLS, or in the KV store, that one certificate must be allowed to act as <b>server</b> and as <b>client</b>.</p>
<div class="card"><b>EKU decoder.</b> Pick what a certificate contains.<div class="row" id="eku"></div><div id="ekuv" aria-live="polite"></div></div>
<h2>Where Splunk 10.x supports mTLS</h2>${table(['Client → server', 'Protocol', 'Port'], [['HEC client → indexer or HF', 'HTTP', '8088'], ['Forwarder → indexer', 'S2S over TCP', '9997'], ['Web user with smart card (CAC/PIV) → search head', 'HTTPS', '443 / 8000'], ['Search head cluster member replication', 'TCP', 'your replication port'], ['Indexer peer replication', 'TCP', 'your replication port'], ['Manager node → peers', 'HTTPS', '8089'], ['KV store → search head cluster member', 'HTTPS', '8089'], ['Indexer → search head REST API', 'HTTPS', '8089'], ['Federated search → management port', 'HTTPS', '8089']])}
<p><small>Connections that start and end on the same machine (localhost) are not forced to use mTLS.</small></p>
<div class="callout"><b>The public CA problem.</b> From September 2025 several public CAs stopped putting both EKUs in server certificates, and from May 2026 several stopped issuing <code>clientAuth</code> public certificates at all. A certificate with only <code>serverAuth</code> is fine for Splunk Web but is rejected by the KV store and by mTLS. Use an internal CA for Splunk-to-Splunk traffic, or combine two certificates (one per EKU) as Splunk's known-issue note describes.</div>`);
const E = [['No EKU at all', 'ok', 'No restriction: any purpose is allowed. Splunk accepts it for server and client use. Many internal CAs issue certificates like this.'],
 ['serverAuth only', 'bad', 'Fine for Splunk Web and for a server that never acts as a client. Rejected by the KV store from 9.4 and by any mTLS link where this machine is the client.'],
 ['clientAuth only', 'bad', 'Can prove a client\'s identity but cannot be used by a listening server.'],
 ['serverAuth + clientAuth', 'ok', 'What Splunk recommends for splunkd, the KV store and mTLS.']];
$('#eku', el).innerHTML = E.map((x, i) => `<button data-i="${i}">${x[0]}</button>`).join('');
const pick = i => { $('#ekuv', el).innerHTML = `<p class="${E[i][1]}"><b>${E[i][1] === 'ok' ? 'Works' : 'Limited'}.</b></p><p>${E[i][2]}</p>`; $$('#eku button', el).forEach((b, k) => b.classList.toggle('sel', k === i)); };
$('#eku', el).onclick = e => { const b = e.target.closest('[data-i]'); if (b) pick(+b.dataset.i); }; pick(1);
});

module('defaults', {
  group: 'Understand', docs: ['intro', 'hostname', 'kv94'],
  plain: 'Every Splunk installation creates certificates for you so that the management port works out of the box. They are signed by a root CA that ships inside every Splunk installer, so anyone with a copy of Splunk has the same root. They encrypt, but they cannot prove identity.',
  words: '<b>server.pem</b>: the default splunkd certificate in <code>$SPLUNK_HOME/etc/auth/</code>. <b>cacert.pem</b>: the default root CA. <b>Host name validation</b>: checking that the name you connected to is in the certificate.',
  learned: ['Default certificates share one root across all installations', 'Host name validation does not work with them', 'Replace them before turning on verification or mTLS']
}, add => {
add('defaults', 'Splunk\'s default certificates', `<h1>The certificates you already have</h1><p class="lead">Know what they are before you replace them.</p>
${table(['File in $SPLUNK_HOME/etc/auth/', 'What it is', 'Used by'], [['<code>cacert.pem</code>', 'The default root CA, the same in every Splunk installer', 'Default trust store'], ['<code>server.pem</code>', 'Leaf certificate and private key created for this host at first start', 'splunkd 8089, KV store, HEC'], ['<code>splunkweb/cert.pem</code>, <code>privkey.pem</code>', 'Splunk Web certificate and key', 'Splunk Web, once HTTPS is enabled']])}
<h2>Why they are not enough for production</h2><div class="grid">
<div class="card"><b>Shared root</b><p>Splunk acts as the CA, and that root is identical in every installation. Anyone who installs Splunk can get a certificate your servers would trust.</p></div>
<div class="card"><b>No real names</b><p>The certificates do not carry your host names, so host name validation cannot work with them. Splunk's documentation says to replace them first.</p></div>
<div class="card"><b>No verification by default</b><p>Splunk does not check the other side's certificate unless you set <code>sslVerifyServerCert</code>. Encrypted, but not authenticated.</p></div></div>
<h2>What the 9.4 and 10.x documentation says about them</h2><p>The 9.4 KV store page says that if you use the default certificates <b>no action is needed</b> for the KV store upgrade. The 10.0 known-issue note on EKUs says self-generated certificates between components usually need nothing. Default certificates keep working; they simply do not give you authentication.</p>
<div class="callout"><b>Regenerating an expired default certificate.</b> If <code>server.pem</code> is missing when splunkd starts, Splunk creates a new one. Moving the expired file aside and restarting is the usual fix on a lab box. On production, move to your own certificates instead.</div>`);
});
