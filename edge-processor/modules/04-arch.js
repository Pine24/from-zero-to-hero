module('arch', {
  "group": "Understand",
  "docs": [
    "arch",
    "sys"
  ],
  "plain": "There are two separate jobs. One part does the heavy lifting on your own servers. Another part is the remote control where you click and configure. Keeping those apart is the key to understanding the product.",
  "words": "The <b>data plane</b> is the path your events take. The <b>control plane</b> is where settings are managed. <b>S2S</b> is Splunk-to-Splunk forwarding, <b>HEC</b> is sending events over HTTP, and <b>syslog</b> is the standard many network devices use.",
  "learned": [
    "Your events and your settings travel different paths",
    "Instances run on hosts you control",
    "There are several ways in and several ways out"
  ]
}, add => {
const el=add('arch','Architecture',String.raw`
<h1>Where Edge Processor sits</h1>
 <p class="lead">Edge Processor filters, masks and routes data on infrastructure you control, before it reaches its destination. Click each part of the diagram.</p>
 <div class="card">
  <svg viewBox="0 0 760 300" role="group" aria-label="Architecture diagram">
   <path class="wire live" d="M180 205H290M470 205C520 205 520 140 580 140M470 205H580M470 205C520 205 520 270 580 270"/>
   <path class="wire ctl" d="M380 78V165"/>
   <g class="node" data-k="ctl" tabindex="0"><rect x="280" y="18" width="200" height="60" rx="12"/><text x="380" y="44">Control plane</text><text class="s" x="380" y="63">config and telemetry</text></g>
   <g class="node" data-k="src" tabindex="0"><rect x="10" y="165" width="170" height="80" rx="12"/><text x="95" y="200">Sources</text><text class="s" x="95" y="220">S2S · HEC · syslog</text></g>
   <g class="node" data-k="ep" tabindex="0"><rect x="290" y="165" width="180" height="80" rx="12"/><text x="380" y="200">Edge Processor</text><text class="s" x="380" y="220">your instances</text></g>
   <g class="node" data-k="s2s" tabindex="0"><rect x="580" y="115" width="170" height="50" rx="10"/><text x="665" y="145">Splunk (S2S)</text></g>
   <g class="node" data-k="hec" tabindex="0"><rect x="580" y="180" width="170" height="50" rx="10"/><text x="665" y="210">Splunk (HEC)</text></g>
   <g class="node" data-k="s3" tabindex="0"><rect x="580" y="245" width="170" height="50" rx="10"/><text x="665" y="275">Amazon S3</text></g>
  </svg>
  <div class="callout" id="archinfo" aria-live="polite">Pick a box to see what it does. Pink lines carry your data. The blue dotted line carries management traffic.</div>
 </div>
`);
const ARCH={src:'<b>Sources.</b> Universal and heavy forwarders send over S2S (configured in outputs.conf). Applications send to the HEC event endpoint. Devices send syslog over UDP or TCP.',
ep:'<b>Edge Processor.</b> A logical group of instances sharing one configuration. All pipelines run on every instance. Instances do not synchronize or balance load among themselves.',
ctl:'<b>Control plane.</b> Where you author pipelines and monitor instances. It carries configuration and telemetry, not your pipeline data. It can be Splunk-hosted or customer-managed.',
s2s:'<b>Splunk over S2S.</b> The usual choice for Splunk destinations. End-to-end acknowledgment depends on your version; see Get data in.',
hec:'<b>Splunk over HEC.</b> Acknowledgment here is held in memory on each instance. It confirms the event reached the exporter queue, not that it was indexed.',
s3:'<b>Amazon S3.</b> Object storage, often used for a low-cost full copy while a reduced set goes to Splunk.'};
$$('.node[data-k]').forEach(n=>{const f=()=>{$$('.node[data-k]').forEach(x=>x.classList.toggle('sel',x===n));$('#archinfo').innerHTML=ARCH[n.dataset.k]};n.onclick=f;n.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}}});
});
