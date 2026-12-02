module('requirements', {
  "group": "Deploy",
  "docs": [
    "reqC",
    "reqE",
    "cpE"
  ],
  "plain": "Before installing, check that the server is big enough, can reach what it needs to reach, and shows the correct time. Ten minutes here saves hours later.",
  "words": "A <b>port</b> is a numbered door on a server. A <b>firewall</b> decides which doors are open. <b>NTP</b> keeps server clocks accurate. The <b>persistent queue</b> is disk space that holds events while a destination is unavailable.",
  "learned": [
    "You can size the disk from the number of destinations",
    "You know which ports to ask the network team to open",
    "You know the clock must be synced"
  ]
}, add => {
const req=add('requirements','Requirements and sizing',`
 <h1>Before you install</h1><p class="lead">Most failed installs come down to the host, the clock or the firewall.</p>
 <div class="grid"><div class="card"><b>Instance host</b><ul><li>2 vCPUs, x86 64-bit</li><li>2 GB memory</li><li>20 GB disk minimum, plus queue space</li><li>Linux, kernel 4.9.x or higher</li><li>One instance per host</li><li>Clock synced with NTP</li><li>Root not generally required</li></ul>
 ${track('<small>Distributions listed for Cloud: Amazon Linux 2 and 2023, Debian 10 and 11, RHEL 8+, SLES 15+, Ubuntu 20.04 and 22.04 LTS.</small>','<small>Distributions listed for Enterprise 10.2: Amazon Linux 2023, Debian 12+, RHEL and Rocky 9+, SLES 15 SP6+, Ubuntu 22.04 and 24.04 LTS.</small>')}</div>
 <div class="card"><b>Disk calculator</b><p><small>For instance v1.11.0 and higher: 20 GB plus one queue per destination.</small></p><label>Destinations <output id="oD"></output><input type="range" id="nD" min="1" max="8" value="3"></label><label>Queue size per destination (GB) <output id="oQ"></output><input type="range" id="nQ" min="5" max="50" value="5"></label><div class="big" id="disk"></div><small>Older v1.10.x and lower reserve 10 GB per destination, using both /tmp and var/data.</small></div></div>
 <h2>Ports</h2>${table(['Port','Direction','Used for'],[['9997','Inbound','Splunk forwarders (default, configurable)'],['8088','Inbound','HTTP Event Collector (default, configurable)'],['your choice','Inbound','Syslog, UDP or TCP. No default.'],['9997','Outbound','Data and internal logs to Splunk (default)'],['443','Outbound','Edge Processor service (Cloud) and Amazon S3'],['8089','Outbound','Enterprise control plane management port'],['1777, 8888','Local / support','Diagnostics and health metrics']])}
 <div class="t-cloud"><h2>Firewall allow list (commercial Cloud)</h2>${code('https://<tenant>.api.scs.splunk.com\nhttps://<tenant>.auth.scs.splunk.com\nhttps://auth.scs.splunk.com\nhttps://beam.scs.splunk.com\n*.<deployment_name>.splunkcloud.com')}<small>FedRAMP uses different hostnames, and health monitoring adds a few more. See the requirements page.</small></div>
 <div class="t-ent"><h2>Control plane host</h2><p>Splunk Enterprise 10.0.0 or later, run as non-root, not on a search head cluster. At least 50 GB storage and 1 Gb Ethernet. Postgres listens on localhost:5432 only, and KV Store must meet its prerequisites.</p>${table(['Control plane size','Edge Processors managed (dedicated host)'],[['4 CPU / 16 GB','50'],['8 CPU / 32 GB','100'],['16 CPU / 64 GB','200']])}</div>
 <p><small>Throughput sizing for instances depends on daily volume and pipeline complexity. Use Splunk's sizing guidelines for your version rather than a rule of thumb.</small></p>`);
const calc=()=>{const d=+$('#nD',req).value,q=+$('#nQ',req).value;$('#oD',req).value=d;$('#oQ',req).value=q;$('#disk',req).textContent=`${20+d*q} GB minimum disk`};req.addEventListener('input',calc);calc();
});
