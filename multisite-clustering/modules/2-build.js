module('plan', {
  group: 'Build', docs: ['overview', 'srf', 'conf'],
  plain: 'Decide what you must survive before typing any command. The factors follow from that decision.',
  words: '<b>WAN link</b>: the network between sites. <b>Single-site factors</b>: the old replication_factor and search_factor, which still exist.',
  learned: ['Require copies on more than one site', 'Count peers per site against the copies each must hold', 'Keep the single-site factors no larger than the smallest site']
}, add => {
const el = add('plan', 'Plan your sites', `<h1>Plan before you build</h1><p class="lead">Answer, then read the suggestion.</p>
<div class="card"><label style="display:block"><input type="checkbox" id="q1" checked> We must keep searching quickly after losing a site</label><label style="display:block"><input type="checkbox" id="q2" checked> Users on both sites should search locally</label><label>Peers on the smallest site <input type="number" id="p" min="1" value="3"></label><div id="s" aria-live="polite"></div></div>
<h2>Checklist</h2>${table(['Check', 'Why'], [['A search head on each site that needs affinity', 'Without one there is nothing local to search from'], ['Network capacity between sites', 'All cross-site replication travels over it'], ['A standby manager on another site', 'The only manager may be on the failed site'], ['The single-system requirements still apply', 'Versions, operating system and clock sync as in single-site clustering']])}`);
const calc = () => {
  const dr = $('#q1', el).checked, aff = $('#q2', el).checked, p = +$('#p', el).value || 1;
  const rf = 'origin:2,total:3', sf = dr || aff ? 'origin:1,total:2' : 'origin:1,total:1', single = Math.min(p, 3);
  $('#s', el).innerHTML = code(`site_replication_factor = ${rf}\nsite_search_factor = ${sf}${p < 3 ? `\nreplication_factor = ${single}\nsearch_factor = ${Math.min(single, 2)}` : ''}`) +
    (p < 2 ? '<p class="bad"><b>A site with one peer cannot hold two copies of the data it receives.</b> Add a peer.</p>' : p < 3 ? '<p>The old single-site factors stay in the configuration with defaults 3 and 2. Because a site has fewer than 3 peers they must be lowered, or the cluster reports that factors are not met.</p>' : '<p>This keeps two copies where data arrives and one on the other site. It is a starting point for two sites, not a rule.</p>');
};
el.addEventListener('input', calc); calc();
});

module('configure', {
  group: 'Build', docs: ['conf', 'cli', 'overview'],
  plain: 'The same steps as an ordinary cluster, with one extra label on every server: which site it is in.',
  words: '<b>multisite = true</b>: switches the mode on. <b>available_sites</b>: the list of sites the manager looks after.',
  learned: ['Every node sets site', 'Manager and search heads also set multisite = true', 'The manager waits for enough peers on the right sites before indexing']
}, add => {
const el = add('configure', 'Configure the nodes', `<h1>Configure a two-site cluster</h1><p class="lead">Type your values and copy the settings.</p>
<div class="card"><label>Manager host<input type="text" id="m" value="cm.example.com"></label><label>Manager site<input type="text" id="ms" value="site1"></label><label>site_replication_factor<input type="text" id="r" value="origin:2,total:3"></label><label>site_search_factor<input type="text" id="s" value="origin:1,total:2"></label></div><div class="card" id="st"></div>`);
const gen = () => {
  const v = id => $(id, el).value.trim(), mu = `https://${v('#m')}:8089`;
  stepper($('#st', el), [
    ['Manager node', `<p><code>server.conf</code>, then restart.</p>${code(`[general]\nsite = ${v('#ms')}\n\n[clustering]\nmode = manager\nmultisite = true\navailable_sites = site1,site2\nsite_replication_factor = ${v('#r')}\nsite_search_factor = ${v('#s')}\npass4SymmKey = <security_key>\ncluster_label = cluster1`)}<p>Or with the command line:</p>${code(`splunk edit cluster-config -mode manager -multisite true -available_sites site1,site2 -site ${v('#ms')} -site_replication_factor ${v('#r')} -site_search_factor ${v('#s')} -secret <security_key>\nsplunk restart`)}`],
    ['Peers on each site', `<p>Repeat per peer, with its own site.</p>${code(`splunk edit cluster-config -mode peer -site site1 -manager_uri ${mu} -replication_port 9887 -secret <security_key>\nsplunk restart`)}${code(`splunk edit cluster-config -mode peer -site site2 -manager_uri ${mu} -replication_port 9887 -secret <security_key>\nsplunk restart`)}`],
    ['A search head on each site', `${code(`splunk edit cluster-config -mode searchhead -site site1 -manager_uri ${mu} -secret <security_key>\nsplunk restart`)}<p>In <code>server.conf</code> this is <code>site</code> under <code>[general]</code> and <code>multisite = true</code> under <code>[clustering]</code>.</p>`],
    ['Check', `<p>Open the manager dashboard and confirm both factors are met.</p>${code('splunk show cluster-status')}<p>Do not restart the manager while it is waiting for peers to join.</p>`]]);
};
$$('input', el).forEach(i => i.addEventListener('input', gen)); gen();
});

module('forwarders', {
  group: 'Build', docs: ['disco'],
  plain: 'With indexer discovery a forwarder can be told which site it belongs to, so it sends data to peers nearby.',
  words: '<b>Indexer discovery</b>: forwarders ask the manager for the peer list. <b>site0</b> on a forwarder: send to all peers on all sites.',
  learned: ['A forwarder with a site sends only to that site', 'Its site determines the origin of its data', 'site0 spreads data over every site']
}, add => {
const el = add('forwarders', 'Forwarders and sites', `<h1>Which site receives the data?</h1><p class="lead">With indexer discovery, set the forwarder's site.</p>
<div class="card"><div class="row" id="b"><button data-s="site1">site1</button><button data-s="site2">site2</button><button data-s="site0">site0</button></div><div id="out" aria-live="polite"></div></div>
<p>The rest of the discovery setup (<code>outputs.conf</code> on the forwarder, <code>[indexer_discovery]</code> on the manager) is the same as for a single-site cluster.</p>`);
const pick = s => { $$('#b button', el).forEach(b => b.classList.toggle('sel', b.dataset.s === s)); $('#out', el).innerHTML = '<h3>Forwarder: server.conf</h3>' + code(`[general]\nsite = ${s}`) + `<p>${s === 'site0' ? 'Data goes to peers on all sites.' : `Data goes to peers on ${s} only, so ${s} is its origin site.`}</p>`; };
$('#b', el).onclick = e => { const b = e.target.closest('[data-s]'); if (b) pick(b.dataset.s); }; pick('site1');
});

module('migrate', {
  group: 'Build', docs: ['migrate'],
  plain: 'You can turn an existing cluster into a multisite one. Old data keeps its old rules unless you ask otherwise.',
  words: '<b>Legacy bucket</b>: created before the migration. <b>constrain_singlesite_buckets</b>: whether legacy buckets keep single-site rules.',
  learned: ['Keep the old replication_factor and search_factor', 'Use maintenance mode while changing nodes', 'Legacy buckets stay single-site unless you set constrain_singlesite_buckets = false']
}, add => {
const el = add('migrate', 'Migrate from single-site', `<h1>From single-site to multisite</h1><p class="lead">Follow the order.</p><div class="card" id="st"></div>
<h2>What happens to old buckets</h2><div class="card"><label><input type="checkbox" id="c"> constrain_singlesite_buckets = false</label><div class="callout" id="r" aria-live="polite"></div></div><h2>Put it in order</h2><div class="card" id="ord"></div>`);
stepper($('#st', el), [['Check versions', '<p>All nodes must follow the version compatibility rules; upgrade first if needed.</p>'], ['Reconfigure the manager and restart', code('splunk edit cluster-config -mode manager -multisite true -available_sites site1,site2 -site site1 -site_replication_factor origin:2,total:3 -site_search_factor origin:1,total:2\nsplunk restart') + '<p>Keep <code>replication_factor</code> and <code>search_factor</code>. The new totals must be at least as large.</p>'], ['Enable maintenance mode', code('splunk enable maintenance-mode')], ['Give each peer its site', code('splunk edit cluster-config -site site1') + '<p>You are prompted to restart.</p>'], ['Give each search head its site', code('splunk edit cluster-manager https://cm.example.com:8089 -site site1')], ['Disable maintenance mode', code('splunk disable maintenance-mode')], ['Forwarders', '<p>If they use indexer discovery, assign each one a site.</p>']]);
const calc = () => $('#r', el).innerHTML = $('#c', el).checked ? 'Old buckets follow the <b>multisite</b> factors. The cluster must create and move copies, which can take a long time. Restart the manager after changing it.' : 'Default: old buckets keep the <b>single-site</b> factors; only new buckets follow the site factors.';
$('#c', el).onchange = calc; calc();
order($('#ord', el), ['Configure the manager for multisite and restart', 'Enable maintenance mode', 'Set the site on every peer', 'Set the site on every search head', 'Disable maintenance mode']);
});

module('shc', {
  group: 'Operate', docs: ['shc', 'affinity'],
  plain: 'A search head cluster is a separate thing. It can be stretched over sites, but it votes by majority, so where you put its members matters.',
  words: '<b>Captain</b>: the elected leader of a search head cluster. <b>Majority</b>: more than half of all its members.',
  learned: ['Search head clusters have no multisite mode of their own', 'Put the majority of members on the primary site', 'Each member still gets a site value for affinity']
}, add => {
const el = add('shc', 'Search head clusters across sites', `<h1>Stretching a search head cluster</h1><p class="lead">Place five members and fail a site.</p>
<div class="card"><label>Members on site1 (of 5) <output id="o"></output><input type="range" id="n" min="0" max="5" value="3"></label><div class="row"><button data-d="1">Lose site1</button><button data-d="2">Lose site2</button></div><div class="callout" id="r" aria-live="polite"></div></div>
<p>Learn the voting itself in the <a href="../search-head-clustering/index.html#quorum">Search Head Clustering majority lab</a>.</p>`);
let d = 1;
const calc = () => { const a = +$('#n', el).value; $('#o', el).value = a; const left = d === 1 ? 5 - a : a;
  $('#r', el).innerHTML = left >= 3 ? `Losing site${d} leaves ${left} members: <b class="ok">a captain can be elected.</b>` : `Losing site${d} leaves ${left} members: <b class="bad">no majority.</b> Ad hoc searches only until you recover.`;
  $$('[data-d]', el).forEach(b => b.classList.toggle('sel', +b.dataset.d === d)); };
$('#n', el).oninput = calc; $$('[data-d]', el).forEach(b => b.onclick = () => { d = +b.dataset.d; calc(); }); calc();
});
