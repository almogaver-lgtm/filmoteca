const PHOTO_RE_ = /^f[a-f0-9]{24}$/;
const UUID_RE_ = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const COLUMNS_ = ['ID','Títol','Format','Actors','EAN','ISBN','Referència','Notes','Fotos','Actualitzat'];

function requireOwner_() {
  const p = PropertiesService.getScriptProperties();
  const canonical = mail => {
    const [name, domain] = String(mail).trim().toLowerCase().split('@');
    return domain === 'gmail.com' ? name.replace(/\./g, '') + '@gmail.com' : '';
  };
  const expected = canonical(p.getProperty('FILMOTECA_OWNER'));
  if (!expected || expected !== canonical(Session.getEffectiveUser().getEmail()) ||
      expected !== canonical(Session.getActiveUser().getEmail())) {
    throw new Error('Aquest accés només és per al compte propietari de Filmoteca.');
  }
  return p;
}

function doGet() {
  requireOwner_();
  return HtmlService.createHtmlOutputFromFile('Index').setTitle('Filmoteca')
    .addMetaTag('viewport','width=device-width, initial-scale=1');
}

function locked_(fn) {
  const props = requireOwner_();
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return fn(props); } finally { lock.releaseLock(); }
}

function root_(props) {
  const id = props.getProperty('FILMOTECA_FOLDER');
  if (id) return id;
  const dir = Drive.Files.create({name:'Filmoteca',mimeType:'application/vnd.google-apps.folder'});
  props.setProperty('FILMOTECA_FOLDER', dir.id);
  return dir.id;
}

function list_(parent, extra) {
  const result = [];
  let pageToken;
  do {
    const options = {q:"'"+parent+"' in parents and trashed = false"+(extra?" and "+extra:""),
      fields:'nextPageToken,files(id,name,mimeType)',pageSize:1000,spaces:'drive'};
    if (pageToken) options.pageToken = pageToken;
    const page = Drive.Files.list(options);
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
  return (existing || Drive.Files.create({name,parents:[parent],mimeType:'application/vnd.google-apps.folder'})).id;
}

function readText_(id) {
  const url = 'https://www.googleapis.com/drive/v3/files/'+encodeURIComponent(id)+'?alt=media';
  return UrlFetchApp.fetch(url,{headers:{Authorization:'Bearer '+ScriptApp.getOAuthToken()},followRedirects:false}).getContentText('UTF-8');
}

function savePhoto(id, encoded) {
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
    const file = unique_(dir,filename) || Drive.Files.create({name:filename,parents:[dir],mimeType:'image/jpeg'},Utilities.newBlob(bytes,'image/jpeg',filename));
    return {id:file.id,name:filename};
  });
}

function cleanRow_(row) {
  if (!row || !(UUID_RE_.test(row.id) || PHOTO_RE_.test(row.id)) ||
      !Array.isArray(row.fields) || row.fields.length!==7 ||
      !row.fields.every(v=>typeof v==='string' && v.length<=2000) ||
      !Array.isArray(row.photos) || !row.photos.length || row.photos.length>20 ||
      !row.photos.every(v=>/^f[a-f0-9]{24}-[a-zA-Z0-9]{16}\.jpg$/.test(v)) ||
      typeof row.updated !== 'string' || !Number.isFinite(Date.parse(row.updated)))
    throw new Error('Hi ha una fitxa incompleta o amb dades invàlides.');
  return {id:row.id,fields:row.fields,photos:row.photos,updated:row.updated};
}

function putText_(folder,name,data,mime) {
  const found = unique_(folder,name);
  const blob = Utilities.newBlob(data,mime,name);
  return found ? Drive.Files.update({},found.id,blob) : Drive.Files.create({name,parents:[folder],mimeType:mime},blob);
}

function saveRegister(device, rows) {
  if (!UUID_RE_.test(device) || !Array.isArray(rows) || !rows.length || rows.length>10000)
    throw new Error('El registre no té un format vàlid.');
  const clean = rows.map(cleanRow_);
  return locked_(props => {
    const root = root_(props);
    const backups = folder_(root,'Estat del registre');
    const photos = folder_(root,'Fotos');
    const known = new Set(list_(photos).map(file=>file.name));
    if (clean.some(row=>row.photos.some(name=>!known.has(name))))
      throw new Error('Alguna foto encara no consta al Drive.');
    putText_(backups,device+'.json',JSON.stringify(clean),'application/json');
    const byId = new Map();
    for (const file of list_(backups)) {
      if (!/^[a-f0-9-]{36}\.json$/.test(file.name)) continue;
      for (const row of JSON.parse(readText_(file.id)).map(cleanRow_)) {
        if (!byId.has(row.id) || Date.parse(row.updated)>Date.parse(byId.get(row.id).updated)) byId.set(row.id,row);
      }
    }
    const csvRows = [COLUMNS_, ...[...byId.values()].map(r=>[r.id,...r.fields,r.photos.join(', '),r.updated])];
    const csv = '\ufeff'+csvRows.map(row=>row.map(cell=>'"'+String(cell).replace(/^\s*[=+@-]/,"'$&").replace(/"/g,'""')+'"').join(';')).join('\r\n');
    return {count:byId.size,id:putText_(root,'Filmoteca.csv',csv,'text/csv').id};
  });
}
