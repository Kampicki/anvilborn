// Klocki do budowania: ciosane bloki, płachty, łuki
import {THREE,B,M,rng,TAU,lerp} from './util.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const V3=THREE.Vector3;
/* ---------- klocki ---------- */
// ciosany blok: 44 trójkąty zamiast dwustu, lekko nierówny
let sq=1;export function blk(b,c,w,h,d,p,r=[0,0,0],m=M.stone,bev=.07,jit=.05){const H=[w/2,h/2,d/2],q=Math.min(w,h,d)*bev+.012,R=rng(sq++*7+3),v=[],C={};for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1]){const s=[x,y,z],j=[0,1,2].map(()=>(R()-.5)*jit*Math.min(1,Math.min(w,h,d)*1.6)*2);C[s]=[0,1,2].map(a=>s.map((e,i)=>e*(i===a?H[i]:H[i]-q)+j[i]))}
  const tri=(a,e,f)=>{const n=new V3().crossVectors(new V3(...e).sub(new V3(...a)),new V3(...f).sub(new V3(...a)));n.dot(new V3(a[0]+e[0]+f[0],a[1]+e[1]+f[1],a[2]+e[2]+f[2]))<0?v.push(...a,...f,...e):v.push(...a,...e,...f)},quad=(a,e,f,g)=>{tri(a,e,f);tri(a,f,g)};
  for(let a=0;a<3;a++){const u=(a+1)%3,t=(a+2)%3;for(const s of[-1,1]){const k=(x,y)=>{const o=[0,0,0];o[a]=s;o[u]=x;o[t]=y;return C[o][a]};quad(k(-1,-1),k(1,-1),k(1,1),k(-1,1))}for(const s of[-1,1])for(const e of[-1,1]){const k=(z,f)=>{const o=[0,0,0];o[a]=s;o[u]=e;o[t]=z;return C[o][f]};quad(k(-1,a),k(-1,u),k(1,u),k(1,a))}}
  for(const k in C)tri(...C[k]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();return b.put(g,c,p,r,[1,1,1],m)}
// płachta: f(u,v)->[x,y,z], widoczna z obu stron
export function sheet(b,c,f,nu,nv,m=M.cloth,p,r){const P=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(...f(i/nu,j/nv));for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i;ix.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(ix);g.computeVertexNormals();const g2=g.clone();g2.setIndex(ix.map((_,i)=>ix[i%3===1?i+1:i%3===2?i-1:i]));const n=g2.attributes.normal,q=g2.attributes.position;for(let i=0;i<n.count;i++){n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i));q.setXYZ(i,q.getX(i)+n.getX(i)*.012,q.getY(i)+n.getY(i)*.012,q.getZ(i)+n.getZ(i)*.012)}
  b.put(g,c,p,r,[1,1,1],m);return b.put(g2,c,p,r,[1,1,1],m)}
export const place=(b,q,x,y,z,ry=0,s=1,tx=0,tz=0)=>{const m=new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(tx,ry,tz,'YXZ')),new V3(s,s,s));for(const g of q.g){g.applyMatrix4(m);b.g.push(g)}};
// ostrołuk z klińców; w = światło łuku, y = wysokość oparcia
export function arch(b,cs,w,th,dp,y,z,n=8,skip=()=>false,x0=0){const R=w+th/2;for(const s of[-1,1])for(let i=0;i<n;i++){if(skip(s,i))continue;const a0=(i+.5)/n*Math.PI/3,x=s*(-w/2+Math.cos(a0)*R)*1,Y=y+Math.sin(a0)*R;blk(b,cs[(i+(s>0?1:0))%cs.length],th,R*Math.PI/3/n*.97,dp,[x0+x,Y,z],[0,0,s*a0],M.stone,.07,.03)}
  blk(b,cs[0],th*.95,th*1.35,dp*1.12,[x0,y+Math.sin(Math.PI/3)*R+.04,z],[0,0,0],M.stone,.08,.02)}
export const skullAt=(b,p,k=1,ry=0)=>{const s=Math.sin(ry),c=Math.cos(ry),q=(x,y,z)=>[p[0]+(x*c+z*s)*k,p[1]+y*k,p[2]+(-x*s+z*c)*k];b.sph(0xa8976f,[.105*k,.115*k,.125*k],p,[0,ry,0],M.bone,9);b.box(0x9c8a62,.10*k,.07*k,.09*k,q(0,-.10,.05),[0,ry,0],M.bone,.3);for(const e of[-1,1])b.sph(0x080605,.030*k,q(e*.042,-.01,.108),[0,0,0],M.cloth,5)};
// podział jednej wielkiej siatki na kratki, żeby karta liczyła tylko to, co widać
export function split(b,mat,s,cell=34,shadow=true){const C={};for(const g of b.g){const p=g.attributes.position,k=Math.floor(p.getX(0)/cell)+','+Math.floor(p.getZ(0)/cell);(C[k]??=[]).push(g)}for(const k in C){const g=mergeGeometries(C[k]);g.computeBoundingSphere();const m=new THREE.Mesh(g,mat);m.castShadow=shadow;m.receiveShadow=true;m.matrixAutoUpdate=false;s.add(m)}}
