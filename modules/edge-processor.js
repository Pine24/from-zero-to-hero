/* Splunk Edge Processor practice module. Written from the lessons in ../edge-processor/.
 * Format: `code`, **bold**; cloze cards use [[answer|alternative]]; quiz `a` is an index or an array of indexes. */
window.SZH_MODULES = window.SZH_MODULES || {};
window.SZH_MODULES["edge-processor"] = {
  id: "edge-processor",
  title: "Splunk Edge Processor",
  short: "Edge Processor",
  version: "10.x",
  vlabel: "Cloud + Enterprise",
  accent: "#C2477F",
  icon: "bolt",
  blurb: "Filter, mask and route data on your own servers before it reaches Splunk. New to it? Take the interactive course first, then come back here to make it stick.",
  course: { href: "edge-processor/index.html", key: "epa", total: 21, title: "Interactive course: Edge Processor Academy",
    text: "Starts from zero. Animated data flows, simulators, setup walkthroughs and links to the official documentation." },

  topics: [
    {
      id: "ep-basics", title: "What it is and how it is managed", tag: "Understand",
      summary: "A checkpoint on your own servers, configured and monitored from a central control plane.",
      notes: [
        { h: "The idea", b: [
          "Machines write logs, one **event** at a time. Splunk stores them in **indexes** so people can search them.",
          "**Edge Processor** is a checkpoint on your own servers, close to the data. Rules called **pipelines** filter, mask, route or copy each event before it moves on."] },
        { h: "Control plane and data plane", b: [
          "The **control plane** is where you configure and monitor. The **instances** do the processing.",
          "A **supervisor** process on each instance sends heartbeats, picks up configuration and applies it.",
          "Event data does **not** pass through the control plane. It goes from your sources through the instances to the destinations you configure.",
          "In Splunk Enterprise, an instance that cannot reach the control plane for more than 3 hours can become **untrusted** and then needs a new token and a restart."] },
        { h: "Statuses", b: ["**Healthy**: running and connected. **Pending**: changes still applying. **Warning**: near a resource threshold or incomplete status. **Error**: check `edge.log`. **Disconnected**: check `supervisor.log`, the host and the network."] }
      ],
      cards: [
        { q: "What is an Edge Processor, compared with an instance?", a: "An **Edge Processor** is the logical group sharing one configuration. An **instance** is one server running it." },
        { q: "Does event data pass through the control plane?", a: "No. The control plane carries configuration, status and telemetry only." },
        { q: "Which process on an instance talks to the control plane?", a: "The **supervisor**." },
        { q: "Which status must an Edge Processor have to receive pipelines?", a: "**Healthy**." },
        { c: "A disconnected instance is investigated in [[supervisor.log]], an instance in Error in [[edge.log]]." }
      ],
      quiz: [
        { q: "Where does your event data go on its way to the destination?", o: ["Through the control plane", "Through your instances to the configured destinations", "Through the search head"], a: 1, e: "The control plane manages; the instances move the data." },
        { q: "Which of these travel to the control plane? (Select all that apply)", o: ["Heartbeats with CPU and memory", "Software version", "The text of your events"], a: [0, 1], e: "Status and telemetry travel there. Your events do not." },
        { q: "A pipeline change has been applied and is not finished yet. Which status do you expect?", o: ["Pending", "Disconnected", "Untrusted"], a: 0, e: "Pending means changes are still being applied." }
      ],
      pairs: [["Control plane", "Configure and monitor"], ["Instance", "One server doing the work"], ["Supervisor", "Checks in with the control plane"], ["Pipeline", "Rules applied to events"], ["Healthy", "Ready to receive pipelines"], ["Disconnected", "Contact lost"]]
    },
    {
      id: "ep-deploy", title: "Requirements, setup and install", tag: "Deploy",
      summary: "Check the host, wire up the control plane once, then add instances.",
      notes: [
        { h: "Instance host", b: [
          "2 vCPUs (x86 64-bit), 2 GB memory, 20 GB disk plus queue space, Linux kernel 4.9.x or higher.",
          "**One instance per host**, clock synced with **NTP**. Root is not generally required.",
          "Supported distributions differ by platform and version, so check the requirements page."] },
        { h: "Ports", b: ["Inbound: `9997` forwarders, `8088` HEC, a port you choose for syslog. Outbound: `9997` data to Splunk, `443` to the Cloud service and Amazon S3, `8089` to an Enterprise control plane."] },
        { h: "First-time setup", b: [
          "**Cloud**: service account role, service account, the `scpbridge` connection, download `splunkclouduf.spl`, upload it under First-time setup.",
          "**Enterprise**: a 10.0.0 or later host run as non-root (not a search head cluster), the `admin_all_objects` capability, then enable Edge Processor in Data Management, set the REST API origin and restart."] },
        { h: "Add and install", b: [
          "Create the Edge Processor in the UI and choose a **default destination**.",
          "Copy the install command from the UI and run it on the host. Its token is valid for **5 minutes**.",
          "For production, run it under **systemd** so it restarts after a reboot."] }
      ],
      cards: [
        { q: "Minimum CPU and memory for an instance host?", a: "2 vCPUs (x86 64-bit) and 2 GB of memory." },
        { q: "How long is the token in the install command valid?", a: "5 minutes. Clock drift can make it expire early." },
        { q: "Why run an instance under systemd?", a: "So it starts again after a reboot or failure." },
        { c: "Default inbound ports: forwarders [[9997]], HTTP Event Collector [[8088]]." },
        { c: "The Cloud platform connection is named [[scpbridge]]." },
        { c: "The Enterprise control plane management port is [[8089]]." }
      ],
      quiz: [
        { q: "Which is true about instance hosts?", o: ["Several instances per host is fine", "One instance per host", "Windows is supported", "NTP is optional"], a: 1, e: "One instance per Linux host, with a synced clock." },
        { q: "The install fails with 401. What do you check first?", o: ["The host clock, then copy a fresh command", "The pipeline syntax", "The disk size"], a: 0, e: "Install tokens last 5 minutes; a wrong clock expires them early." },
        { q: "Which are part of Cloud first-time setup? (Select all that apply)", o: ["Create a service account", "Upload splunkclouduf.spl", "Install Postgres by hand"], a: [0, 1], e: "The service account connects the tenant and the credentials file finishes the setup." }
      ],
      pairs: [["9997", "Forwarder input"], ["8088", "HEC input"], ["8089", "Enterprise management port"], ["scpbridge", "Cloud platform connection"], ["splunkclouduf.spl", "Forwarder credentials"], ["systemd", "Restarts the service"]]
    },
    {
      id: "ep-sources", title: "Getting data in", tag: "Deploy",
      summary: "Point forwarders, HTTP senders and syslog devices at your instances.",
      notes: [
        { h: "Forwarders", b: ["List the instances in `outputs.conf` under a `[tcpout]` group and restart the forwarder. The forwarder `httpout` output is not supported."] },
        { h: "HTTP Event Collector", b: ["Send to `services/collector` or `services/collector/raw`. Metrics are rejected. Edge Processor tokens are separate from Splunk platform HEC tokens; adding one turns authentication on."] },
        { h: "Syslog", b: ["Choose port and protocol. Prefer TCP, because UDP gives no delivery guarantee. A non-root instance cannot listen below port 1024."] }
      ],
      cards: [
        { q: "Which forwarder file points a sender at your instances?", a: "`outputs.conf`" },
        { q: "How do you receive syslog sent to port 514 when running as a normal user?", a: "Listen on a high port and redirect 514 to it." },
        { q: "How can you test the network path to an instance from a sender?", a: "`nc -v <edge_processor_host> <port>`, and on a forwarder `splunk list forward-server`." },
        { c: "The HEC header is `Authorization: [[Splunk]] <token>`." }
      ],
      quiz: [
        { q: "Which is NOT an Edge Processor input?", o: ["S2S from a forwarder", "HEC event endpoint", "Syslog over UDP or TCP", "Forwarder httpout"], a: 3, e: "Forwarder httpout is not supported." },
        { q: "HEC clients receive 401. What is the likely fix?", o: ["Open port 9997", "Send a matching Edge Processor token", "Enable systemd"], a: 1, e: "401 means the request is not authenticated." }
      ],
      pairs: [["outputs.conf", "Forwarder destination list"], ["HEC", "Events over HTTP with a token"], ["Syslog", "Common network device logging"], ["TCP", "Preferred syslog protocol"]]
    },
    {
      id: "ep-pipelines", title: "Pipelines, partitions and routing", tag: "Pipelines",
      summary: "SPL2 from a source, through commands, into a destination, and where excluded events end up.",
      notes: [
        { h: "Anatomy", b: [
          "`$pipeline = | from $source | where NOT match(_raw, /DEBUG/) | eval index=\"web\" | into $destination;`",
          "Every pipeline starts with `from` and ends with `into`. Order matters. Regular expressions use **PCRE2**.",
          "Saving is not deploying: **apply** the pipeline to an Edge Processor."] },
        { h: "Partition or where", b: [
          "A **partition** picks which events enter. Excluded events go to the **default destination** unprocessed (dropped if there is none).",
          "`where` runs inside the pipeline. Events that fail it are **dropped**."] },
        { h: "route, branch, thru", b: [
          "`route` **diverts** a matching subset to a side path.",
          "`branch` gives every path a **full copy**; each path ends with its own `into`.",
          "`thru` copies everything to one side path while the main path continues."] }
      ],
      cards: [
        { q: "Where do events excluded by a partition go?", a: "To the **default destination**, unprocessed. Without one they are dropped." },
        { q: "What happens to events that fail a `where` condition?", a: "They are **dropped**." },
        { q: "`route` versus `thru`?", a: "`route` moves matching events to the side path. `thru` copies all events there and the main path continues." },
        { q: "Which command extracts fields with a regular expression?", a: "`rex`, with a named capture group." },
        { c: "Every pipeline starts with [[from]] and ends with [[into]]." },
        { c: "New pipelines use the [[PCRE2]] regular expression flavor." }
      ],
      quiz: [
        { q: "You need a full raw copy in S3 while the main flow keeps processing. Which fits best?", o: ["route", "where", "thru", "rex"], a: 2, e: "thru copies everything to a side path and the main path continues." },
        { q: "You saved a pipeline but nothing changed. Why?", o: ["It must be applied to an Edge Processor", "Every forwarder needs a restart", "Pipelines run nightly"], a: 0, e: "Saving does not deploy." },
        { q: "What does route do with matching events?", o: ["Copies them to both paths", "Diverts them to the side path", "Drops them"], a: 1, e: "Non-matching events continue on the main path." },
        { q: "In branch, what does each path receive?", o: ["A load-balanced share", "Only unmatched events", "A complete copy"], a: 2, e: "Every path gets all the data." }
      ],
      pairs: [["Partition", "Chooses what enters"], ["where", "Drops what fails"], ["route", "Diverts a subset"], ["branch", "Full copy to every path"], ["thru", "Side copy, main continues"], ["eval", "Creates or changes fields"]]
    },
    {
      id: "ep-operate", title: "Operate, troubleshoot and remove", tag: "Operate",
      summary: "The common traps, the first checks, and how to uninstall without losing data.",
      notes: [
        { h: "Traps", b: [
          "No default destination: unclaimed data is dropped, including forwarder internal logs.",
          "Changing Edge Processor settings **restarts all its instances**.",
          "While a destination is down the persistent queue fills; when it is full, data is dropped.",
          "Instances do not balance among themselves. Balance at the sender."] },
        { h: "First checks", b: [
          "`invalid protocol level`: remove old S2S protocol settings from `outputs.conf` and restart.",
          "`sending_queue is full`: find out why the destination is not accepting, then enlarge the queue."] },
        { h: "Uninstall", b: [
          "Redirect senders, remove pipelines, then uninstall or offboard.",
          "With systemd: stop, disable, then `<install_directory>/bin/splunk-edge offboard`."] }
      ],
      cards: [
        { q: "First thing to do before removing an instance?", a: "Redirect the data sources away from it." },
        { q: "What happens when the persistent queue fills?", a: "New data is dropped." },
        { q: "What does changing Edge Processor settings do to its instances?", a: "It restarts all of them, so plan the window." },
        { c: "With systemd, remove an instance with stop, disable, then `splunk-edge [[offboard]]`." }
      ],
      quiz: [
        { q: "What should you do first when removing an instance?", o: ["Delete the Edge Processor", "Redirect data away and remove pipelines", "Delete the install folder"], a: 1, e: "Drain first to avoid losing data in flight." },
        { q: "Data is missing from the index but instances are Healthy. What do you do?", o: ["Check partition, filters, destination and index name", "Delete the Edge Processor", "Wait a day"], a: 0, e: "Follow the data one step at a time." }
      ],
      pairs: [["edge.log", "Instance's main log"], ["supervisor.log", "Control plane connection log"], ["401", "Not authenticated"], ["Offboard", "Remove from control plane"], ["Persistent queue", "Disk buffer during outages"]]
    }
  ],

  sequences: [
    { id: "ep-seq-cloud", title: "Cloud first-time setup", topic: "ep-deploy", prompt: "Order the one-time setup steps in Splunk Cloud.",
      items: ["Create a role for the service account", "Create the service account", "Connect the tenant (scpbridge)", "Download the forwarder credentials", "Upload them under First-time setup"] },
    { id: "ep-seq-path", title: "From nothing to first data", topic: "ep-deploy", prompt: "Order the work needed to get a first processed event.",
      items: ["Complete first-time setup", "Add an Edge Processor with a default destination", "Install an instance and wait for Healthy", "Point a data source at the instance", "Apply a pipeline"] },
    { id: "ep-seq-remove", title: "Safe removal", topic: "ep-operate", prompt: "Order the steps for removing an instance.",
      items: ["Redirect data sources away", "Remove the pipelines", "Run the uninstall or offboard command", "Confirm it is gone in View instances", "Clean up outputs.conf, load balancer and DNS"] }
  ],

  drills: [
    { id: "ep-inc-missing", topic: "ep-pipelines", sev: "P2", title: "The firewall logs vanished",
      story: "A new pipeline should process only web events. Since it was applied, firewall events no longer show up in Splunk.",
      steps: [
        { q: "What do you check first?", o: ["How web events were selected and whether a default destination is set", "The HEC token", "The host's memory"], a: 0, e: "What happens to other events depends on partition versus `where`, and on the default destination." },
        { q: "The pipeline starts its work with `where sourcetype=\"web\"` and all data reaches it. What is happening to firewall events?", o: ["They are queued", "They are dropped", "They go to the default destination"], a: 1, e: "`where` drops what fails the condition." },
        { q: "What is the right fix?", o: ["Use a partition to select web events, with a default destination set", "Add a second where", "Increase the queue"], a: 0, e: "Events outside the partition then go to the default destination." }
      ],
      debrief: "A **partition** lets other data pass by; **where** throws it away." },
    { id: "ep-inc-queue", topic: "ep-operate", sev: "P1", title: "Dropping data during an outage",
      story: "The log says `Dropping data because sending_queue is full`.",
      steps: [
        { q: "What is the first useful check?", o: ["Why the destination is not accepting data", "The pipeline's regular expression", "The systemd unit name"], a: 0, e: "A queue fills when data cannot leave." },
        { q: "The destination is back. How do you prepare for the next outage?", o: ["Remove the default destination", "Size the persistent queue for the outage you need to survive", "Use UDP syslog"], a: 1, e: "Queue size divided by incoming rate gives a rough survival time." }
      ],
      debrief: "Fix the destination first, then size the **persistent queue**. Changing settings restarts the instances." },
    { id: "ep-inc-token", topic: "ep-sources", sev: "P3", title: "HEC says 401",
      story: "An application team's HTTP requests to your instance are refused with `401`.",
      steps: [
        { q: "What does 401 point to?", o: ["Authentication", "A full disk", "A pipeline filter"], a: 0, e: "401 is about who you are." },
        { q: "Which token should the application send?", o: ["Any Splunk platform HEC token", "A token configured on the Edge Processor", "The install command token"], a: 1, e: "Edge Processor tokens are separate from platform HEC tokens." }
      ],
      debrief: "Send `Authorization: Splunk <token>` with a token the Edge Processor knows, or turn token authentication off." }
  ]
};
