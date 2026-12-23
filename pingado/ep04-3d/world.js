import {T,V,mat,add,box,ico,Tube,ik,rnd,seed,clamp,lerp} from './kit.js';
export const DZ=-2.2;
export function room(s){seed(5);const g=new T.Group();s.add(g);const W='#5fa394';
 // floor planks
 for(let r=0;r<16;r++){let x=-4.6+(r%2)*-.7;while(x<6){const l=1.5+rnd()*.8;const c=new T.Color('#b5642f').multiplyScalar(.84+rnd()*.3);add(g,box(l-.012,.06,.388,.008),mat(c,{t:'wood',grain:.20,r:.42}),x+l/2,-.03,DZ+.2+r*.4);x+=l}}
 const wm=mat(W,{t:'wall',grain:.07,r:.95});add(g,box(3.6,3.4,.12,.01),wm,-2.32,1.7,DZ-.06);add(g,box(5.6,3.4,.12,.01),wm,3.32,1.7,DZ-.06);add(g,box(1.04,1.25,.12,.01),wm,0,2.775,DZ-.06);add(g,box(.12,3.4,7,.01),wm,-4.1,1.7,1);add(g,box(.12,3.4,7,.01),wm,6.1,1.7,1);
 const tr=mat('#f3e7d2',{grain:.05});add(g,box(3.5,.16,.05),tr,-2.32,.08,DZ+.02);add(g,box(5.4,.16,.05),tr,3.3,.08,DZ+.02);for(const x of[-.56,.56])add(g,box(.12,2.2,.2),tr,x,1.1,DZ);add(g,box(1.3,.14,.2),tr,0,2.2,DZ);
 // corridor
 add(g,box(4,3.4,.1),mat('#f0c98a',{grain:.05}),0,1.7,DZ-1.7);add(g,box(4,.05,1.7),mat('#a88a68'),0,-.03,DZ-.86);
 // door pivot
 const D=new T.Group();g.add(D);D.position.set(-.5,0,DZ-.02);const dm=mat('#c04a2b',{t:'woody',grain:.16,r:.5});add(D,box(1,2.12,.07,.012),dm,.5,1.07,0);const dp=mat('#ad4224',{t:'woody',grain:.16,r:.5});for(const [y,h] of[[1.58,.75],[.6,.8]])for(const x of[.28,.72])add(D,box(.32,h,.03,.014),dp,x,y,.035);
 const kn=add(D,ico(1,v=>v.multiplyScalar(.045)),mat('#f0c04a',{r:.3}),.91,1.05,.09);
 const marks=[...Array(9)].map((_,i)=>{const m=add(D,box(.012,.17+rnd()*.12,.006,.002),mat('#f6c79a',{grain:0}),.37+(i%3)*.035+(i/3|0)*.085,.70-(i/3|0)*.04,.056,0,0,.08);m.visible=false;return m});
 // sofa
 const so=new T.Group();g.add(so);so.position.set(3.35,0,DZ+.62);const sm=mat('#d99a28',{t:'cloth',grain:.22,r:.95}),sd=mat('#c4861c',{t:'cloth',grain:.22,r:.95});add(so,box(2.1,.34,.85,.06),sd,0,.3,0);add(so,box(2.1,.62,.26,.08),sm,0,.72,-.3);for(const x of[-1.04,1.04])add(so,box(.26,.56,.9,.07),sm,x,.42,0);for(const x of[-.46,.46])add(so,box(.88,.17,.66,.06),sm,x,.53,.06);add(so,box(.42,.4,.15,.07),mat('#d9607a'),-.62,.8,-.06,-.25,0,.3);for(const x of[-.9,.9])add(so,box(.08,.14,.08),mat('#5a2f1a'),x,.07,.3);
 // window + city
 const wn=(x,y,w,h)=>{add(g,new T.PlaneGeometry(w,h),mat('#8fd0ee',{e:.75,grain:0}),x,y,DZ+.012);seed(9);for(let i=0;i<7;i++){const hh=.2+rnd()*.5,bx=x-w/2+.1+i*(w-.2)/6;add(g,new T.PlaneGeometry(w/8,hh),mat(i%2?'#5f8fb8':'#7ba9cc',{e:.4,grain:0}),bx,y-h/2+hh/2,DZ+.016);for(let k=0;k<5;k++)add(g,new T.PlaneGeometry(.025,.035),mat('#fff3c4',{e:.7}),bx+(k%2-.5)*.07,y-h/2+.05+k*.07,DZ+.02)}for(const q of[-1,0,1])add(g,box(.06,h+.06,.08),tr,x+q*w/2,y,DZ+.04);for(const q of[-1,0,1])add(g,box(w+.06,.06,.08),tr,x,y+q*h/2,DZ+.04)};wn(1.95,1.62,1.15,1.15);
 const pic=(x,y,w,h,c1,c2)=>{add(g,box(w,h,.05,.012),mat('#6b3a1e'),x,y,DZ+.03);add(g,new T.PlaneGeometry(w-.09,h-.09),mat(c1),x,y,DZ+.058);const t=new T.Shape();t.moveTo(-w*.25,-h*.25);t.lineTo(w*.28,-h*.25);t.lineTo(.02,h*.27);add(g,new T.ShapeGeometry(t),mat(c2),x,y,DZ+.062)};pic(3.0,1.75,.5,.62,'#f2d489','#d4522c');pic(3.75,1.85,.44,.44,'#efe3cb','#2e8b6a');pic(-1.15,1.75,.48,.62,'#f2d489','#3b6fa8');pic(-1.95,1.6,.6,.42,'#efe3cb','#d4522c');
 const plant=(x,z,k)=>{const p=new T.Group();g.add(p);p.position.set(x,0,z);p.scale.setScalar(k);add(p,new T.CylinderGeometry(.2,.145,.34,8),mat('#d9713a'),0,.17,0);add(p,new T.CylinderGeometry(.22,.22,.06,8),mat('#c25f2c'),0,.33,0);for(let i=0;i<15;i++){const a=i*2.4,r=.10+.17*rnd(),y=.55+i*.045;const l=ico(0,v=>{v.x*=.10;v.y*=.23;v.z*=.03});add(p,l,mat(i%2?'#5da83a':'#3f8a35',{grain:.08}),Math.cos(a)*r,y,Math.sin(a)*r,Math.sin(a)*.7,-a,-Math.cos(a)*.6)}add(p,new T.CylinderGeometry(.03,.04,.6,5),mat('#7a4a25'),0,.55,0);return p};const pl=plant(1.0,DZ+.4,1);plant(-3.4,DZ+.6,1.3);plant(5.3,DZ+.6,1.3);
 // coat hooks + leash
 add(g,box(.42,.09,.05),mat('#7a4424'),.98,1.7,DZ+.03);for(const x of[.86,1.1])add(g,box(.03,.03,.1,.008),mat('#f0c04a'),x,1.68,DZ+.09);{const l=new T.TorusGeometry(.10,.012,5,16);add(g,l,mat('#2e8b3c'),.86,1.56,DZ+.1).scale.y=1.3}
 // rug, doormat, pouf, ball, bowl
 add(g,new T.CylinderGeometry(1.25,1.25,.025,22),mat('#efe0c2',{t:'cloth',grain:.3,r:1}),2.7,.012,.55);add(g,new T.CylinderGeometry(1.02,1.02,.028,22),mat('#3f8f86',{t:'cloth',grain:.3,r:1}),2.7,.014,.55);add(g,new T.CylinderGeometry(.8,.8,.031,22),mat('#efe0c2',{t:'cloth',grain:.3,r:1}),2.7,.016,.55);
 add(g,box(.9,.03,.5,.01),mat('#8a6a45',{t:'cloth',grain:.5,r:1}),0,.015,DZ+.42);
 const pf=new T.Group();g.add(pf);pf.position.set(1.95,0,-.35);pf.scale.set(.9,.9,.9);add(pf,new T.CylinderGeometry(.27,.29,.3,10),mat('#6d3fa3',{t:'cloth',grain:.25,r:1}),0,.16,0);add(pf,new T.CylinderGeometry(.24,.28,.06,10),mat('#8a55c0',{t:'cloth',grain:.25,r:1}),0,.33,0);
 const ball=add(g,ico(1,v=>v.multiplyScalar(.09),q=>q.y>0?'#e8483a':'#f6e3c0'),mat(0xffffff,{vc:1}),.95,.09,-.05);
 const L=add(g,box(.04,1.5,.04),mat('#3a2a22'),4.75,.75,DZ+.45);add(g,new T.CylinderGeometry(.17,.27,.32,9),mat('#ffd98a',{e:.6}),4.75,1.55,DZ+.45);

 // ---- detalhes extras
 const wd=mat('#7a4526',{t:'wood',grain:.22,r:.5}),gold=mat('#e8b845',{r:.3,m:.5});
 // lambri + friso + rodateto
 const pn=mat('#4f9080',{t:'wall',grain:.05,r:.8});const wains=(x0,x1)=>{const L=x1-x0;add(g,box(L,.05,.045,.01),tr,(x0+x1)/2,.98,DZ+.022);const n=Math.round(L/.62);for(let i=0;i<n;i++){const a=x0+(i+.5)*L/n;add(g,box(L/n-.10,.68,.022,.01),pn,a,.57,DZ+.008)}add(g,box(L,.12,.1,.02),tr,(x0+x1)/2,3.0,DZ+.05)};wains(-4.05,-.62);wains(.62,6.05);
 // cortinas
 const cu=mat('#e9c27a',{t:'cloth',grain:.18,r:1,side:T.DoubleSide});for(const x of[1.24,2.66]){for(let i=0;i<5;i++)add(g,box(.062,1.62,.05,.02),cu,x+(i-2)*.055,1.52,DZ+.09+(i%2)*.028)}add(g,new T.CylinderGeometry(.016,.016,1.9,8),gold,1.95,2.36,DZ+.12,0,0,Math.PI/2);for(const x of[1,2.9])add(g,ico(1,v=>v.multiplyScalar(.035)),gold,x,2.36,DZ+.12);
 add(g,box(1.3,.05,.16,.01),tr,1.95,1.0,DZ+.09);
 // cacto na janela
 add(g,new T.CylinderGeometry(.055,.042,.09,8),mat('#d9713a'),1.62,1.07,DZ+.12);add(g,ico(1,v=>{v.x*=.04;v.y*=.085;v.z*=.04}),mat('#4d9a4a'),1.62,1.18,DZ+.12);
 // estante com livros
 {const s=new T.Group();g.add(s);s.position.set(-2.05,0,DZ+.17);for(const x of[-.5,.5])add(s,box(.05,1.75,.3,.01),wd,x,.88,0);for(const y of[.08,.5,.92,1.34,1.74])add(s,box(1,.04,.3,.008),wd,0,y,0);add(s,box(1,1.7,.02,.004),mat('#5f3218',{t:'wood',grain:.2}),0,.88,-.14);seed(31);const C=['#c8452f','#e8b13a','#2f7f8f','#7a4bb0','#e9dcc2','#3f8a45','#d9713a','#2d4f86'];for(const y of[.1,.52,.94,1.36]){let x=-.44;while(x<.36){if(rnd()<.10){x+=.09;continue}const t=.028+rnd()*.03,h=.21+rnd()*.13;add(s,box(t,h,.19,.004),mat(C[rnd()*8|0],{grain:.06}),x+t/2,y+h/2+.012,.02,0,0,rnd()<.12?-.16:0);x+=t+.004}}add(s,new T.TorusGeometry(.055,.02,5,12),gold,.40,1.43,.03);}
 // cabideiro: casaco e guarda-chuva
 {const c=mat('#34608f',{t:'cloth',grain:.2,r:1});add(g,ico(2,v=>{const k=1-.35*Math.max(0,v.y);v.x*=.15*k;v.z*=.065;v.y*=.34}),c,1.13,1.36,DZ+.12);for(const x of[-1,1])add(g,ico(1,v=>{v.x*=.045;v.y*=.27;v.z*=.045}),c,1.13+x*.135,1.33,DZ+.13,0,0,x*.16);for(let i=0;i<3;i++)add(g,ico(0,v=>v.multiplyScalar(.012)),gold,1.13,1.5-i*.12,DZ+.19)}
 // sapatos, porta guarda-chuva
 for(const x of[-.78,-.93]){add(g,box(.095,.06,.24,.025),mat('#e8e2d6',{t:'cloth'}),x,.05,DZ+.2,0,.1);add(g,box(.09,.07,.12,.03),mat('#c8452f',{t:'cloth'}),x,.10,DZ+.15,0,.1)}
 add(g,new T.CylinderGeometry(.10,.085,.42,9),mat('#2f7f8f',{grain:.12}),-1.22,.21,DZ+.18);add(g,new T.CylinderGeometry(.035,.018,.66,7),mat('#d9a02c',{t:'cloth'}),-1.21,.48,DZ+.18,0,0,.14);add(g,new T.TorusGeometry(.04,.011,6,12,Math.PI),wd,-1.215-.04,.84,DZ+.18,0,0,.14);
 // interruptor, relogio, olho magico
 add(g,box(.075,.12,.018,.006),tr,.74,1.22,DZ+.01);add(g,box(.028,.045,.02,.004),mat('#fff'),.74,1.22,DZ+.022);add(D,new T.CylinderGeometry(.018,.018,.03,10),gold,.5,1.45,.05,Math.PI/2);add(D,box(.05,.17,.015,.005),gold,.91,1.06,.045);
 {const c=new T.Group();g.add(c);c.position.set(0,2.62,DZ+.03);add(c,new T.CylinderGeometry(.19,.19,.05,14),wd,0,0,0,Math.PI/2);add(c,new T.CylinderGeometry(.155,.155,.055,14),mat('#fbf1dc'),0,0,.003,Math.PI/2);add(c,box(.014,.11,.01,.002),mat('#221714'),0,.045,.036);add(c,box(.014,.08,.01,.002),mat('#221714'),.032,-.012,.036,0,0,-1.2)}
 // cama do cachorro + placa + tigela + osso
 {const b=new T.Group();g.add(b);b.position.set(4.35,0,-.95);b.scale.setScalar(.9);const c1=mat('#b8432f',{t:'cloth',grain:.25,r:1});for(let i=0;i<14;i++){const a=i/14*6.283;if(Math.sin(a)>.8)continue;add(b,ico(1,v=>{v.x*=.14;v.y*=.12;v.z*=.11}),c1,Math.cos(a)*.42,.12,Math.sin(a)*.34,0,-a+1.57)}add(b,new T.CylinderGeometry(.40,.40,.1,14),mat('#f0dcb8',{t:'cloth',grain:.3,r:1}),0,.06,0).scale.z=.82}
 {const b=new T.Group();g.add(b);b.position.set(-.86,0,-1.35);add(b,new T.CylinderGeometry(.12,.155,.085,14,1,true),mat('#2b7fc0',{r:.35,side:T.DoubleSide}),0,.045,0);add(b,new T.CylinderGeometry(.122,.122,.02,14),mat('#1f5f96'),0,.035,0);seed(3);for(let i=0;i<26;i++)add(b,ico(0,v=>v.multiplyScalar(.022)),mat(i%2?'#a8602a':'#c47a38'),(rnd()-.5)*.17,.065+rnd()*.025,(rnd()-.5)*.17,rnd()*3)}
 {const b=new T.Group();g.add(b);b.position.set(.42,.025,-1.05);b.rotation.y=.7;const m=mat('#f3e6cc');add(b,box(.15,.032,.034,.01),m);for(const x of[-.08,.08])for(const z of[-.02,.02])add(b,ico(1,v=>v.multiplyScalar(.027)),m,x,0,z);g.bone=b}
 // almofadas, manta, mesinha
 add(so,box(.40,.38,.14,.07),mat('#2f7f8f',{t:'cloth',grain:.2,r:1}),.66,.8,-.06,-.25,0,-.25);add(so,box(.46,.03,.86,.01),mat('#efe0c2',{t:'cloth',grain:.35,r:1}),1.02,.71,.02);add(so,box(.46,.5,.03,.01),mat('#efe0c2',{t:'cloth',grain:.35,r:1}),1.02,.47,.47);
 add(g,box(1.02,.05,.2,.012),wd,0,-.005,DZ);
 // corredor do predio
 add(g,box(.9,2.05,.06,.01),mat('#7a4526',{t:'woody',grain:.2}),-.25,1.03,DZ-1.63);add(g,ico(1,v=>v.multiplyScalar(.035)),gold,.1,1,DZ-1.57);add(g,box(.16,.11,.02,.004),gold,-.25,1.6,DZ-1.59);add(g,box(4,.14,.04),tr,0,.07,DZ-1.63);
 // sombra de janela (so projeta)
 const gb=new T.Group();g.add(gb);const inv=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false});const bar=(w,h,x,y)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,.04),inv);m.position.set(x,y,0);m.castShadow=true;gb.add(m)};for(let i=-7;i<9;i++)bar(i%2?.07:.26,7,i*.72,3.5);bar(14,.07,0,3.55);bar(14,1.4,0,5.75);gb.position.set(.35,0,1.28);
 return {g,so,wall:wm,gb,pl,D,marks,pf,ball,kn}}
export class Man{constructor(s,o={}){seed(21);const R=this.root=new T.Group();s.add(R);const SK='#b8733f',SH=o.sh||'#f0b53a',PT=o.pt||'#35548c';
 this.tor=new Tube(R,6,9,(i)=>i<1?PT:SH,{mat:mat(0xffffff,{vc:1,rest:1,t:'cloth',grain:.16,r:.95})});this.nk=new Tube(R,3,7,()=>SK);
 this.arms=[-1,1].map(x=>({x,sl:new Tube(R,3,8,()=>SH,{mat:mat(0xffffff,{vc:1,rest:1,t:'cloth',grain:.16,r:.95})}),a:new Tube(R,5,7,()=>SK),h:(()=>{const h=new T.Group();R.add(h);add(h,ico(1,v=>{v.x*=.052;v.y*=.06;v.z*=.03}),mat(SK),0,.05,0);for(let i=0;i<4;i++)add(h,box(.021,.075,.024,.008),mat(SK),-.036+i*.024,.125-Math.abs(i-1.5)*.008,0,0,0,(1.5-i)*.09);add(h,box(.022,.06,.024,.008),mat(SK),-x*-.06,.055,0,0,0,x*-.7);return h})()}));
 this.legs=[-1,1].map(x=>({x,t:new Tube(R,5,8,i=>o.ft&&i>=3?o.ft:PT,{mat:mat(0xffffff,{vc:1,rest:1,t:'cloth',grain:.22,r:.95})}),f:add(R,box(.12,.09,.27,.03),mat(o.ft||'#f2efe8'))}));
 const H=this.head=new T.Group();R.add(H);add(H,ico(2,v=>{v.x*=.145*(v.y<-.3?1+.45*(v.y+.3):1);v.y*=.19;v.z*=.155},()=>SK),mat(0xffffff,{vc:1,grain:.07}),0,.15,0);
 const hm=mat('#241814',{grain:.12}),hw=o.wig?mat('#f1ede2',{grain:.10}):hm;for(let i=0;i<34;i++){const a=i*2.4,y=1-(i/34)*1.02,r=Math.sqrt(Math.max(0,1-y*y));const z=Math.sin(a)*r;if(z>.55&&y<.55)continue;add(H,ico(0,v=>v.multiplyScalar(.062+rnd()*.02)),hw,Math.cos(a)*r*.145,.19+y*.165,z*.15-.015,rnd()*3,rnd()*3)}
 add(H,ico(0,v=>{v.x*=.028;v.y*=.04;v.z*=.04}),mat('#a9642f'),0,.125,.16);for(const x of[-1,1])add(H,ico(0,v=>{v.x*=.02;v.y*=.042;v.z*=.03}),mat(SK),x*.148,.14,0);
 add(H,ico(1,v=>{v.x*=.05;v.y*=.04;v.z*=.03}),hm,0,-.018,.115);add(H,box(.09,.014,.02,.005),hm,0,.079,.152);
 this.ey=[-1,1].map(x=>{const g=new T.Group();H.add(g);g.position.set(x*.057,.175,.118);const w=add(g,new T.SphereGeometry(1,20,14),mat('#fffaf0',{flat:false,grain:0}));w.scale.set(.042,.048,.028);const p=add(g,new T.SphereGeometry(1,14,10),mat('#150c08',{flat:false,grain:0,r:.2}),0,0,.022);p.scale.set(.019,.022,.01);const l=add(g,new T.SphereGeometry(1,16,8,0,6.3,0,1.57),mat('#a9642f'));l.scale.set(.046,.052,.034);return {g,p,l,x}});
 this.bw=[-1,1].map(x=>add(H,box(.075,.02,.025,.006),hm,x*.06,.25,.14,0,x*.2,0));this.mo=add(H,new T.SphereGeometry(1,16,10),mat('#3a0f10',{flat:false}),0,.047,.138);this.te=add(H,box(.055,.012,.02,.004),mat('#fff'),0,.06,.147);
 if(o.wig){for(const x of[-1,1])for(let i=0;i<4;i++)add(H,new T.CylinderGeometry(.040,.040,.085,9),hw,x*.165,.20-i*.075,.0-.01*i,1.57,0,1.57);for(let i=0;i<3;i++)add(R,box(.15-i*.022,.075,.03,.012),mat('#fbf8ef',{t:'cloth',grain:.1}),0,1.40-i*.062,.128+i*.004,-.12)}
 const b=this.bag=new T.Group();R.add(b);add(b,ico(2,v=>{const k=v.y>.55?.45:1;v.x*=.19*k*(1+(rnd()-.5)*.12);v.z*=.17*k;v.y*=.23},()=>'#2c2c36'),mat(0xffffff,{vc:1,r:.35}),0,-.24,0);add(b,new T.TorusGeometry(.04,.012,5,10),mat('#d43a2c'),0,-.05,0,1.57)}
 set(p){this.root.position.copy(p.pos);this.root.rotation.order='YXZ';this.root.rotation.set(p.rx||0,p.yaw||0,p.rz||0);const ln=p.lean||0,by=p.bob||0,sx=p.sway||0;const h=V(sx,.88+by,0),c=V(sx*1.3,1.28+by-ln*ln*.22,ln*.5),n=V(sx*1.4,1.45+by-ln*ln*.42,ln*.8);
  this.tor.set([h.clone().add(V(0,-.07,0)),h.clone().add(V(0,.03,0)),h.clone().lerp(c,.5),c.clone().add(V(0,-.05,0)),c.clone().add(V(0,.09,0)),n],[[.15,.11],[.165,.115],[.165,.115],[.195,.125],[.175,.105],[.07,.065]],V(0,0,1));this.nk.set([n.clone().add(V(0,-.03,0)),n.clone().add(V(0,.03,.005)),n.clone().add(V(0,.08,.01))],[.06,.052,.055],V(0,0,1));
  this.head.position.copy(n).add(V(0,.06,.01));this.head.rotation.set(...(p.hr||[0,0,0]),'YXZ');
  this.arms.forEach((o,i)=>{const s=c.clone().add(V(o.x*.19,.055,0)),t=V(...p.hand[i]),[e,w]=ik(s,t,.27,.26,V(o.x*.5,-.6,-.7));o.sl.set([s.clone().add(V(-o.x*.05,.01,0)),s.clone().lerp(e,.25),s.clone().lerp(e,.75)],[.085,.082,.09],V(0,.1,1));o.a.set([s.clone().lerp(e,.5),e.clone().lerp(s,.15),e.clone().lerp(w,.2),e.clone().lerp(w,.7),w],[.05,.047,.047,.038,.034],V(0,.1,1));o.h.position.copy(w);o.h.rotation.set(...(p.handr?.[i]||[0,0,Math.PI]))});
  this.legs.forEach((o,i)=>{const t=V(...(p.foot?.[i]||[o.x*.1,0,0])),a=h.clone().add(V(o.x*.085,-.05,0)),[k,e]=ik(a,t.clone().add(V(0,.09,-.03)),.41,.41,V(0,0,1));o.t.set([a,a.clone().lerp(k,.5),k,k.clone().lerp(e,.5),e],[.10,.088,.072,.068,.066],V(0,0,1));o.f.position.copy(t).add(V(0,.045,.05))});
  this.bag.position.set(...p.hand[0]);this.bag.visible=p.bag!==0;this.bag.rotation.z=p.bagr||0;
  const j=p.jaw||0;this.mo.scale.set(.034,.004+.027*j,.016);this.mo.position.y=.05-.008*j;this.te.visible=j>.25;this.ey.forEach(e=>{e.p.position.set((p.look?.[0]||0),(p.look?.[1]||0),.021);e.l.rotation.x=lerp(-1.0,.5,clamp(p.lid||0))});this.bw.forEach((b,i)=>{b.position.y=.247+.022*(p.brow||0);b.rotation.z=(i?-1:1)*(p.brT||0)})}}
export class Puffs{constructor(s,n=26){this.m=[...Array(n)].map(()=>{const m=add(s,ico(1),mat('#f4e6cd',{grain:.05,e:.12}));m.castShadow=false;m.visible=false;return m})}
 // list: [t0,pos,vel,size]
 set(t,L){this.m.forEach((m,i)=>{const p=L[i],u=p?(t-p[0])/(p[4]||.5):-1;m.visible=u>0&&u<1;if(m.visible){const e=1-(1-u)**3;m.position.set(p[1][0]+p[2][0]*e,Math.max(.03,p[1][1]+p[2][1]*e),p[1][2]+p[2][2]*e);m.scale.setScalar(p[3]*(.4+e)*(1-u*u))}})}}
