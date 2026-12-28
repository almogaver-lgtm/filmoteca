const PHOTO_RE_ = /^f[a-f0-9]{24}$/;
const UUID_RE_ = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const COLUMNS_ = ['ID','Títol','Format','Actors','EAN','ISBN','Referència','Notes','Fotos','Actualitzat'];

function effectiveOwner_() {
  const p = PropertiesService.getScriptProperties();
  const canonical = mail => {
    const [name, domain] = String(mail).trim().toLowerCase().split('@');
    return domain === 'gmail.com' ? name.replace(/\./g, '') + '@gmail.com' : '';
  };
  const expected = canonical(p.getProperty('FILMOTECA_OWNER'));
  if (!expected || expected !== canonical(Session.getEffectiveUser().getEmail())) {
    throw new Error('Aquest accés només és per al compte propietari de Filmoteca.');
  }
  return p;
}

function ownerOnly_() {
  const props = effectiveOwner_();
  const canonical = mail => String(mail || '').trim().toLowerCase().replace(/\.(?=[^@]*@)/g, '');
  if (!canonical(Session.getActiveUser().getEmail()) ||
      canonical(Session.getActiveUser().getEmail()) !== canonical(props.getProperty('FILMOTECA_OWNER')))
    throw new Error('Aquest accés només és per al compte propietari de Filmoteca.');
  return props;
}

function doGet(e) {
  if(e&&e.parameter.view)return publicRead_(e.parameter);
  studioAccess_();
  return HtmlService.createHtmlOutputFromFile('Index').setTitle('Filmoteca')
    .addMetaTag('viewport','width=device-width, initial-scale=1');
}

function locked_(fn, props) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return fn(props); } finally { lock.releaseLock(); }
}

function root_(props) {
  const id = props.getProperty('FILMOTECA_FOLDER');
  if (id) return id;
  const dir = files09_.create({name:'Filmoteca',mimeType:'application/vnd.google-apps.folder'});
  props.setProperty('FILMOTECA_FOLDER', dir.id);
  return dir.id;
}

function list_(parent, extra) {
  const result = [];
  let pageToken;
  do {
    const options = {q:"'"+parent+"' in parents and trashed = false"+(extra?" and "+extra:""),
      fields:'nextPageToken,files(id,name,mimeType,version,appProperties,parents)',pageSize:1000,spaces:'drive'};
    if (pageToken) options.pageToken = pageToken;
    const page = files09_.list(options);
    result.push(...(page.files||[]));
    pageToken = page.nextPageToken;
  } while (pageToken);
  return result;
}

function unique_(parent,name) {
  const matches = list_(parent,"name = '"+name.replace(/'/g,"\\'")+"'");
  if (matches.length>1) throw new Error('Hi ha fitxers duplicats al Drive de Filmoteca.');
  return matches[0];
}

function folder_(parent, name) {
  const existing = unique_(parent,name);
  if (existing && existing.mimeType!=='application/vnd.google-apps.folder') throw new Error('Una carpeta té el nom ocupat.');
  return (existing || files09_.create({name,parents:[parent],mimeType:'application/vnd.google-apps.folder'})).id;
}

function readText_(id) {
  const url = 'https://www.googleapis.com/drive/v3/files/'+encodeURIComponent(id)+'?alt=media';
  return UrlFetchApp.fetch(url,{headers:{Authorization:'Bearer '+driveSession09_()},followRedirects:false}).getContentText('UTF-8');
}

function savePhoto(id, encoded) { return studioCall_('savePhoto', [id, encoded]); }
function savePhoto_(props, id, encoded) {
  if (!PHOTO_RE_.test(id) || typeof encoded !== 'string' || encoded.length > 7000000)
    throw new Error('La foto no té un format o una mida vàlids.');
  const bytes = Utilities.base64Decode(encoded);
  const byte = i => bytes[i] & 255;
  if (bytes.length < 4 || byte(0)!==255 || byte(1)!==216 || byte(bytes.length-2)!==255 || byte(bytes.length-1)!==217)
    throw new Error('Només es poden desar fotos JPEG acabades.');
  return locked_(props => {
    const hash = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, bytes));
    const filename = id + '-' + hash.replace(/[^a-zA-Z0-9]/g, '').slice(0,16) + '.jpg';
    const dir = folder_(root_(props),'Fotos');
    const file = resolve26_(dir,filename) || files09_.create({name:filename,parents:[dir],mimeType:'image/jpeg'},Utilities.newBlob(bytes,'image/jpeg',filename));

    return {id:file.id,name:filename};
  }, props);
}

function cleanRow_(row) {
  if (!row || !(UUID_RE_.test(row.id) || PHOTO_RE_.test(row.id)) ||
      !Array.isArray(row.fields) || row.fields.length!==7 ||
      !row.fields.every(v=>typeof v==='string' && v.length<=2000) ||
      !Array.isArray(row.photos) || !row.photos.length || row.photos.length>20 ||
      !row.photos.every(v=>/^f[a-f0-9]{24}-[a-zA-Z0-9]{16}\.jpg$/.test(v)) ||
      typeof row.updated !== 'string' || !Number.isFinite(Date.parse(row.updated)))
    throw new Error('Hi ha una fitxa incompleta o amb dades invàlides.');
  const out={id:row.id,fields:row.fields,photos:row.photos,updated:row.updated};
  if(Array.isArray(row.roles)&&row.roles.length===row.photos.length)out.roles=row.photos.map((_,i)=>['Portada','Llom','Contraportada','Extra'].includes(row.roles[i])?row.roles[i]:role26_(row.photos.length,i));
  return out;
}

function putText_(folder,name,data,mime) {
  const found = unique_(folder,name);
  const blob = Utilities.newBlob(data,mime,name);
  return found ? files09_.update({},found.id,blob) : files09_.create({name,parents:[folder],mimeType:mime},blob);
}

function saveRegister(device, rows) { return studioCall_('saveRegister', [device, rows]); }
function saveRegister_(props, device, rows, edit) {
  if (!UUID_RE_.test(device) || !Array.isArray(rows) || !rows.length || rows.length>10000)
    throw new Error('El registre no té un format vàlid.');
  const clean = rows.map(cleanRow_);
  return locked_(props => {
    const root = root_(props);
    const backups = folder_(root,'Estat del registre');
    const photos = folder_(root,'Fotos');
    if(clean.length!==1)throw Error('Desa un exemplar cada vegada.');
    if(!edit&&clean[0].id!==device)throw Error('Identificador d’exemplar incorrecte.');
    let vis, editId;
    if(edit){
      if(clean.length!==1||typeof edit.updated!=='string')throw Error('Edició no vàlida.');
      const current=gallerySnapshotMap09_(props).get(clean[0].id);editId=clean[0].id;
      if(!current||current.updated!==edit.updated)throw Error('La fitxa ha canviat. Torna-la a obrir abans de desar.');
      if(UUID_RE_.test(editId)&&device!==editId)throw Error('Registre d’edició no vàlid.');
      vis=galleryVisibility09_(props,editId);
      if(vis.row)throw Error('Recupera la fitxa abans d’editar-la.');
      if(!Array.isArray(edit.priorVisible)||JSON.stringify(current.photos.filter(n=>!vis.photos.includes(n)))!==JSON.stringify(edit.priorVisible))throw Error('Les fotos de la fitxa han canviat. Torna-la a obrir.');
      const candidate=clean[0]; const retired=current.photos.filter(n=>!candidate.photos.includes(n));
      if(new Set(candidate.photos).size!==candidate.photos.length||candidate.photos.length+retired.length>20)throw Error('La fitxa supera el límit de fotos actives i recuperables.');
      candidate.updated=new Date(Math.max(Date.now(),Date.parse(current.updated)+1)).toISOString();
      candidate.roles=[...candidate.photos.map((_,i)=>role26_(candidate.photos.length,i,candidate.roles?.[i])),...retired.map(k=>current.roles?.[current.photos.indexOf(k)]||'Extra')];
      candidate.photos=[...candidate.photos,...retired];
      vis={row:false,photos:retired,title:candidate.fields[0],originalPhotos:candidate.photos};
    }
    // Un reintent no pot esborrar una edició posterior o una altra fitxa.
    let replay26=false;
    if(!edit && clean.length===1 && clean[0].id===device){
      const prev=unique_(backups,device+'.json');
      if(prev){
        const prior=JSON.parse(readText_(prev.id)).map(cleanRow_);
        const same=prior.length===1 && prior[0].id===device && JSON.stringify([prior[0].fields,prior[0].photos])===JSON.stringify([clean[0].fields,clean[0].photos]);
        if(!same)throw Error('Ja existeix una altra versió al Drive. Revisa la fitxa abans de continuar.');
        clean[0]=prior[0];replay26=true;
      }
    }
    const candidate26=clean[0];
    const hidden26=vis?.photos||galleryVisibility09_(props,candidate26.id).photos;
    const siblings26=list_(photos);
    const plan=plan26_(photos,candidate26,hidden26,siblings26,null);
    if(plan.entries.some(e=>!e.f.appProperties?.filmItem)){
      const priorRows=gallerySnapshotMap09_(props);
      for(const row of priorRows.values())if(row.id!==candidate26.id&&row.photos.some(k=>candidate26.photos.includes(k)))throw Error('Foto compartida entre exemplars. Revisa els originals.');
    }
    apply26_(plan);
    if(!replay26)putText_(backups,device+'.json',JSON.stringify(clean),'application/json');
    const byId = new Map();
    for(const row of snapshots09_(backups)){
      if(!byId.has(row.id)||Date.parse(row.updated)>Date.parse(byId.get(row.id).updated))byId.set(row.id,row);
    }
    if(!edit && clean.length===1 && clean[0].id===device && JSON.stringify(byId.get(device))!==JSON.stringify(clean[0]))throw Error('503: registre encara no disponible.');
    const csvRows = [COLUMNS_, ...[...byId.values()].map(r=>[r.id,...r.fields,r.photos.join(', '),r.updated])];
    const csv = '\ufeff'+csvRows.map(row=>row.map(cell=>'"'+String(cell).replace(/^\s*[=+@-]/,"'$&").replace(/"/g,'""')+'"').join(';')).join('\r\n');
    const csvId=putText_(root,'Filmoteca.csv',csv,'text/csv').id;
    const sorted=Array.from(byId.values()).sort((a,b)=>Date.parse(b.updated)-Date.parse(a.updated)||a.id.localeCompare(b.id));
    const page={rows:sorted.slice(0,30).map(r=>({id:r.id,title:r.fields[0],format:r.fields[1],photos:r.photos,updated:r.updated})),next:sorted.length>30?30:null};
    const cache=CacheService.getScriptCache();cache.remove('shelf09');
    if(JSON.stringify(page).length<24000)cache.put('shelf09',JSON.stringify(page),90);
    if(editId){if(vis.photos.length)props.setProperty('vis09:'+editId,JSON.stringify(vis));else props.deleteProperty('vis09:'+editId);}
    return {count:byId.size,id:csvId,recordId:clean.length===1?clean[0].id:null,page:galleryRows09_(page,props)};
  }, props);
}

/** Owner-only gallery from the authoritative Filmoteca Drive archive. */
function listFilmotecaGallery(offset) { return studioCall_('listFilmotecaGallery', [offset]); }
function listFilmotecaGallery_(props, offset) {
  offset = Number.isSafeInteger(offset) && offset >= 0 ? Math.min(offset,10000) : 0;
  const root = props.getProperty('FILMOTECA_FOLDER');
  if (!root) throw Error('FILM_CARPETA');
  const snapshots = unique_(root,'Estat del registre');
  if (!snapshots) throw Error('FILM_REGISTRE');
  const byId = new Map();
  for(const row of snapshots09_(snapshots.id)){
    if(!byId.has(row.id)||Date.parse(row.updated)>Date.parse(byId.get(row.id).updated))byId.set(row.id,row);
  }
  const ordered = [...byId.values()].sort((a,b)=>Date.parse(b.updated)-Date.parse(a.updated)||a.id.localeCompare(b.id));
  const visible=ordered.filter(r=>!galleryVisibility09_(props,r.id).row);
  const rows = visible.slice(offset,offset+30).map(({id,fields,photos,updated})=>({id,title:fields[0],format:fields[1],photos,updated}));
  return galleryRows09_({rows,next:visible.length>offset+30?offset+30:null},props);
}

function readFilmotecaPhoto(name) { return studioCall_('readFilmotecaPhoto', [name]); }
function readFilmotecaPhoto_(props, name,preview=false) {
  if (typeof name !== 'string'||!/^f[a-f0-9]{24}-[a-zA-Z0-9]{16}\.jpg$/.test(name)) throw Error('Referència de foto no vàlida.');
  const root=props.getProperty('FILMOTECA_FOLDER'),dir=root&&unique_(root,'Fotos');
  const file=dir&&resolve26_(dir.id,name,preview);
  if(!file||file.mimeType!=='image/jpeg')throw Error('La foto no consta a Filmoteca.');
  if(preview && /^https:\/\/[a-z0-9.-]+\.googleusercontent\.com\//i.test(file.thumbnailLink||'')){
    try{
      const url=file.thumbnailLink.replace(/=s[0-9]+$/, '=s480');
      const res=UrlFetchApp.fetch(url,{headers:{Authorization:'Bearer '+driveSession09_()},followRedirects:false,muteHttpExceptions:true});
      if(res.getResponseCode()===200&&res.getBlob().getContentType().startsWith('image/'))return Utilities.base64Encode(res.getContent());
    }catch(_){}
  }
  const response=UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/'+encodeURIComponent(file.id)+'?alt=media',{
    headers:{Authorization:'Bearer '+driveSession09_()},followRedirects:false
  });
  const image=response.getBlob();
  const bytes=image.getBytes();
  if(bytes.length>5250000)throw Error('La foto supera el límit de visualització.');
  return Utilities.base64Encode(bytes);
}


const ADMIN25_='__ADMIN_EMAIL__', STORAGE25_='__STORAGE_EMAIL__';
function studioAccess_(){
  const mail=Session.getActiveUser().getEmail().trim().toLowerCase();
  if(!mail||mail!==Session.getEffectiveUser().getEmail().trim().toLowerCase())throw Error('FILM_IDENTITAT');
  if(mail===ADMIN25_)return false;
  if(mail!==STORAGE25_)throw Error('FILM_IDENTITAT');
  ownerOnly_();
  return true;
}
function runStudio_(p, method, args) {
  switch(method) {
    case 'savePhoto': return savePhoto_(p,...args);
    case 'saveRegister': return saveRegister_(p,...args);
    case 'readFilmEdit09': return readFilmEdit09_(p,...args);
    case 'saveFilmEdit09': return saveRegister_(p,...args);
    case 'listFilmotecaGallery': return listFilmotecaGallery_(p,...args);
    case 'setGalleryVisibility': return setGalleryVisibility09_(p,...args);
    case 'listGalleryRetired': return listGalleryRetired09_(p);
    case 'readFilmotecaPhoto': return readFilmotecaPhoto_(p,...args);
    default: throw Error('Operació desconeguda.');
  }
}
// Les operacions autoritzades utilitzen sempre el mateix compte de dades.
function studioCall_(method,args) {
  const p=PropertiesService.getScriptProperties();
  const owns=studioAccess_();
  if(p.getProperty('FILMOTECA_FOLDER')!=='__FOLDER_ID__')throw Error('Carpeta no reconeguda');
  if(!owns){
    ownerSession09_=CacheService.getScriptCache().get('privateDrive09');
    if(!ownerSession09_)throw Error('FILM_SESSIO · La sessió privada de Drive s’està renovant.');
  }
  try{
    const result=runStudio_(p,method,args);
    if(method==='listFilmotecaGallery')result.profile=owns?'Emmagatzematge':'Administrador';
    return result;
  }finally{ownerSession09_=null}
}
// Activador instal·lat exclusivament pel titular del Drive. No retorna credencials.
function processaFilmoteca(){
  effectiveOwner_();
  if(Session.getEffectiveUser().getEmail().trim().toLowerCase()!==STORAGE25_)throw Error('Compte incorrecte');
  const cache=CacheService.getScriptCache();
  cache.put('privateDrive09',ScriptApp.getOAuthToken(),300);
  try{prepare14_(PropertiesService.getScriptProperties(),cache)}catch(_){console.warn('No s’ha pogut preparar la prestatgeria.')}
}
let ownerSession09_;
function driveSession09_(){
  if(ownerSession09_)return ownerSession09_;
  if(Session.getEffectiveUser().getEmail().trim().toLowerCase()!==STORAGE25_)throw Error('FILM_SESSIO');
  return ScriptApp.getOAuthToken();
}
function driveReq09_(url,method,contentType,payload){
  const options={method:method||'get',headers:{Authorization:'Bearer '+driveSession09_()},followRedirects:false,muteHttpExceptions:true};
  if(payload){options.payload=payload;options.contentType=contentType}
  const result=UrlFetchApp.fetch(url,options);
  if(result.getResponseCode()<200||result.getResponseCode()>=300){
    let reason='';
    try{reason=JSON.parse(result.getContentText()).error.errors[0].reason}catch(_){}
    const kind=['rateLimitExceeded','userRateLimitExceeded','storageQuotaExceeded','dailyLimitExceeded'].includes(reason)?' '+reason:'';
    throw Error('Drive no ha completat la petició ('+result.getResponseCode()+').'+kind);
  }
  return JSON.parse(result.getContentText());
}
const media09_='https://www.googleapis.com/upload/drive/v3/files';
const files09_={
 list(o){return driveReq09_('https://www.googleapis.com/drive/v3/files?'+Object.keys(o).map(k=>k+'='+encodeURIComponent(o[k])).join('&'))},
 create(meta,blob){
   if(!blob){
     if(meta.mimeType!==folderMime26_||!meta.parents?.length)throw Error('Falta la carpeta de Filmoteca.');
     return driveReq09_(api26_+'?fields='+meta26_,'post','application/json; charset=UTF-8',JSON.stringify(meta));
   }
   const sep='film'+Utilities.getUuid();
   const top='--'+sep+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify(meta)+'\r\n--'+sep+'\r\nContent-Type: '+blob.getContentType()+'\r\n\r\n';
   const bytes=Utilities.newBlob(top).getBytes().concat(blob.getBytes(),Utilities.newBlob('\r\n--'+sep+'--\r\n').getBytes());
   return driveReq09_(media09_+'?uploadType=multipart&fields=id,name','post','multipart/related; boundary='+sep,bytes);
 },
 update(meta,id,blob){return driveReq09_(media09_+'/'+encodeURIComponent(id)+'?uploadType=media&fields=id,name','patch',blob.getContentType(),blob.getBytes())}
};
function snapshots09_(folder){
  const files=list_(folder).filter(f=>/^[a-f0-9-]{36}\.json$/.test(f.name));
  // Només es reutilitza una còpia si Drive confirma la mateixa versió.
  const cache=CacheService.getScriptCache(), rows=[];
  for(let i=0;i<files.length;i+=50){
    const batch=files.slice(i,i+50),missing=[],pending={};
    const keys=batch.map(f=>f.version?'reg36:'+f.id+':'+f.version:null);
    let hits={};try{hits=cache.getAll(keys.filter(Boolean))}catch(_){}
    const parts=batch.map((f,j)=>{
      if(keys[j]&&hits[keys[j]])try{return JSON.parse(hits[keys[j]]).map(cleanRow_)}catch(_){}
      missing.push(j);return null;
    });
    if(missing.length){
      const requests=missing.map(j=>({url:'https://www.googleapis.com/drive/v3/files/'+encodeURIComponent(batch[j].id)+'?alt=media',headers:{Authorization:'Bearer '+driveSession09_()},followRedirects:false,muteHttpExceptions:true}));
      UrlFetchApp.fetchAll(requests).forEach((res,n)=>{
        const j=missing[n];
        if(res.getResponseCode()!==200)throw Error('Lectura del registre incompleta ('+res.getResponseCode()+').');
        const body=res.getContentText('UTF-8');
        parts[j]=JSON.parse(body).map(cleanRow_);
        if(keys[j]&&body.length<20000)pending[keys[j]]=body;
      });
      if(Object.keys(pending).length)try{cache.putAll(pending,21600)}catch(_){}
    }
    parts.forEach(group=>group.forEach(r=>rows.push(r)));
  }
  return rows;








}


function setGalleryVisibility(id,photo,hidden,title){return studioCall_('setGalleryVisibility',[id,photo,hidden,title]);}
function listGalleryRetired(){return studioCall_('listGalleryRetired',[]);}
function galleryVisibility09_(p,id){
  const value=p.getProperty('vis09:'+id);
  return value?JSON.parse(value):{row:false,photos:[]};
}
function galleryRows09_(page,p){
  return {...page,rows:page.rows.flatMap(row=>{
    const v=galleryVisibility09_(p,row.id);
    if(v.row)return [];
    const photos=row.photos.filter(name=>!v.photos.includes(name));
    return photos.length?[{...row,photos}]:[];
  })};
}
function gallerySnapshotMap09_(p){
  const root=p.getProperty('FILMOTECA_FOLDER'),dir=root&&unique_(root,'Estat del registre');
  const rows=new Map();if(!dir)return rows;
  for(const row of snapshots09_(dir.id)){
    if(!rows.has(row.id)||Date.parse(row.updated)>Date.parse(rows.get(row.id).updated))rows.set(row.id,row);
  }
  return rows;
}
function visibilityChange09_(v,names,photo,hidden){
  const next={row:v.row,photos:v.photos.slice()};
  if(photo===null){next.row=hidden;return next;}
  if(!names.includes(photo))throw Error('La foto no pertany a aquesta fitxa.');
  const has=next.photos.includes(photo);
  if(hidden&&!has){
    if(names.filter(name=>!next.photos.includes(name)).length<=1)throw Error('És l’última foto: retira la fitxa sencera.');
    next.photos.push(photo);
  }else if(!hidden&&has){next.photos=next.photos.filter(name=>name!==photo);}
  return next;
}
function setGalleryVisibility09_(p,id,photo,hidden,title){
  if(typeof id!=='string'||!(UUID_RE_.test(id)||PHOTO_RE_.test(id))||typeof hidden!=='boolean'||(photo!==null&&(typeof photo!=='string'||!/^f[a-f0-9]{24}-[a-zA-Z0-9]{16}\.jpg$/.test(photo))))throw Error('Selecció no vàlida.');
  return locked_(props=>{
    const row=gallerySnapshotMap09_(props).get(id);if(!row)throw Error('La fitxa no existeix.');
    const v=visibilityChange09_(galleryVisibility09_(props,id),row.photos,photo,hidden);
    if(photo!==null){
      const dir=unique_(root_(props),'Fotos').id,siblings=list_(dir);
      if(siblings.some(f=>f.appProperties?.filmItem===id))apply26_(plan26_(dir,row,v.photos,siblings,null));
    }
    if(v.row||v.photos.length)props.setProperty('vis09:'+id,JSON.stringify({...v,title:String(row.title||row.fields?.[0]||galleryVisibility09_(props,id).title||(typeof title==='string'?title:'')).trim().slice(0,2000),originalPhotos:row.photos}));else props.deleteProperty('vis09:'+id);
    return true;
  },p);
}
function galleryCachedRow09_(id){
  if(typeof id!=='string')return null;
  try{const page=JSON.parse(CacheService.getScriptCache().get('shelf09')||'null');return page?.rows?.find(row=>row.id===id)||null}catch{return null;}
}
function listGalleryRetired09_(p){
  const out=[];
  for(const key of p.getKeys()){
    if(!key.startsWith('vis09:'))continue;
    const id=key.slice(6);if(!(UUID_RE_.test(id)||PHOTO_RE_.test(id)))continue;
    const v=galleryVisibility09_(p,id);if(!v.row&&!v.photos.length)continue;
    const originalPhotos=Array.isArray(v.originalPhotos)?v.originalPhotos:[];
    out.push({id,title:v.title||galleryCachedRow09_(id)?.title||'',hiddenRow:v.row,photos:v.photos.map(name=>({name,ordinal:originalPhotos.indexOf(name)+1})).filter(x=>x.ordinal>0)});
  }
  return out;
}

function readFilmEdit09_(p,id){
  if(typeof id!=='string'||!(UUID_RE_.test(id)||PHOTO_RE_.test(id)))throw Error('Fitxa no vàlida.');
  const row=gallerySnapshotMap09_(p).get(id), v=galleryVisibility09_(p,id);
  if(!row||v.row)throw Error('Aquesta fitxa no està disponible.');
  const photos=row.photos.filter(n=>!v.photos.includes(n));
  return {...row,photos,roles:photos.map((k,i)=>role26_(photos.length,i,row.roles?.[row.photos.indexOf(k)]))};
}

function readFilmEdit09(id){return studioCall_('readFilmEdit09',[id]);}
function saveFilmEdit09(device,row,edit){if(!edit)throw Error('Falten dades de l’edició.');return studioCall_('saveFilmEdit09',[device,[row],edit]);}
// 0.9.3 · El nom intern històric es manté com a clau independent del nom visible.
const folderMime26_='application/vnd.google-apps.folder';
const meta26_='id,name,mimeType,parents,appProperties,trashed';
const api26_='https://www.googleapis.com/drive/v3/files';
function role26_(n,i,hint){
  if(!i)return 'Portada';
  if(n===2&&hint==='Llom')return 'Llom';
  return i===n-1?'Contraportada':i===1?'Llom':'Extra';
}
function names26_(row,hidden){
  const active=row.photos.filter(k=>!hidden.includes(k));
  return row.photos.map((key,i)=>{
    const j=active.indexOf(key);
    if(j<0)return 'Retirada_'+key;
    const label=role26_(active.length,j,row.roles?.[i]);
    const main={Portada:'01_Portada.jpg',Llom:'02_Llom.jpg',Contraportada:'03_Contraportada.jpg'};
    return main[label]||String(j+2).padStart(2,'0')+'_Extra.jpg';
  });
}
function base26_(r){
 const safe=v=>String(v||'').normalize('NFC').replace(/[\\/:*?"<>|\u0000-\u001f]/g,' ').replace(/\s+/g,' ').trim().replace(/[. ]+$/,'').toUpperCase();
 return Array.from(safe(r.fields[0])||'SENSE TÍTOL').slice(0,145).join('')+' ['+(safe(r.fields[1]).slice(0,32)||'SENSE FORMAT')+']';
}
function resolve26_(dir,key,preview=false){
 if(!/^f[a-f0-9]{24}-[a-zA-Z0-9]{16}\.jpg$/.test(key))throw Error('Referència incorrecta.');
 const q="trashed = false and (('"+dir+"' in parents and name = '"+key+"') or (appProperties has { key='filmKey' and value='"+key+"' } and appProperties has { key='filmRoot' and value='"+dir+"' }))";
 const res=files09_.list({q,fields:'nextPageToken,incompleteSearch,files('+meta26_+(preview?',thumbnailLink':'')+')',spaces:'drive',pageSize:3});
 if(res.incompleteSearch||res.nextPageToken||res.files.length>1)throw Error('Referència ambigua o cerca incompleta.');
 const f=res.files[0];
 if(f&&f.mimeType!=='image/jpeg')throw Error('El fitxer no és una foto.');
 return f;
}
function patch26_(f,body,from,to){
 const move=from&&to&&from!==to?'&removeParents='+encodeURIComponent(from)+'&addParents='+encodeURIComponent(to):'';
 return driveReq09_(api26_+'/'+encodeURIComponent(f.id)+'?fields='+meta26_+move,'patch','application/json; charset=UTF-8',JSON.stringify(body));
}
function plan26_(dir,row,hidden,siblings,used){
 const matches=siblings.filter(f=>f.mimeType===folderMime26_&&f.appProperties?.filmItem===row.id);
 if(matches.length>1)throw Error('Hi ha dues carpetes del mateix exemplar.');
 const folder=matches[0],base=base26_(row);
 const taken=new Set(siblings.filter(f=>f!==folder).map(f=>f.name.toUpperCase()));
 let title=base;
 if(folder&&folder.name.startsWith(base)&&/^(?: \(\d+\))?$/.test(folder.name.slice(base.length))&&!taken.has(folder.name.toUpperCase()))title=folder.name;
 else for(let n=2;taken.has(title.toUpperCase());n++)title=base+' ('+n+')';
 const labels=names26_(row,hidden);
 if(new Set(row.photos).size!==row.photos.length)throw Error('Foto repetida a la fitxa.');
 const entries=row.photos.map((key,i)=>{
   if(used?.has(key))throw Error('Foto compartida entre exemplars.');
   const f=resolve26_(dir,key);
   if(!f)throw Error('Alguna foto encara no consta al Drive.');
   if((f.appProperties?.filmItem&&f.appProperties.filmItem!==row.id)||!f.parents?.some(id=>id===dir||id===folder?.id))throw Error('La foto pertany a un altre exemplar o és fora de Fotos.');
   return {f,key,name:labels[i]};
 });
 if(folder){
   const ids=new Set(entries.map(e=>e.f.id));
   if(list_(folder.id).some(f=>!ids.has(f.id)&&labels.includes(f.name)))throw Error('Destinació ocupada. Revisa la carpeta.');
 }
 return {dir,row,folder,title,entries};
}
function apply26_(plan){
 const {dir,row,title,entries}=plan;
 let dest=plan.folder;
 const metadata={name:title,appProperties:{filmItem:row.id}};
 if(!dest)dest=files09_.create({...metadata,mimeType:folderMime26_,parents:[dir]});
 else if(dest.name!==title)dest=patch26_(dest,metadata);
 for(const {f,key,name} of entries){
   if(f.name===name&&f.parents.includes(dest.id)&&f.appProperties?.filmKey===key)continue;
   const moved=patch26_(f,{name,appProperties:{filmKey:key,filmRoot:dir,filmItem:row.id}},f.parents[0],dest.id);
   if(moved.id!==f.id||moved.name!==name||!moved.parents?.includes(dest.id)||moved.appProperties?.filmKey!==key)throw Error('Drive no ha confirmat l’organització de la foto.');
 }
 return dest;
}
function shared26_(rows){
 const seen=new Set(),dupes=new Set();
 for(const row of rows)for(const k of row.photos){if(seen.has(k))dupes.add(k);seen.add(k)}
 return dupes;
}
// Funcions privades de l'editor. No són invocables amb google.script.run.
function revisaCarpetes_(){return legacy26_(false)}
function organitzaCarpetes_(){return legacy26_(true)}
function legacy26_(write){
 const p=ownerOnly_();
 if(!studioAccess_())throw Error('Compte incorrecte');
 return locked_(props=>{
   const root=props.getProperty('FILMOTECA_FOLDER'),dir=unique_(root,'Fotos')?.id;
   if(!dir||!unique_(root,'Estat del registre'))throw Error('Falten les carpetes del registre.');
   const rows=[...gallerySnapshotMap09_(props).values()],shared=shared26_(rows);
   const siblings=list_(dir),start=Date.now();
   const cursor=write?'organitza26':'revisa26';
   const last=props.getProperty(cursor);
   rows.sort((a,b)=>a.id.localeCompare(b.id));
   let previous=last||'';
   let done=0,skipped=0,more=false;
   for(const r of rows){
     if(last&&r.id.localeCompare(last)<=0)continue;
     if(Date.now()-start>45000||(write&&done>=5)){more=true;break}
     previous=r.id;
     try{
       if(!r.fields[0].trim()||!r.fields[1].trim()||(!r.roles&&![2,3].includes(r.photos.length)))throw Error('Revisa el títol, el format o els rols.');
       const plan=plan26_(dir,r,galleryVisibility09_(props,r.id).photos,siblings,shared);
       if(plan.folder?.name===plan.title&&plan.entries.every(e=>e.f.parents.includes(plan.folder.id)&&e.f.name===e.name))continue;
       console.log((write?'Organitza ':'Proposta ')+plan.title+' · '+plan.entries.map(e=>e.name).join(', '));
       const target=write?apply26_(plan):{name:plan.title,mimeType:folderMime26_,appProperties:{filmItem:r.id}};
       if(plan.folder)siblings.splice(siblings.indexOf(plan.folder),1);
       siblings.push(target);done++;
     }catch(e){skipped++;console.log('Revisió manual · '+base26_(r)+' · '+e.message)}
   }
   if(more)props.setProperty(cursor,previous);else props.deleteProperty(cursor);
   console.log(JSON.stringify({done,skipped,more}));return {done,skipped,more};
 },p);
}


function publicRead_(q){
  const json=x=>ContentService.createTextOutput(JSON.stringify(x)).setMimeType(ContentService.MimeType.JSON);
  try{
    const p=PropertiesService.getScriptProperties(), cache=CacheService.getScriptCache();
    if(p.getProperty('FILMOTECA_FOLDER')!=='__FOLDER_ID__')throw Error();
    ownerSession09_=cache.get('privateDrive09');
    if(!ownerSession09_)throw Error();
    const photo=q.view==='photo';
    const picture=name=>{
      if(q.size!=='480')return json({jpeg:readFilmotecaPhoto_(p,name)});
      const k='thumb12:'+name,hit=cache.get(k);
      if(hit)return json({jpeg:hit});
      const jpeg=readFilmotecaPhoto_(p,name,true);
      if(jpeg.length<95000)try{cache.put(k,jpeg,1800)}catch(_){}
      return json({jpeg});
    };
    if(q.view==='covers')return json(covers14_(cache,p.getProperties(),q));
    if(!photo&&q.view!=='catalog')return json({error:'invalid'});
    if(!photo&&q.refresh!=='1'){
      try{
        const ready=ready13_(cache,p.getProperties(),q);
        if(ready)return json(ready);
      }catch(_){}
    }
    const key='view1:'+q.id;
    if(photo&&(!UUID_RE_.test(q.id)&&!PHOTO_RE_.test(q.id)||!/^\d{1,3}$/.test(q.n)))return json({error:'invalid'});
    if(photo){
      const hit=JSON.parse(cache.get('photoIndex14')||'{}')[key];
      if(hit){
        const row=JSON.parse(hit),v=galleryVisibility09_(p,q.id),name=row.photos[Number(q.n)];
        if(!name||v.row||v.photos.includes(name))return json({error:'hidden'});
        return picture(name);
      }
    }
    const out=[],index={},settings=photo?null:p.getProperties();
    for(const r of gallerySnapshotMap09_(p).values()){
      if(photo&&r.id!==q.id)continue;
      const v=photo?galleryVisibility09_(p,r.id):JSON.parse(settings['vis09:'+r.id]||'{"row":false,"photos":[]}'),photos=r.photos.filter(n=>!v.photos.includes(n));
      if(v.row||!photos.length||!r.fields[0].trim())continue;
      if(photo){const name=photos[Number(q.n)];return name?picture(name):json({error:'missing'})}
      index['view1:'+r.id]=JSON.stringify({photos});
      const spine=Array.isArray(r.roles)&&r.roles.length===r.photos.length?r.roles.indexOf('Llom'):r.photos.length===3?1:-1;
      out.push({id:r.id,title:r.fields[0],format:r.fields[1],actors:r.fields[2],spineIndex:photos.indexOf(r.photos[spine]),updated:r.updated,total:photos.length});
    }
    if(!photo&&out.length)try{cache.put('photoIndex14',JSON.stringify(index),180)}catch(_){}
    if(!photo&&q.refresh==='1'){
      try{
        const ready=ready13_(cache,settings,{spines:'1'});
        if(ready&&ready.packs&&JSON.stringify(ready.rows)===JSON.stringify(out))return json(ready);
      }catch(_){}
      if(!cache.get('refresh14'))cache.put('refresh14',String(Date.now()),1800);
    }
    return photo?json({error:'missing'}):json({rows:out});
  }catch(e){return json({error:'unavailable'})}finally{ownerSession09_=null}
}

// Catàleg i lloms preparats pel compte de dades. El fitxer auxiliar no es comparteix.
function fingerprint13_(text){
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,text,Utilities.Charset.UTF_8));
}
function visibility13_(settings){
  const keys=Object.keys(settings).filter(k=>k.startsWith('vis09:')).sort();
  return fingerprint13_(JSON.stringify(keys.map(k=>[k,settings[k]])));
}
function store13_(cache,key,body,pack=false){
  const step=pack?90000:20000;
  const chunks={};
  for(let i=0;i<body.length;i+=step)chunks[(pack?'pack:':'')+key+':'+i]=body.slice(i,i+step);
  try{cache.putAll(chunks,pack?240:21600)}catch(_){}
}
function read13_(cache,meta){
  const keys=[];
  const pack=typeof meta.count==='number';
  for(let i=0;i<meta.length;i+=pack?90000:20000)keys.push((pack?'pack:':'')+meta.rev+':'+i);
  try{
    const hits=cache.getAll(keys);
    if(keys.length&&keys.every(k=>hits[k]))return JSON.parse(keys.map(k=>hits[k]).join(''));
  }catch(_){}
  const text=readText_(meta.file);
  if(fingerprint13_(text)!==meta.rev)throw Error('Índex pendent de renovar.');
  store13_(cache,meta.rev,text,pack);
  return JSON.parse(text);
}
function ready13_(cache,settings,q){
  const meta=JSON.parse(settings.shelf13||'null');
  if(!meta||meta.visibility!==visibility13_(settings)||cache.get('refresh14'))return null;
  const manifest=JSON.parse(settings.covers14||'null');
  const use=manifest?.rev===meta.rev&&['done','idle'].includes(settings.state14);
  const rev=use?fingerprint13_(meta.rev+settings.covers14):meta.rev;
  if(q.spines==='1'&&q.rev===rev)return {same:true};
  const book=read13_(cache,meta);
  try{cache.put('photoIndex14',JSON.stringify(book.index),180)}catch(_){}
  if(q.spines!=='1')return {rows:book.rows};
  const packs=use?groups14_(book).map((ids,i)=>({ids,version:manifest.parts[i]?.rev})):undefined;
  return {rows:book.rows,spines:book.spines,rev,packs};
}
function build13_(p,settings,previous){
  const rows=[],index={},spines={},missing=[];
  for(const r of gallerySnapshotMap09_(p).values()){
    const v=JSON.parse(settings['vis09:'+r.id]||'{"row":false,"photos":[]}');
    const photos=r.photos.filter(n=>!v.photos.includes(n));
    if(v.row||!photos.length||!r.fields[0].trim())continue;
    const i=Array.isArray(r.roles)&&r.roles.length===r.photos.length?r.roles.indexOf('Llom'):r.photos.length===3?1:-1;
    const spineIndex=photos.indexOf(r.photos[i]),key='view1:'+r.id;
    rows.push({id:r.id,title:r.fields[0],format:r.fields[1],actors:r.fields[2],spineIndex,updated:r.updated,total:photos.length});
    index[key]=JSON.stringify({photos});
    if(spineIndex<=0)continue;
    const name=photos[spineIndex],prior=previous&&previous.index[key];
    if(prior&&previous.spines[r.id]&&JSON.parse(prior).photos[spineIndex]===name)spines[r.id]=previous.spines[r.id];
    else missing.push([r.id,name]);
  }
  return {rows,index,spines,missing};
}
function previews13_(root,book){
  const queue=book.missing.splice(0,24),jobs=[],ids=[];
  const dir=unique_(root,'Fotos');
  if(!dir)throw Error('Falten les fotos.');
  for(const [id,name] of queue){
    try{
      const file=resolve26_(dir.id,name,true);
      if(!/^https:\/\/[a-z0-9.-]+\.googleusercontent\.com\//i.test(file?.thumbnailLink||''))continue;
      jobs.push({url:file.thumbnailLink.replace(/=s[0-9]+$/,'=s480'),headers:{Authorization:'Bearer '+driveSession09_()},followRedirects:false,muteHttpExceptions:true});
      ids.push(id);
    }catch(_){}
  }
  if(jobs.length)UrlFetchApp.fetchAll(jobs).forEach((res,i)=>{
    if(res.getResponseCode()!==200||!res.getBlob().getContentType().startsWith('image/'))return;
    const jpeg=Utilities.base64Encode(res.getContent());
    if(jpeg.length&&jpeg.length<64000)book.spines[ids[i]]=jpeg;
  });
  for(const pair of queue)if(!book.spines[pair[0]])book.missing.push(pair);
}
function warm13_(p,cache){
  const settings=p.getProperties(),root=settings.FILMOTECA_FOLDER;
  const meta=JSON.parse(settings.shelf13||'null'),now=Date.now();
  const visibility=visibility13_(settings);
  const dir=unique_(root,'Estat del registre');
  if(!dir)return;
  const files=list_(dir.id).filter(f=>/^[a-f0-9-]{36}\.json$/.test(f.name));
  if(!files.length||files.some(f=>!f.version))return;
  const source=fingerprint13_(JSON.stringify(files.map(f=>[f.id,f.version]).sort())+visibility);
  const unchanged=meta&&meta.source===source;
  if(unchanged&&(!meta.pending||meta.retry>now)&&now-meta.saved<5*3600000){
    p.setProperty('shelf13',JSON.stringify({...meta,checked:now}));
    return;
  }
  let previous=null;
  if(meta)try{previous=read13_(cache,meta)}catch(_){}
  const book=unchanged&&previous?previous:build13_(p,settings,previous);
  const before=book.missing.length;
  if(before)previews13_(root,book);
  if(visibility!==visibility13_(p.getProperties()))return;
  const text=JSON.stringify(book),rev=fingerprint13_(text);
  let file=meta?.file;
  if(!previous||rev!==meta.rev){
    if(file&&!previous){
      const info=driveReq09_(api26_+'/'+encodeURIComponent(file)+'?fields=parents,trashed,mimeType');
      if(info.trashed||!info.parents?.includes(root)||info.mimeType!=='application/json')file=null;
    }
    const name='Filmoteca - Catàleg i lloms (cau).json';
    const blob=Utilities.newBlob(text,'application/json',name);
    if(file)files09_.update({},file,blob);
    else file=files09_.create({name,parents:[root],mimeType:'application/json'},blob).id;
  }
  store13_(cache,rev,text);
  const pending=book.missing.length;
  p.setProperty('shelf13',JSON.stringify({file,source,visibility,rev,length:text.length,pending,
    retry:pending&&before===pending&&pending<=24?now+1800000:0,checked:now,saved:now}));
}

// Les portades es preparen una sola vegada i quan es demanen novetats.
function groups14_(book){
  const order=new Intl.Collator('ca',{numeric:true,sensitivity:'base'});
  const rows=book.rows.slice().sort((a,b)=>order.compare(a.title.trim(),b.title.trim()));
  const groups=[];
  for(let i=0;i<rows.length;i+=12)groups.push(rows.slice(i,i+12).map(r=>r.id));
  return groups;
}
function sources14_(root){
  const dir=unique_(root,'Fotos').id;
  const links=new Map();
  let pageToken;
  do{
    const opts={q:"trashed = false and mimeType = 'image/jpeg' and ('"+dir+"' in parents or appProperties has { key='filmRoot' and value='"+dir+"' })",
      spaces:'drive',pageSize:500,fields:'nextPageToken,incompleteSearch,files(name,parents,appProperties,thumbnailLink)'};
    if(pageToken)opts.pageToken=pageToken;
    const page=files09_.list(opts);
    if(page.incompleteSearch)throw Error('Lectura incompleta.');
    for(const f of page.files||[]){
      const names=new Set();
      if(f.parents?.includes(dir))names.add(f.name);
      if(f.appProperties?.filmRoot===dir)names.add(f.appProperties.filmKey);
      for(const name of names)links.set(name,links.has(name)?null:f.thumbnailLink);
    }
    pageToken=page.nextPageToken;
  }while(pageToken);
  return links;
}
function pack14_(ids,book,links){
  const jobs=[],keys=[],out={};
  for(const id of ids){
    const name=JSON.parse(book.index['view1:'+id]).photos[0],url=links.get(name);
    if(!/^https:\/\/[a-z0-9.-]+\.googleusercontent\.com\//i.test(url||''))continue;
    keys.push(id);
    jobs.push({url:url.replace(/=s[0-9]+$/,'=s360'),headers:{Authorization:'Bearer '+driveSession09_()},followRedirects:false,muteHttpExceptions:true});
  }
  if(jobs.length)UrlFetchApp.fetchAll(jobs).forEach((res,i)=>{
    if(res.getResponseCode()!==200||!res.getBlob().getContentType().startsWith('image/'))return;
    const jpeg=Utilities.base64Encode(res.getContent());
    if(jpeg.length&&jpeg.length<200000)out[keys[i]]=jpeg;
  });
  return out;
}
function prepare14_(p,cache){
  const signal=cache.get('refresh14');
  const state=p.getProperty('state14');
  if(state==='done'){
    const manifest=JSON.parse(p.getProperty('covers14')||'{"parts":[]}');
    for(const part of manifest.parts){
      const keys=[];
      for(let i=0;i<part.length;i+=20000)keys.push(part.rev+':'+i);
      if(keys.length)cache.removeAll(keys);
    }
    p.setProperty('state14','idle');
    cache.put('privateDrive09',ScriptApp.getOAuthToken(),300);
  }
  if((state==='idle'||state==='done'||state==='failed')&&!signal)return;
  const started=Date.now();
  if(state&&Number(state)>started)return;
  p.setProperty('state14',String(started+180000));
  try{
    if(signal||!state||state==='spines')warm13_(p,cache);
    const settings=p.getProperties(),meta=JSON.parse(settings.shelf13||'null');
    if(!meta||meta.visibility!==visibility13_(settings))throw Error('Canvis pendents.');
    const book=read13_(cache,meta);
    const groups=groups14_(book);
    const manifest=JSON.parse(settings.covers14||'{"parts":[]}');
    manifest.rev=meta.rev;
    const root=settings.FILMOTECA_FOLDER;
    let links,dir;
    for(let i=0;i<groups.length;i++){
      const ids=groups[i],old=manifest.parts[i];
      const key=fingerprint13_(JSON.stringify(ids.map(id=>[id,JSON.parse(book.index['view1:'+id]).photos[0]])));
      if(old?.key===key&&old.count===ids.length)continue;
      if(Date.now()-started>42000){
        p.setProperty('state14','more');
        return;
      }
      if(!links){
        links=sources14_(root);
        if(!links.size)throw Error('No hi ha miniatures.');
        dir=folder_(root,'Filmoteca - Portades (cau)');
      }
      const images=pack14_(ids,book,links);
      if(!Object.keys(images).length)throw Error('Falten les portades del lot.');
      const text=JSON.stringify(images),rev=fingerprint13_(text);
      const name='Portades-'+String(i+1).padStart(3,'0')+'.json';
      const blob=Utilities.newBlob(text,'application/json',name);
      let file=old?.file;
      if(file)files09_.update({},file,blob);
      else file=files09_.create({name,parents:[dir],mimeType:'application/json'},blob).id;
      manifest.parts[i]={file,key,rev,length:text.length,count:Object.keys(images).length};
      p.setProperty('covers14',JSON.stringify(manifest));
      store13_(cache,rev,text,true);
    }
    manifest.parts.length=groups.length;
    p.setProperty('covers14',JSON.stringify(manifest));
    if(signal&&cache.get('refresh14')===signal)cache.remove('refresh14');
    p.setProperty('state14',meta.pending&&meta.retry<=Date.now()?'spines':'idle');
  }catch(e){
    p.setProperty('state14','failed');
    if(signal&&cache.get('refresh14')===signal)cache.remove('refresh14');
    throw e;
  }
}
function covers14_(cache,settings,q){
  const meta=JSON.parse(settings.shelf13||'null'),manifest=JSON.parse(settings.covers14||'null');
  if(!['done','idle'].includes(settings.state14)||!meta||!manifest||manifest.rev!==meta.rev||meta.visibility!==visibility13_(settings)||!/^\d{1,4}$/.test(q.part))return {error:'missing'};
  const item=manifest.parts[Number(q.part)];
  if(!item||item.rev!==q.version)return {error:'missing'};
  return {images:read13_(cache,item)};
}
