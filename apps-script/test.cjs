const vm=require('node:vm'), fs=require('node:fs'), assert=require('node:assert/strict'), crypto=require('node:crypto');
const items=new Map(), properties=new Map([['FILMOTECA_OWNER','any.filmoteca@gmail.com']]);
let active='anyfilmoteca@gmail.com', effective=active, counter=0;
const Drive={Files:{
 create(x,b){let y={...x,id:String(++counter),b};items.set(y.id,y);return y},
 update(x,id,b){let y={...items.get(id),...x,b};items.set(id,y);return y},
 list(x){let parent=x.q.match(/^'([^']+)'/)[1], name=x.q.match(/name = '([^']+)'/)?.[1];
 return {files:[...items.values()].filter(i=>i.parents?.includes(parent)&&(!name||name===i.name))}}
}};
const code=fs.readFileSync(__dirname+'/Code.gs','utf8');
const index=fs.readFileSync(__dirname+'/Index.html','utf8');
new vm.Script(index.match(/<script>([\s\S]*?)<\/script>/)[1]);
const ctx=vm.createContext({
 Drive, PropertiesService:{getScriptProperties:()=>({getProperty:k=>properties.get(k),setProperty:(k,v)=>properties.set(k,v)})},
 Session:{getEffectiveUser:()=>({getEmail:()=>effective}),getActiveUser:()=>({getEmail:()=>active})},
 LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
 Utilities:{base64Decode:s=>Buffer.from(s,'base64'),base64Encode:b=>Buffer.from(b).toString('base64'),
 computeDigest:(_,b)=>crypto.createHash('sha256').update(b).digest(),DigestAlgorithm:{SHA_256:'sha256'},
 newBlob:(b,t,n)=>({b,t,n})},
 ScriptApp:{getOAuthToken:()=>'not-a-real-token'},
 UrlFetchApp:{fetch:u=>({getContentText:()=>items.get(u.match(/files\/([^?]+)/)[1]).b.b})}
});
vm.runInContext(code,ctx);
const photo='f'+'0'.repeat(24), jpg='/9j/2Q==', scope='00000000-0000-0000-0000-000000000000';
const other='10000000-0000-0000-0000-000000000000';
active='personal@gmail.com';assert.throws(()=>ctx.savePhoto(photo,jpg),/propietari/);assert.equal(items.size,0);
active='anyfilmoteca@gmail.com';
assert.throws(()=>ctx.savePhoto(photo,'AAAA'),/JPEG/);
const a=ctx.savePhoto(photo,jpg), b=ctx.savePhoto(photo,jpg);
assert.equal(a.id,b.id);assert.equal(a.name,b.name);
const row={id:photo,fields:['=PERILL','VHS','','','','',''],photos:[a.name],updated:'2026-12-17T17:00:00Z'};
assert.throws(()=>ctx.saveRegister(scope,[{...row,photos:['f'+'1'.repeat(24)+'-'+'a'.repeat(16)+'.jpg']}]),/no consta/);
const first=ctx.saveRegister(scope,[row]);
assert.equal(first.count,1);assert.match(items.get(first.id).b.b, /"'=PERILL"/);
const second=ctx.saveRegister(other,[{...row,id:'20000000-0000-0000-0000-000000000000',fields:['Altres','DVD','','','','','']}]);
assert.equal(second.count,2);assert.equal(second.id,first.id);assert.match(items.get(second.id).b.b,/Altres/);
assert.equal([...items.values()].filter(i=>i.mimeType==='image/jpeg').length,1);
assert.equal([...items.values()].filter(i=>i.mimeType==='text/csv').length,1);
console.log('PASS: syntax, owner-only, JPEG validation, retry deduplication, photo presence, single CSV, two sources and formula escaping (mock Drive).');
