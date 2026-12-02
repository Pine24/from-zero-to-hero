module('deployer', {
  group: 'Operate', docs: ['push'],
  plain: 'You put apps in a folder on the deployer and press send. How the app’s folders are treated on arrival depends on the push mode.',
  words: '<b>default</b> holds an app’s shipped settings; <b>local</b> holds changes. local wins over default.',
  learned: ['Push with apply shcluster-bundle, naming any one member', 'The default mode is merge_to_default; built-in apps use local_only', 'A push can start a rolling restart']
}, add => {
const el = add('deployer', 'Deployer and push modes', `<h1>Send apps with the deployer</h1><p class="lead">Put apps under <code>$SPLUNK_HOME/etc/shcluster/apps</code> on the deployer, check cluster health, then push.</p>
${code('# on any member: the captain must show service_ready_flag 1\nsplunk show shcluster-status --verbose\n# on the deployer\nsplunk apply shcluster-bundle -target https://<any_member>:8089 -auth <user>:<password>')}
<h2>Push modes</h2><div class="row" id="pm"></div><div class="card"><div class="ba"><div><h3>On the deployer</h3><div id="a"></div></div><div class="arrow">→</div><div><h3>On each member</h3><div id="b"></div></div></div><div class="callout" id="w" aria-live="polite"></div></div>
<h2>When members receive the bundle</h2><ul><li>When you run the apply command</li><li>When a member joins, rejoins or restarts</li></ul>
<div class="callout">While a push is running, do not do anything that changes the captain.</div>`);
const M = {
  merge_to_default: ['local settings are merged into default (local wins on conflicts)', 'The merged result lands in the app’s default folder', 'The default mode for apps you add.'],
  local_only: ['Only local and metadata are bundled', 'Merged into the member’s local; the member’s existing settings win', 'For apps that already exist on members, including built-in apps such as Search.'],
  default_only: ['default and other non-local folders; local is left out', 'Overwrites default; local is untouched', 'When you want to abandon what was in local on the deployer.'],
  full: ['The whole app: default, local and the rest', 'Overwrites non-local folders; merges local, existing member settings win', 'Migrating apps from a single search head. Do not use it for built-in apps.']
};
$('#pm', el).innerHTML = Object.keys(M).map(k => `<button data-m="${k}">${k}</button>`).join('');
const show = k => { $('#a', el).innerHTML = `<div class="ev">${M[k][0]}</div>`; $('#b', el).innerHTML = `<div class="ev">${M[k][1]}</div>`; $('#w', el).innerHTML = `<b>Use it:</b> ${M[k][2]}`; $$('[data-m]', el).forEach(b => b.classList.toggle('sel', b.dataset.m === k)); };
$('#pm', el).onclick = e => { const b = e.target.closest('[data-m]'); if (b) show(b.dataset.m); }; show('merge_to_default');
});
