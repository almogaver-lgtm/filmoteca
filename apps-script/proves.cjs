const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=n=>fs.readFileSync(__dirname+'/'+n,'utf8')
const html=read('Index.html'),gs=read('Code.gs')
JSON.parse(read('appsscript.json'))
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
assert.equal(scripts.length,3)
for(const [,js] of scripts)new vm.Script(js)
new vm.Script(gs)
function part(a,b){const start=html.indexOf(a),end=html.indexOf(b,start);assert(start>=0&&end>start);return html.slice(start,end)}
const elements={},$=id=>elements[id]??={querySelectorAll:()=>[],value:''}
let latest,active=0,peak=0,calls=0,commits=0,paused=false,edited=false,access=false
const serverFiles=new Map(),records=new Map()
const data={cards:{},images:{}}
let index=0
for(let n=0;n<35;n++){
 const ids=Array.from({length:n<30?3:2},()=> 'f'+String(++index).padStart(24,'0'))
 for(const id of ids)data.images[id]={}
 data.cards['g'+n]={ids,fields:['film '+n,'DVD','','','','','']}
}
const noop=()=>{}
const env={crypto,console,s:data,studioDb:true,driveEnabled:true,pending:{},mode:false,wake:null,window:{addEventListener:noop},$,busy:false,uploading:false,savingLot09:false,lotSaveCaption09:'',imageJobs09:new Map(),catalog:{rows:new Map(),next:null},rev09:0,
 save:async()=>{latest=structuredClone(env.s)},upperFilmTitle09:s=>s.toUpperCase(),get:async()=>({type:'image/jpeg'}),jpegBase64:async()=>'x',lock:noop,loadDriveCatalog:noop,clearTimeout,setTimeout:(fn,ms)=>setTimeout(fn,Math.min(ms,2)),
 driveCall:async(method,id,payload)=>{
  active++;peak=Math.max(peak,active)
  try{
   if(method==='savePhoto'){
    calls++
    if(calls===2){vm.runInContext("detach24('g34');s.cards.g34.fields[0]='canvi'",env);edited=active===1}
    serverFiles.set(id,id+'-abcdefghijklmnop.jpg')
    if(calls===5)throw Error('429')
    if(calls===11&&!paused){paused=true;await $('toggle24').onclick()}
    if(calls===20&&!access){access=true;throw Error('403')}
    return {name:serverFiles.get(id),id}
   }
   commits++
   const r=payload[0]
   assert(r.photos.every(n=>[...serverFiles.values()].includes(n)))
   if(records.has(id))assert.deepEqual(records.get(id),r)
   records.set(id,r)
   if(commits===1)throw Error('503')
   return {id:'csv',recordId:id,count:records.size,page:{rows:[r]}}
  }finally{active--}
 }}
vm.createContext(env)
vm.runInContext(part('function roleUI26','async function openFullFilmEdit09'),env)
const run=src=>vm.runInContext(src,env)
run(part('let writeWarning=false','// La cua comparteix')+part('// La cua comparteix','async function saveLot09()')+part('async function saveLot09()','function canvas(')+part('async function finishFilm(','function draw()'))
async function idle(){for(let i=0;i<500;i++){await new Promise(r=>setTimeout(r,3));if(!run('running24'))return}throw Error('timeout')}
async function test(){
 await run('saveLot09()');await idle()
 assert(paused&&edited&&latest.uploadQueue24.length>0)
 assert(!latest.uploadQueue24.includes('g34'))
 env.s=structuredClone(latest)
 run('draftQueue09.clear();for(const id of s.uploadQueue24)draftQueue09.add(id);stop24=true')
 await $('toggle24').onclick();await idle()
 assert(access&&run('stop24')&&latest.uploadQueue24.length)
 await $('toggle24').onclick();await idle()
 assert.equal(records.size,34)
 await run("finishFilm('g34')");await idle()
 assert.equal(records.size,35);assert.equal(serverFiles.size,100)
 assert.equal(peak,1);assert.equal(latest.uploadQueue24.length,0)
 assert.equal([...records.values()].at(-1).fields[0],'CANVI')
 assert.equal(calls,102);assert.equal(commits,36)
 console.log({peak,photos:serverFiles.size,films:records.size,calls,commits,edited,paused,access})
}
test().catch(e=>{console.error(e);process.exitCode=1})

