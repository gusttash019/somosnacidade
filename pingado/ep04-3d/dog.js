import {T,V,mat,add,box,ico,Tube,ik,rnd,seed,clamp,lerp,ss,Spring} from './kit.js';
const CA='#c87a2e',CL='#e09a48',CD='#a8621f',BK='#32241e',PK='#b5604c',GR='#2e8b3c',GD='#1f6b2c';
const mk=(...a)=>new T.Vector3(...a);
export class Dog{static S=.66;constructor(sc){seed(11);this.root=new T.Group();this.root.scale.setScalar(Dog.S);sc.add(this.root);this.body=new T.Group();this.root.add(this.body);const B=this.body;
 // torso: rump->neck. side j: 0=+x side.. angle up=.25*s
 const S=12;const tri=x=>Math.abs(((x%1)+1)%1-.5)*4-1,kl=(u,A)=>{for(let i=1;i<A.length;i++)if(u<=A[i][0]){const [a,b]=[A[i-1],A[i]];return lerp(a[1],b[1],(u-a[0])/(b[0]-a[0]))}return A[A.length-1][1]};
 // MANCHAS (ficha oficial): s=0 espinha, + lado esquerdo (orelha caida), - lado direito (orelha em pe)
 const ML=[[0,52],[1,80],[2,72],[3,66],[4,64],[4.6,56],[5.2,58],[5.6,100],[6.4,126],[7.0,112],[7.5,74],[8.4,52],[10,58]],MR=[[0,52],[1,84],[2,74],[2.5,44],[3.0,36],[3.5,78],[4.5,90],[5.4,84],[6.1,72],[6.6,118],[7.2,112],[7.7,64],[8.6,54],[10,74]];
 const coat=(u,g)=>{let s=((90-g)%360+540)%360-180;const jg=8*tri(u*1.15+.2)+2.5*tri(u*3.1),lim=s>0?kl(u,ML):kl(u,MR);if(Math.abs(s)<lim+jg){const zz=5.05+.42*tri((s-12)/52+.25);if(s>9&&s<64&&Math.abs(u-zz)<.27)return CA;return BK}return Math.abs(s)>140?CL:CA};
 this.tor=new Tube(B,11,S,()=>CA,{paint:coat,mat:mat(0xffffff,{vc:1,rest:1,t:'fur',grain:.13})});
 // legs
 this.legs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([x,z],k)=>{const o={x,z};const dir=x>0?0:180;const lp=(u,g)=>{let a=((g-dir)%360+540)%360-180;if(x<0)a=-a;const jg=.26*tri(a/44)+.06*tri(a/17);if(z>0){if(x<0)return Math.abs(a-18)<62-22*Math.abs(u-1.2)&&u>.25+jg&&u<2.5+jg?BK:u>4.6?CL:CA;return Math.abs(a+22)<54-18*u&&u<1.75+jg?BK:u>4.6?CL:CA}return u<(x<0?1.1:.7)+jg&&Math.abs(a+20)<80?BK:u>4.6?CL:CA};o.t=new Tube(B,7,8,()=>CA,{paint:lp,mat:mat(0xffffff,{vc:1,rest:1,t:'fur',grain:.13})});
  o.paw=new T.Group();B.add(o.paw);const m=mat(0xffffff,{vc:1,t:'fur',grain:.13});add(o.paw,ico(1,v=>{v.x*=.082;v.y=Math.max(v.y,-.62)*.066;v.z=v.z*.105+.025},()=>CL),m,0,.041,0);
  for(const q of[-1,0,1])add(o.paw,ico(1,v=>{v.x*=.031;v.y=Math.max(v.y,-.7)*.043;v.z*=.043},()=>CL),m,q*.05,.03,.115-Math.abs(q)*.012);
  o.pads=[];return o});
 this.thigh=[-1,1].map(x=>{const g=ico(1,v=>{v.x*=.10;v.y*=.17;v.z*=.15},q=>{const n=.022*tri(q.z*13)+.005*tri(q.y*31);if(x<0)return q.y>.085+n+q.z*.35||(q.z<-.085+n&&q.y>-.02)?BK:CA;return q.y>.118+n+q.z*.3||(q.z<-.03+n&&q.y<.055+n&&q.y>-.105+n)?BK:CA},7);return add(B,g,mat(0xffffff,{vc:1,t:'fur',grain:.13}))});
 this.tail=new Tube(B,7,6,()=>CA,{paint:(u,g)=>{const n=.45*tri(g/72)+.1*tri(g/31);return u>1.15+n&&u<4.55+n?BK:u>4.4?CL:CA},mat:mat(0xffffff,{vc:1,rest:1,t:'fur',grain:.13})});
 // bandana
 const N=this.ban=new T.Group();B.add(N);N.scale.setScalar(1.08);const gm=mat(0xffffff,{vc:1,grain:.07});
 this.band=new Tube(N,2,2,()=>GR);this.band.m.visible=false;
 {const s=12,g=new T.BufferGeometry(),p=[],c=[],C=new T.Color();const ring=(r,y,f=0)=>[...Array(s)].map((_,j)=>{const a=j/s*6.2832;return V(Math.cos(a)*r*1.0,y-(Math.sin(a)>0?f*Math.sin(a):0),Math.sin(a)*r)});const rows=[ring(.150,.075),ring(.185,.035,.012),ring(.172,.012,.02),ring(.200,-.045,.035),ring(.165,-.075,.03)];
  const tri=(A,B2,D,h)=>{for(const v of[A,B2,D])p.push(v.x,v.y,v.z);C.set(h).multiplyScalar(1+(rnd()-.5)*.16);for(let k=0;k<3;k++)c.push(C.r,C.g,C.b)};
  for(let i=0;i<4;i++)for(let j=0;j<s;j++){const k=(j+1)%s;tri(rows[i][j],rows[i][k],rows[i+1][j],i==1?GD:GR);tri(rows[i][k],rows[i+1][k],rows[i+1][j],i==1?GD:GR)}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));const m2=mat(0xffffff,{vc:1,side:T.DoubleSide,grain:.07});add(N,g,m2);
  this.flap=new T.Group();N.add(this.flap);this.flap.position.set(0,-.035,.165);const h=[],hc=[];const W=[V(-.165,.02,-.08),V(-.07,-.01,.03),V(0,0,.05),V(.07,-.01,.03),V(.165,.02,-.08)],M=[V(-.10,-.11,.02),V(0,-.10,.075),V(.10,-.11,.02)],tip=V(0,-.25,.045);
  const t2=(A,B2,D,q)=>{for(const v of[A,B2,D])h.push(v.x,v.y,v.z);C.set(q);for(let k=0;k<3;k++)hc.push(C.r,C.g,C.b)};
  t2(W[0],M[0],W[1],'#2a8038');t2(W[1],M[0],M[1],'#349546');t2(W[1],M[1],W[2],'#2e8b3c');t2(W[2],M[1],W[3],'#3aa04c');t2(W[3],M[1],M[2],'#2e8b3c');t2(W[3],M[2],W[4],'#25762f');t2(M[0],tip,M[1],'#2a8038');t2(M[1],tip,M[2],'#349546');
  const fg=new T.BufferGeometry();fg.setAttribute('position',new T.Float32BufferAttribute(h,3));fg.setAttribute('color',new T.Float32BufferAttribute(hc,3));add(this.flap,fg,m2);
  add(N,ico(1,v=>v.multiplyScalar(.045),()=>GR),gm,0,.0,-.19);this.kn=[-1,1].map(x=>{const q=new T.Group();N.add(q);q.position.set(x*.02,-.01,-.2);add(q,ico(0,v=>{v.x=v.x*.045+x*.05;v.y=v.y*.03-.05;v.z*=.03},()=>GD),gm);return q})}
 // head
 const H=this.head=new T.Group();B.add(H);const hm=mat(0xffffff,{vc:1,t:'fur',grain:.13});
 add(H,ico(3,v=>{const y=v.y,z=v.z;let x=v.x;x*=.318*(1-.16*Math.max(0,y)**1.5)*(1+.22*Math.exp(-(((y+.30)/.22)**2)))*(y<-.5?1-.5*(-y-.5):1);v.set(x,y*.285+(y>0?-.03*Math.abs(v.x):0),z*(z>0?.255:.30));const f=.014;v.x+=(rnd()-.5)*f;v.y+=(rnd()-.5)*f;v.z+=(rnd()-.5)*f},
  q=>{const {x,y,z}=q,n=.020*tri(y*9+.2)+.005*tri(y*27),m=.020*tri(x*8+.3)+.005*tri(x*25),ax=Math.abs(x);
   if(z<-.06+m*1.4&&ax<(y>.05?.215:.165)+n&&y<.20+m)return x>.07&&x<.17&&y>.06+m&&y<.15+m&&z<-.12?CA:BK;
   if(y>.212+m*.8&&ax>.05+n*.4)return BK;if(ax>.238+n*.6&&y>.01+m&&z<.075-ax*.05+(x>0?-.03:0))return BK;
   if(ax<.036&&y>.06)return CL;return y<-.13?CD:CA},7),hm);
 // muzzle
 this.mz={c:V(0,-.115,.215),r:V(.152,.108,.205)};this.mg=ico(3,null,()=>CL);this.mu=add(H,this.mg,mat(0xffffff,{vc:1,t:'fur',grain:.13}));this.m0=this.mg.attributes.position.array.slice();
 {const c=this.mg.attributes.color.array,p=this.m0,C=new T.Color();for(let i=0;i<p.length;i+=9){const y=(p[i+1]+p[i+4]+p[i+7])/3;C.set(y>.45?'#cf8636':y>-.45?'#e2a052':'#c98438').multiplyScalar(1+(rnd()-.5)*.09);for(let k=0;k<3;k++){c[i+k*3]=C.r;c[i+k*3+1]=C.g;c[i+k*3+2]=C.b}}}
 this.nose=add(H,ico(2,v=>{const w=v.y>0?1:.72+.28*(1+v.y);v.set(v.x*.092*w,v.y*.064,v.z*.056)},q=>q.y>.03?'#4a4240':'#1b1514'),mat(0xffffff,{vc:1,r:.35,grain:.03}),0,-.045,.413);
 for(const x of[-1,1])add(this.nose,ico(1,v=>v.multiplyScalar(.017)),mat('#080505'),x*.038,-.018,.041);
 // eyes
 this.eyes=[-1,1].map(x=>{const g=new T.Group();H.add(g);g.position.set(x*.128,.062,.183);g.rotation.set(-.06,x*.30,0);const o={x,g};const R=V(.112,.122,.075);o.R=R;
  const rim=add(g,new T.SphereGeometry(1,28,20),mat('#17100e',{flat:false,grain:0}),0,0,-.012);rim.scale.set(R.x*1.13,R.y*1.13,R.z*.98);
  o.w=add(g,new T.SphereGeometry(1,32,24),mat('#fbf5ea',{flat:false,grain:0,r:.7}));o.w.scale.copy(R);o.w.castShadow=false;
  const disc=(r0,r1,c,e)=>{const m=new T.Mesh(new T.RingGeometry(r0,r1,28,2),mat(c,{flat:false,grain:0,r:.95,e}));m.base=m.geometry.attributes.position.array.slice();m.frustumCulled=false;m.receiveShadow=true;g.add(m);return m};
  o.ir=disc(0,.060,'#3f1d0d');o.ir2=disc(0,.053,'#70391a');o.pu=disc(0,.041,'#050303');o.hi=disc(0,.0135,'#ffffff',.6);o.hi2=disc(0,.007,'#ffffff',.6);
  const lid=(c)=>{const m=new T.Mesh(new T.SphereGeometry(1,20,10,0,6.2832,0,Math.PI/2),mat(c,{flat:true,side:T.DoubleSide,grain:.05,freq:4,b:.0004}));m.scale.set(R.x*1.09,R.y*1.09,R.z*1.16);const h=new T.Group();h.add(m);g.add(h);m.castShadow=false;m.receiveShadow=true;const e=new T.Mesh(new T.TorusGeometry(1,.045,5,28,Math.PI),mat('#17100e',{grain:0}));e.rotation.x=Math.PI/2;m.add(e);return {h,m}};
  {const pt=[];for(let i=0;i<=14;i++){const x=(i/14*2-1)*.098,y=.034-(x/.098)**2*.060;pt.push(V(x,y,R.z*1.17*Math.sqrt(Math.max(.05,1-(x/(R.x*1.09))**2-(y/(R.y*1.09))**2))+.002))}o.cl=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pt),20,.0085,6),mat('#17100e',{grain:0}));g.add(o.cl)}o.up=lid('#b56c28');o.lo=lid('#bd7830');return o});
 // brows
 this.br=[-1,1].map(x=>{const g=new T.Group();H.add(g);const L=[[-.060,.012,.020],[-.035,.014,.031],[.02,.012,.034],[.07,-.004,.031],[.112,-.030,.021],[.140,-.056,.008]],P=[],sec=L.map(([a,y,h],i)=>{const z=-.045*(i/5)**2;return [[x*a,y-h,z+.012],[x*a,y+h,z+.008],[x*a,y+h*.7,z-.03],[x*a,y-h*.7,z-.03],].concat([[x*a,y,z+.034]])});const q=(a,b,c)=>x>0?P.push(...a,...b,...c):P.push(...a,...c,...b);for(let i=0;i<5;i++){const A=sec[i],B=sec[i+1];for(const [m,n] of[[0,4],[4,1],[1,2],[2,3],[3,0]]){q(A[m],B[m],B[n]);q(A[m],B[n],A[n])}}for(const [s,e] of[[sec[0],1],[sec[5],-1]]){for(const [m,n] of[[0,4],[4,1],[1,2],[2,3]]){e>0?q(s[0],s[m],s[n]):q(s[0],s[n],s[m])}}
  const bg=new T.BufferGeometry();bg.setAttribute('position',new T.Float32BufferAttribute(P,3));add(g,bg,mat('#1c1411',{t:'fur',grain:.2,side:T.DoubleSide}));return {g,x}});
 // ears
 const em=mat(0xffffff,{vc:1,side:T.DoubleSide});
 const wedge=(pts,col)=>{const p=[],c=[],C=new T.Color();pts.forEach(([a,b,d,h])=>{for(const v of[a,b,d])p.push(...v);C.set(h);for(let k=0;k<3;k++)c.push(C.r,C.g,C.b)});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g};
 {const e=this.eU=new T.Group();H.add(e);e.position.set(-.200,.165,-.03);e.scale.setScalar(1.12);const L=[-.105,-.02,.02],R=[.09,0,.02],F=[0,0,.055],Bk=[0,.02,-.075],ML=[-.10,.19,.0],MR=[.055,.19,.0],MB=[-.02,.18,-.055],Tp=[-.055,.40,-.01],In=[-.015,.16,.012];
  const l2=[-.075,.03,.04],r2=[.055,.04,.04],t2=[-.05,.33,.012];
  add(e,wedge([[L,ML,Bk,CA],[Bk,ML,MB,CA],[ML,Tp,MB,CA],[R,Bk,MR,BK],[Bk,MB,MR,BK],[MR,MB,Tp,BK],[L,l2,ML,CA],[l2,t2,ML,CD],[ML,t2,Tp,CA],[R,MR,r2,CA],[r2,MR,t2,CD],[MR,Tp,t2,CA],[l2,In,t2,'#a84f3f'],[In,r2,t2,PK],[l2,r2,In,'#8a3f34'],[L,R,l2,CA],[R,r2,l2,CA]]),em)}
 {const e=this.eF=new T.Group();H.add(e);e.position.set(.200,.178,-.02);e.scale.setScalar(1.14);const a=[-.09,-.02,.05],b=[.08,-.03,.03],k=[0,0,-.07],p=[.00,.115,.03],q=[.135,.085,.01],r=[.06,.10,-.05];
  add(e,wedge([[a,b,p,CD],[b,q,p,CD],[a,p,k,CA],[p,r,k,BK],[r,q,k,BK],[q,b,k,BK],[p,q,r,BK]]),em);const t=this.eT=new T.Group();e.add(t);t.position.set(.07,.095,0);
  const A=[-.075,.02,.035],B2=[.065,-.01,.015],C2=[-.01,.0,-.055],D=[-.02,-.13,.075],E2=[.10,-.13,.03],F2=[.045,-.12,-.03],G=[.055,-.255,.045];
  add(t,wedge([[A,D,B2,'#3a2c26'],[B2,D,E2,'#33261f'],[D,G,E2,'#3f302a'],[A,C2,D,BK],[C2,F2,D,'#5a3026'],[C2,B2,F2,BK],[B2,E2,F2,BK],[F2,G,D,'#5a3026'],[F2,E2,G,BK],[A,B2,C2,BK]]),em)}
 // bigodes
 for(const x of[-1,1])for(const [y,a,l] of[[-.075,.16,.15],[-.10,-.04,.16],[-.125,-.24,.14]]){const w=new T.CylinderGeometry(.0011,.0022,l,4);w.rotateZ(-Math.PI/2);w.translate(l/2,0,0);const h=add(H,w,mat('#3a2415',{grain:0}),x*.128,y,.295,0,x>0?.35:Math.PI-.35,a);h.castShadow=false}
 const dm=(c,r=.6)=>{const g=new T.BufferGeometry(),n=18,q=5;g.setAttribute('position',new T.BufferAttribute(new Float32Array((n+1)*(q+1)*3),3));const I=[];for(let i=0;i<n;i++)for(let j=0;j<q;j++){const a=i*(q+1)+j;I.push(a,a+1,a+q+1,a+1,a+q+2,a+q+1)}g.setIndex(I);const m=new T.Mesh(g,mat(c,{flat:false,grain:0,r,side:T.DoubleSide}));m.material.emissive=new T.Color(c);m.material.emissiveIntensity=.12;m.frustumCulled=false;m.n=n;m.q=q;H.add(m);return m};
 this.mo={out:dm('#1d0f0e'),in:dm('#4a0f14'),to:dm('#e0596a',.4),te:dm('#fff8ea',.3)};
 this.tears=[...Array(8)].map(()=>{const m=add(H,ico(1,v=>{v.x*=.018;v.y*=.028;v.z*=.018}),mat('#9ad8f0',{e:.25,r:.15,grain:0}));m.visible=false;return m});
 // EP02: suor, molho e lingua
 this.sw=[...Array(6)].map(()=>{const m=add(H,ico(1,v=>{v.y=v.y*.030+(v.y>0?.012:0);v.x*=.018;v.z*=.015}),mat('#a6e0f8',{e:.35,r:.1,grain:0}));m.visible=false;m.castShadow=false;return m});
 const sm=mat('#7a2c0c',{r:.35,grain:.12});this.sauce=[[-.105,-.075,.040],[-.070,-.185,.030],[.112,-.095,.044],[.075,-.190,.028],[-.128,-.135,.026],[.045,-.062,.022]].map(([x,y,q])=>{const m=add(H,ico(2,v=>{const a=Math.atan2(v.y,v.x),z=1+.22*Math.sin(a*3+x*40)+.12*Math.sin(a*5+y*30);v.x*=q*1.12*z;v.y*=q*.78*z;v.z*=.010}),sm,x,y,this.surf(x,y)+.002,0,x*3.2,rnd());m.visible=false;m.castShadow=false;return m});
 this.lk=new Tube(H,6,8,()=>'#e8667a',{mat:mat(0xffffff,{vc:1,rest:1,r:.35,grain:.05})});this.lk.m.visible=false;
 this.vm=[];this.root.traverse(o=>{const m=o.material;if(m&&m.vertexColors&&!this.vm.includes(m)){m.r0=m.roughness;this.vm.push(m)}});this.sp={ex:new Spring(120,8),ey:new Spring(140,9),tx:new Spring(100,7),fl:new Spring(110,8),tl:new Spring(80,8)};this.ph=V();this.pv=V()}
 surf(x,y){const {c,r}=this.mz,a=clamp(1-(x/r.x)**2-((y-c.y)/r.y)**2,0.0,1);return c.z+r.z*Math.sqrt(a)}
 mouth(jaw,smile,wide,ch=0){const ym=-.152,w=.088*wide,drop=.115*jaw,th=.0055;const yl=ym;// upper lip
  const {c,r}=this.mz,p0=this.m0,P=this.mg.attributes.position;for(let i=0;i<P.count;i++){let x=p0[i*3]*r.x,y=c.y+p0[i*3+1]*r.y,z=c.z+p0[i*3+2]*r.z;if(ch){const q=ss((Math.abs(p0[i*3])-.35)/.5)*ch;x*=1+.55*q;y=c.y+(y-c.y)*(1+.30*q)-.012*q;z+=.030*q}const k=ss((ym+.01-y)/.05)*(1-.35*clamp(Math.abs(x)/r.x));y-=drop*k;z-=drop*.12*k;P.setXYZ(i,x,y,z)}P.needsUpdate=true;
  const U=u=>ym+.017*(1-Math.abs(u))*(1-smile*.6)+smile*.045*u*u-.012*(1-smile)*u*u,Lw=u=>U(u)-drop*(1-Math.abs(u)**2.6);
  const strip=(m,top,bot,wd,off)=>{const a=m.geometry.attributes.position;let k=0;for(let i=0;i<=m.n;i++){const u=i/m.n*2-1,x=u*wd;for(let j=0;j<=m.q;j++){const y=lerp(top(u),bot(u),j/m.q);const span=Math.max(1e-4,drop+.02),yy=y>ym?y:ym+(y-ym)*(.03/(span+.02));a.setXYZ(k++,x,y,this.surf(x,yy)+off-(y<ym?(ym-y)*.10:0))}}a.needsUpdate=true};
  strip(this.mo.out,u=>U(u)+th,u=>Lw(u)-th*1.2,w*1.07,.004);const o=drop>.012;for(const k of['in','to','te'])this.mo[k].visible=o;
  if(o){strip(this.mo.in,u=>U(u)-.002,u=>Lw(u)+.003,w*.95,.006);const td=drop*.52;strip(this.mo.to,u=>Lw(u*.66)+.004+td*Math.sqrt(1-u*u)*(1-.10*Math.exp(-u*u*60)),u=>Lw(u*.66)+.004,w*.62,.009);strip(this.mo.te,u=>U(u*.8)-.002,u=>U(u*.8)-.002-Math.min(.020,drop*.22)*(1-u**6),w*.76,.0085)}}
 disc(m,cx,cy,s,off,R){const a=m.geometry.attributes.position,b=m.base;for(let i=0;i<a.count;i++){const x=cx+b[i*3]*s,y=cy+b[i*3+1]*s;const q=1-(x/R.x)**2-(y/R.y)**2;if(q<=.02){const L=Math.sqrt((x/R.x)**2+(y/R.y)**2)/.99;a.setXYZ(i,x/L,y/L,R.z*Math.sqrt(.02)+off)}else a.setXYZ(i,x,y,R.z*Math.sqrt(q)+off)}a.needsUpdate=true}
 // p: full pose
 set(p,dt,t){this.root.position.copy(p.pos);this.root.rotation.set(0,p.yaw,0);const B=this.body;B.rotation.set(p.pitch||0,0,p.roll||0,'YXZ');B.position.set(0,p.lift||0,0);const sq=p.sq||0;B.scale.set(1-sq*.5,1+sq,1-sq*.5);
  const h=V(...p.hip),c=V(...p.chest),n=V(...p.neck);
  const back=h.clone().add(h.clone().sub(c).normalize().multiplyScalar(.13));const cur=new T.CatmullRomCurve3([back,h,h.clone().lerp(c,.5).add(V(0,p.arch||0,0)),c,c.clone().lerp(n,.5).add(V(0,-.01,.02)),n],false,'centripetal');
  const ts=[0,.1,.2,.32,.44,.56,.66,.75,.84,.92,1],cs=ts.map(q=>cur.getPoint(q)),rs=[[.06,.06],[.155,.15],[.178,.175],[.165,.165],[.172,.18],[.182,.2],[.178,.195],[.155,.165],[.13,.135],[.118,.12],[.112,.112]];this.tor.set(cs,rs,V(0,1,-.85));
  const ax=n.clone().sub(c).normalize();const bp=c.clone().lerp(n,.66).add(V(0,0,.012));this.ban.position.copy(bp);const zf=V(0,0,1).addScaledVector(ax,-ax.z).normalize(),xf=V().crossVectors(ax,zf);this.ban.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(xf,ax,zf));
  // legs
  this.legs.forEach((o,i)=>{const f=o.z>0,j=(f?c.clone().add(V(o.x*.125,-.07,.0)):h.clone().add(V(o.x*.125,-.03,0)));const tg=V(...p.paw[i]);const ank=tg.clone().add(V(0,.055,-.005));const pole=f?V(o.x*(p.elb||.15),0,-1):V(o.x*(p.kn??.35),.25,1);const [k,e]=ik(j,ank,f?.245:.27,f?.245:.27,pole);
   const L=[j,j.clone().lerp(k,.5),k.clone().lerp(j,.12),k,k.clone().lerp(e,.35),k.clone().lerp(e,.75),e];o.t.set(L,f?[.088,.082,.07,.066,.060,.056,.060]:[.10,.098,.08,.072,.058,.054,.060],V(.2,.1,1));
   o.paw.position.copy(e).add(V(0,-.055,.005));const pr=p.pawr?.[i]||[Math.min(.9,Math.max(0,tg.y-.01)*4.2),0,0];o.paw.rotation.set(...pr);
   if(!f){const th=this.thigh[i-2];th.position.copy(j.clone().lerp(k,.42)).add(V(o.x*.012,0,0));const dd=k.clone().sub(j).normalize();th.quaternion.setFromUnitVectors(V(0,-1,0),dd)}});
  // tail
  if(!this.th||p.cut)this.th=Array(16).fill(p.tail||0);this.th.unshift(p.tail||0);this.th.length=16;const tl=p.tailUp??.6,tb=back.clone().add(V(0,.05,.03)),d0=back.clone().sub(h).normalize();const tc=[tb];let dir=d0.clone().multiplyScalar(.9).add(V(0,tl,0)).normalize();for(let i=1;i<7;i++){const w=this.th[Math.round((i-1)*.8)]*(.35+i*.16);dir.add(V(w*.34,(tl)*.17,0)).normalize();tc.push(tc[i-1].clone().addScaledVector(dir,.072))}this.tail.set(tc,[.05,.05,.052,.048,.042,.03,.008],V(0,.3,1));
  // head
  const H=this.head;H.position.copy(n);{const q=p.hr||[0,0,0];if(!this.hs||p.cut)this.hs=q.map(v=>({x:v,v:0}));this.hs.forEach((o,i)=>{for(let k=0;k<6;k++){const h=dt/6;o.v+=((q[i]-o.x)*620-o.v*31)*h;o.x+=o.v*h}});H.rotation.set(this.hs[0].x,this.hs[1].x,this.hs[2].x,'YXZ')}const off=V(0,.15,.075).applyEuler(H.rotation);H.position.add(off);const hs=p.hs||0;H.scale.set(1.0*(1-hs*.4),1.0*(1+hs),1.0);
  const wt=p.wet||0;if(wt!==this.wt){this.wt=wt;for(const m of this.vm){m.color.setScalar(1-.36*wt);m.roughness=lerp(m.r0,.30,wt)}}this.eF.visible=!p.hideF;const f=p.face;this.mouth(clamp(f.jaw,0,1.4),f.smile||0,f.wide||1,f.cheek||0);
  this.sw.forEach((m,i)=>{const on=f.sweat>0;m.visible=on;if(on){const q=(t*(.55+.1*(i%3))+i*.29)%1,sd=i%2?1:-1;const x=sd*(.10+.045*(i%3)+.05*q),y=.245-.27*q*q;m.position.set(x*1.05+sd*.05*q,y,.215-.02*(i%3)+.02*q);m.scale.setScalar(f.sweat*(q<.12?q/.12:1)*(q>.85?(1-q)/.15:1))}});
  this.sauce.forEach((m,i)=>m.visible=!!(f.sauce&&f.sauce[i]));
  this.lk.m.visible=f.lick!=null;if(f.lick!=null){const a=f.lick,o=f.lickO??1,tx=.150*a,ty=-.150+.085*(1-a*a*.55)*o,pt=[];for(let i=0;i<6;i++){const q=i/5,x=lerp(.0,tx,q)+.03*a*Math.sin(q*3.1),y=lerp(-.168,ty,q);pt.push(V(x,y,this.surf(clamp(x,-.13,.13),y)+.010+.030*Math.sin(q*3.1)))}this.lk.set(pt,[[.040,.012],[.044,.014],[.046,.014],[.044,.014],[.036,.012],[.016,.008]],V(a*.6+.01,.25,1))}this.nose.position.y=-.045+.006*f.jaw;
  this.eyes.forEach((o,ei)=>{const R=o.R,s=clamp(f.pup??1,.86,1.16),lx=clamp((f.look?.[0]||0)-o.x*.022,-.05,.05),ly=clamp((f.look?.[1]||0),-.055,.055);this.disc(o.ir,lx,ly,lerp(.8,1.06,clamp(s)),.003,R);this.disc(o.ir2,lx,ly,lerp(.8,1.06,clamp(s)),.0045,R);this.disc(o.pu,lx,ly,s,.006,R);this.disc(o.hi,lx+.016,ly+.018,1,.008,R);this.disc(o.hi2,lx-.014,ly-.015,1,.008,R);
   const u=Math.max(clamp((f.lid||0)+(f.lidA?.[ei]||0)),clamp(((f.lol||0)-.9)*2.5)*.74),l=Math.max(clamp(f.lol||0,0,1.7),clamp((u-.5)/.5)*1.12);o.up.h.rotation.set(lerp(-1.25,.34,u),0,-o.x*(f.lidT||0));o.up.h.visible=u>.02;o.lo.h.rotation.set(lerp(1.2,.1,l),0,Math.PI);o.lo.h.rotation.set(Math.PI-lerp(-1.25,.1,l),0,0);o.lo.h.visible=l>.02;const hp=(f.lol||0)>1.25&&u>.7;o.cl.visible=hp||u>.93;o.cl.scale.y=hp?1:-1;o.cl.position.y=hp?0:-.02});
  this.br.forEach((b,i)=>{const r=clamp((f.brow||0)+(f.brA?.[i]||0),-.75,1),tl=clamp(f.brT||0,-.95,1.05);b.g.position.set(b.x*.118,.205+r*.055,.205-r*.022);b.g.rotation.set(-.42-r*.1,b.x*.10,-b.x*tl*.55)});
  // secondary
  const w=this.root.localToWorld(B.localToWorld?H.position.clone():H.position.clone());w.divideScalar(Dog.S);const vel=w.clone().sub(this.ph).divideScalar(dt);const ac=this.init?vel.clone().sub(this.pv).divideScalar(dt):V();if(ac.length()>120)ac.setLength(120);if(!this.init||p.cut){ac.set(0,0,0);vel.set(0,0,0)}this.ph.copy(w);this.pv.copy(vel);this.init=true;const lac=ac.applyAxisAngle(V(0,1,0),-p.yaw);
  const ey=this.sp.ey.step(clamp(-lac.y*.018,-.9,.9),dt),ex=this.sp.ex.step(clamp(lac.x*.016,-.7,.7),dt),ez=this.sp.tx.step(clamp(-lac.z*.016,-.7,.7),dt);const dr=p.ear||0;// 1=caido -1=alerta
  this.eU.rotation.set(-.05+ez*.7-dr*.35,.12,.16+dr*.95+ex*.6+ey*.12);this.eF.rotation.set(.05,-.1,-.10-dr*.35-ex*.3);this.eT.rotation.set(ez*1.0,0,-.10-dr*.15+ey*1.2+ex*.9);
  this.flap.rotation.x=-.10+this.sp.fl.step(clamp(-lac.y*.012-lac.z*.012,-.6,.6),dt);this.kn.forEach((k,i)=>k.rotation.z=ex*.8+(i?1:-1)*(.2+ey*.4));
  this.tears.forEach((m,i)=>{const on=f.cry>0;m.visible=on;if(on){const q=(t*1.5+i*.37)%1,s=i%2?1:-1;m.position.set(s*(.20+.25*q+.02*(i%3)),.05+.25*q-1.0*q*q,.24+.08*q);m.scale.setScalar((1-q*.4)*f.cry*1.25)}})}}
export const POSE={
 stand:{hip:[0,.47,-.27],chest:[0,.52,.20],neck:[0,.78,.36],paw:[[-.12,0,.22],[.12,0,.22],[-.13,0,-.28],[.13,0,-.28]]},
 sit:{hip:[0,.19,-.20],chest:[0,.46,.05],neck:[0,.76,.15],paw:[[-.10,0,.17],[.10,0,.17],[-.20,0,.07],[.20,0,.07]]},
 low:{hip:[0,.40,-.27],chest:[0,.33,.22],neck:[0,.53,.42],paw:[[-.15,0,.38],[.15,0,.38],[-.14,0,-.24],[.14,0,-.24]]},
 up:{hip:[0,.42,-.05],chest:[0,.80,-.01],neck:[0,1.07,.05],paw:[[-.24,.70,.20],[.24,.70,.20],[-.13,0,.02],[.13,0,.02]]},
 lie:{hip:[0,.17,-.30],chest:[0,.21,.16],neck:[0,.38,.36],paw:[[-.14,0,.46],[.14,0,.46],[-.23,0,-.12],[.23,0,-.12]]},
 rear:{hip:[0,.43,-.12],chest:[0,.83,.02],neck:[0,1.10,.08],paw:[[-.16,.95,.32],[.16,.95,.32],[-.14,0,-.10],[.14,0,-.10]]}};
export const mix=(a,b,u)=>({hip:a.hip.map((q,i)=>lerp(q,b.hip[i],u)),chest:a.chest.map((q,i)=>lerp(q,b.chest[i],u)),neck:a.neck.map((q,i)=>lerp(q,b.neck[i],u)),paw:a.paw.map((q,k)=>q.map((r,i)=>lerp(r,b.paw[k][i],u)))});
export const clone=p=>mix(p,p,0);
