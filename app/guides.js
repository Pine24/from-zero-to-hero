/* Learning guides shown on the landing page. To add one, put it in its own folder and add an entry here.
 * subject: id of the matching study module (adds a "Practise" button).
 * key/total: localStorage key and module count, used for the progress bar. */
window.SZH_GUIDES = [
  { id: "edge-processor", title: "Edge Processor Academy", href: "edge-processor/index.html", subject: "edge-processor",
    text: "Splunk Edge Processor from zero: animated data flows, simulators, setup, install, troubleshooting and removal.",
    tags: ["No experience needed", "Cloud + Enterprise", "Interactive"], key: "epa", total: 21 },
  { id: "shc", title: "Search Head Clustering Academy", href: "search-head-clustering/index.html", subject: "shc",
    text: "Search head clusters from zero: captain elections, majority, replication, the deployer, operations and recovery.",
    tags: ["No experience needed", "Enterprise", "Interactive"], key: "shca", total: 18 },
  { id: "idxc", title: "Indexer Clustering Academy", href: "indexer-clustering/index.html", subject: "idxc",
    text: "Indexer clusters from zero: replication and search factors, buckets, failure repair, deployment, forwarders and maintenance.",
    tags: ["No experience needed", "Enterprise", "Interactive"], key: "idxa", total: 19 },
  { id: "msc", title: "Multisite Clustering Academy", href: "multisite-clustering/index.html", subject: "msc",
    text: "Indexer clusters across data centres: site factors, search affinity, site failure, configuration and migration.",
    tags: ["After indexer clustering", "Enterprise", "Interactive"], key: "msca", total: 17 },
  { id: "tls", title: "TLS & Certificates Academy", href: "tls-certificates/index.html", subject: "tls",
    text: "Certificates from zero: TLS and mTLS, file formats and conversions, a certificate inspector, securing every Splunk link, a customer rollout runbook with a mixed-state simulator, and the 9.4 and 10.x changes.",
    tags: ["No experience needed", "Enterprise", "Interactive"], key: "tlsa", total: 29 }
];
