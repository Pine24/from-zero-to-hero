module('members', {
  group: 'Operate', docs: ['add', 'remove'],
  plain: 'Joining and leaving are formal steps. Just switching a server off does not remove it: the cluster still counts it toward the majority.',
  words: '<b>Clean</b>: erase old configuration from an instance before it joins. <b>Remove</b>: tell the cluster a member is gone for good.',
  learned: ['Remove before you stop', 'A reused instance must be cleaned before joining', 'A member that was only down just needs starting, and sometimes a resync']
}, add => {
const el = add('members', 'Add and remove members', `<h1>Add and remove members safely</h1><div class="row" id="case"></div><div class="card" id="steps"></div><h2>Remove: put it in order</h2><div class="card" id="ord"></div>`);
const C = {
  'New member': [['Install and initialize', code('splunk init shcluster-config -auth <user>:<password> -mgmt_uri https://<new>:8089 -replication_port <port> -replication_factor <n> -conf_deploy_fetch_url https://<deployer>:8089 -secret <key> -shcluster_label <label>\nsplunk restart')], ['Join', '<p>On the new member:</p>' + code('splunk add shcluster-member -current_member_uri https://<any_member>:8089')], ['Check', code('splunk show shcluster-status')]],
  'Removed member returns': [['Clean it', '<p>This deletes most settings on the instance.</p>' + code('splunk stop\nsplunk clean all\nsplunk start')], ['Initialize if disabled', '<p>Only if it was also disabled.</p>'], ['Join', code('splunk add shcluster-member -current_member_uri https://<any_member>:8089')]],
  'Member was just down': [['Start it', code('splunk start')], ['Let it catch up', '<p>It gets replicated changes from the captain and deployed changes from the deployer.</p>'], ['Resync if it was away long', code('splunk resync shcluster-replicated-config')]],
  'Remove for good': [['Remove', '<p>On the member itself:</p>' + code('splunk remove shcluster-member') + '<p>If it is already dead, from another member:</p>' + code('splunk remove shcluster-member -mgmt_uri https://<dead>:8089')], ['Wait, then stop', '<p>Wait about two minutes, then:</p>' + code('splunk stop')], ['Reusing the server?', '<p>Disable before stopping, then clean the KV store:</p>' + code('splunk remove shcluster-member\nsplunk disable shcluster-config\nsplunk stop\nsplunk clean kvstore --cluster')]]
};
$('#case', el).innerHTML = Object.keys(C).map(k => `<button data-c="${k}">${k}</button>`).join('');
const show = k => { stepper($('#steps', el), C[k]); $$('[data-c]', el).forEach(b => b.classList.toggle('sel', b.dataset.c === k)); };
$('#case', el).onclick = e => { const b = e.target.closest('[data-c]'); if (b) show(b.dataset.c); }; show('New member');
order($('#ord', el), ['Run splunk remove shcluster-member', 'Wait about two minutes', 'Stop the instance', 'Check it is gone from show kvstore-status', 'Update the load balancer']);
});
