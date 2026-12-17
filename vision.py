import cv2 as c,numpy as n,zxingcpp,re
from rapidocr_onnxruntime import RapidOCR
from rapidfuzz.fuzz import ratio
ocr=RapidOCR(intra_op_num_threads=3,inter_op_num_threads=1)
def corners(a):
 h,w=a.shape[:2]; s=800/max(h,w); b=c.resize(a,None,fx=s,fy=s)
 best=0; q=[[0,0],[w-1,0],[w-1,h-1],[0,h-1]]
 for g in [c.cvtColor(b,c.COLOR_BGR2GRAY),*c.split(b)]:
  g=c.GaussianBlur(g,(5,5),0)
  for m in [c.Canny(g,25,75),*[c.threshold(g,t,255,1)[1] for t in (65,115,160,195)]]:
   m=c.morphologyEx(m,c.MORPH_CLOSE,n.ones((7,7),n.uint8))
   for contour in c.findContours(m,c.RETR_LIST,c.CHAIN_APPROX_SIMPLE)[0]:
    if c.contourArea(contour)<.12*h*w*s*s:continue
    p=c.approxPolyDP(c.convexHull(contour),.028*c.arcLength(c.convexHull(contour),True),True)
    if len(p)!=4 or not c.isContourConvex(p):continue
    p=p.reshape(4,2)/s
    if n.any(p<10) or n.any(p>=[w-10,h-10]):continue
    p=n.roll(p,-p.sum(1).argmin(),axis=0)
    d=n.linalg.norm(p-n.roll(p,1,axis=0),axis=1)
    r=min(d[0],d[1])/max(d[0],d[1])
    score=n.prod(d)**.5*(1-abs(r-.64))*min(d[0]/d[2],d[2]/d[0],d[1]/d[3],d[3]/d[1])
    if .42<r<.88 and score>best:best=score;q=p.astype(int).tolist()
 if not best:
  def bounds(b):
   H,W=b.shape
   d=n.abs(c.Sobel(c.GaussianBlur(b,(9,9),0),c.CV_32F,1,0))[H//4:3*H//4].mean(0)
   return int(d[:W//3].argmax()),int(d[2*W//3:].argmax()+2*W//3)
  g=c.cvtColor(a,c.COLOR_BGR2GRAY);l,r=bounds(g);t,u=bounds(g.T)
  q=[[l,t],[r,t],[r,u],[l,u]]
 return q,bool(best)
def warp(a,q,k):
 p=n.float32(q); w,h=[max(30,min(2200,int(n.linalg.norm(x-p[0])))) for x in p[[1,3]]]
 return n.ascontiguousarray(n.rot90(c.warpPerspective(a,c.getPerspectiveTransform(p,n.float32([[0,0],[w-1,0],[w-1,h-1],[0,h-1]])),(w,h)),k))
def read(a):
 q,ok=corners(a); b=warp(a,q,0); k=int(b.shape[1]>b.shape[0])
 b=warp(a,q,k)
 codes=zxingcpp.read_barcodes(b)
 ean=next((x.text for x in codes if x.text.isdigit() and len(x.text) in (8,12,13)), '')
 b=c.resize(b,None,fx=1000/len(b),fy=1000/len(b))
 def scan(img):
  rows=ocr(img,use_cls=False)[0] or []
  return sorted([(abs(box[2][1]-box[0][1]),t) for box,t,v in rows if v>.62],reverse=True)
 rows=scan(b); alt=scan(c.rotate(b,c.ROTATE_180))
 if sum(len(t) for _,t in alt)>sum(len(t) for _,t in rows):rows=alt;k+=2
 lines=[t for _,t in rows]; txt=' '.join(lines).upper()
 title=next((x for x in lines if len(x)>3 and not x.isdigit() and not re.search('OSCAR|PREMIOS|AWARDS',x.upper())),'')
 return dict(size=list(a.shape[1::-1]),q=q,k=k,ok=ok,ean=ean,lines=lines,title=title,fmt='DVD' if 'DVD' in txt else 'VHS' if 'VHS' in txt else '',back=bool(ean or len(txt)>220))
def match(x,y):
 if x['ean'] and y['ean']:return 10 if x['ean']==y['ean'] else 0
 if x['fmt'] and y['fmt'] and x['fmt']!=y['fmt']:return 0
 def tokens(z):return set(re.findall('[A-ZÀ-Ü]{4,}',' '.join(z['lines']).upper()))-set('VIDEO FILMS PICTURES HOME ENTERTAINMENT PRESENTA PRODUCTIONS DIGITAL DOLBY TODOS DERECHOS'.split())
 a,b=tokens(x),tokens(y)
 return sum(any(ratio(t,u)>84 for u in b) for t in a)
def finish(a):
 h,w=a.shape[:2]; s=min(1300/w,1660/h);w,h=round(w*s),round(h*s)
 a=c.resize(a,(w,h),interpolation=c.INTER_LANCZOS4)
 lo,hi=n.percentile(a,[.3,99.7]); gain=min(1.12,248/max(1,hi-lo))
 a=n.clip((a.astype('float32')-min(9,lo))*max(1,gain)+3,0,255).astype('uint8')
 bg=n.full((1920,1536,3),(240,244,246),n.uint8);x=(1536-w)//2;y=(1920-h)//2
 mask=n.zeros(bg.shape[:2],n.uint8);mask[y+20:y+h+20,x+9:x+w+9]=48
 bg-=c.GaussianBlur(mask,(0,0),24)[:,:,None];bg[y:y+h,x:x+w]=a
 return bg
