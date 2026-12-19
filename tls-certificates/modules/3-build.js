module('create', {
  group: 'Build & check', docs: ['prepare', 'openssl'],
  plain: 'To get a certificate you make a key pair, write a request (CSR) that holds your public key and the names you want, and have a CA sign it. In a lab you can be your own CA. In production your PKI team or Windows CA signs it.',
  words: '<b>CSR</b>: Certificate Signing Request. <b>Extensions</b>: extra fields such as SAN and EKU. <b>Serial number</b>: a unique number the CA gives each certificate.',
  learned: ['Put every name you connect with into the SAN', 'Ask for both serverAuth and clientAuth', 'A CA certificate needs CA:TRUE and keyCertSign']
}, add => {
const el = add('create', 'Create certificates', `<h1>Make your own certificates</h1><p class="lead">Pick a route. On a Splunk server, prefix each command with <code>$SPLUNK_HOME/bin/splunk cmd</code> to use Splunk's OpenSSL.</p>
<div class="row" id="route"></div><div class="card" id="steps"></div>
<h2>Decide before you request</h2>${table(['Choice', 'Recommendation', 'Why'], [
 ['Names (SAN)', 'Fully qualified name, short name, and IP addresses if you connect by IP', 'Host name validation compares the name you dial with this list.'],
 ['EKU', '<code>serverAuth, clientAuth</code>', 'KV store from 9.4 and every mTLS link need both.'],
 ['Key', 'RSA 2048 or 3072, or ECDSA P-256', 'Strong and supported everywhere.'],
 ['Lifetime', 'Internal: 1–2 years. Public: what the CA allows (now well under a year)', 'Shorter lifetimes limit damage but need a renewal routine.'],
 ['One per host or shared', 'One per host', 'You can revoke or renew one host without touching the others. A wildcard is simpler but a stolen key exposes every host.']])}`);
const LAB = [['1. Create the lab root CA', `${code(`openssl req -x509 -newkey rsa:3072 -sha256 -days 1825 \\
  -keyout lab-ca.key -out lab-ca.pem -subj "/CN=Lab Splunk Root CA" \\
  -addext "basicConstraints=critical,CA:TRUE" \\
  -addext "keyUsage=critical,keyCertSign,cRLSign"`)}<p>OpenSSL asks for a pass phrase to protect the CA key. Keep <code>lab-ca.key</code> off your Splunk servers. The two <code>-addext</code> options matter: the strict check used by the 9.4 KV store upgrade rejects a CA without proper Basic Constraints and Key Usage. <code>-addext</code> needs OpenSSL 1.1.1 or later (Splunk 10.x, or your workstation).</p>`],
 ['2. Write a request config for the host', `${code(`# idx1.cnf
[req]
prompt = no
distinguished_name = dn
req_extensions = v3_req

[dn]
CN = idx1.example.com

[v3_req]
basicConstraints = CA:FALSE
keyUsage = critical, digitalSignature, keyEncipherment
extendedKeyUsage = serverAuth, clientAuth
subjectAltName = DNS:idx1.example.com, DNS:idx1, IP:10.0.0.11`)}<p>One file per host. The SAN line lists every name and address other servers use to reach it.</p>`],
 ['3. Make the key and the CSR', `${code(`openssl req -new -newkey rsa:2048 -keyout idx1-key.pem \\
  -out idx1.csr -config idx1.cnf`)}<p>The key is encrypted with the pass phrase you type; that becomes <code>sslPassword</code>. Check the request: <code>openssl req -in idx1.csr -noout -text</code>.</p>`],
 ['4. Sign it with the lab CA', `${code(`openssl x509 -req -in idx1.csr -CA lab-ca.pem -CAkey lab-ca.key \\
  -CAcreateserial -days 730 -sha256 \\
  -extfile idx1.cnf -extensions v3_req -out idx1-cert.pem`)}<p><code>-extfile … -extensions v3_req</code> copies the SAN and EKU into the certificate. Forget it and you get a certificate with no SAN and no EKU.</p>`],
 ['5. Assemble the Splunk files', `${code(`cat idx1-cert.pem idx1-key.pem lab-ca.pem > idx1-server.pem
cp lab-ca.pem ca-chain.pem
openssl verify -x509_strict -CAfile ca-chain.pem idx1-cert.pem`)}<p>The last command must print <code>idx1-cert.pem: OK</code>. Copy <code>idx1-server.pem</code> and <code>ca-chain.pem</code> to <code>$SPLUNK_HOME/etc/auth/mycerts/</code> on idx1, readable only by the Splunk user.</p>`]];
const CSR = [['1. Make the key and CSR', `<p>Use steps 2 and 3 of the lab route: same config file, same command.</p>`],
 ['2. Send only the CSR', '<p>Send <code>idx1.csr</code> to the CA. <b>Never send the private key.</b> Say you need both Server and Client Authentication, and list the names again in the ticket.</p>'],
 ['3. Receive and convert', '<p>You get a leaf certificate and a chain. Follow the matching recipe on <a href="#convert">the conversion page</a>.</p>'],
 ['4. Check before installing', '<p>Run the checks on <a href="#check">the next page</a>, especially the EKUs: public CAs no longer include clientAuth.</p>']];
const WIN = [['1. Choose or create a template', '<p>On the CA, duplicate the <b>Web Server</b> template. Under <b>Extensions → Application Policies</b> add <b>Client Authentication</b> next to Server Authentication. Allow the private key to be exported if you will create the request on Windows.</p>'],
 ['2. Request', '<p>Either submit the CSR you made with OpenSSL (<code>certreq -submit -attrib "CertificateTemplate:SplunkTLS" idx1.csr</code>), or request through the Certificates MMC with the SAN filled in.</p>'],
 ['3. Export', '<p>If the key lives in Windows, export as <b>PFX</b> with the private key and "include all certificates in the path". If you submitted a CSR, download the certificate as <b>Base-64 encoded</b> and the chain as PKCS#7.</p>'],
 ['4. Convert', '<p>Follow the PFX or the .crt + .p7b recipe on <a href="#convert">the conversion page</a>.</p>']];
const R = [['Lab: be your own CA', LAB], ['Production: CSR to your CA', CSR], ['Windows AD Certificate Services', WIN]];
$('#route', el).innerHTML = R.map((r, i) => `<button data-r="${i}">${r[0]}</button>`).join('');
const pick = i => { stepper($('#steps', el), R[i][1]); $$('#route button', el).forEach((b, k) => b.classList.toggle('sel', k === i)); };
$('#route', el).onclick = e => { const b = e.target.closest('[data-r]'); if (b) pick(+b.dataset.r); }; pick(0);
});

module('check', {
  group: 'Build & check', docs: ['kv94', 'kv104', 'openssl'],
  plain: 'Most certificate outages come from something you could have seen beforehand: an expired date, a missing name, a missing EKU, a broken chain or a key that does not belong to the certificate. A handful of OpenSSL commands catches all of them.',
  words: '<b>-checkend</b>: tells you whether a certificate expires within N seconds. <b>-x509_strict</b>: stricter chain checks, the ones the KV store uses. <b>s_client</b>: OpenSSL\'s test client, to look at what a live port presents.',
  learned: ['Read a certificate with x509 -text', 'Verify the chain with verify -x509_strict', 'Look at a live port with s_client']
}, add => {
const el = add('check', 'Check certificates', `<h1>Check a certificate before it bites</h1><p class="lead">The commands, then an inspector that reads their output for you.</p>
${table(['Question', 'Command'], [
 ['What is in it?', '<code>openssl x509 -in idx1-cert.pem -noout -text</code>'],
 ['Just the key facts (OpenSSL 1.1.1+)', '<code>openssl x509 -in idx1-cert.pem -noout -subject -issuer -dates -ext subjectAltName,extendedKeyUsage</code>'],
 ['Is it allowed as TLS client and server?', '<code>openssl x509 -in idx1-cert.pem -noout -purpose</code> → look for <code>SSL client : Yes</code> and <code>SSL server : Yes</code>'],
 ['Does it expire in the next 30 days?', '<code>openssl x509 -in idx1-cert.pem -noout -checkend 2592000</code>'],
 ['Is the chain complete and valid?', '<code>splunk cmd openssl verify -verbose -x509_strict -CAfile ca-chain.pem idx1-cert.pem</code>'],
 ['Does the key match the certificate?', 'Compare <code>openssl x509 -in idx1-cert.pem -noout -pubkey | openssl sha256</code> with <code>openssl pkey -in idx1-key.pem -pubout | openssl sha256</code>'],
 ['Is the key password right?', '<code>openssl pkey -in idx1-server.pem -noout</code> (asks for it; "bad decrypt" means wrong)'],
 ['What does a live port present?', '<code>openssl s_client -connect idx1.example.com:9997 -showcerts &lt;/dev/null</code>'],
 ['…and does it accept my client certificate?', 'Add <code>-cert client.pem -key client-key.pem -CAfile ca-chain.pem</code>'],
 ['Which settings is Splunk really using?', '<code>splunk btool server list sslConfig --debug</code> (also <code>inputs list SSL</code>, <code>outputs list tcpout</code>, <code>web list settings</code>)']])}
<p><small>Splunk 9.x ships OpenSSL 1.0.2, which has no <code>-ext</code> option: use <code>-text</code> there. Splunk 10.x ships OpenSSL 3.</small></p>
<h2>Certificate inspector</h2><div class="card"><p>Paste the output of <code>openssl x509 -in yourcert.pem -noout -text -purpose</code> (one leaf certificate). Optionally enter the host name others use to reach it.</p>
<textarea id="ci" rows="8" style="width:100%;font-family:var(--mono,monospace)" placeholder="Certificate:&#10;    Data:&#10;        Version: 3 (0x2)…"></textarea>
<div class="row"><input id="host" placeholder="idx1.example.com" aria-label="Host name to check"><button id="go" class="primary">Inspect</button><button id="sample">Load an example</button></div>
<div id="cr" aria-live="polite"></div><small>Runs only in your browser; nothing is sent anywhere. A certificate contains no secrets, but never paste a private key.</small></div>`);
const MON = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
const date = s => { const m = /(\w{3})\s+(\d+)\s+(\d\d):(\d\d):(\d\d)\s+(\d{4})/.exec(s || ''); return m ? new Date(Date.UTC(+m[6], MON[m[1]], +m[2], +m[3], +m[4], +m[5])) : null; };
const after = (t, label) => { const i = t.indexOf(label); if (i < 0) return null; return t.slice(i + label.length).split('\n').slice(1).find(l => l.trim()) || ''; };
const line = (t, re) => (re.exec(t) || [])[1] || '';
const matchHost = (h, names) => names.some(n => n === h || (n.startsWith('*.') && h.split('.').slice(1).join('.') === n.slice(2) && h.split('.').length === n.split('.').length));
function inspect() {
  const t = $('#ci', el).value, host = $('#host', el).value.trim().toLowerCase(), out = [];
  if (!/Not After|Subject:/.test(t)) { $('#cr', el).innerHTML = '<p class="warn">That does not look like <code>openssl x509 -text</code> output. If you pasted a PEM block, run the command on it first.</p>'; return; }
  const add = (ok, what, why) => out.push(`<tr><td class="${ok === true ? 'ok' : ok === false ? 'bad' : 'warn'}">${ok === true ? '✓' : ok === false ? '✗' : '!'}</td><td><b>${what}</b></td><td>${why}</td></tr>`);
  const subj = line(t, /Subject:\s*(.*)/), iss = line(t, /Issuer:\s*(.*)/), na = date(line(t, /Not After\s*:\s*(.*)/)), nb = date(line(t, /Not Before\s*:\s*(.*)/));
  const eku = t.includes('X509v3 Extended Key Usage') ? after(t, 'X509v3 Extended Key Usage') : null;
  const san = t.includes('Subject Alternative Name') ? after(t, 'Subject Alternative Name') : '';
  const names = (san.match(/DNS:[^,\s]+/g) || []).map(x => x.slice(4).toLowerCase()).concat((san.match(/IP Address:[^,\s]+/g) || []).map(x => x.slice(11)));
  const isCA = /CA:TRUE/.test(t), bits = +line(t, /Public-Key:\s*\((\d+) bit/), sig = line(t, /Signature Algorithm:\s*(\S+)/);
  const srv = eku === null || /TLS Web Server Authentication|serverAuth/.test(eku), cli = eku === null || /TLS Web Client Authentication|clientAuth/.test(eku);
  const now = new Date(), days = na ? Math.floor((na - now) / 864e5) : null;
  add(subj ? true : null, 'Subject', esc(subj || 'not found'));
  add(iss ? true : null, 'Issuer', esc(iss || 'not found') + (iss && iss.replace(/\s/g, '') === subj.replace(/\s/g, '') ? ' <b>(self-signed)</b>' : '') + (/SplunkCommonCA/i.test(iss) ? ' <b>(Splunk default certificate)</b>' : ''));
  add(na ? (days < 0 ? false : days < 30 ? null : true) : null, 'Validity', na ? (days < 0 ? `Expired ${-days} days ago.` : `Expires ${na.toISOString().slice(0, 10)}, in ${days} days.`) + (nb && nb > now ? ' Not valid yet!' : '') : 'Dates not found.');
  add(srv && cli ? true : false, 'EKU', eku === null ? 'No EKU extension: any purpose allowed.' : esc(eku.trim()) + (srv && cli ? '' : !cli ? '. <b>No clientAuth</b>: rejected by the KV store from 9.4 and by mTLS where this host is the client.' : '. <b>No serverAuth</b>: cannot be used by a listener.'));
  add(names.length ? true : null, 'SAN', names.length ? esc(names.join(', ')) : 'No Subject Alternative Name. Host name validation will fail.');
  if (host) add(matchHost(host, names), 'Host name ' + esc(host), matchHost(host, names) ? 'Listed in the SAN.' : 'Not in the SAN: connections with sslVerifyServerName = true will fail.');
  add(!isCA, 'Leaf or CA', isCA ? 'This is a <b>CA certificate</b> (CA:TRUE). For serverCert you need the leaf.' : 'Leaf certificate.');
  if (bits) add(bits >= 2048 || /EC|ecdsa/i.test(t) && bits >= 256, 'Key size', bits + ' bits' + (bits < 2048 && !/EC/i.test(t) ? '. Too small; OpenSSL 3 may refuse it.' : '.'));
  if (sig) add(!/sha1|md5/i.test(sig), 'Signature', esc(sig) + (/sha1|md5/i.test(sig) ? '. Obsolete; replace before upgrading to 10.x.' : '.'));
  const kv = (!na || days >= 0) && srv && cli && !isCA;
  $('#cr', el).innerHTML = `<div class="scroll"><table><tbody>${out.join('')}</tbody></table></div>
  <div class="callout"><b>Verdict.</b> KV store (9.4+) and mTLS: <span class="${kv ? 'ok' : 'bad'}">${kv ? 'looks ready' : 'not ready'}</span>. Splunk Web: <span class="${(!na || days >= 0) && srv && !isCA ? 'ok' : 'bad'}">${(!na || days >= 0) && srv && !isCA ? 'looks ready' : 'not ready'}</span>. Still run <code>openssl verify -x509_strict</code> against your <code>sslRootCAPath</code> file: the inspector cannot see the chain.</div>`;
}
$('#go', el).onclick = inspect;
$('#sample', el).onclick = () => { $('#ci', el).value = `Certificate:
    Data:
        Version: 3 (0x2)
        Serial Number: 4096 (0x1000)
        Signature Algorithm: sha256WithRSAEncryption
        Issuer: CN = Example Issuing CA
        Validity
            Not Before: Mar  1 00:00:00 2026 GMT
            Not After : Mar  1 00:00:00 2027 GMT
        Subject: CN = idx1.example.com
        Subject Public Key Info:
            Public Key Algorithm: rsaEncryption
                Public-Key: (2048 bit)
        X509v3 extensions:
            X509v3 Basic Constraints:
                CA:FALSE
            X509v3 Extended Key Usage:
                TLS Web Server Authentication
            X509v3 Subject Alternative Name:
                DNS:idx1.example.com, DNS:idx1
Certificate purposes:
SSL client : No
SSL server : Yes`; $('#host', el).value = 'idx1.example.com'; inspect(); };
});

module('where', {
  group: 'Build & check', docs: ['server', 'inputs', 'outputs', 'webconf'],
  plain: 'Each listener and each outgoing connection in Splunk reads its certificate settings from a specific .conf file and stanza. Learn the handful of setting names and you can secure any link.',
  words: '<b>serverCert</b>: path to the combined PEM file. <b>sslPassword</b>: password of the key inside it. <b>sslRootCAPath</b>: the trust store. <b>sslVerifyServerCert</b>: check the other side\'s certificate. <b>requireClientCert</b>: demand a client certificate (mTLS).',
  learned: ['The trust store is set once, in server.conf [sslConfig]', 'Each listener has its own serverCert', 'Use btool to see the effective values']
}, add => {
const el = add('where', 'Where certificates are set in Splunk', `<h1>The settings map</h1><p class="lead">Type to filter. Paths are examples: keep your files in a folder such as <code>$SPLUNK_HOME/etc/auth/mycerts/</code>.</p>
<input type="search" id="wf" placeholder="Filter: kvstore, outputs, requireClientCert…" aria-label="Filter settings">
<div id="wt">${table(['File and stanza', 'Setting', 'Default', 'What it does'], [
 ['server.conf [sslConfig]', 'serverCert', '$SPLUNK_HOME/etc/auth/server.pem', 'Certificate splunkd presents on 8089, and as a client'],
 ['server.conf [sslConfig]', 'sslPassword', 'set by the installer', 'Password of the key in serverCert. Splunk encrypts it in the file on restart'],
 ['server.conf [sslConfig]', 'sslRootCAPath', 'not set (falls back to the default CA)', 'Trust store used by splunkd for every TLS link; also used by forwarders'],
 ['server.conf [sslConfig]', 'sslVerifyServerCert', 'false', 'splunkd as a client checks the server\'s certificate chain'],
 ['server.conf [sslConfig]', 'sslVerifyServerName', 'false', '…and that the host name it dialled is in the certificate'],
 ['server.conf [sslConfig]', 'cliVerifyServerName', 'false', 'The splunk CLI checks the host name of splunkd'],
 ['server.conf [sslConfig]', 'requireClientCert', 'false', 'Clients of 8089 must present a trusted certificate (mTLS)'],
 ['server.conf [sslConfig]', 'sslVersions / sslVersionsForClient', 'tls1.2,tls1.3 in 10.4', 'TLS versions accepted as server / used as client'],
 ['server.conf [sslConfig]', 'deprecatedTlsVersionSupport', 'false', '10.4+: re-allows TLS 1.0/1.1. Only for legacy clients'],
 ['server.conf [kvstore]', 'serverCert, sslPassword', 'inherit [sslConfig]', 'Certificate the KV store uses. In FIPS mode sslPassword must be set'],
 ['server.conf [kvstoreSslClientConfig]', 'clientCert, sslPassword, sslVerifyServerCert', 'not set', 'KV store as a client. If you set anything here, set clientCert and sslPassword too'],
 ['server.conf [replication_port-ssl://9887]', 'serverCert, sslPassword, requireClientCert', 'not set', 'Encrypted bucket replication between indexer peers'],
 ['inputs.conf [splunktcp-ssl:9997]', '(the stanza itself)', '-', 'A forwarding input that requires TLS'],
 ['inputs.conf [SSL]', 'serverCert, sslPassword, requireClientCert', 'not set', 'Certificate the indexer presents on splunktcp-ssl; mTLS switch for forwarders'],
 ['inputs.conf [SSL]', 'sslCommonNameToCheck, sslAltNameToCheck', 'empty', 'Accept only forwarders with these names (needs requireClientCert)'],
 ['inputs.conf [http]', 'enableSSL, serverCert, sslPassword, requireClientCert', 'enableSSL = true', 'HTTP Event Collector'],
 ['outputs.conf [tcpout:&lt;group&gt;]', 'clientCert, sslPassword', 'not set', 'Certificate the forwarder presents; setting clientCert turns TLS on'],
 ['outputs.conf [tcpout:&lt;group&gt;]', 'sslVerifyServerCert, sslVerifyServerName', 'false', 'Forwarder checks the indexer\'s certificate and name'],
 ['outputs.conf [tcpout:&lt;group&gt;]', 'sslCommonNameToCheck, sslAltNameToCheck', 'empty', 'Accept only indexers with these names'],
 ['web.conf [settings]', 'enableSplunkWebSSL', 'false', 'HTTPS for Splunk Web'],
 ['web.conf [settings]', 'serverCert, privKeyPath', 'etc/auth/splunkweb/cert.pem, privkey.pem', 'Splunk Web uses separate certificate and key files'],
 ['deploymentclient.conf [deployment-client]', 'sslVerifyServerCert, sslVerifyServerName', 'inherit [sslConfig]', 'Deployment client checks the deployment server']])}</div>
<div class="callout"><b>Always confirm with btool.</b> A setting in the wrong app or the wrong stanza is silently ignored. <code>splunk btool server list sslConfig --debug</code> shows the winning value and the file it came from.</div>
<h2>A complete example: an indexer</h2>${code(`# server.conf
[sslConfig]
serverCert = $SPLUNK_HOME/etc/auth/mycerts/idx1-server.pem
sslPassword = <key password>
sslRootCAPath = $SPLUNK_HOME/etc/auth/mycerts/ca-chain.pem
sslVerifyServerCert = true
sslVerifyServerName = true

# inputs.conf
[splunktcp-ssl:9997]
disabled = 0

[SSL]
serverCert = $SPLUNK_HOME/etc/auth/mycerts/idx1-server.pem
sslPassword = <key password>
requireClientCert = true`)}`);
$('#wf', el).oninput = e => $$('tbody tr', el).forEach(r => r.hidden = !r.textContent.toLowerCase().includes(e.target.value.toLowerCase()));
});
