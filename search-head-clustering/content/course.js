/* Settings read by the shared course engine. */
window.COURSE = {
  key: 'shca',
  brand: 'SH Clustering',
  search: 'Search: captain, deployer, majority…',
  facts: [[3, 'simulators to break'], [3, 'learning paths'], ['10.4', 'Splunk docs version checked']],
  paths: [
    ['New to clustering', 'Zero knowledge needed. Start here.', ['what', 'arch', 'captain', 'quorum', 'artifacts', 'config', 'quiz']],
    ['I have to build one', 'From empty servers to a working cluster.', ['requirements', 'deploy', 'connect', 'deployer']],
    ['I run it in production', 'Changes, failures and tickets.', ['members', 'operate', 'recovery', 'rules', 'trouble', 'cheat']]
  ],
  pathIcons: ['what', 'install', 'trouble'],
  icons: {
    captain: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
    quorum: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20a6 6 0 0 1 12 0M16 11l2 2 4-4',
    artifacts: 'M8 8h12v12H8zM4 16V4h12', config: 'M4 7h11l-3-3M20 17H9l3 3', deploy: 'M12 3v12M7 10l5 5 5-5M4 20h16',
    connect: 'M3 12h12M11 7l5 5-5 5M20 4v16', deployer: 'M4 20h16M12 16V4M7 9l5-5 5 5', members: 'M12 5v14M5 12h14',
    operate: 'M20 12a8 8 0 1 1-3-6.2M20 4v5h-5', recovery: 'M12 3l9 16H3zM12 10v4M12 17h.01'
  }
};
