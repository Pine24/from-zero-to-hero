module('what', {
  group: 'Understand', docs: ['about', 'arch'],
  plain: 'A <b>search head</b> is the Splunk server people log in to and search from. A <b>search head cluster</b> is a team of them that behaves like one: same dashboards, same saved searches, and if one breaks the others carry on.',
  words: 'A <b>member</b> is one search head in the team. A <b>knowledge object</b> is anything users create to make sense of data, such as a saved search, dashboard or lookup.',
  learned: ['A cluster shares configuration, job scheduling and search results', 'You need at least three members for high availability', 'Clustering search heads is not the same as clustering indexers']
}, add => {
const el = add('what', 'What is a search head cluster?', `<h1>What is a search head cluster, and why would I care?</h1>
<p class="lead">Never touched it? Start here.</p>
<h2>Splunk in three lines</h2><div class="grid"><div class="card"><div class="num">1</div><b>Indexers store the data</b><p>Machines send their logs and indexers keep them.</p></div><div class="card"><div class="num">2</div><b>Search heads ask the questions</b><p>You log in to a search head, type a search, and it asks the indexers.</p></div><div class="card"><div class="num">3</div><b>Work piles up</b><p>More users and scheduled alerts mean one search head is not enough, and a single point of failure.</p></div></div>
<h2>One server against a cluster</h2><div class="card"><div class="row" id="scen"></div><div class="ba"><div><h3>One search head</h3><div id="solo"></div></div><div class="arrow">→</div><div><h3>Cluster of three</h3><div id="team"></div></div></div></div>
<h2>Two kinds of clustering</h2>${table(['', 'Search head cluster', 'Indexer cluster'], [['What it copies', 'Configuration, knowledge objects and scheduled search results', 'The indexed data itself'], ['Who coordinates', 'A captain, elected from the members', 'A manager node'], ['Extra server', 'Deployer', 'Manager node']])}`);
const SC = [['A server dies', 'Nobody can search. Alerts stop.', 'A load balancer sends users to a healthy member. Alerts keep running.'], ['Someone saves a dashboard', 'It exists on that one server.', 'The cluster copies it to every member.'], ['Hundreds of alerts are due', 'One machine runs them all.', 'The captain spreads them across members by load.']];
$('#scen', el).innerHTML = SC.map((s, i) => `<button data-i="${i}">${s[0]}</button>`).join('');
const pick = i => { $('#solo', el).innerHTML = `<div class="ev">${SC[i][1]}</div>`; $('#team', el).innerHTML = `<div class="ev">${SC[i][2]}</div>`; $$('#scen button', el).forEach((b, k) => b.classList.toggle('sel', k === i)); };
$('#scen', el).onclick = e => { const b = e.target.closest('[data-i]'); if (b) pick(+b.dataset.i); }; pick(0);
});
