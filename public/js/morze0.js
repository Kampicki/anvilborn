// Narzędzia do stworów z Zamarzniętego Morza: miękkie bryły na własnym szkielecie, dalszy widok, pozy na sprężynach
import {THREE,B,M,rng,TAU,clamp,lerp,smooth,noise,stdMat,bodyMat,texNow} from './util.js';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {skinned,model} from './mesh.js';
import {furMat,Strips,C3,mixC,mulC,scatter,eye} from './futro.js';
import {limb} from './world.js';import {tor as ltor} from './stroje.js';import {links,horn} from './bossy.js';
import {swp} from './gkit.js';
const V=THREE.Vector3;
export const hx=h=>C3(h);
/* budowniczy: każda bryła pamięta, do których kości należy; fl 1 zawsze, 0 tylko z bliska, 2 tylko z daleka */
export class SB extends B{constructor(w){super();this.wf=w;this.fl=1}
  on(w){this.wf=w;return this}
  put(...a){super.put(...a);this.g[this.g.length-1].userData={w:this.wf,f:this.fl};return this}
  near(f){const o=this.fl;this.fl=0;f(this);this.fl=o;return this}
  far(f){const o=this.fl;this.fl=2;f(this);this.fl=o;return this}}
/* waga wzdłuż łańcucha stawów: płynne przejście w okolicy stawu */
export const chain=(J,ns,h=.42)=>{const P=ns.map(n=>new V(...J[n])),L=[0];for(let i=1;i<P.length;i++)L[i]=L[i-1]+P[i].distanceTo(P[i-1]);const a=new V,b=new V,q=new V;return(x,y,z)=>{let bs=0,bd=1e9;q.set(x,y,z);for(let i=0;i<P.length-1;i++){a.copy(P[i+1]).sub(P[i]);const l=a.length()||1e-6;a.divideScalar(l);b.copy(q).sub(P[i]);let s=b.dot(a);if(i<P.length-2)s=Math.min(s,l);if(i)s=Math.max(s,0);const d=b.addScaledVector(a,-s).lengthSq();if(d<bd-1e-9){bd=d;bs=L[i]+s}}
    for(let k=1;k<P.length;k++){const w=h*Math.min(L[k]-L[k-1],k<P.length-1?L[k+1]-L[k]:L[k]-L[k-1]);if(bs<L[k]+w){if(bs<=L[k]-w)return[[ns[k-1],1]];const f=smooth(L[k]-w,L[k]+w,bs);return[[ns[k-1],1-f],[ns[k],f]]}}return[[ns[ns.length-1],1]]}};
/* barwa i materiał po wierzchołkach ostatniej bryły: f(p,n) -> mnożnik | [r,g,b] | {c,r,m,g} */
export const paint=(b,f,k=1)=>{for(let z=b.g.length-k;z<b.g.length;z++){const q=b.g[z],P=q.attributes.position,N=q.attributes.normal,C=q.attributes.color,A=q.attributes.aMat;for(let i=0;i<P.count;i++){const r=f([P.getX(i),P.getY(i),P.getZ(i)],[N.getX(i),N.getY(i),N.getZ(i)]);if(r===undefined)continue;if(typeof r==='number')C.setXYZ(i,C.getX(i)*r,C.getY(i)*r,C.getZ(i)*r);else if(Array.isArray(r))C.setXYZ(i,...r);else{if(r.c)C.setXYZ(i,...r.c);if(r.r!==undefined)A.setX(i,r.r);if(r.m!==undefined)A.setY(i,r.m);if(r.g!==undefined)A.setZ(i,r.g)}}}return b};
const IC={};const ico=d=>IC[d]||(IC[d]=(()=>{const g=new THREE.IcosahedronGeometry(1,d);g.deleteAttribute('uv');g.deleteAttribute('normal');return mergeVertices(g,1e-4)})());
const n3=(x,y,z)=>(noise(x+31.4,y+z*.7+11)+noise(y-z*.6+7.7,z+x*.4+23)+noise(z+x*.5+3.1,x-y*.5+17))/3;
export {n3};
/* bryła z falującą powierzchnią: f(x,y,z na kuli) -> mnożnik promienia */
export const blob=(b,c,s,p,o={})=>{const g=ico(o.d??5).clone(),P=g.attributes.position,a=o.amp??.08,fr=o.fr??2.4,sd=o.sd||0;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),k=(1+(n3(x*fr+sd,y*fr+sd,z*fr)-.5)*2*a+(n3(x*fr*2.7+sd,y*fr*2.7,z*fr*2.7+sd)-.5)*a)*(o.f?o.f(x,y,z):1);P.setXYZ(i,x*k*s[0],y*k*s[1],z*k*s[2])}g.computeVertexNormals();b.put(g,c,p,o.r||[0,0,0],[1,1,1],o.m||M.hide);if(o.col)paint(b,o.col);return b};
/* walec prowadzony po krzywej, z tańszą wersją na dal */
export const tube=(b,c,pts,rad,m,o={})=>{const n=o.n||12,k=o.k||10;if(o.lod===0||b.fl!==1)return swp(b,c,pts,rad,m,{...o,n,k});b.near(()=>swp(b,c,pts,rad,m,{...o,n,k}));b.far(()=>swp(b,c,pts,rad,m,{...o,n:Math.max(3,Math.round(n*.5)),k:Math.max(4,Math.round(k*.6)),col:o.colF||undefined}));return b};
/* płetwa, płat, liść: siatka f(u,v) z grubością, dwustronna dzięki materiałowi */
export const fin=(b,c,f,nu,nv,m,col)=>{const P=[],I=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(...f(i/nu,j/nv));for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i;I.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();b.put(g,c,[0,0,0],[0,0,0],[1,1,1],m);if(col)paint(b,col);return b};
/* scala bryły w jedną siatkę ze skórą; stawy names, wagi z wf */
export function weave(b,names,min=.085){const id=n=>{const i=names.indexOf(n);if(i<0)throw new Error('staw '+n);return i},nr=[],fr=[];let o=0;const bx=new V;for(const g of b.g){const{w,f}=g.userData,P=g.attributes.position,n=P.count,I=new Uint8Array(n*4),W=new Float32Array(n*4);if(typeof w==='string'){const k=id(w);for(let i=0;i<n;i++){I[i*4]=k;W[i*4]=1}}else for(let i=0;i<n;i++)w(P.getX(i),P.getY(i),P.getZ(i)).forEach(([a,q],c)=>{I[i*4+c]=id(a);W[i*4+c]=q});
    g.setAttribute('skinIndex',new THREE.BufferAttribute(I,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(W,4));g.computeBoundingBox();const sm=f===1&&g.boundingBox.getSize(bx).length()<min;for(let i=0;i<n;i++){if(f<2)nr.push(o+i);if(f>0&&!sm)fr.push(o+i)}o+=n}
  const g=mergeGeometries(b.g),ix=new(o<65536?Uint16Array:Uint32Array)(nr.length+fr.length);ix.set(nr);ix.set(fr,nr.length);g.setIndex(new THREE.BufferAttribute(ix,1));g.setDrawRange(0,nr.length);g.userData.lod=[nr.length,fr.length];for(const q of b.g)q.dispose();return g}
/* rygiel: J = {staw:[x,y,z]}, P = {staw:rodzic}; siatki w układzie spoczynkowym */
export function rig(J,PA,o={}){const root=new THREE.Group(),body=new THREE.Group(),j={},names=Object.keys(J);root.add(body);for(const n of names)j[n]=new THREE.Group();for(const n of names){const a=PA[n],p=J[n],q=a?J[a]:[0,0,0];(a?j[a]:body).add(j[n]);j[n].position.set(p[0]-q[0],p[1]-q[1],p[2]-q[2]);j[n].rotation.order=o.ord||'YXZ'}
  const inv=names.map(n=>new THREE.Matrix4().makeTranslation(-J[n][0],-J[n][1],-J[n][2])),sk=new THREE.Skeleton(names.map(n=>j[n]),inv),mat=stdMat({side:2}),mats=[mat];
  const r={root,body,j,mat,mats,skins:[],quad:1,rest:J,names,scale:1,blood:1,bh:1.6,cuts:[],tip:[0,.4],d:{},sk,own:[],dispose(){for(const s of r.skins)if(s.userData.own)s.geometry.dispose();for(const g of r.own)g.dispose();sk.dispose();for(const m of mats)m.dispose()}};
  // jedna siatka na wspólnym szkielecie; m = inny materiał, x = dodatkowe pola
  r.skin=(g,m=mat,x={})=>{const s=skinned({},sk,g,m);s.userData={names,n:x.n||'mz'};if(x.n==='fur'){s.castShadow=false;Object.defineProperty(s,'castShadow',{get:()=>false,set(){}});s.renderOrder=1}if(m!==mat&&!mats.includes(m)){mats.push(m);if(m.userData.u){m.userData.u.uFlash=mat.userData.u.uFlash;m.userData.u.uBlood=mat.userData.u.uBlood}}body.add(s);r.skins.push(s);return s};
  r.furry=g=>r.fur=r.skin(g,furMat(r),{n:'fur'});return r}
// siatka z pliku z własnym uproszczeniem (data/sea_lod.json pilnuje szwów mapy, wbudowane i2 je rozrywało)
export const seaGeo=n=>memo('lod'+n,()=>{const g=model(n).M[0].g,L=model('sea_lod')[n].map(s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new Uint16Array(a.buffer)}),e=new THREE.BufferGeometry(),a=new Uint16Array(L[0].length+L[1].length);for(const k in g.attributes)e.setAttribute(k,g.attributes[k]);a.set(L[0]);a.set(L[1],L[0].length);e.setIndex(new THREE.BufferAttribute(a,1));e.setDrawRange(0,L[0].length);e.userData.lod=[L[0].length,L[1].length];return e});
// lekki pierścień: 5x12
const rng_=(b,c,R,t,p,r,m,sc)=>ltor(b,c,R,t,p,r,m,sc);
// oko drapieżnika: żarzy się w ciemnym oczodole
const OC=new THREE.OctahedronGeometry(1,0);export const dot=(b,c,r,p,g=1.6)=>b.put(OC,c,p,[0,0,0],typeof r==='number'?[r,r,r]:r,[.3,0,g,0]);
export const glow=(b,p,r,c,f,o={})=>{const L=Math.hypot(...f),d=f.map(x=>x/L),at=k=>p.map((x,i)=>x+d[i]*r*k),e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,0,1),new V(...d))),q=[e.x,e.y,e.z];b.sph(o.w??0x0c0a0c,[r*1.18,r*1.05,r*.8],at(-.18),q,[.35,0,0,0],10);b.sph(c,[r*.82,r*.70,r*.42],at(.42),q,[.15,0,o.g??1.3,0],9);b.sph(0x050304,[r*(o.pu??.18),r*.56,r*.2],at(.78),q,[.1,0,0,0],6);rng_(b,o.lid??0x1a1210,r*1.0,r*.26,at(.18),q,[.8,0,0,5.3],[1.06,.86,1])};
/* bryły liczone raz na rodzaj i odmianę */
const MM={};export const memo=(k,f)=>MM[k]??(MM[k]=f());
export const seaMat=(n,o)=>bodyMat(texNow(`tex/${n}_c.webp`),texNow(`tex/${n}_n.webp`),o);
/* pasma z wagą jednego stawu albo funkcji wag */
export class Fur extends Strips{constructor(names){super();this.nm=names;this.R=rng(9)}
  wt(w,p){const l=typeof w==='string'?[[w,1]]:w(...p),I=[0,0,0,0],W=[0,0,0,0];l.forEach(([n,q],i)=>{I[i]=this.nm.indexOf(n);W[i]=q});return[I,W]}
  tuft(w,p,n,d,l,wd,c0,c1,o={}){const R=this.R;this.add(p,n,d,l,wd,{k:0,sg:2,lift:.35,drop:.5,c0,c1,w:this.wt(w,p),tw:(R()-.5)*1.1,fl:R()<.5,...o})}}
export {ltor,scatter,eye,limb,links,horn,C3,mixC,mulC,M,THREE,rng,TAU,clamp,lerp,smooth,noise,V};
/* pozy: staw dogania cel na sprężynie; q = [x,y,z] */
export function poser(r,t){const S=r.sv||(r.sv={}),dt=Math.min(.05,Math.max(.001,t-(r.qt??t-.016)));r.qt=t;const sp=(s,k,x,w,z)=>{const v=s[k]=((s[k]||0)+dt*w*w*x)/(1+2*z*w*dt+w*w*dt*dt);return v*dt};
  const f=(n,x,y=0,z=0,w=18,d=.75)=>{const q=r.j[n];if(!q||q.userData.cut)return;const s=S[n]||(S[n]=[0,0,0]),e=q.rotation;e.x+=sp(s,0,x-e.x,w,d);e.y+=sp(s,1,y-e.y,w,d);e.z+=sp(s,2,z-e.z,w,d)};
  f.pos=(n,x,y,z,w=16)=>{const q=r.j[n],s=S['p'+n]||(S['p'+n]=[0,0,0]),e=q.position;e.x+=sp(s,0,x-e.x,w,.85);e.y+=sp(s,1,y-e.y,w,.85);e.z+=sp(s,2,z-e.z,w,.85)};f.dt=dt;return f}
// stan potwora, z którego czyta poza (poza walką, na makiecie: spokojny)
const REST={state:'idle',t:0,mz:{}};export const st=r=>r.e||REST;
/* zwłoki: wspólny opis upadku dla stworów bez czterech łap */
export const fallen=(roll=1.4,lift=.1,px=0)=>(e,r,f,gy)=>{const K=e.K;K.pose?.(r,0,0,e.t,{dead:f.a});r.root.rotation.set(px*f.a,e.yaw,f.a*roll*f.dir,'YXZ');r.root.position.set(e.pos.x,gy+f.y+f.a*lift*(r.scale||1)-(f.t>11?(f.t-11)*.25:0),e.pos.z)};
