module('home', { group: 'Start' }, add => {
const home = add('home', 'Start here', `
 <div class="hero"><h1>Learn Search Head Clustering by breaking it</h1><p class="lead">What a cluster is, how the captain is chosen, how to build one, change it safely and bring it back when it fails. No clustering experience needed.</p></div>
 <h2>Pick a path</h2><div class="grid" id="paths"></div>
 <h2>All modules</h2><input type="search" id="find" placeholder="Search modules: captain, deployer, majority…" aria-label="Search modules"><div class="grid tiles" id="tiles"></div>
 <p><small>Unofficial training material. Not affiliated with or endorsed by Splunk. Checked against Splunk Enterprise 10.4 documentation in December 2026; confirm against your version before touching production.</small></p>`);
const lanes = [['M0 60H300', '#8b909c'], ['M300 60C420 60 460 20 600 20', '#12a574'], ['M300 60H600', '#12a574'], ['M300 60C420 60 460 100 600 100', '#12a574']];
home.querySelector('.hero').insertAdjacentHTML('beforeend', `<svg class="banner" viewBox="0 0 600 120" aria-hidden="true">${lanes.map(([d, col], i) => `<path d="${d}" fill="none" stroke="var(--line)" stroke-width="2"/>${calm ? '' : [0, 1, 2].map(n => `<circle r="5" fill="${col}"><animateMotion dur="2.4s" begin="${-(n * .8 + i * .2)}s" repeatCount="indefinite" path="${d}"/></circle>`).join('')}`).join('')}<rect class="core" x="244" y="30" width="112" height="60" rx="14"/><text x="300" y="65">Captain</text></svg>`);
});
