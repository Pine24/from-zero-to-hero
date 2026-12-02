module('config', {
  group: 'Understand', docs: ['push', 'arch'],
  plain: 'There are two delivery routes. Things users change while working travel between members by themselves. Things an administrator installs come from the deployer.',
  words: '<b>Runtime change</b>: made while Splunk runs, for example saving a search in the web interface. <b>Configuration bundle</b>: the package the deployer sends.',
  learned: ['Runtime knowledge object changes replicate automatically', 'Apps and hand-edited files need the deployer', 'The deployer is not a copy of the truth: members never upload to it']
}, add => {
const el = add('config', 'Who copies what', `<h1>Replication or deployer?</h1><p class="lead">Sort each change into the right route.</p><div id="sort"></div><div class="card"><b id="sc"></b></div>
<div class="callout">Never use the <b>deployment server</b> to send apps to cluster members. Use the deployer, which avoids clashing with what the cluster replicates.</div>`);
const Q = [['A user saves a new alert in the web interface', 0, 'A runtime change: the cluster replicates it.'], ['You install a new app', 1, 'New and upgraded apps go through the deployer.'], ['A user edits a dashboard', 0, 'Runtime change, replicated.'], ['You hand-edit a .conf file', 1, 'Directly edited files must be deployed.'], ['You change indexes.conf or inputs.conf', 1, 'Non-search settings need the deployer, even if set from the CLI or UI.'], ['A user uploads a lookup table in the UI', 0, 'Lookup changes made at runtime replicate.']];
const got = new Set();
const draw = () => { $('#sort', el).innerHTML = Q.map((q, i) => `<div class="card" data-q="${i}"><b>${q[0]}</b><div class="row"><button class="opt" data-a="0">Cluster replicates it</button><button class="opt" data-a="1">Use the deployer</button></div><div aria-live="polite"></div></div>`).join(''); $('#sc', el).textContent = `0 of ${Q.length} sorted`; got.clear(); };
$('#sort', el).onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; const c = b.closest('[data-q]'), i = +c.dataset.q, ok = +b.dataset.a === Q[i][1]; b.classList.add(ok ? 'right' : 'wrong'); c.lastChild.innerHTML = ok ? `<div class="callout">${Q[i][2]}</div>` : '<small class="bad">Try the other route.</small>'; if (ok) got.add(i); $('#sc', el).textContent = `${got.size} of ${Q.length} sorted`; };
onReset(draw); draw();
});
