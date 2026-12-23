import cv2,numpy as np,sys,math,subprocess,os
from PIL import Image,ImageDraw,ImageFont
cv2.setNumThreads(1)
R=os.path.dirname(os.path.abspath(__file__))+'/';W,H,FPS=1080,1920,30
def wav(f,sr=48000):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',R+f'aud/{f}.mp3','-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32)
A={k:wav(k) for k in('dog1','dono','howl','door','slam','laugh','music')}
def env(k):
    a=A[k];n=1600;m=len(a)//n;e=np.sqrt((a[:m*n].reshape(m,n)**2).mean(1));e=np.clip((e/np.percentile(e,93)-.10)/.8,0,1)**.7
    o=e.copy()
    for i in range(1,m):o[i]=e[i]*.75+o[i-1]*.25 if e[i]>o[i-1] else e[i]*.6+o[i-1]*.4
    return o
EN={k:env(k) for k in('dog1','dono','howl')}
ss=lambda x:(lambda t:t*t*(3-2*t))(np.clip(x,0,1))
SP={k:cv2.imread(R+f'spr/{k}.png',-1) for k in('front','happy','side','back','cry','angry','laugh')}
PADX=300
BUST={'cry':(369,1400,.72,1.02),'angry':(500,1310,.74,.95),'laugh':(418,1425,.73,1.0)}
def extend(k):
    b=SP[k];h,w=b.shape[:2];tx,ty,sc,sw=BUST[k];HH=h+760;WW=w+2*PADX
    fr=SP['front'].astype(np.float32);fr[...,3]*=np.clip((np.arange(fr.shape[0])[:,None]-1560)/60,0,1)
    M=np.float32([[sw,0,PADX+tx-1140*sw],[0,sc,ty-1912*sc]])
    base=cv2.warpAffine(fr,M,(WW,HH),flags=cv2.INTER_AREA)
    t=np.zeros((HH,WW,4),np.float32);t[:h,PADX:PADX+w]=b;t[...,3]*=np.clip((h-45-np.arange(HH)[:,None])/70,0,1)
    xx=np.arange(WW)[None]-PADX;lo,hi={'cry':(60,800),'laugh':(215,700),'angry':(-999,9999)}[k];side=((xx<lo)|(xx>hi)).astype(np.float32);side=cv2.GaussianBlur(np.repeat(side,HH,0),(0,0),18)
    t[...,3]*=1-side*ss((np.arange(HH)[:,None]-(h-300))/120)
    a=t[...,3:]/255.;ab=base[...,3:]/255.;ao=a+ab*(1-a)
    c=np.where(ao>0,(t[...,:3]*a+base[...,:3]*ab*(1-a))/np.maximum(ao,1e-4),0)
    c=np.where(ao<.02,cv2.blur(c.astype(np.float32),(9,9)),c)
    return np.clip(np.dstack([c,ao*255]),0,255).astype(np.uint8)
for _k in BUST:SP[_k]=extend(_k)
def bgl(n):
    p=R+f'bg/{n}.png';return cv2.imread(p if os.path.exists(p) else R+f'bgtmp_{n}.png',-1)
BG={}
def getbg(n):
    if n not in BG:BG[n]=bgl(n)
    return BG[n]
# mouth: upper pts, lower pts, falloff y0,y1
MO={'front':([(925,1148),(1000,1103),(1072,1077),(1160,1080),(1265,1092)],None,1190,1500),
'cry':([(228,955),(245,870),(280,810),(350,785),(430,790),(510,825),(548,900),(560,1000)],[(228,955),(300,938),(390,932),(480,967),(560,1000)],1065,1260),
'angry':([(362,925),(385,870),(430,852),(560,893),(650,915),(664,930)],[(362,925),(400,952),(520,992),(620,1003),(652,985),(664,930)],1090,1250),
'laugh':([(198,700),(300,745),(400,790),(470,795),(540,760),(605,722)],[(198,700),(230,900),(250,1050),(330,1108),(430,1080),(500,950),(560,830),(605,722)],1130,1330)}
HEAD={'front':(1080,1340,1180,1480),'cry':(420,1130,1040,1240),'angry':(520,1120,1060,1250),'laugh':(420,1180,1110,1330),'happy':(370,700,600,820),'side':(400,680,560,800),'back':(400,640,560,740)}
EARS={'front':((790,430,-1),(1290,1)),'cry':((420,300,-1),(720,1)),'angry':((420,320,-1),(800,1)),'laugh':((400,330,-1),(690,1)),'happy':((300,220,-1),(500,1)),'side':None,'back':None}
TAIL={'front':(330,2080,-1),'happy':(690,880,1),'side':(760,980,1),'back':(560,1180,1)}
for _k in BUST:
    U,L,a,b=MO[_k];MO[_k]=([(x+PADX,y) for x,y in U],[(x+PADX,y) for x,y in L],a,b)
    h_=HEAD[_k];HEAD[_k]=(h_[0]+PADX,)+h_[1:];e_=EARS[_k];EARS[_k]=((e_[0][0]+PADX,)+e_[0][1:],(e_[1][0]+PADX,1))
# front eyes prep
f=SP['front'];hsv=cv2.cvtColor(f[...,:3],cv2.COLOR_BGR2HSV)
IR=[((848,697),77),((1192,636),77)];EY=[((813,710),(120,130)),((1241,640),(119,122))]
EM=[];cl=f[...,:3].copy().astype(np.float32);PATCH=[]
yy=np.arange(f.shape[0],dtype=np.float32)[:,None]
for (c,r),(e,ax) in zip(IR,EY):
    big=np.zeros(f.shape[:2],np.uint8);cv2.ellipse(big,e,(ax[0]+9,ax[1]+9),0,0,360,255,-1);m=np.zeros_like(big);cv2.ellipse(m,e,ax,0,0,360,255,-1)
    PATCH.append((f[c[1]-100:c[1]+100,c[0]-100:c[0]+100,:3].astype(np.float32),c,r))
    B=cv2.GaussianBlur(big,(0,0),1.6)[...,None]/255.;Mk=cv2.GaussianBlur(m,(0,0),1.4)[...,None]/255.
    v=(yy-e[1])/ax[1];sh=(1-.17*np.clip(-v-.35,0,1)/.65-.05*np.clip(v,0,1))[...,None]
    cl=cl*(1-B)+np.array((20,16,20),np.float32)*B;cl=cl*(1-Mk)+np.array((226,235,244),np.float32)*sh*Mk
    EM.append(Mk)
CL=cl.astype(np.uint8)
RX0,RY0,RX1,RY1=600,330,1450,1520
def interp(p,x):p=np.array(p,float);return np.interp(x,p[:,0],p[:,1])
def face(k,op,look=(0,0),pup=1.0,brow=0,blink=0,shout=1.0):
    s=SP[k]
    if k not in MO:return s
    U,L,y0,y1=MO[k]
    s=s.copy()
    if k=='front':
        roi=CL[RY0:RY1,RX0:RX1].copy().astype(np.float32)
        for (p,c,r),em in zip(PATCH,EM):
            n=int(200*pup);q=cv2.resize(p,(n,n),interpolation=cv2.INTER_AREA);yy,xx=np.mgrid[:n,:n]-n/2+.5
            a=np.clip(r*pup-np.hypot(xx,yy)+.5,0,1)[...,None]
            X=int(c[0]+look[0]-n/2-RX0);Y=int(c[1]+look[1]-n/2-RY0)
            t=roi[Y:Y+n,X:X+n];e=em[RY0:RY1,RX0:RX1][Y:Y+n,X:X+n];t[:]=t*(1-a*e)+q*a*e
        if blink>0:
            for (e,ax),col in zip(EY,((30,96,172),(34,102,180))):
                m=np.zeros(roi.shape[:2],np.uint8);c=(e[0]-RX0,e[1]-RY0);cv2.ellipse(m,c,(ax[0]+3,ax[1]+3),0,0,360,255,-1)
                ly=int(c[1]-ax[1]+2*ax[1]*.88*blink);xs=np.arange(roi.shape[1]);
                lid=np.arange(roi.shape[0])[:,None]<ly+18*(1-((xs-c[0])/ax[0])**2)
                a=((m>0)&lid).astype(np.float32);edge=a-cv2.erode(a,np.ones((15,1)),anchor=(0,14)) if 0 else a*(~(np.arange(roi.shape[0])[:,None]<ly-11+18*(1-((xs-c[0])/ax[0])**2)))
                a=cv2.GaussianBlur(a,(0,0),1.2)[...,None];roi=roi*(1-a)+np.array(col,np.float32)*a
                edge=cv2.GaussianBlur(edge.astype(np.float32),(0,0),1)[...,None];roi=roi*(1-edge)+np.array((18,16,24),np.float32)*edge
        s[RY0:RY1,RX0:RX1,:3]=np.clip(roi,0,255)
    ux0,ux1=U[0][0],U[-1][0];yb=min(U,key=lambda p:p[1])[1]-10
    x0,x1=(RX0,RX1) if k=='front' else (0,s.shape[1]);yt=330 if k=='front' else yb;ye=min(y1+5,s.shape[0])
    xs=np.arange(x0,x1);ys=np.arange(yt,ye)[:,None].astype(np.float32)
    u=interp(U,xs);u[(xs<ux0)|(xs>ux1)]=1e6
    if L is None:
        t=np.clip((xs-(ux0+ux1)/2)/((ux1-ux0)/2),-1,1);d=np.where(u<1e5,op*185*shout*(1-np.abs(t)**2.4),0)
        l=u;l2=u+d
    else:
        l=interp(L,xs);l=np.where(u<1e5,l,u);lo,hi={'cry':(.30,1.12),'angry':(.55,1.75),'laugh':(.40,1.05)}[k];sc=lo+(hi-lo)*op;d=np.where(u<1e5,(l-u)*(sc-1),0);l2=l+d
    d=d.astype(np.float32)
    # below lip: solve y=src+d*fall(src)
    src=ys-d
    for _ in range(4):src=ys-d*(1-ss((src-y0)/(y1-y0)))
    my=np.where(ys<=u,ys,src).astype(np.float32)
    if L is not None:
        ins=(ys>u)&(ys<l2);my=np.where(ins,u+(ys-u)*np.where(u<1e5,(l-u)/np.maximum(l2-u,1),1),my).astype(np.float32)
    mx=np.repeat(xs[None].astype(np.float32),len(ys),0);my=np.broadcast_to(my,mx.shape).copy()
    if k=='front' and brow:
        for bx,by,sg in((880,430,1),(1090,415,1)):
            g=np.exp(-(((mx-bx)/95)**2+((my-by)/70)**2));my+=(brow*34*g).astype(np.float32)
    out=cv2.remap(s,mx,my.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    if L is None and op>.03:
        X=xs-x0;ok=u<1e5;up=np.stack([X[ok],u[ok]-yt],1);dn=np.stack([X[ok],l2[ok]-yt],1)
        P=np.vstack([up,dn[::-1]]).astype(np.int32);m=np.zeros(out.shape[:2],np.uint8);cv2.fillPoly(m,[P],255,cv2.LINE_AA)
        o=out[...,:3].astype(np.float32);inn=np.zeros_like(o);inn[:]=(14,8,34)
        cxm=(ux0+ux1)/2-x0;bot=(l2[ok]-yt).max();dm=d.max()
        if dm>25:
            cv2.ellipse(inn,(int(cxm+5),int(bot+dm*.12)),(105,int(dm*.55)),0,0,360,(78,74,196),-1,cv2.LINE_AA);cv2.ellipse(inn,(int(cxm-10),int(bot+dm*.16)),(80,int(dm*.46)),0,0,360,(98,92,216),-1,cv2.LINE_AA)
            tp=up.copy();h=min(20,dm*.2);tt=np.clip((X[ok]-cxm)/110,-1,1);th=h*(1-np.abs(tt)**4);T=np.vstack([up,np.stack([up[:,0],up[:,1]+th],1)[::-1]]).astype(np.int32);cv2.fillPoly(inn,[T],(222,236,242),cv2.LINE_AA)
        a=m[...,None]/255.;o=o*(1-a)+inn*a
        o=np.ascontiguousarray(o.astype(np.uint8));cv2.polylines(o,[P],True,(16,14,26),7,cv2.LINE_AA);out[...,:3]=o
    s[yt:ye,x0:x1]=out
    return s
def place(frame,spr,cx,by,sc,rot=0,head=0,ear=0,tail=0,sx=1,sy=1,k=None,tint=None,anc=None,flip=False,bodyrot=0,shadow=0):
    """by = y of sprite anchor row (default bottom) on frame"""
    h,w=spr.shape[:2];ax,ay=anc or(w/2,h)
    sxx,syy=sc*sx,sc*sy
    if shadow:
        ov=np.zeros((H//4,W//4),np.float32);cv2.ellipse(ov,(int(cx/4),int((by-14*sc)/4)),(int(w*sc*.46/4),int(w*sc*.075/4)+1),0,0,360,1,-1);ov=cv2.resize(cv2.GaussianBlur(ov,(0,0),6),(W,H))[...,None]*shadow;frame*=1-ov
    c=max(sxx,syy);x0=max(0,int(cx-c*1.3*max(ax,w-ax)));x1=min(W,int(cx+c*1.3*max(ax,w-ax)));y0=max(0,int(by-syy*ay*1.12-40));y1=min(H,int(by+syy*(h-ay)*1.1+40))
    if x1<=x0 or y1<=y0:return
    gx,gy=np.meshgrid(np.arange(x0,x1,dtype=np.float32)-cx,np.arange(y0,y1,dtype=np.float32)-by)
    if rot:
        r=math.radians(rot);ca,sa=math.cos(r),math.sin(r);gx,gy=ca*gx+sa*gy,-sa*gx+ca*gy
    if flip:gx=-gx
    X=gx/sxx+ax;Y=gy/syy+ay
    if k in HEAD and head:
        px,py,a,b=HEAD[k];wt=1-ss((Y-a)/(b-a));th=np.radians(head)*wt;ca,sa=np.cos(th),np.sin(th);dx,dy=X-px,Y-py;X=px+ca*dx+sa*dy;Y=py-sa*dx+ca*dy
    if EARS.get(k) and ear:
        (ex,ey,_),(rx,_)=EARS[k];q=ss((ey-Y)/ey)*(X<ex);X=X+ear*q*ey*.16
        ew=(w-rx-(PADX if k in BUST else 0));q=ss((X-rx)/ew)*(1-ss((Y-(1100 if k=='front' else 820 if k in BUST else 420))/120));Y=Y+ear*q*ew*.22
    if k in TAIL and tail:
        tx,ty,sg=TAIL[k];q=ss((sg*(X-tx))/220)*(Y>ty-200);Y=Y+tail*q*70
    if sc<.55 and False:pass
    o=cv2.remap(spr,X.astype(np.float32),Y.astype(np.float32),cv2.INTER_LINEAR if sc>.5 else cv2.INTER_AREA if 0 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=(0,0,0,0)).astype(np.float32)
    al=o[...,3:]/255.;col=o[...,:3]
    if tint is not None:col=col*np.array(tint,np.float32)
    r=frame[y0:y1,x0:x1];r[:]=r*(1-al)+col*al
_mip={}
def mip(name,img,sc):
    if sc>=.55:return img,1.
    f=.5 if sc>=.28 else .25
    return cv2.resize(img,None,fx=f,fy=f,interpolation=cv2.INTER_AREA),f
def bgdraw(n,z,cx=.5,cy=.5,blur=0,dx=0,dy=0,rot=0):
    key=(n,blur)
    if key not in BG:BG[key]=cv2.GaussianBlur(getbg(n),(0,0),blur) if blur else getbg(n)
    b=BG[key];s=H/b.shape[0]*z;M=cv2.getRotationMatrix2D((cx*b.shape[1],cy*b.shape[0]),rot,s);M[0,2]+=W*cx-cx*b.shape[1]+dx;M[1,2]+=H*cy-cy*b.shape[0]+dy
    return cv2.warpAffine(b[...,:3],M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT).astype(np.float32)
_f={}
def font(i,s):
    if(i,s) not in _f:_f[i,s]=ImageFont.truetype(R+f'rubik-{i}.ttf',s)
    return _f[i,s]
CC={}
def caption(frame,text,age,y=1430):
    """*word* yellow ; ! prefix = shout ; ~ prefix = owner (blue)"""
    if text not in CC:
        big=text.startswith('!');own=text.startswith('~');t=text.lstrip('!~');lines=t.split('|');sz=112 if big else 80;ft=font('i' if big else 'n',sz)
        im=Image.new('RGBA',(W,420),(0,0,0,0));d=ImageDraw.Draw(im);yy=210-len(lines)*sz*1.12/2
        for ln in lines:
            pl=ln.replace('*','');sc=ft.getlength(pl);x=(W-sc)/2;on=False
            runs=[];
            for part in ln.split('*'):
                if part:runs.append((part,on))
                on=not on
            xx=x
            for p,o in runs:d.text((xx+0,yy+9),p,font=ft,fill=(15,10,20,255),stroke_width=15,stroke_fill=(15,10,20,255));d.text((xx,yy),p,font=ft,fill=(15,10,20,255),stroke_width=13,stroke_fill=(15,10,20,255));xx+=ft.getlength(p)
            xx=x
            for p,o in runs:d.text((xx,yy),p,font=ft,fill=(255,212,28,255) if (o or big) else (130,215,255,255) if own else (255,255,255,255));xx+=ft.getlength(p)
            yy+=sz*1.12
        if big:im=im.rotate(3,resample=Image.BICUBIC)
        a=np.array(im).astype(np.float32);CC[text]=np.dstack([a[...,2],a[...,1],a[...,0],a[...,3]])
        assert max(ft.getlength(l.replace('*','')) for l in lines)<W-60,text
    a=CC[text];p=min(1,age/.13);z=.7+.3*(1+.18*math.sin(p*math.pi))*ss(p) if p<1 else 1
    M=cv2.getRotationMatrix2D((W/2,210),0,float(z));a=cv2.warpAffine(a,M,(W,420));al=a[...,3:]/255.;r=frame[y-210:y+210];r[:]=r*(1-al)+a[...,:3]*al
def heart(frame,x,y,s,rot):
    t=np.linspace(0,2*math.pi,18,endpoint=False);px=16*np.sin(t)**3;py=-(13*np.cos(t)-5*np.cos(2*t)-2*np.cos(3*t)-np.cos(4*t));c,q=math.cos(rot),math.sin(rot)
    P=np.stack([x+s*(c*px-q*py),y+s*(q*px+c*py)],1).astype(np.int32);cv2.fillPoly(frame,[P],(70,60,230),cv2.LINE_AA)
    cv2.fillPoly(frame,[np.array([P[0],P[1],P[2],P[3],[int(x),int(y)]])],(110,100,250),cv2.LINE_AA)
VG=None
def finish(fr):
    global VG
    if VG is None:
        y,x=np.mgrid[:H,:W];VG=(1-.28*np.clip(np.hypot((x-W/2)/W,(y-H/2)/H*.85)*1.45-.35,0,1)**1.5)[...,None].astype(np.float32)
    return np.clip(fr*VG,0,255).astype(np.uint8)
