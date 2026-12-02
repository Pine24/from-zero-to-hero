/* Settings read by the shared course engine. */
window.COURSE = {
  key: 'msca',
  brand: 'Multisite Clustering',
  search: 'Search: site factor, affinity, migrate…',
  facts: [[3, 'calculators and simulators'], [3, 'learning paths'], ['10.4', 'Splunk docs version checked']],
  paths: [
    ['New to multisite', 'Know single-site clustering first, then start here.', ['what', 'arch', 'srf', 'affinity', 'sitefail', 'quiz']],
    ['I have to build or migrate', 'Configure sites and move an existing cluster.', ['plan', 'configure', 'forwarders', 'migrate']],
    ['I run it in production', 'Site failures, changes and tickets.', ['sitefail', 'manager', 'shc', 'change', 'rules', 'trouble', 'cheat']]
  ],
  pathIcons: ['what', 'install', 'trouble'],
  icons: {
    srf: 'M8 8h12v12H8zM4 16V4h12', affinity: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5', sitefail: 'M12 3l9 16H3zM12 10v4M12 17h.01',
    manager: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z', plan: 'M5 4h14v16H5zM9 9h6M9 13h6', configure: 'M12 3v12M7 10l5 5 5-5M4 20h16',
    forwarders: 'M3 6h8M3 12h12M3 18h8M15 7l6 5-6 5', migrate: 'M3 12h12M11 7l5 5-5 5M20 4v16', shc: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20a6 6 0 0 1 12 0M16 11l2 2 4-4', change: 'M20 12a8 8 0 1 1-3-6.2M20 4v5h-5'
  }
};
