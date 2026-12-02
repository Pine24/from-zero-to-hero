module('quiz', {
  "group": "Prove it"
}, add => {
const el=add('quiz','Final quiz',String.raw`
<h1>Final quiz</h1>
 <p class="lead">Answer each question to see why it is right or wrong. Score 80% or more to complete the course.</p>
 <div id="quiz"></div>
 <div class="card"><b id="score"></b><div class="row" style="margin-top:8px"><button id="retry">Retry quiz</button></div></div>
 <small>Behavior differs between versions, so confirm against yours.</small>
`);
const Q=[
['Where does your event data go on its way to the destination?',['Through the control plane','Only through your instances to the configured destinations','Through the search head','Through KV Store'],1,'The control plane gets configuration, status and telemetry, not your events.'],
['You saved a pipeline but nothing changed. Why?',['It must be applied to an Edge Processor','SPL2 needs a restart of every forwarder','Pipelines run nightly','The partition is cached'],0,'Saving does not deploy. Use Apply/Remove.'],
['What should you do first when removing an instance?',['Delete the Edge Processor','Redirect data away and remove pipelines','Delete the install folder','Stop the control plane'],1,'Drain first to avoid losing data in flight.'],
['Which is true about instance hosts?',['Several instances per host is fine','One instance per host','Windows is supported','NTP is optional'],1,'One instance per Linux host, with a synced clock.'],
['An event does not match a pipeline\'s partition, and no other pipeline applies. A default destination is set. What happens?',['It is dropped','It goes to the default destination unprocessed','It is processed anyway','It waits in a queue'],1,'The partition decides what enters the pipeline. Unclaimed data goes to the default destination.'],
['An event fails a where condition in the middle of a pipeline. What happens on that path?',['It is dropped','It goes to the default destination','It skips only the next command','It returns to the source'],0,'where is a filter. Rejected events do not fall back to the default destination.'],
['You need a full raw copy in S3 while the main flow keeps processing. Which fits best?',['route','where','thru','rex'],2,'thru copies everything to a side path and the main path continues.'],
['What does route do with events that match its condition?',['Copies them to both paths','Diverts them to the side path','Drops them','Masks them'],1,'route diverts a subset. Non-matching events continue on the main path.'],
['In branch, what does each path receive?',['A share of events, load balanced','Only unmatched events','A complete copy','Only metadata'],2,'Every branch path gets all the data and ends with its own into.'],
['Which regular expression flavor do new pipelines use?',['RE2','PCRE2','POSIX basic','Glob'],1,'Pipelines use PCRE2.'],
['Which is NOT an Edge Processor input?',['S2S from a forwarder','HEC event endpoint','Syslog over UDP or TCP','Forwarder httpout'],3,'Universal Forwarder httpout is not supported.'],
['What does the control plane carry?',['All event data','Configuration and telemetry','Only S3 objects','Search results'],1,'Your pipeline data flows through the instances to the destination you choose.']];
let answered=0,right=0;
function quiz(){answered=right=0;$('#quiz').innerHTML='';$('#score').textContent=S.best!=null?`Best score so far: ${S.best}%`:`0 of ${Q.length} answered`;
 Q.forEach(([q,opts,a,why],i)=>{const c=document.createElement('div');c.className='card';c.innerHTML=`<b>${i+1}. ${q}</b>`+opts.map(o=>`<button class="opt">${o}</button>`).join('')+'<div aria-live="polite"></div>';
  const bs=[...c.querySelectorAll('.opt')];
  bs.forEach((b,j)=>b.onclick=()=>{if(c.dataset.a)return;c.dataset.a=1;answered++;if(j===a)right++;else b.classList.add('wrong');bs[a].classList.add('right');bs.forEach(x=>x.setAttribute('aria-disabled','true'));
   c.lastChild.innerHTML=`<div class="callout"><b>${j===a?'Correct.':'Not quite.'}</b> ${why}</div>`;
   let t=`${answered} of ${Q.length} answered, ${right} correct`;
   if(answered===Q.length){const p=Math.round(right/Q.length*100);S.best=Math.max(S.best||0,p);store.set(S);t=`You scored ${p}%. `+(p>=80?'Course quiz passed.':'Review the modules and retry.');if(p>=80)completeId('quiz')}
   $('#score').textContent=t});
  $('#quiz').append(c)})}
$('#retry').onclick=quiz;
onReset(quiz);
quiz();
});
