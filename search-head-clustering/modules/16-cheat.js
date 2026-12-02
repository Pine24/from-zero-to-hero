module('cheat', {
  group: 'Operate', docs: ['dep', 'remove'],
  plain: 'Keep this open while you work. Type a word to filter.',
  words: 'Angle brackets such as <code>&lt;uri&gt;</code> mean "put your own value here".',
  learned: ['Which command does what', 'Which ports matter']
}, add => {
const ch = add('cheat', 'Cheat sheet', `<h1>Cheat sheet</h1><input type="search" id="cf" placeholder="Filter: status, remove, port…" aria-label="Filter cheat sheet"><div id="ct">${table(['What', 'Value'], [['Cluster status', 'splunk show shcluster-status'], ['KV store status', 'splunk show kvstore-status'], ['Initialize a member', 'splunk init shcluster-config …'], ['Start the first captain', 'splunk bootstrap shcluster-captain -servers_list "…"'], ['Add a member', 'splunk add shcluster-member -current_member_uri &lt;uri&gt;'], ['Remove a member', 'splunk remove shcluster-member'], ['Disable clustering on an instance', 'splunk disable shcluster-config'], ['Push from deployer', 'splunk apply shcluster-bundle -target &lt;uri&gt;'], ['Rolling restart', 'splunk rolling-restart shcluster-members'], ['Transfer captaincy', 'splunk transfer shcluster-captain -mgmt_uri &lt;uri&gt;'], ['Resync a member', 'splunk resync shcluster-replicated-config'], ['Clean Raft data', 'splunk clean raft (stop first)'], ['Management port', '8089'], ['Splunk Web port', '8000'], ['KV store port', '8191'], ['Default replication factor', '3'], ['Maximum members', '50'], ['Deployer staging folder', '$SPLUNK_HOME/var/run/splunk/deploy']])}</div>`);
$('#cf', ch).oninput = e => $$('tbody tr', ch).forEach(r => r.hidden = !r.textContent.toLowerCase().includes(e.target.value.toLowerCase()));
});
