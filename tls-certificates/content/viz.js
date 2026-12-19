/* Shared visuals for the TLS guide: one colour language, small SVG icons, and the deployment map
 * used by the mixed-state simulator and the rollout timeline. Animations are SVG (SMIL) and are skipped
 * when the reader asks for reduced motion (`calm`, defined in the engine). */
const VZ = (() => {
/* Colour language used on every page: certificate parts, and old versus new CA. */
const C = { leaf: '#4a90d9', key: '#d6455d', inter: '#8a5cc2', root: '#c9a227', old: '#e8a23c', new: '#2fb3a3', ok: '#22a06b', bad: '#e5484d', idle: '#8f99a8' };
document.head.insertAdjacentHTML('beforeend', `<style>
.vz{width:100%;height:auto;display:block;margin:8px 0}
.vz .lbl{fill:#10212b;font-weight:700;font-size:12px}
.vz .tiny{font-size:10px;font-weight:600;fill:#10212b}
.vz .note{font-size:11px;font-weight:600}
.vz .x{fill:${C.bad};font-size:20px;font-weight:800}
.vz-legend{display:flex;flex-wrap:wrap;gap:8px 18px;font-size:13px;margin:6px 0 2px}
.vz-legend span{display:inline-flex;align-items:center;gap:6px}
.vz-legend i{display:inline-block;width:16px;height:12px;border-radius:3px}
.vz-legend i.ln{height:0;border-top:3px solid;border-radius:0}
.vz-legend i.dash{height:0;border-top:3px dashed;border-radius:0}
.vz-bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.vz-bar input[type=range]{flex:1;min-width:200px;accent-color:var(--acc)}
.vz-anim{transition:transform .9s cubic-bezier(.4,.1,.2,1),opacity .5s}
@media (prefers-reduced-motion:reduce){.vz-anim{transition:none}}
.vz .pop{animation:vzpop .5s}@keyframes vzpop{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}
.vz .lit rect.body{stroke:var(--acc);stroke-width:3}
</style>`);

const legend = items => `<div class="vz-legend">${items.map(([c, t, k]) => `<span><i class="${k || ''}" style="${k ? 'border-color' : 'background'}:${c}"></i>${t}</span>`).join('')}</div>`;

/* Small icons, drawn at (x, y) as their top-left corner. */
const certIcon = (x, y, c = C.leaf, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect width="26" height="20" rx="3" fill="${c}"/><path d="M5 6h16M5 10h11" stroke="#fff" stroke-width="2"/><circle cx="20" cy="15" r="3.5" fill="#fff"/></g>`;
const lockIcon = (x, y, c = 'var(--ok)', open = false, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="${open ? 'M6 11V7a6 6 0 0 1 11.5-2.5' : 'M6 11V7a6 6 0 0 1 12 0v4'}" fill="none" stroke="${c}" stroke-width="2.6"/><rect x="2" y="11" width="20" height="14" rx="3" fill="${c}"/><circle cx="12" cy="18" r="2.2" fill="#fff"/></g>`;
const keyIcon = (x, y, c = C.key, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="7" cy="9" r="6" fill="none" stroke="${c}" stroke-width="3"/><path d="M13 9h13M22 9v5M26 9v4" stroke="${c}" stroke-width="3" stroke-linecap="round"/></g>`;

/* A PEM block in the colour language: kind is leaf, key, inter or root. */
const KIND = { leaf: ['Leaf certificate', C.leaf], key: ['Private key', C.key], inter: ['Intermediate CA', C.inter], root: ['Root CA', C.root] };
const pemBlock = (x, y, w, kind, h = 30) => `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${KIND[kind][1]}"/><text x="${x + w / 2}" y="${y + h / 2 + 4}" style="fill:#fff;font-size:12px;font-weight:700">${KIND[kind][0]}</text></g>`;

/* ---- The deployment mesh ---- */
const W = 124, H = 46;
const NODES = [['ds', 'Deployment server', 95, 45], ['mn', 'Manager node', 345, 45], ['sh1', 'SH member 1', 600, 110], ['sh2', 'SH member 2', 600, 250],
  ['uf', 'Forwarders', 95, 180], ['idx1', 'Indexer 1', 250, 300], ['idx2', 'Indexer 2', 445, 300]];
const POS = Object.fromEntries(NODES.map(([k, , x, y]) => [k, [x, y]])), NAME = Object.fromEntries(NODES.map(([k, t]) => [k, t]));
/* client, server, traffic, kv (KV store always checks both sides) */
const LINKS = [['idx1', 'mn', '8089 peer heartbeat'], ['idx2', 'mn', '8089 peer heartbeat'], ['mn', 'idx1', '8089 manager instructions'], ['mn', 'idx2', '8089 manager instructions'], ['sh1', 'mn', '8089 peer list'], ['sh2', 'mn', '8089 peer list'],
  ['sh1', 'idx1', '8089 search'], ['sh1', 'idx2', '8089 search'], ['sh2', 'idx1', '8089 search'], ['sh2', 'idx2', '8089 search'], ['idx1', 'idx2', 'bucket replication'], ['idx2', 'idx1', 'bucket replication'],
  ['sh1', 'sh2', '8089 SHC replication'], ['sh2', 'sh1', '8089 SHC replication'], ['sh1', 'sh2', '8191 KV store', 1], ['sh2', 'sh1', '8191 KV store', 1],
  ['uf', 'ds', '8089 deployment client poll'], ['uf', 'idx1', '9997 forwarding'], ['uf', 'idx2', '9997 forwarding'], ['sh1', 'idx1', '9997 internal logs'], ['mn', 'idx2', '9997 internal logs'], ['ds', 'idx1', '9997 internal logs']];

/* state = { nodes: { id: { cert: 'old'|'new', trust: 'old'|'both'|'new' } }, verify, mtls } */
function evaluate(st) {
  const trusts = (who, ca) => st.nodes[who].trust === 'both' || st.nodes[who].trust === ca;
  return LINKS.map(([c, s, what, kv]) => { const why = []; let refuser = null;
    if ((st.verify || kv) && !trusts(c, st.nodes[s].cert)) { why.push(`${NAME[c]} does not trust ${NAME[s]}'s ${st.nodes[s].cert}-CA certificate`); refuser = c; }
    if ((st.mtls || kv) && !trusts(s, st.nodes[c].cert)) { why.push(`${NAME[s]} does not trust ${NAME[c]}'s ${st.nodes[c].cert}-CA certificate`); refuser = refuser || s; }
    return { c, s, what, ok: !why.length, checked: !!(st.verify || st.mtls || kv), why: why.join('; '), refuser }; });
}

const edge = ([cx, cy], [tx, ty]) => { const dx = tx - cx, dy = ty - cy, t = Math.min(dx ? (W / 2 + 5) / Math.abs(dx) : 1e9, dy ? (H / 2 + 5) / Math.abs(dy) : 1e9); return [cx + dx * t, cy + dy * t]; };
function curve(a, b) { const [ax, ay] = POS[a], [bx, by] = POS[b], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy), bend = 16;
  const q = [(ax + bx) / 2 - dy / L * bend, (ay + by) / 2 + dx / L * bend], p0 = edge([ax, ay], q), p1 = edge([bx, by], q);
  return `M${p0[0].toFixed(1)} ${p0[1].toFixed(1)}Q${q[0].toFixed(1)} ${q[1].toFixed(1)} ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`; }
const fill = ca => ca === 'new' ? '#a8e3da' : '#f6d6a3';

/* Draw the mesh into an <svg>; returns the evaluated links. */
function mesh(svg, st) {
  const res = evaluate(st), pairs = {};
  res.forEach(r => { const k = r.c + '>' + r.s; (pairs[k] = pairs[k] || { c: r.c, s: r.s, items: [] }).items.push(r); });
  const P = Object.values(pairs).map((p, i) => { const bad = p.items.filter(x => !x.ok), ok = !bad.length, checked = p.items.some(x => x.checked);
    return Object.assign(p, { i, ok, checked, refuser: bad.length ? bad[0].refuser : null, d: curve(p.c, p.s), color: !ok ? C.bad : checked ? C.ok : C.idle }); });
  svg.setAttribute('viewBox', '0 0 700 340'); svg.classList.add('vz');
  svg.innerHTML = P.map(p => `<path id="vzp${p.i}" d="${p.d}" fill="none" stroke="${p.color}" stroke-width="${p.ok ? 2.2 : 3}" ${p.checked || !p.ok ? '' : 'stroke-dasharray="5 5"'} opacity=".9"><title>${NAME[p.c]} → ${NAME[p.s]}: ${p.items.map(x => x.what + (x.ok ? '' : ' (fails)')).join(', ')}</title></path>`).join('') +
    (calm ? '' : P.map(p => { const dur = (2.2 + (p.i % 5) * .25).toFixed(2), beg = (-(p.i * .37) % 2).toFixed(2);
      if (p.ok) return `<circle r="4.5" fill="${p.color}"><animateMotion dur="${dur}s" begin="${beg}s" repeatCount="indefinite" path="${p.d}"/></circle>`;
      const f = p.refuser === p.c ? .22 : .8; return `<circle r="5.5" fill="${C.bad}"><animateMotion dur="${dur}s" begin="${beg}s" repeatCount="indefinite" path="${p.d}" calcMode="linear" keyPoints="0;${f};${f};0" keyTimes="0;.45;.6;1"/></circle>`; }).join('')) +
    NODES.map(([k, t, x, y]) => { const n = st.nodes[k], tl = x - W / 2, tt = y - H / 2;
      const ring = n.trust === 'both' ? `<rect x="${tl - 4}" y="${tt - 4}" width="${W + 8}" height="${H + 8}" rx="12" fill="none" stroke="${C.old}" stroke-width="3.5"/><rect x="${tl - 4}" y="${tt - 4}" width="${W + 8}" height="${H + 8}" rx="12" fill="none" stroke="${C.new}" stroke-width="3.5" stroke-dasharray="9 9"/>`
        : `<rect x="${tl - 4}" y="${tt - 4}" width="${W + 8}" height="${H + 8}" rx="12" fill="none" stroke="${n.trust === 'new' ? C.new : C.old}" stroke-width="3.5"/>`;
      return `<g data-n="${k}" style="cursor:pointer"><title>${t}: click to swap its certificate</title>${ring}<rect x="${tl}" y="${tt}" width="${W}" height="${H}" rx="9" fill="${fill(n.cert)}"/><text class="lbl" x="${x}" y="${y - 3}">${t}</text><text class="tiny" x="${x}" y="${y + 13}">cert: ${n.cert} CA</text></g>`; }).join('');
  /* a red cross where a failing link is refused */
  P.filter(p => !p.ok).forEach(p => { const path = svg.querySelector('#vzp' + p.i), L = path.getTotalLength(), pt = path.getPointAtLength(L * (p.refuser === p.c ? .22 : .8));
    svg.insertAdjacentHTML('beforeend', `<text class="x" x="${pt.x}" y="${pt.y + 7}">✗</text>`); });
  return res;
}
const meshLegend = () => legend([[fill('old'), 'Certificate from the old CA'], [fill('new'), 'Certificate from the new CA'], [C.old, 'Outline: trusts the old CA', 'ln'], [C.new, 'Outline: trusts the new CA', 'ln'], [C.ok, 'Link checked and trusted', 'ln'], [C.idle, 'Link works, nobody checks', 'dash'], [C.bad, 'Link refused ✗', 'ln']]);

/* A pause/play button for every SMIL animation in an svg. */
function pauser(btn, svg) { if (calm) { btn.hidden = true; return; } btn.textContent = 'Pause animation';
  btn.onclick = () => { const p = svg.animationsPaused(); p ? svg.unpauseAnimations() : svg.pauseAnimations(); btn.textContent = p ? 'Pause animation' : 'Play animation'; }; }

return { C, legend, certIcon, lockIcon, keyIcon, pemBlock, KIND, NODES, LINKS, NAME, evaluate, mesh, meshLegend, pauser };
})();
