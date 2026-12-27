// Otwarty świat: rozmieszczenie miejsc na mapie, stromizny, budowle do odkrycia
import {THREE,B,M,stdMat,TAU,clamp,lerp,smooth,fbm,noise,col,rnd,damp,rockGeo} from './util.js';
import {blk,place,skullAt} from './kit.js';
import {limb,beam,collide,W} from './world.js';
const V3=THREE.Vector3;
export const WL=74;
/* skały wystające z łąk: nie da się na nie wejść, trzeba je obejść */
export const RELIEF={c:0,h:1};
// rzeźba terenu: raz łagodna, raz pełna skał i pagórków
export const relief=R=>{RELIEF.c=(R()-.55)*.055;RELIEF.h=.65+R()*.75};
export const cragN=(x,z,sx,sz)=>smooth(.585+RELIEF.c,.665+RELIEF.c,fbm(x*.034+sx*2+4,z*.034+sz,2));
export const hillN=(x,z,sx,sz)=>(fbm(x*.0185+sz+9,z*.0185+sx,3)-.45)*34*RELIEF.h;
// rozkład miejsc: każde dostaje kawałek równej ziemi i trzyma odstęp od pozostałych
// o: większa kraina podaje własne granice, x i z, miejsce domu, początek i rozciągnięcie w bok
export function layout({RG,PATH,pathAt,L,map,o:Z={}}){const XM=Z.x||64,ZM=Z.z||98,WK=Z.w||1;
  const S=L.sites=[],side=(u,off)=>{const i=Math.round(clamp(u)*150),p=PATH[i],a=PATH[Math.min(150,i+1)],o=PATH[Math.max(0,i-1)],dx=a.x-o.x,dz=a.z-o.z,l=Math.hypot(dx,dz)||1;return[p.x-dz/l*off,p.z+dx/l*off]};
  const fr=(x,z)=>Math.min(1e9,...S.map(s=>Math.hypot(s.x-x,s.z-z)-s.r-(s.pad?9:0))),fix=(t,x,z,r,o={})=>{const s={t,x,z,r,u:pathAt(x,z)[1],...o};S.push(s);return s};
  const put=(t,u0,u1,o0,o1,r,gap,o={})=>{if(o1>20){o1*=WK;o0*=lerp(1,WK,.5)}let b=null,bd=-1e9;for(let i=0;i<60;i++){const u=u0+RG()*(u1-u0),[x,z]=side(u,(o0+RG()*(o1-o0))*(o.s||(RG()<.5?-1:1)));if(Math.abs(x)>XM||z<-93||z>(o.zM??ZM))continue;const pd=pathAt(x,z);if(pd[0]<o0*.86||pd[1]<u0-.08||pd[1]>u1+.08)continue;const d=fr(x,z)-r;if(d>bd){bd=d;b=[x,z]}if(d>gap&&i>4)break}return b?fix(t,...b,r,o):null};
  const st=Z.st??(map?.17:.10);
  if(map)fix('home',0,Z.hz||131,22);else fix('home',0,141,31);fix('gate',0,-118,13);for(const u of[.345,.675]){const[x,z]=side(u,0);fix('arch',x,z,8.5)}
  {const p=PATH[87];fix('fire',p.x+4.8,p.z,6.5,{i:2})}
  put('fire',st+.04,st+.07,6.5,8.5,6,3,{i:1});put('fire',.865,.885,7,9,6,3,{i:3});S.sort((a,b)=>(a.t==='fire'?a.i:9)-(b.t==='fire'?b.i:9));
  if(map)put('king',.46,.60,40,50,16,2,{});S.at(-1).pad=1;
  for(const u of[[st+.02,.30],[.40,.64],[.70,.86]])put('obelisk',...u,28,56,5,5);
  put('altar',.38,.64,34,56,9.5,5);put('altar',.70,.90,30,54,9.5,5);
  put('shrine',st+.02,.31,20,44,5.5,5);put('shrine',.40,.62,20,50,5.5,5);put('shrine',.70,.90,18,46,5.5,5);
  put('trade',.40,.62,10,16,5.5,3);
  put('tame',st+.01,st+.09,15,28,6,3,{k:map?'stag':'horse'});put('tame',.40,.62,24,54,6,3,{k:map?'bear':'wolf'});put('tame',.70,.88,22,50,6,3,{k:map?'wolf':'boar'});
  for(const u of[[.14,.30],[.40,.62],[.72,.88]])put('tower',...u,34,56,6,4);
  return{side,put,fr,fix,S}}
// stawy: szukają wolnego miejsca w podanej części krainy
export function ponds({RG,PATH,pathAt,L},list){const out=[];for(const[u0,u1,r,o]of list)for(let t=0;t<50;t++){const p=PATH[Math.round((u0+RG()*(u1-u0))*150)],x=p.x+(RG()*2-1)*62,z=p.z+(RG()-.5)*20,d=pathAt(x,z)[0];if(d<r*1.3+4||Math.abs(x)>70-r*.5||z<-96||z>98||L.sites.some(c=>Math.hypot(c.x-x,c.z-z)<r*1.15+c.r+1)||out.some(q=>Math.hypot(q.x-x,q.z-z)<r+q.r+4))continue;out.push({x,z,r,...o});break}return out}
/* granica świata i stromizny. t(x,z) > 0 to ściana skał */
export function bounds(L,edge,mx=1.12){const h=L.h,g=L.cg={};const key=(x,z)=>(x>>3)*4096+(z>>3);let n=0;
  const grid=()=>{for(;n<L.col.length;n++){const c=L.col[n],r=c.r+1.6;for(let i=Math.floor(c.x-r)>>3;i<=Math.floor(c.x+r)>>3;i++)for(let j=Math.floor(c.z-r)>>3;j<=Math.floor(c.z+r)>>3;j++)(g[i*4096+j]??=[]).push(c)}};
  L.bound=(p,r=.38,o)=>{if(n<L.col.length)grid();const A=g[key(Math.floor(p.x),Math.floor(p.z))];if(A)collide({col:A},p,r);
    const e=.7,gx=(h(p.x+e,p.z)-h(p.x-e,p.z))/(2*e),gz=(h(p.x,p.z+e)-h(p.x,p.z-e))/(2*e),G=Math.hypot(gx,gz);
    if(p._x!==undefined&&Math.abs(p.x-p._x)+Math.abs(p.z-p._z)<2.5){if(G>mx){const nx=gx/G,nz=gz/G,q=(p.x-p._x)*nx+(p.z-p._z)*nz;if(q>0){p.x-=nx*q;p.z-=nz*q}const s=Math.min(.09,(G-mx)*.045);p.x-=nx*s;p.z-=nz*s}}
    const t=edge(p.x,p.z);if(t>2.2){const E=.8,ex=edge(p.x+E,p.z)-edge(p.x-E,p.z),ez=edge(p.x,p.z+E)-edge(p.x,p.z-E),l=Math.hypot(ex,ez)||1,k=Math.min(3,t-2.2);p.x-=ex/l*k;p.z-=ez/l*k}
    p._x=p.x;p._z=p.z}}
/* trawa: kępy powstają dopiero wtedy, gdy gracz się zbliża */
export function lazyGrass(L,x0,x1,z0,z1,CH,make){const T=[];for(let x=x0;x<x1;x+=CH)for(let z=z0;z<z1;z+=CH)T.push({x,z,cx:x+CH/2,cz:z+CH/2});L.grass=[];let i=0;
  const run=(p,R,n)=>{let c=0;while(c<n){let b=null,bd=R;for(const t of T){const d=Math.hypot(t.cx-p.x,t.cz-p.z);if(d<bd){bd=d;b=t}}if(!b)return;T.splice(T.indexOf(b),1);make(b.x,b.z);c++}};
  L.growAll=(p,R)=>run(p,R,99);L.grow=(p,R)=>{if((i=(i+1)%4)===0)run(p,R,1)}}
/* ---------- budowle ---------- */
const gmat=(c,o=1)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:2,side:2,uniforms:{t:W.t,c:{value:col(c)},o:{value:o}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float t,o;uniform vec3 c;void main(){vec2 p=u-.5;float r=length(p)*2.,a=atan(p.y,p.x);float k=smoothstep(.06,.0,abs(r-.92))+smoothstep(.035,.0,abs(r-.70))*.8+smoothstep(.03,.0,abs(r-.44))*.6;k+=smoothstep(.72,.9,abs(sin(a*6.+t*.25)))*smoothstep(.035,.0,abs(abs(r-.81)-.05))*1.2;k+=smoothstep(.96,.99,abs(cos(a*3.5-t*.18)))*step(.44,r)*step(r,.70)*.7;gl_FragColor=vec4(c*k*(1.1+.35*sin(t*1.7)),k*o);}'});
export const ring=(s,x,y,z,r,c,o)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(r*2,r*2).rotateX(-Math.PI/2),gmat(c,o));m.position.set(x,y,z);m.renderOrder=2;s.add(m);return m};
export function poi({L,s,b,h,RG,stone,logC,K,PATH,map}){
  const PI=L.poi=[],add=(q,o)=>{const e={t:q.t,x:q.x,z:q.z,y:h(q.x,q.z),u:q.u,...o};PI.push(e);return e},st=()=>stone[RG()*4|0],gold=0xffb84a;
  const{log,light,flame,campfire,tent,barrel,crate,sack,boulder,bones,totem,cart,pillar}=K;
  for(const q of L.sites){const{x,z}=q,y=h(x,z);
    if(q.t==='fire'){// kowalskie palenisko: kamienny krąg, kowadło na pniu, słup z latarnią
      for(let r=0;r<3;r++)for(let i=0;i<11;i++){const a=(i+r*.5)/11*TAU;blk(b,st(),.62-r*.04,.26,.40,[x+Math.sin(a)*(1.02-r*.06),y+.08+r*.25,z+Math.cos(a)*(1.02-r*.06)],[0,a,0],M.stone,.09,.05)}b.cyl(0x16100c,.86,.86,.06,[x,y+.60,z],[0,0,0],M.cloth,18);for(let i=0;i<9;i++)b.sph(i%2?0xff7a24:0x3a1a10,[.16,.10,.16],[x+Math.cos(i*2.4)*.13*Math.sqrt(i),y+.66,z+Math.sin(i*2.4)*.13*Math.sqrt(i)],[0,0,0],i%2?[.6,0,2.4,0]:[.9,0,0,2],7);
      const a0=2.3,ax=x+Math.sin(a0)*1.9,az=z+Math.cos(a0)*1.9;b.cyl(0x54402c,.34,.40,.56,[ax,y+.26,az],[0,0,0],M.bark,12);b.box(0x6c7078,.62,.15,.26,[ax,y+.80,az],[0,.6,0],M.metal);b.box(0x5c6068,.26,.18,.18,[ax,y+.64,az],[0,.6,0],M.metal);b.cone(0x6c7078,.10,.30,[ax+Math.cos(.6)*.45,y+.80,az-Math.sin(.6)*.45],[0,.6,-Math.PI/2],M.metal,8);
      const px=x-1.75,pz=z-1.2,py=h(px,pz);log([px,py-.3,pz],[px+.08,py+3.4,pz],.09,.06);log([px+.04,py+3.0,pz],[px+.75,py+3.25,pz],.045,.04);for(let i=0;i<3;i++)b.tor(0x4a4038,.045,.012,[px+.68,py+3.12-i*.08,pz],[0,i%2*1.57,0],M.rust);b.cyl(0xffc060,.09,.10,.22,[px+.68,py+2.74,pz],[0,0,0],[.5,0,3.2,0],8);b.cone(0x3a3634,.17,.14,[px+.68,py+2.93,pz],[0,0,0],M.rust,8);b.cyl(0x3a3634,.14,.14,.04,[px+.68,py+2.60,pz],[0,0,0],M.rust,8);
      flame(x,y+.62,z,1.25,1.2);L.col.push({x,z,r:1.05,h:1.2},{x:ax,z:az,r:.42,h:1});for(const a of[.6,4.2]){const X=x+Math.sin(a)*2.5,Z=z+Math.cos(a)*2.5,Y=h(X,Z)+.2;log([X-Math.cos(a)*.85,Y,Z+Math.sin(a)*.85],[X+Math.cos(a)*.85,Y+.02,Z-Math.sin(a)*.85],.24,.21,logC[1],M.bark,10)}
      if(q.i===2)tent(x+4.2,z+1.6,-1.9,map?0x5e4a38:0x5a4a3a);const e=add(q,{i:q.i,n:'Palenisko'});L.fires2??=[];L.fires2[q.i]=e;const bm=beam(.16,.34,26,gold,.16);bm.position.set(x,y+13.4,z);bm.renderOrder=4;s.add(bm);e.bm=bm}
    if(q.t==='obelisk'){const mh=5.6;for(let i=0;i<3;i++)b.cyl(st(),2.5-i*.55,2.7-i*.55,.34,[x,y+.05+i*.30,z],[0,i*.4,0],M.stone,8);b.put(new THREE.CylinderGeometry(.34,.78,mh,4,6),map?0x6a6a6c:0x54524e,[x,y+mh/2+.8,z],[.02,.5,-.03],[1,1,1],[.7,.05,0,2]);b.cone(0xb08a3a,.50,.6,[x-.08,y+mh+1.05,z],[0,.5,0],M.metal,4);L.col.push({x,z,r:1.1,h:6});
      const g=new THREE.Group();for(let i=0;i<4;i++)for(let j=0;j<5;j++){const w=.62-.075*j,a=.5+i*Math.PI/2,m=new THREE.Mesh(RUNE[(i*5+j)%4]??=rune((i*5+j)%4),RM);m.position.set(x+Math.sin(a)*w*.94,y+1.5+j*.86,z+Math.cos(a)*w*.94);m.rotation.y=a;m.scale.setScalar(.42);g.add(m)}s.add(g);const e=add(q,{n:'Kamień Pamięci',g});light(x,y+3,z+1.4,.35,0x7ab8ff);const bm=beam(.3,.7,44,0x7ab8ff,.30);bm.position.set(x,y+27,z);bm.visible=false;s.add(bm);e.bm=bm;for(let i=0;i<4;i++){const a=i*1.57+.3;blk(b,st(),.5,1.0+RG()*.7,.4,[x+Math.sin(a)*3.7,h(x+Math.sin(a)*3.7,z+Math.cos(a)*3.7)+.35,z+Math.cos(a)*3.7],[(RG()-.5)*.3,a,(RG()-.5)*.3])}}
    if(q.t==='shrine'){// kapliczka: łuk z kamienia, misa z błękitnym ogniem
      const a=Math.atan2(PATH[Math.round(q.u*150)].x-x,PATH[Math.round(q.u*150)].z-z),S=Math.sin(a),C=Math.cos(a),P=(o,f)=>[x+C*o+S*f,z-S*o+C*f];for(let i=0;i<2;i++)blk(b,st(),3.4-i*.7,.24,2.6-i*.6,[x,y+.06+i*.22,z],[0,a,0]);for(const e of[-1,1]){for(let i=0;i<5;i++){const p=P(e*1.15,-.55);blk(b,st(),.50,.52,.50,[p[0],y+.70+i*.50,p[1]],[0,a+(RG()-.5)*.1,0],M.stone,.08,.05)}}{const p=P(0,-.55);blk(b,st(),3.1,.42,.72,[p[0],y+3.35,p[1]],[0,a,0]);b.put(new THREE.CylinderGeometry(.01,1.05,1.0,4,1).rotateY(Math.PI/4),map?0x3e444e:0x4a4650,[p[0],y+4.05,p[1]],[0,a,0],[1.7,1,.8],[.8,0,0,2]);blk(b,st(),1.7,2.5,.16,[p[0]-S*.12,y+1.75,p[1]-C*.12],[0,a,0]);b.tor(0xb08a3a,.42,.045,[p[0]+S*.02,y+2.25,p[1]+C*.02],[0,a,0],M.metal);b.sph(0xb08a3a,.13,[p[0]+S*.03,y+2.25,p[1]+C*.03],[0,0,0],M.metal,12)}
      {const p=P(0,.35);b.cyl(st(),.22,.34,.9,[p[0],y+.8,p[1]],[0,0,0],M.stone,12);b.half(0x5a5048,[.46,-.3,.46],[p[0],y+1.5,p[1]],[0,0,0],M.rust,16);const f=K.fire2(.7,0x4a9aff);f.position.set(p[0],y+1.42,p[1]);s.add(f);light(p[0],y+2,p[1],.7,0x5aa0ff);L.col.push({x:p[0],z:p[1],r:.45,h:1.4});for(const e of[-1,1]){const w=P(e*1.15,-.55);L.col.push({x:w[0],z:w[1],r:.45,h:3})}const w=P(0,-.65);L.col.push({x:w[0],z:w[1],r:.9,h:3});add(q,{n:'Kapliczka',f,px:p[0],pz:p[1]})}}
    if(q.t==='altar'){// krąg kamieni z pieczęcią
      for(let i=0;i<9;i++){const a=i*TAU/9+.2,X=x+Math.sin(a)*8.4,Z=z+Math.cos(a)*8.4,H1=2.5+RG()*1.6;blk(b,st(),1.05+RG()*.3,H1,.7,[X,h(X,Z)+H1*.42,Z],[(RG()-.5)*.14,a,(RG()-.5)*.16],M.stone,.10,.09);if(i%3===0){const a2=a+TAU/9,X2=x+Math.sin(a2)*8.4,Z2=z+Math.cos(a2)*8.4;if(RG()<.6)blk(b,st(),5.9,.5,.8,[(X+X2)/2,h(X,Z)+3.1,(Z+Z2)/2],[0,a+TAU/18,(RG()-.5)*.06])}L.col.push({x:X,z:Z,r:.72,h:3})}
      blk(b,st(),2.6,.5,1.5,[x,y+.2,z],[0,.4,0]);blk(b,st(),2.9,.2,1.8,[x,y+.52,z],[0,.4,0]);for(let i=0;i<5;i++)skullAt(b,[x+(i-2)*.45,y+.72,z+(i%2-.5)*.5],.95,RG()*6);L.col.push({x,z,r:1.25,h:.8});const e=add(q,{n:'Krąg Pieczęci'});e.ring=ring(s,x,y+.16,z,6.4,0xff3a1a,.75);light(x,y+1.6,z,.5,0xff4a20)}
    if(q.t==='trade'){const p=PATH[Math.round(q.u*150)],a=Math.atan2(p.x-x,p.z-z),S=Math.sin(a),C=Math.cos(a),P=(o,f)=>[x+C*o+S*f,z-S*o+C*f];cart(...P(-1.9,-1.4),a+1.2);tent(...P(2.6,-2.2),a,map?0x3a4454:0x5a2a3a,1.1);campfire(...P(1.6,1.6),.8);barrel(...P(-2.8,.6));crate(...P(-1.6,.4),.3,.7);crate(...P(-1.5,.5),.8,.5,.7);sack(...P(-.9,-.6));sack(...P(-.5,-.9));const c=P(0,-.2);add(q,{n:'Wędrowny kupiec',px:c[0],pz:c[1],a});L.col.push({x:c[0],z:c[1],r:.45,h:1.8})}
    if(q.t==='tame'){for(let i=0;i<4;i++){const a=RG()*TAU;boulder(x+Math.sin(a)*4.6,z+Math.cos(a)*4.6,.5+RG()*.6)}add(q,{n:'Ślady zwierzyny',k:q.k})}
    if(q.t==='king')add(q,{n:'Marmurowy Krąg'})
    if(q.t==='tower')add(q,{n:'Stara strażnica'})
    if(q.t==='gate')add(q,{n:['Brama Rzeźni','Martwa Kuźnia','Sala bez Grobu','Paszcza Lewiatana'][+map],x:0,z:L.gate?.z??-120})
    if(q.t==='home')add(q,{n:['Gród','Obóz jeńców','Zejście do krypty','Molo pod Stępką'][+map],x:0,z:L.home?.z??110})
  }
  // żarzące się okruchy prowadzą od paleniska do następnego celu
  const pts=[];for(const f of L.fires2||[]){if(!f)continue;const i0=Math.round(f.u*150);for(let k=0;k<44;k++){const t=k/44*16,i=i0+t,a=PATH[Math.min(149,i|0)],c=PATH[Math.min(150,(i|0)+1)],w=i%1,px=lerp(a.x,c.x,w),pz=lerp(a.z,c.z,w),e=smooth(0,4,t),X=lerp(f.x,px,e)+(RG()-.5)*.7,Z=lerp(f.z,pz,e)+(RG()-.5)*.7;pts.push(X,h(X,Z)+.45+RG()*.7,Z,t/16)}}
  {const g=new THREE.BufferGeometry(),n=pts.length/4,p=new Float32Array(n*3),d=new Float32Array(n);for(let i=0;i<n;i++){p.set(pts.slice(i*4,i*4+3),i*3);d[i]=pts[i*4+3]}g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('d',new THREE.BufferAttribute(d,1));const m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:2,uniforms:{t:W.t},vertexShader:'attribute float d;uniform float t;varying float a;void main(){vec3 p=position;p.y+=sin(t*1.3+position.x*3.+position.z)*.14;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(46./-m.z,1.5,9.);float w=fract(t*.32-d);a=(.25+1.6*pow(1.-w,5.))*(1.-d*.8)*smoothstep(60.,25.,-m.z);}',fragmentShader:'varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;float k=smoothstep(1.,.0,r);gl_FragColor=vec4(vec3(2.6,1.35,.4)*k,k*a);}'}));m.frustumCulled=false;m.renderOrder=4;s.add(m)}
}
const RUNE=[],RM=new THREE.MeshBasicMaterial({color:new THREE.Color(.5,1.4,2.8),side:2});
const rune=i=>{const s=[[[0,-1,0,1],[0,.9,.6,.3],[.6,.3,0,-.1]],[[-.5,-1,-.5,1],[.5,-1,.5,1],[-.5,.4,.5,-.4]],[[0,-1,0,1],[0,1,.6,.3],[0,1,-.6,.3]],[[-.5,1,.5,0],[.5,0,-.5,-1],[-.2,.2,-.2,-.2]]][i],P=[],I=[];for(const[a,b,c,d]of s){const l=Math.hypot(c-a,d-b),nx=-(d-b)/l*.10,ny=(c-a)/l*.10,o=P.length/3;P.push(a+nx,b+ny,0,a-nx,b-ny,0,c+nx,d+ny,0,c-nx,d-ny,0);I.push(o,o+1,o+2,o+1,o+3,o+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);return g};
/* ---------- drobne rzeczy: garnki do rozbicia, zioła, grób z łupem ---------- */
const PG={};export const potGeo=i=>PG[i]??=(()=>{const b=new B(),c=[0x9a5a38,0x7a6a54,0x8a4a30][i];b.put(new THREE.LatheGeometry([[0,0],[.20,0],[.30,.14],[.33,.30],[.27,.48],[.17,.56],[.20,.63],[.16,.63]].map(a=>new THREE.Vector2(...a)),18),c,[0,0,0],[0,0,0],[1,1,1],[.7,0,0,2]);b.cyl(0x140e0a,.15,.15,.01,[0,.56,0],[0,0,0],M.cloth,12);b.tor(0x4a2a1c,.315,.018,[0,.36,0],[Math.PI/2,0,0],M.cloth);return b.geo()})();
let HG;export const herbGeo=()=>HG??=(()=>{const b=new B();for(let i=0;i<9;i++){const a=i*2.4,r=.05+.025*i,l=.34+.05*(i%4);limb(b,0x4a7a2a,[0,0,0],[Math.cos(a)*r,l,Math.sin(a)*r],.012,.006,[.8,0,0,0],4);b.sph(i%2?0xffd860:0xffb030,[.052,.036,.052],[Math.cos(a)*r,l+.02,Math.sin(a)*r],[0,0,0],[.4,0,1.5,0],8);b.sph(0x5a9a34,[.075,.012,.03],[Math.cos(a)*r*.7,l*.5,Math.sin(a)*r*.7],[0,-a,.4],[.8,0,0,0],6)}return b.geo()})();
