module('formats', {
  group: 'Formats', docs: ['prepare', 'server'],
  plain: 'The same certificate can be saved in several file formats, a bit like a photo saved as JPG or PNG. File extensions are only hints: a ".cer" file may be text or binary. Splunk reads PEM, the text format, and wants a server certificate file that holds the certificate, its private key and the chain in a set order.',
  words: '<b>PEM</b>: Base64 text between <code>-----BEGIN …-----</code> and <code>-----END …-----</code> lines. <b>DER</b>: the same data as raw binary. <b>PKCS#12</b> (.pfx/.p12): a password-protected bundle with key and certificates. <b>PKCS#7</b> (.p7b): certificates only, no key.',
  learned: ['Splunk wants PEM', 'The extension does not tell you the encoding: look inside', 'The server certificate file order is leaf, key, intermediates, root']
}, add => {
const el = add('formats', 'Formats and what Splunk needs', `<h1>PEM, DER, PFX, P7B… what is what?</h1><p class="lead">Paste the first lines of a file, or pick an extension, to find out what you have.</p>
<div class="card"><label for="fi"><b>Format identifier</b></label><textarea id="fi" rows="4" style="width:100%;font-family:var(--mono,monospace)" placeholder="Paste the start of the file here, for example -----BEGIN CERTIFICATE-----"></textarea><div class="row" id="ext"></div><div id="fo" aria-live="polite"></div><small>Nothing you paste leaves your browser. Do not paste private keys anywhere you do not control.</small></div>
<h2>The formats at a glance</h2>${table(['Format', 'Usual extensions', 'Contains', 'Encoding', 'Splunk reads it?'], [
 ['PEM certificate', '.pem .crt .cer', 'One or more certificates', 'Text (Base64)', '<span class="ok">Yes</span>'],
 ['PEM private key', '.key .pem', 'A private key, maybe encrypted', 'Text', '<span class="ok">Yes</span>, inside the server certificate file'],
 ['DER', '.der .cer .crt', 'One certificate', 'Binary', '<span class="bad">No</span>, convert to PEM'],
 ['PKCS#7', '.p7b .p7c', 'Certificates (often the whole chain), never a key', 'Text or binary', '<span class="bad">No</span>, extract the certificates'],
 ['PKCS#12', '.pfx .p12', 'Key + certificate + chain, password-protected', 'Binary', '<span class="bad">No</span>, split into PEM parts'],
 ['Java keystore', '.jks .keystore', 'Keys and certificates for Java apps', 'Binary', '<span class="bad">No</span>, convert to PKCS#12 first'],
 ['Certificate request', '.csr .req', 'Your public key and requested names, to send to a CA', 'Text', 'Not a certificate']])}
<h2>Why Splunk wants PEM, in one file</h2><p>splunkd uses OpenSSL and points each listener at <b>one file path</b> (<code>serverCert</code>). That single file must give OpenSSL everything it needs to present an identity: the certificate, the private key that proves it, and the intermediates the other side needs to build the chain. PEM is the only format that can simply be stacked block after block in a text file.</p>
<div class="card"><b>The order inside a Splunk server certificate file</b><div id="ord"></div></div>
${code(`-----BEGIN CERTIFICATE-----
(leaf certificate for idx1.example.com)
-----END CERTIFICATE-----
-----BEGIN ENCRYPTED PRIVATE KEY-----
(its private key; protected by sslPassword)
-----END ENCRYPTED PRIVATE KEY-----
-----BEGIN CERTIFICATE-----
(intermediate CA)
-----END CERTIFICATE-----
-----BEGIN CERTIFICATE-----
(root CA, if required)
-----END CERTIFICATE-----`)}
<p>The <b>trust store</b> (<code>sslRootCAPath</code>) is a separate PEM file holding only CA certificates: the root and, ideally, the intermediates. From 9.4 the KV store check needs the full issuer chain there.</p>
<h2>Private key headers</h2>${table(['First line', 'Meaning'], [['<code>BEGIN PRIVATE KEY</code>', 'PKCS#8, not encrypted'], ['<code>BEGIN ENCRYPTED PRIVATE KEY</code>', 'PKCS#8, encrypted: set <code>sslPassword</code>'], ['<code>BEGIN RSA PRIVATE KEY</code>', 'Older PKCS#1 RSA format. If followed by <code>Proc-Type: 4,ENCRYPTED</code>, it is encrypted'], ['<code>BEGIN EC PRIVATE KEY</code>', 'Elliptic curve key']])}`);
const X = {
 pem: ['PEM certificate', 'Text certificate. Ready for Splunk; check it is the right one (leaf or CA) with <code>openssl x509 -in file -noout -subject -issuer</code>. Several BEGIN CERTIFICATE blocks mean a chain.'],
 key: ['PEM private key', 'A private key. It goes right after the leaf certificate in the server certificate file. If the header says ENCRYPTED, note the password for <code>sslPassword</code>.'],
 csr: ['Certificate signing request', 'Not a certificate. Send it to your CA; it returns the signed certificate.'],
 p7: ['PKCS#7 (p7b)', 'A bag of certificates, often the chain from your CA. Extract them with <code>openssl pkcs7 -print_certs</code>. It never contains your private key.'],
 der: ['Binary (DER, or a binary PFX/P7B)', 'Not text. If it is a single certificate, convert it with <code>openssl x509 -inform der</code>. If it came from Windows with a key, it is probably a PFX.'],
 pfx: ['PKCS#12 (pfx/p12)', 'Binary bundle with key, certificate and chain. You need its import password. Split it with <code>openssl pkcs12</code>.'],
 jks: ['Java keystore', 'Convert to PKCS#12 with Java\'s <code>keytool -importkeystore</code>, then treat it as a PFX.']
};
const EXT = [['.pem', 'pem'], ['.crt / .cer (text)', 'pem'], ['.cer / .der (binary)', 'der'], ['.key', 'key'], ['.csr', 'csr'], ['.p7b', 'p7'], ['.pfx / .p12', 'pfx'], ['.jks', 'jks']];
$('#ext', el).innerHTML = EXT.map(([t, k]) => `<button data-k="${k}">${t}</button>`).join('');
const show = k => { $('#fo', el).innerHTML = k ? `<p><b>${X[k][0]}.</b> ${X[k][1]} <a href="#convert">See the conversion recipes.</a></p>` : ''; };
$('#ext', el).onclick = e => { const b = e.target.closest('[data-k]'); if (b) { show(b.dataset.k); $$('#ext button', el).forEach(x => x.classList.toggle('sel', x === b)); } };
$('#fi', el).oninput = e => { const t = e.target.value;
  const k = !t.trim() ? '' : /BEGIN (NEW )?CERTIFICATE REQUEST/.test(t) ? 'csr' : /BEGIN PKCS7/.test(t) ? 'p7' : /BEGIN (ENCRYPTED |RSA |EC )?PRIVATE KEY/.test(t) ? 'key' : /BEGIN (TRUSTED )?CERTIFICATE/.test(t) ? 'pem' : /^MI/.test(t.trim()) ? 'pem' : 'der';
  show(k); if (k && /^MI/.test(t.trim()) && !/BEGIN/.test(t)) $('#fo', el).insertAdjacentHTML('beforeend', '<p class="warn">Base64 without BEGIN/END lines: add the header and footer lines, or the file is not valid PEM.</p>'); };
order($('#ord', el), ['Leaf (server) certificate', 'Its private key', 'Intermediate CA certificates, closest to the leaf first', 'Root CA certificate (if required)']);
});

module('convert', {
  group: 'Formats', docs: ['prepare', 'openssl'],
  plain: 'Whoever issues your certificates sends them in their own favourite format. A Windows CA usually sends a PFX, a public CA often sends a .crt plus a .p7b chain, a Java team sends a keystore. Each needs a few OpenSSL commands to become the PEM files Splunk wants.',
  words: '<b>Leaf</b>: your server\'s own certificate. <b>Chain</b> or <b>bundle</b>: the intermediate and root certificates. <b>Import password</b>: the password that protects a PFX.',
  learned: ['Split a PFX into leaf, key and chain', 'Extract a chain from a P7B', 'Build server.pem in the right order, without Windows encoding surprises']
}, add => {
const el = add('convert', 'What you will receive and how to convert it', `<h1>Turn what you received into Splunk files</h1><p class="lead">Pick what landed in your inbox. You get the commands, in order, ending with <code>idx1-server.pem</code> (for <code>serverCert</code>) and <code>ca-chain.pem</code> (for <code>sslRootCAPath</code>).</p>
<div class="card"><div class="row" id="src"></div><div id="rec" aria-live="polite"></div></div>
<h2>Who usually sends what</h2>${table(['Source', 'Usually sends', 'Watch out for'], [
 ['Windows AD Certificate Services', '.pfx with key (if the key was made on Windows), or .cer (DER or Base64) if you sent a CSR', 'The certificate template decides the EKUs. Ask for one with both Server and Client Authentication.'],
 ['Public CA (DigiCert, Sectigo, Let\'s Encrypt…)', 'Leaf .crt plus a chain or bundle file (.crt or .p7b)', 'Since 2025–2026 they no longer include clientAuth. Fine for Splunk Web only.'],
 ['Internal PKI team (OpenSSL, Vault, EJBCA…)', 'PEM leaf and PEM chain', 'Check the chain order and that the root is included.'],
 ['Java or middleware team', '.jks keystore', 'Needs the store password and the alias.']])}
<div class="callout"><b>OpenSSL 3 and old PFX files.</b> Splunk 10.x ships OpenSSL 3. PFX files from older Windows servers often use RC2-40 encryption, which OpenSSL 3 refuses with an "unsupported" error. Add <code>-legacy</code> to the <code>pkcs12</code> command, or re-export the PFX with AES-256 on the Windows side.</div>`);
const W = 'Windows tip: build the file with Get-Content and -Encoding ascii, never with Notepad "Unicode" or a byte-order mark:\n';
const R = {
 pfx: ['A .pfx or .p12 file', `# 1. The leaf certificate only
openssl pkcs12 -in idx1.pfx -clcerts -nokeys -out idx1-cert.pem
# 2. The intermediate and root certificates
openssl pkcs12 -in idx1.pfx -cacerts -nokeys -out ca-chain.pem
# 3. The private key, re-encrypted with a password you choose (use it as sslPassword)
openssl pkcs12 -in idx1.pfx -nocerts -out idx1-key.pem
#    add -legacy to each command if OpenSSL 3 says "unsupported"
# 4. Combine in Splunk's order
cat idx1-cert.pem idx1-key.pem ca-chain.pem > idx1-server.pem`, 'OpenSSL asks for the import password, then for a new PEM pass phrase for the key. Open <code>ca-chain.pem</code> and make sure the intermediate comes before the root; delete the "Bag Attributes" lines if you prefer a clean file.'],
 crtp7b: ['A .crt plus a .p7b chain', `# 1. Is the leaf text or binary? Text starts with -----BEGIN CERTIFICATE-----
openssl x509 -in idx1.crt -out idx1-cert.pem            # text
openssl x509 -inform der -in idx1.crt -out idx1-cert.pem # binary
# 2. Pull the certificates out of the p7b (add -inform der if it is binary)
openssl pkcs7 -print_certs -in chain.p7b -out ca-chain.pem
# 3. Your private key is the one you made with the CSR (idx1-key.pem)
cat idx1-cert.pem idx1-key.pem ca-chain.pem > idx1-server.pem`, '<code>-print_certs</code> also writes "subject=" and "issuer=" lines; they are harmless, and they show you the order. The p7b may also contain the leaf: remove it from <code>ca-chain.pem</code> so it is not listed twice.'],
 der: ['A single binary .cer or .der', `openssl x509 -inform der -in idx1.cer -out idx1-cert.pem
# repeat for each CA certificate, then:
cat intermediate.pem root.pem > ca-chain.pem
cat idx1-cert.pem idx1-key.pem ca-chain.pem > idx1-server.pem`, 'Windows "Base-64 encoded X.509 (.CER)" exports are already PEM: open them in a text editor to check.'],
 pemparts: ['Separate PEM files (cert, key, chain)', `# Check that the key belongs to the certificate: the two hashes must match
openssl x509 -in idx1-cert.pem -noout -pubkey | openssl sha256
openssl pkey -in idx1-key.pem -pubout | openssl sha256
cat idx1-cert.pem idx1-key.pem intermediate.pem root.pem > idx1-server.pem
cat intermediate.pem root.pem > ca-chain.pem`, 'This is already the right format; you only combine it.'],
 jks: ['A Java keystore (.jks)', `# 1. Convert to PKCS#12 with Java's keytool
keytool -importkeystore -srckeystore app.jks -srcalias idx1 \\
  -destkeystore idx1.p12 -deststoretype PKCS12
# 2. Then follow the PFX recipe with idx1.p12`, 'You need the keystore password and the alias (<code>keytool -list -keystore app.jks</code> shows the aliases).'],
 enc: ['I need to add or remove a key password', `# Encrypt an unencrypted key with AES-256 (then set sslPassword)
openssl pkey -in idx1-key.pem -aes256 -out idx1-key.enc.pem
# Remove the password (for tools that cannot take one)
openssl pkey -in idx1-key.enc.pem -out idx1-key.pem`, 'An unencrypted key must be protected by file permissions so only the Splunk user can read it.']
};
$('#src', el).innerHTML = Object.entries(R).map(([k, v]) => `<button data-k="${k}">${v[0]}</button>`).join('');
const pick = k => { $('#rec', el).innerHTML = code(R[k][1]) + `<p>${R[k][2]}</p><details><summary>On Windows (PowerShell) instead of cat</summary>${code(W + 'Get-Content idx1-cert.pem, idx1-key.pem, ca-chain.pem | Set-Content -Encoding ascii idx1-server.pem')}</details>`; $$('#src button', el).forEach(b => b.classList.toggle('sel', b.dataset.k === k)); };
$('#src', el).onclick = e => { const b = e.target.closest('[data-k]'); if (b) pick(b.dataset.k); }; pick('pfx');
});
