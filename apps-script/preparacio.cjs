const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const id='f'+'0'.repeat(24),photo='llom',data={FILMOTECA_FOLDER:'__FOLDER_ID__'}
const props={getProperty:k=>data[k],setProperty:(k,v)=>data[k]=v,getProperties:()=>({...data})}
const map=new Map([['privateDrive09','test']])
const cache={get:k=>map.get(k),getAll:keys=>Object.fromEntries(keys.map(k=>[k,map.get(k)])),putAll:obj=>Object.entries(obj).forEach(([k,v])=>map.set(k,v))}
const ctx={PropertiesService:{getScriptProperties:()=>props},CacheService:{getScriptCache:()=>cache},
 ContentService:{MimeType:{JSON:'json'},createTextOutput:t=>({setMimeType:()=>JSON.parse(t)})},
 Utilities:{newBlob:t=>t,base64Encode:()=> 'anBlZw=='},
 UrlFetchApp:{fetchAll:a=>a.map(()=>({getResponseCode:()=>200,getBlob:()=>({getContentType:()=>'image/jpeg'}),getContent:()=>[]}))}}
vm.createContext(ctx)
vm.runInContext(fs.readFileSync(__dirname+'/Code.gs','utf8'),ctx)
let body,reads=0,writes=0,version=1
const row={id,fields:['Film','VHS','Cast','PRIVATE'],photos:['cover',photo,'back'],updated:'1'}
Object.assign(ctx,{
 fingerprint13_:s=>require('node:crypto').createHash('sha256').update(s).digest('hex'),
 gallerySnapshotMap09_:()=>{reads++;return new Map([[id,row]])},driveSession09_:()=>'',unique_:()=>({id:'dir'}),
 list_:()=>[{id:'test',version,name:'0'.repeat(36)+'.json'}],resolve26_:()=>({thumbnailLink:'https://test.googleusercontent.com/preview=s220'}),
 readText_:()=>body,write:b=>{writes++;body=b;return {id:'book'}}
})
vm.runInContext('files09_.create=(_,b)=>write(b);files09_.update=(_,id,b)=>write(b)',ctx)
const warm=()=>ctx.warm13_(props,cache)
const load=(args={})=>ctx.publicRead_({view:'catalog',spines:'1',...args})
warm();warm()
const first=load()
assert.equal(first.rows.length,1)
assert.equal(first.spines[id],'anBlZw==')
assert.equal(first.rows[0].spineIndex,1)
assert.equal(JSON.stringify(first).includes('PRIVATE'),false)
assert.equal(first.index,undefined)
assert.equal(load({rev:first.rev}).same,true)
assert.equal(writes,1)
map.clear();map.set('privateDrive09','test')
assert.deepEqual(load(),first)
assert.equal(reads,1)
data['vis09:'+id]=JSON.stringify({photos:[photo]})
assert.equal(load({rev:first.rev}).rows[0].spineIndex,-1)
warm()
assert.deepEqual(load().spines,{})
version++;row.fields[0]='Nou';warm()
assert.equal(load().rows[0].title,'Nou')
data['vis09:'+id]=JSON.stringify({row:true,photos:[]})
assert.deepEqual(load().rows,[])
warm()
assert.deepEqual(load().rows,[])
console.log('Índex privat, lloms, recuperació des de Drive, canvis i retirades verificats.')

// El rellotge renova la sessió, però no escaneja el registre sense una petició.
delete data['vis09:'+id]
cache.put=(k,v)=>map.set(k,v)
cache.remove=k=>map.delete(k)
let scans=0
ctx.list_=()=>{scans++;return [{id:'test',version,name:'0'.repeat(36)+'.json'}]}
ctx.sources14_=()=>new Map([['cover','https://test.googleusercontent.com/preview=s220']])
ctx.folder_=()=>'thumbs'
const volumes=new Map()
ctx.writePart=b=>{volumes.set('part',b);return {id:'part'}}
ctx.readText_=key=>key==='part'?volumes.get(key):body
vm.runInContext("files09_.create=(_,b)=>writePart(b);files09_.update=(_,id,b)=>id==='part'?writePart(b):write(b)",ctx)
const trigger=()=>ctx.prepare14_(props,cache)
trigger()
const packs=load().packs
assert.equal(packs.length,1)
assert.equal(packs[0].ids[0],id)
const start=scans
trigger();trigger()
assert.equal(scans,start)
const covers=()=>ctx.publicRead_({view:'covers',part:'0',version:packs[0].version})
assert.equal(covers().images[id],'anBlZw==')
assert.equal(ctx.publicRead_({view:'covers',part:'0',version:'old'}).error,'missing')
map.clear();map.set('privateDrive09','test')
assert.equal(covers().images[id],'anBlZw==')
data['vis09:'+id]=JSON.stringify({row:true,photos:[]})
assert.equal(covers().error,'missing')
assert.deepEqual(load({refresh:'1'}).rows,[])
assert.ok(map.has('refresh14'))
trigger()
assert.equal(map.has('refresh14'),false)
assert.deepEqual(load().rows,[])
console.log('Portades preparades, càrrega manual i activador en repòs verificats.')
