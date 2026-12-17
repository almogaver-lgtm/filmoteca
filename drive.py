import os,requests
API='https://www.googleapis.com/drive/v3/files'
class Drive:
 def __init__(self,role):
  self.role=role
  r=requests.post('https://oauth2.googleapis.com/token',data=dict(client_id=os.environ['CLIENT_ID'],client_secret=os.environ['CLIENT_SECRET'],refresh_token=os.environ[role+'_TOKEN'],grant_type='refresh_token'),timeout=20)
  r.raise_for_status()
  self.headers={'Authorization':'Bearer '+r.json()['access_token']}
  self.folder=os.environ[role+'_FOLDER']
  a=requests.get('https://www.googleapis.com/drive/v3/about',params={'fields':'user(emailAddress)'},headers=self.headers,timeout=20)
  a.raise_for_status()
  if a.json()['user']['emailAddress'].lower()!=os.environ[role+'_EMAIL'].lower():raise ValueError('Compte incorrecte')
 def put(self,path):
  q=f"'{self.folder}' in parents and name = '{path.name}' and trashed = false"
  r=requests.get(API,params={'q':q,'fields':'files(id),nextPageToken'},headers=self.headers,timeout=30)
  r.raise_for_status()
  files=r.json()['files']
  if len(files)>1:raise ValueError('Duplicat a Drive')
  if not files:
   r=requests.post(API,json={'name':path.name,'parents':[self.folder],'mimeType':'image/jpeg' if path.suffix=='.jpg' else 'text/csv'},headers=self.headers,timeout=30)
   r.raise_for_status()
   files=[r.json()]
  with path.open('rb') as f:
   r=requests.patch('https://www.googleapis.com/upload/drive/v3/files/'+files[0]['id']+'?uploadType=media',headers={**self.headers,'Content-Type':'image/jpeg' if path.suffix=='.jpg' else 'text/csv'},data=f,timeout=60)
   r.raise_for_status()
