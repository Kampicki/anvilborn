// Zamarznięte Morze I: minóg, który się przysysa, i morsun, któremu kły utykają w lodzie
import {THREE,V,SB,Fur,rig,memo,seaMat,seaGeo,dot,glow,chain,paint,blob,tube,fin,weave,poser,st,hx,mixC,mulC,C3,M,rng,TAU,clamp,lerp,smooth,scatter,limb,ltor,links} from './morze0.js';
import {model} from './mesh.js';
import {FX} from './foes.js';import {RMK} from './models.js';
import {rnd,angDiff,dampAng,damp} from './util.js';
import {sfxPlay as sfx} from './audio.js';
import {AMB,HOT,RED} from './tele.js';
/* ---------- wspólne dla walki ---------- */
// czy cios sięga gracza przy tym komputerze; dla sojusznika tylko oszacowanie (jego komputer liczy trafienie sam)
export const near=(e,G,P,R)=>{const Q=G.player;return P!==Q&&Math.hypot(P.pos.x-e.pos.x,P.pos.z-e.pos.z)<R&&Math.hypot(P.vel.x,P.vel.z)<8.4};
export const splash=(G,x,z,n=20,c=0xd8f0ff,p=4)=>{const y=G.level.h(x,z)+.1;for(let i=0;i<n;i++){const a=rnd(TAU),k=rnd(.3,1)*p;G.fx.blood.add(x+Math.cos(a)*.2,y,z+Math.sin(a)*.2,Math.cos(a)*k,rnd(.6,1.3)*p,Math.sin(a)*k,rnd(.012,.034),1.6,c,15,.3)}};
export const toG=(L,x,z)=>new V(x,L.h(x,z),z);
/* ---------- minóg ---------- */
// odległość skóry od osi ciała w przekroju z, kąt a od góry
const probe=(g,z,a,y0=.155)=>{const P=g.attributes.position,s=Math.sin(a),c=Math.cos(a);let b=0;for(let i=0;i<P.count;i++){if(Math.abs(P.getZ(i)-z)>.022)continue;const x=P.getX(i),y=P.getY(i)-y0,k=x*s+y*c;if(Math.abs(x*c-y*s)<.03&&k>b)b=k}return b||.12};
const MCH=['t6','t5','t4','t3','t2','t1','h','f1','f2','hd','mo'];
const minogGeo=v=>memo('minog'+v,()=>{const q=model('sea_minog'),g=q.M[0].g,J=q.J,w=chain(J,MCH),b=new SB(w),GL=[0x40f0d0,0xffb040,0x70c0ff][v],FN=[0xe07a3a,0xc83a5a,0x4a8ae0][v],R=rng(3+v),at=(z,a,o=0)=>{const r=probe(g,z,a)+o;return[Math.sin(a)*r,.155+Math.cos(a)*r,z]};
  // oczy jak latarki, a za nimi rząd świecących skrzeli
  for(const s of[-1,1]){glow(b,at(.80,s*1.02,-.004),.036,GL,[s*.9,.42,.25],{lid:0x142a26});for(let i=0;i<7;i++)dot(b,GL,[.008,.013,.015],at(.655-i*.052,s*1.38,.001),2);for(let i=0;i<13;i++)b.near(()=>dot(b,GL,.010*(1-.03*i),at(.20-i*.082,s*(1.28+.05*Math.sin(i)),.001),1.4))}
  // żagiel na grzbiecie: promienie i barwna błona
  const sail=(z0,z1,h,n)=>{const H=t=>h*Math.pow(Math.sin(Math.PI*Math.min(1,.10+t*.92)),.75)*(1+.10*Math.cos(t*n*TAU));fin(b,FN,(u,k)=>{const z=lerp(z0,z1,u),p=at(z,0,-.012);return[Math.sin(u*9)*.006*k,p[1]+H(u)*k,z-.10*k*(H(u)/h)]},n*2,4,[.42,0,.10,5],(p,m)=>{const k=clamp((p[1]-.30)/h);return mulC(mixC(hx(0x16302c),hx(FN),smooth(.0,.75,k)),1.25)});for(let i=0;i<=n;i++){const t=i/n,z=lerp(z0,z1,t),p=at(z,0,-.012);b.near(()=>limb(b,0x1c2c26,p,[0,p[1]+H(t)*1.05,z-.10*H(t)/h*1.05],.0075,.002,M.hide,4))}};
  sail(.40,-.10,.15,7);sail(-.34,-1.28,.22,10);
  // boczne płetwy przy głowie i wąsy
  for(const s of[-1,1]){fin(b,FN,(u,k)=>{const z=.44-.17*u-.16*k,p=at(.44-.17*u,s*1.95,-.01);return[p[0]+s*k*.20*Math.sin(.5+u*2.2),p[1]-k*.075+.02*Math.sin(u*14)*k,z]},8,3,[.42,0,.08,5],p=>mulC(mixC(hx(0x1c3a34),hx(FN),clamp((Math.abs(p[0])-.13)*6)),1.2));for(let i=0;i<4;i++){const a=s*(1.0+i*.42),p=at(.955,a,-.012);let k=p;for(let n=1;n<4;n++){const e=[p[0]*(1+.30*n),.155+(p[1]-.155)*(1+.26*n)-.012*n*n,.955+.035*n];b.near(()=>limb(b,FN,k,e,.0085-.002*n,.0065-.002*n,M.wet,5));k=e}}}
  // pąkle
  for(const s of scatter(g,26,8+v)){if(s.n[1]<.25||s.p[2]>.6||R()<.35)continue;const r=.012+R()*.014;b.near(()=>b.cyl(0xd8d0b8,r*.45,r,r*1.1,s.p.map((x,i)=>x+s.n[i]*r*.35),[s.n[2]*1.2,0,-s.n[0]*1.2],M.bone,6))}
  return weave(b,Object.keys(J))});
export function buildMinog(v=0){const q=model('sea_minog'),r=rig(q.J,q.P);r.skin(seaGeo('sea_minog'),seaMat('sea_minog',{tint:new THREE.Color(...[[1.75,1.85,1.75],[2.3,1.45,1.75],[1.5,1.9,2.6]][v]),ns:1.1}),{n:'sea'});r.skin(minogGeo(v));r.scale=1.28;r.bh=1.25;r.blood=.9;r.bc=[0x5e0a18,0x3a0610,0x2a4a40];r.cuts=['f2','t3'];r.tip=[0,.3];r.tick=minogTick;return r}
const FR=['f1','f2','hd'],TL=['t1','t2','t3','t4','t5','t6'];
export function minogPose(r,ph,amt,t,q={}){const e=st(r),f=poser(r,t),j=r.j;
  if(q.dead!==undefined){f.pos('h',0,.13,.08,9);f('h',0,0,0,8);FR.forEach((n,i)=>f(n,.04,.30*(i-.6),0,6));TL.forEach((n,i)=>f(n,0,.34*Math.sin(i*1.1+1),0,6));j.mo.scale.setScalar(damp(j.mo.scale.x,.82,3,f.dt));return}
  const hu=e.state==='hurt',ex=e.state==='exec',lat=q.lat,co=q.coil||0,lp=q.leap,w=ph*1.25+t*1.3,A=lerp(.12,.36,amt),up=lp!==undefined?0:lat!==undefined?0:lerp(1,.35,amt)*(1-co*.4)*(ex?.2:1),sw=Math.sin(t*1.1)*.16*(1-amt);let jaw=q.jaw??(.06+.05*Math.sin(t*3.1)+.05*Math.sin(t*1.3));
  if(lat!==undefined){// wisi na graczu: ogon młóci w powietrzu
    f.pos('h',0,.15,.08);f('h',-1.12+.10*Math.sin(t*9),.18*Math.sin(t*7),.2*Math.sin(t*5),20);FR.forEach((n,i)=>f(n,[-.05,.18,.55][i]+.08*Math.sin(t*11+i),.14*Math.sin(t*8+i),0,22));TL.forEach((n,i)=>f(n,.22+.12*Math.sin(t*9-i*.8),.42*Math.sin(t*10-i*.95),0,22));j.mo.scale.setScalar(1.12+.13*Math.sin(t*14));return}
  if(lp!==undefined){const k=lp;f.pos('h',0,.15,.08,30);f('h',lerp(-.55,.42,k),0,q.roll||0,26);FR.forEach((n,i)=>f(n,-.10+.10*k,.10*Math.sin(k*9+i),0,26));TL.forEach((n,i)=>f(n,.10*(1-k),.20*Math.sin(k*11-i*.9),0,26));j.mo.scale.setScalar(damp(j.mo.scale.x,1.42,20,f.dt));return}
  const th=hu?Math.exp(-e.t*3):0;f.pos('h',Math.sin(w+.9)*A*.10,.15+.015*Math.sin(t*2)+(q.y||0)+.18*th*Math.abs(Math.sin(e.t*13)),.08-.16*co);f('h',(q.pitch||0)*.4+.10*co,Math.sin(w+.75)*A*.75-sw*.4,hu?.9*th*Math.sin(e.t*17):.10*Math.sin(w),20);
  // uniesiony przód: jak kobra, głowa zostaje poziomo
  FR.forEach((n,i)=>f(n,[-.42,-.46,.62][i]*up+[-.30,-.42,.66][i]*co+(i===2?(q.head||0)*.6:-(q.head||0)*.12)+.03*Math.sin(t*1.9-i)+th*.5*Math.sin(e.t*19+i),(i===2?-1.25:1)*(A*.62*Math.sin(w-i*.7)+sw)+co*[.55,-.95,.45][i]+th*.7*Math.sin(e.t*15+i*2),0,q.fast?36:18));
  TL.forEach((n,i)=>f(n,co*.05,A*(.75+.09*i)*Math.sin(w-1.2-i*.80)*-1+co*[-.55,.9,1.0,.8,.5,.3][i]+th*.6*Math.sin(e.t*16-i),0,17));
  j.mo.scale.setScalar(damp(j.mo.scale.x,1+jaw*.55,16,f.dt))}
export const minogCor=(e,r,f,gy,dt)=>{minogPose(r,0,0,e.t,{dead:1});r.root.rotation.set(0,e.yaw,f.a*2.1*f.dir,'YXZ');r.root.position.set(e.pos.x,gy+f.y+f.a*.16*r.scale-(f.t>11?(f.t-11)*.25:0),e.pos.z)};
const latched=G=>G.enemies.filter(q=>q.lat>0&&!q.dead).length;
const letGo=(e,G,shake)=>{const Q=G.player,a=Math.atan2(e.pos.x-Q.pos.x,e.pos.z-Q.pos.z);e.lat=0;e.ghost=0;e.air=.7;const d=new V(Math.sin(a),0,Math.cos(a));if(shake&&!e.dead){sfx('squelch',.8);G.shake(.25);e.vel.copy(d).multiplyScalar(7);e.hurt(Math.max(3,e.hpM*.07),{dir:new V(d.x,.5,d.z).normalize(),from:Q.pos,poise:80,heavy:true});e.vel.copy(d).multiplyScalar(6.5)}};
function minogTick(e,dt){const G=e.G,Q=G.player;r0(e);if(!(e.lat>0))return;
  // przyssany: ciało trzyma się gracza, a nie własnej pozycji
  if(e.state!=='atk'||!e.a||e.a.fx!=='mzLatch'||Q.dead){letGo(e,G,0);return}const k=e.rig.scale,a=e.la+Math.sin(e.t*2.6)*.10,R=.43*k+.20;e.pos.set(Q.pos.x+Math.sin(a)*R,Q.pos.y,Q.pos.z+Math.cos(a)*R);e.vel.set(0,0,0);e.yaw=a+Math.PI;e.air=0;e.rig.root.position.set(e.pos.x,Q.pos.y+(Q.air||0)+.10,e.pos.z);e.rig.root.rotation.set(0,e.yaw,0)}
const r0=e=>{e.rig.e=e};
FX.mzLatch=(e,a,{d,face,P,G,dt})=>{const Q=G.player,t=e.t,W=a.w,F=a.f;
  if(e.lat>0){e.lat+=dt;const s=Q.state,out=s==='roll'||s==='atk'||s==='cast'||s==='draw'||s==='exec'||Q.mount;if((e.lt2-=dt)<=0&&!G.god){e.lt2=.5;const dm=e.dmg*.24*100/(100+Q.st.def);Q.hp-=dm;if(!G.pup)e.hp=Math.min(e.hpM,e.hp+dm*1.5);sfx('squelch',1.2);G.ui.hurt(.25);G.ui.hud();G.fx.number(Q.pos.clone().setY(Q.pos.y+1.9),Math.max(1,Math.round(dm)),'dot');G.fx.spray(Q.pos.clone().setY(Q.pos.y+1.1),new V(Math.sin(e.la),.2,Math.cos(e.la)),8,2.5,.5);if(Q.hp<=0)Q.die(new V)}
    if(out||e.lat>2.5||Q.dead||G.level.safe&&!Q.hp){letGo(e,G,out);return{q:{},done:!out,cd:[1.6,2.6]}}return{q:{lat:e.lat},tf:e.yaw}}
  if(t<W){e.cn=0;return{q:{coil:smooth(0,W*.8,t),jaw:.9*t/W},tf:face}}
  if(t<W+F){if(!e.cn){e.cn=1;e.cy=face;sfx('whoosh');e.lv=clamp(d-.55,.6,a.ds)/F}const k=(t-W)/F;e.vel.set(Math.sin(e.cy)*e.lv,0,Math.cos(e.cy)*e.lv);e.air=Math.sin(k*Math.PI)*1.0+.12;
    if(!e.did&&k>.32&&Q.hp>0&&Math.hypot(Q.pos.x-e.pos.x,Q.pos.z-e.pos.z)<e.r+.72){e.did=true;const h=Q.hit(e.dmg*.55,e.pos,{kb:1.5});if(h==='parry'){e.air=0;e.parried();return{q:{}}}if(h==='hit'&&!Q.dead&&!Q.mount&&latched(G)<2){e.lat=.001;e.lt2=.45;e.la=Math.atan2(e.pos.x-Q.pos.x,e.pos.z-Q.pos.z);e.ghost=1;if(!G.mzN){G.mzN=1;setTimeout(()=>G.mzN=0,25000);G.ui.note('Minóg się przyssał: uskocz albo uderz')}return{q:{lat:0},tf:e.yaw}}}
    return{q:{leap:k,roll:e.orb*k*k*3.1},tf:e.cy,want:e.lv,dir:e.cy}}
  if(e.cn<2){e.cn=2;e.air=0;G.fx.dust(e.pos.x,e.pos.y,e.pos.z,6,.35,0xdce8f0);sfx('squelch',.7)}
  return{q:{y:-.02,jaw:.3},tf:e.yaw,done:t>W+F+.62,cd:[1.1,2.4]}};
FX.mzSnap=(e,a,{d,face,P,G})=>{const Q=G.player,t=e.t,W=a.w,k=t/W;if(t<W)return{q:{coil:.75*smooth(0,1,k),jaw:1.1*k,fast:1},tf:face};if(!e.cn){e.cn=1;sfx('whoosh');e.cy=e.yaw}const s=clamp((t-W)/a.f);if(t<W+a.f)e.vel.set(Math.sin(e.cy)*6,0,Math.cos(e.cy)*6);
  if(!e.did&&s>=.6){e.did=true;const x=Q.pos.x-e.pos.x,z=Q.pos.z-e.pos.z;if(Math.hypot(x,z)-e.r<a.rc&&Math.abs(angDiff(e.yaw,Math.atan2(x,z)))<.85&&Q.hit(e.dmg,e.pos,{kb:4})==='parry'){e.parried();return{q:{}}}}
  return{q:{jaw:1.2*(1-clamp((t-W-a.f)/.25)),head:-.2,fast:1},tf:e.yaw,want:t<W+a.f?6:0,dir:e.cy,done:t>W+a.f+.42,cd:[.7,1.7]}};
export const tlLeap=(G,e,h)=>{const a=e.a,t=e.t;if(e.lat>0)return;if(t<a.w){const l=clamp(h.d-.55,.6,a.ds);e.lX=e.pos.x+Math.sin(e.yaw)*l;e.lZ=e.pos.z+Math.cos(e.yaw)*l}if(t<a.w+a.f&&e.lX!==undefined)h.T.put(h.id,{x:e.lX,z:e.lZ,R:e.r+.72,k:t/(a.w+a.f),c:AMB,w:.75})};
export const tlSnap=(G,e,h)=>{const a=e.a;if(!e.did)h.sec(a.rc,.85,e.t/(a.w+a.f*.6),{c:AMB})};
/* ---------- morsun ---------- */
const morsunGeo=v=>memo('morsun'+v,()=>{const q=model('sea_morsun'),g=q.M[0].g,J=q.J,N=Object.keys(J),b=new SB('h'),R=rng(21+v),IR=[.5,.7,0,6.4];
  const wq=s=>{const l=s.w[0].map((n,i)=>[q.names[n],s.w[1][i]]).filter(x=>x[1]>.02).sort((a,c)=>c[1]-a[1]).slice(0,3);return()=>l};
  // pąkle i lód na grzbiecie
  let n=0;for(const s of scatter(g,420,5)){if(s.n[1]<.35||s.p[1]<1.15||s.p[2]>.95||n>34||R()<.5)continue;n++;b.on(wq(s));const r=.030+R()*.045,tl=[s.n[2]*1.1,0,-s.n[0]*1.1],a=s.p.map((x,i)=>x+s.n[i]*r*.35),e=s.p.map((x,i)=>x+s.n[i]*r*.80);b.put(new THREE.CylinderGeometry(r*.52,r,r*1.15,6,1,true),R()<.5?0xe4d8bc:0xc8bca4,a,tl,[1,1,1],M.bone);b.near(()=>b.put(new THREE.CircleGeometry(r*.60,6).rotateX(-Math.PI/2),0x241a14,e.map((x,i)=>x-s.n[i]*r*.12),tl,[1,1,1],M.cloth))}
  // sople z brody i barków
  for(const s of scatter(g,900,11)){if(!(s.n[1]<-.35&&s.p[1]>.75&&s.p[2]>.1)||R()<.62)continue;b.on(wq(s));const l=.10+R()*.20;b.cone(0xbfe6ff,.020+R()*.014,l,[s.p[0],s.p[1]-l*.42,s.p[2]],[Math.PI,0,0],[.12,.1,.12,0],5)}
  // połamane harpuny z linami w grzbiecie
  for(const[z,a,l,k]of[[-.25,.45,1.15,0],[.15,-.55,.85,1],[-.75,-.2,.7,2]]){const best=scatter(g,1500,33).filter(s=>Math.abs(s.p[2]-z)<.1&&s.n[1]>.4).sort((x,y)=>Math.abs(x.p[0]-a)-Math.abs(y.p[0]-a))[0];if(!best)continue;b.on(wq(best));const d=new V(best.n[0]*.9+(R()-.5)*.3,1,-.65+R()*.2).normalize().toArray(),p=best.p,at=t=>p.map((x,i)=>x+d[i]*t);tube(b,0x6a4a30,[at(-.12),at(l*.5),at(l)],t=>[.026-.004*t,.026-.004*t],M.wood,{n:4,k:7});limb(b,0x5c5048,at(-.05),at(.20),.034,.030,IR,8);for(let i=0;i<3;i++)ltor(b,0xb89a68,.036,.011,at(.24+i*.03),[Math.atan2(d[2],d[1])+Math.PI/2,0,0],M.cloth);for(let i=0;i<4;i++){const w=i*1.6,q=at(l-.02);b.cone(0xa07a50,.011,.10+.05*(i%3),[q[0]+Math.cos(w)*.013,q[1]+.03+.02*(i%3),q[2]+Math.sin(w)*.013],[d[2]*.9+.15*Math.sin(w),0,-d[0]*.9-.15*Math.cos(w)],M.wood,4)}
    const rp=[];for(let i=0;i<=7;i++){const t=i/7;rp.push([p[0]+d[0]*.24+Math.sign(p[0]||1)*t*(.30+.1*k)+.03*Math.sin(i*2),p[1]+d[1]*.24-t*t*(.55+.1*k)+.10*t,p[2]+d[2]*.24-t*.16])}tube(b,0xb89a68,rp,()=>[.013,.013],M.cloth,{n:12,k:5})}
  // okute kły: mosiężne obręcze i łańcuch po dawnej niewoli
  b.on('hd');return weave(b,N,.12)});
// kieł na wysokości y: [odległość od środka, z, promień]
const TSK=[[.222,1.25,1.755,.068],[.226,1.10,1.755,.060],[.236,.95,1.70,.049]];
const morsunKit=v=>memo('morsk'+v,()=>{const J=model('sea_morsun').J,N=Object.keys(J),b=new SB('hd'),go=[.30,.85,0,6];for(const s of[-1,1])for(const[x,y,z,q]of TSK.slice(0,2))for(const o of[-.018,.018])ltor(b,0xd8a040,q,.013,[s*x,y+o,z],[Math.PI/2-.10,0,0],go);
  {const[x,y,z]=TSK[1],L=[];for(let i=0;i<=6;i++){const t=i/6;L.push([lerp(-x,x,t),y-.17*Math.sin(t*Math.PI),z+.055])}links(b,0x7a6858,L,.030,.009,M.rust)}
  for(const s of[-1,1])glow(b,[s*.232,1.985,1.445],.042,0xff7a20,[s*.62,.12,.78],{lid:0x2a1a14});return weave(b,N,.05)});
const morsunFur=v=>memo('morsf'+v,()=>{const q=model('sea_morsun'),g=q.M[0].g,S=new Fur(Object.keys(q.J)),R=rng(4),W0=hx(0xe8dcc0),W1=hx(0xffffff);
  for(const s of scatter(g,2300,17)){const[x,y,z]=s.p,n=s.n;if(z>1.62&&y>1.55&&y<1.92&&n[2]>.15&&Math.abs(x)>.06){if(R()<.55)continue;S.add(s.p,n,[Math.sign(x)*.7,-.75,.35],.26+R()*.12,.030,{k:1,sg:2,lift:.9,drop:.9,c0:W0,c1:W1,w:s.w,tw:R()*2})}
    else if(z<1.12&&z>.28&&y>1.35){const v=.8+R()*.45,c=mixC(hx(0x5a3a28),hx(0xb07a50),clamp(n[1]*.6+.2));S.add(s.p.map((q,i)=>q-n[i]*.01),n,[Math.sign(x)*.25,-.65,-.75],(z>.7?.20:.26)+R()*.14,.095,{k:0,sg:1,lift:.42,drop:.45,c0:mulC(c,.55*v),c1:mulC(c,1.5*v),w:s.w,tw:(R()-.5)*1.1})}}return S.geo()});
export function buildMorsun(v=0){const q=model('sea_morsun'),r=rig(q.J,q.P);r.skin(seaGeo('sea_morsun'),seaMat('sea_morsun',{tint:new THREE.Color(...[[1.55,1.32,1.22],[1.7,1.25,1.15],[1.35,1.4,1.6]][v]),ns:.9}),{n:'sea'});r.skin(morsunGeo(v));r.skin(morsunKit(v));r.furry(morsunFur(v));r.scale=1.34;r.bh=3.5;r.blood=1;r.cuts=['hd','l0','l1'];r.tip=[0,.5];r.tick=(e,dt)=>{r0(e);if(!e.dead&&Math.random()<dt*2.2&&e.aggro){const p=r.j.jaw.getWorldPosition(new V);for(let i=0;i<3;i++)e.G.fx.smoke.add(p.x+Math.sin(e.yaw)*.5,p.y,p.z+Math.cos(e.yaw)*.5,Math.sin(e.yaw)*.9+rnd(-.2,.2),rnd(.2),Math.cos(e.yaw)*.9+rnd(-.2,.2),.25,.7,1.1,0xeaf4ff,.22)}};return r}
export function morsunPose(r,ph,amt,t,q={}){const e=st(r),f=poser(r,t),j=r.j,J=r.rest;
  if(q.dead!==undefined){f.pos('h',J.h[0],.70,J.h[2],7);f('h',.05,0,0,6);f('f',.30,.05,0,6);f('n',.42,.25,.1,6);f('hd',.20,.35,.25,6);f('jaw',.28,0,0,6);for(const s of[0,1]){const g=s?-1:1;f('l'+s,-.35,0,g*.95,6);f('k'+s,.1,0,g*.1,6);f('a'+s,.5,0,0,6);f('l'+(s+2),.5,0,g*.3,6)}return}
  // foka na lądzie: płetwy razem do przodu, potem fala przez cały tułów
  const p=ph*.62,s=Math.sin(p),c=Math.cos(p),hv=Math.max(0,s),br=Math.sin(t*1.5),run=q.run?1:0,A=amt*(1+.25*run),hu=e.state==='hurt'&&e.stk!==1,stk=e.state==='hurt'&&e.stk===1,rear=q.rear||0,sl=q.slam||0,sw=q.sweep||0,wd=q.wind||0,ch=q.ch||0;
  const strug=stk?Math.sin(e.t*7)*(.6+.4*Math.sin(e.t*2.3)):0,shk=hu?Math.exp(-e.t*1.6)*Math.sin(e.t*13):0;
  f.pos('h',J.h[0],J.h[1]+.02*br*(1-amt)+.13*hv*A+.10*rear+(q.y||0)-.10*sl+(stk?-.12:0),J.h[2]-.16*wd+.10*c*A,14);
  f('h',-.44*rear+.10*sl-.10*c*A+.06*ch+(stk?.26:0),.10*shk+strug*.05,.04*Math.sin(p*.5)*amt+.05*shk,15);
  f('f',-.34*rear+.22*sl+.17*s*A+.10*wd+(stk?.40:0)+.02*br,-sw*.35+strug*.07,.03*Math.sin(t*.8)*(1-amt)+strug*.05,16);
  f('n',.30*rear+.45*sl-.10*s*A+.42*wd+.22*ch+(stk?.42:0)+(q.head||0)*.5+.03*br-(hu?.35:0),-sw*.75+.16*Math.sin(t*.55)*(1-amt)*(q.wind||q.rear?0:1)+strug*.05,sw*.2,17);
  f('hd',-.35*rear+.42*sl+.05*s*A+.10*wd-1.05*ch+(stk?-.62:0)+(q.head||0)*.5-(hu?.25:0),-sw*.55+.18*Math.sin(t*.7+1)*(1-amt)+.3*shk,sw*.38+.06*Math.sin(t*.9)*(1-amt)+strug*.08,18);
  f('jaw',q.jaw??(hu?.42:stk?.12+.1*Math.sin(e.t*9):.06+.05*br),0,0,16);
  for(const i of[0,1]){const g=i?-1:1,ps=(run?0:i*.55),u=Math.sin(p+ps),l=Math.max(0,Math.cos(p+ps));f('l'+i,-.62*u*A-.75*rear+.30*sl+.25*wd+(stk?-.95+.10*Math.sin(e.t*11+i*2):0),g*(.10*rear),g*(.02+.16*l*A+.42*rear-.05*sl+(stk?.62:0)),18);f('k'+i,.10+.50*l*A-.45*rear+.12*sl-.10*wd+(stk?.15:0),0,-g*(.05+.10*l*A),18);f('a'+i,-.10+.42*u*A+.55*rear+.10*stk,0,0,18)}
  for(const i of[2,3]){const g=i===3?-1:1;f('l'+i,.42*hv*A+.44*rear-.1*sl-(stk?.25:0),g*.12*Math.sin(p+1)*amt,0,15);f('k'+i,-.10-.35*hv*A-.2*rear,g*(.15*Math.sin(t*1.7+i)*(1-amt)+.25*Math.sin(p)*A),0,14)}f('tl',.10*Math.sin(t*2)+.3*hv*A,.3*Math.sin(t*1.4),0,12)}
export const morsunCor=(e,r,f,gy,dt)=>{morsunPose(r,0,0,e.t,{dead:1});r.root.rotation.set(0,e.yaw,f.a*.62*f.dir,'YXZ');r.root.position.set(e.pos.x+Math.cos(e.yaw)*0,gy+f.y-f.a*.10-(f.t>11?(f.t-11)*.4:0),e.pos.z);if(f.a>=1&&!f.th){f.th=1;sfx('slam');e.G.shake(.5);e.G.fx.dust(e.pos.x,gy,e.pos.z,22,1.1,0xe4eef4,3.4)}};
const ICE=0xbfe8ff;
FX.mzTusk=(e,a,{d,face,P,G,L,dt})=>{const Q=G.player,t=e.t,W=.95,F=1.15;
  if(t<W){e.cn=0;const k=t/W;if(Math.random()<dt*16)G.fx.dust(e.pos.x+Math.sin(e.yaw)*1.2+rnd(-.5,.5),e.pos.y,e.pos.z+Math.cos(e.yaw)*1.2+rnd(-.5,.5),1,.5,0xe4eef4);if(!e.gl&&t>.15){e.gl=1;sfx('bull',.8)}return{q:{rear:.35*Math.sin(Math.min(1,k*1.7)*Math.PI),wind:smooth(.45,.95,k),jaw:.55*Math.sin(Math.min(1,k*1.5)*Math.PI)},tf:face}}
  if(t<W+F){if(!e.cn){e.cn=1;e.cy=face;e.cX=e.pos.x;e.cZ=e.pos.z;sfx('whoosh',1)}e.cy=dampAng(e.cy,face,t<W+.45?.75:.12,dt);const v=11.2*smooth(W-.05,W+.25,t);e.vel.set(Math.sin(e.cy)*v,0,Math.cos(e.cy)*v);if(Math.random()<dt*40)splash(G,e.pos.x-Math.sin(e.cy)*1.2+rnd(-.6,.6),e.pos.z-Math.cos(e.cy)*1.2+rnd(-.6,.6),3,0xe8f4ff,3);if((e.sT=(e.sT||0)-dt)<0){e.sT=.14;G.shake(.12);G.fx.slash(e.pos.clone().setY(e.pos.y+1.1),e.cy,e.r+1.7,.8,0xd8f0ff,{d:.24,tl:rnd(-.3,.3),l:Math.random()<.5})}
    const x=Q.pos.x-e.pos.x,z=Q.pos.z-e.pos.z,qd=Math.hypot(x,z);if(!e.did&&qd<e.r+1.15&&Math.abs(angDiff(e.cy,Math.atan2(x,z)))<1.35){const h=Q.hit(e.dmg*1.25,e.pos,{big:1,kb:16,up:5.4,unblock:1});if(h!=='miss'){e.did=true;e.t=W+F;return{q:{ch:1},tf:e.cy}}}if(!e.did&&near(e,G,P,e.r+1.05)){e.did=true}
    return{q:{ch:1,run:1},tf:e.cy,want:v,dir:e.cy}}
  // pudło: kły wchodzą w lód po nasadę
  if(!e.did){e.did=true;const X=e.pos.x+Math.sin(e.yaw)*2.3,Z=e.pos.z+Math.cos(e.yaw)*2.3;sfx('slam');sfx('crack2',.7);G.shake(.6);G.fx.crack(X,Z,2.6,ICE,.35);G.fx.chips(X,Z,26,0xd8f0ff,6);splash(G,X,Z,18);e.state='hurt';e.stk=1;e.t=0;e.hd=2.05;e.xd=0;e.crt=0;e.vel.multiplyScalar(.1);if(Math.hypot(Q.pos.x-e.pos.x,Q.pos.z-e.pos.z)<14)G.ui.note('Kły utknęły w lodzie');return{q:{},tf:e.yaw}}
  return{q:{sweep:.5*Math.sin((t-W-F)*7)*Math.exp(-(t-W-F)*4)},tf:e.yaw,done:t>W+F+.75,cd:[1.0,1.9]}};
FX.mzSlam=(e,a,{d,face,P,G,L})=>{const Q=G.player,t=e.t,W=1.02,F=.20;if(t<W){if(!e.gl&&t>.1){e.gl=1;sfx('growl',.8)}const k=t/W;return{q:{rear:1.05*smooth(0,.72,k)+.05*Math.sin(t*20)*smooth(.7,1,k),jaw:.6*smooth(.3,.8,k)},tf:face}}
  const s=clamp((t-W)/F);if(!e.did&&s>=.8){e.did=true;const X=e.pos.x+Math.sin(e.yaw)*1.5,Z=e.pos.z+Math.cos(e.yaw)*1.5,R=4.5;sfx('slam');sfx('crack2',.6);G.shake(.9);G.fx.crack(X,Z,R,ICE,.55);G.fx.chips(X,Z,34,0xd8f0ff,7,2);splash(G,X,Z,40,0xe8f6ff,6);G.fx.dust(X,L.h(X,Z),Z,24,1.3,0xe4eef4,4);if(Q.inv<=0||Q.state==='roll'){if(Math.hypot(Q.pos.x-X,Q.pos.z-Z)<R)Q.hit(e.dmg*1.15,toG(L,X,Z),{big:1,kb:12,up:4.5,unblock:1})}e.wave(9.5,e.dmg*.45,X,Z,ICE);G.pet?.graze(e,3.5);L.crack?.(X,Z,3.6)}
  const b=clamp((t-W-F)/.75);return{q:{rear:1.05*(1-s),slam:s*(1-b)},tf:e.yaw,done:t>W+F+.85,cd:[1.1,2.1]}};
FX.mzSweep=(e,a,{d,face,P,G})=>{const Q=G.player,t=e.t,W=.58,F=.26,g=e.orb;if(t<W){const k=smooth(0,1,t/W);return{q:{sweep:-1.25*g*k,wind:.35*k},tf:face}}const s=clamp((t-W)/F),b=clamp((t-W-F)/.45);if(!e.cn){e.cn=1;sfx('whoosh',1);e.vel.x+=Math.sin(e.yaw)*4;e.vel.z+=Math.cos(e.yaw)*4;G.fx.slash(e.pos.clone().setY(e.pos.y+1.05),e.yaw,e.r+a.rg*.95,1.5,0xd8f0ff,{d:.34,tl:.12*g,l:g<0})}
  if(!e.did&&s>=.45){e.did=true;const x=Q.pos.x-e.pos.x,z=Q.pos.z-e.pos.z;G.pet?.graze(e,a.rg);if(Math.hypot(x,z)-e.r<a.rg&&Math.abs(angDiff(e.yaw,Math.atan2(x,z)))<1.4){const h=Q.hit(e.dmg*.85,e.pos,{big:1,kb:11});if(h==='parry'){e.parried();return{q:{}}}}}
  return{q:{sweep:g*lerp(-1.25,1.35,1-Math.pow(1-s,2))*(1-b),wind:.3*(1-b)},tf:e.yaw,done:t>W+F+.5,cd:[.9,1.8]}};
export const tlTusk=(G,e,h)=>{if(e.t<.95)h.line(14,e.r+.9,e.t/.95,{c:RED,w:1})};
export const tlSlam=(G,e,h)=>{if(!e.did)h.T.put(h.id,{x:h.x+Math.sin(h.y)*1.5,z:h.z+Math.cos(h.y)*1.5,R:4.5,k:e.t/1.18,c:RED})};
export const tlSweep=(G,e,h)=>{if(!e.did)h.sec(e.a.rg,1.4,e.t/.7,{c:HOT})};
/* ---------- łup z morza, który leży na lodzie ---------- */
RMK.seal=b=>{for(let i=0;i<4;i++)blob(b,[0x5a6470,0x707c88,0x4c5662,0x66727e][i],[.17-.012*i,.030,.12-.008*i],[.006*i,-.075+i*.042,0],{d:4,amp:.10,sd:i,m:[.38,0,0,7],col:p=>.8+.5*Math.sin(p[0]*60+p[2]*40+i)*.4});for(const x of[-.07,.07])ltor(b,0x7a4a2a,.090,.010,[x,-.012,0],[0,Math.PI/2,0],M.leather,[1.35,1,1])};
RMK.oil=b=>{b.lathe(0xe0a83a,[[.001,-.14],[.085,-.135],[.105,-.08],[.10,.0],[.062,.06],[.030,.09],[.028,.13],[.038,.14]],1,[0,0,0],[0,0,0],[.08,.1,.55,0],0,18);b.cyl(0x7a5a38,.026,.030,.05,[0,.16,0],[0,0,0],M.bark,10);for(const y of[-.09,.075])ltor(b,0xb8a070,y<0?.106:.050,.011,[0,y,0],[Math.PI/2,0,0],M.cloth)};
RMK.feather=b=>{for(let i=0;i<3;i++){const a=(i-1)*.42,S=Math.sin(a),C=Math.cos(a);fin(b,[0xd8e4ec,0x8a7a68,0xb8c8d4][i],(u,v)=>{const w=.045*Math.pow(Math.sin(Math.PI*(.06+v*.93)),.6),x=(u-.5)*2*w,y=v*.42-.2;return[x*C-y*S,x*S+y*C,.02*i-.016*Math.abs(u-.5)*4+.02*Math.sin(v*3)]},4,9,M.hair,p=>p[1]>.1?.5:1.15);limb(b,0xf0e8d8,[.24*S,-.24*C,.02*i],[-.20*S,.20*C,.02*i+.01],.007,.002,M.bone,5)}};
RMK.fscale=b=>{for(let i=0;i<5;i++){const a=(i-2)*.38,x=Math.sin(a)*.09,y=-.02+Math.cos(a)*.05;fin(b,[0x2ac0b8,0x5a8ae8,0x40e0c0,0x8a6ae0,0x30b0d0][i],(u,v)=>{const r=v*.13,w=(u-.5)*2.1;return[x+Math.sin(w)*r,y-.09+Math.cos(w)*r+.03*v,.018*i-.035*v*v+.03]},8,4,[.16,.55,.18,0],p=>1.2)}};
RMK.iheart=b=>{blob(b,0x8ad8ff,[.12,.145,.10],[0,-.01,0],{d:3,amp:.10,m:[.08,.2,.9,0]});for(let i=0;i<9;i++){const a=i*2.4,y=(i/9-.4)*.2;b.cone(0xd0f4ff,.026,.14,[Math.cos(a)*.10,y,Math.sin(a)*.09],[Math.sin(a)*1.2,0,-Math.cos(a)*1.2],[.06,.2,.7,0],4)}};
