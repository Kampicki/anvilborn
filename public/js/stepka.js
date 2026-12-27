// Wspólne dla nowego domu: kształt odwróconego kadłuba, zorza, szklisty lód z rybami, belki po krzywej, liny, sieci, latarnie
import {THREE,B,M,rng,TAU,clamp,lerp,smooth,TX,MQT} from './util.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {limb} from './world.js';
import {blk} from './kit.js';
const V3=THREE.Vector3;
/* ---------- przekrój kadłuba ---------- */
// t: 0 = burta przy lodzie, 1 = stępka; z we współrzędnych wnętrza (rufa z drzwiami na +9.6, dziób na -27)
export const HW=z=>z>-4?9:9*Math.max(.02,1-Math.pow((-4-z)/23.4,2.2)),HH=z=>z>-12?8.6:8.6*Math.max(.05,1-Math.pow((-12-z)/15.4,2.6));
const TB=(()=>{const q=[];let l=0,p=null;for(let i=0;i<=240;i++){const a=i/240*Math.PI/2,x=Math.cos(a),y=Math.pow(1-Math.pow(x,1.7),.42);if(p)l+=Math.hypot((x-p[0])*9,(y-p[1])*8.6);q.push(p=[x,y,l])}for(const e of q)e[2]/=l;return q})();
export const prof=t=>{t=clamp(t);let a=0,b=240;while(b-a>1){const m=a+b>>1;TB[m][2]>t?b=m:a=m}const p=TB[a],q=TB[b],k=(t-p[2])/Math.max(1e-6,q[2]-p[2]);return[lerp(p[0],q[0],k),lerp(p[1],q[1],k)]};
// punkt na burcie: s = strona, o = odsunięcie do środka; zwraca też kierunki: styczny (w górę) i do środka
export const hpt=(s,t,z,o=0)=>{const W=HW(z),H=HH(z),a=prof(Math.max(0,t-.012)),b=prof(Math.min(1,t+.012)),p=prof(t),tx=(b[0]-a[0])*W,ty=(b[1]-a[1])*H,l=Math.hypot(tx,ty)||1,ux=tx/l,uy=ty/l,nx=-uy,ny=ux;return{p:[s*(p[0]*W+nx*o),p[1]*H+ny*o,z],u:[s*ux,uy,0],n:[s*nx,ny,0]}};
// ile miejsca od osi na wysokości y
export const hwAt=(z,y)=>{const H=HH(z);if(y>=H)return 0;let a=0,b=1;for(let i=0;i<14;i++){const m=(a+b)/2;prof(m)[1]*H<y?a=m:b=m}return prof(a)[0]*HW(z)};
/* ---------- belka prowadzona po krzywej ---------- */
// F: [{p,u,v,w,h}] środek, kierunek szerokości, kierunek grubości; słoje biegną wzdłuż
export function run(b,c,F,m=M.wood,ch=.12,o={}){const pos=[],nor=[],loc=[],sd=(run.s=(run.s||1)*16807%2147483647)/2147483647*9;let s=0;const R=[];for(let i=0;i<F.length;i++){const f=F[i];if(i)s+=Math.hypot(...f.p.map((v,j)=>v-F[i-1].p[j]));const q=Math.min(f.w,f.h)*ch,a=f.w/2,e=f.h/2,P=ch?[[a-q,e],[-(a-q),e],[-a,e-q],[-a,-(e-q)],[-(a-q),-e],[a-q,-e],[a,-(e-q)],[a,e-q]]:[[a,e],[-a,e],[-a,-e],[a,-e]];R.push({s,P,X:P.map(([x,y])=>f.p.map((v,j)=>v+f.u[j]*x+f.v[j]*y)),f})}
  const n=R[0].P.length,nn=(r,k)=>{const p=r.P[k],q=r.P[(k+1)%n],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1;return r.f.u.map((v,j)=>(dy*v-dx*r.f.v[j])/l)};
  const T=[new V3,new V3,new V3,new V3,new V3];const quad=(A,B1,C,D,na,nb,la,lb,lc,ld)=>{T[0].set(...B1).sub(T[1].set(...A));T[2].set(...C).sub(T[1]);T[3].crossVectors(T[0],T[2]);const ok=T[3].dot(T[4].set(...na))>=0;const v=ok?[[A,na,la],[B1,na,lb],[C,nb,lc],[A,na,la],[C,nb,lc],[D,nb,ld]]:[[A,na,la],[C,nb,lc],[B1,na,lb],[A,na,la],[D,nb,ld],[C,nb,lc]];for(const[p,q,l]of v){pos.push(...p);nor.push(...q);loc.push(...l)}};
  for(let i=0;i<R.length-1;i++){const a=R[i],d=R[i+1];for(let k=0;k<n;k++){if(o.skip?.includes(k))continue;const k2=(k+1)%n,L=(r,q)=>[r.P[q][0]+sd,r.s+sd*2,r.P[q][1]+sd*1.7];quad(a.X[k],a.X[k2],d.X[k2],d.X[k],nn(a,k),nn(d,k),L(a,k),L(a,k2),L(d,k2),L(d,k))}}
  if(!o.open)for(const[r,e]of[[R[0],-1],[R.at(-1),1]]){const f=r.f,d=new V3(...f.u).cross(new V3(...f.v)),i=e<0?1:R.length-1,dir=new V3(...R[i].f.p).sub(new V3(...R[i-1].f.p)).multiplyScalar(e);if(d.dot(dir)<0)d.negate();d.normalize();const N=d.toArray();for(let k=1;k<n-1;k++){const A=r.X[0],Q=r.X[k],C=r.X[k+1];T[0].set(...Q).sub(T[1].set(...A));T[2].set(...C).sub(T[1]);const ok=T[3].crossVectors(T[0],T[2]).dot(d)>=0;for(const q of ok?[0,k,k+1]:[0,k+1,k]){pos.push(...r.X[q]);nor.push(...N);loc.push(r.P[q][0]+sd,r.P[q][1]*.4+sd,sd)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));b.put(g,c,[0,0,0],[0,0,0],[1,1,1],m);b.g.at(-1).setAttribute('aLoc',new THREE.Float32BufferAttribute(loc,3));return b}
// rura po krzywej: liny, kości, korzenie
export function tube(b,c,P,r,m=M.cloth,sg=7,n=0){const cv=new THREE.CatmullRomCurve3(P.map(p=>new V3(...p))),N=n||Math.max(4,P.length*4),fr=cv.computeFrenetFrames(N,false),pos=[],nor=[],loc=[],L=cv.getLength(),rr=typeof r==='function'?r:()=>r,sd=(run.s=(run.s||1)*16807%2147483647)/2147483647*9,Q=[];for(let i=0;i<=N;i++){const p=cv.getPoint(i/N),R=rr(i/N),a=[];for(let k=0;k<=sg;k++){const w=k/sg*TAU,n1=fr.normals[i].clone().multiplyScalar(Math.cos(w)).addScaledVector(fr.binormals[i],Math.sin(w));a.push([p.clone().addScaledVector(n1,R).toArray(),n1.toArray(),[Math.cos(w)*R+sd,i/N*L+sd,Math.sin(w)*R+sd]])}Q.push(a)}
  for(let i=0;i<N;i++)for(let k=0;k<sg;k++)for(const[a,e]of[[i,k],[i,k+1],[i+1,k+1],[i,k],[i+1,k+1],[i+1,k]]){const q=Q[a][e];pos.push(...q[0]);nor.push(...q[1]);loc.push(...q[2])}
  // w razie odwróconych ścianek
  {const A=new V3(...pos.slice(0,3)),B1=new V3(...pos.slice(3,6)),C=new V3(...pos.slice(6,9)),d=B1.sub(A).cross(C.sub(A));if(d.dot(new V3(...nor.slice(0,3)))<0)for(const X of[pos,nor,loc])for(let i=0;i<X.length;i+=9)for(let j=0;j<3;j++){const t=X[i+3+j];X[i+3+j]=X[i+6+j];X[i+6+j]=t}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));b.put(g,c,[0,0,0],[0,0,0],[1,1,1],m);b.g.at(-1).setAttribute('aLoc',new THREE.Float32BufferAttribute(loc,3));return b}
const ROPE=0xa08a5c;
// zwisająca lina
export const rope=(b,a,e,sag=.4,r=.018,c=ROPE,n=6)=>tube(b,c,Array.from({length:n+1},(_,i)=>{const t=i/n;return[lerp(a[0],e[0],t),lerp(a[1],e[1],t)-sag*4*t*(1-t),lerp(a[2],e[2],t)]}),r,M.cloth,5,n*2);
// zwój liny
export const coil=(b,x,y,z,R=.3,n=4,r=.028,c=ROPE)=>{for(let k=0;k<n;k++)for(let j=0;j<2+(k<2);j++)b.tor(c,R-j*r*1.9-.01*(k%2),r,[x+.01*(k%3),y+r+k*r*1.7,z-.008*(k%2)],[Math.PI/2,0,k],M.cloth)};
// sieć rozpięta na płachcie f(u,v)
export const net=(b,f,nu,nv,r=.007,c=0x8a7a58)=>{for(let i=0;i<=nu;i++)for(let j=0;j<nv;j++){const a=f(i/nu+(j%2)*.5/nu,j/nv),e=f(i/nu+((j+1)%2)*.5/nu,(j+1)/nv),d=f(i/nu+(j%2?1:0)/nu-(j%2?0:.0)/nu,(j+1)/nv);limb(b,c,a,e,r,r,M.cloth,3);if(j%2?i<nu:i>0)limb(b,c,a,j%2?d:f((i-.5)/nu,(j+1)/nv),r,r,M.cloth,3)}};
// ogniwo łańcucha i szczelina klepki: tanie bryły, bo jest ich dużo
const LK={};export const link=(b,c,R,r,p,ro,m=M.rust)=>b.put(LK[R+'_'+r]??=new THREE.TorusGeometry(R,r,4,9),c,p,ro,[1,1,1],m);const BX=new THREE.BoxGeometry(1,1,1);export const seam=(b,c,w,h,d,p,ro)=>b.put(BX,c,p,ro,[w,h,d],M.cloth);
/* ---------- latarnia okrętowa ---------- */
export function lantern(b,x,y,z,k=1,c=0xffb45a,chain=0,gl=3.4){const P=(a,h,e)=>[x+a*k,y+h*k,z+e*k],me=[.38,.85,0,6];for(let i=0;i<chain/.055;i++)link(b,0x3a3430,.030,.008,[x,y+.40*k+.03+i*.055,z],[0,i%2*1.57,0]);b.cyl(0x7a5a30,.02*k,.19*k,.15*k,P(0,.27,0),[0,0,0],me,10);b.sph(0x8a6a38,.04*k,P(0,.36,0),[0,0,0],me,8);b.cyl(0x7a5a30,.17*k,.20*k,.06*k,P(0,-.16,0),[0,0,0],me,10);b.cyl(0x5a4224,.12*k,.16*k,.03*k,P(0,-.20,0),[0,0,0],me,10);for(let i=0;i<5;i++){const a=i*TAU/5;b.cyl(0x7a5a30,.010*k,.010*k,.34*k,P(Math.cos(a)*.155,.03,Math.sin(a)*.155),[0,0,0],me,5)}b.tor(0x7a5a30,.158*k,.010*k,P(0,.05,0),[Math.PI/2,0,0],me);b.sph(c,[.075*k,.125*k,.075*k],P(0,.0,0),[0,0,0],[.5,0,gl,0],10);b.sph(0xfff0c8,[.034*k,.07*k,.034*k],P(0,-.01,0),[0,0,0],[.5,0,gl*2.2,0],8)}
/* ---------- beczka, skrzynka ---------- */
export const keg=(b,x,y,z,r=.34,h=.9,o={})=>{const q=new B(),c=o.c||0x6a4a30,n=14;q.lathe(c,[[r*.84,0],[r*.95,h*.2],[r,h*.5],[r*.95,h*.8],[r*.84,h]],1,[0,0,0],[0,0,0],M.wood,0,20);for(let i=0;i<n;i++){const a=i/n*TAU;seam(q,0x2a1c12,.010,h*.98,.012,[Math.cos(a)*r*.955,h/2,Math.sin(a)*r*.955],[0,-a,0])}for(const y1 of[.08,.30,.70,.92])q.tor(0x4a423c,r*(y1>.2&&y1<.8?.985:.885),.019,[0,h*y1,0],[Math.PI/2,0,0],M.rust);q.cyl(c,r*.82,r*.82,.03,[0,h-.03,0],[0,0,0],M.wood,16);const m=new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx||0,o.ry||0,o.rz||0,'YXZ')),new V3(1,1,1));for(const g of q.g){g.applyMatrix4(m);b.g.push(g)}};
// szron i lód: czapa śniegu na przedmiocie i sople
export const ICEM=[.10,.05,.10,0],SNOWM=[.86,0,.05,0],SNOWC=0xdfeaf2;
export const icicle=(b,x,y,z,l,r=.05,c=0x9fd8e4)=>{b.cone(c,r,l,[x,y-l/2,z],[Math.PI,0,0],ICEM,7);b.cone(c,r*.6,l*.55,[x+r*1.3,y-l*.27,z+r*.5],[Math.PI,0,0],ICEM,6)};
// odłam lodu: bryła ścięta płaszczyznami, z ostrymi krawędziami i jasnym wierzchem
const BG={};export const berg=k=>BG[k%=7]??=(()=>{const g=new THREE.IcosahedronGeometry(1,2),P=g.attributes.position,R=rng(k*17+3),D=Array.from({length:12},()=>{const a=R()*TAU,u=R()*1.7-.7,q=Math.sqrt(Math.max(0,1-u*u));return[Math.cos(a)*q,u,Math.sin(a)*q,.50+R()*.34]});for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);let m=1;for(const d of D){const e=x*d[0]+y*d[1]+z*d[2];if(e>d[3])m=Math.min(m,d[3]/e)}P.setXYZ(i,x*m,y*m+x*m*.22*(k%2?1:-1),z*m)}g.deleteAttribute('normal');g.deleteAttribute('uv');const q=mergeVertices(g,1e-4);q.computeVertexNormals();return q})();
// nasuń na ostatnią bryłę śnieg od góry i głęboki turkus od dołu
export const frostTop=(b,c=0x1f6f88)=>{const g=b.g.at(-1),P=g.attributes.position,N=g.attributes.normal,C=g.attributes.color,A=g.attributes.aMat,k=new THREE.Color(c),w=new THREE.Color(0xeef4fa),q=new THREE.Color;let y0=1e9,y1=-1e9;for(let i=0;i<P.count;i++){y0=Math.min(y0,P.getY(i));y1=Math.max(y1,P.getY(i))}y0=Math.max(y0,-.1);for(let i=0;i<P.count;i++){const v=clamp((P.getY(i)-y0)/(y1-y0||1)),s=smooth(.45,.75,N.getY(i)+.25*(v-.5));q.fromBufferAttribute(C,i).lerp(k,(1-v)*.55).multiplyScalar(.85+.3*v).lerp(w,s*.92);C.setXYZ(i,q.r,q.g,q.b);A.setX(i,lerp(A.getX(i),.85,s));A.setZ(i,A.getZ(i)*(1-s*.6))}};
// ciemna deska za zamkniętymi wrotami, żeby przez szparę nie było widać nieba
export const doorBack=(L,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(3.7,3.9).translate(0,1.95,0),new THREE.MeshBasicMaterial({color:0x0c0706,side:2,fog:false}));m.position.z=z;L.scene.add(m);Object.defineProperty(m,'visible',{get:()=>!L.dl||Math.abs(L.dl[0].rotation.y)<.004,set(){}})};
/* ---------- zorza ---------- */
export const SUNP=new V3(-.40,.115,-.91).normalize();
export const AUR=`uniform highp sampler3D tZ;uniform float t;
float a3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return texture(tZ,(i+f+.5)*.03125).r;}
// wstęgi: cienkie grzbiety szumu na płaszczyźnie, wyciągnięte w górę na kilkanaście warstw
vec3 aurora(vec3 d,float j,int N){if(d.y<.035)return vec3(0.);vec3 s=vec3(0.);float fa=smoothstep(.035,.20,d.y);
  for(int i=0;i<N;i++){float k=(float(i)+j)/float(N),h=1.+k*.85;vec2 p=d.xz/(d.y+.10)*h;
    vec2 q=p*vec2(.30,.46);q+=.75*vec2(a3(vec3(p*.22,t*.021)),a3(vec3(p*.22+7.,t*.017+3.)))-.4;
    float r=1.-abs(a3(vec3(q*1.6,t*.030+1.))*2.-1.);r=smoothstep(.80,1.,r);
    float ray=.45+.75*a3(vec3(p*5.2+q*3.,t*.16));float b=r*ray*(.30+a3(vec3(p*.13+3.,t*.012))*1.1);
    vec3 c=mix(vec3(.05,1.,.62),mix(vec3(.10,.72,1.),vec3(.95,.25,.80),smoothstep(.45,1.,k)),smoothstep(.08,.55,k));
    s+=c*b*exp(-k*2.1)*smoothstep(0.,.10,k+.03);}
  return s*fa*(9./float(N));}
vec3 sky0(vec3 d,vec3 sd){float h=max(d.y,0.),az=clamp(dot(normalize(d.xz+1e-5),normalize(sd.xz))*.5+.5,0.,1.);
  vec3 hz=mix(vec3(.20,.26,.46),vec3(1.05,.40,.36),pow(az,2.2)),md=mix(vec3(.045,.17,.28),vec3(.24,.17,.36),pow(az,2.)),zn=vec3(.008,.030,.070);
  vec3 c=mix(hz,md,smoothstep(0.,.17,h));c=mix(c,zn,smoothstep(.09,.62,h));float g=max(dot(d,sd),0.);c+=vec3(1.5,.62,.30)*pow(g,60.)*.55+vec3(1.1,.42,.36)*pow(g,7.)*.28;return c;}
`;
// kopuła nieba dla podwórza i dla dziur w kadłubie
export const skyMat=(o={})=>new THREE.ShaderMaterial({side:1,depthWrite:false,fog:false,uniforms:{t:MQT,tZ:TX.tZ,sd:{value:SUNP},k:{value:o.k??1},st:{value:o.stars??1}},vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader:`varying vec3 d;uniform vec3 sd;uniform float k,st;${AUR}void main(){vec3 v=normalize(d);float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 c=sky0(v,sd);
  // cienkie chmury przy horyzoncie
  float w=a3(vec3(v.xz/(abs(v.y)+.09)*vec2(.55,1.9),t*.01))*.6+a3(vec3(v.xz/(abs(v.y)+.09)*vec2(1.4,5.),t*.013))*.4;c=mix(c,c*1.5+vec3(.10,.035,.05),smoothstep(.52,.80,w)*smoothstep(.0,.05,v.y)*smoothstep(.36,.10,v.y)*.8);
  c+=aurora(v,j,${o.n||13})*.62;if(st>0.){vec3 q=v*150.,f=fract(q)-.5;vec3 i=floor(q);float r=fract(sin(dot(i,vec3(12.98,78.2,37.7)))*43758.5);c+=vec3(.8,.9,1.)*step(.9965,r)*smoothstep(.30,.0,length(f))*smoothstep(.12,.45,v.y)*(.6+.5*sin(t*2.+r*900.))*1.5;}
  gl_FragColor=vec4(clamp(c*k,0.,40.),1.);}`});
/* ---------- lód ---------- */
// SN = kod liczący pokrycie śniegiem sn i zmrożenie fr z położenia w (świat); SKY: odbicie nieba liczone wprost, MIR: lustro z tekstury
export function iceMat(o={}){const u={tZ:TX.tZ,t:MQT,sd:{value:SUNP},uSh:{value:o.shadow||new THREE.Vector4(0,-6,0,0)},uHl:{value:o.holes||[new V3(0,0,-1),new V3(0,0,-1),new V3(0,0,-1),new V3(0,0,-1),new V3(0,0,-1),new V3(0,0,-1)]},uGl:{value:new THREE.Color(o.glow||0x0a5a6a)}};
  const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.1,metalness:0,envMapIntensity:o.env??.5});m.userData.ice=u;if(o.sky)m.defines.ISKY=1;if(o.lamps){m.defines.ILMP=o.lamps.length;u.uLm={value:o.lamps};u.uLc={value:o.lcol};u.uHk=o.hk||{value:0}}if(o.fish){m.defines.IFISH=o.fish;m.defines.IFOX=(o.fox||0).toFixed(1)}
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 iw;').replace('#include <project_vertex>','#include <project_vertex>\niw=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 iw;uniform vec3 sd,uGl,uHl[6];uniform vec4 uSh;
#ifdef ILMP
uniform vec4 uLm[ILMP];uniform vec3 uLc[ILMP];uniform float uHk;
#endif
${AUR}
float iro,isn,icr;vec3 ive,iwn;
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
// pęknięcia: krawędzie nierównych pól, miejscami urwane
float vor(vec2 p){vec2 g=floor(p),f=fract(p);float a=9.,b=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(float(i),float(j)),h=vec2(h21(g+o),h21(g+o+31.7)),r=o+h-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
float crk(vec2 p,float w){vec2 q=p+.34*vec2(a3(vec3(p*1.9,1.)),a3(vec3(p*1.9,9.)))+.10*vec2(a3(vec3(p*7.,3.)),a3(vec3(p*7.,5.)));float a=vor(q*.30),b=vor(q*.85+9.),m=a3(vec3(p*.24,6.)),n=a3(vec3(p*.5+7.,2.));return max(smoothstep(w*1.7,0.,a)*smoothstep(.34,.50,m),.55*smoothstep(w*1.6,0.,b)*smoothstep(.55,.66,n));}
// ryba widziana z góry: nos w +x, długość około 1; rgb i krycie. k losuje gatunek: golec, okoń, makrela, troć
vec4 fsh(vec2 p,float ph,float k,float bl){float sw=smoothstep(.40,-.60,p.x);p.y+=(.085*sw*sw+.012)*sin(p.x*5.2+t*6.5+ph);
 float x=p.x,y=p.y,ay=abs(y),u=(x+.36)/.86,U=clamp(u,.001,.999),w=.245*pow(U,.62)*pow(1.-U,.46)+.020*smoothstep(.35,0.,U)*step(0.,u),e=ay/max(w,.004);
 float body=smoothstep(bl,-bl,ay-w)*smoothstep(-.01,.02,u)*smoothstep(1.005,.985,u);
 // ogon rozwidlony, z promieniami
 float tx=(-.31-x)/.30,th=mix(.016,.175,pow(clamp(tx,0.,1.),1.25)),tail=smoothstep(bl,-bl,ay-th)*step(0.,tx)*smoothstep(bl,-bl,tx*.30-.155-ay*.80),ray=.72+.28*sin(y/max(th,.01)*17.);
 // płetwy piersiowe i brzuszne wiosłują
 float fl=.55+.22*sin(t*2.3+ph);vec2 f=vec2(x-.17,ay-.085);f=vec2(f.x*cos(fl)-f.y*sin(fl),f.x*sin(fl)+f.y*cos(fl));f=vec2(-f.x,f.y);vec2 q=vec2(x-.15,ay-.09);float ca=cos(2.45+fl*.35),sa=sin(2.45+fl*.35);q=vec2(q.x*ca+q.y*sa,-q.x*sa+q.y*ca);float pf=smoothstep(bl*7.,-bl*7.,length(vec2((q.x-.085)/.105,q.y/(.022+.24*max(q.x,0.))))-1.);
 vec2 v=vec2(x+.12,ay-.075);v=vec2(v.x*-.80+v.y*.60,-v.x*.60-v.y*.80);float vf=smoothstep(bl*9.,-bl*9.,length(vec2((v.x-.045)/.060,v.y/(.012+.26*max(v.x,0.))))-1.);
 vec3 bk,sd2,fn;if(k<.30){bk=vec3(.05,.13,.15);sd2=vec3(1.,.30,.07);fn=vec3(1.,.34,.10);}else if(k<.55){bk=vec3(.08,.17,.07);sd2=vec3(.72,.68,.22);fn=vec3(.95,.22,.07);}else if(k<.80){bk=vec3(.02,.14,.24);sd2=vec3(.52,.86,.90);fn=vec3(.22,.50,.58);}else{bk=vec3(.16,.08,.17);sd2=vec3(.95,.62,.66);fn=vec3(.62,.30,.44);}
 vec3 c=mix(bk,sd2,smoothstep(.18,.92,e));
 // wzór na grzbiecie i drobna łuska
 float sp=0.;if(k<.30||k>=.80){vec2 g=vec2(x*17.,y*21.),fg=fract(g)-.5;sp=smoothstep(.34,.20,length(fg-.22*(vec2(h21(floor(g)),h21(floor(g)+5.))-.5)))*step(.42,h21(floor(g)+ph));c=mix(c,k<.5?vec3(1.,.78,.50):vec3(.10,.04,.09),sp*.75*smoothstep(1.,.75,e)*smoothstep(.93,.80,u));}
 else{sp=smoothstep(.05,.45,sin(x*(k<.55?34.:58.)+(k<.55?0.:sin(ay*46.)*1.4)+ph));c=mix(c,bk*.45,sp*.80*smoothstep(.95,.55,e)*smoothstep(.82,.70,u));}
 float sc=sin(x*95.+cos(y*120.)*1.2)*sin(y*120.);c*=.90+.16*sc*(1.-smoothstep(.76,.80,u));
 c+=vec3(.55,.85,.85)*pow(max(0.,1.-abs(e-.62)*3.2),2.)*(.07+.26*pow(.5+.5*sin(t*1.7+ph+x*5.),6.));c*=1.-.42*smoothstep(.10,.02,e)*smoothstep(-.02,.10,u)*smoothstep(.80,.60,u);
 c*=1.-.55*smoothstep(.016,.004,abs(u-.775+.055*e*e))*step(.25,e);
 vec2 ey=vec2(x-.365,ay-.058);float er=length(ey);c=mix(c,vec3(1.,.72,.25),smoothstep(.028,.022,er));c=mix(c,vec3(.01),smoothstep(.019,.014,er));
 vec3 fc=fn*(.55+.45*ray);float A=max(body,max(tail*.88,max(pf,vf)*.80));vec3 o=mix(fc*(1.-.25*smoothstep(.2,1.,tx)),c,body);return vec4(o,A);}`)
    .replace('#include <color_fragment>',`#include <color_fragment>
{vec3 V=normalize(cameraPosition-iw);vec2 pr=V.xz/max(V.y,.16)*.72;vec2 P=iw.xz;float sn=0.,fr=0.;vec3 w=iw;${o.SN||''}
 isn=clamp(sn,0.,1.);float dk=a3(vec3(P*.16,3.));
 // głębia: im dalej w dół, tym ciemniej i bardziej turkusowo
 vec3 c=mix(vec3(.0025,.020,.032),vec3(.006,.085,.105),smoothstep(.25,.75,a3(vec3((P-pr*2.2)*.22,t*.02))*.7+dk*.3));
 float dkf=0.;
 // pęknięcia jako pionowe tafle w głąb
 float ck=0.;for(int i=0;i<4;i++){float d=float(i)*.11;ck=max(ck,crk(P-pr*d,.013+.004*float(i))*(1.-float(i)*.24));}
 c+=vec3(.16,.42,.47)*ck*.36;float c0=crk(P,.010);icr=c0;
 // pęcherze powietrza zamarznięte warstwami
 float bb=0.;for(int i=0;i<3;i++){vec2 q=(P-pr*(.10+.16*float(i)))*(3.4+1.7*float(i)),k=floor(q);float r=h21(k+float(i)*17.),d=length(fract(q)-.5-.25*(vec2(h21(k+3.),h21(k+7.))-.5));bb=max(bb,step(.62,r)*smoothstep(.34*r,.34*r-.09,d)*(.55+.45*smoothstep(.10,.30*r,d))*smoothstep(.52,.70,a3(vec3(P*.30,11.)))*(1.-.25*float(i)));}
 c+=vec3(.20,.42,.46)*bb*.32;
 #ifdef IFISH
 // ryby pod lodem i wielki cień, który co jakiś czas przepływa
 {vec3 ov=vec3(.16,.42,.47)*ck*.36+vec3(.20,.42,.46)*bb*.32;float KA=0.;vec3 KC=vec3(0.);for(int i=0;i<IFISH;i++){float f=float(i),dq=h21(vec2(f,4.)),sg=mod(f,2.)<.5?1.:-1.,a=t*(.10+.035*h21(vec2(f,2.)))*sg+f*2.4,R=1.6+3.0*h21(vec2(f,5.));vec2 Q=P-pr*(.65+.60*dq);vec2 ce=vec2(sin(a)*R,cos(a*1.0)*R*1.9-3.)+vec2(1.2*sin(a*2.3+f),.9*cos(a*1.7))+vec2(IFOX*sg,0.);
  float zs=1.05+.70*h21(vec2(f,9.));vec2 q=Q-ce;if(dot(q,q)>zs*zs*.62)continue;float a2=a+.02;vec2 c2=vec2(sin(a2)*R,cos(a2)*R*1.9-3.)+vec2(1.2*sin(a2*2.3+f),.9*cos(a2*1.7))+vec2(IFOX*sg,0.),dr=normalize(c2-ce)*sg;q+=.016*vec2(sin(P.y*7.+t*1.6),sin(P.x*8.-t*1.3));q=vec2(dot(q,dr),dot(q,vec2(-dr.y,dr.x)))/zs;
  vec4 F=fsh(q,f*3.,fract(f*.37+.12),.010+.014*dq);float hl=smoothstep(1.,.25,length(q*vec2(1.5,3.6)));c*=1.-.45*hl;ov*=1.-.3*hl;vec3 fcl=mix(F.rgb*F.rgb*.40+F.rgb*.05,vec3(.006,.085,.115),.12+.34*dq);KC=mix(KC,fcl,F.a);KA=max(KA,F.a);}
 c=mix(c,KC+ov*.55,KA);dkf=KA*.35;}
 #endif
 {vec2 Q=P-pr*3.6-uSh.xy;float L=1.;Q=vec2(dot(Q,vec2(cos(uSh.z),sin(uSh.z))),dot(Q,vec2(-sin(uSh.z),cos(uSh.z))));Q.y+=.8*sin(Q.x*.35-t*.9)*smoothstep(3.,-7.,Q.x);float wd=1.75*smoothstep(-9.5,1.5,Q.x)*smoothstep(6.2,3.4,Q.x)+.12;float e=max(abs(Q.y)-wd,abs(Q.x+1.2)-8.3);float fn=max(abs(Q.x-1.1-abs(Q.y)*-.45)-.65,abs(Q.y)-3.6);float tl=max(abs(Q.x+9.2+abs(Q.y)*.5)-.5,abs(Q.y)-2.1);e=min(e,min(fn,tl));c*=1.-uSh.w*.93*smoothstep(.55,-.55,e);c+=uSh.w*vec3(.02,.20,.20)*smoothstep(.9,.0,abs(e))*.35;}
 // przeręble: ciemna woda
 float ho=0.;for(int i=0;i<6;i++)if(uHl[i].z>0.){float d=length(P-uHl[i].xy)-uHl[i].z*(.90+.22*a3(vec3(normalize(P-uHl[i].xy+1e-4)*1.8+float(i)*5.,2.)));ho=max(ho,smoothstep(.05,-.05,d));isn=mix(isn,1.,smoothstep(.30,.05,abs(d-.16))*.75*step(0.,d));fr=max(fr,smoothstep(.5,.0,abs(d)));}
 c=mix(c,vec3(.001,.010,.016),ho);isn*=1.-ho;
 vec3 sc=vec3(.60,.71,.80)*(.80+.40*a3(vec3(P*2.3,5.)));float gr=a3(vec3(P*9.,1.));isn=smoothstep(.18,.82,isn+(gr-.5)*.30*step(.01,isn)*step(isn,.99));fr=clamp(fr,0.,1.)*(1.-isn)*(1.-ho);
 // rysy od płóz i nóg
 float scr=smoothstep(.985,1.,a3(vec3(P.x*31.+P.y*7.,P.y*2.2-P.x*.7,3.)))*.5;c+=vec3(.10,.17,.19)*(scr*.6+fr*(.45+.55*gr)*1.1);c+=vec3(.30,.55,.60)*c0*.22;
 fr*=1.-.75*dkf;diffuseColor.rgb=mix(c*.52+vec3(.008,.016,.020)*(1.-dkf),sc,isn);ive=(c*1.15+uGl*(.05+.10*dk))*(1.-isn);
 iro=mix(mix(.055+.10*a3(vec3(P*1.1,8.))+.35*c0,.42,fr*.8),.92,isn);iro=mix(iro,.03,ho);
 // drobne falowanie tafli
 vec2 e2=vec2(.03,0.);float s1=mix(1.1,3.4,ho),n0=a3(vec3(P*s1,8.+ho*t*1.2)),n1=a3(vec3((P+e2.xy)*s1,8.+ho*t*1.2)),n2=a3(vec3((P+e2.yx)*s1,8.+ho*t*1.2));float sg=mix(.010,.05,ho)+.09*isn;float g0=isn*a3(vec3(P*1.7,2.)),g1=isn*a3(vec3((P+e2.xy)*1.7,2.)),g2=isn*a3(vec3((P+e2.yx)*1.7,2.));iwn=normalize(vec3(-(n1-n0)*sg/.03-(g1-g0)*.12/.03,1.,-(n2-n0)*sg/.03-(g2-g0)*.12/.03));}`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=iro;').replace('#include <normal_fragment_maps>','if(abs(normalize(cross(dFdx(iw),dFdy(iw))).y)>.5)normal=normalize((viewMatrix*vec4(normalize(iwn+vec3(0.,.0,0.)),0.)).xyz);')
    .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=ive;{vec3 V=normalize(cameraPosition-iw),N=iwn;float f=pow(1.-clamp(dot(V,N),0.,1.),5.);f=(.045+.80*f)*(1.-isn*.97)*(1.-smoothstep(.15,.8,iro));
      #ifdef ISKY
      vec3 r=reflect(-V,N);r.y=abs(r.y)+.004;vec3 q=sky0(r,sd)+aurora(r,.5,4)*.62;totalEmissiveRadiance+=q*f*1.15;
      #endif
      #ifdef ILMP
      // odbicia lamp i paleniska: jak blisko źródła przechodzi odbity promień
      {vec3 r=normalize(reflect(-V,normalize(N*vec3(2.2,1.,2.2))));r.y=abs(r.y);float g=(.10+.9*pow(1.-clamp(dot(V,N),0.,1.),3.))*(1.-isn)*(1.-.6*smoothstep(.2,.6,iro));for(int i=0;i<ILMP;i++){vec3 d=uLm[i].xyz-iw;float a=dot(d,r);if(a>0.){float q=length(d-r*a);totalEmissiveRadiance+=uLc[i]*g*(exp(-q*q*uLm[i].w)*2.4+exp(-q*2.2)*.05)*(i==0?1.+uHk:1.);}}
       float up=a3(vec3(iw.x+r.x/max(r.y,.08)*3.5,1.,iw.z+r.z/max(r.y,.08)*3.5)*vec3(.35,1.,1.1));totalEmissiveRadiance+=vec3(.030,.022,.016)*up*g*2.;}
      #endif
      }`)
  };m.customProgramCacheKey=()=>'kra'+(o.sky?1:0)+(o.lamps?.length||0)+(o.fish||0)+(o.SN||'').length+(o.key||'');return m}
