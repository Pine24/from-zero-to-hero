module('routing', {
  "group": "Pipelines",
  "docs": [
    "rt"
  ],
  "plain": "Sometimes one stream needs to go to several places. You can split it (route), photocopy it for everyone (branch), or slip one copy aside and carry on (thru).",
  "words": "A <b>destination</b> is a place data is sent: a Splunk index or an Amazon S3 bucket. <b>Archive</b> means a low-cost copy kept for later.",
  "learned": [
    "route splits, branch and thru copy",
    "Copies can increase what you store or pay for",
    "Each path needs somewhere to end"
  ]
}, add => {
const el=add('routing','Routing',String.raw`
<h1><code>route</code>, <code>branch</code> and <code>thru</code></h1>
 <p class="lead">Three ways to create more than one path. Switch between them and compare who receives what.</p>
 <div class="row" id="rtabs" style="margin-bottom:14px"><button data-r="route" class="sel">route</button><button data-r="branch">branch</button><button data-r="thru">thru</button></div>
 <div class="card"><svg viewBox="0 0 760 220" id="rsvg" aria-label="Routing flow"></svg><div class="callout" id="rinfo" aria-live="polite"></div></div>
 <pre id="rcode"></pre>
`);
const R={route:{info:'<b>route</b> diverts a <b>subset</b>. Matching events take the side path; the rest continue on the main path. Each event goes one way.',
 svg:()=>flow('M150 80H300','blue')+flow('M420 80H600','ok',1.2)+flow('M360 106V175H600','warn',.8),a:['Main destination','non-matching'],b:['Side destination','matching only'],
 code:`import route from /splunk.ingest.commands

$pipeline = | from $source
  | route sourcetype == "cisco_syslog", [
      | into $cisco_destination
    ]
  | eval index="main_web"
  | into $destination;`},
branch:{info:'<b>branch</b> sends a <b>full copy</b> to every path. Each path processes independently and needs its own into.',
 svg:()=>flow('M150 80H300','blue')+flow('M420 80H600','ok',1.2)+flow('M360 106V175H600','ok',1.2),a:['Path A','all events'],b:['Path B','all events'],
 code:`$pipeline = | from $source
  | branch
      [ | eval index="security" | into $first_destination ],
      [ | eval index="archive"  | into $second_destination ];`},
thru:{info:'<b>thru</b> sends a <b>full copy</b> to one side path, while the main path carries on. Handy for archiving raw data before you reduce it.',
 svg:()=>flow('M150 80H300','blue')+flow('M420 80H600','ok',1.2)+flow('M360 106V175H600','blue',.8),a:['Splunk','all, then processed'],b:['S3 archive','full copy'],
 code:`$pipeline = | from $source
  | thru [ | into $s3_destination ]
  | where NOT match(_raw, /DEBUG/)
  | into $destination;`}};
function routing(k){const r=R[k];$('#rsvg').innerHTML=r.svg()+box(20,54,130,'Events')+box(300,54,120,k)+box(600,54,150,...r.a)+box(600,149,150,...r.b);$('#rinfo').innerHTML=r.info;$('#rcode').textContent=r.code}
$$('[data-r]').forEach(b=>b.onclick=()=>{$$('[data-r]').forEach(x=>x.classList.toggle('sel',x===b));routing(b.dataset.r)});
routing('route');
});
