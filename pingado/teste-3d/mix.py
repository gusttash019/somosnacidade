import numpy as np,subprocess
sr=48000;N=12*sr;A='../ep/aud/'
def L(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
v=np.zeros(N+sr*3);x=np.zeros(N+sr*3);rng=np.random.default_rng(1)
def put(b,a,t,g):i=int(t*sr);n=min(len(a),len(b)-i);b[i:i+n]+=a[:n]*g
def cut(a,p,q):
    y=a[int(p*sr):int(q*sr)].copy();f=600;y[:f]*=np.linspace(0,1,f);y[-f:]*=np.linspace(1,0,f);return y
def thud(f=90,d=.12,n=.3):
    t=np.arange(int(d*3*sr))/sr;return np.sin(2*np.pi*(f*t+f*.03*(1-np.exp(-t*40))))*np.exp(-t/d*2.2)*.8+rng.normal(0,1,len(t))*np.exp(-t/d*9)*n*.3
def noise(d,lo,hi):
    n=int(d*sr);F=np.fft.rfft(rng.normal(0,1,n));f=np.fft.rfftfreq(n,1/sr);F[(f<lo)|(f>hi)]=0;y=np.fft.irfft(F,n);return y/np.abs(y).max()*np.sin(np.linspace(0,np.pi,n))**1.2
def boing(f0,f1,d):
    t=np.arange(int(d*sr))/sr;f=np.linspace(f0,f1,len(t));return np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-t/d*2.5)
dog,sl,dr=L(A+'dog1.mp3'),L(A+'slam.mp3'),L(A+'door.mp3');do=L('dono.mp3')
rm=lambda a:np.sqrt((a[np.abs(a)>.02]**2).mean());put(v,do,.25,rm(dog)/rm(do)*.95)
put(v,cut(dog,.22,2.6),2.62,1);put(v,cut(dog,3.46,5.2),7.02,1.1)
for t in np.arange(.4,1.9,.4):put(x,thud(110,.07,.25),t,.35)
put(x,sl,2.08,.9)
for t in(2.68,2.8,2.95,3.08):put(x,thud(180,.03,.5),t,.16)
put(x,noise(.22,300,2500),3.98,.10)
t=5.03
while t<5.42:put(x,thud(200,.03,.6),t,.22);t+=.055
while t<6.8:
    if not 5.93<t<6.3:put(x,thud(150,.045,.5),t,.32);put(x,thud(170,.04,.5),t+.05,.22)
    t+=.152
put(x,boing(260,620,.28),5.9,.16);put(x,noise(.3,400,3000),5.92,.10);put(x,thud(85,.12,.4),6.32,.5)
put(x,thud(58,.25,.8),6.97,1.0);put(x,sl,6.95,.45)
for i in range(18):put(x,noise(.055,1800,6500),7.22+i*.0685,.13)
put(x,boing(520,150,.62),8.78,.13);put(x,noise(.6,700,2500),8.76,.09);put(x,thud(60,.24,.8),9.77,1.0);put(x,thud(90,.1,.4),9.95,.35)
put(x,dr,10.45,.8)
m=np.zeros(N+sr*3);mu=L(A+'music.mp3');put(m,mu[int(.2*sr):int(12.2*sr)],0,1);e=np.sqrt(np.convolve(v**2+x**2*.3,np.ones(9600)/9600,'same'));m*=.24*(1-.6*np.clip(e/.06,0,1));m[int(9.0*sr):int(10.45*sr)]*=.12
o=(v*.95+x*.6+m)[:N];o[-int(.25*sr):]*=np.linspace(1,0,int(.25*sr))
subprocess.run('ffmpeg -v error -y -f f32le -ar 48000 -ac 1 -i - -af loudnorm=I=-15:TP=-1.5:LRA=11 -ar 48000 -ac 2 mix.wav'.split(),input=o.astype(np.float32).tobytes())
