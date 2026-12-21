const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const code=fs.readFileSync(__dirname+'/Code.gs','utf8').replace('__ADMIN_EMAIL__','admin@example.org').replace('__STORAGE_EMAIL__','storage.test@gmail.com')
const folder=code.match(/getProperty\('FILMOTECA_FOLDER'\)!=='([^']+)'/)[1]
const admin='admin@example.org',storage='storage.test@gmail.com'
let active=storage,effective=storage
const cache=new Map(),props={getProperty:k=>({FILMOTECA_FOLDER:folder,FILMOTECA_OWNER:storage})[k]}
const ctx={Session:{getActiveUser:()=>({getEmail:()=>active}),getEffectiveUser:()=>({getEmail:()=>effective})},PropertiesService:{getScriptProperties:()=>props},CacheService:{getScriptCache:()=>({get:k=>cache.get(k),put:(k,v)=>cache.set(k,v)})},ScriptApp:{getOAuthToken:()=>{assert.equal(effective,storage);return 'storage-test'}}}
vm.createContext(ctx);vm.runInContext(code,ctx)
const checks=['listFilmotecaGallery_','savePhoto_','saveRegister_','readFilmEdit09_','setGalleryVisibility09_','listGalleryRetired09_','readFilmotecaPhoto_']
let count=0
for(const name of checks)ctx[name]=()=>{assert.equal(ctx.driveSession09_(),'storage-test');count++;return {rows:[],next:null}}
ctx.processaFilmoteca()
assert.equal(ctx.listFilmotecaGallery(0).profile,'Emmagatzematge')
active=effective=admin
assert.throws(()=>ctx.processaFilmoteca())
assert.equal(ctx.listFilmotecaGallery(0).profile,'Administrador')
ctx.savePhoto();ctx.saveRegister();ctx.readFilmEdit09();ctx.saveFilmEdit09('id',{},{});ctx.setGalleryVisibility();ctx.listGalleryRetired();ctx.readFilmotecaPhoto()
assert.equal(count,9)
cache.clear()
assert.throws(()=>ctx.listFilmotecaGallery(0),/FILM_SESSIO/)
active=effective='other@example.org'
assert.throws(()=>ctx.savePhoto(),/FILM_IDENTITAT/)
assert.throws(()=>ctx.listFilmotecaGallery(),/FILM_IDENTITAT/)
active=admin;effective=storage
assert.throws(()=>ctx.saveRegister(),/FILM_IDENTITAT/)
active=effective=''
assert.throws(()=>ctx.doGet(),/FILM_IDENTITAT/)
assert.equal(count,9)
console.log('Accés correcte: administrador, emmagatzematge, sessió caducada, extern, identitats diferents i anònim.')
