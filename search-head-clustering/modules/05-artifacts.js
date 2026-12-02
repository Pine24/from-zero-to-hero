module('artifacts', {
  group: 'Understand', docs: ['rf', 'fail'],
  plain: 'When a scheduled search finishes, its results are copied to a few members so they survive if one dies. The number of copies is the replication factor.',
  words: 'A <b>search artifact</b> is the stored result of a search, kept in the <b>dispatch</b> directory. The <b>replication factor</b> is how many copies exist.',
  learned: ['Only results of scheduled saved searches are replicated, not ad hoc or real-time ones', 'The default factor is 3 and all members must use the same value', 'You can lose factor − 1 members without losing results']
}, add => {
const el = add('artifacts', 'Search artifacts', `<h1>Replication factor</h1><p class="lead">Six artifacts on five members. Change the factor and fail members. Click a member to fail or restore it.</p>
<div class="card"><label>Replication factor <output id="or"></output><input type="range" id="r" min="1" max="5" value="3"></label><div class="grid" id="m"></div><div class="callout" id="o" aria-live="polite"></div></div>
<small>Placement here is evenly spread for learning. A real cluster does not guarantee an even spread, may keep extra copies, and creates replacement copies after a failure.</small>`);
const down = new Set();
const draw = () => {
  const r = +$('#r', el).value; $('#or', el).value = r;
  const holds = i => Array.from({ length: 6 }, (_, a) => a).filter(a => (i - a % 5 + 5) % 5 < r);
  $('#m', el).innerHTML = [0, 1, 2, 3, 4].map(i => `<button class="card" data-i="${i}" aria-pressed="${down.has(i)}"><b>sh${i + 1}</b> <span class="${down.has(i) ? 'bad' : 'ok'}">${down.has(i) ? 'down' : 'up'}</span><br><small>${holds(i).map(a => 'A' + (a + 1)).join(' ') || 'none'}</small></button>`).join('');
  const alive = new Set([0, 1, 2, 3, 4].filter(i => !down.has(i)).flatMap(holds));
  $('#o', el).innerHTML = alive.size === 6 ? `<b class="ok">All 6 artifacts are still available.</b> Guaranteed for up to ${r - 1} failed members.` : `<b class="bad">${6 - alive.size} artifact(s) unavailable.</b> You lost at least as many members as the replication factor.`;
};
$('#m', el).onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; const i = +b.dataset.i; down.has(i) ? down.delete(i) : down.add(i); draw(); };
$('#r', el).oninput = draw; onReset(() => { down.clear(); draw(); }); draw();
});
