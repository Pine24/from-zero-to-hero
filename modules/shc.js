/* Search head clustering practice module. Written from the lessons in ../search-head-clustering/.
 * Format: `code`, **bold**; cloze cards use [[answer|alternative]]; quiz `a` is an index or an array of indexes. */
window.SZH_MODULES = window.SZH_MODULES || {};
window.SZH_MODULES["shc"] = {
  id: "shc",
  title: "Search Head Clustering",
  short: "SH Clustering",
  version: "10.4",
  accent: "#2A9D8F",
  icon: "server",
  blurb: "Captains, majorities, the deployer and recovery. New to it? Take the interactive course first, then come back here to make it stick.",
  course: { href: "search-head-clustering/index.html", key: "shca", total: 18, title: "Interactive course: Search Head Clustering Academy",
    text: "Starts from zero. Election and failure simulators, a command builder and links to the official documentation." },

  topics: [
    {
      id: "shc-basics", title: "Parts, captain and majority", tag: "Understand",
      summary: "Several search heads acting as one, led by an elected captain.",
      notes: [
        { h: "The parts", b: [
          "**Members** are search heads sharing configuration, job scheduling and search artifacts.",
          "One member is the **captain**. It also searches like any other member.",
          "Outside the cluster: the **deployer**, the **search peers** (indexers) and an optional third-party **load balancer**."] },
        { h: "Captain duties", b: ["Schedules jobs by load, coordinates alerts, ensures artifact replication, replicates runtime knowledge object changes and pushes the knowledge bundle to search peers."] },
        { h: "Elections and majority", b: [
          "An election happens when the captain fails or restarts, on a network partition, or when the captain loses sight of a majority.",
          "The winner needs a majority of **all** members. It typically takes one to two minutes.",
          "Without a majority only **ad hoc** searches work; scheduled searches, alerts and replication stop."] }
      ],
      cards: [
        { q: "Which server pushes apps to members?", a: "The **deployer**, which is not a cluster member." },
        { q: "How many votes does a 7-member cluster need?", a: "4." },
        { q: "What stops when there is no captain?", a: "Scheduled reports and alerts, and replication of configuration and artifacts." },
        { c: "For high availability a cluster needs at least [[3|three]] members and supports up to [[50]]." }
      ],
      quiz: [
        { q: "Which triggers an election? (Select all that apply)", o: ["The captain restarts", "A network partition", "A non-captain member fails while a majority stays"], a: [0, 1], e: "A lone non-captain failure does not." },
        { q: "Four of seven members are down. Can a captain be elected?", o: ["Yes", "No", "Only with a load balancer"], a: 1, e: "Three is fewer than the four needed." },
        { q: "Which is a captain duty?", o: ["Indexing data", "Assigning scheduled searches", "Installing apps"], a: 1, e: "The captain schedules jobs across members." }
      ],
      pairs: [["Captain", "Coordinates the cluster"], ["Deployer", "Pushes apps from outside"], ["Search peer", "Indexer being searched"], ["Majority", "More than half of all members"], ["Ad hoc", "Run by a person by hand"]]
    },
    {
      id: "shc-replication", title: "What gets copied", tag: "Understand",
      summary: "Artifacts, runtime changes and deployed apps travel in different ways.",
      notes: [
        { h: "Artifacts", b: ["Only results of **scheduled saved searches** are replicated. The default replication factor is **3**.", "You can lose factor − 1 members without losing artifacts."] },
        { h: "Configuration", b: ["Runtime changes, such as a saved search or dashboard made in the UI, replicate automatically.", "Apps, hand-edited files and non-search settings come from the **deployer**. Members never upload to it."] }
      ],
      cards: [
        { q: "Default replication factor?", a: "3." },
        { q: "Are ad hoc search results replicated?", a: "No. Real-time ones are not either." },
        { q: "A user saves an alert in the UI. How do other members get it?", a: "Automatic configuration replication." },
        { c: "Changes to indexes.conf for the members are distributed by the [[deployer]]." }
      ],
      quiz: [
        { q: "With replication factor 3, how many members can fail without losing artifacts?", o: ["1", "2", "3"], a: 1, e: "Factor minus one." },
        { q: "Which needs the deployer? (Select all that apply)", o: ["A new app", "A hand-edited .conf file", "A dashboard a user edits in the UI"], a: [0, 1], e: "Runtime UI changes replicate by themselves." }
      ],
      pairs: [["Artifact", "Stored search result"], ["Replication factor", "Number of copies"], ["Runtime change", "Replicated automatically"], ["Configuration bundle", "Sent by the deployer"]]
    },
    {
      id: "shc-build", title: "Requirements and deployment", tag: "Build",
      summary: "Prepare the deployer, initialize members, bootstrap once.",
      notes: [
        { h: "Requirements", b: ["Same OS and Splunk version (to maintenance level), own machine each, high-speed network.", "Ports: `8089` management, `8000` web, `8191` KV store, plus a replication port you choose."] },
        { h: "Steps", b: ["Set `pass4SymmKey` in `[shclustering]` on the deployer and restart.", "Run `splunk init shcluster-config` on every member and restart.", "Run `splunk bootstrap shcluster-captain` once.", "Check `splunk show shcluster-status`, connect search peers, add users."] }
      ],
      cards: [
        { q: "Which command prepares an instance to be a member?", a: "`splunk init shcluster-config`, then restart." },
        { q: "How often do you run the bootstrap command?", a: "Once, on one member." },
        { c: "The shared security key is set with [[pass4SymmKey]]." },
        { c: "The default KV store port is [[8191]]." }
      ],
      quiz: [
        { q: "The URIs in -servers_list must be…", o: ["Any name that resolves", "Exactly the same as each -mgmt_uri", "IP addresses only"], a: 1, e: "They must match exactly." },
        { q: "Where must you NOT run init shcluster-config?", o: ["On a new member", "On the deployer"], a: 1, e: "It is only for members." }
      ],
      pairs: [["8089", "Management port"], ["8000", "Splunk Web"], ["8191", "KV store"], ["bootstrap", "Starts the first captain"], ["init", "Prepares a member"]]
    },
    {
      id: "shc-operate", title: "Change, recover, troubleshoot", tag: "Operate",
      summary: "Deployer pushes, restarts, membership changes and disaster recovery.",
      notes: [
        { h: "Pushing apps", b: ["`splunk apply shcluster-bundle -target <member>` on the deployer. Default mode `merge_to_default`; built-in apps use `local_only`."] },
        { h: "Restarts and members", b: ["Rolling restart takes about 10% at a time, captain last.", "**Remove** a member before stopping it. Clean a reused instance before it joins."] },
        { h: "Recovery", b: ["A **static captain** is only for disaster recovery; KV store stays read-only until a true majority returns.", "Raft corruption on a member: stop, `splunk clean raft`, start."] }
      ],
      cards: [
        { q: "What do you do before stopping a member you are retiring?", a: "Run `splunk remove shcluster-member`." },
        { q: "Why is a static captain risky?", a: "It is a single point of failure and the cluster cannot replace it." },
        { q: "How do you resync an out-of-sync member?", a: "`splunk resync shcluster-replicated-config`" },
        { c: "The default deployer push mode is [[merge_to_default]]." }
      ],
      quiz: [
        { q: "Who restarts last in a rolling restart?", o: ["The captain", "The deployer", "The oldest member"], a: 0, e: "The captain is last and keeps the role." },
        { q: "A network split isolates a minority site. Should you give it a static captain?", o: ["Yes", "No"], a: 1, e: "You would create two clusters that cannot be reconciled." }
      ],
      pairs: [["Rolling restart", "Restart in turns"], ["Static captain", "Appointed by hand"], ["clean raft", "Repairs election metadata"], ["resync", "Recopies configuration"], ["local_only", "Mode for built-in apps"]]
    }
  ],

  sequences: [
    { id: "shc-seq-build", title: "Build a cluster", topic: "shc-build", prompt: "Order the deployment steps.",
      items: ["Set the security key on the deployer", "Install new instances", "Initialize each member and restart", "Bootstrap the captain once", "Check cluster status"] },
    { id: "shc-seq-remove", title: "Retire a member", topic: "shc-operate", prompt: "Order the removal of a member you will reuse.",
      items: ["splunk remove shcluster-member", "splunk disable shcluster-config", "splunk stop", "splunk clean kvstore --cluster"] },
    { id: "shc-seq-raft", title: "Fix Raft on the whole cluster", topic: "shc-operate", prompt: "Order the recovery from cluster-wide Raft corruption.",
      items: ["Stop all members", "Run splunk clean raft on each", "Start all members", "Bootstrap a captain"] }
  ],

  drills: [
    { id: "shc-inc-alerts", topic: "shc-basics", sev: "P1", title: "No alerts since midnight",
      story: "Users can still search, but no scheduled alert has fired for hours in your 5-member cluster.",
      steps: [
        { q: "What do you check first?", o: ["`splunk show shcluster-status`", "The load balancer certificate", "Index retention"], a: 0, e: "Scheduling belongs to the captain." },
        { q: "Three members are down. What is true?", o: ["A new captain will be elected shortly", "No captain can be elected", "The deployer takes over"], a: 1, e: "Two of five is not a majority." },
        { q: "They cannot be repaired today. What is the temporary option?", o: ["A static captain", "A deployment server", "A higher replication factor"], a: 0, e: "Use it only for recovery and revert later. KV store stays read-only." }
      ],
      debrief: "Count members against the **majority of all**, and treat a static captain as temporary." },
    { id: "shc-inc-push", topic: "shc-operate", sev: "P2", title: "The push is refused",
      story: "`splunk apply shcluster-bundle` fails with status 401, call not properly authenticated.",
      steps: [
        { q: "What is the likely cause?", o: ["Mismatched pass4SymmKey", "Wrong push mode", "Full disk"], a: 0, e: "The deployer and members authenticate with the shared key." },
        { q: "After fixing the key on the deployer, what is needed?", o: ["Restart the deployer", "Bootstrap again", "Clean all members"], a: 0, e: "The key takes effect after a restart." }
      ],
      debrief: "The key must be identical on the deployer and every member." }
  ]
};
