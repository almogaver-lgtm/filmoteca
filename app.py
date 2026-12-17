from vision import *
from flask import Flask,request,send_file,abort
from pathlib import Path
from PIL import Image,ImageOps
import csv,io,json,uuid,webbrowser,threading,datetime,shutil,hashlib
app=Flask(__name__)
app.json.sort_keys=False
app.config['MAX_CONTENT_LENGTH']=60000000
import os,secrets
from flask_cors import CORS
from drive import Drive
token=os.environ['APP_TOKEN']
if len(token)<32:raise RuntimeError('Token massa curt')
CORS(app,origins=[os.environ['WEB_ORIGIN']],allow_headers=['Content-Type','Authorization','X-Film'])
root=Path(os.environ.get('DATA_DIR','/data'));root.mkdir(exist_ok=True)
db=root/'estat.json'
state=json.loads(db.read_text('utf8')) if db.exists() else dict(images={},cards={},log='',photos='')
imgs=state['images'];cards=state['cards']
head='ID;Títol;Format;Actors;EAN;ISBN;Referència;Notes;Fitxers;Actualitzat'.split(';')
def save():
 tmp=root/'estat.tmp';tmp.write_text(json.dumps(state),encoding='utf8');tmp.replace(db)
def get(i):
 if i not in imgs:abort(404)
 return c.imdecode(n.frombuffer((root/(i+'.jpg')).read_bytes(),n.uint8),1)
def sync():
 save()
 target=root/'Cataleg'
 target.mkdir(exist_ok=True)
 rows=[head]
 for id,d in cards.items():
  if not d.get('done'):continue
  files=[]
  for i in d['ids']:
   name=id+'-'+i+'.jpg';files.append(name)
   if not (target/name).exists():shutil.copyfile(root/('final-'+i+'.jpg'),target/name)
  rows.append([id,*[("'"+v if v.lstrip().startswith(('=','+','-','@')) else v) for v in d['fields']],', '.join(files),d['done']])
 log=root/'Filmoteca.csv'
 if state['log'] and (log.name!='Filmoteca.csv' or not log.is_file()):raise ValueError('Selecciona el Filmoteca.csv existent')
 if log.exists():
  with log.open(encoding='utf-8-sig',newline='') as f:old=list(csv.reader(f,delimiter=';'))
  if not old or old[0]!=head:raise ValueError('Capçalera diferent. Registre protegit.')
  rows.extend(r for r in old[1:] if r and not cards.get(r[0],{}).get('done'))
 tmp=log.with_suffix('.'+uuid.uuid4().hex+'.tmp')
 with tmp.open('w',encoding='utf-8-sig',newline='') as f:csv.writer(f,delimiter=';').writerows(rows)
 tmp.replace(log)
 if os.getenv('PHOTOS_TOKEN'):
  photos=Drive('PHOTOS')
  for file in target.glob('*.jpg'):
   digest=hashlib.sha256(file.read_bytes()).hexdigest()
   sent=state.setdefault('sent',{})
   name=photos.folder+':'+file.name
   if sent.get(name)!=digest:
    photos.put(file);sent[name]=digest;save()
 if os.getenv('LOG_TOKEN'):Drive('LOG').put(log)
@app.after_request
def private(r):
 r.headers['Cache-Control']='no-store'
 return r
@app.before_request
def check():
 if request.method=='OPTIONS' or request.path in ('/','/health'):return
 if not secrets.compare_digest(request.headers.get('Authorization','').encode(),('Bearer '+token).encode()):abort(401)
@app.get('/health')
def health():return 'ok'
@app.get('/')
def home():return send_file('docs/index.html')
@app.get('/state')
def info():return dict(cards=cards,images=imgs,log=bool(os.getenv('LOG_TOKEN')),photos=bool(os.getenv('PHOTOS_TOKEN')))
@app.get('/csv')
def export():return send_file(root/'Filmoteca.csv',as_attachment=True)
@app.get('/img/<i>')
def pic(i):
 a=get(i);d=imgs[i]
 if 'raw' not in request.args:a=finish(warp(a,d['q'],d['k']))
 a=c.resize(a,None,fx=800/max(a.shape[:2]),fy=800/max(a.shape[:2]))
 return send_file(io.BytesIO(c.imencode('.jpg',a)[1].tobytes()),mimetype='image/jpeg')
@app.post('/<op>')
def action(op):
 try:
  if op=='import':
   data=request.data;i=hashlib.sha256(data).hexdigest()[:16]
   if i in imgs:return dict(msg='Duplicat omès')
   im=ImageOps.exif_transpose(Image.open(io.BytesIO(data))).convert('RGB');im.thumbnail((3000,3000))
   im.save(root/(i+'.jpg'),quality=96)
   x=read(c.cvtColor(n.array(im),c.COLOR_RGB2BGR))
   scores=sorted([(max(match(x,imgs[j]) for j in d['ids']),key) for key,d in cards.items() if not d.get('done')],reverse=True)
   imgs[i]=x
   last=next(reversed(cards),None);prev=cards.get(last,{})
   guess=bool(x['back'] and not prev.get('done') and len(prev.get('ids',[]))==1 and not imgs[prev['ids'][0]]['back'] and (not x['fmt'] or not prev['fields'][1] or x['fmt']==prev['fields'][1]) and scores[0][0]<2)
   if guess:scores=[(2,last)];x['guess']=True
   if scores and scores[0][0]>=2 and (len(scores)==1 or scores[0][0]>scores[1][0]):
    d=cards[scores[0][1]];d['ids'].append(i)
    if not x['back'] and imgs[d['ids'][0]]['back']:d['ids'].insert(0,d['ids'].pop());d['fields'][0]=x['title']
    if x['ean']:d['fields'][3]=x['ean']
    if x['fmt']:d['fields'][1]=x['fmt']
   else:
    cards[i[:10]]=dict(ids=[i],fields=[x['title'],x['fmt'],'',x['ean'],'','',''])
  else:
   p=request.json
   if op=='sync':sync()
   else:
    key=p['key'];d=cards[key];i=p['i'];x=imgs[i]
    if i not in d['ids']:abort(400)
    d['fields']=p['fields']
    if op=='edit':d.pop('done',None)
    elif op=='crop':x.update(q=p['q'],k=p['k'],ok=True)
    elif op=='front':d['ids'].remove(i);d['ids'].insert(0,i)
    elif op=='move':
     dest=p['dest'] or uuid.uuid4().hex[:10]
     if not re.fullmatch('[a-f0-9]{10}',dest) or dest==key or cards.get(dest,{}).get('done'):abort(400)
     e=cards.setdefault(dest,dict(ids=[],fields=[x['title'],x['fmt'],'',x['ean'],'','','']))
     e['ids'].append(i);d['ids'].remove(i)
     if x['ean']:e['fields'][3]=x['ean']
     if not d['ids']:del cards[key]
    elif op=='done':
     for j in d['ids']:
      z=imgs[j];out=finish(warp(get(j),z['q'],z['k']))
      (root/('final-'+j+'.jpg')).write_bytes(c.imencode('.jpg',out,[1,93])[1].tobytes())
      target=root/'Cataleg';target.mkdir(exist_ok=True)
      shutil.copyfile(root/('final-'+j+'.jpg'),target/(key+'-'+j+'.jpg'))
     d['done']=datetime.datetime.now().isoformat(timespec='seconds');sync()
  save();return dict(msg='Desat')
 except Exception:
  app.logger.exception('Operació fallida')
  return dict(error='Operació incompleta. Revisa el catàleg i torna a sincronitzar.'),400
