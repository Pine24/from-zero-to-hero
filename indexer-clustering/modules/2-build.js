module('requirements', {
  group: 'Build', docs: ['req', 'overview', 'migrate'],
  plain: 'Check these before installing anything. Mismatches between servers are easier to fix now than later.',
  words: '<b>Instance</b>: one installation of Splunk. <b>NTP</b>: the service that keeps clocks in step.',
  learned: ['Separate machines, same operating system and version, synchronized clocks', 'Manager version ≥ search head version ≥ peer version', 'Moving an indexer into a cluster is one-way']
}, add => {
const el = add('requirements', 'Requirements', `<h1>Before you build</h1><p class="lead">Tick each item as you confirm it.</p>
<div class="card" id="chk"></div><h2>Version checker</h2><div class="card"><div class="row"><label>Manager <select id="vm"></select></label><label>Search head <select id="vs"></select></label><label>Peers <select id="vp"></select></label></div><div class="callout" id="vr" aria-live="polite"></div></div>
<h2>Moving existing indexers in</h2><p>A standalone indexer can become a peer at any time. New data is replicated; data it already holds is <b>not</b> automatically copied, though it stays searchable. There is no supported way back to non-clustered.</p>`);
const C = ['Each node (manager, peers, search heads) is its own instance on its own machine or VM', 'At least RF peers, plus a manager and a search head', 'Same operating system and version on every node', 'Clocks synchronized, ideally with NTP', 'All peers run exactly the same Splunk version, down to the maintenance level', 'Peers have identical hardware and the same disk size (best practice)', 'Management, replication and receiving ports are open', 'Disk sized for all copies, with headroom', 'A security key chosen and stored safely'];
$('#chk', el).innerHTML = C.map(c => `<label style="display:block"><input type="checkbox"> ${c}</label>`).join('') + '<p><b id="cnt"></b></p>';
const count = () => $('#cnt', el).textContent = `${$$('#chk input:checked', el).length} of ${C.length} confirmed`;
$('#chk', el).onchange = count; count();
const V = ['10.0', '10.2', '10.4'];
['#vm', '#vs', '#vp'].forEach(s => $(s, el).innerHTML = V.map(v => `<option${v === '10.4' ? ' selected' : ''}>${v}</option>`).join(''));
const ver = () => { const [m, s, p] = ['#vm', '#vs', '#vp'].map(x => V.indexOf($(x, el).value)); const bad = [];
  if (m < s) bad.push('the manager is older than the search head'); if (m < p) bad.push('the manager is older than the peers'); if (s < p) bad.push('the search head is older than the peers');
  $('#vr', el).innerHTML = bad.length ? `<b class="bad">Not supported:</b> ${bad.join('; ')}.` : '<b class="ok">This order is allowed.</b> The manager may also be at most three minor levels above the peers; check the exact matrix for your versions.'; };
['#vm', '#vs', '#vp'].forEach(s => $(s, el).onchange = ver); ver();
});

module('deploy', {
  group: 'Build', docs: ['en', 'peers', 'sh', 'fwdm'],
  plain: 'Set up the coordinator first, then the store-keepers, then the searcher. Each one restarts once.',
  words: '<b>pass4SymmKey</b>: the shared secret that lets nodes trust each other. <b>Manager URI</b>: the manager\'s address with its management port.',
  learned: ['Manager first, then at least RF peers, then search heads', 'The security key must match everywhere', 'Do not restart the manager while it is waiting for peers to join']
}, add => {
const el = add('deploy', 'Build the cluster', `<h1>Build a cluster, command by command</h1><p class="lead">Type your values and the commands update. Replace anything in angle brackets.</p>
<div class="card"><label>Manager host<input type="text" id="m" value="cm.example.com"></label><label>Peer hosts, comma separated<input type="text" id="p" value="idx1.example.com, idx2.example.com, idx3.example.com"></label><label>Replication port<input type="text" id="rp" value="9887"></label><label>Replication factor<input type="number" id="rf" value="3" min="1"></label><label>Search factor<input type="number" id="sf" value="2" min="1"></label></div>
<div class="callout" id="warn" aria-live="polite"></div><h2>Walk through it</h2><div class="card" id="st"></div><h2>Put it in order</h2><div class="card" id="ord"></div>
<p>The same can be done in Splunk Web: <b>Settings → Indexer clustering → Enable indexer clustering</b>, then choose the node type.</p>`);
const gen = () => {
  const v = id => $(id, el).value.trim(), hosts = v('#p').split(',').map(x => x.trim()).filter(Boolean), rf = +v('#rf'), sf = +v('#sf');
  $('#warn', el).innerHTML = sf > rf ? '<b class="bad">The search factor cannot exceed the replication factor.</b>' : hosts.length < rf ? `<b class="bad">You listed ${hosts.length} peers but need at least ${rf}.</b> The manager blocks indexing until RF peers have joined.` : '<b class="ok">Counts look consistent.</b>';
  const mu = `https://${v('#m')}:8089`;
  stepper($('#st', el), [
    ['Enable the manager node', `<p>On the manager, add to <code>server.conf</code>, then restart.</p>${code(`[clustering]\nmode = manager\nreplication_factor = ${rf}\nsearch_factor = ${sf}\npass4SymmKey = <security_key>\ncluster_label = cluster1`)}`],
    ['Enable every peer', `<p>Run on each peer.</p>${(hosts.length ? hosts : ['<peer_host>']).map(h => code(`# on ${h}\nsplunk edit cluster-config -mode peer -manager_uri ${mu} -replication_port ${v('#rp')} -secret <security_key>\nsplunk restart`)).join('')}`],
    ['Enable the search head', code(`splunk edit cluster-config -mode searchhead -manager_uri ${mu} -secret <security_key>\nsplunk restart`)],
    ['Check it', '<p>On the manager open <b>Settings → Indexer clustering</b>. All data should be searchable and both factors met.</p>' + code('splunk show cluster-status')],
    ['Send the manager\'s own logs to the peers', '<p>Best practice: set the manager to forward its internal data to the indexers, so it survives if that server fails.</p>'],
    ['Next', '<p>Add your indexes with the configuration bundle, then connect forwarders.</p>']]);
};
$$('input', el).forEach(i => i.addEventListener('input', gen)); gen();
order($('#ord', el), ['Enable and restart the manager node', 'Enable and restart at least RF peers', 'Enable and restart the search head', 'Check the manager dashboard', 'Add indexes and connect forwarders']);
});

module('bundle', {
  group: 'Build', docs: ['common', 'bundle', 'idx', 'bundleerr'],
  plain: 'Peers must be set up identically. You put the shared files in one folder on the manager and send them to all peers in one action.',
  words: '<b>Configuration bundle</b>: that set of shared files and apps. <b>indexes.conf</b>: the file that defines indexes. <b>repFactor</b>: the setting that turns replication on for an index.',
  learned: ['Use manager-apps on the manager; never edit shared files on peers by hand', 'New clustered indexes need repFactor = auto', 'A push replaces the whole previous bundle and may restart peers']
}, add => {
const el = add('bundle', 'Configuration bundle and indexes', `<h1>Give every peer the same configuration</h1><p class="lead">Build an index definition, then push it.</p>
<div class="card"><label>Index name<input type="text" id="ix" value="web_logs"></label><label style="display:block"><input type="checkbox" id="rep" checked> Replicate this index (repFactor = auto)</label><div id="conf"></div><div class="callout" id="rw" aria-live="polite"></div></div>
<h2>Folder layout on the manager</h2>${code('$SPLUNK_HOME/etc/manager-apps/\n    _cluster/local/     single configuration files go here\n    <app-name>/         whole apps go here')}
<p>Only folders are pushed: a loose file placed directly in <code>manager-apps</code> is ignored. The old <code>master-apps</code> folder is deprecated.</p>
<h2>Push it</h2><div class="card" id="st"></div>`);
const gen = () => { const name = $('#ix', el).value.trim() || '<index_name>', r = $('#rep', el).checked;
  $('#conf', el).innerHTML = code(`[${name}]\n${r ? 'repFactor = auto\n' : ''}homePath   = $SPLUNK_DB/$_index_name/db\ncoldPath   = $SPLUNK_DB/$_index_name/colddb\nthawedPath = $SPLUNK_DB/$_index_name/thaweddb`);
  $('#rw', el).innerHTML = r ? `<b class="ok">${esc(name)} will be replicated.</b>` : `<b class="bad">${esc(name)} will NOT be replicated.</b> The default repFactor is 0, so each event lives on one peer only.`; };
$('#ix', el).oninput = gen; $('#rep', el).onchange = gen; gen();
stepper($('#st', el), [['Prepare and test', '<p>Edit the files on a test indexer first. Group changes into one push.</p>'], ['Copy into manager-apps', '<p>On the manager node only.</p>'], ['Validate', code('splunk validate cluster-bundle --check-restart\nsplunk show cluster-bundle-status') + '<p>This tells you whether the bundle is good and whether peers would restart.</p>'], ['Apply', code('splunk apply cluster-bundle') + '<p>The manager sends the bundle. If a restart is needed it performs a rolling restart.</p>'], ['Confirm', code('splunk show cluster-bundle-status') + '<p>All peers should report the same active bundle.</p>'], ['If it went wrong', code('splunk rollback cluster-bundle') + '<p>Returns to the previously applied bundle.</p>']]);
});

module('forwarders', {
  group: 'Build', docs: ['fwd', 'disco'],
  plain: 'Forwarders need to know where to send data. You can list the peers by hand, or let forwarders ask the manager for the current list.',
  words: '<b>Load balancing</b>: switching between peers over time. <b>Indexer discovery</b>: asking the manager for the peer list. <b>useACK</b>: the setting for indexer acknowledgment.',
  learned: ['Load-balance forwarders over all peers', 'Use indexer acknowledgment when data must not be lost', 'Indexer discovery picks up new peers without editing forwarders']
}, add => {
const el = add('forwarders', 'Get data in', `<h1>Connect the forwarders</h1><p class="lead">Compare the two methods and copy the settings.</p>
<div class="card"><div class="row"><button id="dsc">Indexer discovery</button><button id="dir">List peers by hand</button><label><input type="checkbox" id="ack" checked> Indexer acknowledgment</label></div><div id="out"></div></div>
<h2>On every peer</h2><p>Open a receiving port, ideally by pushing this <code>inputs.conf</code> in the configuration bundle.</p>${code('[splunktcp://9997]\ndisabled = 0')}
<h2>Why acknowledgment matters</h2><p>Without it, a forwarder forgets data once it is sent. If the peer dies before storing it, those events are gone. With it, the forwarder keeps the data until the cluster confirms, and resends if no confirmation arrives. A resend can occasionally create duplicates.</p>`);
let disco = true;
const gen = () => { const ack = $('#ack', el).checked ? '\nuseACK = true' : '';
  $('#dsc', el).classList.toggle('sel', disco); $('#dir', el).classList.toggle('sel', !disco);
  $('#out', el).innerHTML = disco
    ? '<h3>Manager: server.conf</h3>' + code('[indexer_discovery]\npass4SymmKey = <discovery_key>') + '<h3>Forwarder: outputs.conf</h3>' + code(`[indexer_discovery:cluster1]\nmanager_uri = https://cm.example.com:8089\npass4SymmKey = <discovery_key>\n\n[tcpout:cluster_peers]\nindexerDiscovery = cluster1${ack}\n\n[tcpout]\ndefaultGroup = cluster_peers`) + '<p>Use a different key from the cluster security key. With discovery, each peer may have only one receiving port.</p>'
    : '<h3>Forwarder: outputs.conf</h3>' + code(`[tcpout:cluster_peers]\nserver = idx1.example.com:9997, idx2.example.com:9997, idx3.example.com:9997${ack}\n\n[tcpout]\ndefaultGroup = cluster_peers`) + '<p>Simple, but every new peer means editing every forwarder.</p>';
};
$('#dsc', el).onclick = () => { disco = true; gen(); }; $('#dir', el).onclick = () => { disco = false; gen(); }; $('#ack', el).onchange = gen; gen();
});
