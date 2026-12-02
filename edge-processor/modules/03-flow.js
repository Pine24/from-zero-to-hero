module('flow', {
  "group": "Understand",
  "docs": [
    "flow"
  ],
  "plain": "Think of a mail sorting room between the people sending letters and the archive that stores them. Junk is thrown away, sensitive letters are blacked out and the rest are put in the right drawer. Edge Processor does this for log events.",
  "words": "An <b>event</b> is one log record. A <b>heavy forwarder</b> is a Splunk program that collects events and sends them on. An <b>index</b> is the named store in Splunk where events are kept and searched.",
  "learned": [
    "Edge Processor sits between your senders and your storage",
    "Whatever it drops never reaches the index",
    "Different events can be sent to different indexes"
  ]
}, add => {
const el=add('flow','Live data flow',String.raw`
<h1>Watch data move through the edge</h1>
 <p class="lead">Events leave a heavy forwarder, pass through the Edge Processor and land in an index. Turn the filter off to see what it was saving you. Click any component.</p>
 <div class="row" style="margin-bottom:12px"><button id="pp" class="primary">Pause</button><button id="ft" aria-pressed="true">Edge filter: on</button><label>Speed <input type="range" id="speed" min="0.5" max="3" step="0.25" value="1"></label></div>
 <div class="card">
  <svg viewBox="0 0 760 270" role="group" aria-label="Animated data flow">
   <rect x="195" y="45" width="355" height="170" rx="16" fill="none" stroke="var(--mute)" stroke-dasharray="5 5"/><text class="s" x="372" y="68">Edge Processor</text>
   <path class="wire" d="M130 140H600M425 140C500 140 500 85 600 85M425 140C500 140 500 195 600 195"/>
   <g class="node" data-f="hf" tabindex="0"><rect x="10" y="112" width="125" height="58" rx="10"/><text x="72" y="138">Heavy fwd</text><text class="s" x="72" y="157">parsed events</text></g>
   <g class="node" data-f="rx" tabindex="0"><rect x="210" y="112" width="95" height="58" rx="10"/><text x="257" y="138">Receive</text><text class="s" x="257" y="157">S2S, HEC</text></g>
   <g class="node" data-f="pl" tabindex="0"><rect x="325" y="112" width="95" height="58" rx="10"/><text x="372" y="138">Pipeline</text><text class="s" x="372" y="157">SPL2</text></g>
   <g class="node" data-f="ds" tabindex="0"><rect x="440" y="112" width="95" height="58" rx="10"/><text x="487" y="138">Destination</text><text class="s" x="487" y="157">S2S or HEC</text></g>
   <g class="node" data-f="ix" tabindex="0"><rect x="600" y="55" width="150" height="60" rx="10"/><text x="675" y="82">security</text><text class="s" x="675" y="101">index</text></g>
   <g class="node" data-f="ix" tabindex="0"><rect x="600" y="165" width="150" height="60" rx="10"/><text x="675" y="192">main</text><text class="s" x="675" y="211">index</text></g>
   <g id="dots" style="pointer-events:none"></g>
   <circle cx="30" cy="250" r="5" fill="#8b909c"/><text class="s" x="58" y="254">noise</text><circle cx="100" cy="250" r="5" fill="#e8590c"/><text class="s" x="134" y="254">security</text><circle cx="185" cy="250" r="5" fill="#12a574"/><text class="s" x="215" y="254">normal</text>
  </svg>
  <div class="callout" id="finfo" aria-live="polite">Select a component to learn what it does.</div>
 </div>
 <div class="stats"><div class="stat"><b id="cd">0</b><small>dropped at the edge</small></div><div class="stat"><b id="cs">0</b><small>indexed to security</small></div><div class="stat"><b id="cm">0</b><small>indexed to main (<span id="cn">0</span> noise)</small></div></div>
`);
const FLOW={hf:'<b>Heavy forwarder.</b> The source here. It has already parsed the data. Cutover happens in outputs.conf: point the tcpout target at the Edge Processor host and receiving port.',
rx:'<b>Receive.</b> The ports and protocols set on the Edge Processor: S2S for Splunk forwarders, HEC for HTTP sources, optional TLS. They must match what the sender uses and what the firewall allows.',
pl:'<b>Pipeline (SPL2).</b> Filters, masks, enriches and routes. Here it drops noise and separates security from normal events. Check what your partitions match: unclaimed events take the default destination unprocessed.',
ds:'<b>Destination.</b> The target the pipeline sends to, with the index set per event or by default. Make sure the target index exists, or events are lost or land in lastChanceIndex if you configured one.',
ix:'<b>Index.</b> Receives the processed events. Ingest is measured on what actually arrives, so noise dropped at the edge adds no ingest or storage.'};
$$('[data-f]').forEach(n=>{const f=()=>{$$('[data-f]').forEach(x=>x.classList.toggle('sel',x===n));$('#finfo').innerHTML=FLOW[n.dataset.f]};n.onclick=f;n.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}}});
let run=!calm,filt=true,parts=[],cnt={d:0,s:0,m:0,n:0},last=performance.now(),acc=1;
function tick(now){const dt=Math.min((now-last)/1000,.1)*$('#speed').value;last=now;
 if(run&&location.hash==='#flow'){acc+=dt;if(acc>.55){acc=0;const r=Math.random(),t=r<.4?'n':r<.6?'s':'m',el=document.createElementNS('http://www.w3.org/2000/svg','circle');
   el.setAttribute('r',6);el.setAttribute('fill',{n:'#8b909c',s:'#e8590c',m:'#12a574'}[t]);$('#dots').append(el);parts.push({el,t,x:135,y:140,a:1,drop:false})}
  parts=parts.filter(p=>{
   if(p.drop){p.y+=70*dt;p.a-=1.3*dt;if(p.a<=0){cnt.d++;p.el.remove();return false}}
   else{p.x+=120*dt;if(p.t==='n'&&filt&&p.x>=372&&p.x<385)p.drop=true;
    const k=Math.min(Math.max((p.x-440)/150,0),1);p.y=140+(p.t==='s'?-55:55)*k*k*(3-2*k);
    if(p.x>=600){if(p.t==='s')cnt.s++;else{cnt.m++;if(p.t==='n')cnt.n++}p.el.remove();return false}}
   p.el.setAttribute('cx',p.x);p.el.setAttribute('cy',p.y);p.el.setAttribute('opacity',Math.max(p.a,0));return true});
  for(const k of ['d','s','m','n'])$('#c'+k).textContent=cnt[k]}
 requestAnimationFrame(tick)}
const playLabel=()=>$('#pp').textContent=run?'Pause':'Play';
$('#pp').onclick=()=>{run=!run;playLabel()};
$('#ft').onclick=()=>{filt=!filt;$('#ft').textContent='Edge filter: '+(filt?'on':'off');$('#ft').setAttribute('aria-pressed',filt)};
playLabel();
requestAnimationFrame(tick);
});
