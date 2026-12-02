/* Course engine: shared helpers, module registration, navigation and progress. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const sec=id=>$(`section[data-id="${id}"]`);
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const code=s=>`<div class="codebox"><button class="copy">Copy</button><pre>${esc(s)}</pre></div>`;
const table=(h,rows)=>`<div class="scroll"><table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const track=(cloud,ent)=>`<div class="t-cloud">${cloud}</div><div class="t-ent">${ent}</div>`;
/* step-by-step walkthrough */
function stepper(el,steps){let i=0;const draw=()=>{const s=steps[i];el.innerHTML=`<div class="dots">${steps.map((x,k)=>`<button aria-label="Step ${k+1}" class="${k===i?'sel':k<i?'past':''}" data-k="${k}">${k+1}</button>`).join('')}</div><h3>${s[0]}</h3><div>${s[1]}</div><div class="foot"><button data-k="${i-1}" ${i?'':'disabled'}>Back</button><button class="primary" data-k="${i+1<steps.length?i+1:0}">${i+1<steps.length?'Next step':'Start again'}</button></div>`};
 el.onclick=e=>{const b=e.target.closest('[data-k]');if(b){i=+b.dataset.k;draw()}};draw()}
/* put-in-order game */
function order(el,items){let n=0;const mix=items.map((t,i)=>[t,i]).sort((a,b)=>((a[1]*7)%items.length)-((b[1]*7)%items.length)||b[1]-a[1]);
 const draw=msg=>{el.innerHTML=`<b>Put it in order</b> <small>Click the steps in the order you would do them.</small>${mix.map(([t,i])=>`<button class="opt ${i<n?'right':''}" data-i="${i}">${i<n?(i+1)+'. ':''}${t}</button>`).join('')}<div class="row"><span aria-live="polite">${msg||''}</span><button data-r="1">Reset</button></div>`};
 el.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.r){n=0;return draw()}const i=+b.dataset.i;if(i<n)return;if(i===n){n++;draw(n===items.length?'<b class="ok">Perfect order.</b>':'<span class="ok">Yes.</span>')}else draw('<span class="bad">Not yet. Something else comes first.</span>')};draw()}
const box=(x,y,w,t,s='')=>`<g class="node" style="cursor:default"><rect x="${x}" y="${y}" width="${w}" height="52" rx="10"/><text x="${x+w/2}" y="${y+(s?23:31)}">${t}</text>${s?`<text class="s" x="${x+w/2}" y="${y+40}">${s}</text>`:''}</g>`;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const flow=(d,color,delay=0)=>`<path class="wire" d="${d}"/>`+(calm?'':`<circle r="6" fill="var(--${color})" opacity="0"><animateMotion dur="2.4s" begin="${delay}s" repeatCount="indefinite" path="${d}"/><set attributeName="opacity" to="1" begin="${delay}s"/></circle>`);

/* A course may set window.COURSE (key, paths, brand, facts, ...) before loading this file; Edge Processor uses the defaults. */
const COURSE=window.COURSE||{};
const KEY=COURSE.key||'epa';
const store={get(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{}}},set(v){try{localStorage.setItem(KEY,JSON.stringify(v))}catch{}}};
let S=Object.assign({done:[],goals:[],track:'cloud'},store.get()),cur=0;
S.done=S.done.filter(x=>typeof x==='string');

const META={},resets=[];
const onReset=fn=>resets.push(fn);
/* A module file calls module(id, meta, build). build receives add(id, title, html), which creates its section. */
function module(id,meta,build){
 META[id]=meta;
 build((sid,title,html)=>{const s=document.createElement('section');s.dataset.id=sid;s.dataset.title=title;s.dataset.group=meta.group;s.innerHTML=html;$('main').insertBefore(s,$('main>.foot'));return s});
}

let secs=[],ids=[],MODS=[];
const PATHS=COURSE.paths||[['New to Edge Processor','Zero knowledge needed. Start here.',['what','journey','flow','arch','anatomy','partitions','routing','showcase','lab','quiz']],['I have to deploy it','Control plane to first data.',['control','requirements','setup','install','sources','apply']],['I run it in production','Gotchas, tickets and safe removal.',['rules','trouble','uninstall','cheat','quiz']]];
const title=id=>secs[ids.indexOf(id)].dataset.title;
function tiles(){const q=$('#find').value.toLowerCase();
 $('#tiles').innerHTML=MODS.filter(id=>secs[ids.indexOf(id)].textContent.toLowerCase().includes(q)).map(id=>`<a class="card tile" href="#${id}"><small>${secs[ids.indexOf(id)].dataset.group}</small><br><b>${title(id)}</b> ${S.done.includes(id)?'<span class="ok">✓</span>':''}</a>`).join('')||'<p>No module matches.</p>';
 $('#paths').innerHTML=PATHS.map(([n,d,l])=>{const k=l.filter(x=>S.done.includes(x)).length,next=l.find(x=>!S.done.includes(x))||l[0];return`<a class="card tile" href="#${next}"><b>${n}</b><br><small>${d}</small><div class="bar"><i style="width:${k/l.length*100}%"></i></div><small>${k} of ${l.length} · next: ${title(next)}</small></a>`}).join('')}
function progress(){const n=MODS.filter(i=>S.done.includes(i)).length;$('#pbar').style.width=n/MODS.length*100+'%';$('#ptext').textContent=`${n} of ${MODS.length} modules complete`;
 $$('#nav a').forEach((a,i)=>{const d=S.done.includes(ids[i]);a.classList.toggle('done',d);a.classList.toggle('on',i===cur);a.querySelector('b').textContent=d?'✓':i||'⌂'});tiles()}
function complete(i){if(i&&!S.done.includes(ids[i])){S.done.push(ids[i]);store.set(S)}progress()}
function show(){cur=Math.max(ids.indexOf(location.hash.slice(1)),0);secs.forEach((s,i)=>s.classList.toggle('on',i===cur));
 $('#prev').style.visibility=cur?'visible':'hidden';$('#next').style.display=cur===secs.length-1?'none':'';$('#next').textContent=cur?'Mark complete and continue →':'Start the course →';progress();scrollTo(0,0)}
function setTrack(t){S.track=t;store.set(S);document.body.dataset.track=t;$('#trk').textContent=(t==='cloud'?'Cloud':'Enterprise');$$('[data-track]').forEach(b=>{if(b.tagName==='BUTTON')b.classList.toggle('sel',b.dataset.track===t)})}
function completeId(id){complete(ids.indexOf(id))}

/* add the beginner intro, the takeaways and the documentation links around each module */
function decorateModule(s){
 const m=META[s.dataset.id];
 if(m.plain)(s.querySelector('.lead')||s.querySelector('h1')).insertAdjacentHTML('afterend',`<div class="plain"><div><h3>In plain words</h3><p>${m.plain}</p></div><div><h3>Words you will meet</h3><p>${m.words}</p></div></div>`);
 if(m.learned)s.insertAdjacentHTML('beforeend',`<div class="take"><h3>You should now know</h3><ul>${m.learned.map(t=>`<li>${t}</li>`).join('')}</ul></div>`);
 if(m.docs)s.insertAdjacentHTML('beforeend',`<aside class="docs"><b>Official docs</b>${m.docs.map(k=>`<a href="${DOCS[k].url}" target="_blank" rel="noopener">${DOCS[k].label} ↗</a>`).join('')}</aside>`);
}

/* called once, after every module file has loaded */
function startCourse(){
 secs=$$('main>section');ids=secs.map(s=>s.dataset.id);MODS=ids.filter(i=>i!=='home');
 secs.forEach(decorateModule);
 let group='';secs.forEach((s,i)=>{if(s.dataset.group!==group){group=s.dataset.group;const h=document.createElement('h4');h.textContent=group;$('#nav').append(h)}const a=document.createElement('a');a.href='#'+ids[i];a.innerHTML=`<b></b>${s.dataset.title}`;$('#nav').append(a)});
 $('#find').oninput=tiles;
 $$('button[data-track]').forEach(b=>b.onclick=()=>setTrack(b.dataset.track));
 $('#trk').onclick=()=>setTrack(S.track==='cloud'?'ent':'cloud');
 setTrack(S.track);
 addEventListener('hashchange',show);
 $('#prev').onclick=()=>location.hash=ids[cur-1];
 $('#next').onclick=()=>{complete(cur);location.hash=ids[cur+1]};
 $('#theme').onclick=()=>{const r=document.documentElement,d=r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;r.dataset.theme=d?'light':'dark'};
 $('#reset').onclick=()=>{S={done:[],goals:[],track:S.track};store.set(S);resets.forEach(f=>f());location.hash='home';progress()};
 document.addEventListener('click',e=>{const b=e.target.closest('.copy');if(!b)return;const t=b.nextElementSibling.textContent;const sel=()=>{getSelection().selectAllChildren(b.nextElementSibling);b.textContent='Selected, press Ctrl+C'};
  navigator.clipboard?navigator.clipboard.writeText(t).then(()=>b.textContent='Copied',sel):sel()});
 show();
}
