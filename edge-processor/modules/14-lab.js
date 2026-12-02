module('lab', {
  "group": "Pipelines",
  "docs": [
    "mask",
    "syn"
  ],
  "plain": "Now you build. Tick one step at a time and watch what changes in the code, in each event and in the totals. Nothing here can break anything.",
  "words": "<b>Masking</b> replaces sensitive text. <b>Field extraction</b> pulls a value out of the raw text so you can search by it. A <b>regular expression</b> (regex) is a pattern that describes text.",
  "learned": [
    "You can read the SPL2 that each choice creates",
    "You can see the effect before deploying",
    "You have solved all three challenges"
  ]
}, add => {
const el=add('lab','Pipeline lab',String.raw`
<h1>Pipeline lab</h1>
 <p class="lead">Switch processing steps on and off. The SPL2, the events and the volume update live. This is a teaching simulator, not a Splunk engine.</p>
 <div class="stats"><div class="stat"><b id="sKept"></b><small>events reaching destination</small></div><div class="stat"><b id="sSave" class="ok"></b><small>sample bytes saved</small></div><div class="stat"><b id="sLeak"></b><small>card numbers exposed</small></div></div>
 <div class="grid">
  <div class="card"><b>Processing steps</b><div id="steps"></div></div>
  <div><pre id="labcode"></pre></div>
 </div>
 <h2>Events</h2><div id="events"></div>
 <h2>Challenges</h2><div class="card" id="goals"></div>
`);
const EVENTS=['INFO user=alice action=login status=200 src=10.1.4.22','DEBUG cache=hit key=session:81 ttl=300 trace=9f2c1a77b0d4','INFO user=bob action=pay status=200 card=4111111111111111 src=10.1.9.3','DEBUG gc pause=12ms heap=412MB threads=88','ERROR user=carol action=pay status=500 card=5500000000000004 src=10.2.0.7','INFO healthcheck status=200 path=/ping'];
const STEPS=[['debug','Drop DEBUG events','| where NOT match(_raw, /^DEBUG/)'],
['health','Drop health checks','| where NOT match(_raw, /healthcheck/)'],
['mask','Mask 16-digit card numbers','| eval _raw=replace(_raw, /\\d{16}/, "<redacted>")'],
['user','Extract the user field','| rex field=_raw /user=(?P<user>\\w+)/'],
['index','Send ERROR events to a separate index','| eval index=if(match(_raw, /^ERROR/), "web_errors", "web")']];
const on=new Set();
$('#steps').innerHTML=STEPS.map(s=>`<label class="step"><input type="checkbox" value="${s[0]}"> ${s[1]}</label>`).join('');
const GOALS=[['noise','Cut noise: save at least 40% of bytes',r=>r.save>=40],['pci','Protect cardholders: no card number reaches the destination',r=>!r.leak],['ops','Make it useful: extract user and separate errors, with noise and cards handled',r=>on.size===5]];
function lab(){
 let kept=0,before=0,after=0,leak=0;
 $('#events').innerHTML=EVENTS.map(raw=>{
  before+=raw.length;
  const why=on.has('debug')&&raw.startsWith('DEBUG')?'DEBUG':on.has('health')&&raw.includes('healthcheck')?'health check':'';
  if(why)return`<div class="ev drop">${esc(raw)} <span class="tag bad">dropped: ${why}</span></div>`;
  const out=on.has('mask')?raw.replace(/\d{16}/,'<redacted>'):raw;kept++;after+=out.length;
  const tags=[];if(/\d{16}/.test(out)){leak++;tags.push('<span class="tag bad">card exposed</span>')}else if(out!==raw)tags.push('<span class="tag ok">masked</span>');
  const u=on.has('user')&&/user=(\w+)/.exec(out);if(u)tags.push(`<span class="tag blue">user=${u[1]}</span>`);
  if(on.has('index'))tags.push(`<span class="tag warn">index=${out.startsWith('ERROR')?'web_errors':'web'}</span>`);
  return`<div class="ev">${esc(out)}<br>${tags.join('')}</div>`}).join('');
 const r={save:Math.round((1-after/before)*100),leak};
 $('#sKept').textContent=`${kept} / ${EVENTS.length}`;$('#sSave').textContent=r.save+'%';$('#sLeak').textContent=leak;$('#sLeak').className=leak?'bad':'ok';
 $('#labcode').textContent=['$pipeline = | from $source',...STEPS.filter(s=>on.has(s[0])).map(s=>'    '+s[2]),'    | into $destination;'].join('\n');
 GOALS.forEach(g=>{if(g[2](r)&&!S.goals.includes(g[0])){S.goals.push(g[0]);store.set(S)}});
 $('#goals').innerHTML=GOALS.map(g=>`<div class="${S.goals.includes(g[0])?'ok':''}">${S.goals.includes(g[0])?'✓':'○'} ${g[1]}</div>`).join('');
}
$('#steps').onchange=e=>{on[e.target.checked?'add':'delete'](e.target.value);lab()};
onReset(()=>{on.clear();$$('#steps input').forEach(i=>i.checked=false);lab()});
lab();
});
