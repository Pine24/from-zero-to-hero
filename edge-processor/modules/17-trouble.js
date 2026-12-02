module('trouble', {
  "group": "Operate",
  "docs": [
    "tsC",
    "tsE"
  ],
  "plain": "Real problems arrive as vague tickets. Practise choosing the first useful check before you meet one at 2 a.m.",
  "words": "<code>edge.log</code> is the instance's main diary. <b>401</b> means \"who are you?\" and <b>403</b> means \"you are not allowed\".",
  "learned": [
    "Start from the symptom and the log",
    "Follow the data path one hop at a time",
    "Check the clock, the port and the token"
  ]
}, add => {
const tr=add('trouble','Troubleshooting lab',`<h1>Troubleshooting lab</h1><p class="lead">A ticket lands. Pick the best first move.</p><div id="cases"></div><div class="card"><b id="solved">0 solved</b></div>`);
const CASES=[['Forwarder connects, but edge.log shows "invalid protocol level".',['Increase the queue size','Remove old S2S protocol settings from outputs.conf and restart','Reinstall the instance'],1,'Remove the three protocol settings, restart, then confirm with splunk list forward-server.'],
['The log says "Dropping data because sending_queue is full".',['Check why the destination is not accepting, and enlarge the persistent queue','Add a partition','Restart the forwarder'],0,'Fix the destination or network, and raise Storage size under Persistent queue settings.'],
['HEC clients get 401.',['Open port 9997','Send Authorization: Splunk <token> matching an Edge Processor token','Enable systemd'],1,'Either send a valid token or turn token authentication off.'],
['Install fails with 401.',['Check the clock and copy a fresh command','Disable TLS','Run as another user'],0,'Install tokens last 5 minutes. Clock drift expires them early.'],
['Syslog on UDP 514 never arrives; the instance runs as a normal user.',['Switch the destination to S3','Listen on a high port and redirect 514 to it','Add more vCPUs'],1,'Ports below 1024 are privileged on Linux.'],
['Data is missing from the index, but instances are Healthy.',['Check partition, filters, destination and index name, using preview','Delete the Edge Processor','Wait a day'],0,'Follow the data: inbound metrics, partition, where clauses, destination, index.']];
let solved=new Set;$('#cases',tr).innerHTML=CASES.map(([q,o],i)=>`<div class="card" data-c="${i}"><b>Ticket ${i+1}.</b> ${q}${o.map((x,j)=>`<button class="opt" data-j="${j}">${esc(x)}</button>`).join('')}<div aria-live="polite"></div></div>`).join('');
$('#cases',tr).onclick=e=>{const b=e.target.closest('[data-j]');if(!b)return;const c=b.closest('[data-c]'),i=+c.dataset.c,ok=+b.dataset.j===CASES[i][2];b.classList.add(ok?'right':'wrong');c.lastChild.innerHTML=ok?`<div class="callout">${esc(CASES[i][3])}</div>`:'<small class="bad">Try another move.</small>';if(ok)solved.add(i);$('#solved',tr).textContent=`${solved.size} of ${CASES.length} solved`};
});
