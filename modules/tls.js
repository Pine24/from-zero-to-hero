/* TLS and certificates practice module. Written from the lessons in ../tls-certificates/.
 * Format: `code`, **bold**; cloze cards use [[answer|alternative]]; quiz `a` is an index or an array of indexes. */
window.SZH_MODULES = window.SZH_MODULES || {};
window.SZH_MODULES["tls"] = {
  id: "tls",
  title: "TLS & Certificates",
  short: "TLS & Certs",
  version: "10.4",
  accent: "#B5862A",
  icon: "lock",
  blurb: "Certificates, TLS and mTLS between Splunk components, file formats, conversions, and the 9.4 and 10.x changes. New to it? Take the interactive course first, then come back here to make it stick.",
  course: { href: "tls-certificates/index.html", key: "tlsa", total: 29, title: "Interactive course: TLS & Certificates Academy",
    text: "A handshake walkthrough, a format identifier, conversion recipes, a certificate inspector, a deployment link map, a customer request builder, a mixed-state simulator, a rollout runbook and links to the official documentation." },

  topics: [
    { id: "tls-basics", title: "Certificates, TLS and mTLS", tag: "Understand",
      summary: "Keys, chains, EKUs and who checks whom.",
      notes: [
        { h: "Three gains", b: ["**Privacy**, **integrity**, **identity**.", "Encrypted with default certificates is not the same as authenticated."] },
        { h: "Chain", b: ["Root CA → intermediate → leaf.", "The checking side needs the CA chain in its trust store: `sslRootCAPath`."] },
        { h: "mTLS", b: ["Both sides present certificates.", "Server side: `requireClientCert = true`.", "The client certificate needs the `clientAuth` EKU."] }
      ],
      cards: [
        { q: "What does the SAN hold?", a: "The DNS names and IP addresses the certificate is valid for." },
        { q: "Which EKU values does the KV store need from 9.4?", a: "Both `serverAuth` and `clientAuth` (or no EKU restriction)." },
        { q: "Why are Splunk's default certificates not enough for production?", a: "Every installer ships the same root CA, and they carry no real host names, so they cannot prove identity." },
        { c: "The Splunk setting for the trust store is [[sslRootCAPath]]." },
        { c: "Mutual TLS means the [[client]] also presents a certificate." }
      ],
      quiz: [
        { q: "Which links are encrypted by default in Splunk Enterprise? (Select all that apply)", o: ["Management port 8089", "Forwarding on 9997", "KV store 8191", "Splunk Web 8000"], a: [0, 2], e: "9997 and 8000 need configuration." },
        { q: "What does pass4SymmKey provide?", o: ["Encryption", "A shared secret proving membership", "Certificate signing"], a: 1, e: "Encryption comes from TLS." }
      ],
      pairs: [["serverAuth", "May act as a TLS server"], ["clientAuth", "May act as a TLS client"], ["SAN", "Valid names"], ["Root CA", "Top of the chain"], ["Leaf", "One server's certificate"]]
    },
    { id: "tls-formats", title: "Formats, creation and checks", tag: "Build",
      summary: "PEM in the right order, conversions and OpenSSL checks.",
      notes: [
        { h: "Splunk wants PEM", b: ["serverCert order: leaf, key, intermediates, root.", "Trust store: CA certificates only."] },
        { h: "Conversions", b: ["PFX: `openssl pkcs12` with `-clcerts -nokeys`, `-cacerts -nokeys`, `-nocerts`.", "P7B: `openssl pkcs7 -print_certs`.", "DER: `openssl x509 -inform der`.", "OpenSSL 3 and old PFX: add `-legacy`."] },
        { h: "Checks", b: ["`openssl x509 -noout -text` and `-purpose`.", "`openssl verify -x509_strict -CAfile`.", "`openssl s_client -connect host:port`."] }
      ],
      cards: [
        { q: "Which file format never contains a private key?", a: "PKCS#7 (.p7b)." },
        { q: "How do you prove a key belongs to a certificate?", a: "Compare the SHA-256 of `x509 -pubkey` with that of `pkey -pubout`." },
        { q: "Which -extfile options copy SAN and EKU when signing?", a: "`-extfile host.cnf -extensions v3_req`." },
        { c: "A .pfx file is a [[PKCS#12|PKCS12]] bundle." },
        { c: "To test whether a certificate expires in 30 days use -checkend [[2592000]]." }
      ],
      quiz: [
        { q: "A .cer file starts with binary garbage. What is it most likely?", o: ["DER", "PEM", "A CSR"], a: 0, e: "PEM is text with BEGIN lines." },
        { q: "What goes directly after the leaf in a Splunk server file?", o: ["The root CA", "Its private key", "The CSR"], a: 1, e: "Leaf, key, then chain." }
      ],
      pairs: [[".pfx", "Key + certs, password"], [".p7b", "Certificates only"], [".der", "Binary single certificate"], [".csr", "Request to a CA"], [".pem", "Base64 text"]]
    },
    { id: "tls-links", title: "Securing each link", tag: "Configure",
      summary: "Forwarding, 8089, clusters, Splunk Web and HEC.",
      notes: [
        { h: "Forwarding", b: ["Indexer: `[splunktcp-ssl:9997]` + `[SSL] serverCert`; mTLS with `requireClientCert`.", "Forwarder: `clientCert`, `sslVerifyServerCert`, `sslVerifyServerName`."] },
        { h: "8089", b: ["One `[sslConfig]` covers DS, deployer, manager, license manager and search.", "Roll out with a trust store holding old and new CA."] },
        { h: "Clusters and web", b: ["`[replication_port-ssl://9887]` on all peers at once.", "Splunk Web: `web.conf` with `serverCert` and `privKeyPath`.", "HEC: `[http]` in splunk_httpinput."] }
      ],
      cards: [
        { q: "Which file holds the forwarder's client certificate setting?", a: "`outputs.conf`, `clientCert` in the tcpout group." },
        { q: "Which settings do not work between deployment server and clients?", a: "`sslCommonNameToCheck` and `sslAltNameToCheck`." },
        { c: "Splunk Web keeps its key in a separate file set by [[privKeyPath]]." },
        { c: "Encrypted bucket replication uses the [[replication_port-ssl]] stanza." }
      ],
      quiz: [
        { q: "Which certificate is fine for Splunk Web but not for the KV store?", o: ["serverAuth only", "serverAuth + clientAuth"], a: 0, e: "Browsers only need serverAuth." },
        { q: "What should you do before turning on sslVerifyServerCert everywhere?", o: ["Give every server a trusted certificate", "Remove all certificates", "Turn off the KV store"], a: 0, e: "Otherwise servers on default certificates are refused." }
      ],
      pairs: [["requireClientCert", "Demand a client certificate"], ["sslVerifyServerName", "Check host name"], ["enableSplunkWebSSL", "HTTPS for Splunk Web"], ["splunktcp-ssl", "TLS forwarding input"]]
    },
    { id: "tls-upgrade", title: "9.4, 10.x and operations", tag: "Operate",
      summary: "The KV store check, the EKU change, TLS versions, expiry and errors.",
      notes: [
        { h: "9.4", b: ["KV store server 7.0: CA check on itself and peers.", "Full chain, nothing expired, both EKUs. Default certificates need no action."] },
        { h: "10.x", b: ["10.0: OpenSSL 3, mTLS on ten connection types.", "10.4: `tls1.2,tls1.3` by default, TLS 1.0/1.1 off, `deprecatedTlsVersionSupport` to bring them back."] },
        { h: "Errors", b: ["unknown ca: the other side does not trust you.", "wrong version number: TLS meets plain text.", "bad decrypt: wrong sslPassword."] }
      ],
      cards: [
        { q: "What happened at public CAs in 2025–2026?", a: "They stopped including the clientAuth EKU in server certificates, then stopped issuing clientAuth public certificates." },
        { q: "What does \"tlsv1 alert unknown ca\" mean?", a: "The other side does not trust your certificate's CA." },
        { c: "TLS 1.0 and 1.1 are off by default from Splunk [[10.4]]." },
        { c: "Splunk 10.x replaces OpenSSL 1.0.2 with OpenSSL [[3|3.0]]." }
      ],
      quiz: [
        { q: "KV store fails after a 9.4 upgrade with company certificates. First check?", o: ["EKUs and strict chain", "License usage", "Disk space"], a: 0, e: "That is what the 9.4 check tests." },
        { q: "Which message points to a wrong key password?", o: ["bad decrypt", "unknown ca", "no shared cipher"], a: 0, e: "Fix sslPassword." }
      ],
      pairs: [["bad decrypt", "Wrong key password"], ["wrong version number", "TLS meets plain text"], ["unknown ca", "Peer does not trust your CA"], ["certificate has expired", "Renew"]]
    },
    { id: "tls-project", title: "Customer project", tag: "Deliver",
      summary: "What to ask for, the trust bridge, rollout order and sign-off.",
      notes: [
        { h: "Ask once, precisely", b: ["PEM files, full chain, one certificate per host.", "EKU: serverAuth **and** clientAuth. SAN: every name Splunk dials.", "CSRs generated on each host; never private keys by email."] },
        { h: "Trust before identity", b: ["Members need to **trust each other's CA**, not share a certificate.", "Phase 1: every server trusts old + new CA.", "Then swap certificates one server at a time."] },
        { h: "Order", b: ["Management servers → manager node → peers → SHC members (captain last) → HFs → forwarding on a new port → replication → verification → mTLS → remove old CA."] }
      ],
      cards: [
        { q: "Why does one indexer with a new certificate break things when verification is on?", a: "Every client that checks it does not trust the new CA yet, and if its own trust store holds only the new CA it refuses everyone else." },
        { q: "Which link breaks even with verification off when one SHC member changes CA?", a: "The KV store between members: they always check each other." },
        { q: "Why add a second forwarding port such as 9998?", a: "So forwarders can move to TLS in batches while the plain port still works." },
        { q: "Why keep [sslConfig] in system/local instead of the cluster bundle?", a: "A mistake then breaks one server, not every peer at once." },
        { c: "Before swapping any certificate, build the trust [[bridge]]: old and new CA in every trust store." }
      ],
      quiz: [
        { q: "What must SHC members have in common for TLS?", o: ["The same certificate", "Trust in each other's CA", "The same host name"], a: 1, e: "Each member has its own certificate." },
        { q: "Which comes last in the rollout?", o: ["Removing the old CA", "The trust bridge", "Manager node certificate"], a: 0, e: "Only safe when nothing presents an old certificate." },
        { q: "Which servers also need outputs.conf TLS changes? (Select all that apply)", o: ["Search heads", "Manager node", "Deployment server", "Browsers"], a: [0, 1, 2], e: "Every Splunk server forwards its _internal logs." }
      ],
      pairs: [["Trust bridge", "Old + new CA everywhere"], ["Captain last", "SHC member order"], ["Port 9998", "TLS forwarding beside 9997"], ["Request kit", "One config and CSR per host"], ["Sign-off", "Tested link by link"]]
    }
  ],

  sequences: [
    { id: "tls-seq-file", title: "Build a Splunk server certificate file", topic: "tls-formats", prompt: "Order the blocks in serverCert.",
      items: ["Leaf certificate", "Its private key", "Intermediate CA", "Root CA"] },
    { id: "tls-seq-rollout", title: "Roll out verification on 8089", topic: "tls-links", prompt: "Order the rollout.",
      items: ["Build a trust store with old and new CA", "Install new certificates server by server", "Check each server with s_client", "Turn on sslVerifyServerCert and sslVerifyServerName", "Remove the old CA from the trust store"] },
    { id: "tls-seq-mtls", title: "The mTLS handshake", topic: "tls-basics", prompt: "Order the handshake.",
      items: ["Client hello", "Server sends its certificate and asks for the client's", "Client checks the server certificate", "Client sends its certificate", "Server checks the client certificate", "Encrypted data flows"] },
    { id: "tls-seq-runbook", title: "Customer certificate rollout", topic: "tls-project", prompt: "Order the phases.",
      items: ["Baseline and backup", "Trust bridge on every server", "Management servers", "Manager node", "Indexer peers", "Search head members, captain last", "Forwarding on a TLS port", "Turn on verification", "Remove the old CA"] }
  ],

  drills: [
    { id: "tls-inc-kv", topic: "tls-upgrade", sev: "P1", title: "The KV store is down after the 9.4 upgrade",
      story: "You upgraded a search head cluster from 9.3 to 9.4. Enterprise Security shows errors and the KV store status is failed. The certificates come from your company CA.",
      steps: [
        { q: "What do you check first?", o: ["The KV store certificate's EKUs and chain", "The license", "Index sizes"], a: 0, e: "The 9.4 check needs both EKUs and a full chain." },
        { q: "-purpose shows SSL client : No. What now?", o: ["Reissue with serverAuth and clientAuth", "Turn off TLS on 8191", "Restart the captain"], a: 0, e: "The leaf needs clientAuth." },
        { q: "After reissuing, verify -x509_strict fails with unable to get local issuer.", o: ["Add the intermediate and root to sslRootCAPath", "Use the default certificates", "Lower sslVersions"], a: 0, e: "The trust store needs the full issuer chain." }
      ],
      debrief: "Run the four KV store checks on every member before the upgrade, not after." },
    { id: "tls-inc-fwd", topic: "tls-links", sev: "P2", title: "Forwarders went quiet after a renewal",
      story: "The indexer certificates were renewed by a public CA yesterday. Today half the forwarders send nothing.",
      steps: [
        { q: "What do you compare between the old and new certificate?", o: ["Issuer chain and EKUs", "File size", "File name"], a: 0, e: "A new intermediate or a missing clientAuth breaks things." },
        { q: "The forwarders log unable to get local issuer certificate.", o: ["Add the new intermediate to their trust store", "Remove sslRootCAPath", "Disable forwarding"], a: 0, e: "They cannot build the new chain." },
        { q: "How do you stop this happening again?", o: ["Use an internal CA for Splunk-to-Splunk traffic and monitor expiry", "Never renew", "Turn off verification"], a: 0, e: "Public CAs change chains and EKUs on their own schedule." }
      ],
      debrief: "Keep public certificates for browsers and HEC senders; use an internal CA between Splunk components." },
    { id: "tls-inc-mid", topic: "tls-project", sev: "P1", title: "Half-way through the rollout, an indexer is isolated",
      story: "You installed the customer certificate on idx1 and pointed its sslRootCAPath at the customer chain only. Verification is already on. Searches skip idx1 and it left the cluster.",
      steps: [
        { q: "What is the root cause?", o: ["Nobody trusts the new CA yet, and idx1 trusts only the new CA", "The license expired", "The certificate is PEM"], a: 0, e: "A mixed state without a trust bridge." },
        { q: "Fastest safe recovery?", o: ["Restore idx1's previous server.conf and server.pem, restart it", "Turn off TLS everywhere", "Rebuild the cluster"], a: 0, e: "Every phase rolls back by restoring the previous files." },
        { q: "What do you do before trying again?", o: ["Deploy old + new CA to every trust store first", "Ask for a wildcard certificate", "Disable the KV store"], a: 0, e: "Trust before identity." }
      ],
      debrief: "Bridge trust on every server before any server changes its certificate." }
  ]
};
