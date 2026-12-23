from anim import *
# shot: name, dur source (file,in,out), pre, post, captions[(src_t,text)], draw fn
S=[]
def shot(src=None,pre=0,post=0,dur=None,caps=(),sfx=()):
    def d(fn):S.append(dict(fn=fn,src=src,pre=pre,post=post,dur=dur or src[2]-src[1]+pre+post,caps=caps,sfx=sfx));return fn
    return d
def pop(t,a=.06):return a*math.exp(-t*9)*math.cos(t*30)
def dogf(fr,k,cx,by,sc,c,anc=None,look=(0,0),pup=1,brow=0,shout=1,tint=None,head=None,flip=False,shadow=0,hop=0,op=None,rot=0):
    if k in BUST:anc=(anc[0]+PADX,anc[1])
    t,o=c['t'],c['o'] if op is None else op;T=c['T'];sp=face(k,o,look,pup,brow,c['bl'],shout)
    if k in('happy','side','back'):sp=SP[k]
    sp2,f=mip(k,sp,sc)
    hd=(1.6*math.sin(T*2.3)+2.6*(o-.3)*math.sin(T*5.1)) if head is None else head
    ear=.35*math.sin(T*3.1)+.9*(c['o']-c['op'])+1.2*math.exp(-t*6)*math.cos(t*18)
    p=pop(t);br=.006*math.sin(T*2.6)
    # work in full-res coords: wrap mip
    if f!=1:sp2=(sp2,f)
    pl(fr,sp2,cx,by-hop,sc,k,sx=1-p*.7-br+.012*o,sy=1+p+br+.012*o,head=hd,ear=ear,tail=math.sin(T*(14 if k in('happy','laugh') else 4)),tint=tint,anc=anc,flip=flip,shadow=shadow,rot=rot)
def pl(fr,sp,cx,by,sc,k,**a):
    if isinstance(sp,tuple):sp,f=sp;sp=cv2.resize(sp,(SP[k].shape[1],SP[k].shape[0]),interpolation=cv2.INTER_LINEAR)
    place(fr,sp,cx,by,sc,k=k,**a)
def prop(fr,n,cx,cy,sc,rot=0,tint=None):
    p=getbg(n);h,w=p.shape[:2];place(fr,p,cx,cy,sc,rot=rot,anc=(w/2,h/2),tint=tint)
ST=(.92,.86,1.0);DU=(.86,.86,1.0)
z=lambda c,a,b:a+(b-a)*ss(c['t']/c['d'])
FH=(1080,900) # front face anchor
@shot(('dog1',.22,2.55),caps=[(.32,'Gente...'),(1.5,'ele foi *embora.*')])
def s1(c):
    fr=bgdraw('living',z(c,1.25,1.4),.6,.6,5);dogf(fr,'front',520,820,z(c,.86,.95),c,anc=FH,brow=1,look=(0,-6),pup=1.08);return fr
@shot(('dog1',2.8,5.35),caps=[(4.08,'!FOI EMBORA!')])
def s2(c):
    fr=bgdraw('living',z(c,1.5,1.65),.6,.6,6);sh=8*c['o'];dogf(fr,'cry',560+sh*math.sin(c['T']*50),900,z(c,1.02,1.16),c,anc=(440,700))
    for i in range(7):
        q=(c['T']*1.3+i*.37)%1;s=-1 if i%2 else 1;x=560+s*(230+260*q+20*i);y=760-260*math.sin(q*3)+520*q*q;cv2.ellipse(fr,(int(x),int(y)),(9,15),s*25,0,360,(235,205,140),-1,cv2.LINE_AA)
    return fr
@shot(('dog1',5.95,8.44),caps=[(5.98,'Pegou a *chave,*'),(7.18,'olhou no meu *olho,*')])
def s3(c):
    fr=bgdraw('dono_wave',z(c,1.0,1.13),.55,.4,0);dogf(fr,'back',330,2090,.80,c,head=4+2*math.sin(c['T']*3),op=0);return fr
@shot(('dog1',8.46,10.86),post=.0,caps=[(8.46,'e disse:'),(9.46,'*“Já volto”.*')])
def s4(c):
    fr=bgdraw('stage',z(c,1.35,1.42),.5,.55,3);dogf(fr,'front',560,930,z(c,.80,.88),c,anc=FH,brow=-1,look=(-22,4) if c['t']>1 else (0,0),pup=.85,tint=ST);prop(fr,'mic',800,1560,1.5,tint=ST);return fr
@shot(('dog1',10.88,13.5),caps=[(10.94,'!JÁ VOLTO!'),(11.95,'É o que|*TODOS* dizem!')])
def s5(c):
    k=1.25 if c['t']<1.05 else 1.08;fr=bgdraw('stage',1.7,.5,.5,5,dx=10*c['o']*math.sin(c['T']*60));dogf(fr,'angry',530+10*c['o']*math.sin(c['T']*47),860,k+.05*c['o'],c,anc=(530,720),tint=ST);return fr
@shot(('dog1',13.95,16.66),caps=[(13.98,'*SETE* anos juntos!'),(15.62,'!SETE!')])
def s6(c):
    a=c['t']>1.62;fr=bgdraw('stage',1.0 if not a else 1.5,.5,.6,0 if not a else 4)
    if not a:dogf(fr,'front',540,1660,.42,c,brow=1,shout=1.25,tint=ST,shadow=.5);prop(fr,'mic',760,1420,.92,tint=ST)
    else:dogf(fr,'front',540,900,1.02,c,anc=FH,pup=.55,brow=1,shout=1.3,tint=ST)
    return fr
@shot(('dog1',16.68,19.58),post=1.0,caps=[(16.7,'Em anos de *cachorro.*'),(18.5,'Foi *um.*')],sfx=[('laugh',2.75,5.0)])
def s7(c):
    fr=bgdraw('stage',1.35,.5,.55,3);lk=(-30,2) if c['t']<1.8 else (26,2) if c['t']>2.95 else (0,0);dogf(fr,'front',540,960,.80,c,anc=FH,look=lk,brow=.6,pup=.95,tint=ST,shout=.75);prop(fr,'mic',800,1570,1.5,tint=ST);return fr
@shot(dur=2.35,caps=[(.15,'![AUUUUUUU!]')],sfx=[('howl',.05,1.0)])
def s8(c):
    fr=bgdraw('window',z(c,1.0,1.12),.5,.45);dogf(fr,'back',540,1690,.62,c,head=-7*math.sin(min(1,c['t']/.4)*1.57)+.8*math.sin(c['T']*22),tint=DU,shadow=.5,op=0);return fr
@shot(('dog1',19.6,23.0),caps=[(20.35,'O *chinelo...*'),(21.58,'ainda tem|o cheiro *dele.*')])
def s9(c):
    fr=bgdraw('chinelo_bg',z(c,1.2,1.3),.5,.5,5);dogf(fr,'cry',560,860,z(c,.92,1.02),c,anc=(440,700));r=z(c,0,1);prop(fr,'chinelo',500,1690-40*r,1.25,rot=-12+3*math.sin(c['T']*3));return fr
@shot(('dog1',23.38,25.65),caps=[(24.5,'Mas eu *segui*|em frente.')])
def s10(c):
    fr=bgdraw('jantar',z(c,1.25,1.3),.5,.5,4);dogf(fr,'front',540,900,z(c,.74,.80),c,anc=FH,brow=-.5,look=(0,0),tint=DU,shout=.8);prop(fr,'mesa',540,1570,1.8,tint=DU);return fr
@shot(('dog1',25.85,27.5),caps=[(25.88,'Essa é a|*Almofada.*')])
def s11(c):
    fr=bgdraw('jantar',z(c,1.5,1.75),.5,.45,5);b=pop(c['t'],.1);prop(fr,'almofada',540,820,z(c,1.15,1.3)*(1+b),rot=2*math.sin(c['T']*2),tint=DU);return fr
@shot(('dog1',27.52,28.85),post=.35,caps=[(27.55,'A gente tá|se *conhecendo.*')])
def s12(c):
    fr=bgdraw('jantar',1.0,.5,.5,2);prop(fr,'almofada',835,1240,.76,rot=5*math.sin(c['T']*1.8),tint=DU);dogf(fr,'front',310,1930,.52,c,look=(28,2) if c['t']>1.0 else (0,0),brow=.3,tint=DU,shout=1);prop(fr,'mesa',540,1600,1.72,tint=DU);return fr
@shot(dur=1.55,caps=[(.2,'![CLEC!]')],sfx=[('door',.05,3.0)])
def s13(c):
    fr=bgdraw('jantar',1.45,.5,.5,4);a=c['t']>.6
    if not a:dogf(fr,'front',540,900,.9,c,anc=FH,pup=.5,look=(-20,0),tint=DU,op=0)
    else:dogf(fr,'side',560,900,1.35,c,anc=(420,420),head=0,tint=DU,op=0)
    return fr
@shot(('dono',.3,2.75),caps=[(.32,'~Pingado...'),(1.25,'~eu só fui|levar o *lixo.*')])
def s14(c):
    m='dono_close' if c['o']>.18 and int(c['T']*9)%3 else 'dono_shut';return bgdraw(m,z(c,1.02,1.1),.5,.35,rot=.8*math.sin(c['T']*2))
@shot(('dog1',29.22,32.2),caps=[(29.8,'Você levou|o *LIXO*'),(30.98,'pra *passear...*')])
def s15(c):
    fr=bgdraw('living',1.4,.6,.6,5);dogf(fr,'front',540,880,z(c,.84,1.04),c,anc=FH,pup=.6,brow=1,look=(0,-4),shout=.9);return fr
@shot(('dog1',32.2,33.2),post=.1,caps=[(32.22,'!E EU NÃO?!')])
def s16(c):
    fr=bgdraw('living',1.9,.6,.55,8,dx=12*math.sin(c['T']*60)*c['o']);dogf(fr,'angry',540+12*c['o']*math.sin(c['T']*50),900,1.3+.12*ss(c['t']/.2),c,anc=(530,740));return fr
@shot(('dono',4.35,6.32),post=.45,caps=[(4.38,'~Foram *quarenta*|segundos.')])
def s17(c):
    m='dono_close' if c['o']>.18 and int(c['T']*9)%3 else 'dono_shut';return bgdraw(m,z(c,1.5,1.62),.48,.27)
@shot(('dog1',33.5,34.62),caps=[(33.6,'!VOCÊ|VOLTOU!')])
def s18(c):
    fr=bgdraw('living',1.5,.6,.6,5);dogf(fr,'laugh',560,930,1.12+.05*math.sin(c['T']*16),c,anc=(430,720),hop=30*abs(math.sin(c['T']*9)));return fr
@shot(('dog1',34.62,36.95),caps=[(34.7,'Eu te *amo!*'),(35.58,'Te *AMO!*'),(36.22,'!TE AMO!')])
def s19(c):
    if c['t']<.95:
        fr=bgdraw('door_open',1.12,.5,.5,0);dogf(fr,'happy',620-60*math.sin(c['T']*5),1720,.62,c,hop=130*abs(math.sin(c['T']*7)),flip=int(c['T']*2.2)%2==0,op=0,shadow=.45)
    else:fr=bgdraw('living',1.5,.6,.6,5);dogf(fr,'laugh',540,930,1.05+.1*ss((c['t']-.95)/1.3),c,anc=(430,720),hop=36*abs(math.sin(c['T']*9)),rot=5*math.sin(c['T']*8))
    for i in range(9):
        q=(c['t']*.8+i*.23)%1;heart(fr,120+(i*337)%860+30*math.sin(q*6+i),1500-1250*q,(2.2+(i%3))*min(1,q*6)*(1-q*.4),.3*math.sin(i+q*4))
    return fr
@shot(('dog1',37.4,39.4),post=.35,caps=[(37.44,'Almofada...'),(38.6,'*acabou.*')])
def s20(c):
    fr=bgdraw('living',1.15,.6,.6,3);f=ss((c['t']-1.9)/.3);prop(fr,'almofada',835,1330+90*f*f,.72,rot=4+70*f);dogf(fr,'front',370,1880,.52,c,shadow=.4,look=(30,8),brow=.8,shout=.7);return fr
@shot(dur=1.25,caps=[(.18,'![BLAM!]')],sfx=[('slam',.12,1.1)])
def s21(c):
    k=math.exp(-max(0,c['t']-.15)*7)*(c['t']>.15);fr=bgdraw('banheiro',1.06+.03*k,.5,.5,dx=26*k*math.sin(c['T']*70),dy=18*k*math.cos(c['T']*80));dogf(fr,'back',540,1720,.55,c,head=2,shadow=.45,op=0,hop=60*k);return fr
@shot(('dog1',39.9,42.75),caps=[(40.6,'Gente...'),(41.55,'ele entrou|no *banheiro.*')])
def s22(c):
    fr=bgdraw('banheiro',z(c,1.5,1.6),.5,.45,5);dogf(fr,'front',540,840,z(c,.86,.98),c,anc=FH,brow=1,pup=.7,look=(-24,0) if c['t']<.7 else (0,0));return fr
@shot(('dog1',42.98,45.36),post=.12,caps=[(43.8,'!FOI EMBORA'),(44.45,'!DE NOVO!')])
def s23(c):
    fr=bgdraw('banheiro',1.6+.4*ss((c['t']-.8)/.3),.5,.45,6,dx=9*c['o']*math.sin(c['T']*55));dogf(fr,'cry',550+9*c['o']*math.sin(c['T']*48),900,1.02+.45*ss((c['t']-.75)/1.5),c,anc=(400,800))
    for i in range(8):
        q=(c['T']*1.3+i*.33)%1;s=-1 if i%2 else 1;x=550+s*(260+240*q+15*i);y=700-240*math.sin(q*3)+560*q*q;cv2.ellipse(fr,(int(x),int(y)),(10,17),s*25,0,360,(235,205,140),-1,cv2.LINE_AA)
    return fr
t0=0
for s in S:s['n']=round(s['dur']*FPS);s['f0']=t0;t0+=s['n']
TOTAL=t0
def render(F):
    for i,s in enumerate(S):
        if s['f0']<=F<s['f0']+s['n']:break
    t=(F-s['f0'])/FPS;src=s['src']
    def o(tt):
        if not src or tt<s['pre'] or tt-s['pre']>src[2]-src[1]:return 0.
        e=EN[src[0]];j=int((src[1]+tt-s['pre'])*FPS);return float(e[min(max(j,0),len(e)-1)])
    bl={40:.5,41:1.12,42:1.12,43:1.12,44:.5}.get(F%83,0)
    c=dict(t=t,T=F/FPS,d=s['dur'],o=o(t),op=o(t-.1),bl=bl)
    fr=s['fn'](c);cap=None
    for tt,x in s['caps']:
        q=tt-(src[1] if src else 0)+s['pre']
        if t>=q:cap=(x,t-q)
    if cap:caption(fr,*cap)
    return finish(fr)
def mix():
    sr=48000;n=int(TOTAL/FPS*sr);v=np.zeros(n+sr);fx=np.zeros(n+sr)
    def put(b,a,at,g):
        i=int(at*sr);b[i:i+len(a)]+=a[:len(b)-i]*g
    for s in S:
        at=s['f0']/FPS
        if s['src']:
            k,a,b=s['src'];x=A[k][int(a*sr):int(b*sr)].copy();f=int(.012*sr);x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f);put(v,x,at+s['pre'],1.0 if k!='dono' else 1.75)
        for k,o,g in s['sfx']:put(fx,A[k],at+o,g)
    m=np.zeros(n+sr);mu=A['music'];m[:min(len(mu),n)]=mu[:n]
    if len(mu)<n:
        x=int(.8*sr);st=len(mu)-x;m[st:st+x]*=np.linspace(1,0,x);r=mu[:n-st].copy();r[:x]*=np.linspace(0,1,x);m[st:st+len(r)]+=r
    e=np.sqrt(np.convolve(v**2+fx**2,np.ones(9600)/9600,'same'));duck=1-.62*np.clip(e/.06,0,1);m*=.24*duck
    o=np.clip(v*.95+fx*.8+m,-4,4)[:n]
    p=subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','1','-i','-','-af','loudnorm=I=-14:TP=-1.5:LRA=9,volume=2.6dB,alimiter=limit=0.84:level=0','-ar','48000','-ac','2',R+'mix.wav'],input=o.astype(np.float32).tobytes())
if __name__=='__main__':
    m=sys.argv[1]
    if m=='info':print(TOTAL,TOTAL/FPS)
    if m=='mix':mix()
    if m=='sheet':
        r=[]
        lo,hi=int(sys.argv[2]),int(sys.argv[3])
        for s in S[lo:hi]:
            for q in(.35,.8):r.append(cv2.resize(render(s['f0']+int(s['n']*q)),(270,480),interpolation=cv2.INTER_AREA))
        cv2.imwrite(sys.argv[4],np.hstack(r))
    if m=='part':
        a,b,out=int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
        p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-preset','fast','-crf','17','-pix_fmt','yuv420p','-threads','1',out],stdin=subprocess.PIPE)
        for F in range(a,b):p.stdin.write(render(F).tobytes())
        p.stdin.close();p.wait()
