const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const cache=new Map(),files=new Map(),photo='f'+'0'.repeat(24)+'-abcdefghijklmnop.jpg'
let reads=0,broken=true
const ctx={CacheService:{getScriptCache:()=>({getAll:keys=>Object.fromEntries(keys.map(k=>[k,cache.get(k)])),put:(k,v)=>cache.set(k,v),putAll:o=>Object.entries(o).forEach(([k,v])=>cache.set(k,v)),remove:k=>cache.delete(k)})},UrlFetchApp:{fetchAll:batch=>batch.map(req=>{
 const id=decodeURIComponent(req.url.split('/').pop().split('?')[0])
 reads++
 return {getResponseCode:()=>200,getContentText:()=>files.get(id).body}
})}}
vm.createContext(ctx)
vm.runInContext(fs.readFileSync(__dirname+'/Code.gs','utf8'),ctx)
Object.assign(ctx,{driveSession09_:()=>'',locked_:(fn,p)=>fn(p),root_:()=>1,folder_:(r,n)=>n,
 list_:folder=>folder==='Fotos'?[{name:photo}]:[...files.values()],unique_:(f,n)=>files.get(n),readText_:id=>files.get(id).body,
 putText_:(folder,name,body)=>{
  if(name==='Filmoteca.csv'&&broken){broken=false;throw Error('503')}
  const f={id:name,name,body,version:String(1+Number(files.get(name)?.version||0))}
  files.set(name,f);return f
 }})
ctx.plan26_=(dir,row)=>{if(row.photos[0]!==photo)throw Error('Alguna foto encara no consta al Drive.');return {entries:[]}}
ctx.apply26_=()=>{}
const props={getProperty:()=>null}
const item={id:crypto.randomUUID(),photos:[photo],fields:['TEST','DVD','','','','',''],updated:new Date().toISOString()}
const save=r=>ctx.saveRegister_(props,r.id,[r])
assert.throws(()=>save(item),/503/)
assert.equal(save(item).recordId,item.id)
assert.equal(reads,1)
assert.throws(()=>save({...item,fields:['OTHER',...item.fields.slice(1)]}),/versió/)
for(let i=1;i<30;i++)assert.equal(save({...item,id:crypto.randomUUID()}).count,i+1)
assert.equal(reads,30)
assert.equal(files.size,31)
assert.equal(files.get('Filmoteca.csv').body.split('\r\n').length,31)
cache.clear()
assert.equal(save(item).count,30)
assert.equal(reads,60)
assert.throws(()=>save({...item,id:crypto.randomUUID(),photos:[photo.replace('0','1')]}),/encara no consta/)
console.log('Registre correcte: 30 fitxes, error de CSV recuperat, memòria cau i conflictes comprovats.')
