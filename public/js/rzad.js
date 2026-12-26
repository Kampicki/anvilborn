// Rząd dla dzika, niedźwiedzia i smoka: derka z lamówką, skórzane siodło, popręg, strzemiona i sakwy
import {THREE,B,M,lerp,TAU} from './util.js';import {sheet} from './kit.js';import {limb} from './world.js';
const C={},FG={},Q={boar:{w:.285,y:.72,top:1.075,l:.30,z:-.06,b:.36,c:0x7a2320},bear:{w:.375,y:.72,top:1.10,l:.36,z:-.06,b:.36,c:0x24405a},drake:{w:.33,y:.95,top:1.235,l:.26,z:.02,b:.66,c:0x5a2040}};
export function saddleOn(r,k,K){const q=Q[k];if(!q||!r.j.f)return;const g=C[k]??=(()=>{const b=new B(),J=r.rest.f,X=0,Y=q.top-J[1],Z=q.z-J[2],h=q.top-q.y,G0=0xc89a48,L=0x5a3018,L2=0x341a0e;
    // przekrój grzbietu: półelipsa od boku do boku
    const at=(a,o,z)=>[X+Math.sin(a)*(q.w+o),Y-h+Math.cos(a)*(h+o),Z+z],band=(c,a0,a1,z0,z1,o,m,nu=16,nv=4)=>sheet(b,c,(u,v)=>at(lerp(a1,a0,u),o,lerp(z0,z1,v)),nu,nv,m);
    band(q.c,-1.75,1.75,-q.l,q.l,.040,M.cloth,22,5);for(const e of[-1,1]){for(let i=0;i<22;i++)limb(b,G0,at(-1.75+i*3.5/22,.048,e*q.l),at(-1.75+(i+1)*3.5/22,.048,e*q.l),.010,.010,M.cloth,5);for(let i=0;i<9;i++)limb(b,G0,at(e*1.75,.045,lerp(-q.l,q.l,i/8)),at(e*1.98,.050,lerp(-q.l,q.l,i/8)),.011,.004,M.cloth,5)}
    band(L,-1.15,1.15,-q.l*.72,q.l*.70,.062,M.leather,18,5);band(L2,-1.20,1.20,-q.l*.74,-q.l*.66,.070,M.leather,18,1);band(L2,-1.20,1.20,q.l*.64,q.l*.72,.070,M.leather,18,1);
    // siedzisko z łękami
    sheet(b,0x6e3c1e,(u,v)=>{const x=(.5-u)*2,z=(v-.5)*2;return[x*q.w*.62*(1-.25*z*z),Y+.075+.075*Math.pow(Math.abs(z),2.4)*(z>0?1.15:1.35)-.09*x*x,Z+z*q.l*.60]},12,14,M.leather);
    for(const[z,rx,ry]of[[.60,.34,.13],[-.62,.56,.17]]){let p=null;for(let i=0;i<=12;i++){const a=(i/12-.5)*Math.PI,c=[Math.sin(a)*q.w*rx*1.3,Y+.03+Math.cos(a)*ry,Z+z*q.l];if(p)limb(b,L2,p,c,.022,.022,M.leather,7);p=c}}b.sph(G0,[.022,.026,.022],[0,Y+.185,Z+q.l*.62],[0,0,0],M.metal,10);
    // popręg wokół brzucha, strzemiona, sakwy
    {let p=null;for(let i=0;i<=20;i++){const a=1.2+i/20*(TAU-2.4),y=Y-h+Math.cos(a)*(Math.cos(a)<0?q.b*.98:h+.05),c=[Math.sin(a)*(q.w+.045),y,Z+.05];if(p){limb(b,L2,p,c,.017,.017,M.leather,5);const c2=[c[0],c[1],c[2]+.035],p2=[p[0],p[1],p[2]+.035];limb(b,L2,p2,c2,.017,.017,M.leather,5)}p=c}}
    for(const e of[-1,1]){const x=e*(q.w+.075),y0=Y-h*.55;limb(b,L2,[x-e*.02,y0,Z+.03],[x,y0-.24,Z+.05],.013,.012,M.leather,6);b.tor(0x9a948c,.058,.010,[x,y0-.30,Z+.05],[0,Math.PI/2,0],M.metal);b.box(0x9a948c,.05,.012,.10,[x,y0-.355,Z+.05],[0,0,0],M.metal,.3);b.sph(G0,.020,[x-e*.02,y0+.01,Z+.03],[0,0,0],M.metal,8);
      const sx=e*(q.w+.085),sy=Y-h*.62,sz=Z-q.l*.98;b.box(0x6a3e20,.085,.15,.17,[sx,sy,sz],[0,0,e*.10],M.leather,.35);b.box(0x4a2814,.095,.075,.18,[sx+e*.006,sy+.05,sz],[0,0,e*.10],M.leather,.35);b.box(G0,.012,.030,.030,[sx+e*.053,sy+.01,sz],[0,0,e*.10],M.metal,.3)}
    {limb(b,0x8a6a42,[-q.w*.62,Y+.10,Z-q.l*1.02],[q.w*.62,Y+.10,Z-q.l*1.02],.062,.062,M.cloth,12);for(const e of[-.6,.6])b.tor(L2,.066,.010,[e*q.w*.62,Y+.10,Z-q.l*1.02],[0,Math.PI/2,0],M.leather)}
    return b.geo()})();
  // sierść pod derką znika
  if(r.fur){const f=r.fur.geometry,key=f.uuid;r.fur.geometry=FG[key]??=(()=>{const n=new THREE.BufferGeometry();for(const a in f.attributes)n.setAttribute(a,f.attributes[a]);const I=f.index.array,P=f.attributes.position,l=f.userData.lod,cut=(a,c)=>{const o=[];for(let i=a;i<a+c;i+=12){const v=I[i],z=P.getZ(v),y=P.getY(v);if(y>q.y-.10&&z>q.z-q.l-.02&&z<q.z+q.l-.03)continue;for(let e=0;e<12;e++)o.push(I[i+e])}return o},x=cut(0,l[0]),w=cut(l[0],l[1]),t=new I.constructor(x.length+w.length);t.set(x);t.set(w,x.length);n.setIndex(new THREE.BufferAttribute(t,1));n.setDrawRange(0,x.length);n.userData.lod=[x.length,w.length];return n})()}
  const m=new THREE.Mesh(g,r.mat);m.castShadow=m.receiveShadow=true;r.j.f.add(m)}
