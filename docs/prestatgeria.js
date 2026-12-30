(function(){
'use strict';
const SIZE={VHS:{w:31,h:206,d:121},DVD:{w:15,h:191,d:135}};
const PAL=[['#6e1f1a','#e3a550','#f3e6cc'],['#171614','#c8452d','#f0e2c6'],['#d9c7a0','#8c2f1f','#24170f'],['#163a40','#e0b566','#efe6d2'],['#2c2340','#d9785a','#f2e4d0'],['#b7782f','#2a160c','#190e07'],['#34452b','#d8c48a','#f1ead6'],['#d8d2c4','#1f4e66','#14181a']];
const hash=s=>[...String(s)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
function el(tag,cls,parent,text){const n=document.createElement(tag);n.className=cls;if(text)n.textContent=text;if(parent)parent.appendChild(n);return n}
function image(url,parent){if(!url)return;const i=el('img','');i.loading='lazy';i.decoding='async';i.alt='';i.onerror=()=>i.remove();i.src=url;parent.appendChild(i)}
function make(f,withCover){
 const n=hash(f.id),fmt=f.format==='DVD'?'DVD':'VHS',s=SIZE[fmt],p=f.colors||PAL[n%PAL.length];
 const slot=el('div',`fm-slot fm-${fmt.toLowerCase()} fm-m${f.motif??(n>>4)%4} fm-s${hash(f.title)%97%6}`);
 const w=s.w+(fmt==='VHS'?n%3:0);
 Object.entries({'--w':w,'--len':Math.max(12,f.title.length),'--h':s.h-(fmt==='VHS'?(n>>3)%8:0),'--d':s.d,'--c':p[0],'--a':p[1],'--ink':p[2],'--gap':(n%11===0?5:1)+'px','--z':-(n%7)+'px','--lean':(n%13===0?((n>>8)%2?.5:-.5):0)+'deg'}).forEach(([k,v])=>slot.style.setProperty(k,v));
 const box=el('div','fm-box',slot);
 el('div','fm-face fm-top',box);el('div','fm-face fm-left',box);
 const cover=el('div','fm-face fm-cover',box);
 const spine=el('div','fm-face fm-spine',box);
 el('span','fm-pic',spine);el('span','fm-fmt',spine,fmt);el('span','fm-title',spine,f.title);el('span','fm-mark',spine);if(n%9===0)el('span','fm-sticker',spine,String(n%900+100));if(f.bindSpine)f.bindSpine(spine,slot);else image(f.spineUrl,spine);
 if(withCover){el('div','fm-art',cover);el('div','fm-name',cover,f.title);if(f.bindCover)f.bindCover(cover,slot);else image(f.coverUrl,cover)}
 return{slot,box,cover,w}
}
function textures(root){
 let seed=5;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
 const [c,x]=canvas(1024,256);x.fillStyle='#151414';x.fillRect(0,0,1024,256);
 // vetes: corbes periòdiques perquè la textura es repeteixi sense tall
 for(let i=0;i<520;i++){const y=r()*256,a=r()*7,ph=r()*6.28,k=1+(r()*3|0);
  x.strokeStyle=r()<.68?`rgba(0,0,0,${.06+r()*.3})`:`rgba(150,146,140,${.05+r()*.18})`;x.lineWidth=.4+r()*r()*5;
  for(const o of[-256,0,256]){x.beginPath();for(let X=0;X<=1024;X+=16)x.lineTo(X,y+o+a*Math.sin(X/1024*6.283*k+ph)+2*Math.sin(X/1024*31.4+ph));x.stroke()}}
 for(let i=0;i<5000;i++){x.fillStyle=`rgba(0,0,0,${r()*.4})`;x.fillRect(r()*1024,r()*256,1+r()*6,1)}
 const [v,y]=canvas(256,1024);y.translate(256,0);y.rotate(Math.PI/2);y.drawImage(c,0,0);
 const [n,z]=canvas(128,256),d=z.createImageData(128,256);
 for(let i=0;i<d.data.length;i+=4){const l=r()<.5?0:255;d.data.set([l,l,l,r()*(r()<.004?150:30)],i)}
 z.putImageData(d,0,0);
 [['--fm-woodimg',c],['--fm-woodv',v],['--fm-paper',n]].forEach(([k,t])=>root.style.setProperty(k,`url(${t.toDataURL()})`));
}
function init(root,films,options={}){
 root.classList.add('fm');textures(root);
 const shelves=el('div','',root);let list=films.slice(),width=0,open=null;
 function render(){
  const u=parseFloat(getComputedStyle(root).getPropertyValue('--fm-u'))||1.34;
  const available=shelves.clientWidth;
  if(available<40)return;
  const rows=[];let cursor=0;
  // Deterministic variation avoids jumping on repaint; capacity is based on actual case widths.
  const compact=available<600,fill=[.88,.72,.95,.79,.91,.68,.85];
  while(cursor<list.length){
   const ri=rows.length,right=ri%2===1,angle=compact?5+(ri%3):8+(ri%4)*2;
   const target=available*fill[ri%fill.length],items=[];let used=0;
   while(cursor<list.length){
    const f=list[cursor],fmt=f.format==='DVD'?'DVD':'VHS',n=hash(f.id),spec=SIZE[fmt];
    const w=(spec.w+(fmt==='VHS'?n%3:0))*u,h=(spec.h-(fmt==='VHS'?(n>>3)%8:0))*u;
    const gap=items.length?(4+(n%3)):0;
    const leanSpace=Math.ceil(h*Math.sin(angle*Math.PI/180)+w*(1-Math.cos(angle*Math.PI/180)))+4;
    if(items.length&&(used+gap+w>target||used+gap+w+leanSpace>available-3))break;
    items.push({f,w,h,gap});used+=gap+w;cursor++;
   }
   rows.push({items,right,angle,used});
  }
  shelves.textContent='';
  rows.forEach(({items,right,angle,used},ri)=>{
   const shelf=el('div','fm-shelf',shelves),row=el('div','fm-row'+(right?' fm-from-right':''),shelf);el('div','fm-board',shelf);
   const last=items[items.length-1],prev=items[items.length-2];
   // The outer case's upper edge meets the neighbour while its base remains on the shelf.
   const tilt=items.length>1&&ri%5!==3?angle:0;
   const contact=tilt?Math.ceil(last.h*Math.sin(tilt*Math.PI/180)+last.w*(1-Math.cos(tilt*Math.PI/180)))+3:0;
   const lean=tilt>0&&used+contact<=available-3;
   items.forEach(({f,gap},i)=>{
    const {slot}=make(f),first=i===0,end=i===items.length-1;
    const z=Math.min(i,items.length-1-i)+1;slot.style.zIndex=z;slot.style.setProperty('--z','0px');
    slot.style.setProperty('--space-before',(gap+(end&&lean?contact:0))+'px');
    slot.style.setProperty('--lean','0deg');
    if(first)slot.classList.add('fm-wall');
    if(end&&lean){slot.classList.add('fm-lean');slot.style.setProperty('--end-angle',(right?tilt:-tilt)+'deg');slot.style.setProperty('--lean',(right?tilt:-tilt)+'deg')}
    slot.tabIndex=0;slot.setAttribute('role','button');slot.setAttribute('aria-label',`${f.title}, ${f.format}`);
    slot.onmouseenter=slot.onfocus=()=>{slot.style.zIndex=999;options.onHover?.(f)};
    slot.onmouseleave=slot.onblur=()=>{slot.style.zIndex=z;options.onHover?.(null)};
    slot.onclick=()=>show(f,slot);
    slot.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(f,slot)}};
    row.appendChild(slot);
   });
  });
 }
 function show(film,source){
  if(open)return;
  const r=source.getBoundingClientRect(),oldOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
  const layer=el('div','fm-overlay',root);layer.setAttribute('role','dialog');layer.setAttribute('aria-modal','true');layer.setAttribute('aria-label',film.title);
  const {slot,box}=make(film,true);layer.appendChild(slot);
  slot.style.left=r.left+'px';slot.style.top=r.top+'px';
  const w=slot.offsetWidth,h=slot.offsetHeight,d=box.querySelector('.fm-cover').offsetWidth;
  const vw=document.documentElement.clientWidth,vh=window.innerHeight;
  const s=Math.min(vh*.82/h,vw*.82/d,2.4);
  const css=getComputedStyle(source),z=parseFloat(css.getPropertyValue('--z'))||0,lean=parseFloat(css.getPropertyValue('--lean'))||0,rad=lean*Math.PI/180;
  const frames=b=>{const t=(x,y,z,k,tz,a)=>({transform:`translate3d(${x}px,${y}px,${z}px) scale3d(${k},${k},${k}) translateZ(${tz}px) rotateY(${a}deg) rotateZ(0deg)`});
   const rest={transform:`translate3d(${h/2*Math.sin(rad)}px,${h/2*(1-Math.cos(rad))}px,${z}px) scale3d(1,1,1) translateZ(0px) rotateY(0deg) rotateZ(${lean}deg)`};
   return[rest,{...t(0,-22,d*.8,1,0,-6),offset:.3},t(vw/2-b.left-w/2,vh/2-b.top-h/2,d/2,s,-w/2,-90)]};
  const time=matchMedia('(prefers-reduced-motion: reduce)').matches?1:parseFloat(getComputedStyle(root).getPropertyValue('--fm-time'))||1050;
  const timing={duration:time,easing:'cubic-bezier(.55,.05,.2,1)',fill:'both'};
  let anim=box.animate(frames(r),timing),closing=false;
  source.style.visibility='hidden';
  const hit=el('button','fm-hit',layer),x=el('button','fm-x',layer,'×');
  hit.setAttribute('aria-label','Obre la fitxa de '+film.title);x.setAttribute('aria-label','Torna al prestatge');
  Object.assign(hit.style,{left:(vw-d*s)/2+'px',top:(vh-h*s)/2+'px',width:d*s+'px',height:h*s+'px'});
  Object.assign(x.style,{left:Math.min(vw-40,(vw+d*s)/2-17)+'px',top:Math.max(6,(vh-h*s)/2-17)+'px'});
  requestAnimationFrame(()=>layer.classList.add('fm-on'));
  const ready=()=>{if(!closing){layer.classList.add('fm-ready');hit.focus({preventScroll:true})}};
  anim.onfinish=ready;
  function done(){document.removeEventListener('keydown',keys);window.removeEventListener('resize',close);layer.remove();source.style.visibility='';document.body.style.overflow=oldOverflow;open=null;options.onHover?.(null)}
  function close(e){
   const byKey=!e||e.type!=='click'||e.detail===0;
   if(closing)return;closing=true;layer.classList.remove('fm-on','fm-ready');
   if(anim.playState==='running')anim.reverse();
   else{const b=source.getBoundingClientRect();slot.style.left=b.left+'px';slot.style.top=b.top+'px';anim.cancel();anim=box.animate(frames(b),{...timing,direction:'reverse'})}
   anim.onfinish=()=>{
    source.style.visibility='';
    layer.style.pointerEvents='none';
    // fosa curta: dissimula la diferència de perspectiva entre la còpia i l'original
    layer.animate([{opacity:1},{opacity:0}],{duration:time>1?220:1,fill:'forwards'}).onfinish=()=>{done();if(source.isConnected)source.focus({preventScroll:true})};
   };
  }
  function keys(e){if(e.key==='Escape')close();if(e.key==='Tab'){e.preventDefault();(root.getRootNode().activeElement===hit?x:hit).focus()}}
  x.onclick=close;layer.onclick=e=>{if(e.target===layer)close()};
  hit.onclick=()=>{if(!closing&&layer.classList.contains('fm-ready')){done();source.focus({preventScroll:true});options.onOpen?.(film)}};
  document.addEventListener('keydown',keys);window.addEventListener('resize',close);
  open={done,close};
 }
 const ro=new ResizeObserver(()=>{if(shelves.clientWidth!==width){width=shelves.clientWidth;if(open)open.done();render()}});
 width=shelves.clientWidth;ro.observe(shelves);
 render();
 return{close(){if(open)open.done()},update(next){if(open)open.done();list=next.slice();render()},destroy(){if(open)open.done();ro.disconnect();shelves.remove();root.classList.remove('fm')}};
}
window.FilmotecaShelf11={init};
})();

(function(){
'use strict';
const norm=v=>String(v??'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLocaleLowerCase('ca').trim();
const collator=new Intl.Collator('ca',{numeric:true,sensitivity:'base'});
const tokens=v=>Array.isArray(v)?v.map(String).map(s=>s.trim()).filter(Boolean):String(v??'').split(/[\n;,·|]+/).map(s=>s.trim()).filter(Boolean);
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
const mod=(a,b)=>((a%b)+b)%b;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const facets=[['fFormat','Tots els formats',r=>tokens(r.format)],['fGenre','Totes les categories',r=>tokens(r.genre||r.category)],['fActor','Tots els actors',r=>tokens(r.actors)],['fDirector','Tots els directors',r=>tokens(r.director)],['fCollection','Totes les col·leccions',r=>tokens(r.collection)],['fDecade','Totes les dècades',r=>Number(r.year)>=1888?[String(Math.floor(Number(r.year)/10)*10)]:[]]];
const match=(row,q)=>norm(q).split(/\s+/).every(v=>norm([row.title,row.format,row.actors,row.collection,row.director,row.genre,row.year].filter(Boolean).join(' ')).includes(v));
function init(root,rows,io,state={}){
 const $=id=>root.getElementById(id);let data=rows.slice().sort((a,b)=>collator.compare(a.title.trim(),b.title.trim()));
 let view=state.view||(()=>{try{const v=localStorage.getItem('filmoteca-view11');if(v==='shelf'||v==='carousel')return v}catch{}return innerWidth<=700?'carousel':'shelf'})();
 let list=[],slides=[],pos=0,raf=0,drag=null,suppressUntil=0,visible=state.visible||30,shelfAll=!!state.shelfAll,randomIds=state.randomIds||[],shelfComponent=null,shelfMount=null,lastShelfKey='',lastGridKey='',lastGridLimit=0,disposed=false;
 const lazy=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){lazy.unobserve(e.target);const job=e.target.__filmLoad11;if(job&&e.target.isConnected)job(false)}},{rootMargin:'36px'});
 function defer(target,job,urgent=false){target.__filmLoad11=job;if(urgent){Promise.resolve().then(()=>{if(disposed)return;if(target.isConnected)job(true);else lazy.observe(target)})}else lazy.observe(target)}
 function image(target,row,role='cover',urgent=false){
   const img=make('img');
   img.alt='';img.decoding='async';img.width=200;img.height=300;target.append(img);
   target.dataset.imageState='loading';
   const fail=()=>{if(img.isConnected){target.dataset.imageState='error';target.title='Imatge no disponible. Obre la fitxa per tornar a provar.'}};
   img.addEventListener('load',()=>{if(img.naturalWidth){target.dataset.imageState='ready';target.removeAttribute('title')}else fail()});
   img.addEventListener('error',fail);
   defer(img,priority=>{
     if(disposed||!img.isConnected)return;
     target.dataset.imageState='loading';
     io.thumb(row,role,priority,img).then(value=>{
       if(!img.isConnected)return;
       if(value?.src){img.src=value.src;if(img.complete&&img.naturalWidth)target.dataset.imageState='ready'}else fail();
     }).catch(error=>{
       if(disposed||!img.isConnected)return;
       if(error.name==='AbortError'){lazy.observe(img);return}fail();
     });
   },urgent);
   return img;
 }
 function cover(row,urgent=false){const span=make('span','cover-face');image(span,row,'cover',urgent);return span}
 function facetValues(row,id){return facets.find(f=>f[0]===id)?.[2](row)||[]}
 function populateFacets(){for(const [id,label,values] of facets){const sel=$(id),old=state.facets?.[id]||'';const byNorm=new Map();for(const val of data.flatMap(values))if(val&&!byNorm.has(norm(val)))byNorm.set(norm(val),val);const opts=[...byNorm.values()].sort(collator.compare);sel.replaceChildren(new Option(label,''),...opts.map(v=>new Option(id==='fDecade'?v+'–'+(Number(v)+9):v,norm(v))));sel.hidden=!opts.length;sel.disabled=!opts.length;sel.value=byNorm.has(old)?old:''}}
 function filtersActive(){return !!norm($('catalogSearch').value)||facets.some(([id])=>$(id).value)}
 function filtered(row){return match(row,$('catalogSearch').value)&&facets.every(([id,,values])=>!$(id).value||values(row).some(v=>norm(v)===$(id).value))}
 function randomize(){const ids=data.map(r=>r.id);for(let i=ids.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}randomIds=ids.slice(0,60);state.randomIds=randomIds.slice()
   try{sessionStorage.setItem('filmoteca-random12',JSON.stringify(randomIds))}catch{}
 }
 try{if(!randomIds.length)randomIds=JSON.parse(sessionStorage.getItem('filmoteca-random12'))||[]}catch{}
 if(!Array.isArray(randomIds)||randomIds.length!==Math.min(60,data.length)||!randomIds.every(id=>data.some(r=>r.id===id)))randomize();
 function shelfInfo(f){const r=f?.original||null;$('shelfName').textContent=r?r.title:'Passa el ratolí pels lloms · Clica per girar una pel·lícula';$('shelfName').classList.toggle('hint',!r);$('shelfMeta').textContent=r?[r.format,r.collection].filter(Boolean).join(' · '):'VHS i DVD · Ordenació alfabètica';$('shelfOpen').hidden=true}
 function closeSpine(){shelfComponent?.destroy();shelfComponent=null;shelfMount=null;lastShelfKey='';shelfInfo(null)}
 function asFilm(r){return {id:String(r.id),title:r.title,format:r.format,original:r,bindSpine(spine,slot){if(io.hasSpine(r)){image(spine,r,'spine');return}defer(slot,priority=>{io.palette(r).then(value=>{if(slot.isConnected&&value?.colors){const [c,a,ink]=value.colors;slot.style.setProperty('--c',c);slot.style.setProperty('--a',a);slot.style.setProperty('--ink',ink)}}).catch(()=>{})})},bindCover(target){image(target,r,'cover',true)}}}
 function renderShelves(){const host=$('shelves'),active=filtersActive(),subset=active||shelfAll?list:list.filter(r=>randomIds.includes(r.id));$('shuffle').hidden=active;$('allShelves').hidden=active;$('allShelves').setAttribute('aria-pressed',String(shelfAll));$('allShelves').textContent=shelfAll?'Torna a la selecció':'Tota la col·lecció';$('shelfCount').textContent=active?`${subset.length} coincidències`:shelfAll?`${subset.length} pel·lícules · col·lecció completa`:`Selecció aleatòria · ${subset.length} de ${list.length}`;if(!subset.length){closeSpine();host.replaceChildren(make('p','empty',io.message()||'Cap pel·lícula trobada.'));return}const key=subset.map(r=>[r.id,r.title,r.format,r.updated].join(':')).join('|');if(shelfComponent&&lastShelfKey===key)return;lastShelfKey=key;const films=subset.map(asFilm);if(!shelfComponent){host.replaceChildren();shelfMount=make('div');host.append(shelfMount);shelfComponent=window.FilmotecaShelf11.init(shelfMount,films,{onOpen:f=>io.open(f.original),onHover:shelfInfo})}else shelfComponent.update(films)}
 function renderGrid(){const host=$('publicGrid'),key=list.map(r=>r.id+':'+r.title+':'+r.updated).join('|'),limit=Math.min(visible,list.length);if(key!==lastGridKey||limit<lastGridLimit){host.replaceChildren();lastGridLimit=0;lastGridKey=key}if(!list.length){host.replaceChildren(make('p','empty',io.message()||'Cap pel·lícula coincideix amb els filtres.'))}else{if(host.querySelector('.empty'))host.replaceChildren();const fragment=document.createDocumentFragment();for(const r of list.slice(lastGridLimit,limit)){const b=make('button','cover-button');b.type='button';b.setAttribute('aria-label','Obre '+r.title);b.append(cover(r),make('span','caption',r.title));b.onclick=()=>io.open(r);fragment.append(b)}host.append(fragment)}lastGridLimit=limit;$('gridCount').textContent=`${limit} de ${list.length}`;$('more').hidden=limit>=list.length;$('more').textContent=`Mostra'n més · ${limit} de ${list.length}`}
 function updateFilterSummary(){const n=facets.filter(([id])=>$(id).value).length;$('filterBadge').textContent=n?'('+n+')':'';$('filterSummary').textContent=`${list.length} ${list.length===1?'resultat':'resultats'} · Carrusel, prestatgeria i catàleg`;$('catalogClear').disabled=!filtersActive();$('filterJump').textContent=filtersActive()?`⌕ Filtres · ${list.length} ↓`:'⌕ Cerca i filtres ↓';state.query=$('catalogSearch').value;state.facets=Object.fromEntries(facets.map(([id])=>[id,$(id).value]));state.visible=visible;state.view=view;state.shelfAll=shelfAll;state.filtersOpen=!$('filterOptions').hidden}
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0}
 function settle(target,ms=370){stop();if(!list.length)return;if(reduced.matches||ms===0){pos=target;drawCarousel();return}const start=pos,t0=performance.now();function tick(t){if(disposed)return;const u=Math.min(1,(t-t0)/ms);pos=start+(target-start)*(1-Math.pow(1-u,3));drawCarousel();if(u<1)raf=requestAnimationFrame(tick);else{pos=target;raf=0;drawCarousel()}}raf=requestAnimationFrame(tick)}
 function drawCarousel(){const host=$('stage');if(!list.length){host.replaceChildren(make('p','empty',io.message()||'Cap pel·lícula trobada.'));$('carouselTitle').textContent='';$('position').textContent='0 / 0';$('prev').disabled=$('next').disabled=true;slides=[];return}const center=Math.round(pos),count=Math.min(7,list.length),offsets=Array.from({length:count},(_,i)=>i-Math.floor(count/2));if(slides.length!==count){host.replaceChildren();slides=offsets.map(()=>{const b=make('button','slide');b.type='button';b.tabIndex=-1;b.onclick=()=>{if(performance.now()<suppressUntil)return;const at=Number(b.dataset.at);if(at===Math.round(pos))io.open(list[mod(at,list.length)]);else settle(at)};host.append(b);return b})}const step=Math.min(152,host.clientWidth*.27);offsets.forEach((offset,i)=>{const at=center+offset,r=list[mod(at,list.length)],b=slides[i],d=at-pos,abs=Math.abs(d);if(b.dataset.id!==String(r.id)||b.dataset.updated!==String(r.updated)){b.replaceChildren(cover(r,offset===0));b.dataset.id=r.id;b.dataset.updated=String(r.updated)}b.dataset.at=at;b.setAttribute('aria-label',`Obre o selecciona ${r.title}`);b.classList.toggle('selected',offset===0);b.tabIndex=offset===0?0:-1;b.style.transform=`translate(-50%,-50%) translateX(${d*step}px) translateZ(${-Math.min(abs,3)*95}px) rotateY(${-Math.max(-1,Math.min(1,d))*Math.min(abs,1)*37}deg) scale(${1-Math.min(abs,3)*.035})`;b.style.zIndex=String(20-Math.round(abs*3));b.style.opacity=String(Math.max(.12,1-abs*.20))});const at=mod(center,list.length);$('carouselTitle').textContent=list[at].title;$('position').textContent=`${at+1} / ${list.length}`;$('prev').disabled=$('next').disabled=list.length<2;state.focus=list[at].id;io.focus?.(list[at].id)}
 function render(reset=false){stop();const old=list.length?list[mod(Math.round(pos),list.length)]?.id:state.focus;list=data.filter(filtered);if(reset)visible=30;if(list.length){const i=list.findIndex(r=>r.id===old);pos=i>=0?i:reset?0:Math.floor(Math.random()*list.length)}else pos=0;$('catalogCount').textContent=`${list.length} ${list.length===1?'pel·lícula':'pel·lícules'} · ordre alfabètic`;const isShelf=view==='shelf';$('viewTitle').textContent=isShelf?'El videoclub':'Les caràtules';$('shelfTab').setAttribute('aria-pressed',String(isShelf));$('carouselTab').setAttribute('aria-pressed',String(!isShelf));$('shelves').hidden=!isShelf;$('shelfHelp').hidden=!isShelf;$('shelfActions').hidden=!isShelf;$('carousel').hidden=isShelf;if(isShelf){$('stage').replaceChildren();slides=[];renderShelves()}else{closeSpine();$('shelves').replaceChildren();drawCarousel()}renderGrid();updateFilterSummary();$('catalogFeedback').textContent=io.message()||''}
 function setView(v){view=v;try{localStorage.setItem('filmoteca-view11',v)}catch{}render()}
 $('shelfTab').onclick=()=>setView('shelf');$('carouselTab').onclick=()=>setView('carousel');
 function changeFilters(){const anchor=root.activeElement,top=anchor?.getBoundingClientRect().top;render(true);if(anchor?.isConnected&&Number.isFinite(top)){window.scrollBy(0,anchor.getBoundingClientRect().top-top);requestAnimationFrame(()=>{if(root.activeElement===anchor){const r=anchor.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)anchor.scrollIntoView({block:'center'})}})}}
 $('catalogSearch').oninput=changeFilters;$('catalogClear').onclick=()=>{$('catalogSearch').value='';for(const [id] of facets)$(id).value='';changeFilters();$('catalogSearch').focus({preventScroll:true});$('catalogSearch').scrollIntoView({block:'nearest'})};$('filterToggle').onclick=()=>{const open=$('filterOptions').hidden;$('filterOptions').hidden=!open;$('filterToggle').setAttribute('aria-expanded',String(open));state.filtersOpen=open};for(const [id] of facets)$(id).onchange=changeFilters;$('shuffle').onclick=()=>{shelfAll=false;randomize();renderShelves();updateFilterSummary()};$('allShelves').onclick=()=>{shelfAll=!shelfAll;renderShelves();updateFilterSummary()};$('more').onclick=()=>{visible+=30;renderGrid();updateFilterSummary()};$('prev').onclick=()=>settle(Math.round(pos)-1);$('next').onclick=()=>settle(Math.round(pos)+1);
 $('filterJump').onclick=e=>{e.preventDefault();$('sharedFilters').scrollIntoView({block:'start'});$('catalogSearch').focus({preventScroll:true})};root.querySelector('a[href="#catalog"]').onclick=e=>{e.preventDefault();$('catalog').scrollIntoView({block:'start'})};
 const stage=$('stage');stage.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();settle(Math.round(pos)+(e.key==='ArrowRight'?1:-1))}else if(e.key==='Enter'&&e.target===stage&&list.length){e.preventDefault();io.open(list[mod(Math.round(pos),list.length)])}});
 stage.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0||list.length<2)return;stop();drag={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastT:performance.now(),start:pos,v:0,axis:null}});
 stage.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.axis&&Math.hypot(dx,dy)>9){drag.axis=Math.abs(dx)>Math.abs(dy)*1.25?'x':'y';if(drag.axis==='x')stage.setPointerCapture(e.pointerId)}if(drag.axis!=='x')return;const step=Math.max(1,Math.min(152,stage.clientWidth*.27)),t=performance.now(),dt=t-drag.lastT;if(dt>0){drag.v=.35*drag.v+.65*((drag.lastX-e.clientX)/dt/step);drag.lastX=e.clientX;drag.lastT=t}pos=drag.start-dx/step;drawCarousel()});
 function endDrag(e,cancel=false){if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;if(d.axis!=='x')return;suppressUntil=performance.now()+350;const v=performance.now()-d.lastT>90?0:d.v;const extra=cancel||reduced.matches?0:Math.max(-6,Math.min(6,v*255));settle(Math.round(pos+extra),Math.min(720,300+Math.abs(extra)*60));if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId)}stage.addEventListener('pointerup',e=>endDrag(e));stage.addEventListener('pointercancel',e=>endDrag(e,true));stage.addEventListener('lostpointercapture',e=>{if(e.target===stage)endDrag(e,true)});stage.addEventListener('dragstart',e=>e.preventDefault());
 const ro=new ResizeObserver(()=>{if(view==='carousel'&&!disposed)drawCarousel()});ro.observe(stage);
 $('catalogSearch').value=state.query||'';populateFacets();$('filterOptions').hidden=!state.filtersOpen;$('filterToggle').setAttribute('aria-expanded',String(!!state.filtersOpen));render();
 return{facet(id,value){const sel=$(id);if(!sel||sel.disabled)return;const key=norm(value);if(![...sel.options].some(o=>o.value===key))return;$('catalogSearch').value='';for(const [k] of facets)$(k).value='';sel.value=key;$('filterOptions').hidden=false;$('filterToggle').setAttribute('aria-expanded','true');setView('shelf');render(true);requestAnimationFrame(()=>{$('sharedFilters').scrollIntoView({block:'start'});sel.focus({preventScroll:true})})},destroy(){disposed=true;stop();lazy.disconnect();ro.disconnect();closeSpine()}};
}
window.FilmotecaView11={init,norm,tokens};
})();
