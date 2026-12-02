module('quorum', {
  group: 'Understand', docs: ['arch', 'req'],
  plain: 'Majority means more than half of all members you configured, not half of the ones still running. This single rule explains most cluster outages.',
  words: '<b>Quorum</b> or <b>majority</b>: the votes needed to elect a captain. An <b>ad hoc search</b> is one a person runs by hand.',
  learned: ['Majority is counted over all members', 'Without a captain, scheduled searches and alerts do not run and nothing is replicated', 'Two members cannot survive any failure']
}, add => {
const el = add('quorum', 'Majority lab', `<h1>How many failures can you survive?</h1><p class="lead">Set the cluster size, then take members down.</p>
<div class="card"><label>Members in the cluster <output id="on"></output><input type="range" id="n" min="2" max="11" value="5"></label>
<label>Members down <output id="od"></output><input type="range" id="d" min="0" max="11" value="1"></label>
<div class="row" id="dots"></div><div class="stats"><div class="stat"><b id="need"></b><small>votes needed</small></div><div class="stat"><b id="upn"></b><small>members up</small></div><div class="stat"><b id="tol"></b><small>failures tolerated</small></div></div><div class="callout" id="v" aria-live="polite"></div></div>
<h2>Two data centres</h2><p>There is no formal multisite search head cluster, but members can be spread over sites. Put the <b>majority on your primary site</b>, so it can still elect a captain if the other site is lost.</p>`);
const calc = () => {
  const n = +$('#n', el).value, d = Math.min(+$('#d', el).value, n), need = Math.floor(n / 2) + 1, up = n - d;
  $('#on', el).value = n; $('#od', el).value = d; $('#need', el).textContent = need; $('#upn', el).textContent = up; $('#tol', el).textContent = n - need;
  $('#dots', el).innerHTML = Array.from({ length: n }, (_, i) => `<span class="tag ${i < up ? 'ok' : 'warn'}">sh${i + 1} ${i < up ? 'up' : 'down'}</span>`).join('');
  $('#v', el).innerHTML = up >= need ? '<b class="ok">The cluster works.</b> A captain can be elected.' : '<b class="bad">Majority lost.</b> Members act as independent search heads: ad hoc searches only. Scheduled reports and alerts stop, and nothing is replicated.';
};
el.addEventListener('input', calc); calc();
});
