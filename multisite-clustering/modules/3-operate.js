module('change', {
  group: 'Operate', docs: ['move', 'decom', 'single'],
  plain: 'Sites change: a server ends up in the wrong place, a data centre closes, or you go back to one site. Each has its own procedure.',
  words: '<b>Decommission</b>: retire a whole site. <b>site_mappings</b>: tells the manager which remaining site takes over data that came from a removed one.',
  learned: ['A moved peer is wiped and rejoins as new', 'Decommission only from a complete cluster with copies elsewhere', 'Converting back to single-site requires stopping all nodes']
}, add => {
const el = add('change', 'Move, remove or convert sites', `<h1>Changing the shape of the cluster</h1><p class="lead">Pick the task.</p><div class="card"><div class="row" id="t"></div><div id="d" aria-live="polite"></div></div>`);
const T = [['Move a peer to another site', '<ol><li>' + 'Take it offline with <code>splunk offline</code>.</li><li>Move the server.</li><li>Delete the whole Splunk installation, including all bucket copies.</li><li>Reinstall, enable clustering and set the new site.</li></ol>'], ['Decommission a site', '<p><b>First:</b> the cluster is complete, the manager is on another site, and both site factors leave copies (and searchable copies) outside the leaving site.</p><ol><li>Move or disable its search heads and forwarders.</li><li>Enable maintenance mode.</li><li>Update <code>available_sites</code>, the site factors and <code>site_mappings</code>.</li><li>Restart the manager.</li><li>Disable maintenance mode.</li><li><code>splunk stop</code> the peers of the removed site.</li></ol><p class="bad">Buckets that exist only on that site, for example from before it was clustered, are lost.</p>'], ['Convert to single-site', '<ol><li>Stop all nodes.</li><li>Manager: <code>multisite = false</code>, set the single-site factors, remove <code>site</code>.</li><li>Search heads: <code>multisite = false</code>, remove <code>site</code>.</li><li>Peers: remove <code>site</code>.</li><li>Start the manager, then the rest.</li></ol><p>Extra copies remain until you remove them.</p>']];
$('#t', el).innerHTML = T.map((t, i) => `<button data-i="${i}">${t[0]}</button>`).join('');
const pick = i => { $('#d', el).innerHTML = T[i][1]; $$('#t button', el).forEach((b, k) => b.classList.toggle('sel', k === i)); };
$('#t', el).onclick = e => { const b = e.target.closest('[data-i]'); if (b) pick(+b.dataset.i); }; pick(0);
});

module('rules', {
  group: 'Operate', docs: ['srf', 'mfail'],
  plain: 'Habits that make a site failure boring.',
  words: 'A <b>rule of thumb</b> is a good default, not a law.',
  learned: ['Copies on more than one site', 'A standby manager elsewhere', 'Rehearse the recovery']
}, add => {
add('rules', 'Rules of thumb', `<h1>Rules of thumb</h1><div class="grid">${[['Always copy across sites', 'Otherwise multisite gives no disaster recovery.'], ['Searchable copy where users search', 'That is what makes affinity work.'], ['Enough peers per site', 'Each site needs a peer for every copy it must hold.'], ['Check the old factors', 'replication_factor and search_factor must fit the smallest site.'], ['Standby manager off-site', 'Prepare it before you need it.'], ['Mind the link', 'Replication between sites uses real bandwidth.'], ['Majority on one site', 'For a stretched search head cluster.'], ['Rehearse', 'Practise a site failure while it is calm.'], ['Multisite is not a backup', 'Data that ages out leaves every site.']].map(([t, d]) => `<div class="card"><b>${t}</b><p>${d}</p></div>`).join('')}</div>`);
});

module('trouble', {
  group: 'Operate', docs: ['conf', 'affinity', 'restartidx'],
  plain: 'Practise choosing the first useful check.',
  words: '<b>Factors not met</b>: the cluster does not hold the copies your settings promise.',
  learned: ['Compare the factors with peers per site', 'Check the site of the search head', 'After a manager restart, think of indexing-ready']
}, add => {
const tr = add('trouble', 'Troubleshooting lab', `<h1>Troubleshooting lab</h1><p class="lead">A ticket lands. Pick the best first move.</p><div id="cases"></div><div class="card"><b id="solved">0 solved</b></div>`);
const CASES = [['A new multisite cluster reports factors not met. One site has 2 peers.', ['Lower the single-site replication_factor to fit that site', 'Reinstall the manager', 'Add a search head'], 'The old factor defaults to 3 and still applies.'], ['The manager will not start after you edited site_replication_factor.', ['Check total is large enough for the origin and site values', 'Open port 8000', 'Delete the indexes'], 'An invalid factor stops the manager.'], ['Searches from site2 pull data across the link.', ['Check site2 has a searchable copy and the search head has site = site2', 'Raise the forwarder count', 'Restart the peers'], 'Affinity needs both, and site0 switches it off.'], ['After failing over to the standby manager, nothing is indexed.', ['Run splunk set indexing-ready', 'Run a data rebalance', 'Remove a search head'], 'A starting manager blocks indexing until the replication factor can be met.'], ['Almost all data originates on site1 although both sites have sources.', ['Check the site setting of the forwarders', 'Change the search factor', 'Restart the search head'], 'A forwarder sends to the peers of its site.']];
const solved = new Set();
/* the first option of each case is the right one; the display order rotates */
$('#cases', tr).innerHTML = CASES.map(([q, o], i) => `<div class="card" data-c="${i}"><b>Ticket ${i + 1}.</b> ${q}${[0, 1, 2].map(k => (k + i) % 3).map(j => `<button class="opt" data-j="${j}">${esc(o[j])}</button>`).join('')}<div aria-live="polite"></div></div>`).join('');
$('#cases', tr).onclick = e => { const b = e.target.closest('[data-j]'); if (!b) return; const c = b.closest('[data-c]'), i = +c.dataset.c, ok = +b.dataset.j === 0; b.classList.add(ok ? 'right' : 'wrong'); c.lastChild.innerHTML = ok ? `<div class="callout">${esc(CASES[i][2])}</div>` : '<small class="bad">Try another move.</small>'; if (ok) solved.add(i); $('#solved', tr).textContent = `${solved.size} of ${CASES.length} solved`; };
});

module('cheat', {
  group: 'Operate', docs: ['cli', 'conf'],
  plain: 'Keep this open while you work. Type a word to filter.',
  words: 'Angle brackets mean "put your own value here".',
  learned: ['Which setting goes where']
}, add => {
const ch = add('cheat', 'Cheat sheet', `<h1>Cheat sheet</h1><input type="search" id="cf" placeholder="Filter: site, manager, indexing…" aria-label="Filter cheat sheet"><div id="ct">${table(['What', 'Setting or command', 'Where'], [['Node site', '[general] site = site1', 'All nodes'], ['Multisite on', '[clustering] multisite = true', 'Manager, search heads'], ['Site list', 'available_sites = site1,site2', 'Manager'], ['Copies', 'site_replication_factor = origin:2,total:3', 'Manager'], ['Searchable copies', 'site_search_factor = origin:1,total:2', 'Manager'], ['Affinity off', 'site = site0', 'Search head'], ['Forward to all sites', 'site = site0', 'Forwarder with discovery'], ['Change a search head site', 'splunk edit cluster-manager &lt;uri&gt; -site site2', 'Search head'], ['Unblock indexing', 'splunk set indexing-ready', 'Manager'], ['Convert legacy buckets', 'constrain_singlesite_buckets = false', 'Manager'], ['Site numbers', 'site1 to site63', '']])}</div>`);
$('#cf', ch).oninput = e => $$('tbody tr', ch).forEach(r => r.hidden = !r.textContent.toLowerCase().includes(e.target.value.toLowerCase()));
});

module('glossary', { group: 'Operate' }, add => {
const G = [['available_sites', 'The sites the manager looks after.'], ['Disaster recovery', 'Carrying on after losing a site.'], ['Explicit site', 'A site named in a site factor.'], ['Legacy bucket', 'A bucket created before migration to multisite.'], ['Non-explicit site', 'A site not named in a site factor.'], ['Origin site', 'The site where data first entered the cluster.'], ['Reserve copy', 'A copy owed but not yet assigned to a peer.'], ['Search affinity', 'Local search heads reading local copies.'], ['Site', 'A group of nodes declared to be together.'], ['site0', 'Special value that disables site preference.'], ['site_replication_factor', 'Where and how many copies to keep.'], ['site_search_factor', 'Where and how many searchable copies to keep.'], ['Standby manager', 'A spare manager prepared in advance.']];
const el = add('glossary', 'Glossary', `<h1>Glossary</h1><p class="lead">Every term in plain language.</p><input type="search" id="gf" placeholder="Search a term…" aria-label="Search glossary"><dl class="card">${G.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>`);
$('#gf', el).oninput = e => $$('dl>div', el).forEach(d => d.hidden = !d.textContent.toLowerCase().includes(e.target.value.toLowerCase()));
});

module('quiz', { group: 'Prove it' }, add => {
const el = add('quiz', 'Final quiz', `<h1>Final quiz</h1><p class="lead">Answer to see why. Score 80% or more to complete the course.</p><div id="quiz"></div><div class="card"><b id="score"></b><div class="row" style="margin-top:8px"><button id="retry">Retry quiz</button></div></div><small>Behavior differs between versions, so confirm against yours.</small>`);
const Q = [['Which two values are required in a site replication factor?', ['origin and total', 'site1 and site2', 'total only'], 0, 'Named sites are optional.'], ['What is the origin site?', ['The manager site', 'Where the data first entered the cluster', 'Always site1'], 1, 'It differs from bucket to bucket.'], ['How many manager nodes control a two-site cluster?', ['One', 'One per site, both active', 'None'], 0, 'A standby may be prepared, but one is active.'], ['What does search affinity need on a site?', ['A searchable copy and a local search head', 'The manager', 'A deployer'], 0, 'Both are required.'], ['site = site0 on a search head does what?', ['Disables search affinity', 'Makes it the primary', 'Stops searching'], 0, 'It may then read any site.'], ['origin:2,total:3 on two sites: copies on the other site?', ['0', '1', '2'], 1, 'Three total minus two on the origin.'], ['Which command unblocks indexing after a manager restart with a site missing?', ['splunk set indexing-ready', 'splunk apply cluster-bundle', 'splunk rolling-restart'], 0, 'Run it on the manager.'], ['After migration, buckets created earlier by default…', ['Follow site factors', 'Keep single-site factors', 'Are deleted'], 1, 'Unless constrain_singlesite_buckets is false.'], ['Where should most members of a stretched search head cluster be?', ['The primary site', 'Split evenly', 'With the deployer only'], 0, 'So a captain can still be elected.'], ['What happens to a peer moved to a new site?', ['Keeps its data', 'Is wiped, reinstalled and rejoins as new', 'Becomes manager'], 1, 'Delete the installation and its bucket copies.']];
let answered = 0, right = 0;
function quiz() { answered = right = 0; $('#quiz', el).innerHTML = ''; $('#score', el).textContent = S.best != null ? `Best score so far: ${S.best}%` : `0 of ${Q.length} answered`;
  Q.forEach(([q, opts, a, why], i) => { const c = document.createElement('div'); c.className = 'card'; c.innerHTML = `<b>${i + 1}. ${q}</b>` + opts.map(o => `<button class="opt">${o}</button>`).join('') + '<div aria-live="polite"></div>';
    const bs = [...c.querySelectorAll('.opt')];
    bs.forEach((b, j) => b.onclick = () => { if (c.dataset.a) return; c.dataset.a = 1; answered++; if (j === a) right++; else b.classList.add('wrong'); bs[a].classList.add('right'); bs.forEach(x => x.setAttribute('aria-disabled', 'true'));
      c.lastChild.innerHTML = `<div class="callout"><b>${j === a ? 'Correct.' : 'Not quite.'}</b> ${why}</div>`;
      let t = `${answered} of ${Q.length} answered, ${right} correct`;
      if (answered === Q.length) { const p = Math.round(right / Q.length * 100); S.best = Math.max(S.best || 0, p); store.set(S); t = `You scored ${p}%. ` + (p >= 80 ? 'Course quiz passed.' : 'Review the modules and retry.'); if (p >= 80) completeId('quiz'); }
      $('#score', el).textContent = t; });
    $('#quiz', el).append(c); }); }
$('#retry', el).onclick = quiz; onReset(quiz); quiz();
});
