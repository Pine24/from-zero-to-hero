module('anatomy', {
  "group": "Pipelines",
  "docs": [
    "syn"
  ],
  "plain": "A pipeline is a recipe written as one sentence: take events from here, do these things in this order, put them there. Read it top to bottom.",
  "words": "<b>SPL2</b> is Splunk's query language used to write pipelines. The <b>pipe</b> character <code>|</code> hands the result of one step to the next. <code>_raw</code> is the original text of an event.",
  "learned": [
    "Every pipeline starts with from and ends with into",
    "Order matters",
    "You do not need to be a programmer to read one"
  ]
}, add => {
const el=add('anatomy','Pipeline anatomy',String.raw`
<h1>Anatomy of an SPL2 pipeline</h1>
 <p class="lead">A pipeline is one SPL2 statement: read from a source, apply commands separated by pipes, write to a destination. Click the underlined parts.</p>
 <pre id="anat"><span class="tok" data-k="var">$pipeline</span> = | <span class="tok" data-k="from">from $source</span>
    | <span class="tok" data-k="rex">rex field=_raw /user=(?P&lt;user&gt;\w+)/</span>
    | <span class="tok" data-k="where">where NOT match(_raw, /DEBUG/)</span>
    | <span class="tok" data-k="eval">eval index="web"</span>
    | <span class="tok" data-k="into">into $destination</span>;</pre>
 <div class="callout" id="anatinfo" aria-live="polite">Select a part of the pipeline.</div>
 <div class="card"><b>Good to know</b><br>Regular expressions use PCRE2. With no processing commands, data passes through unchanged. Only the SPL2 subset in the Edge Processor profile is available.</div>
<h2>Read it like a sentence</h2><div class="card scroll"><table><tbody>
<tr><td><code>$pipeline =</code></td><td>"Here is my recipe."</td></tr><tr><td><code>| from $source</code></td><td>"Take the incoming events."</td></tr><tr><td><code>| rex …</code></td><td>"Pull the user name out of the text."</td></tr><tr><td><code>| where NOT match(_raw, /DEBUG/)</code></td><td>"Throw away anything that says DEBUG."</td></tr><tr><td><code>| eval index="web"</code></td><td>"Label what is left for the web index."</td></tr><tr><td><code>| into $destination;</code></td><td>"Send it on."</td></tr></tbody></table></div>
`);
const ANAT={var:'<b>$pipeline</b> names the statement. Variables start with $ and use letters, digits and underscores.',
from:'<b>from $source</b> is required. Which data reaches it is decided by the partition, set in the pipeline builder.',
rex:'<b>rex</b> extracts fields with a named capture group, written (?P&lt;name&gt;pattern).',
where:'<b>where</b> keeps only matching events. Events it rejects are dropped.',
eval:'<b>eval</b> creates or overwrites fields, such as the target index. With replace() it can mask text in _raw.',
into:'<b>into $destination</b> ends the path. You bind the variable to a real destination in the builder.'};
$$('.tok').forEach(t=>{t.tabIndex=0;const f=()=>{$$('.tok').forEach(x=>x.classList.toggle('sel',x===t));$('#anatinfo').innerHTML=ANAT[t.dataset.k]};t.onclick=f;t.onkeydown=e=>{if(e.key==='Enter')f()}});
});
