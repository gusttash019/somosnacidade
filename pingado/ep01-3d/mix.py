import numpy as np,subprocess,json,re
sr=48000;A='../ep/aud/';txt=open('shots.js').read()
def L(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
S=[];t=0
for m in re.finditer(r'^sh\(([\d.]+),(\{.*?\}),\w+=>',txt,re.M):
    n=int(np.floor(float(m[1])*30+.5));o=m[2];src=re.search(r"src:\['(\w+)',([\d.]+),([\d.]+)\]",o);fx=re.search(r'sfx:(\[.*?\]\]|\[\])',o)
    S.append(dict(t0=t,d=n/30,src=src and (src[1],float(src[2]),float(src[3])),sfx=json.loads(re.sub(r'(?<![\d.])\.(\d)',r'0.\1',fx[1].replace("'",'"'))) if fx else [],set=re.search(r"light:'(\w+)'",o)[1]));t+=n/30
N=int(t*sr);print(len(S),t);v=np.zeros(N+sr*4);x=np.zeros(N+sr*4);rng=np.random.default_rng(1)
def put(b,a,t,g):i=int(t*sr);n=min(len(a),len(b)-i);b[i:i+n]+=a[:n]*g
def cut(a,p,q):
    y=a[int(p*sr):int(q*sr)].copy();f=480;y[:f]*=np.linspace(0,1,f);y[-f:]*=np.linspace(1,0,f);return y
def thud(f=90,d=.12,n=.3):
    t=np.arange(int(d*3*sr))/sr;return np.sin(2*np.pi*(f*t+f*.03*(1-np.exp(-t*40))))*np.exp(-t/d*2.2)*.8+rng.normal(0,1,len(t))*np.exp(-t/d*9)*n*.3
def noise(d,lo,hi,p=1.2):
    n=int(d*sr);F=np.fft.rfft(rng.normal(0,1,n));f=np.fft.rfftfreq(n,1/sr);F[(f<lo)|(f>hi)]=0;y=np.fft.irfft(F,n);return y/np.abs(y).max()*np.sin(np.linspace(0,np.pi,n))**p
def boing(f0,f1,d):
    t=np.arange(int(d*sr))/sr;f=np.linspace(f0,f1,len(t));return np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-t/d*2.5)
def ping(f,d,g=1):
    t=np.arange(int(d*sr))/sr;return g*(np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*2.76*t))*np.exp(-t/d*5)
def seq(L,total):
    b=np.zeros(int(total*sr))
    for t0,a,g in L:put(b,a,t0,g)
    return b
def lp(a,n):return np.convolve(a,np.ones(n)/n,'same')
SF=dict(
 keys=seq([(i*.055+rng.random()*.02,ping(2600+rng.random()*2600,.12),.10) for i in range(12)],1.2),
 whoosh=noise(.34,350,2600)*.22, sting=seq([(0,np.sign(boing(196,196,.5))*.5+np.sign(boing(277,277,.5))*.5,.12),(0,thud(70,.2,.3),.5)],.9),
 boom=thud(60,.35,.3), stomp=thud(75,.13,.5), boing=boing(260,640,.32)*.35,
 drum=seq([(0,thud(170,.06,1),.6),(.13,thud(130,.07,1),.6),(.27,thud(80,.1,.4),.7),(.27,noise(.55,4000,12000,.35)*np.exp(-np.linspace(0,5,int(.55*sr))),.5)],1),
 click=noise(.03,1500,6000)*.3, sniff=noise(.17,1200,5200)*.35, clink=ping(3100,.35)*.16+ping(4350,.35)*.08,
 harp=seq([(i*.055,ping(f,.6),.07) for i,f in enumerate([523,659,784,988,1175,1319,1568])],1.2), poof=seq([(0,thud(95,.10,.2),.6),(0,noise(.25,200,1800),.4)],.36),
 key1=seq([(0,noise(.03,2000,7000),.35),(.09,noise(.03,1500,6000),.35),(.30,thud(260,.03,.8),.7),(.31,ping(1900,.1),.10)],.7), step=thud(110,.07,.3),
 pads=seq([(i*.075,thud(165,.04,.5),.33) for i in range(9)],.9), thud=thud(64,.2,.6), scratch=seq([(i*.0685,noise(.055,1800,6500),.17) for i in range(27)],2.1),
 flush=noise(1.75,180,3200,.6)*.40)
for k,f in dict(howl='howl',laugh='laugh',slam='slam',door='door').items():SF[k]=L(A+f+'.mp3')
dog,do,ja=L(A+'dog1.mp3'),L(A+'dono.mp3'),L('dono.mp3');rm=lambda a:np.sqrt((a[np.abs(a)>.02]**2).mean());gd=rm(dog)/rm(do)*.95
# abertura = mix aprovado do teste (mesmos eventos)
put(v,ja,.25,rm(dog)/rm(ja)*.95);put(v,cut(dog,.22,2.6),2.62,1);put(v,cut(dog,3.46,5.2),7.02,1.1)
for q in np.arange(.4,1.9,.4):put(x,thud(110,.07,.25),q,.35)
put(x,SF['slam'],2.08,.9)
for q in(2.68,2.8,2.95,3.08):put(x,thud(180,.03,.5),q,.16)
q=5.03
while q<5.42:put(x,thud(200,.03,.6),q,.22);q+=.055
while q<6.8:
    if not 5.93<q<6.3:put(x,thud(150,.045,.5),q,.32);put(x,thud(170,.04,.5),q+.05,.22)
    q+=.152
put(x,boing(260,620,.28),5.9,.16);put(x,noise(.3,400,3000),5.92,.10);put(x,thud(85,.12,.4),6.32,.5);put(x,thud(58,.25,.8),6.97,1.);put(x,SF['slam'],6.95,.45)
for i in range(18):put(x,noise(.055,1800,6500),7.22+i*.0685,.13)
put(x,boing(520,150,.62),8.78,.13);put(x,noise(.6,700,2500),8.76,.09);put(x,thud(60,.24,.8),9.77,1.);put(x,thud(90,.1,.4),9.95,.35)
for s in S[1:]:
    if s['src']:
        n,a,b=s['src'];put(v,cut(dog if n=='dog' else do,a,min(b,a+s['d'])),s['t0'],1 if n=='dog' else gd)
    for k,at,g in s['sfx']:
        a=SF[k];mx=s['d']-at+(.5 if k in('howl','laugh') else .25)
        if k in('howl','laugh','door','slam'):
            if len(a)>mx*sr:a=a[:int(mx*sr)].copy();f=int(.25*sr);a[-f:]*=np.linspace(1,0,f)
        put(x,a,s['t0']+at,g)
mu=L(A+'music.mp3');M=np.zeros(N+sr*4);need=N/sr
a=mu[int(.2*sr):int(54.*sr)];put(M,a,0,1);xf=int(.6*sr);st=int((len(a)-xf));b=mu[int(6*sr):int(6*sr)+N-st+sr].copy();b[:xf]*=np.linspace(0,1,xf);M[st:st+xf]*=np.linspace(1,0,xf);put(M,b,st/sr,1)
g=np.ones(N+sr*4);amb=dict(night=.35,late=.55,dinner=1.0,dawn=.25,stage=.8,day=1,bath=.9,flash=.9)
for s in S:g[int(s['t0']*sr):int((s['t0']+s['d'])*sr)]=amb[s['set']]
ld=S[16]['t0'];g[int(S[14]['t0']*sr):int(ld*sr)]=.35  # silencio comico
c=np.convolve(g[::480],np.ones(12)/12,'same');g=np.interp(np.arange(len(g)),np.arange(len(c))*480,c)
e=np.sqrt(np.convolve((v**2+x**2*.3)[::48],np.ones(200)/200,'same'));e=np.interp(np.arange(len(v)),np.arange(len(e))*48,e)
o=(v*.95+x*.6+M*.24*g*(1-.6*np.clip(e/.06,0,1)))[:N];o[-int(.3*sr):]*=np.linspace(1,0,int(.3*sr))
o.astype(np.float32).tofile('mix.f32')
