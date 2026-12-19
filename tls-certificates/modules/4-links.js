module('map', {
  group: 'Secure each link', docs: ['intro', 'mtls'],
  plain: 'A distributed Splunk deployment is a web of connections. For each one you need to know who opens it (the client), who listens (the server), the port, and which settings control its TLS. Click a link to see all four.',
  words: '<b>8089</b>: the splunkd management port, used by almost every control connection. <b>9997</b>: the usual forwarding port. <b>8191</b>: KV store. <b>Replication port</b>: the port you choose for copying buckets between peers.',
  learned: ['Most control traffic is splunkd on 8089', 'The client side needs the trust store; the server side needs serverCert', 'One sslVerifyServerCert switch covers all splunkd client connections']
}, add => {
const el = add('map', 'Topology map', `<h1>Every link in a distributed deployment</h1><p class="lead">Pick a link. Arrows point from the side that opens the connection.</p>
<svg viewBox="0 0 700 380" role="img" aria-label="Splunk deployment with numbered connections" id="topo"></svg>
<div class="row" id="lk"></div><div class="card" id="ld" aria-live="polite"></div>`);
const N = { br: [20, 30, 120, 'Browser'], sh: [260, 30, 160, 'Search heads'], dep: [520, 30, 140, 'Deployer'], ds: [20, 160, 140, 'Deployment server'], lm: [260, 160, 140, 'License manager'], mn: [520, 160, 140, 'Manager node'], uf: [20, 300, 120, 'Forwarders'], hf: [215, 300, 150, 'Heavy forwarder'], idx: [440, 300, 160, 'Indexer peers'] };
const L = [
 { t: 'Forwarding', p: ['M140 326H215', 'M365 326H440'], c: 'Forwarder / HF', s: 'Indexer (or HF)', port: '9997', def: 'Plain text', srv: 'inputs.conf <code>[splunktcp-ssl:9997]</code> + <code>[SSL] serverCert</code>; mTLS: <code>requireClientCert = true</code>', cli: 'outputs.conf <code>clientCert</code>, <code>sslVerifyServerCert</code>, <code>sslVerifyServerName</code>; server.conf <code>sslRootCAPath</code>', m: 'Yes (10.0+)', go: 'forwarding' },
 { t: 'Splunk Web', p: ['M140 56H260'], c: 'Browser', s: 'Search head', port: '8000 (or 443)', def: 'Plain HTTP', srv: 'web.conf <code>enableSplunkWebSSL</code>, <code>serverCert</code>, <code>privKeyPath</code>', cli: 'The browser trusts the CA (public CA or your company root pushed to browsers)', m: 'Smart cards (CAC/PIV)', go: 'web' },
 { t: 'Distributed search', p: ['M380 82L500 300'], c: 'Search head', s: 'Indexer', port: '8089', def: 'TLS, not verified', srv: 'server.conf <code>[sslConfig] serverCert</code>', cli: 'server.conf <code>sslVerifyServerCert</code>, <code>sslVerifyServerName</code>, <code>sslRootCAPath</code>', m: 'Yes, REST API', go: 'mgmt' },
 { t: 'SHC replication + KV store', p: ['M300 30C300 -2 380 -2 380 30'], c: 'SHC member', s: 'SHC member', port: '8089, replication port, 8191', def: '8089 and 8191 TLS; replication port plain unless -ssl', srv: 'server.conf <code>[sslConfig]</code>, <code>[kvstore]</code>, <code>[replication_port-ssl://…]</code>', cli: 'Same certificate acts as client: needs clientAuth', m: 'Yes', go: 'clusters' },
 { t: 'Deployer push', p: ['M520 56H420'], c: 'Deployer', s: 'SHC members', port: '8089', def: 'TLS, not verified', srv: 'server.conf <code>[sslConfig]</code> on members', cli: 'server.conf on the deployer', m: 'Covered by 8089 settings', go: 'mgmt' },
 { t: 'Deployment server', p: ['M80 300V212', 'M260 300L150 212'], c: 'Deployment client (polls)', s: 'Deployment server', port: '8089', def: 'TLS, not verified', srv: 'server.conf <code>[sslConfig]</code> on the DS', cli: 'deploymentclient.conf / server.conf <code>sslVerifyServerCert</code>, <code>sslVerifyServerName</code>. CN/SAN lists do not work here', m: 'Covered by 8089 settings', go: 'mgmt' },
 { t: 'Cluster manager', p: ['M590 212V300', 'M420 70L520 172'], c: 'Peers and search heads (and manager → peers)', s: 'Manager node / peers', port: '8089', def: 'TLS, not verified', srv: 'server.conf <code>[sslConfig]</code>', cli: 'server.conf <code>[sslConfig]</code>', m: 'Yes (manager → peers)', go: 'mgmt' },
 { t: 'Bucket replication', p: ['M480 352C480 380 560 380 560 352'], c: 'Source peer', s: 'Target peer', port: 'Replication port (e.g. 9887)', def: 'Plain text', srv: 'server.conf <code>[replication_port-ssl://9887]</code>', cli: 'The sending peer uses its [sslConfig] settings', m: 'Yes', go: 'clusters' },
 { t: 'License manager', p: ['M330 82V160', 'M480 300L370 212'], c: 'Every licensed instance', s: 'License manager', port: '8089', def: 'TLS, not verified', srv: 'server.conf <code>[sslConfig]</code>', cli: 'server.conf <code>[sslConfig]</code>', m: 'Covered by 8089 settings', go: 'mgmt' }];
const svg = $('#topo', el);
svg.innerHTML = '<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>' +
  L.map((l, i) => l.p.map(d => `<path data-l="${i}" d="${d}" fill="none" stroke="var(--line)" stroke-width="3" marker-end="url(#ah)" style="color:var(--line)"/>`).join('')).join('') +
  Object.values(N).map(([x, y, w, t]) => box(x, y, w, t)).join('');
$('#lk', el).innerHTML = L.map((l, i) => `<button data-i="${i}">${i + 1}. ${l.t}</button>`).join('');
const pick = i => { const l = L[i];
  $$('path[data-l]', svg).forEach(p => { const on = +p.dataset.l === i; p.setAttribute('stroke', on ? 'var(--acc)' : 'var(--line)'); p.style.color = on ? 'var(--acc)' : 'var(--line)'; p.setAttribute('stroke-width', on ? 5 : 3); });
  $$('#lk button', el).forEach((b, k) => b.classList.toggle('sel', k === i));
  $('#ld', el).innerHTML = `<h3>${l.t}</h3>${table(['', ''], [['Client (opens it)', l.c], ['Server (listens)', l.s], ['Port', l.port], ['Out of the box', l.def], ['Server-side settings', l.srv], ['Client-side settings', l.cli], ['mTLS in 10.x', l.m]])}<p><a href="#${l.go}">Go to the page for this link →</a></p>`; };
$('#lk', el).onclick = e => { const b = e.target.closest('[data-i]'); if (b) pick(+b.dataset.i); }; pick(0);
});

module('forwarding', {
  group: 'Secure each link', docs: ['fwd', 'inputs', 'outputs'],
  plain: 'Forwarding is the link that carries all your data, and it is plain text until you change it. There are three levels: encrypt it, make the forwarder check the indexer, and make the indexer check the forwarder (mTLS). Build the configuration for the level you want.',
  words: '<b>S2S</b>: Splunk-to-Splunk, the forwarding protocol. <b>splunktcp-ssl</b>: an input that only accepts TLS. <b>tcpout group</b>: a set of indexers a forwarder sends to.',
  learned: ['The indexer needs a splunktcp-ssl input and an [SSL] stanza', 'The forwarder needs clientCert and the trust store', 'Roll out encryption first, then verification, then mTLS']
}, add => {
const el = add('forwarding', 'Forwarders to indexers', `<h1>Encrypt and authenticate forwarding</h1><p class="lead">Choose a level and see both sides of the configuration.</p>
<div class="row" id="lv"></div><div class="ba"><div><h3>Indexer (or receiving HF)</h3><div id="ix"></div></div><div class="arrow">←</div><div><h3>Forwarder</h3><div id="fw"></div></div></div><div id="lvn" class="callout"></div>
<div class="callout"><b>Every Splunk server is a forwarder.</b> Search heads, the manager node, the deployment server, the deployer, the license manager and heavy forwarders all send their own <code>_internal</code> logs to the indexers through <code>outputs.conf</code>. When forwarding moves to TLS, change their outputs too, or their logs stop arriving and the Monitoring Console goes blind.</div>
<div class="callout"><b>Indexer discovery.</b> Forwarders that use <code>indexerDiscovery</code> first ask the manager node on 8089 for the list of peers, then connect to the receiving port the peers advertise. Both connections need to work: the trust store for 8089, and TLS settings in the tcpout group. Test with one forwarder before moving a batch.</div>
<h2>Roll it out without losing data</h2><div id="ord" class="card"></div>
<h2>Check it worked</h2>${code(`# On the indexer: which forwarders connected over TLS?
index=_internal sourcetype=splunkd component=TcpInputProc (SSL OR TLS OR certificate) host=<indexer>

# On the forwarder: is the output connected?
splunk list forward-server

# From any machine: what does 9997 present?
openssl s_client -connect idx1.example.com:9997 -CAfile ca-chain.pem </dev/null`)}`);
const LV = [
 ['1. Encrypt only', `[splunktcp-ssl:9997]
disabled = 0

[SSL]
serverCert = $SPLUNK_HOME/etc/auth/mycerts/idx1-server.pem
sslPassword = <key password>`, `# outputs.conf
[tcpout:primary]
server = idx1.example.com:9997, idx2.example.com:9997
clientCert = $SPLUNK_HOME/etc/auth/mycerts/uf-server.pem
sslPassword = <key password>`, 'Traffic is encrypted, but the forwarder would send to anyone answering on 9997 with any certificate.'],
 ['2. Forwarder verifies indexer', null, `# outputs.conf
[tcpout:primary]
server = idx1.example.com:9997, idx2.example.com:9997
clientCert = $SPLUNK_HOME/etc/auth/mycerts/uf-server.pem
sslPassword = <key password>
sslVerifyServerCert = true
sslVerifyServerName = true

# server.conf
[sslConfig]
sslRootCAPath = $SPLUNK_HOME/etc/auth/mycerts/ca-chain.pem`, 'The forwarder now refuses an indexer whose certificate is not signed by your CA or does not carry the name in <code>server =</code>. The names in <code>server</code> must match the SAN.'],
 ['3. mTLS: indexer verifies forwarder', `[splunktcp-ssl:9997]
disabled = 0

[SSL]
serverCert = $SPLUNK_HOME/etc/auth/mycerts/idx1-server.pem
sslPassword = <key password>
requireClientCert = true
# optional: only these forwarder names
# sslCommonNameToCheck = uf01.example.com, uf02.example.com

# server.conf
[sslConfig]
sslRootCAPath = $SPLUNK_HOME/etc/auth/mycerts/ca-chain.pem`, null, 'Only forwarders with a certificate from your CA (with clientAuth) can send data. Combine with level 2 on the forwarders for full mutual authentication.']];
const ixd = LV[0][1], fwd2 = LV[1][2];
$('#lv', el).innerHTML = LV.map((l, i) => `<button data-i="${i}">${l[0]}</button>`).join('');
const pick = i => { $('#ix', el).innerHTML = code('# inputs.conf\n' + (LV[i][1] || ixd)); $('#fw', el).innerHTML = code(LV[i][2] || fwd2); $('#lvn', el).innerHTML = LV[i][3]; $$('#lv button', el).forEach((b, k) => b.classList.toggle('sel', k === i)); };
$('#lv', el).onclick = e => { const b = e.target.closest('[data-i]'); if (b) pick(+b.dataset.i); }; pick(0);
order($('#ord', el), ['Install certificates and the trust store on indexers and forwarders', 'Add a splunktcp-ssl input on a new port (e.g. 9998) beside the old one', 'Move forwarders to the TLS port in batches, using the deployment server', 'Turn on sslVerifyServerCert on the forwarders', 'Turn on requireClientCert on the indexers', 'Remove the plain 9997 input']);
});

module('mgmt', {
  group: 'Secure each link', docs: ['hostname', 'server', 'dc'],
  plain: 'The deployment server, deployer, cluster manager, license manager and distributed search all talk splunkd on port 8089. That port is already encrypted with the default certificates, so the work here is replacing certificates and turning on verification, everywhere, in the right order.',
  words: '<b>splunkd</b>: the Splunk server process. <b>Host name validation</b>: <code>sslVerifyServerName</code>. <b>Trust store rollover</b>: trusting the old and the new CA at the same time during a migration.',
  learned: ['One [sslConfig] covers all splunkd connections', 'Trust both CAs during the switch', 'Verification goes on only after every server has a new certificate']
}, add => {
const el = add('mgmt', 'Management port 8089', `<h1>Secure the management port</h1><p class="lead">One set of settings protects every splunkd connection: deployment server, deployer, manager node, license manager, distributed search and the REST API.</p>
${code(`# server.conf on every Splunk Enterprise server (and forwarders)
[sslConfig]
serverCert = $SPLUNK_HOME/etc/auth/mycerts/<host>-server.pem
sslPassword = <key password>
sslRootCAPath = $SPLUNK_HOME/etc/auth/mycerts/ca-chain.pem
sslVerifyServerCert = true      # check certificates of servers we call
sslVerifyServerName = true      # …and their host names
cliVerifyServerName = true      # the CLI checks splunkd too
# requireClientCert = true      # mTLS on 8089: only after every caller has a certificate`)}
<h2>Roll it out in this order</h2><div class="card" id="steps"></div>
<h2>What each role needs</h2>${table(['Role', 'Acts as server for', 'Acts as client towards', 'Special notes'], [
 ['Deployment server', 'Deployment clients (they poll it)', '-', '<code>sslCommonNameToCheck</code>/<code>sslAltNameToCheck</code> do not work for DS ↔ client traffic; rely on the chain and host name check'],
 ['Deployer', 'SHC members (status calls)', 'SHC members (bundle push)', 'Same certificate as any 8089 server'],
 ['Manager node', 'Peers, search heads (heartbeats, bundle download)', 'Peers (instructions)', 'mTLS supported for manager → peers in 10.x'],
 ['License manager', 'Every license peer', '-', 'If it is unreachable, peers keep indexing but warnings start'],
 ['Search head', 'Users\' REST calls', 'Indexers (search and knowledge bundle)', 'Its certificate must name it as the indexers know it'],
 ['Indexer', 'Search heads, manager node', 'Manager node, license manager', 'Also a forwarding server, see the previous page'],
 ['Monitoring Console', 'Users\' REST calls', 'Every instance it monitors (as distributed search peers)', 'Its peer names must be in every instance\'s SAN once host name validation is on'],
 ['Forwarder using indexer discovery', '-', 'Manager node (peer list), then the peers', 'Needs the trust store even if it has no certificate of its own']])}
<div class="callout"><b>Distributed search names.</b> With host name validation on, the search head connects to the exact names in its search peer list (or in the manager node's peer list). Those names must be in each indexer's SAN. Peers added by IP need the IP in the SAN.</div>`);
stepper($('#steps', el), [
 ['1. Build the trust store with both CAs', `<p>Concatenate your new CA chain and Splunk's default <code>cacert.pem</code> into one file. During the change every server trusts both, so servers still on default certificates keep working.</p>${code('cat ca-chain.pem $SPLUNK_HOME/etc/auth/cacert.pem > ca-rollover.pem')}`],
 ['2. Replace certificates server by server', '<p>Install the new <code>serverCert</code> and point <code>sslRootCAPath</code> at the rollover file. Restart one server at a time: management nodes first, then indexers with a rolling restart, then search heads, then forwarders via the deployment server.</p>'],
 ['3. Check every server', '<p>Run <code>openssl s_client -connect &lt;host&gt;:8089</code> against each one and confirm it presents your certificate. Look for TLS errors in <code>_internal</code>.</p>'],
 ['4. Turn on verification', '<p>Set <code>sslVerifyServerCert = true</code> and then <code>sslVerifyServerName = true</code>. Restart in the same order. Any server still on a default certificate is now refused, which is the point.</p>'],
 ['5. Remove the old CA', '<p>Point <code>sslRootCAPath</code> at your own chain only. Optionally enable <code>requireClientCert</code> for mTLS on 8089.</p>']]);
});

module('clusters', {
  group: 'Secure each link', docs: ['server', 'kv94', 'mtls'],
  plain: 'Clusters add two kinds of traffic: copies of buckets between indexer peers, and replication of search artifacts and KV store data between search head members. Control traffic already rides on 8089; bucket replication is plain text until you change the replication stanza.',
  words: '<b>replication_port-ssl</b>: the TLS version of the replication listener. <b>KV store</b>: the MongoDB-based store, port 8191, replicated between search head cluster members. <b>Knowledge bundle</b>: configuration the search head sends to indexers.',
  learned: ['Use [replication_port-ssl://port] instead of [replication_port://port]', 'All peers must switch together', 'The KV store needs the clientAuth EKU']
}, add => {
add('clusters', 'Clusters and KV store', `<h1>Indexer and search head clusters</h1><p class="lead">Encrypting replication and keeping the KV store happy.</p>
<h2>Indexer cluster: bucket replication</h2>${code(`# server.conf on every peer (replace the plain stanza)
# [replication_port://9887]   <- remove
[replication_port-ssl://9887]
serverCert = $SPLUNK_HOME/etc/auth/mycerts/<peer>-server.pem
sslPassword = <key password>
# requireClientCert = true    # mTLS between peers (10.x)`)}
<p>The sending peer is a client, the receiving peer a server, so both need the trust store in <code>[sslConfig]</code>. A peer listening on TLS cannot receive from a peer sending plain text, so switch all peers in one maintenance window (maintenance mode, change, rolling restart). Expect extra CPU for encryption on busy peers.</p>
<h2>Search head cluster</h2>${table(['Traffic', 'Port', 'How to secure it'], [['Member ↔ member control, captain election', '8089', '[sslConfig], as for every splunkd link'], ['Search artifact replication', 'Replication port in [replication_port://…]', 'Use <code>[replication_port-ssl://&lt;port&gt;]</code> on every member'], ['KV store replication', '8191', 'TLS by default with the [kvstore] or [sslConfig] certificate'], ['Deployer → members', '8089', '[sslConfig]']])}
<h2>KV store certificates</h2><p>The KV store reuses <code>[sslConfig] serverCert</code> unless <code>[kvstore] serverCert</code> is set. Members connect to each other, so the same certificate acts as server and client. From 9.4, upgrading to KV store server 7.0 runs a CA check against the member itself and every KV store peer: full chain in <code>sslRootCAPath</code>, nothing expired, and both EKUs. See <a href="#up94">Moving to 9.4</a>.</p>
${code(`# KV store health
splunk show kvstore-status
# KV store log
$SPLUNK_HOME/var/log/splunk/mongod.log`)}
<div class="callout"><b>pass4SymmKey is not encryption.</b> It proves membership in the cluster. Keep both: pass4SymmKey for membership, TLS for privacy and identity.</div>`);
});

module('web', {
  group: 'Secure each link', docs: ['web', 'webconf', 'inputs'],
  plain: 'Splunk Web and the HTTP Event Collector are the doors that people and outside systems walk through. Splunk Web is plain HTTP until you enable HTTPS. Both can use a certificate from a public CA, because browsers and HEC clients only need serverAuth.',
  words: '<b>HEC</b>: HTTP Event Collector, port 8088. <b>privKeyPath</b>: Splunk Web keeps its key in a separate file. <b>Load balancer termination</b>: the load balancer decrypts and re-encrypts traffic.',
  learned: ['Splunk Web uses web.conf with separate cert and key files', 'A public serverAuth-only certificate is fine here', 'HEC TLS is on by default with the default certificate']
}, add => {
add('web', 'Splunk Web and HEC', `<h1>Splunk Web and HEC</h1>
<h2>Splunk Web</h2>${code(`# web.conf
[settings]
enableSplunkWebSSL = true
serverCert = $SPLUNK_HOME/etc/auth/mycerts/sh1-web-chain.pem   # leaf, then intermediates
privKeyPath = $SPLUNK_HOME/etc/auth/mycerts/sh1-web-key.pem`)}
<p>Unlike splunkd, Splunk Web keeps the key in its own file. The certificate file holds the leaf followed by its intermediates, so browsers can build the chain. Splunk's example uses an unencrypted key protected by file permissions; web.conf also has an <code>sslPassword</code> setting for an encrypted key, so test it on your version before relying on it. Restart Splunk afterwards; it then tightens the permissions on the files.</p>
<div class="callout"><b>Use a public or company CA here.</b> Browsers already trust them. A certificate with only <code>serverAuth</code> is exactly right for Splunk Web; the EKU change does not affect it.</div>
<h2>HTTP Event Collector</h2>${code(`# inputs.conf in $SPLUNK_HOME/etc/apps/splunk_httpinput/local/
[http]
enableSSL = 1
serverCert = $SPLUNK_HOME/etc/auth/mycerts/hf1-server.pem
sslPassword = <key password>
# requireClientCert = true   # mTLS for HEC clients (10.x)`)}
${table(['Situation', 'Advice'], [['HEC behind a load balancer', 'Put the public name on the load balancer certificate. If the LB re-encrypts to the HFs, their certificates must be trusted by the LB.'], ['Senders are cloud services', 'They trust public CAs only: use a public certificate on whatever they connect to.'], ['Senders are your own apps', 'Your internal CA is fine if their trust store contains it. mTLS adds a strong second factor next to the token.']])}`);
});
