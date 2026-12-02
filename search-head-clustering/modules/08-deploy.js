module('deploy', {
  group: 'Build', docs: ['dep'],
  plain: 'Prepare the deployer, tell each member who it is, then appoint the first captain once.',
  words: '<b>Security key</b> (pass4SymmKey): a shared secret so members and deployer trust each other. <b>Bootstrap</b>: the one-time start of the cluster.',
  learned: ['Deployer first, then initialize members, then bootstrap on one member', 'The key and label must match everywhere', 'The addresses in the bootstrap list must be exactly those used at initialization']
}, add => {
const el = add('deploy', 'Build the cluster', `<h1>Build a cluster, command by command</h1><p class="lead">Fill in your values and copy the commands. Replace anything in angle brackets.</p>
<div class="card"><label>Member host names, comma separated<input type="text" id="h" value="sh1.example.com, sh2.example.com, sh3.example.com"></label><label>Deployer host<input type="text" id="dp" value="deployer.example.com"></label><label>Replication port<input type="text" id="rp" value="34567"></label><label>Cluster label<input type="text" id="lb" value="shcluster1"></label></div>
<h2>Walk through it</h2><div class="card" id="st"></div><h2>Now put it in order</h2><div class="card" id="ord"></div>`);
let step;
const gen = () => {
  const v = id => esc($(id, el).value.trim()), raw = id => $(id, el).value.trim();
  const hosts = raw('#h').split(',').map(x => x.trim()).filter(Boolean), list = hosts.length ? hosts : ['<member_host>'];
  stepper($('#st', el), [
    ['Set up the deployer', `<p>On the deployer, add this to <code>server.conf</code> and restart it.</p>${code(`[shclustering]\npass4SymmKey = <security_key>\nshcluster_label = ${raw('#lb')}`)}`],
    ['Install the members', '<p>Install new Splunk Enterprise instances. Change the admin password on each: the cluster commands do not work with the default one.</p>'],
    ['Initialize every member', `<p>Run on <b>each</b> member, never on the deployer. Then restart.</p>${list.map(h => code(`# on ${h}\nsplunk init shcluster-config -auth <user>:<password> -mgmt_uri https://${h}:8089 -replication_port ${raw('#rp')} -replication_factor 3 -conf_deploy_fetch_url https://${raw('#dp')}:8089 -secret <security_key> -shcluster_label ${raw('#lb')}\nsplunk restart`)).join('')}`],
    ['Bootstrap the captain', `<p>Run <b>once</b>, on one member only.</p>${code(`splunk bootstrap shcluster-captain -servers_list "${list.map(h => `https://${h}:8089`).join(',')}" -auth <user>:<password>`)}`],
    ['Check it', `<p>From any member:</p>${code('splunk show shcluster-status -auth <user>:<password>\nsplunk show kvstore-status -auth <user>:<password>')}`],
    ['Finish', '<p>Connect the search peers, add users, add a load balancer and use the deployer for apps.</p>']]);
};
$$('input', el).forEach(i => i.addEventListener('input', gen)); gen();
order($('#ord', el), ['Set the key on the deployer and restart it', 'Install new instances and change the admin password', 'Initialize each member and restart it', 'Bootstrap the captain on one member', 'Check cluster and KV store status', 'Connect search peers and add users']);
});
