module('showcase', {
  "group": "Pipelines"
}, add => {
const CASES=[
{n:'The noisy web app',who:'A web team floods Splunk with debug messages and load balancer health checks.',goal:'Keep what people actually search.',
 before:['INFO user=dana action=login status=200','DEBUG session cache refreshed in 3ms','INFO GET /healthcheck status=200','ERROR user=lee action=pay status=500'],
 code:[['$pipeline = | from $source','Take the web events (the partition selects them).'],['| where NOT match(_raw, /DEBUG/)','Keep events that do not contain DEBUG.'],['| where NOT match(_raw, /healthcheck/)','Also drop health checks.'],['| into $destination;','Send the survivors on.']],
 after:['INFO user=dana action=login status=200','ERROR user=lee action=pay status=500'],watch:'A where command drops data for good on that path. Be sure nobody relies on the debug lines.',
 q:'Auditors suddenly want the debug lines kept cheaply. What would you add?',o:['A second where','A thru to S3 before the first where','A bigger queue'],a:1},
{n:'Hide card numbers',who:'A payment service accidentally logs full card numbers.',goal:'Mask them before anything is stored.',
 before:['pay user=sam card=4111111111111111 amount=40','pay user=noa card=5500000000000004 amount=12'],
 code:[['$pipeline = | from $source','Take the payment events.'],['| eval _raw=replace(_raw, /\\d{16}/, "<redacted>")','Find 16 digits in a row and replace them.'],['| into $destination;','Send the safe text on.']],
 after:['pay user=sam card=<redacted> amount=40','pay user=noa card=<redacted> amount=12'],watch:'Real card formats vary (spaces, dashes, 15 digits). Test the pattern on realistic samples, and remember that any copy taken before this step is still unmasked.',
 q:'Where must a thru go if the archive must also be masked?',o:['Before the eval','After the eval','It makes no difference'],a:1},
{n:'Security gets its own lane',who:'Failed logins are buried among ordinary events.',goal:'Send them to the security destination.',
 before:['auth result=success user=ana','auth result=failure user=root','auth result=success user=ben'],
 code:[['import route from /splunk.ingest.commands','Load the route command.'],['$pipeline = | from $source','Take the authentication events.'],['| route match(_raw, /result=failure/), [','If an event is a failure, take the side path…'],['      | eval index="security" | into $security_destination ]','…label it and send it to security.'],['| into $destination;','Everything else carries on normally.']],
 after:['security  ←  auth result=failure user=root','main      ←  auth result=success user=ana','main      ←  auth result=success user=ben'],watch:'route moves matching events: they are no longer on the main path. If both teams need them, use branch or thru instead.',
 q:'Both teams now want the failures. Which command?',o:['route','thru or branch','where'],a:1},
{n:'Cheap archive, lean search',who:'Compliance wants every raw event kept. Search users only need errors and warnings.',goal:'Archive everything, index less.',
 before:['INFO job started','WARN disk 85% full','INFO job finished','ERROR job failed'],
 code:[['$pipeline = | from $source','Take all events.'],['| thru [ | into $s3_destination ]','Put a full copy into S3 first.'],['| where match(_raw, /^(WARN|ERROR)/)','Then keep only warnings and errors.'],['| into $destination;','Send those to Splunk.']],
 after:['S3      ←  all 4 events','Splunk  ←  WARN disk 85% full','Splunk  ←  ERROR job failed'],watch:'Order is everything: put thru after the where and the archive only receives warnings and errors.',
 q:'What reaches S3 if you move thru below the where?',o:['All four events','Only WARN and ERROR','Nothing'],a:1}];
add('showcase','Real-world showcases',`<h1>Real-world showcases</h1><p class="lead">Four problems, solved from start to finish. Read the story, step through the code, then test yourself.</p><div class="row" id="cs"></div><div id="case"></div>`);
const sc=sec('showcase');$('#cs',sc).innerHTML=CASES.map((c,i)=>`<button data-c="${i}">${i+1}. ${c.n}</button>`).join('');
let ci=0,li=-1;
const evs=a=>a.map(x=>`<div class="ev">${esc(x)}</div>`).join('');
function draw(){const c=CASES[ci],all=li>=c.code.length-1;
 $('#case',sc).innerHTML=`<div class="card"><h3>The story</h3><p>${c.who}</p><p><b>Goal:</b> ${c.goal}</p></div>
 <h2>1. What arrives</h2>${evs(c.before)}
 <h2>2. The pipeline, one line at a time</h2><div class="card">${c.code.map((l,i)=>`<button class="line ${i<=li?'on':''}" data-l="${i}"><code>${esc(l[0])}</code>${i<=li?`<span>${l[1]}</span>`:''}</button>`).join('')}<button class="primary" data-l="${all?-1:li+1}">${all?'Hide explanations':'Explain next line'}</button></div>
 <h2>3. What comes out</h2>${all?evs(c.after):'<div class="card"><small>Step through every line to reveal the result.</small></div>'}
 <div class="callout"><b>Watch out:</b> ${c.watch}</div>
 <h2>4. Your turn</h2><div class="card"><b>${c.q}</b>${c.o.map((o,i)=>`<button class="opt" data-o="${i}">${o}</button>`).join('')}<div aria-live="polite"></div></div>`;
 $$('[data-c]',sc).forEach(b=>b.classList.toggle('sel',+b.dataset.c===ci))}
sc.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.c){ci=+b.dataset.c;li=-1;draw()}else if(b.dataset.l){li=+b.dataset.l;draw()}else if(b.dataset.o){const ok=+b.dataset.o===CASES[ci].a;b.classList.add(ok?'right':'wrong');b.parentNode.lastElementChild.innerHTML=ok?'<p class="ok"><b>Correct.</b></p>':'<p class="bad">Not quite. Look at the order of the lines and try again.</p>'}});
draw();

/* ---------- Conveyor ---------- */
const drop=(re,label,code)=>({label,code,run:t=>re.test(t)?{drop:true,say:'Dropped here'}:{say:'Kept'}});
const keep=(re,label,code)=>({label,code,run:t=>re.test(t)?{say:'Kept'}:{drop:true,say:'Dropped here'}});
const copy=(bin,label,code)=>({label,code,run:t=>({copy:bin,say:'Copied to '+bin})});
const mask={label:'Mask card numbers',code:'eval _raw=replace(_raw, /\\d{16}/, "<redacted>")',run:t=>{const n=t.replace(/\d{16}/,'<redacted>');return n===t?{say:'No card found'}:{text:n,say:'Card masked'}}};
const SIM=[
 {main:'Splunk',bins:['Splunk','S3 archive'],events:['INFO user=dana action=login','DEBUG cache refreshed','INFO GET /healthcheck','ERROR user=lee pay status=500'],
  steps:[copy('S3 archive','Copy to archive','thru [ | into $s3 ]'),drop(/DEBUG/,'Drop debug','where NOT match(_raw, /DEBUG/)'),drop(/healthcheck/,'Drop health checks','where NOT match(_raw, /healthcheck/)')],off:[0],
  tip:'Mission: archive every event, but send only two to Splunk.',win:b=>b['S3 archive'].length===4&&b.Splunk.length===2},
 {main:'Splunk',bins:['Splunk','S3 archive'],events:['pay user=sam card=4111111111111111','pay user=noa card=5500000000000004','pay user=avi amount=12'],
  steps:[copy('S3 archive','Copy to archive','thru [ | into $s3 ]'),mask],off:[],
  tip:'Mission: no card number may reach either destination. Look at the archive first, then fix the order.',win:b=>b['S3 archive'].length===3&&![...b.Splunk,...b['S3 archive']].some(t=>/\d{16}/.test(t))},
 {main:'Main index',bins:['Main index','Security'],events:['auth result=success user=ana','auth result=failure user=root','auth result=success user=ben','auth result=failure user=admin'],
  steps:[{label:'Route failures to security',code:'route match(_raw, /result=failure/), [ | into $security ]',run:t=>/result=failure/.test(t)?{move:'Security',say:'Diverted to Security'}:{say:'Stays on main path'}},copy('Security','Copy everything to security','thru [ | into $security ]')],off:[0,1],
  tip:'Mission: only the two failures reach Security, and the successes stay in the main index.',win:b=>b.Security.length===2&&b['Main index'].length===2&&b.Security.every(t=>/failure/.test(t))},
 {main:'Splunk',bins:['Splunk','S3 archive'],events:['INFO job started','WARN disk 85% full','INFO job finished','ERROR job failed'],
  steps:[keep(/^(WARN|ERROR)/,'Keep warnings and errors','where match(_raw, /^(WARN|ERROR)/)'),copy('S3 archive','Copy to archive','thru [ | into $s3 ]')],off:[],
  tip:'Mission: S3 must hold all four events. Something is in the wrong order.',win:b=>b['S3 archive'].length===4&&b.Splunk.length===2}];


$('#cs',sc).insertAdjacentHTML('afterend','<h2>Run it yourself</h2><div class="card" id="belt"></div><h2>Understand it</h2>');
const belt=$('#belt',sc);
let c=0,steps=[],bins={},gen=0,paused=false,speed=1;
const wait=async(ms,g)=>{let left=ms;while(left>0||paused){await new Promise(r=>setTimeout(r,60));if(g!==gen)throw 0;if(!paused)left-=60*speed}};
function load(i){c=i;steps=SIM[i].steps.map((s,k)=>({...s,on:!SIM[i].off.includes(k)}));reset()}
function reset(){gen++;paused=false;const s=SIM[c];bins=Object.fromEntries(s.bins.map(b=>[b,[]]));
 belt.innerHTML=`<p class="mission">🎯 ${s.tip}</p>
 <div class="row"><button class="primary" data-a="run">▶ Send events</button><button data-a="pause">Pause</button><button data-a="reset">Reset</button><label class="spd">Speed <input type="range" min="0.5" max="4" step="0.5" value="${speed}"></label></div>
 <div class="belt"><div class="track"><div class="token" hidden></div><div class="station io">Incoming <b class="left">${s.events.length}</b></div>
 ${steps.map((st,k)=>`<div class="station ${st.on?'':'off'}" data-k="${k}"><input type="checkbox" data-t="${k}" ${st.on?'checked':''} aria-label="Enable ${st.label}"><div><b>${st.label}</b><code>${esc(st.code)}</code><em></em></div><span class="mv"><button data-up="${k}" aria-label="Move up" ${k?'':'disabled'}>▲</button><button data-down="${k}" aria-label="Move down" ${k<steps.length-1?'':'disabled'}>▼</button></span></div>`).join('')}
 <div class="station io end">into ${s.main}</div></div>
 <div class="bins">${s.bins.map(b=>`<div class="bin" data-bin="${b}"><h3>${b} <span>0</span></h3><div></div></div>`).join('')}</div></div>
 <div class="result" aria-live="polite">Press “Send events” to watch them travel.</div>`}
function put(name,text){bins[name].push(text);const el=$(`[data-bin="${name}"]`,belt);$('span',el).textContent=bins[name].length;el.lastElementChild.insertAdjacentHTML('beforeend',`<div class="ev pop ${/\d{16}/.test(text)?'leak':''}">${esc(text)}</div>`);el.classList.remove('hit');void el.offsetWidth;el.classList.add('hit')}
async function run(){reset();const g=gen,s=SIM[c],tok=$('.token',belt),st=$$('.station',belt),res=$('.result',belt);
 const go=async el=>{tok.style.top=el.offsetTop+el.offsetHeight/2-tok.offsetHeight/2+'px';st.forEach(x=>x.classList.toggle('live',x===el));await wait(650,g)};
 $('[data-a=run]',belt).disabled=true;
 try{for(let n=0;n<s.events.length;n++){let text=s.events[n],alive=true;$('.left',belt).textContent=s.events.length-n-1;
   tok.className='token';tok.hidden=false;tok.textContent=text;res.textContent=`Event ${n+1} of ${s.events.length}`;$$('em',belt).forEach(e=>e.textContent='');
   await go(st[0]);
   for(let k=0;k<steps.length&&alive;k++){if(!steps[k].on)continue;const el=st[k+1];await go(el);const r=steps[k].run(text);$('em',el).textContent=r.say;
     if(r.text){text=r.text;tok.textContent=text;tok.classList.add('changed')}
     if(r.copy){put(r.copy,text);tok.classList.add('flash')}
     if(r.move){tok.classList.add('side');put(r.move,text);alive=false}
     if(r.drop){tok.classList.add('gone');alive=false}
     await wait(600,g);tok.classList.remove('flash')}
   if(alive){await go(st[st.length-1]);put(s.main,text)}
   tok.hidden=true;await wait(250,g)}
  st.forEach(x=>x.classList.remove('live'));const won=s.win(bins);
  res.innerHTML=won?'<b class="ok">🎉 Mission complete.</b> That order and those steps do the job.':'<b class="warn">Not there yet.</b> Switch steps on or off, or move them, then send again.';
  if(won&&!calm)confetti(belt);$('[data-a=run]',belt).disabled=false}catch(e){if(e!==0)throw e}}
function confetti(host){for(let i=0;i<36;i++){const p=document.createElement('i');p.className='confetti';p.style.cssText=`left:${Math.random()*100}%;background:hsl(${Math.random()*360} 85% 62%);animation-delay:${Math.random()*.4}s`;host.append(p);setTimeout(()=>p.remove(),2200)}}
belt.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();const a=b.dataset.a;
 if(a==='run')run();else if(a==='reset')reset();else if(a==='pause'){paused=!paused;b.textContent=paused?'Resume':'Pause'}
 else{const u=b.dataset.up,k=+(u??b.dataset.down),j=u!==undefined?k-1:k+1;[steps[k],steps[j]]=[steps[j],steps[k]];reset()}});
belt.addEventListener('change',e=>{if(e.target.dataset.t!==undefined){steps[+e.target.dataset.t].on=e.target.checked;reset()}});
belt.addEventListener('input',e=>{if(e.target.type==='range')speed=+e.target.value});
$('#cs',sc).addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b)load(+b.dataset.c)});
addEventListener('hashchange',()=>{if(location.hash!=='#showcase'&&$('[data-a=run]',belt).disabled)reset()});
load(0);
});
