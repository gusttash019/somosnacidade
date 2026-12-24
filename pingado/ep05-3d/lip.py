import numpy as np,subprocess,json
def L(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32)
O={}
for n in('dog','dono'):
    a=L(f'aud/{n}.wav');N=int(len(a)/1600)+1;e=[];w=[]
    for i in range(N):
        s=a[max(0,i*1600-400):i*1600+2000]
        if len(s)<200:e.append(0);w.append(1000);continue
        r=float(np.sqrt((s**2).mean()));F=np.abs(np.fft.rfft(s*np.hanning(len(s))))[1:];f=np.fft.rfftfreq(len(s),1/48000)[1:];k=f<5000;e.append(r);w.append(float((F[k]*f[k]).sum()/(F[k].sum()+1e-9)))
    e=np.array(e);w=np.array(w)
    # nivel local: falas sussurradas tambem mexem a boca
    loc=np.array([max(e[max(0,i-22):i+23].max(),.035) for i in range(N)]);lv=np.clip(e.max()*0+loc,0,None);x=np.clip(e/(.85*lv),0,1)*np.clip(.62+.38*loc/np.percentile(e,97),0,1);x[e<.012]=0
    on=e>.02;lo,hi=np.percentile(w[on],[10,90]);v=np.clip((w-lo)/(hi-lo),0,1);v[~on]=.5
    O[n]=dict(e=[round(float(q),3) for q in x],w=[round(float(q),2) for q in v]);print(n,N,np.mean(x[on]))
json.dump(O,open('lip.json','w'))
