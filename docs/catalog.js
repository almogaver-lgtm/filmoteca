'use strict';
const endpoint='https://script.google.com/macros/s/AKfycbwxw-dfeDlKUbQU3F8jPfceF3HnNLu23gdoMZpFyrICA9B4y8XKZft0_SYzIKyl6Jei/exec';
const root=document, $=id=>root.getElementById(id);
async function request(args){
  const res=await fetch(endpoint+'?'+new URLSearchParams(args),{credentials:'omit',signal:AbortSignal.timeout(45000)});
  const body=await res.json();
  if(!res.ok||body.error)throw Error('No disponible');
  return body;
}
const images=new Map(),queue=[];
let busy=0;
function pump(){
  while(busy<4&&queue.length){
    const task=queue.shift();busy++;
    task().finally(()=>{busy--;pump()});
  }
}
function imageFor(id,n,urgent){
  const key=id+':'+n;
  if(!images.has(key)){
    images.set(key,new Promise((resolve,reject)=>{
      queue[urgent?'unshift':'push'](async()=>{
        try{
          const {jpeg}=await request({view:'photo',id,n});
          if(!jpeg)throw Error();
          const bytes=Uint8Array.from(atob(jpeg),c=>c.charCodeAt(0));
          resolve(URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'})));
          if(images.size>60){
            const oldest=images.keys().next().value;
            images.get(oldest).then(url=>URL.revokeObjectURL(url),()=>{});
            images.delete(oldest);
          }
        }catch(e){images.delete(key);reject(e)}
      });pump();
    }));
  }
  return images.get(key);
}
async function show(im,urgent=false){
  if(!im||im.src||im.dataset.busy)return;
  im.dataset.busy='1';
  try{im.src=await imageFor(rows[+im.dataset.p].id,+(im.dataset.n||0),urgent);im.alt=rows[+im.dataset.p].title}
  catch{im.alt='Imatge no disponible';delete im.dataset.busy}
}
const lazy=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){lazy.unobserve(e.target);show(e.target)}}),{rootMargin:'150px'});
const rows=[],collator=new Intl.Collator('ca',{numeric:true,sensitivity:'base'});
const viewer=$('viewer'),views=$('views');
function page(){
  const pos=Math.round(views.scrollLeft/Math.max(1,views.clientWidth));
  $('number').textContent=(pos+1)+' / '+views.children.length;
  $('left').disabled=pos===0;$('right').disabled=pos===views.children.length-1;
}
function move(d){views.scrollBy({left:d*views.clientWidth,behavior:'smooth'})}
$('left').onclick=()=>move(-1);$('right').onclick=()=>move(1);
$('close').onclick=()=>viewer.close();
viewer.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}};
views.onscroll=page;
// Prefer exact title pages. Resolve ambiguous editions only with supporting metadata.
const imdbTitles=new Map([
  ['HOMBRES DE HONOR','tt0203019'],['EL PADRINO','tt0068646'],
  ['EL GUERRERO N 13','tt0120657'],['PLATOON','tt0091763'],
  ['PRUEBA DE VIDA','tt0228750'],['SEIS DIAS SIETE NOCHES','tt0120828'],
  ['THE POINT MEN','tt0254703']
]);
function imdbLink(r){
  const key=r.title.toUpperCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/[^A-Z0-9]+/g,' ').trim();
  const cast=r.actors||'',vhs=/^VHS$/i.test(r.format);
  let id=imdbTitles.get(key);
  if(key==='INSTINTO'&&(vhs||/hopkins|gooding/i.test(cast)))id='tt0128278';
  if(key==='SNAKE EYES'&&(vhs||/nicolas cage|gary sinise/i.test(cast)))id='tt0120832';
  if(key==='TITANES'&&(vhs||/denzel washington/i.test(cast)))id='tt0210945';
  if(key==='STALINGRADO'&&(vhs||/kretschmann|dana vávrová/i.test(cast)))id='tt0108211';
  if(key==='TAXI'&&/naceri|diefenthal/i.test(cast))id='tt0152930';
  if(/^tt\d{7,10}$/.test(r.imdbId||''))id=r.imdbId;
  const a=$('imdb');
  const q=key==='CLASICOS ANIMADOS POPEYE'?'Popeye':r.title.trim();
  a.href=id?'https://www.imdb.com/title/'+id+'/':'https://www.imdb.com/find/?'+new URLSearchParams({q,s:'tt'});
  $('imdbAction').textContent=id?'Més informació':'Cerca el títol';
  a.setAttribute('aria-label',(id?'Veure a IMDb':'Cercar a IMDb')+' · '+r.title+' (pestanya nova)');
}
function openCard(i){
  imdbLink(rows[i]);
  const r=rows[i];$('name').textContent=r.title;$('info').textContent=[r.format,r.actors].filter(Boolean).join(' · ');
  views.replaceChildren();
  for(let n=0;n<r.total;n++){
    const im=new Image();im.dataset.p=i;im.dataset.n=n;im.alt='Foto '+(n+1);views.append(im);show(im,true);
  }
  $('controls').hidden=r.total<2;viewer.showModal();views.scrollLeft=0;page();
}
function render(){
const data=rows.map(r=>[r.title,'','',r.format||'']);
const start=Math.floor(Math.random()*rows.length);
const poster=r=>'<img class="poster" data-p="'+data.indexOf(r)+'" alt="">';
const byId=id=>root.getElementById(id);
const $all=s=>[...root.querySelectorAll(s)];
const track=byId('track'), rail=byId('rail'), current=byId('current'), shelf=byId('shelf'), result=byId('result'), query=byId('q'), modal=byId('panel'), detail=byId('detail'), prev=byId('prev'), next=byId('next');
const seenLabel=r=>r[4]===1?'Validat':'Per revisar';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let featured=-1, mode=0, step=1, frame=0, drag=null, ignoreClick=false;
// Repeat only scroll targets. Wrap poster positions to avoid extra Drive reads.
const count=data.length, pad=count>1?Math.max(count,10):0;
const wrap=i=>((i%count)+count)%count;
const visual=count>1?Math.ceil(7/count)*count:count;
const slides=Array.from({length:visual},(_,i)=>{
  const r=data[wrap(i)];
  const el=document.createElement('div');
  el.className='slide';
  el.innerHTML=poster(r);
  rail.append(el);
  return el;
});
const slots=Array.from({length:count+2*pad},(_,i)=>{
  const el=document.createElement('button');
  el.type='button';
  el.className='scroll-slot';
  el.addEventListener('click',e=>{
    if(ignoreClick&&e.detail!==0)return;
    const pos=track.scrollLeft/step;
    if(Math.abs(pos-i)<.08)openCard(wrap(i-pad));else go(i);
  });
  track.append(el);
  return el;
});
const limit=(n,min,max)=>Math.min(max,Math.max(min,n));
const layout=[
  [0,48,0,1,1,1],
  [73,-10,38,.96,.79,1],
  [132,-59,43,.86,.61,1],
  [192,-115,47,.78,.49,0]
];
function paint(){
  frame=0;
  if(!data.length)return;
  const pos=limit(track.scrollLeft/step,0,slots.length-1);
  const nearest=Math.round(pos);
  slides.forEach((s,i)=>{
    const delta=i-(pos-pad);
    const d=delta-visual*Math.round(delta/visual),a=Math.min(3,Math.abs(d)),k=Math.floor(a),t=a-k;
    const from=layout[k],to=layout[Math.min(3,k+1)];
    const [x,z,ry,scale,light,alpha]=from.map((v,j)=>v+(to[j]-v)*t);
    Object.entries({'--x':Math.sign(d)*x+'%', '--z':z+'px','--ry':-Math.sign(d)*ry+'deg','--scale':scale,'--light':light,'--alpha':alpha,'--order':20-Math.round(a*5),'--vis':alpha===0?'hidden':'visible'}).forEach(([key,v])=>s.style.setProperty(key,v));
    s.classList.toggle('is-current',Math.abs(d)<.5 || d===.5);
  });
  if(nearest===featured)return;
  featured=nearest;
  const selected=wrap(nearest-pad);
  for(const d of [0,1,-1,2,-2])show(slides[(nearest-pad+d+visual*10)%visual].firstChild);
  slots.forEach((s,i)=>{
    s.setAttribute('aria-label',(i===featured?'Obre la fitxa de ':'Mostra ')+data[wrap(i-pad)][0]);
    if(i===featured)s.setAttribute('aria-current','true');else s.removeAttribute('aria-current');
    s.tabIndex=i===featured?0:-1;
    if(i!==featured&&(i<pad||i>=pad+count))s.setAttribute('aria-hidden','true');else s.removeAttribute('aria-hidden');
  });
  prev.disabled=next.disabled=count<2;
  const title=document.createElement('b'), index=document.createElement('small');
  title.textContent=data[selected][0];index.textContent=String(selected+1).padStart(2,'0')+' / '+String(data.length).padStart(2,'0')+' · '+data[selected][3];
  current.replaceChildren(title,index);
}
function schedule(){if(!frame)frame=requestAnimationFrame(paint)}
let destination=null;
function releaseTarget(){destination=null}
track.addEventListener('pointerdown',releaseTarget,{passive:true});
track.addEventListener('wheel',releaseTarget,{passive:true});
function go(i,instant=false){
  i=limit(i,0,slots.length-1);
  destination=instant||reduced.matches?null:i;
  track.scrollTo({left:i*step,behavior:instant||reduced.matches?'instant':'smooth'});
  schedule();
}
function size(){if(!slots.length)return;
  const width=slots[0].getBoundingClientRect().width;
  if(!width||width===step)return;
  const i=featured<0?pad+start:featured;
  step=width;
  go(i,true);
}
// Recenter after a gesture, without reversing the visible animation.
let settleTimer;
function settle(){
  if(!pad||drag||!track.isConnected)return;
  if(destination!==null&&Math.abs(track.scrollLeft/step-destination)>.02)return;
  releaseTarget();
  const pos=track.scrollLeft/step,i=Math.round(pos);
  if(Math.abs(pos-i)>.02||(i>=pad&&i<pad+count))return;
  const center=pad+wrap(i-pad);
  if(slots.includes(root.activeElement))slots[center].focus({preventScroll:true});
  go(center,true);
}
track.addEventListener('scroll',()=>{
  schedule();clearTimeout(settleTimer);settleTimer=setTimeout(settle,180);
},{passive:true});
track.addEventListener('scrollend',settle);
prev.onclick=()=>go((destination??Math.round(track.scrollLeft/step))-1);
next.onclick=()=>go((destination??Math.round(track.scrollLeft/step))+1);
track.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();
  const i=limit(e.key==='Home'?pad:e.key==='End'?pad+count-1:(destination??Math.round(track.scrollLeft/step))+(e.key==='ArrowRight'?1:-1),0,slots.length-1);
  if(slots.includes(root.activeElement))slots[i].focus({preventScroll:true});
  go(i);
});
// Touch and trackpad scrolling stay browser-native; pointer dragging adds mouse support.
track.addEventListener('pointerdown',e=>{
  ignoreClick=false;
  if(!e.isPrimary||e.button!==0||e.pointerType!=='mouse')return;
  drag={id:e.pointerId,x:e.clientX,from:track.scrollLeft,moving:false};
});
track.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x;
  if(!drag.moving&&Math.abs(dx)>7){
    drag.moving=true;
    track.setPointerCapture(e.pointerId);
    track.classList.add('is-dragging');
  }
  if(drag.moving)track.scrollLeft=drag.from-dx;
});
function finishDrag(e){
  if(!drag||e.pointerId!==drag.id)return;
  const m=drag.moving;
  drag=null;
  if(!m)return;
  ignoreClick=true;
  const i=Math.round(track.scrollLeft/step);
  track.classList.remove('is-dragging');
  go(i);
}
track.addEventListener('pointerup',finishDrag);
track.addEventListener('pointercancel',finishDrag);
track.addEventListener('lostpointercapture',finishDrag);
track.addEventListener('pointerleave',()=>{if(drag&&!drag.moving)drag=null});
track.addEventListener('click',e=>{if(ignoreClick&&e.detail!==0){e.stopPropagation();ignoreClick=false}},true);
if('ResizeObserver' in window)new ResizeObserver(size).observe(track);
else addEventListener('resize',size);
if(count){size();paint()}else{prev.disabled=next.disabled=true;current.textContent='Encara no hi ha fitxes'}
const norm=v=>v.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
const format=$('format'),order=$('order'),more=$('more');
for(const v of [...new Set(rows.map(r=>r.format).filter(Boolean))].sort(collator.compare))format.add(new Option(v,v));
let matches=[],shown=0;
function filter(){
  const q=norm(query.value.trim());
  matches=rows.map((r,i)=>i).filter(i=>{
    const r=rows[i];return (!format.value||format.value===r.format)&&norm([r.title,r.format,r.actors].join(' ')).includes(q);
  });
  if(order.value==='za')matches.reverse();
  if(order.value==='recent')matches.sort((a,b)=>Date.parse(rows[b].updated)-Date.parse(rows[a].updated));
  lazy.disconnect();shelf.replaceChildren();shown=0;append();
}
function append(){
  const batch=matches.slice(shown,shown+12);
  for(const [j,i] of batch.entries()){
    const b=document.createElement('button');b.type='button';b.className='card';b.style.setProperty('--delay',j*28+'ms');
    b.innerHTML='<span class="card-visual">'+poster(data[i])+'<span class="poster-index">'+String(shown+1).padStart(2,'0')+'</span></span><span class="card-info"><strong></strong><span class="meta"><span class="tag"></span></span></span>';
    b.querySelector('strong').textContent=rows[i].title;b.querySelector('.tag').textContent=rows[i].format;
    b.onclick=()=>openCard(i);shelf.append(b);lazy.observe(b.querySelector('img'));shown++;
  }
  more.hidden=shown>=matches.length;
  result.textContent=(more.hidden?'':shown+' de ')+matches.length+(matches.length===1?' fitxa':' fitxes');
  if(!shown)shelf.textContent='Cap coincidència';
}
more.onclick=()=>{const n=shown;append();shelf.children[n]?.focus({preventScroll:true})};
query.oninput=format.onchange=order.onchange=filter;filter();
}
async function load(){
  $('current').textContent='Carregant el catàleg…';
  try{
    const body=await request({view:'catalog'});
    rows.splice(0,rows.length,...body.rows.sort((a,b)=>collator.compare(a.title.trim(),b.title.trim())));
    render();
  }catch(e){
    const b=document.createElement('button');b.className='pill';b.textContent='Torna a carregar el catàleg';b.onclick=load;$('current').replaceChildren(b);
    console.warn(e.message);
  }
}
load();
