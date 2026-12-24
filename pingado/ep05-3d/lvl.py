# nivela as falas (cada trecho com ganho proprio)
import subprocess,numpy as np,wave
def L(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
SEG=dict(dog=('dogB',[(0,1.3),(1.3,3.4),(3.4,4.6),(4.6,7.5),(7.5,9.95),(9.95,13.2),(13.2,16.7),(16.7,19.8),(19.8,22)]),dono=('dono',[(0,2.6),(2.6,5),(5,6.65),(6.65,8.3),(8.3,10),(10,11.75),(11.75,14)]))
for n,(f,S) in SEG.items():
    a=L(f'aud/{f}.mp3');g=np.ones(len(a))
    for p,q in S:
        i,j=int(p*48000),min(len(a),int(q*48000));x=a[i:j];k=x[np.abs(x)>.012];r=np.sqrt((k**2).mean()) if len(k)>200 else .1
        g[i:j]=np.clip(.12/r,.6,3.2);print(n,p,q,round(float(r),3),round(float(g[i]),2))
    g=np.convolve(np.pad(g,1200,'edge'),np.ones(2401)/2401,'same')[1200:-1200];y=np.tanh(a*g*1.05)/1.05
    w=wave.open(f'aud/{n}.wav','wb');w.setparams((1,2,48000,0,'NONE',''));w.writeframes((np.clip(y,-1,1)*32000).astype('<i2').tobytes());w.close()
