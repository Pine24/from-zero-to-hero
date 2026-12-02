module('recovery', {
  group: 'Operate', docs: ['stat', 'fail', 'raft'],
  plain: 'When too many members are lost, the cluster cannot vote. You can appoint a temporary captain by hand, and you must undo that once things are repaired.',
  words: '<b>Static captain</b>: appointed by an administrator, never elected. A <b>network partition</b> is a network split.',
  learned: ['Static captain is only for disaster recovery', 'It does not restore KV store writes', 'Never use it to revive the minority side of a network split']
}, add => {
const el = add('recovery', 'Disaster recovery', `<h1>When the majority is gone</h1><div class="row" id="s"></div><div class="card" id="r" aria-live="polite"></div>
<h2>Switch to a static captain</h2><div class="card" id="sw"></div>
<h2>Warnings</h2><ul><li>The static captain is a single point of failure.</li><li>It does not check that enough members are up to meet the replication factor.</li><li>The KV store stays read-only until a true majority returns, so apps that write to it, such as Enterprise Security, stay unusable. Do not reconfigure the underlying database to force it.</li></ul>`);
const S_ = [['One member of five fails', 'ok', 'Nothing to do for the cluster: it keeps working. Repair the member and start it.'], ['Three of five fail for good', 'bad', 'No majority. Consider a temporary static captain, then repair and revert.'], ['Majority site is down', 'warn', 'The minority site cannot elect. A temporary static captain there is a valid use; revert when the majority site returns.'], ['Network link between sites breaks', 'bad', 'Do NOT use a static captain on the minority side. The majority side keeps working; forcing the other creates two clusters whose changes cannot be reconciled.']];
$('#s', el).innerHTML = S_.map((x, i) => `<button data-i="${i}">${x[0]}</button>`).join('');
const show = i => { $('#r', el).innerHTML = `<b class="${S_[i][1]}">${S_[i][0]}</b><p>${S_[i][2]}</p>`; $$('[data-i]', el).forEach((b, k) => b.classList.toggle('sel', k === i)); };
$('#s', el).onclick = e => { const b = e.target.closest('[data-i]'); if (b) show(+b.dataset.i); }; show(0);
stepper($('#sw', el), [
  ['Appoint the captain', '<p>On the chosen member:</p>' + code('splunk edit shcluster-config -mode captain -captain_uri https://<captain>:8089 -election false')],
  ['Point the others at it', '<p>On every other running member:</p>' + code('splunk edit shcluster-config -mode member -captain_uri https://<captain>:8089 -election false')],
  ['Verify', code('splunk show shcluster-status') + '<p>The election flag reads 0. No restart is needed.</p>'],
  ['Revert later', '<p>When the majority is back, return to a dynamic captain. The procedure depends on what failed: follow the documentation page below step by step.</p>']]);
});
