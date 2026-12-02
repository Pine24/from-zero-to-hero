/* Multisite indexer clustering practice module. Written from the lessons in ../multisite-clustering/.
 * Format: `code`, **bold**; cloze cards use [[answer|alternative]]; quiz `a` is an index or an array of indexes. */
window.SZH_MODULES = window.SZH_MODULES || {};
window.SZH_MODULES["msc"] = {
  id: "msc",
  title: "Multisite Clustering",
  short: "Multisite",
  version: "10.4",
  accent: "#3F7FB5",
  icon: "server",
  blurb: "Sites, site factors, search affinity and site failure. New to it? Take the interactive course first, then come back here to make it stick.",
  course: { href: "multisite-clustering/index.html", key: "msca", total: 17, title: "Interactive course: Multisite Clustering Academy",
    text: "A site factor decoder, a site failure simulator, configuration builders and links to the official documentation." },

  topics: [
    { id: "msc-basics", title: "Sites and site factors", tag: "Understand",
      summary: "Where copies go and why.",
      notes: [
        { h: "Why", b: ["**Disaster recovery**: copies on other sites.", "**Search affinity**: searches stay local."] },
        { h: "Factors", b: ["`site_replication_factor = origin:2,total:3`", "`site_search_factor = origin:1,total:2`", "`origin` and `total` are required; named sites are optional."] },
        { h: "Affinity", b: ["Needs a searchable copy and a search head on the site.", "`site0` on a search head turns it off."] }
      ],
      cards: [
        { q: "What is the origin site?", a: "The site where the data first entered the cluster." },
        { q: "Is a non-explicit site guaranteed copies?", a: "Only when it is the origin site." },
        { c: "The special value that disables search affinity is [[site0]]." },
        { c: "In a site factor the two required values are origin and [[total]]." }
      ],
      quiz: [
        { q: "origin:2,total:3 on two sites: how many copies on the non-origin site?", o: ["1", "2", "3"], a: 0, e: "Total minus origin." },
        { q: "Which are needed for affinity? (Select all that apply)", o: ["A searchable copy on the site", "A search head on the site", "A manager on the site"], a: [0, 1], e: "One manager serves all sites." }
      ],
      pairs: [["origin", "Copies where data arrives"], ["total", "Copies in the whole cluster"], ["site0", "Affinity off"], ["Explicit site", "Named in the factor"]]
    },
    { id: "msc-build", title: "Configure and migrate", tag: "Build",
      summary: "Site on every node, multisite on the manager and search heads.",
      notes: [
        { h: "Configure", b: ["Every node sets `site`.", "Manager and search heads set `multisite = true`.", "The manager lists `available_sites` and both site factors."] },
        { h: "Migrate", b: ["Keep the single-site factors, use maintenance mode, then set each node's site.", "Legacy buckets stay single-site unless `constrain_singlesite_buckets = false`."] }
      ],
      cards: [
        { q: "Which setting lists the sites?", a: "`available_sites` on the manager." },
        { q: "What does site on a discovery-using forwarder do?", a: "It sends data to peers on that site." },
        { c: "Sites are numbered site1 to site[[63]]." }
      ],
      quiz: [
        { q: "During migration the old replication_factor should be…", o: ["Removed", "Kept", "Set to 0"], a: 1, e: "It handles legacy buckets." },
        { q: "Where is site_replication_factor set?", o: ["On every peer", "On the manager", "On forwarders"], a: 1, e: "It is cluster-wide." }
      ],
      pairs: [["multisite = true", "Switches the mode on"], ["available_sites", "List of sites"], ["maintenance mode", "Pauses fixup"], ["Legacy bucket", "Made before migration"]]
    },
    { id: "msc-operate", title: "Failure and change", tag: "Operate",
      summary: "Losing a site, the manager and reshaping the cluster.",
      notes: [
        { h: "Manager site lost", b: ["Bring up a standby on another site and run `splunk set indexing-ready` if indexing is blocked."] },
        { h: "Changes", b: ["A moved peer is wiped and rejoins as new.", "Decommission a site only from a complete cluster with copies elsewhere."] }
      ],
      cards: [
        { q: "What must exist before the manager site fails?", a: "A standby manager prepared on another site." },
        { q: "What does site_mappings handle?", a: "Data that originated on a decommissioned site." },
        { c: "To unblock indexing run splunk set [[indexing-ready]]." }
      ],
      quiz: [
        { q: "Site2 fails while the manager on site1 stays up. Indexing…", o: ["Continues", "Stops until site2 returns"], a: 0, e: "The manager only runs the start-up check when it starts." },
        { q: "Converting to single-site needs…", o: ["All nodes stopped", "Only the peers restarted"], a: 0, e: "Stop everything, edit, then start." }
      ],
      pairs: [["Standby manager", "Spare on another site"], ["indexing-ready", "Unblocks indexing"], ["Decommission", "Retire a site"], ["Reserve copy", "Owed, not yet placed"]]
    }
  ],

  sequences: [
    { id: "msc-seq-migrate", title: "Migrate to multisite", topic: "msc-build", prompt: "Order the migration.",
      items: ["Configure the manager for multisite and restart", "Enable maintenance mode", "Set the site on each peer", "Set the site on each search head", "Disable maintenance mode"] },
    { id: "msc-seq-mgr", title: "Recover from losing the manager site", topic: "msc-operate", prompt: "Order the recovery.",
      items: ["Have a standby ready beforehand", "Bring up the standby", "Point nodes to it", "Run splunk set indexing-ready"] }
  ],

  drills: [
    { id: "msc-inc-site", topic: "msc-operate", sev: "P1", title: "The primary data centre is dark",
      story: "Site1, which hosts the manager, has lost power. Site2 is healthy.",
      steps: [
        { q: "What do you do first?", o: ["Bring up the standby manager on site2", "Decommission site1", "Reinstall site2 peers"], a: 0, e: "Something must coordinate." },
        { q: "The new manager is up but nothing indexes.", o: ["Run splunk set indexing-ready", "Rebalance data", "Wait for site1"], a: 0, e: "The start-up check cannot be met." },
        { q: "Site1 returns. What next?", o: ["Point its peers to the new manager", "Wipe them", "Add a third site"], a: 0, e: "They still know the old address." }
      ],
      debrief: "Prepare the standby manager and the way nodes find it before you need them." },
    { id: "msc-inc-wan", topic: "msc-basics", sev: "P3", title: "The link bill jumped",
      story: "Users on site2 search all day and traffic between sites is very high.",
      steps: [
        { q: "What do you check?", o: ["The search head's site and the site search factor", "Forwarder passwords", "The web port"], a: 0, e: "Affinity depends on both." },
        { q: "The search head has site0. What now?", o: ["Set it to site2", "Add another manager", "Lower total to 1"], a: 0, e: "site0 disables affinity." }
      ],
      debrief: "Affinity needs a local searchable copy and a search head that knows its site." }
  ]
};
