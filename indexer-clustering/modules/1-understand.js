module('home', { group: 'Start' }, add => {
const home = add('home', 'Start here', `
 <div class="hero"><h1>Learn Indexer Clustering by breaking it</h1><p class="lead">How Splunk keeps several copies of your data, what happens when a server dies, how to build a cluster and how to look after it. No clustering experience needed.</p></div>
 <h2>Pick a path</h2><div class="grid" id="paths"></div>
 <h2>All modules</h2><input type="search" id="find" placeholder="Search modules: bucket, offline, bundle…" aria-label="Search modules"><div class="grid tiles" id="tiles"></div>
 <p><small>Unofficial training material. Not affiliated with or endorsed by Splunk. Checked against Splunk Enterprise 10.4 documentation in December 2026; confirm against your version before touching production. This course covers single-site clusters.</small></p>`);
const lanes = ['M0 60H244', 'M356 60C440 60 470 18 600 18', 'M356 60H600', 'M356 60C440 60 470 102 600 102'];
home.querySelector('.hero').insertAdjacentHTML('beforeend', `<svg class="banner" viewBox="0 0 600 120" aria-hidden="true">${lanes.map((d, i) => `<path d="${d}" fill="none" stroke="var(--line)" stroke-width="2"/>${calm ? '' : [0, 1, 2].map(n => `<circle r="5" fill="#12a574"><animateMotion dur="2.4s" begin="${-(n * .8 + i * .2)}s" repeatCount="indefinite" path="${d}"/></circle>`).join('')}`).join('')}<rect class="core" x="244" y="30" width="112" height="60" rx="14"/><text x="300" y="65">Peers</text></svg>`);
});

module('what', {
  group: 'Understand', docs: ['about', 'arch'],
  plain: 'An <b>indexer</b> is the Splunk server that stores your logs. If it dies, those logs are gone from your searches. An <b>indexer cluster</b> is a group of indexers that keep copies of each other\'s data, so losing one loses nothing.',
  words: 'An <b>event</b> is one log record. An <b>index</b> is a named store of events, like a folder. A <b>search head</b> is the server you log in to and search from.',
  learned: ['An indexer cluster copies the indexed data itself', 'It buys availability and data safety at the price of more disk and more servers', 'It is a different thing from a search head cluster']
}, add => {
const el = add('what', 'What is an indexer cluster?', `<h1>What is an indexer cluster, and why would I care?</h1><p class="lead">Start here if you have never seen one.</p>
<h2>Splunk in three lines</h2><div class="grid"><div class="card"><div class="num">1</div><b>Machines produce logs</b><p>A small agent called a <b>forwarder</b> reads them and sends them on.</p></div><div class="card"><div class="num">2</div><b>Indexers store them</b><p>They cut the stream into events and write them to disk.</p></div><div class="card"><div class="num">3</div><b>Search heads read them</b><p>Your search is sent to every indexer and the answers are combined.</p></div></div>
<h2>Without and with a cluster</h2><p>For example, a web shop sends its payment logs to Splunk. Pick what goes wrong.</p><div class="card"><div class="row" id="scen"></div><div class="ba"><div><h3>Separate indexers</h3><div id="solo"></div></div><div class="arrow">→</div><div><h3>Indexer cluster</h3><div id="team"></div></div></div></div>
<h2>Two kinds of clustering</h2>${table(['', 'Indexer cluster', 'Search head cluster'], [['What it copies', 'The indexed data', 'Settings, saved searches and scheduled results'], ['Who coordinates', 'A manager node you assign', 'A captain the members elect'], ['Main benefit', 'Data survives a lost server', 'Users and alerts survive a lost server']])}
<div class="callout">You can run either one alone or both together. Many production systems run both.</div>`);
const SC = [['A disk dies', 'Everything stored only on that server is lost or unsearchable.', 'Other peers hold copies. Searches keep working and the cluster makes new copies.'], ['A server needs patching', 'Its data is missing from results while it is down.', 'Another copy answers searches while it is away.'], ['You add a new index', 'You edit every indexer by hand and hope they match.', 'You change one folder on the manager node and push it to all peers.'], ['The disk bill', 'One copy of the data.', 'Several copies, so more disk. This is the price.']];
$('#scen', el).innerHTML = SC.map((s, i) => `<button data-i="${i}">${s[0]}</button>`).join('');
const pick = i => { $('#solo', el).innerHTML = `<div class="ev">${SC[i][1]}</div>`; $('#team', el).innerHTML = `<div class="ev">${SC[i][2]}</div>`; $$('#scen button', el).forEach((b, k) => b.classList.toggle('sel', k === i)); };
$('#scen', el).onclick = e => { const b = e.target.closest('[data-i]'); if (b) pick(+b.dataset.i); }; pick(0);
});

module('arch', {
  group: 'Understand', docs: ['arch'],
  plain: 'There are three jobs: one coordinator, several store-keepers and one or more places where people ask questions. Each job runs on its own server.',
  words: '<b>Manager node</b>: the coordinator. <b>Peer node</b>: a clustered indexer. <b>Replication</b>: sending a copy to another peer.',
  learned: ['Exactly one active manager node per cluster; it indexes no outside data', 'Peers store, copy and search the data', 'Each node needs its own instance on its own machine']
}, add => {
const el = add('arch', 'Architecture', `<h1>The parts and what each one does</h1><p class="lead">Click a part of the diagram.</p>
<div class="card"><svg viewBox="0 0 640 260" role="img" aria-label="Indexer cluster architecture">
${flow('M120 190H180', 'ok')}${flow('M460 120H520', 'ok', .8)}<path class="wire" d="M320 62V94"/>
<g data-p="fwd">${box(10, 164, 110, 'Forwarders', 'send data')}</g><g data-p="mgr">${box(250, 10, 140, 'Manager node', 'coordinates')}</g>
<g data-p="sh">${box(520, 94, 110, 'Search head', 'searches')}</g>
<rect x="180" y="94" width="280" height="150" rx="14" fill="none" stroke="var(--line2)" stroke-dasharray="6 5"/>
<g data-p="peer">${box(195, 112, 120, 'Peer 1')}${box(325, 112, 120, 'Peer 2')}${box(260, 176, 120, 'Peer 3')}</g></svg>
<div class="callout" id="info" aria-live="polite"></div></div>
<h2>Ports you will meet</h2>${table(['Port', 'Used for', 'Where'], [['8089', 'Management traffic between all nodes', 'Every node'], ['A port you pick, for example 9887', 'Replication of data between peers', 'Peers'], ['9997 (usual)', 'Receiving data from forwarders', 'Peers'], ['8000', 'Splunk Web, the pages you log in to', 'Where you log in']])}`);
const INFO = { fwd: '<b>Forwarders</b> collect logs and send them to the peers. They are not strictly required, but only forwarders can use <b>indexer acknowledgment</b>, which confirms data was stored.', mgr: '<b>Manager node</b>: tells peers where to copy data, tells search heads which peers to ask, hands out shared configuration and repairs the cluster after failures. It does not index outside data, and it must not be your everyday search head.', peer: '<b>Peer nodes</b> receive data, index it, send copies to other peers and answer searches. All peers must run exactly the same Splunk version.', sh: '<b>Search head</b>: asks the manager which peers are up, then sends searches straight to those peers. A cluster needs at least one.' };
const say = k => $('#info', el).innerHTML = INFO[k];
$$('[data-p]', el).forEach(g => { g.style.cursor = 'pointer'; g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.onclick = () => say(g.dataset.p); g.onkeydown = e => { if (e.key === 'Enter') say(g.dataset.p); }; });
say('mgr');
});

module('factors', {
  group: 'Understand', docs: ['rf', 'sf', 'req'],
  plain: 'Two numbers define a cluster. One says how many copies of the data to keep. The other says how many of those copies are ready to search immediately.',
  words: '<b>Replication factor (RF)</b>: total copies. <b>Search factor (SF)</b>: searchable copies. <b>rawdata</b>: the compressed events. <b>Index files</b> (tsidx): the lookup tables that make searching fast.',
  learned: ['You can lose RF − 1 peers without losing data', 'Defaults: RF 3, SF 2; SF cannot exceed RF', 'Choose both early: raising them later on a full cluster is inadvisable']
}, add => {
const el = add('factors', 'Replication and search factor', `<h1>Replication factor and search factor</h1><p class="lead">Move the sliders and watch the copies, the failure tolerance and the disk bill change.</p>
<div class="card"><label>Replication factor <output id="orf"></output><input type="range" id="rf" min="1" max="5" value="3"></label><label>Search factor <output id="osf"></output><input type="range" id="sf" min="1" max="5" value="2"></label>
<div class="grid" id="copies"></div><div class="stats"><div class="stat"><b id="tol"></b><small>peers you can lose without losing data</small></div><div class="stat"><b id="min"></b><small>minimum peers</small></div><div class="stat"><b id="inst"></b><small>minimum instances</small></div></div><div class="callout" id="why" aria-live="polite"></div></div>
<h2>How much disk?</h2><p>For syslog, the documentation's ballpark is that rawdata takes about <b>15%</b> of the original size and index files about <b>35%</b>. Every copy holds rawdata; only searchable copies also hold index files. Your data will differ, so measure it.</p>
<p><b>Worked example:</b> 100 GB a day with RF 3 and SF 2 is 100 × (0.15 × 3 + 0.35 × 2) = 115 GB of disk for each day you keep.</p>
<div class="card"><label>Data arriving per day, GB<input type="number" id="gb" min="1" value="100"></label><label>Days to keep<input type="number" id="days" min="1" value="90"></label><label>Peers<input type="number" id="np" min="1" value="3"></label><div class="stats"><div class="stat"><b id="day"></b><small>disk per day of data</small></div><div class="stat"><b id="total"></b><small>total across the cluster</small></div><div class="stat"><b id="per"></b><small>per peer, if evenly spread</small></div></div>
<small>Formula: daily GB × (0.15 × RF + 0.35 × SF) × days. It leaves out headroom, summaries and growth, so provision more.</small></div>`);
const size = g => g >= 1000 ? (g / 1000).toFixed(1) + ' TB' : Math.round(g) + ' GB';
const calc = () => {
  const rf = +$('#rf', el).value, sf = Math.min(+$('#sf', el).value, rf); $('#sf', el).value = sf;
  $('#orf', el).value = rf; $('#osf', el).value = sf;
  $('#copies', el).innerHTML = Array.from({ length: rf }, (_, i) => `<div class="card"><b>Copy ${i + 1}</b><br><span class="tag ok">rawdata</span> ${i < sf ? '<span class="tag ok">index files</span><br><small>searchable</small>' : '<br><small>not searchable yet</small>'}</div>`).join('');
  $('#tol', el).textContent = rf - 1; $('#min', el).textContent = rf; $('#inst', el).textContent = rf + 2;
  $('#why', el).innerHTML = rf === 1 ? '<b class="bad">One copy only.</b> A lost peer loses data.' : sf === 1 ? '<b class="bad">Only one searchable copy.</b> Data survives, but after a failure index files must be rebuilt before it is searchable again.' : '<b class="ok">A spare searchable copy exists.</b> If a peer fails, another copy can take over searching almost immediately.';
  const gb = +$('#gb', el).value || 0, days = +$('#days', el).value || 0, np = Math.max(+$('#np', el).value || 1, 1), d = gb * (.15 * rf + .35 * sf);
  $('#day', el).textContent = size(d); $('#total', el).textContent = size(d * days); $('#per', el).textContent = size(d * days / np);
};
el.addEventListener('input', calc); calc();
});

module('buckets', {
  group: 'Understand', docs: ['buckets', 'states'],
  plain: 'Splunk does not copy a whole index at once. It cuts data into folders called buckets and copies those, one at a time, to different peers.',
  words: '<b>Hot bucket</b>: still being written. <b>Warm and cold</b>: closed and older. <b>Primary copy</b>: the one copy that answers searches. <b>Valid</b> and <b>complete</b>: the two health states.',
  learned: ['Copies of one bucket are never on the same peer', 'Valid means every bucket has a primary, so all data is searchable', 'Complete means RF and SF are fully met']
}, add => {
const el = add('buckets', 'Buckets and cluster health', `<h1>Buckets, primaries and the two health states</h1><p class="lead">Every bucket has several copies. Exactly one of them is <b>primary</b> and answers searches.</p>
<div class="grid"><div class="card"><b>★ Primary</b><p>Searchable, and the one that takes part in searches.</p></div><div class="card"><b>● Searchable</b><p>Has index files. Can be promoted to primary at once.</p></div><div class="card"><b>○ Non-searchable</b><p>Only rawdata. Index files must be rebuilt before it can be searched.</p></div></div>
<h2>Is the cluster healthy?</h2><p>Pick a situation for a cluster with RF 3 and SF 2.</p><div class="card"><div class="row" id="sit"></div><div id="shown"></div></div>
${table(['State', 'Question it answers', 'If it is not met'], [['Valid', 'Does every bucket have a primary?', 'Some data is missing from search results'], ['Complete', 'Are there RF copies and SF searchable copies of every bucket?', 'Data is searchable, but protection is reduced']])}
<div class="callout">A complete cluster is always valid. A valid cluster is not always complete.</div>`);
const SIT = [['All is well', ['★', '●', '○'], 1, 1, 'Three copies, two searchable, one primary.'], ['A copy is missing', ['★', '●'], 1, 0, 'Searches work. Only two copies exist, so the cluster is not complete until a third is made.'], ['The primary was just lost', ['●', '○'], 0, 0, 'For a moment no copy is primary. The manager promotes the searchable copy.'], ['Only rawdata is left', ['○'], 0, 0, 'The data still exists but cannot be searched until index files are rebuilt and the copy is made primary.']];
$('#sit', el).innerHTML = SIT.map((s, i) => `<button data-i="${i}">${s[0]}</button>`).join('');
const pick = i => { const [, c, v, k, why] = SIT[i]; $$('#sit button', el).forEach((b, n) => b.classList.toggle('sel', n === i));
  $('#shown', el).innerHTML = `<div class="row">${c.map((m, n) => `<span class="tag">${m} copy on peer ${n + 1}</span>`).join('')}</div><p><span class="tag ${v ? 'ok' : 'warn'}">Valid: ${v ? 'yes' : 'no'}</span> <span class="tag ${k ? 'ok' : 'warn'}">Complete: ${k ? 'yes' : 'no'}</span></p><div class="callout">${why}</div>`; };
$('#sit', el).onclick = e => { const b = e.target.closest('[data-i]'); if (b) pick(+b.dataset.i); }; pick(0);
});

module('indexing', {
  group: 'Understand', docs: ['indexing', 'fwd'],
  plain: 'One peer receives the data and writes it down. While it writes, it passes the same data to other peers so they have copies.',
  words: '<b>Source peer</b>: receives data from outside. <b>Target peer</b>: receives a copy. <b>Indexer acknowledgment</b>: a receipt sent to the forwarder.',
  learned: ['The manager chooses target peers for each new hot bucket', 'You cannot choose which peers receive copies', 'Every peer is normally both a source and a target']
}, add => {
const el = add('indexing', 'How data is indexed', `<h1>The journey of a block of data</h1><p class="lead">Follow it from forwarder to three copies. This example uses RF 3.</p>
<div class="card"><svg viewBox="0 0 640 220" role="img" aria-label="Replication flow">${flow('M130 110H230', 'ok')}${flow('M370 96C420 96 430 40 500 40', 'ok', .8)}${flow('M370 124C420 124 430 180 500 180', 'ok', 1.2)}${box(10, 84, 120, 'Forwarder')}${box(230, 84, 140, 'Source peer', 'writes + indexes')}${box(500, 14, 130, 'Target peer A', 'copy')}${box(500, 154, 130, 'Target peer B', 'copy')}</svg></div>
<div class="card" id="st"></div><h2>Put it in order</h2><div class="card" id="ord"></div>`);
stepper($('#st', el), [['The source peer starts a hot bucket', '<p>It asks the manager where copies should go.</p>'], ['The manager picks targets', '<p>The choice is random, made separately for each bucket. So copies end up spread over many peers.</p>'], ['Data arrives from the forwarder', '<p>The source peer turns it into events and writes rawdata and index files to its hot bucket.</p>'], ['Rawdata is streamed to the targets', '<p>Targets store the rawdata. Targets holding searchable copies also build index files.</p>'], ['The forwarder gets its receipt', '<p>With indexer acknowledgment on, the forwarder keeps the data until the cluster confirms it. Without a confirmation it sends it again.</p>'], ['The bucket rolls', '<p>When the hot bucket closes, the next one gets a fresh list of targets.</p>']]);
order($('#ord', el), ['Source peer starts a hot bucket', 'Manager chooses target peers', 'Source peer receives and writes the data', 'Rawdata is streamed to targets', 'Forwarder receives acknowledgment']);
});

module('search', {
  group: 'Understand', docs: ['search'],
  plain: 'There are several copies of every bucket, but you must not count the same event three times. So for each bucket exactly one copy is told to answer.',
  words: '<b>Search peer</b>: an indexer a search head queries. <b>Generation</b>: a numbered snapshot of which copies are primary.',
  learned: ['The search head gets the peer list and a generation ID from the manager', 'It then talks to the peers directly', 'Only primary copies take part, so results are not duplicated']
}, add => {
const el = add('search', 'How search works', `<h1>How one search finds every event exactly once</h1><p class="lead">Step through a search.</p><div class="card" id="st"></div>
<h2>What a generation is for</h2><p>Primaries move when peers join or leave. Each time, the manager creates a new <b>generation</b>. A search carries the generation ID it started with, so all peers agree about who answers which bucket.</p>
<div class="card"><button class="primary" id="roll">Peer 1 leaves: roll the generation</button><div class="grid" id="map"></div><div class="callout" id="g" aria-live="polite"></div></div>`);
stepper($('#st', el), [['Ask the manager', '<p>The search head requests the current generation ID and the list of peers in it.</p>'], ['Send the search', '<p>It sends the search, the knowledge bundle (the settings needed to understand the data) and the generation ID to each peer.</p>'], ['Each peer filters', '<p>A peer searches only buckets for which it holds the primary copy in that generation, and only those inside the time range.</p>'], ['Combine', '<p>The search head merges the partial answers and shows them to you.</p>']]);
let timer;
const draw = gone => { const own = gone ? ['gone', 'primary for B and A', 'primary for C'] : ['primary for A', 'primary for B', 'primary for C'];
  $('#map', el).innerHTML = own.map((t, i) => `<div class="card"><b>Peer ${i + 1}</b><br><small>${t}</small></div>`).join('');
  $('#g', el).innerHTML = `Generation <b>${gone ? 13 : 12}</b>. ${gone ? 'Peer 2 took over bucket A using its searchable copy.' : 'Each bucket has one primary.'}`; $('#roll', el).disabled = gone; };
const reset = () => { clearTimeout(timer); draw(false); };
$('#roll', el).onclick = () => { draw(true); timer = setTimeout(reset, 6000); };
onReset(reset); reset();
});

module('failure', {
  group: 'Understand', docs: ['down', 'up', 'states'],
  plain: 'When a peer dies, the cluster first makes sure everything can still be searched, then slowly makes new copies to replace the lost ones.',
  words: '<b>Bucket fixing</b> (or fixup): the repair work. <b>restart_timeout</b>: how long the manager waits for a restarting peer.',
  learned: ['Primaries are reassigned first, which restores the valid state quickly if SF is at least 2', 'Rebuilding copies takes much longer', 'A complete state needs at least RF peers still running']
}, add => {
const el = add('failure', 'Failure simulator', `<h1>Kill peers and watch the repair</h1><p class="lead">Six buckets, A to F, on a cluster you can damage. Fail a peer, then run the repair one stage at a time.</p>
<div class="card"><div class="row"><label>Peers <select id="n"><option>3</option><option selected>4</option><option>5</option></select></label><label>RF <select id="rf"><option>2</option><option selected>3</option></select></label><label>SF <select id="sf"><option>1</option><option selected>2</option></select></label></div>
<div class="grid" id="peers"></div><div class="row"><button class="primary" id="prim">1. Reassign primaries</button><button id="fix">2. Make new copies</button><button id="rs">Reset</button></div>
<p id="state" aria-live="polite"></p><div class="callout" id="log" aria-live="polite"></div></div>
<p><small>★ primary · ● searchable · ○ rawdata only. This is a teaching model: real placement is random and real repairs run in parallel.</small></p>
<h2>Try these</h2>${table(['Experiment', 'What to look for'], [['4 peers, RF 3, SF 2: fail one', 'Both repair steps succeed and the cluster is complete again'], ['3 peers, RF 3: fail one', 'Valid, but never complete: only two peers remain'], ['SF 1: fail one', 'Some buckets cannot be made primary until index files are rebuilt'], ['RF 2: fail two before repairing', 'Some buckets have no copy online']])}`);
const B = 'ABCDEF'.split('');
let P, rf, sf;
const copies = b => P.filter(p => p.up && p.c[b]);
const say = t => $('#log', el).innerHTML = t;
function draw() {
  $('#peers', el).innerHTML = P.map((p, i) => `<div class="card"><b>Peer ${i + 1}</b> <span class="tag ${p.up ? 'ok' : 'warn'}">${p.up ? 'up' : 'down'}</span><p>${p.up ? B.filter(b => p.c[b]).map(b => b + p.c[b]).join(' &nbsp;') || 'empty' : '—'}</p><button data-i="${i}">${p.up ? 'Fail this peer' : 'Bring it back'}</button></div>`).join('');
  const valid = B.every(b => copies(b).some(p => p.c[b] === '★'));
  const done = valid && B.every(b => copies(b).length >= rf && copies(b).filter(p => p.c[b] !== '○').length >= sf);
  const lost = B.filter(b => !copies(b).length);
  $('#state', el).innerHTML = `<span class="tag ${valid ? 'ok' : 'warn'}">Valid: ${valid ? 'yes' : 'no'}</span> <span class="tag ${done ? 'ok' : 'warn'}">Complete: ${done ? 'yes' : 'no'}</span>${lost.length ? ` <span class="tag warn">No copy online: ${lost.join(', ')}</span>` : ''}`;
}
function reset() {
  const n = +$('#n', el).value; rf = Math.min(+$('#rf', el).value, n); sf = Math.min(+$('#sf', el).value, rf);
  P = Array.from({ length: n }, () => ({ up: true, c: {} }));
  B.forEach((b, i) => { for (let k = 0; k < rf; k++) P[(i + k) % n].c[b] = k === 0 ? '★' : k < sf ? '●' : '○'; });
  draw(); say('Healthy cluster. Fail a peer.');
}
$('#peers', el).onclick = e => {
  const btn = e.target.closest('[data-i]'); if (!btn) return; const p = P[+btn.dataset.i];
  p.up = !p.up;
  if (p.up) { Object.keys(p.c).forEach(b => { if (p.c[b] === '★' && copies(b).some(q => q !== p && q.c[b] === '★')) p.c[b] = '●'; }); say('The peer is back with its old copies. Some buckets may now have <b>excess copies</b>, which you can remove later.'); }
  else say('Peer lost. Check whether the cluster is still valid, then reassign primaries.');
  draw();
};
$('#prim', el).onclick = () => {
  let promoted = 0; const stuck = [];
  B.forEach(b => { const c = copies(b); if (!c.length || c.some(p => p.c[b] === '★')) return; const s = c.find(p => p.c[b] === '●'); if (s) { s.c[b] = '★'; promoted++; } else stuck.push(b); });
  draw(); say(`Primaries reassigned: ${promoted}. ${stuck.length ? `<b class="bad">Buckets ${stuck.join(', ')} have no searchable copy</b>: index files must be rebuilt first (step 2).` : 'This step only moves a marker, so it is fast.'}`);
};
$('#fix', el).onclick = () => {
  let made = 0;
  B.forEach(b => {
    if (!copies(b).length) return;
    while (copies(b).length < rf) { const t = P.filter(p => p.up && !p.c[b]).sort((x, y) => Object.keys(x.c).length - Object.keys(y.c).length)[0]; if (!t) break; t.c[b] = '○'; made++; }
    let s = copies(b).filter(p => p.c[b] !== '○').length;
    copies(b).forEach(p => { if (p.c[b] === '○' && s < sf) { p.c[b] = '●'; s++; } });
    if (!copies(b).some(p => p.c[b] === '★')) { const x = copies(b).find(p => p.c[b] === '●'); if (x) x.c[b] = '★'; }
  });
  const up = P.filter(p => p.up).length;
  draw(); say(`New copies streamed: ${made}. ${up < rf ? `<b class="bad">Only ${up} peers are up but RF is ${rf}</b>, so the cluster cannot become complete.` : 'Streaming and rebuilding can take a long time on real data.'}`);
};
$('#rs', el).onclick = reset; $$('select', el).forEach(s => s.onchange = reset); onReset(reset); reset();
});

module('manager', {
  group: 'Understand', docs: ['mdown', 'replace', 'redundancy'],
  plain: 'The cluster keeps working for a while without its coordinator, but it can no longer repair itself. Treat it as a serious outage.',
  words: '<b>Standby manager</b>: a spare prepared in advance. <b>Manager redundancy</b>: active and standby managers that stay in sync.',
  learned: ['Indexing and searching continue if nothing else fails', 'No repair is possible while the manager is down', 'Back up the manager files before you need them']
}, add => {
const el = add('manager', 'If the manager goes down', `<h1>What if the manager node goes down?</h1><p class="lead">Choose what happens next.</p>
<div class="card"><div class="row" id="what"></div><div class="callout" id="res" aria-live="polite"></div></div>
<h2>Be ready before it happens</h2>${table(['Back up', 'Why'], [['<code>server.conf</code> of the manager', 'Holds the cluster settings'], ['<code>$SPLUNK_HOME/etc/manager-apps</code>', 'The shared peer configuration'], ['<code>$SPLUNK_HOME/var/run/splunk/cluster/remote-bundle/</code>', 'The bundles actually pushed to peers']])}
<p>For automatic or manual failover, Splunk offers <b>cluster manager redundancy</b>: one active and one or more standby managers. Changes to the managers' own <code>server.conf</code> are <b>not</b> synced, and the documentation advises involving Splunk Professional Services.</p>`);
const W = [['Data keeps arriving', 'Peers keep indexing and copying. A new hot bucket reuses the previous target peers.'], ['A user searches', 'The search head uses the last generation it received. Results are complete while all those peers are up.'], ['A peer now dies', '<b class="bad">No repair.</b> Nobody can move its primaries, so those buckets drop out of search results.'], ['A forwarder restarts (indexer discovery)', '<b class="bad">It cannot get the peer list</b> and cannot send until the manager returns.'], ['The manager comes back', 'It waits a quiet period for peers to register, then fixes buckets, rebalances and updates the generation.']];
$('#what', el).innerHTML = W.map((w, i) => `<button data-i="${i}">${w[0]}</button>`).join('');
const pick = i => { $('#res', el).innerHTML = W[i][1]; $$('#what button', el).forEach((b, k) => b.classList.toggle('sel', k === i)); };
$('#what', el).onclick = e => { const b = e.target.closest('[data-i]'); if (b) pick(+b.dataset.i); }; pick(0);
});
