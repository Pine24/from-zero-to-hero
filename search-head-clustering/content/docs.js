/* Official documentation links (Splunk Enterprise 10.4), referenced by key from each module. */
const DOCS = (() => {
  const base = 'https://help.splunk.com/en/splunk-enterprise/administer/distributed-search/10.4/';
  const d = (label, path) => ({ label, url: base + path });
  return {
    about: d('About search head clustering', 'overview-of-search-head-clustering/about-search-head-clustering'),
    arch: d('Architecture', 'overview-of-search-head-clustering/search-head-clustering-architecture'),
    req: d('System requirements', 'deploy-search-head-clustering/system-requirements-and-other-deployment-considerations-for-search-head-clusters'),
    dep: d('Deploy a search head cluster', 'deploy-search-head-clustering/deploy-a-search-head-cluster'),
    idx: d('Integrate with an indexer cluster', 'deploy-search-head-clustering/integrate-the-search-head-cluster-with-an-indexer-cluster'),
    peers: d('Connect to search peers', 'deploy-search-head-clustering/connect-the-search-heads-in-clusters-to-search-peers'),
    lb: d('Use a load balancer', 'deploy-search-head-clustering/use-a-load-balancer-with-search-head-clustering'),
    rf: d('Choose the replication factor', 'configure-search-head-clustering/choose-the-replication-factor-for-the-search-head-cluster'),
    push: d('Use the deployer', 'update-search-head-cluster-members/use-the-deployer-to-distribute-apps-and-configuration-updates'),
    add: d('Add a cluster member', 'manage-search-head-clustering/add-a-cluster-member'),
    remove: d('Remove a cluster member', 'manage-search-head-clustering/remove-a-cluster-member'),
    fail: d('Handle member failure', 'manage-search-head-clustering/handle-failure-of-a-search-head-cluster-member'),
    captaincy: d('Control captaincy', 'manage-search-head-clustering/control-captaincy'),
    restart: d('Restart the cluster', 'manage-search-head-clustering/restart-the-search-head-cluster'),
    stat: d('Static captain recovery', 'manage-search-head-clustering/use-static-captain-to-recover-from-loss-of-majority'),
    raft: d('Handle Raft issues', 'troubleshoot-search-head-clustering/handle-raft-issues'),
    mc: d('Monitoring console views', 'troubleshoot-search-head-clustering/use-the-monitoring-console-to-view-search-head-cluster-status-and-troubleshoot-issues')
  };
})();
