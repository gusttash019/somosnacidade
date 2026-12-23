import {T,V,mat,add,K,E,ss,clamp,lerp,rnd,seed} from './kit.js';import {Dog,POSE,mix,clone} from './dog.js';import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';import {room,Man,Puffs,DZ} from './world.js';
const Q=new URLSearchParams(location.search),W=+Q.get('w')||1080,H=W*16/9,FPS=30,PI=Math.PI;
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(W,H);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.93;
const s=new T.Scene();s.background=new T.Color('#5fa394');const hemi=new T.HemisphereLight('#ffeeda','#a05f3c',.85);s.add(hemi);{const pm=new T.PMREMGenerator(r);s.environment=pm.fromScene(new RoomEnvironment(),.04).texture;s.environmentIntensity=.30}
const key=new T.DirectionalLight('#ffd49a',4.3);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-2.6,right:2.6,top:2.8,bottom:-2.6,near:.3,far:16});key.shadow.normalBias=.022;key.shadow.radius=5;s.add(key,key.target);
const rim=new T.DirectionalLight('#a8dcff',1.5);s.add(rim,rim.target);const hall=new T.PointLight('#ffc070',4,5);hall.position.set(1.1,1.5,DZ-.9);s.add(hall);
const cam=new T.PerspectiveCamera(35,W/H,.05,40);const lamp=new T.PointLight('#ffb45e',3.2,3.2);lamp.position.set(4.75,1.5,DZ+.75);s.add(lamp);const R=room(s),dog=new Dog(s),man=new Man(s),puf=new Puffs(s);
const rt=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:4});const comp=new EffectComposer(r,rt);comp.addPass(new RenderPass(s,cam));const ao=new GTAOPass(s,cam,W,H);ao.updateGtaoMaterial({radius:.22,distanceExponent:1.4,thickness:1,scale:1.25,samples:8,distanceFallOff:1});ao.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:5,rings:2,samples:8});ao.blendIntensity=.95;ao.normalMaterial.flatShading=true;ao.normalMaterial.side=T.DoubleSide;if(Q.get('ao')!='0')comp.addPass(ao);comp.addPass(new UnrealBloomPass(new T.Vector2(W/2,H/2),.16,.5,.92));comp.addPass(new OutputPass());
// raios de sol
const beams=[...Array(4)].map((_,i)=>{const m=new T.Mesh(new T.PlaneGeometry(.34+.1*(i%2),4.2),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{a:{value:.10}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float a;void main(){float e=smoothstep(0.,.5,u.x)*smoothstep(1.,.5,u.x);gl_FragColor=vec4(1.,.78,.45,1.)*a*e*smoothstep(0.,.35,u.y)*smoothstep(1.,.7,u.y);}'}));m.position.set(1.6+i*.34,1.15,DZ+.75);m.rotation.set(.62,0,.34);s.add(m);return m});
const dust=(()=>{const g=new T.BufferGeometry(),p=[];seed(77);for(let i=0;i<260;i++)p.push(rnd()*9.5-3.8,rnd()*2.4,rnd()*3.2+DZ);g.setAttribute('position',new T.Float32BufferAttribute(p,3));const m=new T.Points(g,new T.PointsMaterial({color:'#ffe2ad',size:.006,transparent:true,opacity:.35,depthWrite:false}));s.add(m);m.b=p;return m})();
let env,env2;const J=(e,t,t0,src)=>e[Math.round((t-t0+src)*FPS)]||0;
const CUT=[0,2.5,5.0,6.8,8.75,12.0];export const DUR=12.0;
const look=(px,tx,f=35,roll=0)=>{cam.fov=f;cam.position.set(...px);cam.up.set(Math.sin(roll),Math.cos(roll),0);cam.lookAt(...tx);cam.updateProjectionMatrix()};
const face=(o={})=>({jaw:0,smile:0,wide:1,brow:.3,brT:.35,look:[0,0],pup:1,lid:0,lol:0,cry:0,...o});
const blink=(t,at)=>at.reduce((m,a)=>Math.max(m,1-Math.abs(t-a)/.08),0);
const foot=(u,A,h)=>{u=((u%1)+1)%1;return u<.5?[lerp(A,-A,u*2),0]:[-Math.cos((u-.5)*2*PI)*A,Math.sin((u-.5)*2*PI)*h]};
const step=(p,t,a,b,n,h=.09)=>{if(t<a||t>b)return;const u=(t-a)/(b-a)*n;p.paw.forEach((q,i)=>{const k=(u+(i==0||i==3?0:.5))%1;q[1]+=Math.max(0,Math.sin(k*2*PI))*h})};
const XR=u=>3.75-K(u,[[.42,0],[.64,.30,'in'],[1.8,3.55,'lin']]);
function anim(t,dt,cut){let p,m={pos:V(0,0,DZ-.62),hand:[[-.26,.78,.05],[.26,.8,.05]]};let door=0;R.marks.forEach(o=>o.visible=false);R.ball.position.set(.95,.09,-.05);R.pf.scale.set(1,1,1);const P=[];man.root.visible=true;
 if(t<CUT[1]){ // A despedida
  const j=J(env2,t,.25,0);const wv=Math.sin(t*15)*ss((t-.15)*5);const go=ss((t-1.35)/.5);
  m.pos.z=DZ-.42-go*.55;m.bob=Math.abs(Math.sin(t*9))*.018;m.sway=Math.sin(t*5)*.02;m.hand[1]=K(t,[[0,[.3,1.0,.1]],[.28,[.40,1.62,.14],'back'],[1.4,[.40,1.62,.14]],[1.8,[.3,1.15,.25]]]);m.hand[1][0]+=wv*.07;m.handr=[[0,0,PI],[0,0,-wv*.38]];m.bagr=Math.sin(t*6)*.16;m.hand[0]=[-.30,.80+m.bob,.08];m.jaw=j;m.brow=.6+j*.5;m.look=[.004,-.012];m.hr=[.24+j*.06,.22,Math.sin(t*6)*.05];
  door=K(t,[[0,1.75],[1.55,1.75],[2.08,0,'in'],[2.13,.05],[2.2,0]]);
  // cachorro pulando de alegria
  p=clone(POSE.stand);const hop=Math.max(0,1-ss((t-1.55)/.35)),ph=t*2.5%1,air=Math.sin(ph*PI);const y=Math.abs(air)*.2*hop;const cr=(1-air)*hop;
  p.pos=V(.66,y*.8,-1.12);p.yaw=-PI*.56+Math.sin(t*7.8)*.16*hop;p.hip[1]-=cr*.10;p.chest[1]-=cr*.12;p.neck[1]-=cr*.10;p.chest[1]+=air*.08*hop;p.sq=(air-.5)*.10*hop;p.paw.forEach((q,i)=>{q[1]+=air*.06*hop;q[2]+=(i<2?.08:-.08)*air*hop});p.pitch=-air*.16*hop;
  const sh=ss((t-2.08)/.1);p.hr=[-.30+sh*.12,.12*Math.sin(t*4)*hop+.62,Math.sin(t*7.8)*.18*hop];p.tail=Math.sin(t*24)*1.6*(1-sh);p.tailUp=.9;p.ear=-.3+sh*.9;p.sq+=sh*-.10*Math.exp(-(t-2.08)*8);p.face=face({jaw:.8,smile:1,brow:.8});
  look([lerp(-.05,.22,ss(t/2)),lerp(.86,.66,t/2),lerp(1.85,1.42,ss(t/2.2))],[lerp(.24,.36,ss(t/2)),lerp(.93,.80,ss(t/2)),DZ+.6],44)}
 else if(t<CUT[2]){ // B vira pra camera
  const u=t-CUT[1],j=J(env,t,2.62,.22);man.root.visible=false;const sit=E.io(clamp((u-.62)/.4));p=mix(POSE.stand,POSE.sit,sit);p.pos=V(.45,0,-.95);p.yaw=K(u,[[0,PI*1.0],[.12,PI*1.0],[.62,PI*2+.12,'io']]);step(p,u,.1,.65,2.2,.10);
  const hy=K(u,[[0,-1.9],[.12,-1.9],[.34,-.55,'out'],[.62,0]]);const la=K(u,[[1.45,0],[1.6,1,'back']]);// inclina no "foi embora"
  p.hr=[.02+.10*j-.06*la+K(u,[[1.9,0],[2.3,.18]]),hy+Math.sin(u*2.2)*.10*sit,K(u,[[.7,0],[.95,.20,'back'],[1.4,.16],[1.65,-.22,'back'],[2.4,-.14]])];
  p.chest[2]+=la*.05;p.neck[2]+=la*.09+.03*j;p.neck[1]+=.03*j-.02*la;const pw=K(u,[[1.25,0],[1.5,1,'back'],[2.1,1],[2.35,.2]]);p.paw[1]=[.12+.10*pw,.50*pw,.17+.20*pw+.05*Math.sin(u*12)*pw];p.pawr=[0,[-1.1*pw,.0,-.3*pw]];
  p.sq=.05*Math.exp(-Math.max(0,u-.95)*7)*Math.sin(Math.max(0,u-.95)*26);p.tail=Math.sin(u*5)*.4;p.tailUp=.2;p.ear=K(u,[[0,-.6],[1.4,-.2],[1.8,1]]);
  p.face=face({jaw:j,brow:.5+.4*la,brT:.5+.6*la,pup:K(u,[[0,.7],[1.2,.8],[1.8,1.22]]),look:K(u,[[.6,[.03,-.01]],[.75,[0,.0]],[1.1,[0,0]],[1.2,[-.04,.0]],[1.36,[.04,0]],[1.5,[0,.006]]]),lid:blink(u,[.45,1.02,2.25]),cry:0});
  const z=E.out(clamp((u-1.5)/.35));look([lerp(.60,.54,z),lerp(.56,.60,z),lerp(.75,.32,z)+.04*Math.sin(u)],[.45,lerp(.56,.60,z),-.8],lerp(40,37,z),-.04*z)}
 else if(t<CUT[3]){ // C corrida
  const u=t-CUT[2];man.root.visible=false;const wind=.42;const run=Math.max(0,u-wind);const x=XR(u);const f=u<wind?5.2*u:5.2*wind+run*3.3;const amp=u<wind?.17:.30;p=clone(POSE.stand);
  const ji=1.95,jd=.62,ju=(ji+jd-x)/(2*jd),jump=ju>0&&ju<1&&run>0;const a=jump?Math.sin(ju*PI):0;
  p.pos=V(x,a*.46,-.35);p.yaw=-PI/2;[[0,.05],[1,.17],[2,.55],[3,.67]].forEach(([i,o])=>{const [z,y]=foot(f+o,amp,.17);const q=p.paw[i];q[2]+=z+(i<2?.04:.02);q[1]+=y+(u<wind?.03:0);if(jump){const st=ju<.5?1:1-(ju-.5)*2;q[2]=lerp(q[2],i<2?.62:-.62,a);q[1]=lerp(q[1],i<2?.30:.28*st+.02,a)}});
  const g=Math.sin(f*2*PI);p.hip[1]+=.045*g-.05*(u<wind);p.chest[1]+=-.045*g-.04;p.arch=.05*Math.cos(f*2*PI)*(1-a);p.hip[2]+=.05*g;p.neck[1]-=.06;p.neck[2]+=.09;if(u<wind){p.chest[1]-=.05;p.neck[2]-=.12;p.hip[2]-=.08}
  p.pitch=jump?lerp(-.42,.40,ju):.05*g;p.hr=[.02-.10*g+(jump?lerp(.25,-.30,ju):0),.50+(jump?.2*a:0),.05*g];p.tail=.3*g;p.tailUp=.1+a*.5;p.ear=1.0;p.sq=0;
  p.face=face({jaw:u<wind?.25:.75+.2*g,smile:.1,wide:1.05,brow:.7,brT:.9,pup:.72,look:[0,0],cry:u>wind?.8:0});
  if(ju>.45&&ju<1.4){const b=(ju-.45);R.pf.scale.y=1-.0*b}
  seed(3);for(let i=0;i<20;i++){const k=.03+i*.085;if(k<wind+.1)P.push([CUT[2]+k,[3.92+rnd()*.12,.05,-.35+(rnd()-.5)*.3],[.5+rnd()*.4,.2+rnd()*.2,(rnd()-.5)*.4],.06,.45]);else{const xx=XR(k);if(Math.abs(xx-ji)>jd*.9)P.push([CUT[2]+k,[xx+.3,.05,-.35+(rnd()-.5)*.25],[.25,.16,(rnd()-.5)*.3],.045,.4])}}
  const cx=x-.30;look([cx-K(u,[[0,.60],[.9,.85],[1.8,.55]]),K(u,[[0,.38],[1.0,.46],[1.8,.55]]),K(u,[[0,1.6],[.7,2.05],[1.8,2.2]])],[cx-.05,.50+a*.10,-.4],46,.03*Math.sin(u*9))}
 else if(t<CUT[4]){ // D arranha a porta
  const u=t-CUT[3],j=J(env,t,7.02,3.46);man.root.visible=false;const hit=.17;p=clone(POSE.rear);const fl=clamp(u/hit);const sp=Math.exp(-Math.max(0,u-hit)*9)*(u>hit?1:0);const sc=ss((u-.42)/.12)*(1-ss((u-1.72)/.12));
  p.pos=V(0,lerp(.5,.22,fl)*(u<hit?1:Math.max(0,1-ss((u-hit)/.22))),lerp(DZ+1.5,DZ+.33,fl));p.yaw=PI;
  p.paw[0]=[-.17,1.0+.16*Math.sin(u*46)*sc,.40-.07*Math.max(0,Math.cos(u*46))*sc];p.paw[1]=[.17,1.0-.16*Math.sin(u*46)*sc,.40-.07*Math.max(0,-Math.cos(u*46))*sc];p.pawr=[[-1.4,0,0],[-1.4,0,0]];p.elb=.6;
  if(u<hit+.22){const k=1-ss((u-hit)/.22);p.paw[0][0]=lerp(-.17,-.42,k);p.paw[1][0]=lerp(.17,.42,k);p.paw[2]=[-.14-.2*k,.1*k,-.1];p.paw[3]=[.14+.2*k,.1*k,-.1]}
  p.sq=-.20*sp*Math.cos((u-hit)*30)+.02*Math.sin(u*46)*sc;p.hip[2]+=.05*sp;p.hip[0]=Math.sin(u*23)*.025*sc;p.chest[0]=-p.hip[0];
  const hy=K(u,[[.42,0],[.62,-1.28,'back'],[1.6,-1.16]]);p.hr=[-.10-.24*j+.05*Math.sin(u*46)*sc,hy,K(u,[[.5,0],[.7,.16],[1.1,-.10],[1.5,.14]])];p.neck[1]+=.05*j;p.tail=Math.sin(u*20)*.5;p.tailUp=.2;p.ear=.9;
  p.face=face({jaw:u<.5?.5:j*1.25,wide:1.12,smile:-.1,brow:.95,brT:1.25,pup:1.35,look:[0,.01],lol:.12,cry:u>.5?1.1:0,lid:u<.42&&u>hit?.9:0});
  R.marks.forEach((o,i)=>o.visible=u>.5+i*.12);door=.02*Math.sin(u*46)*sc+.05*sp;
  seed(8);for(let i=0;i<12;i++)P.push([CUT[3]+hit,[(rnd()-.5)*.3,.45+rnd()*.35,DZ+.1],[(rnd()-.5)*1.5,(rnd()-.3)*.6,.3],.055,.45]);
  const sk=sp*.05+.006*sc;const z=ss((u-.45)/.9);look([lerp(1.55,1.22,z)+sk*Math.sin(u*90),lerp(.74,.80,z)+sk*Math.cos(u*77),DZ+lerp(1.18,.82,z)],[lerp(.06,.08,z),lerp(.68,.76,z),DZ+lerp(.27,.18,z)],lerp(47,48,z),-.05*z)}
 else{ // E escorrega, cai de costas, porta abre
  const u=t-CUT[4];const sl=E.in(clamp(u/.62)),ta=K(u,[[.62,0],[.76,-.10],[1.02,1,'in'],[1.12,.93,'out'],[1.22,1,'in']]);const op=ss((u-1.95)/.3);p=mix(POSE.rear,{hip:[0,.21,-.06],chest:[0,.60,.0],neck:[0,.88,.07],paw:[[-.16,.66,.30],[.16,.66,.30],[-.22,0,.2],[.22,0,.2]]},sl);
  p.pos=V(0,0,DZ+lerp(.33,.38,sl));p.yaw=PI;const T1=clamp(ta,-.2,1);p.pitch=-PI/2*ta;p.lift=.21*T1;p.elb=.6;p.pawr=[[-1.4+T1*.9,0,0],[-1.4+T1*.9,0,0]];
  const im=Math.max(0,u-1.02),tw=u>1.02?Math.exp(-im*5)*Math.sin(im*30):0,alive=ss((u-2.2)/.2);
  const lay=[[-.15,.60,.42+.05*tw],[.15,.60,.42-.05*tw],[-.17,.02+.05*tw,.36],[.17,.05-.05*tw,.38]];p.paw=p.paw.map((q,i)=>q.map((v,k)=>lerp(v,lay[i][k],T1)));p.paw.forEach((q,i)=>{q[2]+=Math.sin(t*22+i*1.7)*.05*alive;q[1]+=Math.cos(t*22+i*1.7)*.03*alive});
  p.hr=[lerp(-.1,-1.02,T1)-.10*alive+.06*tw,lerp(-1.1,0,ss(u/.5))+Math.sin(t*9)*.12*alive,lerp(.1,0,T1)+.12*tw+alive*Math.sin(t*11)*.10];p.neck[2]+=.05*T1;p.tail=Math.sin(t*26)*1.4*alive;p.tailUp=.35;p.ear=lerp(.9,.2,T1);p.sq=.14*(u>1.02?Math.exp(-im*8)*Math.cos(im*28)*-1:0);
  const sad=1-alive;p.face=face({jaw:u<.62?.18:lerp(u>1.02&&u<1.25?.55:.0,.95,alive),smile:alive,wide:1.05,brow:.9,brT:1.2*sad+.1,pup:lerp(1.05,1.4,alive),look:K(u,[[1.35,[0,0]],[1.45,[-.035,0]],[1.75,[-.035,0]],[1.85,[0,0]],[2.05,[0,.0]],[2.15,[0,-.045]],[2.5,[0,-.035]]]),lid:Math.max(blink(u,[1.05,1.42,1.95]),0),lol:0,cry:0});
  R.marks.forEach(o=>o.visible=true);door=K(u,[[1.9,0],[2.25,1.35,'back']]);man.root.visible=u>1.8;m.pos=V(.06,0,DZ-.40+.03*op);m.lean=.25*op;const wh=ss((u-2.3)/.25);m.hr=[.5,0,.22*wh];m.look=[0,-.016];m.brow=1.2*wh;m.hand=[[-.27,.80,.06],K(u,[[2.0,[.28,.85,.1]],[2.45,[.34,1.42,.30],'back']])];m.handr=[[0,0,PI],[-.3,0,-.5]];m.jaw=.55*wh;m.bagr=.2*Math.sin(u*7)*Math.exp(-(Math.max(0,u-2.2))*2);
  seed(4);for(let i=0;i<18;i++){const a=i*.35;P.push([CUT[4]+1.02,[Math.cos(a)*.2,.03,DZ+.85+Math.sin(a)*.3],[Math.cos(a)*.6,.22+rnd()*.15,-Math.abs(Math.sin(a))*.5],.05,.6])}
  const sk=u>1.02?.045*Math.exp(-im*9)*Math.sin(im*80):0;const z=ss((u-.62)/1.2),z2=ss((u-1.95)/.45);if(u<.6)look([1.35,lerp(.78,.5,sl),DZ+.92],[.06,lerp(.68,.40,sl),DZ+.26],47);else look([.30+.05*z2,lerp(.60,.50,z)+sk,DZ+lerp(3.0,2.65,z)+.55*z2],[0,lerp(.52,.42,z)+.43*z2+sk,DZ+.6],lerp(37,34,z)+9*z2)}
 p.cut=cut;dog.set(p,dt,t);man.set(m);R.D.rotation.y=door;beams.forEach(b=>b.visible=t<CUT[1]||(t>CUT[2]&&t<CUT[3]));R.pl.visible=!(t>=CUT[3]&&t<CUT[4]+.6);puf.set(t,P);
 const c=dog.root.position;key.target.position.set(c.x,.6,Math.max(c.z-.3,DZ+.6));key.position.copy(key.target.position).add(V(t<CUT[2]||t>CUT[3]?1.7:-1.4,4.0,4.2));dust.geometry.attributes.position.array.forEach((_,i,A)=>{A[i]=dust.b[i]+.05*Math.sin(t*(.5+i%5*.13)+i)});dust.geometry.attributes.position.needsUpdate=true;rim.target.position.copy(c);rim.position.copy(c).add(V(-3,2.6,-2.2))}
// legendas e efeitos 2D
const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');document.body.append(cv);
const CAP=[[.25,2.15,[['Já volto, ',2],['Pingado!',1]]],[2.7,3.85,[['Gente...',0]]],[3.88,5.0,[['ele foi ',0],['embora.',1]]],[5.42,6.8,[['[PATA PATA PATA]',1]],1],[7.02,8.72,[['FOI EMBORA!',1]],1],[9.77,10.55,[['[PLOFT!]',1]],1],[10.68,11.35,[['[NHEEEC]',1]],1]];
function over(t){const k=W/1080;c.filter='saturate(1.10) contrast(1.05)';c.drawImage(r.domElement,0,0,W,H);c.filter='none';const v=c.createRadialGradient(W/2,H*.45,W*.45,W/2,H*.5,W*1.15);v.addColorStop(0,'rgba(30,8,0,0)');v.addColorStop(1,'rgba(30,8,0,.30)');c.fillStyle=v;c.fillRect(0,0,W,H);
 const L=(cx,cy,n,r0,r1,a0,w,u)=>{if(u<0||u>1)return;c.strokeStyle='#fff';c.lineCap='round';c.lineWidth=w*k*(1-u);for(let i=0;i<n;i++){const a=a0+i*(PI*2/n),q=r0+(r1-r0)*u*.6;c.beginPath();c.moveTo((cx+Math.cos(a)*q)*k,(cy+Math.sin(a)*q)*k);c.lineTo((cx+Math.cos(a)*r1)*k,(cy+Math.sin(a)*r1)*k);c.stroke()}};
 L(540,900,14,420,640,.1,16,(t-6.97)/.2);if(t>5.55&&t<6.8){c.strokeStyle='rgba(255,255,255,.55)';for(let i=0;i<7;i++){const y=(520+i*150+(i*37%60))*k,x=((t*3400+i*431)%1700-300)*k;c.lineWidth=(4+i%3*2)*k;c.beginPath();c.moveTo(x,y);c.lineTo(x+(160+i*30)*k,y);c.stroke()}}
 for(const [a,b,w,sh] of CAP)if(t>=a&&t<b){const u=t-a,s=u<.14?lerp(.6,1.08,u/.14):u<.22?lerp(1.08,1,(u-.14)/.08):1;c.save();c.translate(W/2,(t>CUT[4]+.9?330:t>CUT[1]&&t<CUT[2]?1500:1400)*k);c.scale(s*k,s*k);if(sh)c.rotate(-.045+Math.sin(t*40)*.006);const f=w[0][1]==2?72:sh?96:78;c.font=`${sh?'italic ':''}900 ${f}px ${sh?'RI':'RN'}`;c.textBaseline='middle';const tw=w.reduce((q,x)=>q+c.measureText(x[0]).width,0);let x=-tw/2;c.lineJoin='round';for(const pass of[0,1]){x=-tw/2;for(const [q,h] of w){if(!pass){c.strokeStyle='#120b10';c.lineWidth=26;c.strokeText(q,x,4)}else{c.fillStyle=h==1?'#ffd21f':h==2?'#8fdcff':'#fff';c.fillText(q,x,0)}x+=c.measureText(q).width}}c.restore()}}
let cur=0;const cutAt=i=>[...CUT].some(q=>Math.round(q*FPS)==i);
const go=i=>{if(i<cur-1||cur==0){cur=0}for(;cur<=i;cur++)anim(cur/FPS,1/FPS,cutAt(cur))};
window.frame=(i,q=.96)=>{go(i);comp.render();over(i/FPS);return cv.toDataURL('image/jpeg',q)};
(async()=>{env=await(await fetch('env.json')).json();env2=await(await fetch('env2.json')).json();for(const [n,f] of[['RN','rubik-n.ttf'],['RI','rubik-i.ttf']]){const q=new FontFace(n,`url(${f})`,{weight:'900'});await q.load();document.fonts.add(q)}window.done=1})().catch(e=>console.log('E',e.message));
