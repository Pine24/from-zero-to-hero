module('captain', {
  group: 'Understand', docs: ['arch', 'captaincy'],
  plain: 'The members vote for a leader. If the leader disappears, they vote again. A candidate needs more than half of the whole team, including people who are absent.',
  words: 'A <b>dynamic captain</b> is elected. An <b>election</b> uses random timers: whoever times out first asks the others for votes. The method is based on <b>Raft</b>.',
  learned: ['Elections happen when the captain fails or restarts, the network splits, or the captain loses sight of a majority', 'A non-captain member failing does not trigger one', 'An election typically takes one to two minutes']
}, add => {
const el = add('captain', 'Captain and elections', `<h1>The captain and how it is chosen</h1><p class="lead">Press a button and watch whether an election is needed. The animation is shortened; a real election typically takes one to two minutes.</p>
<div class="card"><div class="row"><button id="kc" class="primary">Fail the captain</button><button id="km">Fail another member</button><button id="rs">Reset</button></div>
<div class="grid" id="nodes"></div><div class="callout" id="log" aria-live="polite"></div></div>
<h2>What the captain does</h2>${table(['Duty', 'What it means'], [['Schedules jobs', 'Assigns scheduled searches to members, itself included, by current load'], ['Coordinates alerts', 'Tracks alerts and suppressions across the cluster'], ['Replicates artifacts', 'Keeps the replication factor satisfied'], ['Replicates configuration', 'Copies runtime knowledge object changes to every member'], ['Pushes the knowledge bundle', 'Sends it to the indexers']])}`);
let up, cap, timer;
const draw = () => $('#nodes', el).innerHTML = up.map((u, i) => `<div class="card"><b>sh${i + 1}</b><br><span class="${u ? 'ok' : 'bad'}">${u ? (i === cap ? '★ Captain' : 'Member, up') : 'Down'}</span></div>`).join('');
const say = t => $('#log', el).innerHTML = t;
function reset() { clearTimeout(timer); up = [true, true, true, true, true]; cap = 0; draw(); say('Five members, sh1 is captain. A candidate needs <b>3 votes</b>.'); }
$('#kc', el).onclick = () => {
  if (cap < 0) return say('There is no captain right now.');
  up[cap] = false; const was = cap; cap = -1; draw();
  const alive = up.map((u, i) => u ? i : -1).filter(i => i >= 0);
  say(`sh${was + 1} failed. Members start election timers…`);
  timer = setTimeout(() => {
    if (alive.length < 3) return say(`<b class="bad">No captain.</b> Only ${alive.length} of 5 members are up and 3 votes are needed. Only ad hoc searches work.`);
    cap = alive[Math.floor(Math.random() * alive.length)]; draw(); say(`<b class="ok">sh${cap + 1} timed out first and won</b> with ${alive.length} votes available.`);
  }, 1200);
};
$('#km', el).onclick = () => {
  const i = up.findIndex((u, k) => u && k !== cap); if (i < 0) return;
  up[i] = false; const n = up.filter(Boolean).length;
  if (n < 3) { cap = -1; say(`sh${i + 1} failed. The captain can no longer see a majority, so it <b class="bad">steps down</b>. No election can succeed.`); }
  else say(`sh${i + 1} failed. <b class="ok">No election</b>: the captain is still there and a majority is up.`);
  draw();
};
$('#rs', el).onclick = reset; onReset(reset); reset();
});
