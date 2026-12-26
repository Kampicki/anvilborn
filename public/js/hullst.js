// Stanowiska w kadłubie: Kocioł Bursztynu, Żaglownia, Galion, kąt uczonego i krąg do sparingu. Niezbudowane czekają pod lodem i płachtą
import {THREE,B,M,rng,TAU,lerp} from './util.js';
import {ROOMS} from './data.js';
import {limb} from './world.js';
import {blk,sheet,place,skullAt} from './kit.js';
import {swp,lat} from './gkit.js';
import {tube,rope,link,lantern,keg,SNOWM} from './stepka.js';
import {AMSH,charms} from './zyla.js';
const V3=THREE.Vector3,WD=[0x6a4a30,0x5c3f29,0x785638,0x4e3524],BONE=0xcfc2a2,ROPE=0xa08a5c,CU=[.34,.9,0,6],BR=[.36,.9,0,6];
export const STP={kociol:[4.9,-10.1],zagl:[-5.3,-10.4],galion:[0,-17.4],sage:[5.0,-14.6],yard:[-4.5,-14.8]};
const USE={kociol:[4.2,-7.75,2.0],zagl:[-3.9,-9.9,2.0],galion:[0,-14.9,2.1],sage:[3.2,-13.5,2.0],yard:[-3.6,-13.9,1.8]};
export function stations(L,s,mat){
  const own={},G=k=>own[k]??=new B(),RG=rng(77),light=(x,y,z,k,c,on,f=1)=>L.lightAt(x,y,z,k,c,f,on),has=k=>()=>!!L.rooms[k],C={},cd=(k,...a)=>{(C[k]??=[]).push(...a.map(([x,z,r])=>({x,z,r})))};
  B.mute=[.74,.82];
  /* ---------- Kocioł Bursztynu ---------- */
  {const b=G('kociol'),[X,Z]=STP.kociol;
   for(let i=0;i<7;i++){const a=(i+.5)/7*TAU,x=X+Math.sin(a)*1.02,z=Z+Math.cos(a)*1.02;b.cyl(BONE,.20,.25,.30,[x,.15,z],[0,a,0],M.bone,12);for(const e of[-1,1])b.sph(BONE,[.16,.07,.09],[x+Math.cos(a)*e*.22,.17,z-Math.sin(a)*e*.22],[0,a,0],M.bone,8);b.sph(0xb8aa88,[.07,.10,.16],[x+Math.sin(a)*.18,.27,z+Math.cos(a)*.18],[.4,a,0],M.bone,7)}
   for(let i=0;i<60;i++){const a=i*2.4,r=.80*Math.sqrt(i/60);b.rock(i%3?0x1a1210:0xff4a10,[.09,.06,.08],[X+Math.cos(a)*r,.07+.03*(i%4),Z+Math.sin(a)*r],[i,i,i],i%3?[.9,0,0,2]:[.6,0,1.9,0],1)}
   b.lathe(0xa0582c,[[.10,.34],[.46,.36],[.80,.52],[1.00,.82],[1.02,1.10],[.94,1.30],[1.02,1.40],[1.12,1.43],[1.12,1.47],[.98,1.45],[.90,1.32]],1,[X,0,Z],[0,0,0],CU,0,40);
   for(const[y,r]of[[.84,1.01],[1.12,1.025]])b.tor(0xc88a48,r,.028,[X,y,Z],[Math.PI/2,0,0],CU);for(let i=0;i<20;i++){const a=i/20*TAU;b.sph(0xd8a058,.030,[X+Math.sin(a)*1.03,.97,Z+Math.cos(a)*1.03],[0,0,0],CU,6)}
   // krople bursztynu zastygłe na brzegu
   for(let i=0;i<13;i++){const a=i*1.9+.3,l=.10+.05*(i%4);b.sph(0xffa028,[.045,l,.035],[X+Math.sin(a)*1.09,1.40-l*.7,Z+Math.cos(a)*1.09],[0,a,0],[.10,.05,.75,0],9)}
   // trójnóg z żeber i chochla na łańcuchu
   for(const a of[.55,2.65,4.75]){const x=Math.sin(a),z=Math.cos(a);tube(b,BONE,[[X+x*1.55,-.1,Z+z*1.55],[X+x*1.72,.9,Z+z*1.72],[X+x*1.45,2.1,Z+z*1.45],[X+x*.70,3.05,Z+z*.70],[X-x*.12,3.42,Z-z*.12]],t=>.125*(1-.5*t)+.010*Math.sin(t*12),M.bone,9,18);cd('kociol',[X+x*1.6,Z+z*1.6,.28])}
   for(let i=0;i<7;i++)b.tor(ROPE,.20-.004*i,.024,[X,3.02+i*.042,Z],[Math.PI/2,0,0],M.cloth);for(let i=0;i<20;i++)link(b,0x3a3430,.036,.011,[X,2.92-i*.066,Z],[0,i%2*1.57,0]);b.half(0x8a4e2c,[.17,-.15,.17],[X+.02,1.72,Z],[0,0,0],CU,14);b.tor(0xc88a48,.17,.014,[X+.02,1.72,Z],[Math.PI/2,0,0],CU);limb(b,0x8a4e2c,[X-.14,1.72,Z],[X-.02,2.02,Z],.012,.012,CU,5);
   // kołyska na ostrze: dwa kręgi, dębowa ława, skórzane podparcie
   const cx=X-.75,cz=Z+1.82;for(const e of[-1,1]){b.cyl(BONE,.19,.25,.70,[cx+e*.62,.35,cz],[0,0,0],M.bone,14);for(const f of[-1,1])b.sph(BONE,[.10,.06,.20],[cx+e*.62,.30,cz+f*.24],[0,0,0],M.bone,8)}
   for(let i=0;i<3;i++)blk(b,WD[i],1.9,.09,.22,[cx,.75,cz+(i-1)*.225],[0,0,0],M.wood,.10,.015);for(const e of[-1,1])for(const f of[-1,1])limb(b,0xb8aa88,[cx+e*.34,.78,cz+f*.02],[cx+e*.38,.985,cz+f*.13],.030,.018,M.bone,8);for(const e of[-1,1])b.sph(0x6a3a22,[.05,.035,.12],[cx+e*.35,.86,cz],[0,0,0],M.leather,10);
   L.vein=new V3(cx,1.05,cz);cd('kociol',[X,Z,1.18],[cx-.55,cz,.36],[cx,cz,.36],[cx+.55,cz,.36]);
   // bryły surowego bursztynu w skrzynce
   {const q=new B();q.box(0x5c3f29,.80,.34,.56,[0,.17,0],[0,0,0],M.wood);q.box(0x4e3524,.86,.05,.62,[0,.34,0],[0,0,0],M.wood);for(let i=0;i<13;i++)q.rock([0xffa52c,0xe07a14,0xffc458][i%3],.09+.03*(i%3),[(i%5-2)*.14,.40+.06*(i%2),((i/5|0)-1)*.15],[i,i*2,i],[.12,.05,.55,0],2);place(b,q,6.75,0,-8.55,-.5);cd('kociol',[6.75,-8.55,.5])}
   light(X-.2,2.0,Z+.5,30,0xffa038,has('kociol'),1);
   const am=L.amber=new THREE.Mesh(new THREE.CircleGeometry(.97,40).rotateX(-Math.PI/2),AMSH());am.position.set(X,1.36,Z);s.add(am);own.kociolA=am;
   // cztery dary: kieł, iskra, pióro i łuska leżą na półce przed kołyską
   L.charms=charms(mat);L.chHome={};['kiel','iskra','pioro','luska'].forEach((k,i)=>{const m=L.charms[k],p=new V3(cx+(i-1.5)*.36,.82,cz+.30);m.position.copy(p);m.rotation.set(0,(i-1.5)*.25,0);m.scale.setScalar(.8);L.chHome[k]=p;s.add(m)})}
  /* ---------- Żaglownia ---------- */
  {const b=G('zagl'),[X,Z]=STP.zagl;
   // reja z żaglem podwieszona pod wręgami: wydęte płótno w szerokie pasy
   limb(b,WD[1],[X-1.95,4.10,Z+2.6],[X-1.55,4.35,Z-2.6],.11,.09,M.wood,10);for(let k=0;k<5;k++)sheet(b,k%2?0xc85a3a:0xd8ccb0,(u,v)=>{const w=(k+u)/5,z=Z+2.35-w*4.7,y=lerp(4.12,.75+.18*Math.sin(w*Math.PI),v),bl=.55*Math.sin(v*2.7)*Math.sin(w*Math.PI)+.03*Math.sin(w*38)*v;return[X-1.88+.2*w+bl,y,z]},5,14,M.cloth);
   for(let i=0;i<11;i++)b.tor(ROPE,.125,.018,[X-1.93+.04*i,4.12+.025*i,Z+2.4-i*.48],[0,.0,0],M.cloth);for(const e of[-1,1]){rope(b,[X-1.8,1.0,Z+e*2.3],[X-1.2,.05,Z+e*2.75],.05,.018);b.tor(0x55504a,.07,.02,[X-1.2,.06,Z+e*2.75],[0,0,0],M.rust)}
   // stół krojczy z klapy ładowni
   for(let i=0;i<5;i++)blk(b,[0x8a6642,0x7a5838,0x946e48][i%3],.27,.08,2.5,[X+(i-2)*.275,.86,Z],[0,0,0],M.wood,.08,.012);for(const e of[-1,1]){keg(b,X,0,Z+e*.85,.33,.80,{ry:e,c:0x6a4a30})}sheet(b,0xe0d4b8,(u,v)=>{const z=Z-1.0+u*1.7,x=X+.80-v*1.25,d=v<.18?(.18-v)*4.0:0;return[x-(v<.18?0:0),.915+.018*Math.sin(u*11)*Math.sin(v*7)-d,z+.06*Math.sin(v*5)]},14,14,M.cloth);
   for(const[z,c,r]of[[1.02,0xc85a3a,.10],[.86,0x2f7a86,.085],[1.12,0xe0a040,.07]])b.cyl(c,r,r,.95,[X-.05,.90+r,Z+z],[0,0,Math.PI/2],M.cloth,16);
   for(let i=0;i<4;i++){const c=[0xc85a3a,0xe0a040,0x2f7a86,0xe8e0cc][i];b.cyl(c,.045,.045,.11,[X-.45+i*.13,.965,Z-1.08],[0,0,0],M.cloth,12);for(const e of[-1,1])b.cyl(0x8a6642,.058,.058,.015,[X-.45+i*.13,.965+e*.06,Z-1.08],[0,0,0],M.wood,12)}
   for(const e of[-1,1]){limb(b,0xa8b0b8,[X+.35,.945,Z+.45],[X+.12+e*.05,.945,Z+.20],.012,.004,M.metal,5);b.tor(0xa8854a,.036,.009,[X+.40+e*.03,.945,Z+.50],[Math.PI/2,0,0],BR)}
   // manekin w żaglowej pelerynie
   {const q=new B();q.cyl(BONE,.04,.05,.95,[0,.5,0],[0,0,0],M.bone,10);for(let i=0;i<3;i++){const a=i*TAU/3;limb(q,BONE,[0,.10,0],[Math.cos(a)*.32,.02,Math.sin(a)*.32],.035,.025,M.bone,7)}lat(q,0xb8a888,[[.88,.05],[.95,.15],[1.12,.165],[1.32,.19],[1.44,.16],[1.52,.06],[1.60,.05],[1.66,.03]],M.cloth,{dir:[0,1,0],at:[0,0,0],seg:18,ell:[1,.75]});sheet(q,0xd8ccb0,(u,v)=>{const a=(u-.5)*TAU*.86+Math.PI,r=lerp(.19,.44,Math.pow(v,1.2))+.026*Math.sin(a*8)*v;return[Math.sin(a)*r*1.08,1.50-1.16*v,Math.cos(a)*r*.84]},34,12,M.cloth);for(const y of[.40,.52])q.tor(0xc85a3a,.40-.05*(y>.5),.012,[0,y,0],[Math.PI/2,0,0],M.cloth,TAU,[1.05,.86,1]);q.tor(ROPE,.17,.022,[0,1.47,0],[Math.PI/2+.1,0,0],M.cloth,TAU,[1,.8,1]);q.sph(0xffa52c,.032,[0,1.45,.155],[0,0,0],[.1,.05,.7,0],10);place(b,q,X+.35,0,Z-2.35,.7);cd('zagl',[X+.35,Z-2.35,.42])}
   // bele płótna oparte o burtę
   for(let i=0;i<6;i++){const c=[0xd8ccb0,0xc85a3a,0x2f7a86,0xe0a040][i%4],x=X-.9+(i%3)*.30,z=Z+2.35+(i/3|0)*.30;tube(b,c,[[x,.0,z],[x-.06,.8,z+.02],[x-.16,1.55+.12*(i%2),z+.05]],t=>.13+.006*Math.sin(t*30),M.cloth,12,10);b.tor(ROPE,.138,.012,[x-.05,.7,z+.02],[Math.PI/2,.08,0],M.cloth)}cd('zagl',[X-.6,Z+2.4,.55],[X,Z,.72],[X,Z-.9,.68],[X,Z+.9,.68],[X-1.5,Z-1.6,.6],[X-1.5,Z+1.4,.6]);
   lantern(b,X+.35,2.65,Z+.2,1.1,0xffb050,1.9);light(X+.3,2.5,Z+.2,17,0xffb878,has('zagl'))}
  /* ---------- Galion: syrena z dziobu ---------- */
  {const b=G('galion'),[X,Z]=STP.galion,SK=[.50,0,.16,1],sk=0xe8c4a0,tl=0x36a8a0,tl2=0x2a7488,go=0xd8a24a,hr=0xb0522a,gl=[.4,0,2.2,0],GN=0x5cf2b0;
   // cokół z dziobnicy i fala
   tube(b,WD[1],[[X,.0,Z-1.6],[X,.55,Z-.9],[X,1.15,Z-.45],[X,1.9,Z-.35],[X,2.7,Z-.5]],t=>.30*(1-.45*t),M.wood,10,16);for(let i=0;i<9;i++){const a=(i-4)*.33,x=X+Math.sin(a)*1.25,z=Z+Math.cos(a)*.75-.3;tube(b,[0x3a8a94,0x2f7888,0x55a8a8][i%3],[[x*.9+X*.1,-.05,z-.2],[x,.36,z],[x*1.06-X*.06,.52+.10*(i%2),z+.14],[x*1.10-X*.10,.40,z+.30],[x*1.04-X*.04,.30,z+.24]],t=>.115*(1-.62*t),SK,8,14)}
   // ogon: dwa zwoje, łuski rzędami
   const T=[[X,1.95,Z-.02],[X+.05,1.60,Z+.08],[X+.24,1.18,Z+.20],[X+.42,.78,Z+.34],[X+.20,.46,Z+.62],[X-.30,.44,Z+.70],[X-.70,.64,Z+.46],[X-.92,1.02,Z+.30]],TR=t=>.285*(1-.80*t)+.03*Math.sin(Math.min(1,t*3)*Math.PI);tube(b,tl,T,TR,SK,16,40);
   {const cv=new THREE.CatmullRomCurve3(T.map(p=>new V3(...p))),fr=cv.computeFrenetFrames(26,false);for(let i=0;i<25;i++){const p=cv.getPoint(i/26),r=TR(i/26),n=Math.max(5,Math.round(r*36));for(let k=0;k<n;k++){const a=(k+(i%2)*.5)/n*TAU,d=fr.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i],Math.sin(a)),q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3().crossVectors(d,fr.tangents[i]).normalize(),fr.tangents[i].clone().negate(),d.clone().negate())),e=new THREE.Euler().setFromQuaternion(q),c=p.clone().addScaledVector(d,r*.985);b.sph([tl,0x3aa89a,tl2,0x4cc0a4][(i+k)%4],[r*.24+.012,r*.20+.03,.016],c.toArray(),[e.x,e.y,e.z],(i*7+k*3)%31===0?[.3,.2,1.1,0]:[.38,.25,.06,0],6)}}
    // płetwa
    for(const e of[-1,1])for(let k=0;k<5;k++)tube(b,k%2?go:tl2,[[X-.92,1.02,Z+.30],[X-1.02-.10*k*.6,1.26+.05*k,Z+.30+e*(.10+.05*k)],[X-1.02-.13*k,1.62-.06*k,Z+.28+e*(.16+.12*k)]],t=>.050*Math.sin(Math.PI*(.15+.80*t))+.006,SK,6,9)}
   // tułów wychylony do przodu
   const TS=[[X,1.86,Z-.02],[X,2.10,Z+.04],[X,2.38,Z+.16],[X,2.60,Z+.30],[X,2.74,Z+.40]];swp(b,sk,TS,t=>{const w=t<.35?lerp(.255,.185,t/.35):t<.78?lerp(.185,.265,(t-.35)/.43):lerp(.265,.085,(t-.78)/.22);return[w*.74,w]},SK,{k:18,n:22,cr:-1,up:[1,0,0]});for(const e of[-1,1])b.sph(sk,[.105,.105,.10],[X+e*.105,2.46,Z+.36],[.3,e*.2,0],SK,14);
   // muszle i naszyjnik
   for(const e of[-1,1])for(let k=0;k<5;k++)b.sph(go,[.026,.075,.022],[X+e*.105+(k-2)*.034,2.45+.012*(2-Math.abs(k-2)),Z+.452-.012*Math.abs(k-2)],[-.2,0,(k-2)*-.22],BR,8);for(let i=0;i<9;i++){const a=(i-4)*.26;b.sph(i===4?0xffa52c:go,i===4?.040:.022,[X+Math.sin(a)*.15,2.64-.05*Math.cos(a*1.3),Z+.36+Math.cos(a)*.10],[0,0,0],i===4?[.1,.05,1.0,0]:BR,9)}
   swp(b,sk,[[X,2.68,Z+.37],[X,2.80,Z+.45],[X,2.92,Z+.51]],t=>.078,SK,{k:12,n:6,cr:-1});
   // głowa z twarzą
   {const h=[X,3.04,Z+.56];b.sph(sk,[.135,.175,.150],h,[.12,0,0],SK,22);b.sph(sk,[.085,.075,.075],[X,2.93,Z+.62],[0,0,0],SK,14);b.sph(sk,[.020,.050,.026],[X,3.03,Z+.705],[.25,0,0],SK,8);b.sph(sk,[.026,.018,.020],[X,2.995,Z+.720],[0,0,0],SK,8);b.sph(0xa84a38,[.036,.012,.014],[X,2.950,Z+.695],[0,0,0],SK,8);b.sph(0xa84a38,[.030,.011,.013],[X,2.932,Z+.690],[0,0,0],SK,8);for(const e of[-1,1]){b.sph(GN,[.026,.014,.012],[X+e*.052,3.062,Z+.690],[0,e*.3,e*.12],[.2,0,1.8,0],9);b.sph(sk,[.036,.012,.020],[X+e*.054,3.090,Z+.688],[0,e*.3,e*-.14],SK,8);b.sph(sk,[.040,.030,.030],[X+e*.075,3.005,Z+.655],[0,0,0],SK,8)}
    b.sph(hr,[.150,.150,.150],[X,3.10,Z+.515],[0,0,0],SK,16);for(let k=0;k<15;k++){const e=k%2?-1:1,u=k/14,a=lerp(.35,2.6,u);tube(b,[hr,0xc8662e,0x8a3c20][k%3],[[X+e*Math.sin(a)*.09,3.17-.02*u,Z+.53+Math.cos(a)*.10],[X+e*(.17+.03*u),3.00,Z+.50+Math.cos(a)*.12],[X+e*(.20+.06*(k%3)),2.70,Z+.30+Math.cos(a)*.10],[X+e*(.30+.09*(k%4)),2.36-.10*(k%3),Z+.02-.06*(k%3)],[X+e*(.42+.08*(k%3)),2.05-.12*(k%4),Z-.10-.10*(k%2)],[X+e*(.34+.08*(k%3)),1.86-.10*(k%4),Z-.02]],t=>.052*(1-.72*t)+.006*Math.sin(t*20),SK,7,20)}
    // korona z koralowca
    for(let i=0;i<7;i++){const a=(i-3)*.42,x=X+Math.sin(a)*.13,z=Z+.50+Math.cos(a)*.13;tube(b,go,[[x,3.17,z],[x+Math.sin(a)*.03,3.27+.05*(i%2),z+.01],[x+Math.sin(a)*.08,3.33+.09*(i%2===1)+(i===3?.08:0),z+.02]],t=>.016*(1-.7*t),BR,6,6)}b.tor(go,.135,.016,[X,3.175,Z+.515],[Math.PI/2+.2,0,0],BR)}
   // ręce: jedna wskazuje drogę, druga niesie muszlę ze światłem
   swp(b,sk,[[X-.22,2.62,Z+.30],[X-.40,2.46,Z+.40],[X-.50,2.36,Z+.62],[X-.42,2.48,Z+.86],[X-.36,2.56,Z+1.00]],t=>.068*(1-.42*t),SK,{k:10,n:18,cr:-1});for(let k=0;k<4;k++)limb(b,sk,[X-.36+(k-1.5)*.018,2.56,Z+.98],[X-.32+(k-1.5)*.026,2.60-.012*k,Z+1.13-.02*Math.abs(k-1)],.013,.008,SK,6);
   swp(b,sk,[[X+.22,2.62,Z+.30],[X+.42,2.42,Z+.30],[X+.46,2.18,Z+.50],[X+.28,2.16,Z+.74]],t=>.068*(1-.40*t),SK,{k:10,n:16,cr:-1});for(let k=0;k<7;k++){const a=(k-3)*.36;tube(b,k%2?0xe8dcc4:go,[[X+.20,2.12,Z+.74],[X+.20+Math.sin(a)*.12,2.16+Math.cos(a)*.03,Z+.88],[X+.20+Math.sin(a)*.20,2.27+Math.cos(a)*.05,Z+.93]],t=>.012+.030*t,SK,6,7)}b.sph(GN,.062,[X+.20,2.27,Z+.86],[0,0,0],gl,14);
   // runy na opasce i na dziobnicy
   for(let i=0;i<6;i++){const y=.62+i*.30,z=Z-.80+.30*Math.min(1,i/2)+.05;const q=new B();q.box(GN,.022,.17,.012,[0,0,0],[0,0,0],gl);q.box(GN,.022,.10,.012,[.030,.04,0],[0,0,i%2?.8:-.8],gl);if(i%3)q.box(GN,.022,.09,.012,[-.028,-.03,0],[0,0,i%2?-.7:.7],gl);for(const e of[-1,1])place(b,q0(q),X+e*(.62+.06*i),y+.1,Z-.15,e*.5)}
   for(const e of[-1,1]){tube(b,WD[0],[[X+e*.55,-.05,Z-.3],[X+e*.72,1.0,Z-.22],[X+e*.98,2.1,Z-.3],[X+e*1.32,2.75,Z-.55]],t=>.13*(1-.35*t),M.wood,9,16);tube(b,go,[[X+e*1.32,2.75,Z-.55],[X+e*1.52,3.0,Z-.55],[X+e*1.44,3.22,Z-.5],[X+e*1.26,3.12,Z-.45],[X+e*1.32,2.98,Z-.45]],t=>.075*(1-.6*t),SK,8,16)}
   cd('galion',[X,Z-.2,1.15],[X-.7,Z+.3,.6],[X+.5,Z+.4,.6]);light(X,2.5,Z+1.3,20,0x62f0c0,has('galion'),0)}
  /* ---------- kąt uczonego ---------- */
  {const b=G('sage'),[X,Z]=STP.sage;for(let r=0;r<4;r++)blk(b,WD[r],2.3,.06,.36,[X+.65,.55+r*.52,Z-.95],[0,-.25,0],M.wood,.08,.01);for(const e of[-1,1])limb(b,WD[1],[X+.65+e*1.12,0,Z-.95+e*.28],[X+.65+e*1.12,2.5,Z-.95+e*.28],.06,.05,M.wood,8);const CB=[0x8a2f26,0x2f5a7a,0x4a6a3a,0xb07a30,0x5a3a6a,0xc8b890];for(let r=0;r<4;r++)for(let x=-1.0;x<.95;){const t=.045+RG()*.05,h=.26+RG()*.15;if(RG()<.12){x+=.14;continue}const c=Math.cos(-.25),sn=Math.sin(-.25);blk(b,CB[RG()*6|0],t,h,.24,[X+.65+x*c,.585+r*.52+h/2,Z-.95-x*sn],[0,-.25,RG()<.12?.14:0],M.leather,.10,0);x+=t+.008}
   {const q=new B();for(let i=0;i<4;i++)blk(q,WD[i%4],1.7,.07,.24,[0,.82,(i-1.5)*.245],[0,0,0],M.wood,.08,.01);for(const e of[-1,1])keg(q,e*.55,0,0,.27,.78,{ry:e});sheet(q,0xd8c8a0,(u,v)=>[-.55+u*.95,.865+.02*Math.sin(u*9)*v+(u<.06||u>.94?.03:0),-.32+v*.62],14,6,M.cloth);for(let i=0;i<5;i++)limb(q,0x7a3a2a,[-.4+i*.15,.888,-.2+.05*i],[-.28+i*.15,.888,-.12+.07*(i%3)],.006,.006,M.cloth,3);q.sph(0x3a7a8a,.12,[.62,1.06,-.12],[0,0,0],[.25,.1,.05,0],18);for(const[r,rx]of[[.155,0],[.165,1.2]])q.tor(0xc09048,r,.009,[.62,1.06,-.12],[rx,.4,0],BR);q.cyl(0xc09048,.03,.07,.08,[.62,.89,-.12],[0,0,0],BR,12);q.cyl(0xe8dcc0,.030,.034,.16,[-.70,.93,-.25],[0,0,0],[.5,0,.08,0],9);q.sph(0xffa640,[.014,.036,.014],[-.70,1.05,-.25],[0,0,0],[.5,0,7,0],6);skullAt(q,[.30,.97,-.28],.9,.3);place(b,q,X+.55,0,Z+.45,-Math.PI/2-.2)}
   sheet(b,0x8a2f26,(u,v)=>{const a=u*TAU,r=Math.pow(v,.9);return[X-.85+Math.cos(a)*r*1.35,.014+.008*Math.sin(a*6)*v,Z+.75+Math.sin(a)*r*1.0]},30,4,M.cloth);b.tor(0xd8a24a,1,.020,[X-.85,.028,Z+.75],[Math.PI/2,0,0],M.cloth,TAU,[1.22,.88,1]);
   lantern(b,X+.2,2.55,Z+.6,1.1,0xffb050,1.6);light(X-.2,2.3,Z+.7,16,0xffb878,has('sage'));L.sage=new V3(X-.65,0,Z+.75);cd('sage',[X+.65,Z-.95,.8],[X-.2,Z-1.2,.5],[X+.55,Z+.45,.62],[X+.5,Z+1.1,.45],[L.sage.x,L.sage.z,.45])}
  /* ---------- krąg do sparingu ---------- */
  {const b=G('yard'),[X,Z]=STP.yard;for(let i=0;i<9;i++){const a=i/9*TAU+.2,x=Math.sin(a)*3.0,z=-11.6+Math.cos(a)*2.9;if(Math.abs(x)<1.2&&z>-10)continue;tube(b,BONE,[[x,-.1,z],[x*1.03,.38,z],[x*.99,.70,z]],t=>.07*(1-.7*t),M.bone,7,6);b.tor(0xc85a3a,.062,.018,[x*1.02,.34,z],[Math.PI/2,0,0],M.cloth)}
   // dzwon na żebrach i stojak z bronią
   for(const e of[-1,1])tube(b,BONE,[[X+e*.62,-.1,Z],[X+e*.70,.9,Z],[X+e*.50,1.8,Z],[X,2.25,Z]],t=>.085*(1-.4*t),M.bone,8,14);for(let i=0;i<5;i++)b.tor(ROPE,.09,.018,[X,2.08-i*.034,Z],[Math.PI/2,0,0],M.cloth);b.lathe(0xc89a50,[[.03,.44],[.14,.41],[.20,.27],[.24,.08],[.34,0]],1,[X,1.42,Z],[0,0,0],BR,0,28);b.sph(0x55504a,.065,[X,1.42,Z],[0,0,0],M.rust,9);rope(b,[X,1.40,Z],[X+.05,.95,Z+.03],.0,.014);
   for(const[dx,l,c]of[[-.95,1.9,0x9aa0a8],[-1.15,2.1,0xc09048],[-1.35,1.75,0x9aa0a8]]){limb(b,0x7a5636,[X+dx,.02,Z+.3],[X+dx-.35,l,Z-.35],.026,.022,M.wood,7);b.cone(c,.05,.34,[X+dx-.39,l+.15,Z-.42],[-.3,0,.18],M.metal,6)}
   for(const e of[-1,1]){b.cyl([0x9a3a2c,0x2f6a86][(e+1)/2],.40,.40,.05,[X-1.0+e*.32,.44,Z+.85],[1.25,0,0],M.wood,24);b.tor(0xa8854a,.40,.026,[X-1.0+e*.32,.44,Z+.85],[1.25+Math.PI/2,0,0],BR);b.half(0xa8854a,[.09,.07,.09],[X-1.0+e*.32,.45,Z+.89],[1.25,0,0],BR,12)}
   cd('yard',[X,Z,.7],[X-1.15,Z+.2,.6],[X-1.0,Z+.9,.6]);light(X+.4,2.4,Z+.8,12,0xffb070,has('yard'));lantern(b,X-1.0,2.9,Z+.7,1.0,0xffb050,1.4)}
  /* ---------- pod lodem ---------- */
  for(const k in STP){const b=G('no_'+k),[X,Z]=STP[k],R=rng(k.length*9+k.charCodeAt(0)),big=k==='galion'?1.35:k==='kociol'?1.1:.92;
    sheet(b,{kociol:0x7a6a4e,zagl:0xb8ac90,galion:0x5a6a6c,sage:0x7a5a44,yard:0x6a5a48}[k],(u,v)=>{const a=u*TAU,r=Math.pow(v,.8),h=(1-Math.pow(r,2.6))*(1.35+.28*Math.sin(a*2+k.length)+.12*Math.sin(a*5))*(1-.10*Math.abs(Math.sin(a*6)));return[X+Math.cos(a)*r*1.35*big*(1+.10*Math.sin(a*3)+.04*Math.sin(a*11)*r),Math.max(.02,h*big),Z+Math.sin(a)*r*1.15*big*(1+.08*Math.cos(a*4))]},40,14,M.cloth);
    for(let i=0;i<3;i++){const a=i*1.05+.4,q=[];for(let j=0;j<=8;j++){const t=j/8*2-1,r=Math.abs(t),h=(1-Math.pow(r,2.6))*1.5*big;q.push([X+Math.cos(a)*t*1.42*big,Math.max(.03,h+.02),Z+Math.sin(a)*t*1.2*big])}tube(b,ROPE,q,.022,M.cloth,6,18)}
    for(let i=0;i<14;i++){const a=i/14*TAU+R()*.3,d=1.35*big+R()*.35;b.put(new THREE.OctahedronGeometry(1,1),[0x9fdce8,0x7cc4d6,0xc8eef4][i%3],[X+Math.cos(a)*d,.05,Z+Math.sin(a)*d*.86],[R()*.8,R()*6,R()*.8],[.16+R()*.22,.18+R()*.42,.16+R()*.2],[.10,.05,.16,0])}
    for(let i=0;i<9;i++){const a=i*.7+R();b.half(0xdfeaf2,[.40+R()*.4,.12+R()*.14,.38+R()*.3],[X+Math.cos(a)*1.25*big,-.03,Z+Math.sin(a)*1.05*big],[0,R()*6,0],SNOWM,12)}b.half(0xdfeaf2,[.55*big,.14,.42*big],[X+.1,1.30*big,Z-.05],[0,0,.08],SNOWM,14);
    if(k==='kociol')tube(b,0xa0582c,[[X+.9,.55,Z+.95],[X+1.15,.85,Z+1.05],[X+1.3,.55,Z+1.1]],.05,CU,8,10);if(k==='galion')for(let i=0;i<4;i++)tube(b,[0xb0522a,0xc8662e][i%2],[[X-.2+i*.12,1.55,Z+.9],[X-.3+i*.16,1.25,Z+1.25],[X-.42+i*.2,.8,Z+1.5]],.045,[.5,0,0,1],6,8);if(k==='zagl')limb(b,WD[1],[X-.9,.6,Z+1.5],[X+.7,1.75,Z-1.2],.08,.06,M.wood,8);if(k==='sage')for(let i=0;i<4;i++)b.box([0x8a2f26,0x2f5a7a,0xb07a30,0x4a6a3a][i],.34,.07,.25,[X-1.05,.10+i*.07,Z+1.0],[0,i*.4,0],M.leather,.2);if(k==='yard')for(const e of[-1,1])limb(b,0x7a5636,[X+.8,.0,Z+.8*e],[X+.2,1.9,Z+.2*e],.026,.022,M.wood,7);
    cd('no_'+k,[X,Z,1.25*big])}
  B.mute=null;const M0={};for(const k in own){let m=own[k];if(m instanceof B){m=m.mesh(mat);m.matrixAutoUpdate=false;s.add(m)}M0[k]=m;L.own['st_'+k]=m}
  L.sparP=[0,-10.4,Math.PI,0,-14.0,0];
  const U=ROOMS;
  L.stn={
    refresh(r,cur){for(const k in STP){const on=!!r[k];M0[k].visible=on;M0['no_'+k].visible=!on;cur.push(...(C[on?k:'no_'+k]||[]))}M0.kociolA.visible=!!r.kociol;for(const k in L.charms)L.charms[k].visible=!!r.kociol},
    use(G,u,r){for(const k in STP){const[x,z,rr]=USE[k];if(!r[k]){u(x,z,rr,`Pod lodem: ${U[k].n}`,()=>G.ui.build(k),1.5);continue}
      if(k==='zagl')u(x,z,rr,'Żaglownia: szycie',()=>{G.ui.btab='szycie';G.ui.open('bench')},1.4);
      else if(k==='galion')u(x,z,rr,'Galion: nadaj właściwość',()=>{G.ui.open('rune');G.setCam([1.3,2.05,-13.9],[-.1,2.05,-17.2],46)},2.2);
      else if(k==='sage')u(L.sage.x-.9,L.sage.z,2.2,'Alaryk: nauka',()=>G.ui.open('sage'),1.95);
      else if(k==='yard')u(x,z,rr,'Sparing: wybierz przeciwnika',()=>G.ui.open('spar'),1.6);
      else if(L.amberUse)L.amberUse(G,u,x,z,rr)}},
    up(t){if(M0.kociolA.visible)for(const k in L.charms){const m=L.charms[k];if(m.userData.busy)continue;m.position.y=L.chHome[k].y+.012*Math.sin(t*1.4+m.position.x*9)}}}}
// kopia brył, żeby ten sam znak postawić dwa razy
const q0=q=>{const n=new B();n.g=q.g.map(g=>g.clone());return n};
