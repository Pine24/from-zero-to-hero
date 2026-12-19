/* Settings read by the shared course engine. */
window.COURSE = {
  key: 'tlsa',
  brand: 'TLS & Certificates',
  search: 'Search: PEM, mTLS, KV store, 9997…',
  facts: [[9, 'simulators, inspectors and builders'], [4, 'learning paths'], ['10.4', 'Splunk docs version checked']],
  paths: [
    ['New to certificates', 'Zero knowledge needed. What a certificate is and how TLS uses it.', ['why', 'basics', 'handshake', 'mtls', 'defaults', 'formats', 'quiz']],
    ['I have to secure a deployment', 'Make, convert, check and install certificates on every link.', ['formats', 'convert', 'create', 'check', 'where', 'map', 'forwarding', 'mgmt', 'clusters', 'web']],
    ['I am running a customer project', 'What to ask for, how to request, the rollout order, and sign-off.', ['engage', 'ask', 'kit', 'distribute', 'mixed', 'runbook', 'signoff']],
    ['I am upgrading to 9.4 or 10.x', 'The KV store check, the EKU change, TLS versions and the errors you will meet.', ['up94', 'ten', 'check', 'rotate', 'trouble', 'cheat']]
  ],
  pathIcons: ['what', 'install', 'runbook', 'trouble'],
  icons: {
    why: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z', basics: 'M4 5h16v12H4zM8 21h8M12 17v4M8 10h8M8 13h5',
    handshake: 'M3 12h7l2-3 2 6 2-3h5', mtls: 'M8 11a4 4 0 1 0 0-.1M16 11a4 4 0 1 0 0-.1M12 7v8', defaults: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v5M12 16h.01',
    formats: 'M6 3h9l4 4v14H6zM9 12h7M9 16h4', convert: 'M4 8h13l-3-3M20 16H7l3 3', create: 'M12 5v14M5 12h14',
    check: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5M8 11l2 2 4-4', where: 'M6 3h9l4 4v14H6zM9 9h2M9 13h7M9 17h7',
    map: 'M9 3h6v6H9zM3 15h6v6H3zM15 15h6v6h-6zM12 9v3M6 15v-3h12v3', forwarding: 'M3 6h8M3 12h12M3 18h8M15 7l6 5-6 5',
    mgmt: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3M12 19v3M4 7l2.5 1.5M17.5 15.5 20 17M4 17l2.5-1.5M17.5 8.5 20 7',
    clusters: 'M8 8h12v12H8zM4 16V4h12', web: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
    up94: 'M12 19V5M6 11l6-6 6 6', ten: 'M4 4h16v16H4zM9 9v6M13 9h3v6h-3z', rotate: 'M20 12a8 8 0 1 1-3-6.2M20 4v5h-5',
    engage: 'M4 6h16v12H4zM8 10h8M8 14h5', ask: 'M4 5h16v11H9l-5 4zM12 8v3M12 13h.01', kit: 'M4 8h16v12H4zM9 8V5h6v3M4 13h16',
    distribute: 'M12 3v6M12 9l-7 6M12 9l7 6M5 15v4M19 15v4M12 9v10', mixed: 'M4 12h6M14 12h6M10 8l4 8M7 5l-3 7 3 7M17 5l3 7-3 7',
    runbook: 'M5 4h14v16H5zM8 8l1.5 1.5L12 7M8 13l1.5 1.5L12 12M14 8h2M14 13h2', signoff: 'M4 18c3-6 5 2 8-2s3-6 6-4M4 21h16'
  }
};
