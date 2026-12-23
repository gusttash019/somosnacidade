import * as T from 'three';
export {T};
export const V=(x,y,z)=>new T.Vector3(x,y,z);
let sd=7;export const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};export const seed=s=>{sd=s};
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));export const lerp=(a,b,t)=>a+(b-a)*t;
export const ss=x=>{x=clamp(x);return x*x*(3-2*x)};
export const E={lin:x=>x,io:ss,out:x=>1-(1-x)**3,in:x=>x**3,back:x=>{const c=1.9;return 1+(c+1)*(x-1)**3+c*(x-1)**2},bounce:x=>{const n=7.5625,d=2.75;if(x<1/d)return n*x*x;if(x<2/d)return n*(x-=1.5/d)*x+.75;if(x<2.5/d)return n*(x-=2.25/d)*x+.9375;return n*(x-=2.625/d)*x+.984}};
// keys: [[t,v,ease],...]  v number|array
export function K(t,ks){if(t<=ks[0][0])return ks[0][1];for(let i=1;i<ks.length;i++)if(t<ks[i][0]){const a=ks[i-1],b=ks[i],u=(E[b[2]||'io'])((t-a[0])/(b[0]-a[0]));return Array.isArray(a[1])?a[1].map((q,j)=>lerp(q,b[1][j],u)):lerp(a[1],b[1],u)}return ks[ks.length-1][1]}
// paper-like surface grain, flat facets
const nz=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
let mo=0;
// tipos: papel (padrao), wood, woody, cloth, wall
const SC={paper:[26,26,26],wood:[1.6,26,34],woody:[26,1.6,26],cloth:[60,60,60],wall:[9,9,9],fur:[34,20,34]};
export function mat(c,o={}){const ty=o.t||'paper',g=o.grain??.10,b=o.b??({paper:.0016,wood:.0028,woody:.0026,cloth:.0022,wall:.0022,fur:.0020}[ty]),sc=SC[ty].map(q=>q*(o.freq?o.freq/26:1));const off=new T.Vector3(mo*1.37%7,mo*.73%5,mo++*2.11%9);
 const m=new T.MeshStandardMaterial({color:c??0xffffff,roughness:o.r??.8,metalness:o.m??0,flatShading:o.flat??true,vertexColors:!!o.vc,side:o.side??T.FrontSide,emissive:o.e?c:0,emissiveIntensity:o.e??0});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uO:{value:o.rest||o.vc?new T.Vector3():off},uS:{value:new T.Vector3(...sc)},uG:{value:g*2},uB:{value:g?b:0}});
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 rest;varying vec3 vR;').replace('#include <begin_vertex>','#include <begin_vertex>\nvR='+(o.rest?'rest':'position')+';');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vR;uniform vec3 uO,uS;uniform float uG,uB;'+nz).replace('#include <color_fragment>',`#include <color_fragment>\nvec3 qq=(vR+uO)*uS;float gg=n3(qq)*.55+n3(qq*2.9)*.30+n3(qq*7.1)*.15;${ty=='cloth'?'gg=gg*.6+.4*(.5+.25*(sin(vR.x*210.)+sin((vR.y+vR.z)*210.)));':''}diffuseColor.rgb*=1.+(gg-.5)*uG;${ty.startsWith('wood')?'diffuseColor.rgb*=1.-.22*smoothstep(.60,.78,n3(qq*.55+3.));':''}`)
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\nif(uB>0.){vec3 pp=-vViewPosition,sx=dFdx(pp),sy=dFdy(pp);float hx=dFdx(gg)*uB,hy=dFdy(gg)*uB;vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 nn=abs(dt)*normal-sign(dt)*(hx*r1+hy*r2);float nl=length(nn);if(nl>1e-14)normal=nn/nl;}\nif(!(dot(normal,normal)>.5))normal=vec3(0.,0.,1.);`).replace('#include <opaque_fragment>','if(!(outgoingLight.r>=0.&&outgoingLight.r<40.))outgoingLight=diffuseColor.rgb*.5;\n#include <opaque_fragment>')};
 m.customProgramCacheKey=()=>ty+!!o.rest;return m}
export function add(p,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;p.add(o);return o}
export function box(w,h,d,b=.02){// chamfered box
 const s=new T.Shape(),a=w/2-b,c=h/2-b;s.moveTo(-a,-c);s.lineTo(a,-c);s.lineTo(a,c);s.lineTo(-a,c);const g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*b),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:1});g.translate(0,0,-(d/2-b));return g}
export function ico(d,fn,col){let g=new T.IcosahedronGeometry(1,d);const p=g.attributes.position,v=V(),c=[];const cache={};
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=[v.x,v.y,v.z].map(q=>q.toFixed(3)).join();if(!cache[k]){const w=v.clone();fn&&fn(w);cache[k]=w}p.setXYZ(i,...cache[k].toArray())}
 if(col){const C=new T.Color();for(let i=0;i<p.count;i+=3){const q=V((p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3);C.set(col(q));C.multiplyScalar(1+(rnd()-.5)*.13);for(let k=0;k<3;k++)c.push(C.r,C.g,C.b)}g.setAttribute('color',new T.Float32BufferAttribute(c,3))}
 return g}
// deformable faceted tube
export class Tube{constructor(par,n,s,col,opt={}){this.n=n;this.s=s;const tri=((n-1)*s*2+2*s);this.pos=new Float32Array(tri*9);const c=new Float32Array(tri*9),C=new T.Color();this.g=new T.BufferGeometry();this.g.setAttribute('position',new T.BufferAttribute(this.pos,3).setUsage(T.DynamicDrawUsage));
  let t=0;const put=(i,j)=>{C.set(col(i,j));C.multiplyScalar(1+(rnd()-.5)*.13);for(let k=0;k<3;k++){c[t*9+k*3]=C.r;c[t*9+k*3+1]=C.g;c[t*9+k*3+2]=C.b}t++};
  for(let i=0;i<n-1;i++)for(let j=0;j<s;j++){put(i,j);put(i,j)}for(let j=0;j<s;j++)put(0,j);for(let j=0;j<s;j++)put(n-1,j);
  this.g.setAttribute('color',new T.BufferAttribute(c,3));this.g.setAttribute('rest',new T.BufferAttribute(new Float32Array(tri*9),3));this.m=new T.Mesh(this.g,opt.mat||mat(0xffffff,{vc:1,rest:1}));this.m.castShadow=this.m.receiveShadow=true;this.m.frustumCulled=false;par.add(this.m);this.first=true;this.twist=opt.twist||0}
 set(cs,rs,up,flat=null){const {n,s}=this,R=[];const tan=V(),a=V(),b=V();
  for(let i=0;i<n;i++){tan.subVectors(cs[Math.min(i+1,n-1)],cs[Math.max(i-1,0)]).normalize();a.crossVectors(up,tan).normalize();b.crossVectors(tan,a).normalize();const r=rs[i],rx=Array.isArray(r)?r[0]:r,ry=Array.isArray(r)?r[1]:r,row=[];for(let j=0;j<s;j++){const q=(j+(i%2)*.5+this.twist)/s*Math.PI*2;row.push(cs[i].clone().addScaledVector(a,Math.cos(q)*rx).addScaledVector(b,Math.sin(q)*ry))}R.push(row)}
  let o=0;const P=this.pos,w=(v)=>{P[o++]=v.x;P[o++]=v.y;P[o++]=v.z};
  for(let i=0;i<n-1;i++)for(let j=0;j<s;j++){const k=(j+1)%s,A=R[i][j],B=R[i][k],C=R[i+1][j],D=R[i+1][k];if(i%2==0){w(A);w(B);w(C);w(B);w(D);w(C)}else{w(A);w(D);w(C);w(A);w(B);w(D)}}
  for(let j=0;j<s;j++){w(cs[0]);w(R[0][(j+1)%s]);w(R[0][j])}for(let j=0;j<s;j++){w(cs[n-1]);w(R[n-1][j]);w(R[n-1][(j+1)%s])}
  if(this.first){this.g.attributes.rest.array.set(P);this.g.attributes.rest.needsUpdate=true;this.first=false}
  this.g.attributes.position.needsUpdate=true;this.R=R}}
export function ik(A,B,l1,l2,pole){const d=B.clone().sub(A);let L=d.length();const m=(l1+l2)*.999;if(L>m){B=A.clone().addScaledVector(d,m/L);L=m}d.normalize();const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x));const p=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();return [A.clone().addScaledVector(d,x).addScaledVector(p,h),B]}
export class Spring{constructor(k=90,c=9){this.k=k;this.c=c;this.x=0;this.v=0}step(target,dt){for(let i=0;i<4;i++){const h=dt/4;this.v+=(this.k*(target-this.x)-this.c*this.v)*h;this.x+=this.v*h}return this.x}}
