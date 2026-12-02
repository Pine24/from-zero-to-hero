module('arch', {
  group: 'Understand', docs: ['arch', 'lb', 'push'],
  plain: 'Think of a team of librarians. Any of them can help you. One of them, the captain, hands out the chores. A separate supplier, the deployer, delivers new rulebooks.',
  words: 'A <b>load balancer</b> shares users between servers. <b>Search peers</b> are the indexers that members search. The <b>deployer</b> is a separate Splunk server that sends apps to members.',
  learned: ['The captain is also an ordinary member', 'The deployer sits outside the cluster', 'The load balancer is third-party and optional but recommended']
}, add => {
const el = add('arch', 'Architecture', `<h1>The parts and how they talk</h1><p class="lead">Click a part, or a button, to see what it does.</p>
<div class="card"><div class="row" id="parts"></div><svg viewBox="0 0 760 330" id="av" aria-label="Cluster architecture"></svg><div class="callout" id="ai" aria-live="polite"></div></div>`);
const P = {
  users: ['Users and load balancer', 'Users reach one address. Use a layer-7 load balancer with sticky sessions so a user stays on one member for the whole session.', ['M380 52V92', 'M300 92H130V132', 'M380 92V132', 'M460 92H630V132']],
  captain: ['Captain', 'One member with extra duties: schedules jobs by load, coordinates alerts and artifact copies, replicates knowledge object changes, and pushes the knowledge bundle to indexers.', ['M300 158H190', 'M460 158H570']],
  members: ['Members', 'Each member searches the indexers directly and shares configuration changes through the captain.', ['M130 188V268', 'M380 188V268', 'M630 188V268']],
  deployer: ['Deployer', 'Pushes apps and non-runtime settings to members. It is not a member and cannot run on one.', ['M90 52V132', 'M90 100H380V132', 'M380 100H630V132']],
  peers: ['Indexers (search peers)', 'Standalone indexers or an indexer cluster. Each member sends searches to them; only the captain sends the knowledge bundle.', ['M130 188L300 268', 'M380 188V268', 'M630 188L460 268']]
};
function draw(k) {
  const p = P[k];
  $('#av', el).innerHTML = ['M380 52V132', 'M300 158H190', 'M460 158H570', 'M380 188V268'].map(d => `<path class="wire" d="${d}"/>`).join('') + p[2].map((d, i) => flow(d, 'ok', i * .3)).join('')
    + box(20, 6, 140, 'Deployer', 'outside') + box(300, 6, 160, 'Load balancer', 'users') + box(50, 132, 140, 'Member 1') + box(300, 132, 160, 'Captain', 'also a member') + box(570, 132, 140, 'Member 3') + box(270, 268, 220, 'Indexers', 'search peers');
  $('#ai', el).innerHTML = `<b>${p[0]}.</b> ${p[1]}`; $$('#parts button', el).forEach(b => b.classList.toggle('sel', b.dataset.k === k));
}
$('#parts', el).innerHTML = Object.entries(P).map(([k, v]) => `<button data-k="${k}">${v[0]}</button>`).join('');
$('#parts', el).onclick = e => { const b = e.target.closest('[data-k]'); if (b) draw(b.dataset.k); }; draw('captain');
});
