const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const ctx={console}
vm.createContext(ctx)
vm.runInContext(fs.readFileSync(__dirname+'/Code.gs','utf8'),ctx)
const files=new Map(),dir='FOTOS',folders=()=>[...files.values()].filter(f=>f.parents.includes(dir))
let counter=0,failAt=2,patches=0
function add(f){const id='file'+ ++counter;files.set(id,{...f,id});return files.get(id)}
function photo(){
 const key='f'+String(counter).padStart(24,'0')+'-abcdefghijklmnop.jpg'
 add({name:key,mimeType:'image/jpeg',parents:[dir]});return key
}
ctx.list_=id=>[...files.values()].filter(f=>f.parents.includes(id))
ctx.driveReq09_=(url,method,type,payload)=>{
 if(method==='post')return add(JSON.parse(payload))
 if(method==='patch'){
   if(++patches===failAt)throw Error('503')
   const u=new URL(url),id=u.pathname.split('/').pop(),file=files.get(id)
   if(u.searchParams.has('addParents')){
     assert.equal(file.parents[0],u.searchParams.get('removeParents'))
     file.parents=[u.searchParams.get('addParents')]
   }
   Object.assign(file,JSON.parse(payload));return file
 }
 const q=new URL(url).searchParams.get('q')
 const key=q.match(/name = '([^']+)'/)[1]
 return {files:[...files.values()].filter(f=>f.name===key||f.appProperties?.filmKey===key)}
}
const make=n=>({id:crypto.randomUUID(),fields:['Matrix','DVD','','','','',''],photos:Array.from({length:n},photo)})
const go=(row,hidden=[])=>ctx.apply26_(ctx.plan26_(dir,row,hidden,folders(),null))
const names=folder=>ctx.list_(folder.id).map(f=>f.name)
const a=make(3),b=make(2)
const ids=a.photos.map(k=>ctx.resolve26_(dir,k).id)
assert.throws(()=>go(a),/503/)
const first=go(a),second=go(b)
assert.equal(first.name,'MATRIX [DVD]')
assert.equal(second.name,'MATRIX [DVD] (2)')
assert.deepEqual(names(first),['01_Portada.jpg','02_Llom.jpg','03_Contraportada.jpg'])
assert.deepEqual(names(second),['01_Portada.jpg','03_Contraportada.jpg'])
assert.equal(go(a).id,first.id)
assert.equal(go(b).id,second.id)
a.fields=['Nou / títol','VHS']
assert.equal(go(a).name,'NOU TÍTOL [VHS]')
assert.equal(go(b).name,'MATRIX [DVD] (2)')
assert.deepEqual(a.photos.map(k=>ctx.resolve26_(dir,k).id),ids)
go(a,[a.photos[1]]);assert(names(first)[1].startsWith('Retirada_'))
go(a);assert.equal(names(first)[1],'02_Llom.jpg')
b.roles=['Portada','Llom'];go(b);assert.equal(names(second)[1],'02_Llom.jpg')
assert.throws(()=>go({...b,id:crypto.randomUUID()}),/altre exemplar/)
const c=make(2);c.fields=['Antiga','VHS']
const prefs=new Map(),props={getProperty:k=>prefs.get(k),setProperty:(k,v)=>prefs.set(k,v),deleteProperty:k=>prefs.delete(k)}
Object.assign(ctx,{studioAccess_:()=>true,ownerOnly_:()=>props,locked_:(fn,p)=>fn(p),unique_:(r,n)=>({id:n==='Fotos'?dir:'backup'}),gallerySnapshotMap09_:()=>new Map([[c.id,c]])})
const before=JSON.stringify([...files])
assert.equal(ctx.revisaCarpetes_().done,1)
assert.equal(JSON.stringify([...files]),before)
assert.equal(ctx.organitzaCarpetes_().done,1)
assert.equal(ctx.organitzaCarpetes_().done,0)
assert.equal(files.size,10)
console.log('Carpetes, variants, interrupció, migració i identificadors correctes.')
