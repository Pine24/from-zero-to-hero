module('home', {
  "group": "Start"
}, add => {
const home=add('home','Start here',`
 <div class="hero"><h1>Learn Splunk Edge Processor by doing it</h1><p class="lead">From your first SPL2 pipeline to installing, operating and removing it. Watch it, click it, break it, then prove you know it.</p>
 <div class="row"><b>Your platform:</b><button data-track="cloud">Splunk Cloud</button><button data-track="ent">Splunk Enterprise</button></div></div>
 <h2>Pick a path</h2><div class="grid" id="paths"></div>
 <h2>All modules</h2><input type="search" id="find" placeholder="Search modules: HEC, uninstall, partition…" aria-label="Search modules"><div class="grid tiles" id="tiles"></div>
 <p><small>Unofficial training material. Not affiliated with or endorsed by Splunk. Checked against Splunk documentation in December 2026; confirm against your version before touching production.</small></p>`);
/* ---------- Hero banner ---------- */
const lanes=[['M0 60C150 60 200 60 300 60','#8b909c'],['M300 60C420 60 460 25 600 25','#12a574'],['M300 60C420 60 460 95 600 95','#e8590c']];
home.querySelector('.hero').insertAdjacentHTML('beforeend',`<svg class="banner" viewBox="0 0 600 120" aria-hidden="true">${lanes.map(([d,col],i)=>`<path d="${d}" fill="none" stroke="var(--line)" stroke-width="2"/>${calm?'':[0,1,2,3].map(n=>`<circle r="5" fill="${col}"><animateMotion dur="2.4s" begin="${-(n*.6+i*.2)}s" repeatCount="indefinite" path="${d}"/></circle>`).join('')}`).join('')}<rect class="core" x="252" y="30" width="96" height="60" rx="14"/><text x="300" y="65">Edge</text></svg>`);
});
