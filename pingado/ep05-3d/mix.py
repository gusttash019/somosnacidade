import numpy as np,subprocess,json,re
sr=48000;A='aud/';txt=open('shots.js').read()
def L(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
S=[];t=0
for m in re.finditer(r'^sh\(([\d.]+),(\{.*?\}),\w+=>',txt,re.M):
    n=int(np.floor(float(m[1])*30+.5));o=m[2];src=re.search(r"src:\['(\w+)',([\d.]+),([\d.]+),?([\d.]*)\]",o);fx=re.search(r'sfx:(\[.*?\]\]|\[\])',o)
    S.append(dict(t0=t,d=n/30,src=src and (src[1],float(src[2]),float(src[3]),float(src[4] or 0)),sfx=json.loads(re.sub(r'(?<![\d.])\.(\d)',r'0.\1',fx[1].replace("'",'"'))) if fx else [],set=re.search(r"light:'(\w+)'",o)[1]));t+=n/30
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

def gl(f0,f1,d,h=.0):
    t=np.arange(int(d*sr))/sr;f=np.linspace(f0,f1,len(t));return np.sin(2*np.pi*np.cumsum(f)/sr)*np.sin(np.linspace(0,np.pi,len(t)))**.6
def mch():
    b=np.zeros(int(.6*sr))
    for q in(0,.17,.34):put(b,noise(.09,500,4200,.7)*.5+0,q,1);put(b,thud(140,.04,.8),q+.02,.35)
    return b
def slp():
    d=.72;n=int(d*sr);t=np.linspace(0,1,n);o=np.zeros(n);w=rng.normal(0,1,n)
    for a,b2,f in((0,.35,900),(.25,.65,1500),(.55,1,2600)):
        y=noise(d*(b2-a),f*.6,f*1.7,.8);i=int(a*n);o[i:i+len(y)]+=y[:n-i]*(.6+.4*np.sin(np.arange(len(y[:n-i]))/sr*2*np.pi*38))
    return o*.55+gl(260,900,d)[:n]*.10
SF.update(
 gulp=seq([(0,gl(330,130,.16),.8),(.13,gl(120,260,.10),.5),(.02,thud(90,.06,.3),.4)],.4), munch=mch(), slurp=slp(),
 crash=seq([(0,noise(.12,1500,9000,.3),.7),(0,thud(150,.06,.8),.5)]+[(.05+i*.05+rng.random()*.03,ping(1800+rng.random()*3000,.22),.16) for i in range(9)],.8),
 creak=gl(420,560,.5)*(.5+.5*np.sign(np.sin(np.arange(int(.5*sr))/sr*2*np.pi*31)))*.12, drip=ping(1500,.12)*.3, plim=seq([(0,ping(2350,.9),.30),(0,ping(3520,.7),.14)],.9),
 cricket=seq([(q+i*.028,ping(4300,.03),.16) for q in(0,.42,.84) for i in range(5)],1.2),
 proj=seq([(i*.042,noise(.018,900,5000),.10) for i in range(44)],1.9), squeak=gl(900,1350,.13)*.16,
 gavel=seq([(0,thud(240,.05,.9),.9),(0,noise(.03,900,5000),.4),(.03,thud(120,.08,.4),.5)],.4),
 rise=gl(320,860,.9)*.16)
_t=np.arange(int(1.1*sr))/sr;SF['gasp']=sum(np.sin(2*np.pi*np.cumsum(f*(1+.12*np.sin(np.pi*np.clip(_t/.9,0,1))))/sr+.5*np.sin(2*np.pi*5*_t))*g for f,g in((np.full(len(_t),q),.10) for q in(196,233,262,311,349,392,466)))*np.sin(np.pi*np.clip(_t/1.1,0,1))**.7*.75+noise(1.1,400,1800)*.10

T_=lambda d:np.arange(int(d*sr))/sr
def fade(y,a=.02,b=.2):
    y=y.copy();i,j=int(a*sr),int(b*sr);y[:i]*=np.linspace(0,1,i);y[-j:]*=np.linspace(1,0,j);return y
_b=T_(.62);_f=np.interp(_b,[0,.12,.4,.62],[70,105,92,58]);_p=2*np.pi*np.cumsum(_f)/sr;SF['burp']=fade(np.tanh(2.6*sum(np.sin(_p*h+h)*(1/h**.6)*(1.7 if 4<=h<=9 else .6) for h in range(1,22))*.35*(.62+.38*np.sign(np.sin(2*np.pi*34*_b+2*np.sin(_b*40)))))*.42+noise(.62,250,1600,.5)*.12,.02,.12)
_s=T_(1.7);SF['snore']=(noise(.8,90,700,.8)*.8*(.55+.45*np.sin(2*np.pi*27*T_(.8))));SF['snore']=seq([(0,SF['snore'],.45),(.95,gl(700,980,.6),.07)],1.7)
SF['bird']=seq([(q+i*.11,gl(2600+300*i,3400-200*i,.08),.07) for q in(0,.7,1.3) for i in range(3)],1.8)
SF['rain']=fade(noise(4.3,900,9000,.01)*.16+noise(4.3,200,900,.01)*.05,.1,.5)
_h=T_(1.9);SF['thunder']=(noise(1.9,30,220,.01)*1.1*np.exp(-_h*1.6)*(1+.5*np.sin(2*np.pi*5*_h))+np.pad(noise(.16,300,4000,.4)*.35,(0,len(_h)-int(.16*sr))))*.9
def pno(f,d=1.9):
    t=T_(d);return sum(np.sin(2*np.pi*f*h*t*(1+.0004*h*h))*g for h,g in((1,1),(2,.45),(3,.22),(4,.12)))*np.exp(-t*2.0)*np.minimum(1,t/.004)
SF['piano']=seq([(i*.42,pno(f),.12) for i,f in enumerate((220,261.6,329.6,440,415.3,329.6,246.9,220))]+[(0,pno(110,3),.12),(1.68,pno(82.4,3),.12)],4.4)
_c=T_(2.7);SF['choir']=fade(sum(np.sin(2*np.pi*f*dt*_c+(5+n)*.12*np.sin(2*np.pi*(4.6+.3*n)*_c)) for n,(f,dt) in enumerate([(f,dt) for f in(261.6,329.6,392,523.3,659.3) for dt in(.997,1.003)]))*.045*np.minimum(1,_c/.9)+noise(2.7,700,2200,.6)*.03,.3,.5)
SF['heart']=seq([(0,thud(52,.10,.05),.9),(.20,thud(46,.11,.05),.7)],.6)
SF['splash']=seq([(0,noise(.9,350,7000,.35)*np.exp(-T_(.9)*4.5),.9),(0,thud(70,.16,.4),.7)]+[(.25+i*.06+rng.random()*.04,gl(500+rng.random()*700,1100+rng.random()*900,.06),.12) for i in range(9)],1.1)
SF['slide']=gl(900,280,.5)*.16+noise(.5,1500,5000,.8)*.06
def bl(n,d,g,sp):return seq([(i*sp+rng.random()*.012,ping(2900+500*(k%3)+rng.random()*300,.22),g) for i in range(n) for k in range(3)],d)
SF['bells']=bl(10,2.4,.05,.21);SF['jing']=bl(4,.7,.055,.075)
SF['boots']=seq([(0,thud(85,.12,.6),1),(.04,thud(120,.06,.8),.5),(.10,bl(2,.4,.04,.07),1)],.6);SF['tip']=seq([(i*.23,gl(500+90*(i%2),620+90*(i%2),.07),.22) for i in range(4)],1)
SF['wag']=seq([(i*.115,thud(150,.05,.5),.45) for i in range(6)],.8);SF['rip']=noise(.34,900,9000,.5)*(.45+.55*np.abs(np.sin(2*np.pi*31*T_(.34))))*.55
SF['pop']=gl(260,900,.09)*.6;SF['pwoff']=gl(520,60,.7)*.30;SF['slow']=gl(210,70,1.7)*.35+noise(1.7,80,500,.8)*.25
SF['key']=seq([(0,thud(240,.03,.9),.8),(.0,noise(.03,2000,8000),.5),(.05,gl(110,120,.5),.12)],.6)
dog,do=L(A+'dog.wav'),L(A+'dono.wav');rm=lambda a:np.sqrt((a[np.abs(a)>.02]**2).mean());gd=rm(dog)/rm(do)*.95
for s in S:
    if s['src']:
        n,a,b,of=s['src'];put(v,cut(dog if n=='dog' else do,a,min(b,a+s['d']-of)),s['t0']+of,1 if n=='dog' else gd)
    for k,at,g in s['sfx']:
        a=SF[k];mx=s['d']-at+(.5 if k=='laugh' else .3)
        if len(a)>mx*sr:
            if len(a)>mx*sr:a=a[:int(mx*sr)].copy();f=int(.25*sr);a[-f:]*=np.linspace(1,0,f)
        put(x,a,s['t0']+at,g)
mu=L(A+'music.mp3');M=np.zeros(N+sr*4);need=N/sr
a=mu[:min(len(mu),N+sr*4)].copy();put(M,a,0,1)
g=np.ones(N+sr*4);amb=dict(kit=1.0,und=.8,dk=.55)
for s in S:g[int(s['t0']*sr):int((s['t0']+s['d'])*sr)]=amb[s['set']]
for q in(14,20,22,25):g[int(S[q-1]['t0']*sr):int((S[q-1]['t0']+S[q-1]['d'])*sr)]=.12
c=np.convolve(g[::480],np.ones(12)/12,'same');g=np.interp(np.arange(len(g)),np.arange(len(c))*480,c)
e=np.sqrt(np.convolve((v**2+x**2*.3)[::48],np.ones(200)/200,'same'));e=np.interp(np.arange(len(v)),np.arange(len(e))*48,e)
o=(v*.95+x*.6+M*.24*g*(1-.6*np.clip(e/.06,0,1)))[:N];o[-int(.3*sr):]*=np.linspace(1,0,int(.3*sr))
o.astype(np.float32).tofile('mix.f32')
