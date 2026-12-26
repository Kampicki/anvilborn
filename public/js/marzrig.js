// Marzanna: pięciometrowa kukła ze słomy, brzozy i wstęg. Szkielet, bryły i pozy na sprężynach
import {THREE,B,M,rng,TAU,clamp,lerp,smooth,noise} from './util.js';
import {SB,rig,weave,chain,tube,paint,poser,links,ltor} from './morze0.js';
import {limb} from './world.js';
import {sheet} from './kit.js';
import {shard} from './gkit.js';
import {iceMat,sheaf,burnU,burnInj,Ribbons,RIB} from './marzkit.js';
const V=THREE.Vector3,WD=[.78,0,0,1],LIN=[.86,0,0,3],ICE=[.08,.08,.10,0];
export const J={h:[0,2.05,0],s:[0,1.55,0],s2:[0,.80,0],t:[0,2.50,0],n:[0,3.58,.02],hd:[0,3.92,.04],
  aL:[.40,3.40,0],fL:[1.22,3.40,0],hL:[1.98,3.40,0],gL:[2.16,3.40,0],aR:[-.40,3.40,0],fR:[-1.22,3.40,0],hR:[-1.98,3.40,0],gR:[-2.16,3.40,0],
  wL:[.24,3.98,-.12],xL:[.30,3.35,-.10],yL:[.33,2.80,-.02],wR:[-.24,3.98,-.12],xR:[-.30,3.35,-.10],yR:[-.33,2.80,-.02]};
const PA={s:'h',s2:'s',t:'h',n:'t',hd:'n',aL:'t',fL:'aL',hL:'fL',gL:'hL',aR:'t',fR:'aR',hR:'fR',gR:'hR',wL:'hd',xL:'wL',yL:'xL',wR:'hd',xR:'wR',yR:'xR'};
/* twarz: maska z lipowego drewna, wygładzona, z malunkiem */
const faceF=(x,y,z)=>{// punkt na kuli -> [promień, barwa]
  const f=smooth(.15,.75,z);let r=1+.06*f;const ex=Math.abs(x)-.36,ey=y-.10,so=Math.exp(-(ex*ex*18+ey*ey*44));r-=.27*so*f;r+=.10*Math.exp(-(ex*ex*7+(y-.30)*(y-.30)*80))*f;
  const nz=Math.exp(-(x*x*85))*smooth(.34,.10,y)*smooth(-.30,-.20,y);r+=(.10+.24*smooth(.30,-.16,y))*nz*f;const li=Math.exp(-(x*x*22+(y+.46)*(y+.46)*260)),l2=Math.exp(-(x*x*30+(y+.55)*(y+.55)*260));r+=.085*(li+l2)*f-.075*Math.exp(-(x*x*16+(y+.505)*(y+.505)*1500))*f;
  r+=.095*Math.exp(-((Math.abs(x)-.50)**2*16+(y+.18)**2*18))*f;r-=.10*smooth(-.55,-1,y);
  let c=[.56,.43,.29];const mx=(q,k)=>{c=c.map((v,i)=>lerp(v,q[i],clamp(k)))};mx([.62,.10,.09],Math.exp(-((Math.abs(x)-.54)**2*30+(y+.20)**2*34))*.95*f);mx([.50,.03,.04],(li+l2)*1.4*f);mx([.015,.010,.012],so*2.1*f);
  const br=Math.exp(-((y-.345-.10*Math.sin(clamp(Math.abs(x)/.62)*3.0))**2*1400))*smooth(.12,.16,Math.abs(x))*smooth(.66,.60,Math.abs(x));mx([.09,.05,.04],br*f);
  // trzy kropki i romb na czole
  for(const[a,b,s]of[[0,.60,.0022],[.10,.55,.0011],[-.10,.55,.0011],[0,.70,.0011]])mx([.52,.05,.06],smooth(s*1.5,s*.7,(x-a)**2+(y-b)**2)*f);const g=noise(x*3+4,y*22+z*2);c=c.map(v=>v*(.80+.30*g));// szew ust i pęknięcie przez policzek
  if(Math.abs(y+.505)<.012&&Math.abs(x)<.30)mx([.03,.01,.01],f);const sw=Math.abs(((x*13+40)%1)-.5);if(sw<.10&&Math.abs(y+.505)<.075&&Math.abs(x)<.30)mx([.06,.03,.02],f*.9);const ck=Math.abs(x-.20-.30*(y+.2)-.05*Math.sin(y*15));if(ck<.014&&y>-.62&&y<.86){mx([.03,.015,.01],f);r-=.02*f}return[r,c]};
const HC=[0,.27,.03],HS=[.262,.335,.262];
function body(){const b=new SB('h'),R=rng(19),sk=chain(J,['h','s','s2'],.45),tr=chain(J,['h','t','n'],.40);
  // spódnica ze słomy: trzy piętra, każde rozchylone na końcu
  b.on(sk);b.lathe?.(0x3a2814,[[.86,.36],[.78,.7],[.58,1.2],[.34,1.75],[.26,2.15]],1,[0,0,0],[0,0,0],[.95,0,0,7],0,26);
  sheaf(b,430,1.98,u=>.29+.80*Math.pow(u,.82),{R,y:2.14,spl:.24,w:.0165,rag:.07,top:.12});sheaf(b,230,1.12,u=>.31+.50*Math.pow(u,.8),{R,y:2.18,spl:.34,w:.0155,rag:.20});sheaf(b,130,.52,u=>.32+.26*u,{R,y:2.20,spl:.45,w:.0145,rag:.25});
  // tułów
  b.on(tr);sheaf(b,190,1.62,u=>.33-.16*Math.sin(clamp(u*1.12)*Math.PI*.82)+.04*u,{R,y:3.62,w:.0150,rag:.03,fz:.74});for(const[y,r]of[[2.22,.300],[2.27,.300],[2.17,.305]])ltor(b,0x6a4a28,r,.026,[0,y,0],[Math.PI/2,0,0],M.cloth,[1,.80,1]);
  // gorset z sukna, sznurowany, z haftowanym brzegiem
  const bod=(u,v)=>{const a=(u-.5)*TAU*.94,y=lerp(2.30,3.34,v),w=lerp(.275,.395,smooth(0,.8,v))+.012*Math.sin(u*60)*(1-v);return[Math.sin(a)*w,y+.10*Math.cos(a*2)*smooth(.7,1,v),Math.cos(a)*w*.80]};sheet(b,0x8c1822,bod,38,12,LIN);paint(b,(p,n)=>{const v=(p[1]-2.30)/1.04,a=Math.atan2(p[0],p[2]),st=Math.abs(((a*7+40)%1)-.5)*2;if(v>.90||v<.07)return[.72,.50,.16];if(Math.abs(v-.80)<.045||Math.abs(v-.15)<.035)return st>.5?[.78,.70,.56]:[.10,.16,.30];return .75+.5*noise(p[0]*9,p[1]*9)});
  for(let i=0;i<6;i++){const y=2.42+i*.135,z=(lerp(.275,.395,smooth(0,.8,(y-2.30)/1.04)))*.80+.012;for(const e of[-1,1])limb(b,0xe4d8b8,[-e*.075,y,z],[e*.075,y+.11,z+.006],.0105,.0105,M.cloth,5);for(const e of[-1,1])b.sph(0xd8a038,.017,[e*.082,y,z],[0,0,0],M.metal,7)}
  // korale w trzech rzędach i talar
  for(const[k,n,r,y0,dy]of[[0,26,.026,3.50,.16],[1,30,.030,3.46,.30],[2,34,.034,3.42,.46]])for(let i=0;i<n;i++){const a=i/n*TAU,f=Math.cos(a),q=.20+.060*k+(f>0?.06*k*f:0);b.on('t').near(()=>b.sph([0xb01820,0xd02a2a,0x941018][(i+k)%3],r,[Math.sin(a)*q,y0+.10-.03*k-dy*Math.pow(Math.max(0,f),1.6)*.72,f*q*.95+.05+.055*k*Math.max(0,f)],[0,0,0],[.16,.1,0,0],8))}b.cyl(0xd8a038,.075,.075,.016,[0,2.985,.415],[Math.PI/2-.1,0,0],M.metal,16);
  // koronkowy kołnierz na barkach
  b.on(chain(J,['t','n'],.4));sheet(b,0xf0e8d6,(u,v)=>{const a=u*TAU,q=lerp(.13,.47,v)+.022*Math.abs(Math.sin(u*TAU*9))*v;return[Math.sin(a)*q*1.06,3.60-.20*Math.pow(v,1.7)+.022*Math.sin(u*TAU*18)*v,Math.cos(a)*q*.84+.01]},90,7,LIN);paint(b,p=>{const q=Math.hypot(p[0]/1.06,p[2]/.84),a=Math.atan2(p[0],p[2]);if(q>.40)return Math.abs(((a*9/TAU*2+40)%1)-.5)>.26?[.50,.05,.07]:[.80,.74,.62];return q>.30&&q<.33?[.10,.16,.32]:1});
  // ramiona: snopki słomy na brzozowych drągach
  for(const e of[1,-1]){const s=e>0?'L':'R',w=chain(J,['a'+s,'f'+s,'h'+s],.40);b.on(w);limb(b,0xd8d0c0,[e*.18,3.40,0],[e*1.98,3.40,0],.060,.045,[.8,0,0,10],9);paint(b,p=>noise(p[0]*19,p[1]*4+p[2]*4)>.66?.16:1);
    sheaf(b,84,.92,u=>.150-.035*u+.035*Math.sin(u*Math.PI),{R,p:[e*.34,3.40,0],r:[0,0,e*Math.PI/2],w:.0130,rag:.08,spl:.22});sheaf(b,84,.86,u=>.105+.062*u,{R,p:[e*1.16,3.40,0],r:[0,0,e*Math.PI/2],w:.0125,rag:.22,spl:.75});
    for(const x of[.52,1.20,1.24,1.80])ltor(b,x<1?0x8c1822:0x6a4a28,x<1?.150:x<1.5?.112:.130,.018,[e*x,3.40,0],[0,Math.PI/2,0],M.cloth);
    // rękaw z lnu z bufką
    b.on(w);sheet(b,0xe6dcc6,(u,v)=>{const a=u*TAU,x=lerp(.30,1.10,v),q=.13+.125*Math.pow(Math.sin(Math.PI*clamp(.10+v*.86)),.7)+.014*Math.sin(u*TAU*11)*(1-Math.abs(v-.5));return[e*x,3.40+Math.sin(a)*q-.03*Math.sin(v*3.1),Math.cos(a)*q]},34,10,LIN);paint(b,p=>{const x=Math.abs(p[0]);if(x>.98)return Math.abs(((Math.atan2(p[1]-3.4,p[2])*5+40)%1)-.5)>.25?[.52,.05,.08]:[.10,.16,.30];return .85+.25*noise(p[0]*12,p[1]*12+p[2]*7)});
    // dłoń: gałęzie jak palce
    b.on('h'+s);for(let i=0;i<5;i++){const a=(i-2)*.36,th=i===4?1:0,z=Math.sin(a)*.10,y=th?-.02:.02;const p0=[e*1.94,3.40+y,z*.6],p1=[e*(2.16+(th?0:.05)),3.40+y+.03,z*1.5+(th?.10:0)],p2=[e*(2.36+.05*(2-Math.abs(i-2))),3.38+y,z*2.1+(th?.13:0)],p3=[e*(2.52+.07*(2-Math.abs(i-2))),3.31+y,z*2.2+(th?.13:0)];limb(b,0x5a4230,p0,p1,.034,.027,WD,7);b.on('g'+s);limb(b,0x5a4230,p1,p2,.027,.020,WD,7);b.sph(0x5a4230,.029,p1,[0,0,0],WD,7);limb(b,0x4a3626,p2,p3,.020,.004,WD,6);b.sph(0x4a3626,.022,p2,[0,0,0],WD,6);b.on('h'+s)}}
  // szyja i głowa
  b.on(chain(J,['t','n','hd'],.4));limb(b,0xd8d0c0,[0,3.30,0],[0,4.02,.02],.085,.075,[.8,0,0,10],10);paint(b,p=>noise(p[0]*4+p[2]*5,p[1]*21)>.66?.16:1);
  b.on('hd');const g=new THREE.SphereGeometry(1,64,48),P=g.attributes.position,C=[];for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),[r,c]=faceF(x,y,z);P.setXYZ(i,x*r*HS[0]*(1-.20*smooth(.1,-1,y)),y*r*HS[1],z*r*HS[2]);C.push(c)}g.computeVertexNormals();{const N=g.attributes.normal,n=65;for(let j=0;j<=48;j++){const a=j*n,q=a+64,x=N.getX(a)+N.getX(q),y=N.getY(a)+N.getY(q),z=N.getZ(a)+N.getZ(q),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(q,x/l,y/l,z/l)}}
  const ix=g.index.array;b.put(g,0xffffff,HC.map((v,i)=>v+J.hd[i]),[0,0,0],[1,1,1],[.42,0,0,1]);{const q=b.g.at(-1),A=q.attributes.color,same=A.count===C.length;for(let i=0;i<A.count;i++){const c=C[same?i:ix[i]];A.setXYZ(i,...c)}}
  const Hd=(x,y,z)=>[J.hd[0]+HC[0]+x,J.hd[1]+HC[1]+y,J.hd[2]+HC[2]+z];
  // chusta za twarzą, wianek z suszonych kwiatów, jodły i kłosów
  sheet(b,0x8c1822,(u,v)=>{const a=lerp(-2.25,2.25,u)+Math.PI,t=lerp(.05,2.35,v),q=1.10+.05*Math.sin(u*40)*v+.10*v;return Hd(Math.sin(a)*Math.sin(t)*HS[0]*q,Math.cos(t)*HS[1]*q,Math.cos(a)*Math.sin(t)*HS[2]*q-.02)},36,14,LIN);paint(b,p=>noise(p[0]*14+p[2]*9,p[1]*14)>.70?[.72,.50,.16]:.75+.5*noise(p[0]*7,p[1]*7));
  const FL=[0xd8b04a,0xb83a4a,0xe8dcc0,0x5a6ab0,0xc86a2a];for(let i=0;i<22;i++){const a=i/22*TAU,x=Math.sin(a),z=Math.cos(a),y=.185+.035*z,p=Hd(x*.285,y,z*.285),k=.055+.030*((i*7)%3)/2;
    if(i%2)for(let q=0;q<9;q++){const w=q/9*TAU,T=[Math.cos(w)*k,Math.sin(w)*k];b.near(()=>b.sph(FL[i%5],[k*.42,k*.62,k*.16],[p[0]+z*T[0]+x*.03,p[1]+T[1]*.9+.02,p[2]-x*T[0]+z*.03],[0,a,w-Math.PI/2],[.8,0,.02,0],6))}
    b.sph(i%2?0x5a3a18:FL[(i*3)%5],[k*.44,k*.44,k*.34],[p[0]+x*.045,p[1]+.02,p[2]+z*.045],[0,a,0],[.85,0,0,0],8);
    for(let q=0;q<5;q++){const w=(R()-.5)*1.7;limb(b,q%2?0x3c5434:0x55683a,[p[0],p[1]-.03,p[2]],[p[0]+x*.13+z*Math.sin(w)*.14,p[1]+Math.cos(w)*.12-.02,p[2]+z*.13-x*Math.sin(w)*.14],.012,.003,[.8,0,0,0],4)}}
  sheaf(b,46,.46,u=>.10+.34*u,{R,p:Hd(0,.16,-.04),r:[Math.PI,0,0],w:.011,rag:.35,spl:.5});
  // korona z nagich gałęzi
  const tw=(p,d,l,r,n)=>{let a=p,D=d;for(let i=0;i<3;i++){const e=[a[0]+D[0]*l/3,a[1]+D[1]*l/3,a[2]+D[2]*l/3];limb(b,0x4a382c,a,e,r*(1-i*.28),r*(1-(i+1)*.28),WD,n>1?7:5);if(n>0&&i<2)for(const s of[-1,1])if(R()<.8){const q=[D[0]+s*(.55+R()*.4)*Math.abs(D[1]+.3),D[1]*.8+R()*.25,D[2]+(R()-.5)*.8],L=Math.hypot(...q);tw(e,q.map(v=>v/L),l*.50,r*.52,n-1)}a=e;const q=[D[0]*.92+(R()-.5)*.35,D[1]+.18,D[2]*.9+(R()-.5)*.3],L=Math.hypot(...q);D=q.map(v=>v/L)}};
  for(const e of[-1,1]){tw(Hd(e*.15,.24,-.05),[e*.62,.78,-.10],1.25,.045,2);tw(Hd(e*.06,.27,-.10),[e*.22,.95,-.22],.95,.034,1)}
  // warkocze ze słomy
  for(const e of[1,-1]){const s=e>0?'L':'R';b.on(chain(J,['w'+s,'x'+s,'y'+s],.45));for(let k=0;k<3;k++){const pt=[];for(let i=0;i<=26;i++){const u=i/26,a=u*17+k*TAU/3;pt.push([e*(.24+.11*u-.02*Math.sin(u*3))+Math.cos(a)*.048*(1-.25*u),lerp(4.02,2.42,u),lerp(-.13,.08,u)+Math.sin(a*2)*.030])}tube(b,[0xc79c4c,0xe0bd74,0xa67c38][k],pt,u=>[.056*(1-.30*u),.056*(1-.30*u)],[.7,0,0,7],{n:44,k:7})}ltor(b,0xa51a26,.075,.022,[e*.35,2.46,.08],[Math.PI/2,0,0],M.cloth);sheaf(b,22,.24,u=>.05+.05*u,{R,p:[e*.35,2.46,.08],w:.010,spl:.4})}
  return weave(b,Object.keys(J),.05)}
/* lodowa zbroja: barki, brzeg spódnicy, przedramiona, wieniec */
function frost(){const b=new SB('h'),R=rng(44),sh=(w,p,d,r,l)=>{b.on(w);shard(b,p,d,r,l,{sd:R()*99|0,seg:6,c:0x8fd4ee,m:ICE})};
  for(const e of[1,-1]){const s=e>0?'L':'R';for(let i=0;i<9;i++){const a=(i-4)*.30;sh('t',[e*(.42+R()*.10),3.50,Math.sin(a)*.18],[e*(.55+R()*.4),1.1+R()*.4,Math.sin(a)*1.0],.052+R()*.03,.36+R()*.44)}for(let i=0;i<11;i++){const x=1.30+i*.058;sh('f'+s,[e*x,3.49,(R()-.5)*.12],[e*.55,1,(R()-.5)*1.2],.028+R()*.016,.13+.20*Math.sin(i/11*3.1)+R()*.08)}}
  const w=chain(J,['h','s','s2'],.45);for(let i=0;i<46;i++){const a=i/46*TAU+R()*.1,r=1.06+R()*.10;sh(()=>[['s2',1]],[Math.sin(a)*r,.50+R()*.10,Math.cos(a)*r],[Math.sin(a)*.35,-1,Math.cos(a)*.35],.035+R()*.026,.30+R()*.24)}
  for(let i=0;i<13;i++){const a=i/13*TAU,x=Math.sin(a),z=Math.cos(a);sh('hd',[x*.25,J.hd[1]+HC[1]+.24,J.hd[2]+z*.25+.03],[x*.55,1,z*.55],.030,.20+.18*(i%2)+(i===0?.22:0))}return weave(b,Object.keys(J),.0)}
// sierp: rękojeść i zakrzywione ostrze, zębate od środka
const ARC=u=>{const a=-.35+u*2.75;return[-(.28+1.02*Math.sin(a*.62)+.42*u),0,.10+.95*(1-Math.cos(a*.78))]};
function sickle(hot){const b=new B();if(!hot){limb(b,0x5a4230,[0,-.02,-.44],[-.02,.0,.16],.045,.040,WD,9);for(let i=0;i<7;i++)ltor(b,0x8c1822,.047,.011,[-.005,-.01,-.34+i*.055],[0,0,0],M.cloth);ltor(b,0xd8a038,.054,.017,[-.02,0,.14],[0,0,0],M.metal);ltor(b,0xd8a038,.050,.016,[0,-.02,-.42],[0,0,0],M.metal);limb(b,0x8a8f98,[-.02,0,.12],ARC(.02),.040,.036,M.metal,8);return b.geo()}
  sheet(b,0x9fdcf4,(u,v)=>{const p=ARC(u),q=ARC(Math.min(1,u+.01)),r=ARC(Math.max(0,u-.01)),dx=q[0]-r[0],dz=q[2]-r[2],l=Math.hypot(dx,dz)||1,w=.30*Math.pow(1-u,.55)*(.55+.45*Math.sin(Math.min(1,u*3)*1.57))+.012,k=(v-.5)*2;return[p[0]-dz/l*w*(Math.abs(k)-.0)*.0+(-dz/l)*w*v+(v>.96?.02*Math.sin(u*90):0),.040*(1-Math.pow(Math.abs(k),1.6))*(1-u*.7),p[2]+dx/l*w*v]},46,8,[.1,.1,.05,0]);
  sheet(b,0x9fdcf4,(u,v)=>{const p=ARC(u),q=ARC(Math.min(1,u+.01)),r=ARC(Math.max(0,u-.01)),dx=q[0]-r[0],dz=q[2]-r[2],l=Math.hypot(dx,dz)||1,w=.30*Math.pow(1-u,.55)*(.55+.45*Math.sin(Math.min(1,u*3)*1.57))+.012,k=(v-.5)*2;return[p[0]+(-dz/l)*w*v+(v>.96?.02*Math.sin(u*90):0),-.040*(1-Math.pow(Math.abs(k),1.6))*(1-u*.7),p[2]+dx/l*w*v]},46,8,[.1,.1,.05,0]);return b.geo()}
let BG0,FG0,S0,S1;
export function buildMarz(){const r=rig(J,PA),U=r.U=burnU();burnInj(r.mat,U,1);r.skin(BG0??=body());r.im=iceMat({c:0x8fd0ea,env:1.7,flat:false,side:2});r.ice=r.skin(FG0??=frost(),r.im);r.scale=1;r.bh=5.4;r.blood=0;r.cuts=[];r.tip=[0,.4];
  // sierp wisi w dłoni
  r.sm=iceMat({c:0xa8e4fa,env:1.9,side:2});const hn=new THREE.Group();hn.position.set(-.16,-.02,.02);hn.add(new THREE.Mesh(S0??=sickle(0),r.mat));r.bl=new THREE.Mesh(S1??=sickle(1),r.sm);hn.add(r.bl);for(const m of hn.children)m.castShadow=true;r.j.hR.add(hn);r.hn=hn;
  // oczy w głębi oczodołów
  r.eye=new THREE.MeshBasicMaterial({color:0,toneMapped:false});const eg=new THREE.SphereGeometry(1,12,9);r.own.push(eg);for(const e of[-1,1]){const m=new THREE.Mesh(eg,r.eye);m.scale.set(.026,.017,.013);m.position.set(e*.092,HC[1]+.034,HC[2]+.222);r.j.hd.add(m)}
  r.lamp=new THREE.PointLight(0x7fd4ff,0,13,1.6);r.lamp.position.set(0,.6,1.0);r.j.t.add(r.lamp);
  /* wstęgi */
  const W=r.rib=new Ribbons,Q=rng(9),j=r.j,g=(a,p,n,d,L,st,o)=>W.guide(j[a],p,n,d,L,st,o),mix=(a,c,n,w,l,o=0,F)=>{for(let i=0;i<n;i++){const q=RIB[(F?F[i%F.length]:Q()*RIB.length|0)];W.add(a,c,(i+.5)/n,w*(.75+Q()*.5),l*(.72+Q()*.28),o+Q()*.10,q[0],q[1],q[2])}};
  {const G=[];for(let i=0;i<9;i++){const a=Math.PI+(i-4)*.36,x=Math.sin(a),z=Math.cos(a);G.push(g('hd',[HC[0]+x*.29,HC[1]+.16,HC[2]+z*.29],[x,.1,z],[x*.25,-1,z*.25],2.5,.02))}for(let i=0;i<8;i++)mix(G[i],G[i+1],7,.040,1)}
  {const G=[];for(let i=0;i<16;i++){const a=i/16*TAU,x=Math.sin(a),z=Math.cos(a);G.push(g('h',[x*.33,.13,z*.31],[x,0,z],[x*.42,-1,z*.42],2.0,.06))}for(let i=0;i<16;i++){const front=i<2||i>13;mix(G[i],G[(i+1)%16],front?3:8,.046,.96,.05)}
    // haftowany fartuch
    W.add(G[15],G[1],.5,.40,.86,.09,0xffffff,0xffffff,4,20)}
  for(const e of[1,-1]){const s=e>0?'L':'R',G=[],F=[];for(let i=0;i<5;i++)G.push(g('a'+s,[e*(.10+i*.17),-.12,-.05],[0,-.2,-1],[0,-1,-.12],1.25-.08*i,.015));for(let i=0;i<4;i++)mix(G[i],G[i+1],4,.036,1);for(let i=0;i<5;i++)F.push(g('f'+s,[e*(.06+i*.16),-.10,-.02],[0,-.2,-1],[0,-1,-.05],1.15+.12*i,.012));for(let i=0;i<4;i++)mix(F[i],F[i+1],5,.036,1)}
  W.build(U);r.cap=[['h',0,-.45,.62],['s',0,-.55,.88],['s2',0,-.40,1.02]].map(([n,x,y,q])=>[new V,new V,q,n,new V(x,y,0),new V(x,y+.12,0)]);r.cap.push([new V,new V,.37,'t',new V(0,-.1,0),new V(0,.75,0)],[new V,new V,.30,'hd',new V(0,.18,0),new V(0,.34,-.02)]);
  r.wind=new V;r.flow=(dt,vx=0,vz=0,k=1)=>{r.root.updateMatrixWorld(true);for(const c of r.cap){c[0].copy(c[4]).applyMatrix4(r.j[c[3]].matrixWorld);c[1].copy(c[5]).applyMatrix4(r.j[c[3]].matrixWorld)}r.wind.set(-vx*2.2+Math.sin(U.uT.value*.7)*2.2,Math.max(0,k-1)*5,-vz*2.2+Math.cos(U.uT.value*.5)*1.6);W.step(Math.min(.05,dt),r.wind,r.cap)};
  const d0=r.dispose;r.dispose=()=>{d0();W.mesh.removeFromParent();W.dispose();r.im.dispose();r.sm.dispose();r.eye.dispose()};return r}
/* poza: [pochył, skręt, przechył, wysokość, głowa x, y, L: góra, przód, łokieć, obrót, R: to samo, chwyt] */
export const P=(le=.06,tw=0,ro=0,y=0,hx=0,hy=0,L=[-.62,.50,.55,0],R=[-.48,.55,.60,0],g=.25)=>[le,tw,ro,y,hx,hy,...L,...R,g];
export const kf=(t,K)=>{if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<=K[i][0]){const u=smooth(0,1,(t-K[i-1][0])/(K[i][0]-K[i-1][0])),a=K[i-1][1],b=K[i][1];return a.map((v,n)=>lerp(v,b[n],u))}return K.at(-1)[1]};
export function pose(r,q,t,o={}){const f=poser(r,t),w=o.w||15,d=.72,j=r.j,s1=Math.sin(t*1.25),s2=Math.sin(t*.83+1),c=o.calm??1,vx=o.vx||0,vz=o.vz||0;
  f.pos('h',0,J.h[1]+q[3]+.03*s1*c,0,12);f('h',q[0]*.40,q[1]*.38,q[2]*.6+.02*s2*c,w*.8,d);f('t',q[0]*.60+.022*s1*c,q[1]*.62+.03*s2*c,q[2]*.4,w,d);f('n',-q[0]*.25+q[4]*.4,q[5]*.4-q[1]*.20,.03*s2*c,w,.6);f('hd',-q[0]*.30+q[4]*.6+.03*Math.sin(t*1.9)*c,q[5]*.6-q[1]*.25,q[2]*-.3+.07*Math.sin(t*.61)*c,w*.9,.55);
  // spódnica i warkocze zostają w tyle za ruchem
  const ac=o.spin||0;f('s',-vz*.040-q[0]*.30,-q[1]*.20-ac*.05,vx*.040,7,.34);f('s2',-vz*.052-q[0]*.12+.02*s1,-q[1]*.18-ac*.08,vx*.052+.02*s2,5.5,.28);j.s2.scale.x=j.s2.scale.z=lerp(j.s2.scale.x,1+Math.min(.45,Math.abs(ac)*.035)+(o.puff||0),1-Math.exp(-f.dt*6));
  for(const[s,e,k]of[['L',1,6],['R',-1,10]]){f('a'+s,0,-e*q[k+1],e*(q[k]+.03*s1*c),w,d);f('f'+s,q[k+3]*-1,-e*q[k+2],e*.10,w*1.1,.66);f('h'+s,0,-e*(.12+.10*s2*c),e*(-.10+(o.hd||0)),w*1.2,.6);f('g'+s,0,-e*(s==='R'?1.15:q[14]*1.3),e*-.12,w,.6);
    f('w'+s,-vz*.05+q[0]*-.5,0,vx*.05+e*(.04+Math.min(.7,Math.abs(ac)*.055)),8,.30);f('x'+s,-vz*.04+.05*s2,0,vx*.04+e*Math.min(.4,Math.abs(ac)*.03),6.5,.26);f('y'+s,-vz*.03+.06*s1,0,vx*.03,6,.24)}
  return f}
