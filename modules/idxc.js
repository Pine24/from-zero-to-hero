/* Indexer clustering practice module. Written from the lessons in ../indexer-clustering/.
 * Format: `code`, **bold**; cloze cards use [[answer|alternative]]; quiz `a` is an index or an array of indexes. */
window.SZH_MODULES = window.SZH_MODULES || {};
window.SZH_MODULES["idxc"] = {
  id: "idxc",
  title: "Indexer Clustering",
  short: "Indexer Clustering",
  version: "10.4",
  accent: "#7A8F2A",
  icon: "db",
  blurb: "Copies of your data, failure and repair, deployment and care. New to it? Take the interactive course first, then come back here to make it stick.",
  course: { href: "indexer-clustering/index.html", key: "idxa", total: 19, title: "Interactive course: Indexer Clustering Academy",
    text: "Starts from zero. Failure and sizing simulators, command builders and links to the official documentation." },

  topics: [
    { id: "idxc-basics", title: "Parts, factors and buckets", tag: "Understand",
      summary: "A manager, several peers and several copies of every bucket.",
      notes: [
        { h: "The parts", b: ["One **manager node** coordinates and indexes no outside data.", "**Peer nodes** receive, index, replicate and search.", "One or more **search heads** query the peers; **forwarders** send data."] },
        { h: "Factors", b: ["**Replication factor** (default `3`) is the number of copies; you can lose RF − 1 peers.", "**Search factor** (default `2`) is the number of searchable copies."] },
        { h: "Health", b: ["**Valid**: every bucket has a primary copy.", "**Complete**: RF and SF are fully met."] }
      ],
      cards: [
        { q: "What does a primary copy do?", a: "It is the one copy of a bucket that answers searches." },
        { q: "What is in a non-searchable copy?", a: "The rawdata only, without index files." },
        { c: "The default replication factor is [[3|three]] and the default search factor is [[2|two]]." },
        { q: "Minimum instances for RF 3?", a: "5: three peers, a manager and a search head." }
      ],
      quiz: [
        { q: "Which are manager duties? (Select all that apply)", o: ["Choosing replication targets", "Distributing the configuration bundle", "Indexing forwarder data"], a: [0, 1], e: "The manager indexes no outside data." },
        { q: "RF 4: how many peer failures without data loss?", o: ["2", "3", "4"], a: 1, e: "RF minus one." },
        { q: "A valid cluster is always complete.", o: ["True", "False"], a: 1, e: "It is the other way round." }
      ],
      pairs: [["Manager node", "Coordinates the cluster"], ["Peer node", "Clustered indexer"], ["Primary", "Copy that answers searches"], ["Valid", "Every bucket has a primary"], ["Complete", "All copies exist"]]
    },
    { id: "idxc-failure", title: "Failure and recovery", tag: "Understand",
      summary: "Primaries move first, copies are rebuilt afterwards.",
      notes: [
        { h: "A peer goes down", b: ["The manager reassigns primaries, then runs **bucket fixing**.", "A peer that returns within `restart_timeout` (60 seconds by default) avoids rebuilding."] },
        { h: "The manager goes down", b: ["Indexing and searching continue for a while, but nothing can be repaired."] }
      ],
      cards: [
        { q: "What is bucket fixing?", a: "Repair work that restores primaries, searchable copies and total copies." },
        { q: "How does a search head cope while the manager is down?", a: "It uses the last generation ID it received." },
        { c: "A numbered snapshot of which copies are primary is called a [[generation]]." }
      ],
      quiz: [
        { q: "What is restored first after a peer fails?", o: ["Primaries", "All copies", "Disk balance"], a: 0, e: "This returns the cluster to valid." },
        { q: "RF 3, three peers, one down. Can it become complete?", o: ["Yes", "No"], a: 1, e: "At least RF peers must be up." }
      ],
      pairs: [["Bucket fixing", "Repairing copies"], ["Generation", "Snapshot of primaries"], ["restart_timeout", "Grace period for a restart"], ["Excess copy", "More copies than needed"]]
    },
    { id: "idxc-build", title: "Deploy and feed it", tag: "Build",
      summary: "Manager first, then peers, search head, indexes and forwarders.",
      notes: [
        { h: "Order", b: ["Enable the manager, then at least RF peers, then search heads.", "All nodes share the same `pass4SymmKey`."] },
        { h: "Configuration", b: ["Shared files go in `etc/manager-apps` and are sent with `splunk apply cluster-bundle`.", "New indexes need `repFactor = auto`."] },
        { h: "Data", b: ["Load-balance forwarders; use `useACK = true` to avoid loss; consider **indexer discovery**."] }
      ],
      cards: [
        { c: "To replicate a new index set repFactor = [[auto]]." },
        { q: "Which command pushes shared configuration to peers?", a: "`splunk apply cluster-bundle` on the manager." },
        { q: "Which mode does a clustered indexer use in edit cluster-config?", a: "`-mode peer`" },
        { c: "Indexer acknowledgment is turned on with [[useACK]] in outputs.conf." }
      ],
      quiz: [
        { q: "Which version rule applies?", o: ["Peers newer than the manager", "Manager same or newer than peers and search heads", "Any mix"], a: 1, e: "Peers must also all match each other." },
        { q: "Can a deployment server update peers?", o: ["Yes", "No"], a: 1, e: "Use the configuration bundle." }
      ],
      pairs: [["manager-apps", "Bundle folder"], ["repFactor", "Replicate an index"], ["useACK", "Indexer acknowledgment"], ["8089", "Management port"], ["9997", "Usual receiving port"]]
    },
    { id: "idxc-operate", title: "Maintain and troubleshoot", tag: "Operate",
      summary: "Offline, maintenance mode, restarts and rebalancing.",
      notes: [
        { h: "Taking peers out", b: ["`splunk offline` for a short break; `splunk offline --enforce-counts` to retire a peer.", "**Maintenance mode** pauses most fixup."] },
        { h: "Balance", b: ["Primary rebalancing is quick; data rebalancing moves copies and is slow."] }
      ],
      cards: [
        { q: "Why not splunk stop on a peer?", a: "`splunk offline` takes it down gracefully and limits disruption to searches." },
        { q: "What does enforce-counts need?", a: "At least RF + 1 peers and maintenance mode off." },
        { c: "The command to start a rolling restart is splunk rolling-restart [[cluster-peers]]." }
      ],
      quiz: [
        { q: "Which continues in maintenance mode?", o: ["Primary fixup", "Making new copies", "Rebuilding index files"], a: 0, e: "Only primary fixup." },
        { q: "How many peers restart at once by default with 30 peers?", o: ["1", "3", "10"], a: 1, e: "About 10 percent." }
      ],
      pairs: [["offline", "Graceful temporary stop"], ["enforce-counts", "Permanent removal"], ["Maintenance mode", "Pauses fixup"], ["Rolling restart", "Restart in turns"], ["Rebalance", "Even out copies"]]
    }
  ],

  sequences: [
    { id: "idxc-seq-build", title: "Build a cluster", topic: "idxc-build", prompt: "Order the deployment steps.",
      items: ["Enable the manager node", "Enable at least RF peers", "Enable the search head", "Push indexes with the bundle", "Connect forwarders"] },
    { id: "idxc-seq-bundle", title: "Change shared configuration", topic: "idxc-build", prompt: "Order a safe bundle push.",
      items: ["Test the files on a standalone indexer", "Copy them into manager-apps", "splunk validate cluster-bundle", "splunk apply cluster-bundle", "splunk show cluster-bundle-status"] },
    { id: "idxc-seq-index", title: "Life of a block of data", topic: "idxc-basics", prompt: "Order the indexing steps with acknowledgment on.",
      items: ["Source peer starts a hot bucket", "Manager names target peers", "Source peer writes the data", "Rawdata streams to targets", "Forwarder receives acknowledgment"] }
  ],

  drills: [
    { id: "idxc-inc-rf", topic: "idxc-failure", sev: "P2", title: "Replication factor not met",
      story: "Your cluster has 3 peers and RF 3. One peer stopped overnight and the dashboard shows a warning.",
      steps: [
        { q: "Is data still searchable?", o: ["Yes, if every bucket has a primary", "No, never", "Only yesterday's"], a: 0, e: "Valid and complete are different." },
        { q: "Why does the cluster not repair itself fully?", o: ["Only two peers remain for three copies", "Maintenance is automatic", "The search head is down"], a: 0, e: "Each copy needs its own peer." },
        { q: "What fixes it?", o: ["Restore the peer or add one", "Restart forwarders", "Raise RF"], a: 0, e: "Raising RF would make it worse." }
      ],
      debrief: "Keep more peers than the replication factor." },
    { id: "idxc-inc-index", topic: "idxc-build", sev: "P1", title: "Data vanished with one server",
      story: "A peer failed and one new index lost part of its history, while other indexes are fine.",
      steps: [
        { q: "What do you check?", o: ["repFactor for that index", "The web port", "License size"], a: 0, e: "Only that index is affected." },
        { q: "It was 0. How do you protect future data?", o: ["Set repFactor = auto in the bundle and apply it", "Edit each peer by hand", "Restart the search head"], a: 0, e: "Configuration goes through the manager." }
      ],
      debrief: "Make `repFactor = auto` part of every new index definition." }
  ]
};
