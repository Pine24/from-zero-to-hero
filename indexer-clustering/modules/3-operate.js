module('offline', {
  group: 'Operate', docs: ['offline', 'maint', 'forget', 'down'],
  plain: 'Never just switch a peer off. Tell the cluster first, and say whether it is coming back.',
  words: '<b>splunk offline</b>: graceful shutdown for a short break. <b>--enforce-counts</b>: permanent removal after copies are replaced. <b>Maintenance mode</b>: pauses most repairs.',
  learned: ['Use splunk offline, not splunk stop', 'Add --enforce-counts to retire a peer for good', 'Maintenance mode pauses repairs, so use it only as long as needed']
}, add => {
const el = add('offline', 'Offline and maintenance', `<h1>Take a peer out safely</h1><p class="lead">Say what you are doing to get the right command.</p>
<div class="card"><div class="row" id="why"></div><div id="ans" aria-live="polite"></div></div>
<h2>Maintenance mode</h2><p>Run these on the manager node. Only primary fixup continues; no new copies are made. <code>apply cluster-bundle</code> and rolling restarts use it automatically.</p>${code('splunk enable maintenance-mode\nsplunk show maintenance-mode\nsplunk disable maintenance-mode')}
<h2>Tidy up a dead peer</h2><p>A removed peer stays in the manager's list as Down. Remove it by GUID (its unique ID):</p>${code('splunk remove cluster-peers -peers <guid>,<guid>')}`);
const W = [['Short reboot of one peer', code('splunk offline') + '<p>The peer hands over its primaries and stops, waiting at most about five minutes. If it returns within <b>restart_timeout</b> (60 seconds by default) no copies are rebuilt; a longer absence starts bucket fixing.</p>'], ['Retiring a peer for good', code('splunk offline --enforce-counts') + '<p>The peer stays up until the cluster is complete without it. You need at least <b>RF + 1</b> peers, and maintenance mode must be off. This can take a long time.</p>'], ['Network work affecting many peers', code('splunk enable maintenance-mode') + '<p>Stops buckets rolling over and over because of errors. Losing RF or more peers during maintenance mode can make data unsearchable.</p>'], ['I only have splunk stop', '<p class="bad"><b>Do not use it to take a peer offline.</b></p><p>Use <code>splunk offline</code>, which limits disruption to searches.</p>']];
$('#why', el).innerHTML = W.map((w, i) => `<button data-i="${i}">${w[0]}</button>`).join('');
const pick = i => { $('#ans', el).innerHTML = W[i][1]; $$('#why button', el).forEach((b, k) => b.classList.toggle('sel', k === i)); };
$('#why', el).onclick = e => { const b = e.target.closest('[data-i]'); if (b) pick(+b.dataset.i); }; pick(0);
});

module('restart', {
  group: 'Operate', docs: ['restart', 'rebalance', 'excess', 'dash'],
  plain: 'Restart a few peers at a time so the rest keep working. After big changes, even out which peer holds what.',
  words: '<b>Rolling restart</b>: restarting in turns. <b>Rebalance</b>: spreading primaries or data evenly. <b>Excess copy</b>: more copies than RF asks for.',
  learned: ['A normal rolling restart does not guarantee full searchability; the searchable one restarts one peer at a time', 'Primary rebalance is quick; data rebalance is slow', 'Remove excess copies only when the cluster is complete']
}, add => {
const el = add('restart', 'Restart and rebalance', `<h1>Rolling restarts and rebalancing</h1><p class="lead">Watch a rolling restart of ten peers.</p>
<div class="card"><div class="row"><button class="primary" id="go">Start rolling restart</button></div><div class="row" id="dots"></div><p id="rs" aria-live="polite"></p></div>
${code('splunk rolling-restart cluster-peers')}
<p>By default about 10% of peers restart at once (one at a time with fewer than ten), in random order, with the cluster in maintenance mode.</p>
<h2>Three kinds of rebalancing</h2>${table(['Kind', 'What moves', 'Speed'], [['Primary', 'Only the primary markers', 'Quick'], ['Data', 'Bucket copies, to even out disk', 'Slow'], ['Usage-based', 'Copies, guided by what is actually searched', 'Slow']])}
${code('splunk rebalance cluster-data -action start\nsplunk rebalance cluster-data -action status\nsplunk rebalance cluster-data -action stop')}
<p>After a peer returns, some buckets can have more copies than needed. They are harmless but use disk; remove them from the manager dashboard once the cluster is complete.</p>`);
let timer;
const draw = i => $('#dots', el).innerHTML = Array.from({ length: 10 }, (_, k) => `<span class="tag ${k === i ? 'warn' : 'ok'}">idx${k + 1} ${k === i ? 'restarting' : k < i ? 'done' : 'up'}</span>`).join('');
const reset = () => { clearInterval(timer); draw(-1); $('#rs', el).textContent = 'All ten peers are up.'; $('#go', el).disabled = false; };
$('#go', el).onclick = () => { let i = 0; clearInterval(timer); $('#go', el).disabled = true; draw(0); $('#rs', el).textContent = 'Nine peers keep working while one restarts.';
  timer = setInterval(() => { draw(++i); if (i >= 10) { clearInterval(timer); $('#rs', el).textContent = 'Done. The manager now rebalances the primaries.'; $('#go', el).disabled = false; } }, 600); };
onReset(reset); reset();
});

module('rules', {
  group: 'Operate', docs: ['common', 'offline', 'req'],
  plain: 'Habits that prevent most trouble.',
  words: 'A <b>rule of thumb</b> is a good default, not a law.',
  learned: ['Plan factors and disk early', 'Manage peers from the manager', 'Check health before and after every change']
}, add => {
add('rules', 'Rules of thumb', `<h1>Rules of thumb</h1><div class="grid">${[['Decide RF and SF early', 'Raising them on a cluster full of data is inadvisable.'], ['Keep SF at least 2', 'Otherwise a failure leaves data unsearchable while index files are rebuilt.'], ['Have more peers than RF', 'It lets the cluster become complete again after a failure, and allows retiring a peer.'], ['Identical peers', 'Same hardware, same version, same configuration.'], ['One door for configuration', 'Use the manager\'s manager-apps folder, not edits on peers.'], ['Never forget repFactor', 'A new index without repFactor = auto is not protected.'], ['offline, not stop', 'Let the cluster hand over before a peer leaves.'], ['The manager is not a search head', 'Keep its resources for coordination.'], ['Watch disk on every peer', 'The manager does not consider free space when it places copies.'], ['No deployment server for peers', 'Peers are updated through the configuration bundle.'], ['A cluster is not a backup', 'It protects against lost servers, not against data that is deleted or ages out.'], ['Check before you change', 'Start from a valid and complete cluster.']].map(([t, d]) => `<div class="card"><b>${t}</b><p>${d}</p></div>`).join('')}</div>`);
});

module('trouble', {
  group: 'Operate', docs: ['dash', 'repl', 'bundleerr', 'mdown'],
  plain: 'Real problems arrive as vague tickets. Practise choosing the first useful move.',
  words: '<b>splunkd.log</b> is the main diary of a Splunk server. <b>Detention</b>: temporarily stopping a peer from taking new data.',
  learned: ['Start on the manager dashboard', 'Ask: valid? complete? how many peers are up?', 'Change one thing at a time']
}, add => {
const tr = add('trouble', 'Troubleshooting lab', `<h1>Troubleshooting lab</h1><p class="lead">A ticket lands. Pick the best first move.</p><div id="cases"></div><div class="card"><b id="solved">0 solved</b></div>`);
const CASES = [['The dashboard says "Replication factor not met". One of three peers is down and RF is 3.', ['Get the third peer back, or add a peer', 'Restart the search head', 'Delete old indexes'], 'With only two peers there is nowhere to put a third copy.'], ['After one peer failed, searches on a new index miss data.', ['Check that the index has repFactor = auto', 'Rebuild the search head', 'Add forwarders'], 'repFactor defaults to 0, which means no replication.'], ['The dashboard shows "Too many streaming errors to target".', ['Investigate the named target peer and the network to it', 'Reinstall the manager', 'Delete hot buckets'], 'You can put the troublesome peer in manual detention while you fix it.'], ['A new peer will not join the cluster.', ['Compare the security key, manager URI and version', 'Run a data rebalance', 'Raise the search factor'], 'A wrong key or address, or a version mismatch, are the usual suspects.'], ['Bundle validation fails.', ['Run splunk show cluster-bundle-status and read the error', 'Copy the files to each peer by hand', 'Force a rolling restart'], 'The status shows what happened on the peers.'], ['splunk offline --enforce-counts does not finish.', ['Check there are at least RF + 1 peers and maintenance mode is off', 'Kill the process', 'Remove the manager'], 'Both are preconditions for decommissioning.'], ['A restarted forwarder sends nothing while the manager is down.', ['Restore the manager', 'Change the replication port', 'Reindex the data'], 'With indexer discovery the peer list does not survive a forwarder restart.']];
const solved = new Set();
/* the first option of each case is the right one; the display order rotates */
$('#cases', tr).innerHTML = CASES.map(([q, o], i) => `<div class="card" data-c="${i}"><b>Ticket ${i + 1}.</b> ${q}${[0, 1, 2].map(k => (k + i) % 3).map(j => `<button class="opt" data-j="${j}">${esc(o[j])}</button>`).join('')}<div aria-live="polite"></div></div>`).join('');
$('#cases', tr).onclick = e => { const b = e.target.closest('[data-j]'); if (!b) return; const c = b.closest('[data-c]'), i = +c.dataset.c, ok = +b.dataset.j === 0; b.classList.add(ok ? 'right' : 'wrong'); c.lastChild.innerHTML = ok ? `<div class="callout">${esc(CASES[i][2])}</div>` : '<small class="bad">Try another move.</small>'; if (ok) solved.add(i); $('#solved', tr).textContent = `${solved.size} of ${CASES.length} solved`; };
});
