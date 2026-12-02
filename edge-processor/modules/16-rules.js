module('rules', {
  "group": "Operate",
  "docs": [
    "flow",
    "tsC"
  ],
  "plain": "These are the things experienced administrators wish they had known on day one. Read the trap, guess the answer, then flip.",
  "words": "A <b>rule of thumb</b> is a good default, not a law.",
  "learned": [
    "You can name the most common traps",
    "You know where unclaimed data goes",
    "You know why editing settings needs planning"
  ]
}, add => {
const ru=add('rules','Rules and nuances',`<h1>Rules of thumb and nuances</h1><p class="lead">Flip each card. The front is the trap; the back is what to do.</p><div class="grid" id="flips"></div>`);
$('#flips',ru).innerHTML=[['No default destination','Unclaimed data is dropped. Set one when you create the Edge Processor.'],['Forwarder internal logs vanish','They are unprocessed data too. They follow the default destination unless a pipeline routes them.'],['where is not a partition','where drops events. A partition lets excluded events go to the default destination.'],['Saved is not applied','A pipeline does nothing until you apply it to a Healthy Edge Processor.'],['Editing restarts instances','Changing Edge Processor settings restarts all its instances. Plan the window.'],['Wrong index name','Events for a nonexistent index go to the lastChanceIndex if one is configured.'],['Clock drift','Install tokens expire early and you see 401. Sync NTP first.'],['props.conf still matters','Parsing settings on indexers and forwarders can override or conflict with pipeline logic.'],['Old forwarder settings','"invalid protocol level": remove enableOldS2SProtocol, negotiateProtocolLevel and negotiateNewProtocol.'],['Queue too small','When a destination is down the queue fills, then data drops. Size it for the outage you need to survive.'],['HEC token precedence','source and sourcetype in the event beat the token values.'],['Instances are independent','They do not synchronize or balance among themselves. You balance at the sender.']].map(([a,b])=>`<button class="flip" aria-pressed="false"><span class="front">⚠ ${a}</span><span class="back">${b}</span></button>`).join('');
$('#flips',ru).onclick=e=>{const b=e.target.closest('.flip');if(b)b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')};

/* ---------- Destination outage ---------- */
ru.querySelector('#flips').insertAdjacentHTML('afterend',`<h2>Break it: the destination goes down</h2><div class="card" id="out"><p>While a destination cannot accept data, events wait in the queue on disk. When the queue is full, new data is dropped. Try it.</p>
<label>Incoming data <output id="rO"></output><input type="range" id="rate" min="1" max="50" value="10"></label><label>Queue size <output id="qO"></output><input type="range" id="qs" min="1" max="50" value="5"></label>
<div class="row"><button class="primary" id="brk">Take destination down</button><button id="fix">Reset</button></div>
<div class="pipe"><div class="node2">Sources</div><div class="flowline a"></div><div class="tank"><div id="fill"></div><span id="pct">0%</span></div><div class="flowline b"></div><div class="node2" id="dst">Destination ✓</div></div>
<div class="stats"><div class="stat"><b id="eta"></b><small>until the queue is full</small></div><div class="stat"><b id="clock">0 min</b><small>simulated outage time</small></div><div class="stat"><b id="lost">0 GB</b><small>dropped</small></div></div>
<small>Rough arithmetic for learning: queue size divided by incoming rate. It ignores compression and overhead, and the animation runs fast.</small></div>`);
const o=$('#out',ru);let t=0,timer=null;
const rate=()=>+$('#rate',o).value,size=()=>+$('#qs',o).value*1024;
function paint(){const full=size()/rate(),used=Math.min(t/full,1);$('#rO',o).value=rate()+' MB/s';$('#qO',o).value=size()/1024+' GB';
 $('#eta',o).textContent=(full/60).toFixed(1)+' min';$('#fill',o).style.height=used*100+'%';$('#pct',o).textContent=Math.round(used*100)+'%';$('#clock',o).textContent=(t/60).toFixed(1)+' min';
 $('#lost',o).textContent=(Math.max(t-full,0)*rate()/1024).toFixed(1)+' GB';o.classList.toggle('full',used===1)}
function stop(){clearInterval(timer);timer=null;t=0;o.classList.remove('down');$('#dst',o).textContent='Destination ✓';$('#brk',o).disabled=false;paint()}
$('#brk',o).onclick=()=>{o.classList.add('down');$('#dst',o).textContent='Destination ✕';$('#brk',o).disabled=true;const step=size()/rate()/60;
 timer=setInterval(()=>{if(location.hash!=='#rules')return stop();t+=step;paint();if(t>size()/rate()*1.6){clearInterval(timer)}},100)};
$('#fix',o).onclick=stop;o.addEventListener('input',()=>stop());paint();
});
