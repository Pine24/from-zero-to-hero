module('control', {
  "group": "Understand",
  "docs": [
    "sys",
    "tsE"
  ],
  "plain": "Picture a head office and its branches. Head office writes the rules and watches that each branch is open. The branches serve the customers. Customers never walk through head office.",
  "words": "A <b>supervisor</b> is the small manager process on each instance that talks to the control plane. A <b>heartbeat</b> is its regular \"I am alive\" report.",
  "learned": [
    "You configure centrally and instances apply the changes",
    "Event data does not pass through the control plane",
    "The status column is your first health check"
  ]
}, add => {
const cp=add('control','Control plane',`
 <h1>How the control plane works</h1><p class="lead">The control plane manages. The instances do the work. Each instance runs a supervisor that checks in, picks up configuration and applies it.</p>
 <div class="card"><div class="row" id="msgs"><button data-m="up">Heartbeat</button><button data-m="down">Apply a pipeline</button><button data-m="data">Send events</button></div>
 <svg viewBox="0 0 760 230" aria-label="Control plane messages"><g id="cpv"></g></svg><div class="callout" id="cpinfo" aria-live="polite"></div></div>
 ${table(['Travels to the control plane','Does not'],[['Applied pipeline list, dataset definitions, internal index names, software version, heartbeats with state, CPU and memory','Your event data. It goes only to the destinations you configure.']])}
 ${track('<p>In Splunk Cloud, Splunk hosts the control plane in your tenant. Instance logs and metrics go to the connected deployment.</p>','<div class="callout">If the control plane is unreachable for more than 3 hours, an instance can become <b>untrusted</b>. It then needs a new token and a restart.</div>')}
 <h2>Instance statuses</h2><div class="row" id="st"></div><div class="card" id="stinfo"></div>`);
const MSG={up:['The supervisor reports in at regular intervals: heartbeat, resource use, version.',[[560,115,200,115,'blue']]],
 down:['You apply a pipeline in the UI. The change is delivered to the supervisor, which applies it. Status shows Pending while this happens.',[[200,115,560,115,'warn']]],
 data:['Events go from your sources through the instance to your destination. They never pass through the control plane.',[[380,200,560,200,'ok']]]};
function msg(k){const [t,p]=MSG[k];$('#cpv',cp).innerHTML=`<g class="node"><rect x="30" y="70" width="170" height="90" rx="12"/><text x="115" y="112">Control plane</text><text class="s" x="115" y="132">UI and config</text></g><g class="node"><rect x="560" y="70" width="170" height="150" rx="12"/><text x="645" y="112">Instance</text><text class="s" x="645" y="132">supervisor + pipelines</text></g><g class="node"><rect x="270" y="175" width="110" height="45" rx="10"/><text x="325" y="202">Sources</text></g><path class="wire ctl" d="M200 115H560"/><path class="wire" d="M380 200H560"/>`+p.map(([a,b,c,d,col])=>[0,.7,1.4].map(g=>`<circle r="6" fill="var(--${col})" cx="${a}" cy="${b}"><animateMotion dur="2.1s" begin="${-g}s" repeatCount="indefinite" path="M0 0L${c-a} ${d-b}"/></circle>`).join('')).join('');$('#cpinfo',cp).textContent=t;$$('[data-m]',cp).forEach(b=>b.classList.toggle('sel',b.dataset.m===k))}
$('#msgs',cp).onclick=e=>{const b=e.target.closest('[data-m]');if(b)msg(b.dataset.m)};msg('up');
const ST={Healthy:['ok','Running and connected. Only Healthy Edge Processors can receive pipelines. A new instance can take up to a minute to get here.'],Pending:['blue','Changes are still being applied. This can take a few minutes. If it stays stuck, escalate to Splunk.'],Warning:['warn','Still running, but near its CPU or memory threshold, or status data is incomplete. Splunk suggests thresholds around 80% of allocated resources.'],Error:['bad','Check &lt;install_directory&gt;/var/log/edge.log. Typical causes: mismatched TLS key and certificate, or a refused connection.'],Disconnected:['bad','The service lost contact: host down or traffic blocked. Check &lt;install_directory&gt;/var/log/supervisor.log.']};
$('#st',cp).innerHTML=Object.entries(ST).map(([k,v])=>`<button data-s="${k}"><span class="dot ${v[0]}"></span>${k}</button>`).join('');
const stat=k=>{$('#stinfo',cp).innerHTML=`<b class="${ST[k][0]}">${k}</b><br>${ST[k][1]}`;$$('[data-s]',cp).forEach(b=>b.classList.toggle('sel',b.dataset.s===k))};
$('#st',cp).onclick=e=>{const b=e.target.closest('[data-s]');if(b)stat(b.dataset.s)};stat('Healthy');
});
