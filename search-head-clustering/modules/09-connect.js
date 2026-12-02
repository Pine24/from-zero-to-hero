module('connect', {
  group: 'Build', docs: ['idx', 'peers', 'lb'],
  plain: 'A fresh cluster still needs data to search and a front door for users.',
  words: '<b>Search peer</b>: an indexer a search head queries. <b>Sticky session</b>: the load balancer keeps a user on the same member.',
  learned: ['Connecting search peers is required', 'Use a layer-7 load balancer with sticky sessions', 'Forward the search heads’ own internal data to the indexers']
}, add => {
add('connect', 'Peers, users and load balancer', `<h1>Connect it to the world</h1>
<div class="grid"><div class="card"><div class="num">1</div><b>Search peers</b><p>Required. The steps differ for an indexer cluster and for standalone indexers, so follow the matching documentation page below.</p></div><div class="card"><div class="num">2</div><b>Users</b><p>Required. Make sure accounts work the same on every member.</p></div><div class="card"><div class="num">3</div><b>Load balancer</b><p>Recommended: third-party, layer 7 (application level), sticky sessions.</p></div></div>
<h2>Good practice</h2><ul><li>Forward the members’ internal data to the indexer layer.</li><li>A cluster member cannot be a search peer of another search head.</li><li>Members must be the same Splunk version as their search peers or higher.</li><li>With an indexer cluster, run indexers on the same OS and version as the members.</li></ul>`);
});
