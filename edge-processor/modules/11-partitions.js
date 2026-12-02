module('partitions', {
  "group": "Pipelines",
  "docs": [
    "part",
    "flow"
  ],
  "plain": "Imagine a doorman and an inspector. The partition is the doorman: people not on the list walk past to another entrance. The where command is the inspector: whoever fails inside is thrown out.",
  "words": "A <b>partition</b> picks which events a pipeline receives. The <b>default destination</b> is the fallback for events no pipeline picked up.",
  "learned": [
    "Excluded by partition means passed to the default destination",
    "Failed by where means dropped",
    "Always set a default destination"
  ]
}, add => {
const el=add('partitions','Partitions vs. where',String.raw`
<h1>Partition or <code>where</code>?</h1>
 <p class="lead">Both narrow your data, but the events they exclude end up in different places. This is the mistake that most often surprises people.</p>
 <div class="card">
  <div class="row">Exclude firewall events using a: <button data-mode="part" class="sel">Partition</button><button data-mode="where">where command</button></div>
  <p><small>The pipeline should process only <code>sourcetype="web"</code>. Watch the firewall events.</small></p>
  <svg viewBox="0 0 760 230" id="pw" aria-label="Event flow"></svg>
  <div class="callout" id="pwinfo" aria-live="polite"></div>
 </div>
`);
function partition(mode){
 const p=mode==='part';
 $('#pw').innerHTML=flow('M140 75H290','ok')+flow('M140 155C220 155 220 90 290 90',p?'mute':'warn',1.2)+flow('M460 75H600','ok',.6)
 +flow(p?'M140 155C300 200 450 180 600 180':'M380 105V180H430','warn',p?1.2:1.8)
 +box(10,50,130,'web events')+box(10,130,130,'firewall events')+box(290,50,170,'Pipeline',p?'partition: web':'where sourcetype="web"')+box(600,50,150,'$destination')
 +(p?box(600,154,150,'Default dest.','unprocessed'):box(430,154,130,'Dropped','gone for good'));
 if(p)$('#pw').querySelectorAll('path')[1].remove(),$('#pw').querySelectorAll('circle')[1]?.remove();
 $('#pwinfo').innerHTML=p?'<b>Partition:</b> excluded events never enter the pipeline. They go to the default destination unprocessed. If there is no default destination, unprocessed data is dropped.':'<b>where:</b> every event enters the pipeline, and the ones that fail the condition are <b>dropped</b>. In Splunk Cloud, a where placed right after from $source behaved like a partition before the January 2024 change.';
}
$$('[data-mode]').forEach(b=>b.onclick=()=>{$$('[data-mode]').forEach(x=>x.classList.toggle('sel',x===b));partition(b.dataset.mode)});
partition('part');
});
