/* App shell: top bar, quick search, phone drawer, icons and page headers. Runs after the core script. */
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const svg=(d,n=20)=>`<svg viewBox="0 0 24 24" width="${n}" height="${n}" style="width:${n}px;height:${n}px" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const I={bolt:'M13 2 4 14h7l-1 8 10-13h-7z',menu:'M4 7h16M4 12h16M4 17h16',search:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5',sun:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5',
what:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01',journey:'M6 19a2 2 0 1 0 0-.1M18 5a2 2 0 1 0 0-.1M8 19h8a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h8',flow:'M3 12h4l3-8 4 16 3-8h4',arch:'M9 3h6v6H9zM3 15h6v6H3zM15 15h6v6h-6zM12 9v3M6 15v-3h12v3',control:'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M16 4v4M10 10v4M18 16v4',
requirements:'M5 4h14v16H5zM8 9l2 2 4-4M8 16h8',setup:'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3M12 19v3M4 7l2.5 1.5M17.5 15.5 20 17M4 17l2.5-1.5M17.5 8.5 20 7',install:'M12 3v12M7 10l5 5 5-5M4 20h16',sources:'M3 12h12M11 7l5 5-5 5M20 4v16',anatomy:'M8 6 2 12l6 6M16 6l6 6-6 6',partitions:'M3 5h18l-7 8v6l-4-2v-4z',routing:'M3 12h6l4-6h8M9 12l4 6h8M18 3l3 3-3 3M18 15l3 3-3 3',showcase:'M7 4l13 8-13 8z',lab:'M9 3h6M10 3v6L4 20h16L14 9V3M7 15h10',apply:'M4 12l5 5L20 6',
rules:'M9 18h6M10 21h4M12 3a6 6 0 0 0-3 11v1h6v-1a6 6 0 0 0-3-11z',trouble:'M14 6a4 4 0 0 0-5 5l-6 6 3 3 6-6a4 4 0 0 0 5-5l-3 3-3-3z',uninstall:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',cheat:'M6 3h9l4 4v14H6zM9 12h7M9 16h7',glossary:'M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM4 19V5',quiz:'M8 4h8v5a4 4 0 0 1-8 0zM8 6H4a4 4 0 0 0 4 4M16 6h4a4 4 0 0 1-4 4M12 13v4M8 21h8M10 17h4'};
const secs=$$('main>section'),ids=secs.map(s=>s.dataset.id),mods=ids.filter(i=>i!=='home'),app=$('.app');

Object.assign(I,COURSE.icons||{});
$('.brand').innerHTML=`<i class="logo">${svg(I.bolt)}</i><div>${COURSE.brand||'Edge Processor'}<span>Academy</span></div>`;

/* top bar; existing buttons are moved so their handlers stay */
const top=document.createElement('header');top.className='top';
top.innerHTML=`<button class="icon" id="menu" aria-label="Open menu">${svg(I.menu)}</button><div class="crumb"></div><button class="searchbtn" id="open" aria-label="Search">${svg(I.search,16)}<span>Search the course</span><kbd>Ctrl K</kbd></button><i class="read"></i>`;
app.append(top);
const trk=$('#trk'),theme=$('#theme');top.insertBefore(trk,top.lastElementChild);top.insertBefore(theme,top.lastElementChild);theme.className='icon';theme.innerHTML=svg(I.sun,18);theme.setAttribute('aria-label','Switch light or dark');theme.title='Light / dark';

/* drawer */
const scrim=document.createElement('div');scrim.className='scrim';document.body.append(scrim);
const drawer=o=>document.body.classList.toggle('drawer',o);
$('#menu').onclick=()=>drawer(true);scrim.onclick=()=>drawer(false);

/* page headers */
secs.forEach(s=>{if(s.dataset.id==='home')return;const n=mods.indexOf(s.dataset.id)+1,min=Math.max(2,Math.round(s.textContent.split(/\s+/).length/180));
 s.insertAdjacentHTML('afterbegin',`<div class="eyebrow"><span>${s.dataset.group}</span>Module ${n} of ${mods.length}<i>·</i>about ${min} min</div>`)});

/* home */
const home=secs[ids.indexOf('home')],hero=$('.hero',home);
hero.insertAdjacentHTML('afterbegin',`<div class="eyebrow"><span>Interactive course</span>No experience needed</div>`);
hero.insertAdjacentHTML('afterend',`<div class="facts">${[[mods.length,'modules'],...(COURSE.facts||[[4,'hands-on missions'],[3,'learning paths'],['2','platforms: Cloud and Enterprise']])].map(([a,b])=>`<div><b>${a}</b><small>${b}</small></div>`).join('')}</div>`);
const PI=COURSE.pathIcons||['what','install','trouble'];
function decorate(){
 $$('#paths .tile').forEach((a,i)=>{if(!$('.chip',a))a.insertAdjacentHTML('afterbegin',`<div class="chip">${svg(I[PI[i]])}</div>`)});
 $$('#tiles .tile').forEach(a=>{if(!$('.chip',a))a.insertAdjacentHTML('afterbegin',`<div class="chip">${svg(I[a.hash.slice(1)]||I.bolt,18)}</div>`)})}
new MutationObserver(decorate).observe($('#paths'),{childList:true});new MutationObserver(decorate).observe($('#tiles'),{childList:true});decorate();

/* breadcrumb and reading progress */
const crumb=$('.crumb'),read=$('.read');
function sync(){const s=$('main>section.on')||secs[0];crumb.innerHTML=s.dataset.id==='home'?'<b>Start here</b>':`${s.dataset.group} / <b>${s.dataset.title}</b>`;drawer(false);scroll()}
function scroll(){const m=document.documentElement.scrollHeight-innerHeight;read.style.width=(m>0?Math.min(scrollY/m,1)*100:0)+'%'}
addEventListener('hashchange',sync);addEventListener('scroll',scroll,{passive:true});

/* quick search */
const dlg=document.createElement('dialog');dlg.setAttribute('aria-label','Search the course');
dlg.innerHTML=`<input type="search" placeholder="${COURSE.search||'Search: HEC, uninstall, partition…'}" aria-label="Search"><div id="hits"></div>`;
document.body.append(dlg);const q=$('input',dlg),hits=$('#hits',dlg);let cur=0;
const text=secs.map(s=>s.textContent.toLowerCase());
function find(){const v=q.value.trim().toLowerCase();
 const res=secs.map((s,i)=>({s,score:!v?1:s.dataset.title.toLowerCase().includes(v)?2:text[i].includes(v)?1:0})).filter(r=>r.score).sort((a,b)=>b.score-a.score);
 cur=0;hits.innerHTML=res.map((r,i)=>`<a href="#${r.s.dataset.id}" class="${i?'':'cur'}">${r.s.dataset.title}<small>${r.s.dataset.group}</small></a>`).join('')||'<p style="padding:10px 14px">Nothing found.</p>'}
function open(){if(dlg.open)return;q.value='';find();dlg.showModal();q.focus()}
$('#open').onclick=open;q.oninput=find;
q.onkeydown=e=>{const a=$$('a',hits);if(!a.length)return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();cur=(cur+(e.key==='ArrowDown'?1:-1)+a.length)%a.length;a.forEach((x,i)=>x.classList.toggle('cur',i===cur));a[cur].scrollIntoView({block:'nearest'})}else if(e.key==='Enter'){e.preventDefault();location.hash=a[cur].hash;dlg.close()}};
dlg.onclick=e=>{if(e.target===dlg||e.target.closest('a'))dlg.close()};
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();open()}if(e.key==='Escape')drawer(false)});
sync();
})();
