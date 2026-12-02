module('home', { group: 'Start' }, add => {
const home = add('home', 'Start here', `
 <div class="hero"><h1>Survive the loss of a whole data centre</h1><p class="lead">How an indexer cluster spans several sites: where copies go, how searches stay local, what happens when a site fails, and how to build or migrate one.</p></div>
 <div class="callout">New to clustering altogether? Take the <a href="../indexer-clustering/index.html">Indexer Clustering Academy</a> first. This course assumes you know what a bucket, a peer and a primary copy are, and reminds you as it goes.</div>
 <h2>Pick a path</h2><div class="grid" id="paths"></div>
 <h2>All modules</h2><input type="search" id="find" placeholder="Search modules: site factor, affinity…" aria-label="Search modules"><div class="grid tiles" id="tiles"></div>
 <p><small>Unofficial training material. Not affiliated with or endorsed by Splunk. Checked against Splunk Enterprise 10.4 documentation in December 2026; confirm against your version before touching production.</small></p>`);
const lanes = ['M110 60H490', 'M110 45C250 5 350 5 490 45', 'M110 75C250 115 350 115 490 75'];
home.querySelector('.hero').insertAdjacentHTML('beforeend', `<svg class="banner" viewBox="0 0 600 120" aria-hidden="true">${lanes.map((d, i) => `<path d="${d}" fill="none" stroke="var(--line)" stroke-width="2"/>${calm ? '' : `<circle r="5" fill="#12a574"><animateMotion dur="2.8s" begin="${-i * .9}s" repeatCount="indefinite" path="${d}"/></circle>`}`).join('')}<rect class="core" x="10" y="30" width="100" height="60" rx="14"/><text x="60" y="65">Site 1</text><rect class="core" x="490" y="30" width="100" height="60" rx="14"/><text x="540" y="65">Site 2</text></svg>`);
});

module('what', {
  group: 'Understand', docs: ['about'],
  plain: 'A normal cluster protects you from a broken server. It does not know where its servers are. A <b>multisite</b> cluster knows, and keeps copies in more than one place, so a fire or power cut in one building does not take your data with it.',
  words: '<b>Site</b>: a group of nodes you declare to be together, usually one data centre. <b>Disaster recovery (DR)</b>: carrying on after losing a site. <b>Search affinity</b>: searching only local copies.',
  learned: ['Two benefits: disaster recovery and search affinity', 'Every node is assigned a site', 'One manager node still controls the whole cluster']
}, add => {
const el = add('what', 'Why multisite?', `<h1>Why spread a cluster over sites?</h1><p class="lead">Example: a bank with data centres in Boston and Philadelphia. Pick an event.</p>
<div class="card"><div class="row" id="scen"></div><div class="ba"><div><h3>Single-site cluster stretched over both</h3><div id="solo"></div></div><div class="arrow">→</div><div><h3>Multisite cluster</h3><div id="team"></div></div></div></div>
<h2>What changes compared with single-site</h2>${table(['Topic', 'Single-site', 'Multisite'], [['Where nodes are', 'The cluster does not know', 'Every node has a site'], ['Copy rules', 'replication_factor, search_factor', 'site_replication_factor, site_search_factor'], ['Searching', 'Any peer with a primary', 'Local peers whenever possible'], ['Repair', 'Anywhere', 'Respects site boundaries where applicable']])}`);
const SC = [['Boston loses power', 'Copies were placed at random. Some buckets may have had every copy in Boston.', 'The factors require copies in Philadelphia, so indexing and searching continue there.'], ['An analyst in Boston searches', 'The search may read from Philadelphia and cross the link between sites.', 'With search affinity it reads Boston copies only.'], ['The link bill', 'Search traffic crosses sites all the time.', 'Replication still crosses sites, but searches normally do not.']];
$('#scen', el).innerHTML = SC.map((s, i) => `<button data-i="${i}">${s[0]}</button>`).join('');
const pick = i => { $('#solo', el).innerHTML = `<div class="ev">${SC[i][1]}</div>`; $('#team', el).innerHTML = `<div class="ev">${SC[i][2]}</div>`; $$('#scen button', el).forEach((b, k) => b.classList.toggle('sel', k === i)); };
$('#scen', el).onclick = e => { const b = e.target.closest('[data-i]'); if (b) pick(+b.dataset.i); }; pick(0);
});

module('arch', {
  group: 'Understand', docs: ['arch', 'overview'],
  plain: 'Each site has its own store-keepers and, ideally, its own place to search from. A single coordinator looks after everything.',
  words: '<b>Origin site</b>: the site where a piece of data first entered the cluster. <b>site1, site2…</b>: the names Splunk uses for sites.',
  learned: ['A typical layout has peers and a search head on every site', 'The manager lives on one site but controls all', 'Sites are named site1 to site63']
}, add => {
const el = add('arch', 'Multisite architecture', `<h1>What runs where</h1><p class="lead">Click a part.</p>
<div class="card"><svg viewBox="0 0 640 250" role="img" aria-label="Two site cluster">
${flow('M270 150H370', 'ok')}${flow('M370 175H270', 'ok', 1.2)}
<rect x="10" y="70" width="270" height="170" rx="14" fill="none" stroke="var(--line2)" stroke-dasharray="6 5"/><rect x="360" y="70" width="270" height="170" rx="14" fill="none" stroke="var(--line2)" stroke-dasharray="6 5"/>
<g data-p="mgr">${box(250, 6, 140, 'Manager node', 'one only')}</g>
<g data-p="sh">${box(85, 82, 120, 'Search head', 'site1')}${box(435, 82, 120, 'Search head', 'site2')}</g>
<g data-p="peer">${box(25, 160, 115, 'Peer', 'site1')}${box(150, 160, 115, 'Peer', 'site1')}${box(375, 160, 115, 'Peer', 'site2')}${box(500, 160, 115, 'Peer', 'site2')}</g></svg>
<div class="callout" id="info" aria-live="polite"></div></div>
<h2>A common two-site example</h2><p>One manager on either site, three peers and one search head on each site: nine instances.</p>`);
const INFO = { mgr: '<b>Manager node</b>: physically on one site and controls the whole cluster. It is not really a member of any site, but it still needs a <code>site</code> setting because it has a built-in search head, which is for testing only.', sh: '<b>Search heads</b>: one on each site that should search locally.', peer: '<b>Peers</b>: each belongs to exactly one site. They copy data to peers on their own site and across sites.' };
$$('[data-p]', el).forEach(g => { g.style.cursor = 'pointer'; g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.onclick = () => $('#info', el).innerHTML = INFO[g.dataset.p]; g.onkeydown = e => { if (e.key === 'Enter') g.onclick(); }; });
$('#info', el).innerHTML = INFO.mgr;
});

module('srf', {
  group: 'Understand', docs: ['srf', 'ssf'],
  plain: 'Instead of saying only "keep three copies", you now say how many copies the site that received the data keeps, optionally how many each named site keeps, and how many exist in total.',
  words: '<b>origin:n</b>: minimum copies on the site where data arrived. <b>siteX:n</b>: minimum on that site (an <b>explicit</b> site). <b>total:n</b>: copies across the cluster.',
  learned: ['origin and total are required', 'A site not named is guaranteed copies only when it is the origin', 'The origin site gets the larger of origin and its own value']
}, add => {
const el = add('srf', 'Site replication factor', `<h1>Decode the site replication factor</h1><p class="lead">Set the values and see where copies of one bucket land, depending on where the data arrived.</p>
<div class="card"><div class="row"><label>Sites <select id="n"><option>2</option><option selected>3</option><option>4</option></select></label><label>origin <input type="number" id="o" min="1" max="6" value="2"></label><label>total <input type="number" id="t" min="1" max="16" value="4"></label></div>
<p><small>Per-site minimum. 0 means the site is not named in the setting.</small></p><div class="row" id="sites"></div><div id="line"></div><div class="callout" id="msg" aria-live="polite"></div><div id="out"></div></div>
<h2>The site search factor</h2><p><code>site_search_factor</code> uses the same syntax for <b>searchable</b> copies. Its values and named sites must be a subset of those in the replication factor, because you cannot have a searchable copy where there is no copy.</p>
<p><b>Examples:</b> <code>origin:2,total:3</code> on two sites keeps two copies where data arrives and one on the other site. <code>origin:2,site1:1,site2:1,site3:1,total:4</code> gives every one of three sites a copy, and the origin two.</p>`);
const val = [1, 1, 1, 0];
const sites = () => { const n = +$('#n', el).value; $('#sites', el).innerHTML = Array.from({ length: n }, (_, i) => `<label>site${i + 1} <input type="number" min="0" max="6" value="${val[i]}" data-s="${i}"></label>`).join(''); };
const calc = () => {
  const n = +$('#n', el).value, o = +$('#o', el).value || 0, t = +$('#t', el).value || 0, v = $$('#sites input', el).map(i => +i.value || 0);
  const named = v.map((x, i) => x ? `site${i + 1}:${x}, ` : '').join('');
  $('#line', el).innerHTML = code(`site_replication_factor = origin:${o}, ${named}total:${t}`);
  const sum = v.reduce((a, b) => a + b, 0);
  const mins = k => v.map((x, i) => i === k ? Math.max(x, o) : x);
  const need = v.some(x => !x) ? sum + o : Math.max(...v.map((_, k) => mins(k).reduce((a, b) => a + b, 0)));
  if (o < 1 || t < need) { $('#msg', el).innerHTML = `<b class="bad">Not valid.</b> With these values total must be at least ${need}, and origin at least 1. An invalid setting stops the manager from starting.`; $('#out', el).innerHTML = ''; return; }
  const rows = v.map((_, k) => { const c = mins(k); let left = t - c.reduce((a, b) => a + b, 0); const spare = v.map((x, i) => x ? -1 : i).filter(i => i >= 0 && i !== k); const pool = spare.length ? spare : v.map((_, i) => i);
    for (let j = 0; left > 0; j++, left--) c[pool[j % pool.length]]++;
    return [`<b>site${k + 1}</b>`, ...c.map(String)]; });
  $('#msg', el).innerHTML = `<b class="ok">Valid.</b> ${t} copies of every bucket. Each site needs at least as many peers as the copies it must hold.`;
  $('#out', el).innerHTML = table(['Data arrives at', ...Array.from({ length: n }, (_, i) => `copies on site${i + 1}`)], rows) + '<small>Copies above the minimums may land differently in a real cluster; this spreads them evenly over unnamed sites.</small>';
};
$('#n', el).onchange = () => { sites(); calc(); };
el.addEventListener('input', e => { if (e.target.dataset.s !== undefined) val[+e.target.dataset.s] = +e.target.value; calc(); });
sites(); calc();
});

module('affinity', {
  group: 'Understand', docs: ['affinity', 'arch'],
  plain: 'If a site holds a full searchable copy of the data and has its own search head, searches can stay inside the building.',
  words: '<b>Search affinity</b>: local search heads read local copies. <b>Valid site</b>: it has a full set of primary copies. <b>site0</b>: a setting that turns affinity off for a search head.',
  learned: ['Affinity needs a searchable copy on the site and a search head there', 'It is on by default', 'If a site is temporarily incomplete, remote peers fill the gap']
}, add => {
const el = add('affinity', 'Search affinity', `<h1>Keep searches local</h1><p class="lead">Two sites. Change the settings and see where a site2 search reads from.</p>
<div class="card"><div class="row"><label>site_search_factor <select id="ssf"><option value="2">origin:1, total:2</option><option value="1">origin:1, total:1</option></select></label><label>Search head site <select id="sh"><option value="site2">site2</option><option value="site0">site0 (affinity off)</option></select></label><label><input type="checkbox" id="down"> A site2 peer just failed</label></div>
<div class="ba"><div><h3>Site 1 (data arrives here)</h3><div id="a"></div></div><div class="arrow" id="ar">→</div><div><h3>Site 2</h3><div id="b"></div></div></div><div class="callout" id="r" aria-live="polite"></div></div>
<h2>How the search travels</h2><p>The search head still sends the request to peers on all sites, but only the peers on its own site search their primary copies and answer.</p>`);
const calc = () => {
  const two = $('#ssf', el).value === '2', off = $('#sh', el).value === 'site0', down = $('#down', el).checked;
  $('#a', el).innerHTML = '<div class="ev">Searchable copy of every bucket</div>';
  $('#b', el).innerHTML = `<div class="ev">${two ? 'Searchable copy of every bucket' : 'No searchable copy'}${down && two ? ', temporarily with gaps' : ''}</div>`;
  $('#r', el).innerHTML = off ? 'Affinity is <b>off</b>: the search head may get results from peers on any site.' : !two ? '<b class="bad">No affinity for site2.</b> Only one searchable copy exists and it is on the origin site, so the search reads across the link.' : down ? '<b>Mostly local.</b> While site2 repairs itself, peers on site1 answer for the missing buckets so results stay complete.' : '<b class="ok">Fully local.</b> Only site2 peers answer.';
};
el.addEventListener('change', calc); calc();
});

module('sitefail', {
  group: 'Understand', docs: ['arch', 'restartidx'],
  plain: 'When a whole site goes dark, the other sites already hold copies and carry on. How much protection remains depends on the numbers you chose beforehand.',
  words: '<b>Site failover</b>: carrying on from the other sites. <b>Reserve copy</b>: a copy the cluster owes but has not yet placed on any peer.',
  learned: ['Data survives only if copies were required on another site', 'Fast search recovery also needs a searchable copy elsewhere', 'Some owed copies stay in reserve until a suitable peer exists']
}, add => {
const el = add('sitefail', 'Site failure simulator', `<h1>Switch off a site</h1><p class="lead">Two sites, data arriving at both. Choose your factors, then pull the plug.</p>
<div class="card"><div class="row"><label>Replication <select id="rf"><option value="1,2">origin:1, total:2</option><option value="2,3" selected>origin:2, total:3</option><option value="2,2">origin:2, total:2</option></select></label><label>Search <select id="sf"><option value="1,2" selected>origin:1, total:2</option><option value="1,1">origin:1, total:1</option></select></label></div>
<div class="grid" id="sites"></div><div class="row"><button class="primary" id="k1">Fail site1 (manager lives here)</button><button id="k2">Fail site2</button><button id="rs">Restore</button></div><div class="callout" id="r" aria-live="polite"></div></div>`);
let dead = 0;
const draw = () => {
  const [ro, rt] = $('#rf', el).value.split(',').map(Number), [, st] = $('#sf', el).value.split(',').map(Number);
  const remoteCopy = rt > ro, remoteSearch = st > 1 && remoteCopy;
  $('#sites', el).innerHTML = [1, 2].map(i => `<div class="card"><b>site${i}</b> <span class="tag ${dead === i ? 'warn' : 'ok'}">${dead === i ? 'down' : 'up'}</span><p><small>Data that arrived here: ${ro} cop${ro > 1 ? 'ies' : 'y'} here, ${rt - ro} on the other site.</small></p></div>`).join('');
  if (!dead) return $('#r', el).innerHTML = remoteCopy ? 'Both sites up. Every bucket has a copy on the other site.' : '<b class="bad">Warning:</b> no copy is required on the other site, so these settings give no disaster recovery.';
  let t = !remoteCopy ? `<b class="bad">Data that arrived at site${dead} is unavailable.</b> It had no copy elsewhere.` : remoteSearch ? '<b class="ok">Searches continue.</b> The other site holds searchable copies.' : '<b class="bad">Data survives but is not immediately searchable:</b> index files must be rebuilt on the surviving site first.';
  t += dead === 1 ? ' <b>The manager is also gone</b>: bring up a standby manager on site2 (next module).' : ' The manager on site1 stays up, so indexing continues as usual.';
  $('#r', el).innerHTML = t;
};
$('#k1', el).onclick = () => { dead = 1; draw(); }; $('#k2', el).onclick = () => { dead = 2; draw(); };
$('#rs', el).onclick = () => { dead = 0; draw(); }; $$('select', el).forEach(s => s.onchange = draw); onReset(() => { dead = 0; draw(); }); draw();
});

module('manager', {
  group: 'Understand', docs: ['mfail', 'replace', 'restartidx'],
  plain: 'There is only one coordinator and it sits in one of your buildings. If that building is lost, you must start a spare in another.',
  words: '<b>Standby manager</b>: prepared in advance on another site. <b>indexing-ready</b>: a command that unblocks indexing.',
  learned: ['Prepare the standby before you need it', 'Peers keep streaming to their current targets meanwhile', 'After a manager restart with a site missing, run set indexing-ready']
}, add => {
const el = add('manager', 'Manager site failure', `<h1>When the manager's site is lost</h1><p class="lead">Walk through the recovery.</p><div class="card" id="st"></div><h2>Put it in order</h2><div class="card" id="ord"></div>`);
stepper($('#st', el), [['Before: prepare a standby', '<p>Configure a standby manager on a site that does not host the active one, and keep its files up to date.</p>'], ['The site fails', '<p>Peers keep streaming to their current targets, dropping any that have vanished. Nothing coordinates repairs.</p>'], ['Bring up the standby', '<p>Activate it, and make sure peers and search heads can find it, for example through DNS.</p>'], ['Unblock indexing', '<p>A starting manager blocks indexing until enough peers exist to meet the replication factor. With a site missing that may never happen, so run:</p>' + code('splunk set indexing-ready -auth admin:<password>')], ['When the site returns', '<p>Point its peers at the new manager.</p>']]);
order($('#ord', el), ['Prepare a standby manager on another site', 'Bring up the standby after the failure', 'Make nodes point to it', 'Run splunk set indexing-ready', 'Repoint the returning site']);
});
