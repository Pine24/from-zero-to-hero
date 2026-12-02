module('operate', {
  group: 'Operate', docs: ['restart', 'captaincy', 'mc'],
  plain: 'Restart a few members at a time so the team keeps working. You can also hand the captain role to someone else.',
  words: '<b>Rolling restart</b>: restart in turns. <b>Searchable</b>: members finish their running searches before restarting.',
  learned: ['About 10% restart at a time and the captain goes last', 'Changes to [shclustering] need all members restarted together, not a rolling restart', 'Captaincy can be preferred or transferred']
}, add => {
const el = add('operate', 'Restarts and captaincy', `<h1>Everyday operations</h1><h2>Rolling restart</h2>${code('splunk rolling-restart shcluster-members')}
<div class="card"><div class="row"><button class="primary" id="go">Watch a rolling restart</button></div><div class="row" id="rr"></div><div class="callout" id="ri" aria-live="polite"></div></div>
<ul><li>With fewer than 10 members, one restarts at a time.</li><li>Do not set the percentage above 20.</li><li>It halts if continuing would break the majority, and gives up after <code>restart_timeout</code> (10 minutes by default).</li><li>Allow about 60 seconds to settle afterwards.</li><li>Use a searchable rolling restart to disturb running searches less.</li></ul>
<div class="callout">After changing settings in the <code>[shclustering]</code> stanza, restart members with <code>splunk restart</code> at about the same time, not with a rolling restart (the exception is <code>captain_is_adhoc_searchhead</code>).</div>
<h2>Move the captain</h2>${code('splunk transfer shcluster-captain -mgmt_uri https://<member>:8089 -auth <user>:<password>')}<p>To prefer some members, set <code>preferred_captain = true|false</code> in <code>server.conf</code> (default true). It is a preference, not a guarantee. By default an out-of-sync member is kept from becoming captain.</p>`);
let timer;
const draw = (now, done) => $('#rr', el).innerHTML = [1, 2, 3, 4, 5].map(i => `<span class="tag ${i === now ? 'warn' : done.includes(i) ? 'ok' : ''}">sh${i}${i === 1 ? ' ★' : ''} ${i === now ? 'restarting' : done.includes(i) ? 'done' : 'waiting'}</span>`).join('');
$('#go', el).onclick = () => { clearTimeout(timer); const seq = [2, 3, 4, 5, 1], done = []; let k = 0; const tick = () => { if (k === seq.length) { draw(0, done); $('#ri', el).textContent = 'All restarted. The captain went last and keeps the role.'; return; } draw(seq[k], done); $('#ri', el).textContent = `Restarting sh${seq[k]}. Four members stay up, so the majority holds.`; done.push(seq[k]); k++; timer = setTimeout(tick, 900); }; tick(); };
draw(0, []);
});
