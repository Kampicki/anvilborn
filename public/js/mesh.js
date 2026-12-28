// Modele z plików data/*.json (spakowane): siatki ze skórą na wspólnym szkielecie gry
import {THREE} from './util.js';
import {loadExtra,dress,baseOf} from './armor.js';
const D={},GEO=new Map();
export const loadModel=n=>{if(D[n])return Promise.resolve(D[n]);const x=loadExtra(n),wl=/^(pl_\w+)_wel$/.exec(n);const am=/^(pl_\w+)_adm$/.exec(n);if(am)return Promise.all([load0(n),x,loadModel(am[1]),import('./admz.js')]).then(([j,e,b,w])=>{if(D[n])return D[n];dress(j,e,n);j.jn=JN;return D[n]=w.forgeAdm(j,b)});if(wl)return Promise.all([load0(n),x,loadModel(wl[1]),import('./welm.js')]).then(([j,e,b,w])=>{if(D[n])return D[n];dress(j,e,n);j.jn=JN;return D[n]=w.forgeWel(j,b)});return x?Promise.all([load0(n),x]).then(([j,e])=>D[n]??=dress(j,e,n)):load0(n).then(j=>D[n]=j)};
const load0=n=>fetch(`data/${baseOf(n)}.json`).then(r=>{if(!r.ok)throw new Error('Brak modelu '+n);return r.json()}).then(j=>j.z?new Response(new Blob([raw(j.z,Uint8Array)]).stream().pipeThrough(new DecompressionStream('gzip'))).json():j).then(j=>prep(j,/_(8|12)$/.test(n)?.22:1));
export const model=n=>D[n];
const raw=(s,T)=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new T(a.buffer)};
function prep(j,gl=1){if(!j.M)return j;for(const m of j.M){const g=new THREE.BufferGeometry(),q=raw(m.p,Uint16Array),p=new Float32Array(q.length);for(let i=0;i<q.length;i++)p[i]=q[i]*m.s+m.o[i%3];g.setAttribute('position',new THREE.BufferAttribute(p,3));
    const nr=raw(m.nr,Int16Array),nf=new Float32Array(nr.length);for(let i=0;i<nr.length;i++)nf[i]=nr[i]/32767;g.setAttribute('normal',new THREE.BufferAttribute(nf,3));
    if(m.uv){const u=raw(m.uv,Uint16Array),f=new Float32Array(u.length);for(let i=0;i<u.length;i++)f[i]=u[i]/65535*m.us[i&1]+m.ul[i&1];g.setAttribute('uv',new THREE.BufferAttribute(f,2))}
    if(m.ji){g.setAttribute('skinIndex',new THREE.BufferAttribute(raw(m.ji,Uint8Array),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(raw(m.jw,Uint8Array),4,true))}
    if(m.col)g.setAttribute('color',new THREE.BufferAttribute(raw(m.col,Uint8Array),3,true));
    if(m.amat){const a=raw(m.amat,Uint8Array),f=new Float32Array(a.length);for(let i=0;i<a.length;i+=4){f[i]=a[i]/255;f[i+1]=a[i+1]/255;f[i+2]=a[i+2]/255*8*gl;f[i+3]=a[i+3]/255*16}g.setAttribute('aMat',new THREE.BufferAttribute(f,4));g.setAttribute('aLoc',g.attributes.position.clone())}
    // drugi, uproszczony zestaw trójkątów leży w tym samym indeksie za pełnym: używają go cienie i widok z daleka
    const T=m.n<65536?Uint16Array:Uint32Array,i0=raw(m.i,T),i1=m.i2?raw(m.i2,T):null;let ia=i0;if(i1){ia=new T(i0.length+i1.length);ia.set(i0);ia.set(i1,i0.length)}
    g.setIndex(new THREE.BufferAttribute(ia,1));g.setDrawRange(0,i0.length);if(i1)g.userData.lod=[i0.length,i1.length];m.g=g;for(const k of['p','nr','uv','ji','jw','i','i2','col','amat'])delete m[k]}
  j.by={};for(const m of j.M)j.by[m.mat]=m;return j}
export const JN=['h','t','hd','aL','fL','hL','aR','fR','hR','lL','sL','kL','lR','sR','kR','m','n','cL','cR','eL','eR','pL','pR','qL','qR','c1','c2','c3','g1','g2','jaw','oL','oR'];
const HALF={m:['h','t'],n:['t','hd'],cL:['t','aL'],cR:['t','aR'],eL:['aL','fL'],eR:['aR','fR'],pL:['h','lL'],pR:['h','lR'],qL:['lL','sL'],qR:['lR','sR']};
const PAR={h:'body',t:'h',hd:'t',aL:'t',aR:'t',fL:'aL',fR:'aR',hL:'fL',hR:'fR',lL:'h',lR:'h',sL:'lL',sR:'lR',kL:'sL',kR:'sR',c1:'t',c2:'c1',c3:'c2',g1:'h',g2:'g1',jaw:'hd',oL:'hd',oR:'hd'};
const I4=new THREE.Quaternion;
// szkielet: stawy + stawy połówkowe (miękkie zgięcia) + kostka trzymana poziomo
export function skeleton(j,body){const J={},P=n=>new THREE.Vector3(...j.J[n]);
  for(const n in PAR){const o=J[n]=new THREE.Group();(PAR[n]==='body'?body:J[PAR[n]]).add(o);const p=P(n);if(PAR[n]==='body')o.position.copy(p);else{const q=P(PAR[n]);if(n[0]==='f'||n[0]==='h'&&n!=='hd'||n[0]==='s'||n[0]==='k')o.position.set(0,-p.distanceTo(q),0);else o.position.copy(p.sub(q))}o.rotation.order=/^(a.|t|hd)$/.test(n)?'YXZ':'XYZ'}
  for(const n in HALF){const[a,b]=HALF[n],o=J[n]=new THREE.Group(),T=J[b];J[a].add(o);o.updateMatrixWorld=function(f){if(!T.userData.cut){this.quaternion.copy(I4).slerp(T.quaternion,.5);this.position.copy(T.position)}THREE.Object3D.prototype.updateMatrixWorld.call(this,f)}}
  for(const s of'LR'){const k=J['k'+s],l=J['l'+s],q=J['s'+s];k.updateMatrixWorld=function(f){const a=l.rotation.x+q.rotation.x+J.h.rotation.x;const u=this.userData,z=Math.max(-.75,Math.min(.5,-a*.85));this.rotation.x=(u.x||0)+(u.m?z*(1-u.m)+u.mx*u.m:z);this.rotation.z=-l.rotation.z*.7;THREE.Object3D.prototype.updateMatrixWorld.call(this,f)}}
  if(!j.inv)j.inv=JN.map(n=>new THREE.Matrix4().compose(new THREE.Vector3(...j.J[n]),new THREE.Quaternion(...j.Q[n]),new THREE.Vector3(1,1,1)).invert());
  return{J,sk:new THREE.Skeleton(JN.map(n=>J[n]),j.inv)}}
const low=g=>{const l=g.userData.lod;l&&g.setDrawRange(l[0],l[1])},full=g=>{const l=g.userData.lod;l&&g.setDrawRange(0,l[0])};
const near=function(r,s,c,g){this.userData.lod&&low(g)},back=(r,s,c,g)=>full(g),sLow=(r,o,c,sc,g)=>low(g),sBack=(r,o,c,sc,g)=>full(g);
export const useLod=s=>{s.onBeforeShadow=sLow;s.onAfterShadow=sBack;s.onBeforeRender=near;s.onAfterRender=back;return s};
export function skinned(j,sk,m,mat,o={}){const s=new THREE.SkinnedMesh(m.g||m,mat);s.bind(sk,new THREE.Matrix4());s.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.9,0),2.4);s.castShadow=s.receiveShadow=true;s.userData={names:JN,cached:true};Object.assign(s,o);return useLod(s)}
