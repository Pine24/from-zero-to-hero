/* Customer project: a field guide for applying a customer's own certificates to every Splunk link. */
module('engage', {
  group: 'Customer project', docs: ['intro', 'mtls'],
  plain: 'A customer says: "we want our own certificates on all Splunk communications". That one sentence hides a dozen decisions and touches every server you run. This section turns it into a project: what to ask for, how to request certificates, how to roll them out in a safe order, and how to prove it is done.',
  words: '<b>Scope</b>: which links get encrypted, verified or mutually authenticated. <b>PKI team</b>: the people who run the customer\'s certificate authority. <b>Change window</b>: the agreed time you may restart servers.',
  learned: ['Encrypt, verify and mTLS are three separate levels', 'Each link you add brings work and risk', 'Trust first, identity second, enforcement last']
}, add => {
const el = add('engage', 'The engagement at a glance', `<h1>"Our certificates on everything": what that means</h1><p class="lead">Tick what the customer wants in scope. You get the work it implies and the risks to plan for.</p>
<div class="card"><div id="sc"></div></div><div id="so" aria-live="polite"></div>
<h2>Three levels, three conversations</h2>${table(['Level', 'What the customer gets', 'What you need'], [
 ['1. Encrypt', 'Nobody on the network can read Splunk traffic', 'A certificate on every listener; TLS on forwarding, replication and Splunk Web'],
 ['2. Verify', 'Each Splunk server checks it is talking to a genuine server of theirs', 'Certificates from their CA with correct SANs on every server, their CA in every trust store, sslVerifyServerCert and sslVerifyServerName'],
 ['3. Mutual TLS', 'Only machines holding a certificate from their CA can connect at all', 'Level 2, plus a clientAuth certificate on every client, including forwarders']])}
<div class="callout"><b>Say this early to the customer.</b> "Encrypted" alone is already true for the management port today, with Splunk's default certificates. What they almost always want is level 2: their certificates, checked by every server. Agree the level in writing before anyone requests certificates.</div>
<h2>The shape of the project</h2><div class="grid">${[['1. Discover', 'Inventory every Splunk server, its names and role. Agree scope and level.'], ['2. Request', 'Send CSRs (or a request table) to the PKI team. Receive and check certificates.'], ['3. Bridge trust', 'Every server trusts old and new CA.'], ['4. Swap identities', 'New certificate on each server, one at a time, tier by tier.'], ['5. Encrypt the rest', 'Forwarding, replication, Splunk Web, HEC.'], ['6. Enforce', 'Verification, then optional mTLS. Remove the old CA.'], ['7. Hand over', 'Sign-off tests, renewal owner, expiry monitoring.']].map(([t, d]) => `<div class="card"><b>${t}</b><p>${d}</p></div>`).join('')}</div>`);
const SC = [
 ['web', 'Splunk Web (browsers)', 'Web certificate with the public name on each search head (or the load balancer)', 'Low: users see browser warnings if the chain is incomplete'],
 ['mgmt', 'Management port 8089 (all splunkd traffic)', 'New serverCert on every server, the trust bridge, a restart per server', 'High: touches every server and every cluster'],
 ['s2s', 'Forwarding (UFs, HFs and every server\'s own _internal logs)', 'splunktcp-ssl input on indexers, outputs change on every forwarder and every Splunk server', 'High: data loss if forwarders lose their indexers'],
 ['repl', 'Indexer bucket replication', 'replication_port-ssl on all peers in one window', 'Medium: brief replication errors while peers switch'],
 ['shc', 'Search head cluster replication and KV store', 'Member certificates with both EKUs, one member at a time', 'High: KV store outage breaks ES, ITSI and lookups'],
 ['hec', 'HTTP Event Collector', 'Certificate on HEC receivers or the load balancer', 'Medium: external senders must trust the CA'],
 ['verify', 'Verification and host name validation', 'Correct SANs everywhere; sslVerifyServerCert and sslVerifyServerName on all clients', 'High: one wrong name stops that link'],
 ['mtls', 'Mutual TLS', 'clientAuth certificates on every client, including thousands of forwarders', 'High: certificate distribution and renewal for every forwarder']];
$('#sc', el).innerHTML = SC.map(([k, t]) => `<label style="display:block;margin:6px 0"><input type="checkbox" data-k="${k}" ${['mgmt', 's2s', 'web', 'verify'].includes(k) ? 'checked' : ''}> ${t}</label>`).join('');
const draw = () => { const on = SC.filter(([k]) => $(`[data-k="${k}"]`, el).checked);
  $('#so', el).innerHTML = on.length ? table(['In scope', 'Work', 'Risk'], on.map(([, t, w, r]) => [t, w, r])) + (on.some(x => x[0] === 'mtls') && !on.some(x => x[0] === 'verify') ? '<p class="warn">mTLS without verification is unusual: clients would prove who they are while not checking the server. Add verification.</p>' : '') : '<p>Nothing selected.</p>'; };
$('#sc', el).onchange = draw; draw();
});

module('ask', {
  group: 'Customer project', docs: ['prepare', 'eku', 'lantern'],
  plain: 'Most certificate projects stall waiting for the customer\'s PKI team, usually because the request was vague. Ask everything once, precisely, and you get certificates that work the first time.',
  words: '<b>Deliverables</b>: the files you need back. <b>Revocation</b>: a way to cancel a certificate before it expires (CRL or OCSP). <b>Out of band</b>: by a different channel, for example a password by phone instead of in the same email.',
  learned: ['Ask for PEM, both EKUs and full chains', 'Prefer CSRs generated on each host', 'Settle renewal ownership before go-live']
}, add => {
const el = add('ask', 'What to ask the customer', `<h1>The questions and the request</h1><p class="lead">Answer a few questions and copy a ready request for the customer's security and PKI teams.</p>
<div class="card" id="qf">
<p><b>Which CA will sign the Splunk certificates?</b><br><label><input type="radio" name="ca" value="int" checked> Their internal CA</label> <label><input type="radio" name="ca" value="pub"> A public CA</label> <label><input type="radio" name="ca" value="unk"> Not decided</label></p>
<p><b>Who creates the private keys?</b><br><label><input type="radio" name="key" value="csr" checked> We create a CSR on each host (recommended)</label> <label><input type="radio" name="key" value="pfx"> They generate keys and send PFX files</label></p>
<p><b>Mutual TLS required?</b><br><label><input type="radio" name="mtls" value="no" checked> No</label> <label><input type="radio" name="mtls" value="yes"> Yes</label> <label><input type="radio" name="mtls" value="unk"> Not decided</label></p>
<p><label><b>Splunk Web name users type</b> <input id="webname" placeholder="splunk.example.com"></label></p>
<p><label><input type="checkbox" id="lb"> HEC or Splunk Web sits behind a load balancer</label></p>
<p><label><b>Approximate number of forwarders</b> <input id="nuf" type="number" min="0" value="500" style="width:8em"></label></p>
</div>
<div class="card"><b>Request to send</b><div id="req"></div></div>
<h2>Why each question matters</h2>${table(['Question', 'Why it matters', 'Good answer'], [
 ['Internal or public CA?', 'Public CAs no longer issue clientAuth certificates, which the KV store and mTLS need', 'Internal CA for Splunk-to-Splunk; public only for Splunk Web and external HEC senders'],
 ['Who makes the keys?', 'A key generated on the host never travels. A PFX travels by email or file share with its password', 'CSR per host'],
 ['Which names go in the SAN?', 'Host name validation compares the name dialled with the SAN', 'FQDN, short name, IPs where Splunk is configured by IP, cluster and load balancer names'],
 ['EKU?', 'The KV store from 9.4 and every mTLS link need both', 'serverAuth + clientAuth'],
 ['Key type and size? Hash?', 'Old algorithms fail with OpenSSL 3 in Splunk 10.x', 'RSA 2048+ or ECDSA P-256; SHA-256'],
 ['Validity and renewal owner?', 'Expiry is the most common outage', 'A named owner, a lead time, and expiry monitoring in Splunk'],
 ['TLS version and cipher policy?', 'Compliance rules may forbid TLS 1.2 ciphers or require TLS 1.3 / FIPS', 'Their written standard, so you can map it to sslVersions and cipherSuite'],
 ['Revocation (CRL/OCSP) required?', 'Splunk\'s revocation checking is limited and must be planned', 'Usually "not for internal service certificates"; document it'],
 ['Old CA lifetime?', 'During the rollout every server trusts old and new CA', 'Old CA stays trusted until the project signs off'],
 ['Change windows and approvals?', 'Every server restarts at least once; clusters need maintenance mode', 'Agreed windows per tier']])}
<div class="callout"><b>Never accept private keys by email.</b> If they insist on PFX files, ask for a secure file share and the import password by a different channel (phone, password manager share).</div>`);
const val = n => ($(`input[name="${n}"]:checked`, el) || {}).value;
const draw = () => { const ca = val('ca'), key = val('key'), mtls = val('mtls'), web = $('#webname', el).value.trim() || '<Splunk Web name>', lb = $('#lb', el).checked, nuf = +$('#nuf', el).value || 0;
  const L = [];
  L.push('Subject: Certificates for the Splunk platform: what we need from you', '', 'Hello,', '', 'To put your certificates on all Splunk communications we need the following.', '', 'FILES WE NEED', '1. The CA chain in PEM format (Base64 text): the root CA and every intermediate CA certificate that signs our certificates.');
  if (key === 'csr') L.push('2. Signed certificates for the CSRs we will send you, one per server, returned in PEM format together with their chain.');
  else L.push('2. One PKCS#12 (.pfx) file per server containing the private key, the certificate and the full chain. Please share them through a secure file share and send the import passwords by a different channel.');
  L.push('3. A certificate for Splunk Web with the name ' + web + (lb ? ' (installed on the load balancer and/or the search heads)' : '') + '.');
  if (ca === 'pub') L.push('   Note: public CAs no longer issue certificates with Client Authentication. Splunk-to-Splunk traffic (KV store, mutual TLS) needs it, so we ask for an internal CA for server certificates and a public certificate only for Splunk Web' + (lb ? ' and the HEC load balancer' : '') + '.');
  L.push('', 'REQUIREMENTS FOR THE SERVER CERTIFICATES', '- Extended Key Usage: BOTH Server Authentication and Client Authentication', '- Subject Alternative Name: the names listed per server in our request table (FQDN, short name, IP where needed)', '- Key: RSA 2048 bits or more (or ECDSA P-256), signature SHA-256 or stronger', '- Validity: per your policy; please tell us the expiry dates and who renews');
  if (mtls !== 'no') L.push('', 'MUTUAL TLS', `- ${mtls === 'yes' ? 'As agreed,' : 'If you decide on mutual TLS,'} every client also needs a certificate with Client Authentication. That includes about ${nuf} forwarders. Please tell us whether you prefer one certificate per forwarder or a shared forwarder certificate, and how forwarder certificates will be renewed.`);
  L.push('', 'QUESTIONS', '- Which TLS versions and cipher suites does your security standard allow? Is FIPS mode required?', '- Is revocation checking (CRL/OCSP) required for internal service certificates?', '- Who owns renewal, and how many days before expiry will new certificates be issued?', '- May the current CA remain trusted until the project is signed off?', '- Which change windows can we use for restarts (management servers, indexers, search heads, forwarders)?');
  if (lb) L.push('- Does the load balancer terminate TLS? If it re-encrypts to Splunk, which CA must our certificates chain to so the load balancer trusts them?');
  L.push('', 'WHAT WE WILL PROVIDE', key === 'csr' ? '- One CSR per server and a table listing each server, its names and purpose.' : '- A table listing each server, its names and purpose.', '- A rollout plan with the order of changes and a rollback for each step.', '', 'Thank you.');
  $('#req', el).innerHTML = code(L.join('\n')); };
el.addEventListener('input', e => { if (e.target.closest('#qf')) draw(); }); el.addEventListener('change', e => { if (e.target.closest('#qf')) draw(); }); draw();
});

module('kit', {
  group: 'Customer project', docs: ['prepare', 'hostname', 'outputs'],
  plain: 'Turn your server inventory into a certificate request kit: one OpenSSL config and one command per host, and a table the PKI team can work from. Every host gets the right names and both EKUs, so nothing comes back wrong.',
  words: '<b>Inventory</b>: every Splunk server with its role, names and addresses. <b>CN</b>: the main name. <b>SAN</b>: all names the certificate is valid for.',
  learned: ['One config per host keeps names right', 'Generate keys on the host', 'Forwarders need a certificate only for mTLS']
}, add => {
const el = add('kit', 'Certificate request kit', `<h1>From inventory to requests</h1><p class="lead">One host per line: <code>fqdn, role, extra names or IPs</code>. Roles: idx, sh, mn, ds, dep, lm, mc, hf.</p>
<div class="card"><textarea id="hl" rows="7" style="width:100%;font-family:var(--mono,monospace)">idx1.example.com, idx, 10.0.1.11
idx2.example.com, idx, 10.0.1.12
sh1.example.com, sh, 10.0.2.21
sh2.example.com, sh, 10.0.2.22
cm1.example.com, mn, cluster-manager.example.com
ds1.example.com, ds
hf1.example.com, hf, hec.example.com</textarea>
<div class="row"><label>Key size <select id="ks"><option>2048</option><option>3072</option></select></label><label><input type="checkbox" id="short" checked> Add the short name to the SAN</label><button id="mk" class="primary">Build the kit</button></div></div>
<div id="kout" aria-live="polite"></div>
<h2>What about forwarders?</h2>${table(['Goal', 'Forwarder needs', 'Certificate per forwarder?'], [
 ['Encrypted forwarding, indexer verified', 'The CA chain (trust store), useSSL and the verify settings in outputs.conf', 'No certificate needed'],
 ['Mutual TLS', 'A clientAuth certificate and key', 'Either one per forwarder (strongest, needs automation) or one shared forwarder certificate (simpler; revoke means re-issuing to all)']])}
<p><small>Keep keys on the host where they are created: run the command on each server, send only the .csr files. Copy the configs with the button on each block.</small></p>`);
const ROLE = { idx: 'Indexer: 8089, forwarding input, replication', sh: 'Search head: 8089, KV store, SHC replication (Splunk Web uses a separate certificate)', mn: 'Manager node: 8089', ds: 'Deployment server: 8089', dep: 'Deployer: 8089', lm: 'License manager: 8089', mc: 'Monitoring Console: 8089', hf: 'Heavy forwarder: 8089, HEC, forwarding' };
const build = () => { const ks = $('#ks', el).value, short = $('#short', el).checked, rows = [], blocks = [], bad = [];
  $('#hl', el).value.split('\n').map(l => l.trim()).filter(Boolean).forEach((l, n) => {
    const [fqdn, role, ...extra] = l.split(/\s*,\s*/); const names = (extra.join(' ') || '').split(/[\s,]+/).filter(Boolean);
    if (!fqdn || !/\./.test(fqdn)) { bad.push(`Line ${n + 1}: use a fully qualified name first.`); return; }
    const h = fqdn.toLowerCase(), r = (role || '').toLowerCase(), base = h.split('.')[0];
    const dns = [h].concat(short ? [base] : []).concat(names.filter(x => !/^\d+\.\d+\.\d+\.\d+$/.test(x))), ips = names.filter(x => /^\d+\.\d+\.\d+\.\d+$/.test(x));
    const san = [...new Set(dns)].map(x => 'DNS:' + x).concat(ips.map(x => 'IP:' + x)).join(', ');
    rows.push([h, ROLE[r] || '<span class="warn">unknown role</span>', san.replace(/, /g, '<br>'), 'serverAuth, clientAuth']);
    blocks.push(`<details><summary><b>${esc(h)}</b>: config and command</summary>${code(`# ${base}.cnf
[req]
prompt = no
distinguished_name = dn
req_extensions = v3_req

[dn]
CN = ${h}

[v3_req]
basicConstraints = CA:FALSE
keyUsage = critical, digitalSignature, keyEncipherment
extendedKeyUsage = serverAuth, clientAuth
subjectAltName = ${san}`)}${code(`# run on ${h}
cd $SPLUNK_HOME/etc/auth/mycerts
$SPLUNK_HOME/bin/splunk cmd openssl req -new -newkey rsa:${ks} -keyout ${base}-key.pem -out ${base}.csr -config ${base}.cnf
$SPLUNK_HOME/bin/splunk cmd openssl req -in ${base}.csr -noout -text   # check names and EKU`)}</details>`); });
  $('#kout', el).innerHTML = (bad.length ? `<p class="bad">${bad.join('<br>')}</p>` : '') + (rows.length ? `<h2>Table for the PKI team</h2>${table(['Certificate CN', 'Used for', 'SAN', 'EKU'], rows)}<h2>Per-host configs</h2>${blocks.join('')}` : ''); };
$('#mk', el).onclick = build; build();
});

module('distribute', {
  group: 'Customer project', docs: ['server', 'inputs', 'outputs'],
  plain: 'Certificates are per host, settings are often shared. Put each host\'s certificate at the same path on every server and the configuration that points at it can be identical everywhere, delivered by the tool you already use for that tier.',
  words: '<b>Deployment app</b>: an app the deployment server pushes. <b>Cluster bundle</b>: apps the manager node pushes to indexer peers. <b>splunk.secret</b>: the per-host key Splunk uses to encrypt passwords in .conf files.',
  learned: ['Same file names on every host', 'Per-host settings in system/local, shared settings in apps', 'Never distribute the CA private key']
}, add => {
add('distribute', 'Distributing certificates and settings', `<h1>Getting files and settings onto every server</h1><p class="lead">The trick that keeps this manageable: identical paths, different contents.</p>
<h2>1. One layout on every server</h2>${code(`$SPLUNK_HOME/etc/auth/mycerts/
  server.pem      # this host's leaf + key + chain (different on every host)
  ca-chain.pem    # the trust store (identical everywhere; during rollout: new + old CA)
  web-cert.pem    # search heads only: Splunk Web certificate and chain
  web-key.pem`)}
<p>Because the names are the same, <code>serverCert = $SPLUNK_HOME/etc/auth/mycerts/server.pem</code> is correct on every host, and shared apps can carry it.</p>
<h2>2. Which tool delivers what</h2>${table(['Tier', 'Certificate files', 'Shared settings (trust store, verify, outputs)', 'Per-host settings'], [
 ['Universal forwarders', 'ca-chain.pem in a deployment app; a client certificate only for mTLS', 'Deployment server app: outputs.conf, server.conf [sslConfig] sslRootCAPath', '-'],
 ['Heavy forwarders', 'Automation or by hand', 'Deployment server app', 'system/local: serverCert, sslPassword'],
 ['Indexer peers', 'Automation or by hand', 'Cluster bundle: inputs.conf [splunktcp-ssl] and [SSL]', 'system/local: [sslConfig], [replication_port-ssl]'],
 ['Search head cluster', 'Automation or by hand', 'Deployer: outputs.conf for internal logs', 'system/local on each member: [sslConfig], web.conf'],
 ['Manager node, deployment server, deployer, license manager, MC', 'By hand, one at a time', 'system/local', 'system/local']])}
<h2>3. Passwords in .conf files</h2><p>When splunkd restarts it encrypts a plain-text <code>sslPassword</code> using that host's own <code>splunk.secret</code>. That works well in <code>system/local</code>. In an app that a deployment server, deployer or manager node pushes again later, the plain text comes back with every push, and the encrypted value from one host cannot be copied to another.</p>
${table(['Option', 'Trade-off'], [['Per-host sslPassword in system/local (set by automation)', 'Recommended. Encrypted at rest after the first restart'], ['Same key password on every host, in a pushed app', 'Simple, but the password sits in plain text in the app'], ['Unencrypted key file, readable only by the Splunk user', 'No password to manage; the file permissions are the protection. Check the customer\'s policy']])}
<div class="callout"><b>Why not push [sslConfig] through the cluster bundle or deployer?</b> It can work, but a mistake then breaks every peer or member at the same moment, in the middle of a rolling restart. Changing <code>[sslConfig]</code> host by host in <code>system/local</code> limits a mistake to one server. Keep shared, low-risk settings in the bundle.</div>
<div class="callout"><b>Never put the CA private key on a Splunk server</b>, and keep private keys out of deployment apps unless they are shared forwarder certificates in a tightly scoped server class.</div>`);
});

module('mixed', {
  group: 'Customer project', docs: ['hostname', 'mtls', 'kv94'],
  plain: 'During a rollout some servers have the new certificate and some the old one. Whether they can still talk depends on two things only: does the side that checks trust the CA of the other side\'s certificate, and is it checking at all. Play with the states below and watch which links fail.',
  words: '<b>Identity</b>: the certificate a server presents. <b>Trust</b>: the CAs a server accepts (its sslRootCAPath). <b>Mixed state</b>: part of the deployment changed, part not.',
  learned: ['Members do not need the same certificate, they need to trust each other\'s CA', 'Bridge trust before changing any identity', 'Turn verification on only when every server has its new certificate']
}, add => {
const el = add('mixed', 'Mixed states: what breaks mid-rollout', `<h1>The mixed-state simulator</h1><p class="lead">Each server presents a certificate (old CA or new CA) and holds a trust store (old, both, or new). Pick a scenario, then change things and watch the traffic: packets that get through, and packets that bounce back.</p>
<div class="row" id="pre"></div><div id="pn" class="callout"></div>
<div class="card"><div class="vz-bar"><b id="sum"></b><button id="pz"></button></div><svg id="map" role="img" aria-label="Deployment map showing which links work"></svg><div id="leg"></div><small>Click a server on the map to swap its certificate between the old and the new CA.</small></div>
<div class="card"><div class="row"><label><input type="checkbox" id="vf"> Verification on (sslVerifyServerCert on all clients)</label><label><input type="checkbox" id="mt"> mTLS on (requireClientCert on all servers)</label></div>
<div id="srv"></div></div>
<details class="card"><summary><b>Every link in detail</b></summary><div id="lnk" aria-live="polite"></div></details>
<h2>The rule behind it</h2><p>A link from client C to server S works when:</p><ul><li>C is not verifying, <b>or</b> C's trust store contains the CA that issued S's certificate; <b>and</b></li><li>S does not require client certificates, <b>or</b> S's trust store contains the CA that issued C's certificate.</li></ul><p>The <b>KV store</b> between search head cluster members is the exception: the members always check each other, so it fails as soon as a member presents a certificate the others do not trust, even with verification off.</p>`);
const NODES = VZ.NODES;
let st = {}; const base = (c, t) => NODES.forEach(([k]) => st[k] = { cert: c, trust: t });
const PRE = [
 ['Before the project', () => { base('old', 'old'); return [false, false]; }, 'Everything on the old CA. All links work, but nobody checks anything: grey dashed lines.'],
 ['Swap one indexer first (verification on)', () => { base('old', 'old'); st.idx1 = { cert: 'new', trust: 'new' }; return [true, false]; }, 'The classic mistake: the indexer gets the customer\'s certificate and only the customer\'s CA. Nobody trusts it, and it trusts nobody.'],
 ['Swap one indexer, verification off', () => { base('old', 'old'); st.idx1 = { cert: 'new', trust: 'new' }; return [false, false]; }, 'Looks fine: nothing checks. This is why a half-done change can pass testing and fail the day verification is switched on.'],
 ['Swap one SHC member', () => { base('old', 'old'); st.sh1 = { cert: 'new', trust: 'new' }; return [false, false]; }, 'Even with verification off, the KV store between the members breaks: they always check each other.'],
 ['Trust bridge, then swap one indexer', () => { base('old', 'both'); st.idx1.cert = 'new'; return [true, false]; }, 'The safe way: every outline is two-coloured (trusts both CAs), so changing identities one by one breaks nothing.'],
 ['All swapped, mTLS on, old CA removed', () => { base('new', 'new'); return [true, true]; }, 'The end state. Every server presents a customer certificate and accepts only the customer CA. Every link green.'],
 ['Old CA removed too early', () => { base('new', 'new'); st.uf = { cert: 'old', trust: 'old' }; st.ds.trust = 'new'; return [true, true]; }, 'Forwarders were forgotten: still on old certificates and an old trust store. They lose the deployment server and the indexers.']];
const draw = () => { const vf = $('#vf', el).checked, mt = $('#mt', el).checked;
  $('#srv', el).innerHTML = table(['Server', 'Certificate issued by', 'Trust store holds'], NODES.map(([k, t]) => [`<b>${t}</b>`,
    `<select data-n="${k}" data-f="cert" aria-label="${t} certificate">${['old', 'new'].map(v => `<option value="${v}"${st[k].cert === v ? ' selected' : ''}>${v} CA</option>`).join('')}</select>`,
    `<select data-n="${k}" data-f="trust" aria-label="${t} trust store">${['old', 'both', 'new'].map(v => `<option value="${v}"${st[k].trust === v ? ' selected' : ''}>${v === 'both' ? 'old + new CA' : v + ' CA'}</option>`).join('')}</select>`]));
  const res = VZ.mesh($('#map', el), { nodes: st, verify: vf, mtls: mt }), fail = res.filter(r => !r.ok).length;
  $('#sum', el).innerHTML = fail ? `<span class="bad">${fail} of ${res.length} links fail</span>` : `<span class="ok">All ${res.length} links work</span>`;
  $('#lnk', el).innerHTML = table(['', 'Link', 'Traffic', 'Why'], res.map(r => [r.ok ? '<span class="ok">✓</span>' : '<span class="bad">✗</span>', `${VZ.NAME[r.c]} → ${VZ.NAME[r.s]}`, r.what, r.why || (r.checked ? 'Trusted' : 'Not checked')])); };
$('#leg', el).innerHTML = VZ.meshLegend(); VZ.pauser($('#pz', el), $('#map', el));
$('#pre', el).innerHTML = PRE.map((p, i) => `<button data-p="${i}">${p[0]}</button>`).join('');
const preset = i => { const [v, m] = PRE[i][1](); $('#vf', el).checked = v; $('#mt', el).checked = m; $('#pn', el).innerHTML = PRE[i][2]; $$('#pre button', el).forEach((b, k) => b.classList.toggle('sel', k === i)); draw(); };
$('#pre', el).onclick = e => { const b = e.target.closest('[data-p]'); if (b) preset(+b.dataset.p); };
$('#map', el).addEventListener('click', e => { const g = e.target.closest('[data-n]'); if (!g) return; const n = st[g.dataset.n]; n.cert = n.cert === 'old' ? 'new' : 'old'; draw(); });
el.addEventListener('change', e => { const s = e.target.closest('select[data-n]'); if (s) st[s.dataset.n][s.dataset.f] = s.value; if (s || e.target.id === 'vf' || e.target.id === 'mt') draw(); });
preset(1);
});

module('runbook', {
  group: 'Customer project', docs: ['fwd', 'hostname', 'kv94', 'mtls'],
  plain: 'The full order for putting a customer\'s certificates on a distributed deployment. Each phase lists what must be true first, the steps, how to check, how to roll back, and why it sits where it does. Tick phases as you go: your progress is saved in this browser.',
  words: '<b>Phase</b>: a group of changes done and checked together. <b>Rollback</b>: how to return to the last working state. <b>Rolling restart</b>: restarting cluster members one at a time.',
  learned: ['Trust bridge, identities, encryption, enforcement, cleanup', 'One server at a time, check after each', 'Every phase has a rollback that is simply the previous files']
}, add => {
const el = add('runbook', 'The rollout runbook', `<h1>The rollout runbook</h1><p class="lead">Thirteen phases. First watch them play out on the map, then open each phase for its steps and tick it when its check passes.</p>
<div class="card"><h3>Watch the rollout</h3><div class="row" id="tlm"><button data-m="safe" class="sel">Safe order (with the trust bridge)</button><button data-m="bad">Without the trust bridge (verification already on)</button></div>
<div class="vz-bar"><button id="tlp" class="primary">▶ Play</button><input type="range" id="tlr" min="0" max="12" value="0" aria-label="Rollout phase"><b id="tlsum"></b><button id="tlz"></button></div>
<div id="tlc" class="callout" aria-live="polite"></div><svg id="tlmap" role="img" aria-label="Deployment map at the selected phase"></svg><div id="tlleg"></div></div>
<div class="card"><div class="bar"><i id="rbbar"></i></div><b id="rbtxt"></b></div><div id="rb"></div>
<div class="callout"><b>Golden rule.</b> Before every restart, copy the files you are about to change (<code>cp server.conf server.conf.pre-tls</code>). Every rollback in this runbook is "put the previous files back and restart that server".</div>`);
const P = [
 ['0. Prepare and baseline', 'Certificates received and checked; change windows approved.', ['Inventory every Splunk server, its role and names (use the request kit).', 'Check every certificate: <code>openssl verify -x509_strict</code>, <code>-purpose</code> (client and server Yes), expiry, key matches certificate.', 'Back up <code>$SPLUNK_HOME/etc</code> on every server and, on search heads, the KV store (<code>splunk backup kvstore</code>).', 'Record a baseline: <code>splunk show cluster-status</code>, <code>splunk show shcluster-status</code>, <code>splunk show kvstore-status</code>, and the count of forwarders reporting (search below).'], 'You have a written baseline to compare against after each phase.', 'Nothing to roll back yet.', 'You cannot tell whether a phase broke something without a baseline.'],
 ['1. Build and deploy the trust bridge', 'Phase 0 done.', ['Make <code>ca-chain.pem</code> = customer root + intermediates + the CA in use today (Splunk default <code>cacert.pem</code>, or the old customer CA).', 'Copy it to <code>$SPLUNK_HOME/etc/auth/mycerts/</code> on every server; forwarders through a deployment app.', 'Set <code>sslRootCAPath</code> in <code>server.conf [sslConfig]</code> to it. Restart server by server (clusters: rolling restart).'], '<code>splunk btool server list sslConfig --debug</code> shows the new path everywhere; all baseline checks unchanged.', 'Point sslRootCAPath back to the previous value and restart.', 'From now on every server accepts both old and new certificates, so the mixed states of the next phases cannot break a link.'],
 ['2. License manager, Monitoring Console, deployment server, deployer', 'Trust bridge everywhere, forwarders included.', ['One server at a time: put its <code>server.pem</code> in place, set <code>serverCert</code> and <code>sslPassword</code> in <code>system/local/server.conf</code>, restart.', 'Deployment server: forwarders poll it, so their trust bridge must already be in place.'], '<code>openssl s_client -connect &lt;host&gt;:8089</code> shows the customer certificate; deployment clients still phone home; no new TLS errors in _internal.', 'Restore the previous server.conf and server.pem, restart that server.', 'Low-risk servers first: you learn the procedure where a mistake hurts least.'],
 ['3. Manager node', 'Phase 2 done.', ['No maintenance mode is needed: peers keep indexing while the manager restarts. Still pick a quiet window.','Install the certificate, update [sslConfig], restart.'], 'Peers and search heads reconnect: <code>splunk show cluster-status</code> matches the baseline.', 'Restore files, restart the manager.', 'Peers and search heads already trust both CAs, so they accept the manager\'s new certificate.'],
 ['4. Indexer peers', 'Manager on its new certificate.', ['<code>splunk enable maintenance-mode</code> on the manager.', 'Install each peer\'s <code>server.pem</code> and [sslConfig] in system/local.', 'Rolling restart from the manager (<code>splunk rolling-restart cluster-peers</code>), or restart peers one by one.', '<code>splunk disable maintenance-mode</code>.'], 'Cluster complete, all peers up, searches return data from every peer.', 'Restore files on the affected peer, restart it.', 'Peers are servers for search heads and forwarders, all of which already trust the new CA.'],
 ['5. Search head cluster members', 'Peers done.', ['One member at a time, captain last (move captaincy with <code>splunk transfer shcluster-captain</code>).', 'Install the certificate (both EKUs!) and [sslConfig] in system/local, restart the member.', 'Before the next member: <code>splunk show kvstore-status</code> and <code>splunk show shcluster-status</code> must be healthy.'], 'KV store ready on every member; ES/ITSI and KV store lookups work.', 'Restore files on that member, restart it, re-check KV store.', 'The KV store checks members against each other even without verification; one member at a time keeps a healthy majority.'],
 ['6. Heavy forwarders and HEC', 'Search heads done.', ['Install the certificate and [sslConfig] per HF; update <code>inputs.conf [http]</code> serverCert for HEC.', 'Tell HEC senders (or the load balancer team) about the new CA before this phase.'], 'HEC test event accepted: <code>curl https://&lt;hf&gt;:8088/services/collector/health --cacert ca-chain.pem</code>.', 'Restore files, restart.', 'External senders are outside your control: announce the change first.'],
 ['7. Encrypt forwarding', 'All servers have their new certificates.', ['Indexers (cluster bundle): add <code>[splunktcp-ssl:9998]</code> and <code>[SSL] serverCert</code>, keep 9997.', 'Forwarders (deployment app), and every Splunk server\'s own outputs.conf for _internal: point to port 9998 with <code>useSSL = true</code> (and <code>clientCert</code> if mTLS is planned).', 'Move in batches; watch the forwarder count.'], 'Every expected host appears on port 9998 (search below); nothing still on 9997.', 'Point the batch back to 9997; the old input is still there.', 'A second port lets forwarders move in batches without losing their indexers.'],
 ['8. Encrypt replication', 'Phase 7 done; a change window for the whole cluster.', ['Maintenance mode on.', 'On every peer: replace <code>[replication_port://9887]</code> with <code>[replication_port-ssl://9887]</code> and serverCert.', 'Rolling restart; expect replication errors until all peers have switched. SHC replication port: the same, member by member.', 'Maintenance mode off, wait for the cluster to be complete.'], 'Search factor and replication factor met; no replication errors after the restart.', 'Put the plain stanza back on all peers and restart.', 'TLS and plain text cannot talk to each other, so the switch is all-or-nothing.'],
 ['9. Turn on verification', 'All certificates in place; SANs checked against the names each client dials.', ['<code>sslVerifyServerCert = true</code> in [sslConfig] tier by tier (management servers, peers, search heads, forwarders).', 'Then <code>sslVerifyServerName = true</code> and <code>cliVerifyServerName = true</code>.', 'Forwarders: the same two settings in outputs.conf.'], 'No new "certificate verify failed" or name mismatch errors in _internal; baseline checks unchanged.', 'Set the settings back to false on the tier that broke and restart.', 'Only now can a server refuse another, and every server already presents a trusted certificate.'],
 ['10. mTLS (optional)', 'Every client has a certificate with clientAuth.', ['Receivers: <code>requireClientCert = true</code> in inputs.conf [SSL], then [sslConfig], replication stanzas, HEC.', 'One tier at a time.'], 'Clients connect; a client without a certificate is refused (test with s_client without -cert).', 'Set requireClientCert back to false.', 'Enforcing client identity is the last step because it is the one that locks out anything forgotten.'],
 ['11. Splunk Web', 'Web certificates received (can be done any time after phase 0).', ['Per search head: <code>enableSplunkWebSSL</code>, <code>serverCert</code>, <code>privKeyPath</code> in web.conf.', 'Update load balancer health checks and bookmarks to https.'], 'Browser shows the padlock with the full chain; no warnings.', 'Turn enableSplunkWebSSL off, restart.', 'Independent of splunkd: users only need to trust the CA, usually already in their browsers.'],
 ['12. Clean up and hand over', 'Everything above signed off.', ['Remove the old CA from ca-chain.pem on every server; restart in the same order as before.', 'Remove the plain 9997 input.', 'Set up expiry monitoring and name the renewal owner.', 'Give the customer the sign-off table.'], 'Baseline checks unchanged with the old CA gone.', 'Put the old CA back into ca-chain.pem.', 'Removing old trust is safe only when nothing presents an old certificate any more, so it comes last.']];
/* "Watch the rollout": the state of a small deployment after each phase, drawn with the shared map. */
const phaseState = (ph, safe) => { const n = {}; VZ.NODES.forEach(([k]) => n[k] = { cert: 'old', trust: safe && ph >= 1 ? 'both' : 'old' });
  const swap = (ks, at) => { if (ph >= at) ks.forEach(k => { n[k].cert = 'new'; if (!safe) n[k].trust = 'new'; }); };
  swap(['ds'], 2); swap(['mn'], 3); swap(['idx1', 'idx2'], 4); swap(['sh1', 'sh2'], 5); swap(['uf'], 7);
  if (ph >= 12) VZ.NODES.forEach(([k]) => n[k].trust = 'new');
  return { nodes: n, verify: safe ? ph >= 9 : true, mtls: ph >= 10 }; };
let tlMode = 'safe', tlTimer = null;
const tlDraw = () => { const ph = +$('#tlr', el).value, safe = tlMode === 'safe', res = VZ.mesh($('#tlmap', el), phaseState(ph, safe)), fail = res.filter(r => !r.ok).length;
  $('#tlsum', el).innerHTML = fail ? `<span class="bad">${fail} links fail</span>` : '<span class="ok">All links work</span>';
  $('#tlc', el).innerHTML = `<b>${P[ph][0]}</b><br>${safe ? P[ph][5] : fail ? 'Each server that changes trusts only the new CA, and everyone else still trusts only the old one. With verification on, every link that crosses the boundary is refused until the last server has moved.' : 'Everything has moved, so it works again: but every phase before this one was an outage.'}`; };
const tlStop = () => { clearInterval(tlTimer); tlTimer = null; $('#tlp', el).textContent = '▶ Play'; };
$('#tlp', el).onclick = () => { if (tlTimer) return tlStop(); if (+$('#tlr', el).value >= 12) $('#tlr', el).value = 0; tlDraw(); $('#tlp', el).textContent = '❚❚ Stop';
  tlTimer = setInterval(() => { const r = $('#tlr', el); if (+r.value >= 12) return tlStop(); r.value = +r.value + 1; tlDraw(); }, 2600); };
$('#tlr', el).oninput = () => { tlStop(); tlDraw(); };
$('#tlm', el).onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; tlMode = b.dataset.m; $$('#tlm button', el).forEach(x => x.classList.toggle('sel', x === b)); tlDraw(); };
$('#tlleg', el).innerHTML = VZ.meshLegend(); VZ.pauser($('#tlz', el), $('#tlmap', el));
addEventListener('hashchange', tlStop); tlDraw();
const saved = () => S.rb || (S.rb = {});
const draw = () => { const done = P.filter((_, i) => saved()[i]).length; $('#rbbar', el).style.width = done / P.length * 100 + '%'; $('#rbtxt', el).textContent = `${done} of ${P.length} phases done`; };
$('#rb', el).innerHTML = P.map(([t, pre, steps, chk, rb, why], i) => `<details class="card"><summary><label onclick="event.stopPropagation()"><input type="checkbox" data-i="${i}"${saved()[i] ? ' checked' : ''} aria-label="Phase done"></label> <b>${t}</b></summary>
<p><b>Before you start:</b> ${pre}</p><ol>${steps.map(s => `<li>${s}</li>`).join('')}</ol><p><b class="ok">Check:</b> ${chk}</p><p><b class="bad">Rollback:</b> ${rb}</p><p><b>Why here:</b> ${why}</p></details>`).join('') +
 `<h2>Searches used in the runbook</h2>${code(`# Forwarders reporting, and on which port (compare with the baseline)
index=_internal source=*metrics.log group=tcpin_connections
| stats latest(_time) AS last_seen BY hostname destPort
| eval last_seen=strftime(last_seen, "%F %T")

# TLS errors since the last change
index=_internal sourcetype=splunkd (log_level=ERROR OR log_level=WARN)
  ("certificate" OR "SSL" OR "TLS" OR "handshake")
| stats count BY host component | sort -count`)}`;
$('#rb', el).onchange = e => { const c = e.target.closest('[data-i]'); if (!c) return; saved()[c.dataset.i] = c.checked; store.set(S); draw(); };
onReset(() => { S.rb = {}; $$('#rb input', el).forEach(x => x.checked = false); draw(); }); draw();
});

module('signoff', {
  group: 'Customer project', docs: ['prepare', 'hostname'],
  plain: 'The project ends when you can show, link by link, that each connection is encrypted, verified and (if agreed) mutually authenticated, and when someone owns the next renewal. This page gives you the tests and builds the sign-off table for the customer.',
  words: '<b>Sign-off</b>: the customer\'s written acceptance. <b>Negative test</b>: proving that something that should be refused is refused.',
  learned: ['Test every link both ways: accepted and refused', 'Write down what was not in scope', 'Hand over renewal with monitoring, not a calendar note']
}, add => {
const el = add('signoff', 'Validation, handover and rollback', `<h1>Prove it and hand it over</h1>
<h2>Tests per link</h2>${table(['Link', 'Positive test (must work)', 'Negative test (must be refused)'], [
 ['8089 any server', '<code>openssl s_client -connect host:8089 -CAfile ca-chain.pem -verify_return_error</code> returns "Verify return code: 0"', 'With verification on: a test server on the default certificate is refused (watch _internal)'],
 ['9998 forwarding', 'Host appears in the tcpin_connections search on 9998', 'With mTLS: <code>s_client</code> without <code>-cert</code> is refused'],
 ['Replication', 'Cluster complete after a rolling restart', '<code>s_client</code> to the replication port shows the customer certificate'],
 ['KV store', '<code>splunk show kvstore-status</code> ready on every member', '-'],
 ['Splunk Web', 'Browser padlock, full chain, no warning', 'http:// no longer answers'],
 ['HEC', 'Test event accepted with <code>--cacert</code>', 'Plain http refused']])}
<h2>Sign-off table</h2><div class="card"><div id="sl"></div><input id="cust" placeholder="Customer / project name" aria-label="Customer or project name"></div><div id="sout"></div>
<h2>Handover checklist</h2><ul><li>List of every certificate, host, expiry date and file path.</li><li>Expiry monitoring live (see <a href="#rotate">Rotate and monitor expiry</a>) and its alert routed to the renewal owner.</li><li>Renewal procedure: CSRs regenerated with the same configs (keep the kit), same phases 2–6.</li><li>Rollback copies (<code>*.pre-tls</code>) kept until sign-off, then removed.</li><li>What was out of scope, in writing (for example "mTLS not enabled for forwarders").</li></ul>`);
const LK = ['Management port 8089', 'Forwarding (S2S)', 'Indexer replication', 'SHC replication', 'KV store', 'Splunk Web', 'HEC'];
$('#sl', el).innerHTML = LK.map((l, i) => `<label style="display:inline-block;margin:4px 12px 4px 0"><input type="checkbox" data-i="${i}" checked> ${l}</label>`).join('');
const draw = () => { const on = LK.filter((_, i) => $(`[data-i="${i}"]`, $('#sl', el)).checked), who = $('#cust', el).value.trim() || '<customer>';
  $('#sout', el).innerHTML = code([`TLS sign-off: ${who}`, '', '| Link | Encrypted | Verified | mTLS | Tested by | Date |', '|---|---|---|---|---|---|', ...on.map(l => `| ${l} | yes | yes / no | yes / no | | |`), '', 'Out of scope: ', 'Renewal owner: ', 'Expiry monitoring: '].join('\n')); };
el.addEventListener('input', draw); el.addEventListener('change', draw); draw();
});
