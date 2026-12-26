// Rząd dla dzika, niedźwiedzia i smoka: derka z lamówką, skórzane siodło, popręg, strzemiona i sakwy
import {THREE,B,M,lerp,TAU} from './util.js';import {sheet} from './kit.js';import {limb} from './world.js';
const C={},FG={},Q={boar:{w:.285,y:.72,top:1.075,l:.30,z:-.06,b:.36,c:0x7a2320},bear:{w:.375,y:.72,top:1.10,l:.36,z:-.06,b:.36,c:0x24405a},drake:{w:.33,y:.95,top:1.235,l:.26,z:.02,b:.66,c:0x5a2040}};
export function saddleOn(r,k,K){const q=Q[k];if(!q||!r.j.f)return;const g=C[k]??=(()=>{const b=new B(),J=r.rest.f,X=0,Z=q.z-J[2],G0=0xc89a48,L=0x5a3018,L2=0x341a0e;
    // przekrój grzbietu: półelipsa od boku do boku
    // promień grzbietu mierzony na modelu, wygładzony: derka leży na zwierzęciu
    // promień z osi grzbietu w skórę: dokładny kształt, bez uśredniania, od którego derka odstawała
    const G9=r.skins[0].geometry,P=G9.attributes.position,I=G9.index.array,nI=Math.min(I.length,G9.drawRange.count),NA=21,NZ=13,T=Array.from({length:NZ},()=>new Float32Array(NA));
    for(let i=0;i<NZ;i++){const z=q.z+(i/(NZ-1)-.5)*q.l*2.2;for(let t=0;t<nI;t+=3){const v=[0,1,2].map(k=>[P.getX(I[t+k]),P.getY(I[t+k])-q.y,P.getZ(I[t+k])]);if(v.every(p=>p[2]<z)||v.every(p=>p[2]>z))continue;const c=[];for(let k=0;k<3;k++){const p=v[k],w=v[(k+1)%3];if(p[2]<z!==w[2]<z){const f=(z-p[2])/(w[2]-p[2]);c.push([lerp(p[0],w[0],f),lerp(p[1],w[1],f)])}}if(c.length<2)continue;
      for(let j=0;j<NA;j++){const an=j/(NA-1)*4-2,dx=Math.sin(an),dy=Math.cos(an),ex=c[1][0]-c[0][0],ey=c[1][1]-c[0][1],D=dx*ey-dy*ex;if(Math.abs(D)<1e-9)continue;const R=(c[0][0]*ey-c[0][1]*ex)/D,u=(c[0][0]*dy-c[0][1]*dx)/D;if(u>=-.001&&u<=1.001&&R>0&&R<q.w*1.9&&R>T[i][j])T[i][j]=R}}}
    for(let k=0;k<3;k++)for(let i=0;i<NZ;i++)for(let j=0;j<NA;j++){const n=[[i-1,j],[i+1,j],[i,j-1],[i,j+1]].map(([u,v])=>T[u]?.[v]).filter(v=>v),m=n.length?n.reduce((x,y)=>x+y,0)/n.length:q.w;T[i][j]=T[i][j]?Math.max(T[i][j],lerp(T[i][j],m,.35)-.004):m}
    const surf=(a,z)=>{const u=Math.max(0,Math.min(NA-1.001,(a+2)/4*(NA-1))),v=Math.max(0,Math.min(NZ-1.001,(z+q.l*1.1)/(q.l*2.2)*(NZ-1))),i=u|0,k=v|0,f=u-i,g=v-k;return lerp(lerp(T[k][i],T[k][i+1],f),lerp(T[k+1][i],T[k+1][i+1],f),g)},Y=q.y-J[1]+Math.max(...[-.5,0,.5].map(f=>surf(0,f*q.l))),h=Y-(q.y-J[1]);
    const at=(a,o,z)=>{const c=Math.max(-2,Math.min(2,a)),ed=Math.max(0,Math.abs(z)/q.l-.72)/.28,R=surf(c,z)+o*.75*(o<.055?1-.72*ed*ed:1);return[X+Math.sin(a)*R,q.y-J[1]+Math.cos(a)*R,Z+z]},band=(c,a0,a1,z0,z1,o,m,nu=16,nv=4)=>sheet(b,c,(u,v)=>at(lerp(a1,a0,u),o,lerp(z0,z1,v)),nu,nv,m);
    band(q.c,-1.75,1.75,-q.l,q.l,.040,M.cloth,22,5);for(const e of[-1,1]){for(let i=0;i<22;i++)limb(b,G0,at(-1.75+i*3.5/22,.048,e*q.l),at(-1.75+(i+1)*3.5/22,.048,e*q.l),.010,.010,M.cloth,5);for(let i=0;i<9;i++)limb(b,G0,at(e*1.75,.045,lerp(-q.l,q.l,i/8)),at(e*1.98,.050,lerp(-q.l,q.l,i/8)),.011,.004,M.cloth,5)}
    band(L,-1.15,1.15,-q.l*.72,q.l*.70,.062,M.leather,18,5);band(L2,-1.20,1.20,-q.l*.74,-q.l*.66,.070,M.leather,18,1);band(L2,-1.20,1.20,q.l*.64,q.l*.72,.070,M.leather,18,1);
    // siedzisko z łękami
    const top=z=>q.y-J[1]+surf(0,z);
    sheet(b,0x6e3c1e,(u,v)=>{const x=(.5-u)*2,z=(v-.5)*2;return at(x*.78*(1-.25*z*z),.085+.085*Math.pow(Math.abs(z),2.4)*(z>0?1.1:1.3)*(1-.5*x*x),z*q.l*.60)},12,14,M.leather);
    for(const[z,rx,o]of[[.60,.55,.155],[-.62,.85,.185]]){let p=null;for(let i=0;i<=14;i++){const f=(i/14-.5)*2,c=at(f*rx,.07+(o-.07)*Math.pow(Math.max(0,1-f*f),.6),z*q.l);if(p)limb(b,L2,p,c,.022,.022,M.leather,7);p=c}}{const c=at(0,.185,q.l*.62);b.sph(G0,[.020,.026,.020],c,[0,0,0],M.metal,10)}
    // popręg wokół brzucha, strzemiona, sakwy
    {let p=null;for(let i=0;i<=20;i++){const a=1.2+i/20*(TAU-2.4),y=Y-h+Math.cos(a)*(Math.cos(a)<0?q.b*.98:h+.05),c=[Math.sin(a)*(q.w+.045),y,Z+.05];if(p){limb(b,L2,p,c,.017,.017,M.leather,5);const c2=[c[0],c[1],c[2]+.035],p2=[p[0],p[1],p[2]+.035];limb(b,L2,p2,c2,.017,.017,M.leather,5)}p=c}}
    for(const e of[-1,1]){const c0=at(e*1.22,.085,.03),x=c0[0],y0=c0[1];limb(b,L2,[x-e*.02,y0,Z+.03],[x,y0-.24,Z+.05],.013,.012,M.leather,6);b.tor(0x9a948c,.058,.010,[x,y0-.30,Z+.05],[0,Math.PI/2,0],M.metal);b.box(0x9a948c,.05,.012,.10,[x,y0-.355,Z+.05],[0,0,0],M.metal,.3);b.sph(G0,.020,[x-e*.02,y0+.01,Z+.03],[0,0,0],M.metal,8);
      const c1=at(e*1.25,.13,-q.l*.90),sx=c1[0],sy=c1[1],sz=c1[2];b.box(0x6a3e20,.085,.15,.17,[sx,sy,sz],[0,0,e*.10],M.leather,.35);b.box(0x4a2814,.095,.075,.18,[sx+e*.006,sy+.05,sz],[0,0,e*.10],M.leather,.35);b.box(G0,.012,.030,.030,[sx+e*.053,sy+.01,sz],[0,0,e*.10],M.metal,.3)}
    {const y=top(-q.l*.98)+.115,w=q.w*.58;limb(b,0x8a6a42,[-w,y,Z-q.l*1.0],[w,y,Z-q.l*1.0],.058,.058,M.cloth,12);for(const e of[-.6,.6])b.tor(L2,.062,.010,[e*w,y,Z-q.l*1.0],[0,Math.PI/2,0],M.leather);for(const e of[-1,1])b.sph(0x6a4e30,[.012,.042,.042],[e*w,y,Z-q.l],[0,0,0],M.cloth,9)}
    return b.geo()})();
  // sierść pod derką znika
  if(r.fur){const f=r.fur.geometry,key=f.id;r.fur.geometry=FG[key]??=(()=>{const n=new THREE.BufferGeometry();for(const a in f.attributes)n.setAttribute(a,f.attributes[a]);const I=f.index.array,P=f.attributes.position,l=f.userData.lod,cut=(a,c)=>{const o=[];for(let i=a;i<a+c;i+=12){const v=I[i],z=P.getZ(v),y=P.getY(v);if(y>q.y-.10&&z>q.z-q.l-.02&&z<q.z+q.l-.03&&z>q.z-q.l+.05)continue;for(let e=0;e<12;e++)o.push(I[i+e])}return o},x=cut(0,l[0]),w=cut(l[0],l[1]),t=new I.constructor(x.length+w.length);t.set(x);t.set(w,x.length);n.setIndex(new THREE.BufferAttribute(t,1));n.setDrawRange(0,x.length);n.userData.lod=[x.length,w.length];return n})()}
  const m=new THREE.Mesh(g,r.mat);m.castShadow=m.receiveShadow=true;r.j.f.add(m)}
