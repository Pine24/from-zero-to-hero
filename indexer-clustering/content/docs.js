/* Official documentation links (Splunk Enterprise 10.4), referenced by key from each module. */
const DOCS = (() => {
  const base = 'https://help.splunk.com/en/splunk-enterprise/administer/manage-indexers-and-indexer-clusters/10.4/';
  const d = (label, path) => ({ label, url: base + path });
  const o = 'overview-of-indexer-clusters-and-index-replication/', h = 'how-indexer-clusters-work/', p = 'deploy-the-indexer-cluster/', c = 'configure-the-peers/', m = 'manage-the-indexer-cluster/', f = 'get-data-into-the-indexer-cluster/', t = 'troubleshoot-indexers-and-clusters-of-indexers/';
  return {
    about: d('About indexer clusters', o + 'about-indexer-clusters-and-index-replication'),
    arch: d('Basic architecture', o + 'the-basics-of-indexer-cluster-architecture'),
    rf: d('Replication factor', h + 'replication-factor'), sf: d('Search factor', h + 'search-factor'),
    buckets: d('Buckets and clusters', h + 'buckets-and-indexer-clusters'), states: d('Cluster states', h + 'indexer-cluster-states'),
    indexing: d('How clustered indexing works', h + 'how-clustered-indexing-works'), search: d('How search works', h + 'how-search-works-in-an-indexer-cluster'),
    down: d('When a peer goes down', h + 'what-happens-when-a-peer-node-goes-down'), up: d('When a peer comes back', h + 'what-happens-when-a-peer-node-comes-back-up'),
    mdown: d('When the manager goes down', h + 'what-happens-when-the-manager-node-goes-down'),
    req: d('System requirements', p + 'system-requirements-and-other-deployment-considerations-for-indexer-clusters'),
    overview: d('Deployment overview', p + 'indexer-cluster-deployment-overview'), en: d('Enable the manager node', p + 'enable-the-indexer-cluster-manager-node'),
    peers: d('Enable the peer nodes', p + 'enable-the-peer-nodes'), sh: d('Enable the search head', p + 'enable-the-search-head'),
    fwdm: d('Forward manager data to indexers', p + 'best-practice-forward-manager-node-data-to-the-indexer-layer'),
    migrate: d('Migrate existing indexers', p + 'migrate-non-clustered-indexers-to-a-clustered-environment'),
    common: d('Common peer configurations', c + 'manage-common-configurations-across-all-peers'), idx: d('Configure peer indexes', c + 'configure-the-peer-indexes-in-an-indexer-cluster'),
    bundle: d('Update configurations and apps', c + 'update-common-peer-configurations-and-apps'),
    fwd: d('Use forwarders', f + 'use-forwarders-to-get-data-into-the-indexer-cluster'), disco: d('Indexer discovery', f + 'use-indexer-discovery-to-connect-forwarders-to-peer-nodes'),
    offline: d('Take a peer offline', m + 'take-a-peer-offline'), maint: d('Maintenance mode', m + 'use-maintenance-mode'),
    restart: d('Rolling restart', m + 'perform-a-rolling-restart-of-an-indexer-cluster'), rebalance: d('Rebalance the cluster', m + 'rebalance-the-indexer-cluster'),
    excess: d('Remove excess copies', m + 'remove-excess-bucket-copies-from-the-indexer-cluster'), forget: d('Remove a peer from the list', m + 'remove-a-peer-from-the-manager-nodes-list'),
    replace: d('Replace the manager node', 'configure-the-manager-node/replace-the-manager-node-on-the-indexer-cluster'),
    redundancy: d('Manager redundancy', 'configure-the-manager-node/implement-cluster-manager-redundancy'),
    dash: d('Manager node dashboard', 'view-indexer-cluster-status/view-the-manager-node-dashboard'),
    repl: d('Bucket replication issues', t + 'bucket-replication-issues'), bundleerr: d('Bundle issues', t + 'configuration-bundle-issues')
  };
})();
