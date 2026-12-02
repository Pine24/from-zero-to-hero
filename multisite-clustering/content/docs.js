/* Official documentation links (Splunk Enterprise 10.4), referenced by key from each module. */
const DOCS = (() => {
  const base = 'https://help.splunk.com/en/splunk-enterprise/administer/manage-indexers-and-indexer-clusters/10.4/';
  const d = (label, path) => ({ label, url: base + path });
  const o = 'overview-of-indexer-clusters-and-index-replication/', c = 'deploy-and-configure-a-multisite-indexer-cluster/', m = 'manage-a-multisite-indexer-cluster/';
  return {
    about: d('Multisite indexer clusters', o + 'multisite-indexer-clusters'), arch: d('Multisite architecture', o + 'multisite-indexer-cluster-architecture'),
    overview: d('Multisite deployment overview', c + 'multisite-indexer-cluster-deployment-overview'),
    conf: d('Configure with server.conf', c + 'configure-multisite-indexer-clusters-with-server.conf'), cli: d('Configure with the CLI', c + 'configure-multisite-indexer-clusters-with-the-cli'),
    srf: d('Site replication factor', c + 'configure-the-site-replication-factor'), ssf: d('Site search factor', c + 'configure-the-site-search-factor'),
    affinity: d('Search affinity', c + 'implement-search-affinity-in-a-multisite-indexer-cluster'), migrate: d('Migrate single-site to multisite', c + 'migrate-an-indexer-cluster-from-single-site-to-multisite'),
    mfail: d('Manager site failure', m + 'handle-manager-site-failure'), restartidx: d('Restart indexing', m + 'restart-indexing-in-multisite-cluster-after-manager-restart-or-site-failure'),
    single: d('Convert to single-site', m + 'convert-a-multisite-indexer-cluster-to-single-site'), move: d('Move a peer to a new site', m + 'move-a-peer-to-a-new-site'),
    decom: d('Decommission a site', m + 'decommission-a-site-in-a-multisite-indexer-cluster'),
    disco: d('Indexer discovery', 'get-data-into-the-indexer-cluster/use-indexer-discovery-to-connect-forwarders-to-peer-nodes'),
    replace: d('Replace the manager node', 'configure-the-manager-node/replace-the-manager-node-on-the-indexer-cluster'),
    shc: { label: 'Search head clusters with indexer clusters', url: 'https://help.splunk.com/en/splunk-enterprise/administer/distributed-search/10.4/deploy-search-head-clustering/integrate-the-search-head-cluster-with-an-indexer-cluster' }
  };
})();
