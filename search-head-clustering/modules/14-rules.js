module('rules', {
  group: 'Operate', docs: ['arch', 'push', 'remove'],
  plain: 'The things experienced administrators wish they had known on day one. Guess the answer, then flip.',
  words: 'A <b>rule of thumb</b> is a good default, not a law.',
  learned: ['You can name the common traps', 'You know what never to do during an incident']
}, add => {
const ru = add('rules', 'Rules and nuances', `<h1>Rules of thumb and nuances</h1><p class="lead">The front is the trap; the back is what to do.</p><div class="grid" id="flips"></div>`);
$('#flips', ru).innerHTML = [['Two members seemed enough', 'Two cannot survive any failure. Use three or more.'], ['“Half is up, so we are fine”', 'You need more than half of all members: 4 of 6, not 3.'], ['Stopped a member to retire it', 'It still counts. Remove it first, then stop it.'], ['Used the deployment server', 'Members get apps from the deployer only.'], ['Treated the deployer as a backup', 'Runtime changes never flow back to it. Back up the members.'], ['Joined an old search head', 'Joining overwrites apps and settings. Use new or cleaned instances.'], ['Different replication factors', 'All members must use the same value.'], ['Expected ad hoc results everywhere', 'Only scheduled saved search results are replicated.'], ['Pushed, then moved the captain', 'Wait for the push to finish.'], ['Rolling restart after [shclustering] edits', 'Restart all members at about the same time instead.'], ['Uneven hardware', 'The captain assumes members are equal when assigning jobs.'], ['A full disk on one member', 'The cluster stops running searches. Watch every member’s disk.']].map(([a, b]) => `<button class="flip" aria-pressed="false"><span class="front">⚠ ${a}</span><span class="back">${b}</span></button>`).join('');
$('#flips', ru).onclick = e => { const b = e.target.closest('.flip'); if (b) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); };
});
