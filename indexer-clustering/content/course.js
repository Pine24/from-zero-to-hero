/* Settings read by the shared course engine. */
window.COURSE = {
  key: 'idxa',
  brand: 'Indexer Clustering',
  search: 'Search: bucket, replication, offline…',
  facts: [[3, 'simulators to break'], [3, 'learning paths'], ['10.4', 'Splunk docs version checked']],
  paths: [
    ['New to clustering', 'Zero knowledge needed. Start here.', ['what', 'arch', 'factors', 'buckets', 'indexing', 'search', 'failure', 'quiz']],
    ['I have to build one', 'From empty servers to data flowing in.', ['requirements', 'deploy', 'bundle', 'forwarders']],
    ['I run it in production', 'Maintenance, failures and tickets.', ['manager', 'offline', 'restart', 'rules', 'trouble', 'cheat']]
  ],
  pathIcons: ['what', 'install', 'trouble'],
  icons: {
    factors: 'M8 8h12v12H8zM4 16V4h12', buckets: 'M4 7h16l-2 13H6zM8 7V4h8v3', indexing: 'M3 12h12M11 7l5 5-5 5M20 4v16',
    search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5', failure: 'M12 3l9 16H3zM12 10v4M12 17h.01', manager: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
    deploy: 'M12 3v12M7 10l5 5 5-5M4 20h16', bundle: 'M4 20h16M12 16V4M7 9l5-5 5 5', forwarders: 'M3 6h8M3 12h12M3 18h8M15 7l6 5-6 5',
    offline: 'M12 3v8M7 6a8 8 0 1 0 10 0', restart: 'M20 12a8 8 0 1 1-3-6.2M20 4v5h-5'
  }
};
