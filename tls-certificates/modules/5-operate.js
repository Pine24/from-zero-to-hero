module('up94', {
  group: 'Upgrade & operate', docs: ['kv94', 'kv104', 'eku'],
  plain: 'Splunk Enterprise 9.4 moves the KV store to server version 7.0. Before it does, Splunk checks the certificate the KV store uses, on this server and on every KV store peer. Certificates that older versions quietly accepted (missing clientAuth, broken chain, expired CA) now stop the KV store, and with it the apps that keep data there.',
  words: '<b>KV store server 7.0</b>: the newer MongoDB version under the KV store. <b>CA verification check</b>: the pre-upgrade test of the certificate and chain. <b>Leaf</b>: the server\'s own certificate.',
  learned: ['The check needs the full chain, no expired certificate and both EKUs', 'Default certificates need no action', 'Run the readiness checks on every search head and member before upgrading']
}, add => {
const el = add('up94', 'Moving to 9.4 and later', `<h1>The 9.4 certificate requirement</h1><p class="lead">Who is affected, what is checked, and how to be ready.</p>
<div class="grid"><div class="card"><b>Who is affected</b><p>Anyone using <b>custom</b> certificates for splunkd or the KV store when upgrading from below 9.4 to 9.4 or later, including straight to 10.x. Splunk's documentation says no action is needed with the default certificates. The documented checks apply from 9.4.2.</p></div>
<div class="card"><b>What is checked</b><p>On a single server, the server itself. In a cluster, the server and every KV store peer. The check is equivalent to <code>openssl verify -x509_strict</code> plus EKU and expiry checks.</p></div>
<div class="card"><b>What breaks if it fails</b><p>The KV store does not start or does not upgrade. Apps that keep state there (Enterprise Security, ITSI, many add-ons, KV store lookups) fail or show errors.</p></div></div>
<h2>Readiness checklist</h2><div class="card" id="ck"></div>
<h2>The commands, from Splunk's KV store page</h2>${code(`# 1. Which certificate and trust store does the KV store use?
splunk btool server list sslConfig --debug | grep -Ei "serverCert|sslRootCAPath|caCertFile"
splunk btool server list kvstore --debug | grep -Ei "serverCert|caCertFile"

# 2. Full chain, strict mode (must print OK)
splunk cmd openssl verify -verbose -x509_strict -CAfile <sslRootCAPath or caCertFile> <serverCert>

# 3. Both purposes (both must say Yes)
splunk cmd openssl x509 -in <serverCert> -noout -purpose | grep -E "SSL (client|server) :"

# 4. Not expired, leaf and every CA
splunk cmd openssl x509 -in <serverCert> -noout -enddate`)}
<div class="callout"><b>If a check fails:</b> no clientAuth → reissue the leaf with <code>extendedKeyUsage = serverAuth, clientAuth</code> (check the issuing CA's template allows it). Chain incomplete → add the intermediates and root to the <code>sslRootCAPath</code> file. Expired CA in the file → remove it. Expired leaf → reissue. Use <a href="#check">the certificate inspector</a> on the output of step 3.</div>`);
const C = ['I know which certificate the KV store uses on every search head and member (btool)', 'openssl verify -x509_strict returns OK against the sslRootCAPath file', 'The leaf says SSL client : Yes and SSL server : Yes', 'No certificate in the server file or the CA file is expired', 'The CA file contains every intermediate and the root', 'The issuing CA can keep issuing clientAuth certificates (internal CA, not a public one)', 'I backed up $SPLUNK_HOME/etc and the KV store before upgrading'];
const draw = () => { const n = $$('input', $('#ck', el)).filter(x => x.checked).length;
  $('#ck', el).querySelector('#cv').innerHTML = n === C.length ? '<b class="ok">Ready to upgrade.</b>' : `<span class="warn">${C.length - n} item(s) left.</span>`; };
$('#ck', el).innerHTML = C.map((c, i) => `<label style="display:block;margin:6px 0"><input type="checkbox" data-i="${i}"> ${c}</label>`).join('') + '<div id="cv" aria-live="polite"></div>';
$('#ck', el).onchange = draw; draw(); onReset(() => { $$('input', $('#ck', el)).forEach(x => x.checked = false); draw(); });
});

module('ten', {
  group: 'Upgrade & operate', docs: ['new10', 'versions', 'blog', 'eku', 'lantern10'],
  plain: 'Splunk 10.x changes the TLS foundations: a newer OpenSSL, mTLS on many more links, newer TLS versions on by default and old ones off. Pick a version to see what changes when you reach it.',
  words: '<b>OpenSSL 3</b>: the cryptography library inside Splunk 10.x. <b>TLS 1.3</b>: the newest TLS version. <b>FIPS mode</b>: a mode that allows only government-approved algorithms.',
  learned: ['10.0 brings OpenSSL 3 and mTLS on ten connection types', '10.4 turns TLS 1.0 and 1.1 off and adds TLS 1.3', 'Public CAs no longer give you clientAuth']
}, add => {
const el = add('ten', 'What changes in 10.x', `<h1>Certificate and TLS changes by version</h1><p class="lead">Pick the version you are moving to.</p>
<div class="card"><div class="row" id="vs"></div><div id="vd" aria-live="polite"></div></div>
<h2>Outside Splunk: the EKU change at public CAs</h2>${table(['When', 'What'], [['September 2025', 'Several public CAs stopped issuing server certificates that carry both serverAuth and clientAuth.'], ['May 2026', 'Several stopped issuing public certificates with clientAuth at all.'], ['Effect', 'Renewing a public certificate gives you serverAuth only: fine for Splunk Web, rejected by the KV store and mTLS. Move splunkd traffic to an internal CA, or chain two certificates as Splunk\'s known-issue note describes.']])}`);
const V = [['9.4', ['KV store moves to server version 7.0 with a CA verification check: full chain, nothing expired, both EKUs.', 'Splunk still ships OpenSSL 1.0.2: no <code>-ext</code> option in <code>openssl x509</code>.']],
 ['10.0', ['OpenSSL 3.0 replaces 1.0.2. Old PFX files may need <code>-legacy</code>; very old algorithms (SHA-1 signatures, short keys) may be refused. Replace them before upgrading.', 'mTLS is supported on ten connection types: forwarding, HEC, REST APIs, cluster traffic, KV store and federated search.', 'An updated FIPS module. FIPS customers had to be on 10.0 by March 2026 to stay compliant.', 'TLS 1.0 and 1.1 still supported, but off in FIPS mode.']],
 ['10.4', ['Default <code>sslVersions</code> becomes <code>tls1.2,tls1.3</code>. TLS 1.3 is new, tuned in a <code>[tls1.3]</code> stanza in server.conf.', 'TLS 1.0 and 1.1 are off by default and existing settings that ask for them are ignored. <code>deprecatedTlsVersionSupport = true</code> in <code>[sslConfig]</code> brings them back for legacy clients, with their known weaknesses.', 'SSLv3 support is removed.', 'Check old forwarders and third-party HEC or REST clients still speak TLS 1.2.']]];
$('#vs', el).innerHTML = V.map((v, i) => `<button data-i="${i}">Splunk ${v[0]}</button>`).join('');
const pick = i => { $('#vd', el).innerHTML = `<ul>${V[i][1].map(x => `<li>${x}</li>`).join('')}</ul>`; $$('#vs button', el).forEach((b, k) => b.classList.toggle('sel', k === i)); };
$('#vs', el).onclick = e => { const b = e.target.closest('[data-i]'); if (b) pick(+b.dataset.i); }; pick(1);
});

module('rotate', {
  group: 'Upgrade & operate', docs: ['prepare', 'lantern'],
  plain: 'Certificates expire by design. Without a routine, the first sign is an outage: forwarders stop sending, the KV store stops, searches fail. Keep an inventory, watch the dates from Splunk itself, and renew weeks before the deadline.',
  words: '<b>Inventory</b>: the list of every certificate, where it is installed and when it expires. <b>Scripted input</b>: a script Splunk runs on a schedule and indexes the output of.',
  learned: ['Index expiry dates and alert on them', 'Renew 30 to 60 days ahead', 'Deploy in the same order as the first rollout']
}, add => {
add('rotate', 'Rotate and monitor expiry', `<h1>Never be surprised by an expiry</h1>
<h2>1. Index the expiry dates</h2><p>A small scripted input in an app on each server reports every certificate in your certificate folder once a day.</p>
${code(`#!/bin/sh
# bin/certcheck.sh in an app such as TA-certcheck
for f in "$SPLUNK_HOME"/etc/auth/mycerts/*.pem; do
  end=$("$SPLUNK_HOME"/bin/splunk cmd openssl x509 -in "$f" -noout -enddate 2>/dev/null | cut -d= -f2)
  [ -n "$end" ] && echo "file=\\"$f\\" not_after=\\"$end\\""
done`)}
${code(`# default/inputs.conf in the same app
[script://./bin/certcheck.sh]
interval = 86400
sourcetype = certcheck
index = <your ops index>`)}
<h2>2. Alert on it</h2>${code(`index=<your ops index> sourcetype=certcheck
| eval not_after=replace(not_after, "\\s+", " ")
| eval days_left=round((strptime(not_after, "%b %d %H:%M:%S %Y %Z") - now()) / 86400)
| stats min(days_left) AS days_left BY host file
| where days_left < 45
| sort days_left`)}
<p>Save it as a daily alert. Also watch for TLS errors, which often come from the other side's expired certificate:</p>
${code(`index=_internal sourcetype=splunkd (log_level=ERROR OR log_level=WARN)
  ("certificate" OR "SSL" OR "TLS") | stats count BY host component | sort -count`)}
<h2>3. Renew</h2><ol><li>Make new keys and CSRs 30 to 60 days ahead; reuse the same names and EKUs.</li><li>If the CA itself is being replaced, first add the new CA to every trust store, wait, then roll leaves.</li><li>Install with the same order as the first rollout: management nodes, indexers (rolling restart), search heads, forwarders via the deployment server.</li><li>Check with <code>s_client</code> and the expiry search.</li></ol>
<div class="callout"><b>Private keys on the deployment server.</b> Pushing certificates with their keys in an app is convenient, but every server that gets the app holds that key. Prefer one certificate per host, generated on the host, or at least keep key-bearing apps in tightly scoped server classes.</div>`);
});

module('trouble', {
  group: 'Upgrade & operate', docs: ['prepare', 'hostname', 'kv104'],
  plain: 'Almost every TLS error comes from one of six causes: untrusted chain, expired certificate, wrong name, wrong EKU, wrong key or password, or a version and cipher mismatch. Learn to recognise the message and you know where to look.',
  words: '<b>Handshake failure</b>: TLS gave up before any data was sent. <b>Alert</b>: the message one side sends to explain why.',
  learned: ['Read the error from the side that refused', 'Test with s_client before touching Splunk settings', 'Check btool for the setting that actually applies']
}, add => {
const tr = add('trouble', 'Troubleshooting', `<h1>Troubleshooting lab</h1>
<h2>Error decoder</h2><input type="search" id="ef" placeholder="Paste or type part of the error…" aria-label="Filter errors"><div id="et">${table(['Message contains', 'Meaning', 'Fix'], [
 ['unable to get local issuer certificate / certificate verify failed', 'The checking side cannot build a chain to a trusted root', 'Add the intermediates and root to its sslRootCAPath file; make sure the server sends its intermediates in serverCert'],
 ['certificate has expired', 'A leaf or CA in the chain is past its Not After date', 'Renew; remove expired CAs from the trust store'],
 ['tlsv1 alert unknown ca', 'The <b>other</b> side does not trust your certificate\'s CA', 'Install your CA in the other side\'s trust store'],
 ['wrong version number / http request', 'One side speaks TLS, the other plain text', 'Plain forwarder to a splunktcp-ssl port, or HTTP to an HTTPS port: align both sides'],
 ['unsupported protocol / no protocols available', 'No TLS version in common', 'Common after 10.4 with very old clients still on TLS 1.0/1.1: upgrade them'],
 ['no shared cipher', 'No cipher suite in common, or the key type does not fit the ciphers', 'Compare cipherSuite on both sides'],
 ['bad decrypt', 'Wrong password for the private key', 'Fix sslPassword (Splunk re-encrypts it on restart)'],
 ['key values mismatch', 'The private key does not belong to the certificate, or the file order is wrong', 'Compare public key hashes; leaf first, then its key'],
 ['unsupported (when reading a .pfx)', 'OpenSSL 3 refuses the PFX\'s old encryption', 'Add -legacy, or re-export the PFX with AES'],
 ['host name / server name mismatch', 'The name dialled is not in the SAN', 'Reissue with the right SAN, or use the name the certificate has'],
 ['KV store status failed after upgrade', 'The 9.4+ CA check failed', 'Run the four checks on the 9.4 page; read mongod.log']])}</div>
<h2>Tickets</h2><p class="lead">Pick the best first move.</p><div id="cases"></div><div class="card"><b id="solved">0 solved</b></div>`);
$('#ef', tr).oninput = e => $$('#et tbody tr', tr).forEach(r => r.hidden = !r.textContent.toLowerCase().includes(e.target.value.toLowerCase()));
const CASES = [['After upgrading search heads from 9.3 to 9.4 the KV store shows "failed". You use certificates from your company CA.', ['Check the certificate\'s EKUs and verify the chain with -x509_strict', 'Reinstall the KV store', 'Turn off sslVerifyServerCert'], 'The 9.4 KV store check needs clientAuth, the full chain and nothing expired.'],
 ['Forwarders stopped sending after an indexer certificate renewal from a public CA.', ['Check whether the new certificate has clientAuth and whether the chain changed', 'Restart all forwarders', 'Open port 9997 on the firewall'], 'Renewed public certificates no longer carry clientAuth, and a new intermediate may be missing from trust stores.'],
 ['You enabled sslVerifyServerName and distributed search fails, though certificates are valid.', ['Compare the search peer names with the indexers\' SANs', 'Raise the search timeout', 'Disable the KV store'], 'The search head dials the names in its peer list; they must be in the SAN.'],
 ['splunkd.log on an indexer shows "wrong version number" from one forwarder.', ['Check that forwarder\'s outputs.conf has TLS settings for the ssl port', 'Replace the indexer certificate', 'Lower sslVersions'], 'That forwarder is sending plain text to a TLS port.'],
 ['After upgrading to 10.4 an old appliance can no longer send to HEC.', ['Check which TLS version the appliance supports', 'Regenerate the HEC token', 'Disable HEC SSL'], 'TLS 1.0/1.1 are off from 10.4. Upgrade the client; re-enable only as a temporary, documented exception.']];
const solved = new Set();
$('#cases', tr).innerHTML = CASES.map(([q, o], i) => `<div class="card" data-c="${i}"><b>Ticket ${i + 1}.</b> ${esc(q)}${[0, 1, 2].map(k => (k + i) % 3).map(j => `<button class="opt" data-j="${j}">${esc(o[j])}</button>`).join('')}<div aria-live="polite"></div></div>`).join('');
$('#cases', tr).onclick = e => { const b = e.target.closest('[data-j]'); if (!b) return; const c = b.closest('[data-c]'), i = +c.dataset.c, ok = +b.dataset.j === 0; b.classList.add(ok ? 'right' : 'wrong'); c.lastChild.innerHTML = ok ? `<div class="callout">${esc(CASES[i][2])}</div>` : '<small class="bad">Try another move.</small>'; if (ok) solved.add(i); $('#solved', tr).textContent = `${solved.size} of ${CASES.length} solved`; };
});

module('cheat', {
  group: 'Upgrade & operate', docs: ['server', 'openssl'],
  plain: 'Keep this open while you work. Type a word to filter.',
  words: 'Angle brackets mean "put your own value here".',
  learned: ['Which command answers which question', 'Which setting goes where']
}, add => {
const ch = add('cheat', 'Cheat sheet', `<h1>Cheat sheet</h1><input type="search" id="cf" placeholder="Filter: pfx, verify, outputs…" aria-label="Filter cheat sheet"><div id="ct">${table(['What', 'Command or setting', 'Where'], [
 ['Read a certificate', 'openssl x509 -in &lt;cert&gt; -noout -text', 'Anywhere'],
 ['Client and server purpose', 'openssl x509 -in &lt;cert&gt; -noout -purpose', 'Anywhere'],
 ['Expires within 30 days?', 'openssl x509 -in &lt;cert&gt; -noout -checkend 2592000', 'Anywhere'],
 ['Strict chain check', 'splunk cmd openssl verify -x509_strict -CAfile &lt;ca&gt; &lt;cert&gt;', 'Splunk server'],
 ['Live port', 'openssl s_client -connect &lt;host&gt;:&lt;port&gt; -showcerts', 'Anywhere'],
 ['PFX → leaf', 'openssl pkcs12 -in x.pfx -clcerts -nokeys -out leaf.pem', 'Anywhere'],
 ['PFX → chain', 'openssl pkcs12 -in x.pfx -cacerts -nokeys -out chain.pem', 'Anywhere'],
 ['PFX → key', 'openssl pkcs12 -in x.pfx -nocerts -out key.pem', 'Anywhere'],
 ['DER → PEM', 'openssl x509 -inform der -in x.cer -out x.pem', 'Anywhere'],
 ['P7B → PEM', 'openssl pkcs7 -print_certs -in x.p7b -out chain.pem', 'Anywhere'],
 ['Server file order', 'leaf, key, intermediates, root', 'serverCert'],
 ['Trust store', 'sslRootCAPath = &lt;ca-chain.pem&gt;', 'server.conf [sslConfig]'],
 ['Verify servers', 'sslVerifyServerCert = true, sslVerifyServerName = true', 'server.conf [sslConfig], outputs.conf'],
 ['mTLS on 8089', 'requireClientCert = true', 'server.conf [sslConfig]'],
 ['TLS forwarding input', '[splunktcp-ssl:9997] + [SSL] serverCert', 'inputs.conf'],
 ['mTLS for forwarders', 'requireClientCert = true', 'inputs.conf [SSL]'],
 ['Forwarder certificate', 'clientCert = &lt;file&gt;', 'outputs.conf [tcpout:&lt;group&gt;]'],
 ['Encrypted replication', '[replication_port-ssl://9887]', 'server.conf on peers'],
 ['Splunk Web HTTPS', 'enableSplunkWebSSL, serverCert, privKeyPath', 'web.conf [settings]'],
 ['HEC', '[http] enableSSL, serverCert', 'inputs.conf (splunk_httpinput)'],
 ['Old TLS back on (10.4+)', 'deprecatedTlsVersionSupport = true', 'server.conf [sslConfig]'],
 ['Effective settings', 'splunk btool server list sslConfig --debug', 'Splunk server'],
 ['KV store health', 'splunk show kvstore-status', 'Search head']])}</div>`);
$('#cf', ch).oninput = e => $$('tbody tr', ch).forEach(r => r.hidden = !r.textContent.toLowerCase().includes(e.target.value.toLowerCase()));
});

module('glossary', { group: 'Upgrade & operate' }, add => {
const G = [['CA', 'Certificate authority: signs certificates.'], ['Chain', 'Leaf, intermediates and root, each signed by the next.'], ['clientAuth', 'EKU value allowing use as a TLS client.'], ['CSR', 'Certificate signing request: what you send to a CA.'], ['DER', 'Binary encoding of a certificate.'], ['EKU', 'Extended Key Usage: what a certificate may be used for.'], ['Intermediate CA', 'A CA signed by the root that signs leaves.'], ['Leaf', 'The end certificate for one server.'], ['mTLS', 'Mutual TLS: both sides present certificates.'], ['PEM', 'Base64 text encoding with BEGIN/END lines; what Splunk reads.'], ['PKCS#7 (.p7b)', 'A file of certificates without a key.'], ['PKCS#12 (.pfx)', 'Password-protected bundle of key and certificates.'], ['Private key', 'The secret half of a key pair.'], ['requireClientCert', 'Splunk setting that demands a client certificate.'], ['Root CA', 'Self-signed CA at the top of the chain, in the trust store.'], ['SAN', 'Subject Alternative Name: the names a certificate is valid for.'], ['serverAuth', 'EKU value allowing use as a TLS server.'], ['serverCert', 'Splunk setting: the combined PEM file a listener presents.'], ['sslPassword', 'Splunk setting: the private key\'s password.'], ['sslRootCAPath', 'Splunk setting: the trust store file.'], ['sslVerifyServerCert', 'Splunk setting: check the server\'s chain.'], ['sslVerifyServerName', 'Splunk setting: check the server\'s host name.'], ['TLS', 'Transport Layer Security: encryption and identity for connections.'], ['Trust store', 'File of CA certificates you trust.']];
const el = add('glossary', 'Glossary', `<h1>Glossary</h1><p class="lead">Every term in plain language.</p><input type="search" id="gf" placeholder="Search a term…" aria-label="Search glossary"><dl class="card">${G.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>`);
$('#gf', el).oninput = e => $$('dl>div', el).forEach(d => d.hidden = !d.textContent.toLowerCase().includes(e.target.value.toLowerCase()));
});

module('quiz', { group: 'Prove it' }, add => {
const el = add('quiz', 'Final quiz', `<h1>Final quiz</h1><p class="lead">Answer to see why. Score 80% or more to complete the course.</p><div id="quiz"></div><div class="card"><b id="score"></b><div class="row" style="margin-top:8px"><button id="retry">Retry quiz</button></div></div><small>Behavior differs between versions, so confirm against yours.</small>`);
const Q = [['Which format does Splunk read for serverCert?', ['PEM', 'PFX', 'DER'], 0, 'Convert anything else to PEM.'],
 ['What order goes in a Splunk server certificate file?', ['Root, intermediate, leaf, key', 'Leaf, key, intermediates, root', 'Key, root, leaf'], 1, 'Leaf first, then its key, then the chain.'],
 ['What does the 9.4 KV store check require of the leaf?', ['Only serverAuth', 'Both serverAuth and clientAuth (or no EKU)', 'A wildcard name'], 1, 'The KV store acts as client and server.'],
 ['Who is affected by the 9.4 check?', ['Only users of default certificates', 'Users of custom certificates', 'Only Splunk Cloud'], 1, 'Splunk says default certificates need no action.'],
 ['Which setting makes an indexer demand forwarder certificates?', ['sslVerifyServerCert in outputs.conf', 'requireClientCert in inputs.conf [SSL]', 'pass4SymmKey'], 1, 'That is mTLS on the receiving side.'],
 ['Is forwarding on 9997 encrypted by default?', ['Yes', 'No'], 1, 'You need splunktcp-ssl and TLS settings on the forwarder.'],
 ['What does pass4SymmKey do?', ['Encrypts cluster traffic', 'Proves membership with a shared secret', 'Sets the key password'], 1, 'Encryption comes from TLS.'],
 ['A renewed public certificate works for Splunk Web but breaks the KV store. Why?', ['It lacks clientAuth', 'It is too long', 'It is PEM'], 0, 'Public CAs stopped issuing clientAuth.'],
 ['Which command checks the chain the way the KV store does?', ['openssl verify -x509_strict', 'openssl rand', 'splunk restart'], 0, 'Run it against your sslRootCAPath file.'],
 ['From which version are TLS 1.0 and 1.1 off by default?', ['9.4', '10.0', '10.4'], 2, '10.4 also adds TLS 1.3.'],
 ['OpenSSL 3 refuses an old PFX with "unsupported". What helps?', ['-legacy', 'Renaming it to .pem', 'Turning off TLS'], 0, 'Or re-export it with AES.'],
 ['Host name validation fails for idx1. What do you check first?', ['The SAN contains the name you connect with', 'The key size', 'The license'], 0, 'Names come from the SAN.']];
let answered = 0, right = 0;
function quiz() { answered = right = 0; $('#quiz', el).innerHTML = ''; $('#score', el).textContent = S.best != null ? `Best score so far: ${S.best}%` : `0 of ${Q.length} answered`;
  Q.forEach(([q, opts, a, why], i) => { const c = document.createElement('div'); c.className = 'card'; c.innerHTML = `<b>${i + 1}. ${q}</b>` + opts.map(o => `<button class="opt">${o}</button>`).join('') + '<div aria-live="polite"></div>';
    const bs = [...c.querySelectorAll('.opt')];
    bs.forEach((b, j) => b.onclick = () => { if (c.dataset.a) return; c.dataset.a = 1; answered++; if (j === a) right++; else b.classList.add('wrong'); bs[a].classList.add('right'); bs.forEach(x => x.setAttribute('aria-disabled', 'true'));
      c.lastChild.innerHTML = `<div class="callout"><b>${j === a ? 'Correct.' : 'Not quite.'}</b> ${why}</div>`;
      let t = `${answered} of ${Q.length} answered, ${right} correct`;
      if (answered === Q.length) { const p = Math.round(right / Q.length * 100); S.best = Math.max(S.best || 0, p); store.set(S); t = `You scored ${p}%. ` + (p >= 80 ? 'Course quiz passed.' : 'Review the modules and retry.'); if (p >= 80) completeId('quiz'); }
      $('#score', el).textContent = t; });
    $('#quiz', el).append(c); }); }
$('#retry', el).onclick = quiz; onReset(quiz); quiz();
});
