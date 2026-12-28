const vm=require('node:vm'),assert=require('node:assert/strict')
const id='f'+'0'.repeat(24),cache=new Map([['privateDrive09','test']])
const props={FILMOTECA_FOLDER:'__FOLDER_ID__'}
const ctx={
 PropertiesService:{getScriptProperties:()=>({getProperty:k=>props[k],getProperties:()=>({...props})})},
 CacheService:{getScriptCache:()=>({get:k=>cache.get(k),put:(k,v)=>cache.set(k,v),putAll:o=>Object.entries(o).forEach(([k,v])=>cache.set(k,v))})},
 ContentService:{MimeType:{JSON:'json'},createTextOutput:t=>({setMimeType:()=>JSON.parse(t)})},
 Session:{getActiveUser:()=>({getEmail:()=>''}),getEffectiveUser:()=>({getEmail:()=>'admin@example.org'})}
}
vm.createContext(ctx)
vm.runInContext(require('node:fs').readFileSync(__dirname+'/Code.gs','utf8'),ctx)
ctx.gallerySnapshotMap09_=()=>new Map([[id,{id,fields:['Film','DVD','Cast','ean','isbn','ref','notes'],photos:['visible','retired'],updated:'date'}]])
ctx.readFilmotecaPhoto_=(_,n,preview)=>preview?'small:'+n:n
const get=(view,fields={})=>ctx.doGet({parameter:{view,...fields}})
props['vis09:'+id]=JSON.stringify({photos:['retired']})
assert.deepEqual(get('catalog').rows,[{id,title:'Film',format:'DVD',actors:'Cast',spineIndex:-1,updated:'date',total:1}])
assert.ok(JSON.parse(cache.get('photoIndex14'))['view1:'+id])
assert.equal(get('photo',{id,n:'0',size:'480'}).jpeg,'small:visible')
assert.equal(get('photo',{id,n:'0'}).jpeg,'visible')
assert.ok(get('photo',{id,n:'1'}).error)
assert.ok(get('photo',{id:'other',n:'0'}).error)
assert.ok(get('savePhoto').error)
props['vis09:'+id]=JSON.stringify({row:true,photos:[]})
assert.ok(get('photo',{id,n:'0'}).error)
assert.ok(get('photo',{id,n:'0',size:'480'}).error)
assert.deepEqual(get('catalog').rows,[])
for(const f of ['savePhoto','saveRegister','setGalleryVisibility','listGalleryRetired','readFilmEdit09','saveFilmEdit09'])assert.throws(()=>ctx[f]('id',{},{}),/FILM_IDENTITAT/)
console.log('Consulta pública, retirades, camps privats i escriptures anònimes verificats.')
