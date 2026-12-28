// Łup z Morza Bitew: kordelas, harpun, pistolet skałkowy i Kotwica Admirała
import {THREE,TAU,lerp,clamp,smooth,rng} from './util.js';
import {lat,ring,spike,shard,rivet,swp,wrapG,grid,gem} from './gkit.js';
import {ST,styleOf,bladeT,bladeFx,curvB} from './gear2.js';
import {W,pommel,shaft,ferrule,orb,amber,root,ringAt,GOLD,HOT} from './gear4.js';
const S2=[1,-1],ROPE=[.95,0,0,3],WET=[.35,0,0,2],LE=[.62,0,0,4];
/* ---------- kordelas: szeroka klinga i kosz na dłoń ---------- */
W.kord=(b,t)=>{const S=ST[t],w0={0:.0275,1:.0290,2:.0280,3:.0285,4:.0315,10:.0320,11:.0300}[t],L=.70,K=.085,cv=u=>K*Math.pow(u,1.8),zf=u=>.080+L*u,nrm=u=>{const e=.004,a=cv(u+e)-cv(Math.max(0,u-e)),c=zf(u+e)-zf(Math.max(0,u-e)),l=Math.hypot(a,c);return[-a/l,c/l]};
  const wd=u=>w0*(u<.70?.90+.42*smooth(.08,.70,u):1.32*Math.pow(Math.max(0,1-(u-.70)/.30),.58))+.0004,{sf}=curvB(b,t,.08,L,u=>cv(u)+(u>.70?w0*.62*smooth(.70,1,u):0),wd,.0082,{z:zf,nrm});bladeFx(b,t,sf,L,w0,{e:.60,e4:.80});
  wrapG(b,-.078,.056,.0165,S);pommel(b,t,-.094,.0195);
  b.as('gu',()=>{const c=t===10?S.c2:t===0?S.c2:S.t,m=t===0?S.me:S.tr,F=(u,v,o=0)=>{const a=(v-.5)*2.5,q=Math.sin(Math.PI*Math.pow(clamp(u*.94+.04),.62)),r=.012+(.060+o)*q;return[Math.sin(a)*r*(.62+.30*u),-Math.cos(a)*r-.004,lerp(-.092,.078,u)]};
    for(const o of[0,-.0035])grid(b,Array.from({length:15},(_,i)=>Array.from({length:13},(_,j)=>F(i/14,j/12,o))),o?S.c2:c,m,{cr:-1,face:[0,o?1:-1,0],col:(i,j)=>o?.45:.62+.42*Math.abs(Math.sin(j/12*Math.PI*3))*(1-.3*i/14)});
    for(const v of[0,1])swp(b,S.c,Array.from({length:12},(_,i)=>F(i/11,v,.001)),.0036,S.me,{k:7});swp(b,S.c,Array.from({length:12},(_,i)=>F(i/11,.5,.0025)),u=>.0030+.0030*Math.sin(u*Math.PI),S.me,{k:7});
    swp(b,S.c,Array.from({length:13},(_,i)=>F(1,i/12,.001)),.0042,S.me,{k:7});swp(b,S.c,[[0,.010,.068],[0,.042,.066],[0,.066,.086],[0,.074,.104]],u=>.0068*(1-.35*u),S.me,{k:8});orb(b,c,[0,.076,.108],.0098,m);
    if(t===3||t===11)for(const s of S2)gem(b,F(.62,.5+s*.24,.002),[s*.75,-.65,0],.0095,S.gem,S)})};
/* ---------- harpun: długi grot z zadziorami i zwój liny ---------- */
W.harp=(b,t)=>{const S=ST[t],z=1.13;shaft(b,t,-.62,.93,.0165,[[-.17,.07]]);ferrule(b,t,-.62,.0168,.075);
  b.as('gc',()=>{lat(b,S.c2,[[.84,.0182],[.86,.0230],[.945,.0235],[.985,.0165],[1.15,.0105]],S.me,{seg:t===10?6:12,flat:t===10,cr:.5});for(const q of[.862,.94])ring(b,S.t,q,.0235,.0042,S.tr);ringAt(b,S.c2,[0,.036,.905],[1,0,0],.0145,.0040,S.me)});
  const tip={0:.30,1:.32,2:.34,3:.36,4:.37,10:.36,11:.37}[t],w={0:.046,1:.049,2:.049,3:.050,4:.055,10:.054,11:.053}[t],{sf}=bladeT(b,t,z-.012,tip,w,.0105,{prof:[[0,.35,.35,1.2,-.4],[.12,.62,.62,1.15,-.5],[.34,1,1,1,-.5],[.70,.52,.52,.8,-.3],[1,.02,.02,.12,0]],n:t===0||t===4?28:20,teeth:t===4?3:undefined});bladeFx(b,t,sf,tip,w,{a:.10,e:.62,s:.9});
  b.as('bl',()=>{for(const e of S2)swp(b,S.c,[[0,e*.006,z+.075],[0,e*.042,z+.050],[0,e*.086,z-.006],[0,e*.116,z-.092]],u=>[.0110*(1-.80*u),.0200*(1-.95*u)+.0004],S.me,{k:6,n:14,cr:.8});for(const e of S2)swp(b,S.c,[[e*.005,0,z-.02],[e*.034,0,z-.050],[e*.058,0,z-.112]],u=>[.0100*(1-.94*u)+.0003,.0100*(1-.8*u)],S.me,{k:6,n:10,up:[0,1,0],cr:.8});if(t===3)for(const s of S2)gem(b,[s*.012,0,z-.01],[s,0,0],.0095,S.gem,S);if(t===11)amber(b,[0,0,z-.045],.0165,{h:1.2})});
  // lina: ciasny zwój na drzewcu i luźny koniec
  b.as('or',()=>{const c=t===10?0x8fb4bc:t===4?0x6a2a1a:0xb39a68,P=[];for(let i=0;i<=132;i++){const a=i/132*TAU*11;P.push([Math.cos(a)*.0225,Math.sin(a)*.0225,lerp(.52,.70,i/132)])}swp(b,c,P,.0068,ROPE,{raw:1,k:6,col:i=>.72+.4*Math.abs(Math.sin(i*1.4))});swp(b,c,[[.0,.022,.70],[.016,.046,.76],[-.006,.050,.84],[0,.040,.895]],.0058,ROPE,{k:6,n:18});for(const s of S2)swp(b,c,[[s*.015,-.020,.53],[s*.034,-.052,.47],[s*.022,-.074,.40],[s*.030,-.084,.33]],u=>.0056*(1+.35*smooth(.8,1,u)),ROPE,{k:6,n:14})})};
/* ---------- pistolet skałkowy: +Y to góra, lufa wzdłuż +Z ---------- */
W.pist=(b,t)=>{const S=styleOf(t),wd=S.wood,WO=[.62,0,0,1],yb=.030,z1=.46,rb=.0150,G=t===0?S.me:S.tr;
  b.as('gr',()=>swp(b,wd,[[0,-.088,-.112],[0,-.052,-.078],[0,-.012,-.022],[0,.010,.048],[0,.014,.150],[0,.014,.330]],u=>{const k=u<.42?lerp(.0200,.0155,smooth(0,.42,u)):lerp(.0185,.0120,smooth(.42,1,u));return[k,u<.42?k*1.12:k]},WO,{k:12,n:30,col:(i,j)=>.82+.28*Math.sin(j*1.9+i*.35)}));
  b.as('po',()=>{orb(b,S.t,[0,-.098,-.121],.0255,G,{h:.80,dir:[0,-.70,-.72]});ringAt(b,S.c2,[0,-.080,-.104],[0,-.70,-.72],.0200,.0042,S.me);if(t===3||t===10||t===11||t===4)orb(b,S.gem||S.hot,[0,-.114,-.137],.0105,[.1,.06,.9,0],{h:.7,dir:[0,-.70,-.72]})});
  b.as('hd',()=>{const at=[0,yb,0];lat(b,S.c,[[.045,rb*1.32],[.075,rb*1.38],[.165,rb*1.22],[.172,rb*1.05]],S.me,{at,seg:8,flat:1,ph:TAU/16});lat(b,S.c,[[.165,rb*1.02],[.33,rb*.92],[.400,rb*1.02],[.440,rb*1.45],[z1,rb*1.98],[z1+.006,rb*2.02],[z1+.007,rb*1.60]],S.me,{at,seg:18,cr:.5,cap:[0,0]});lat(b,0x050404,[[z1+.0068,rb*1.62],[z1-.03,rb*.86],[z1-.05,.0004]],[.9,0,0,0],{at,seg:14,cap:[0,0],flip:1});
    for(const q of[.176,.300,.398])ringAt(b,S.t,[0,yb,q],[0,0,1],rb*(q>.39?1.06:1.0),.0032,G);if(t===4)for(let i=0;i<4;i++)swp(b,S.hot,[[.004*(i%2?1:-1),yb+rb*.98,.19+i*.03],[-.004*(i%2?1:-1),yb+rb*.98,.205+i*.03],[.003,yb+rb*.97,.215+i*.03]],.0016,HOT,{k:4,n:5});
    if(t===10)for(let i=0;i<5;i++){const a=i*TAU/5+.3;shard(b,[Math.cos(a)*rb*1.3,yb+Math.sin(a)*rb*1.3,z1-.02],[Math.cos(a)*.8,Math.sin(a)*.8,.9],.0070,.050,{sd:i+3})}if(t===11)for(const s of S2)root(b,S.t,[[s*rb*.9,yb,.18],[s*rb*1.3,yb+.008,.26],[s*rb*.9,yb-.004,.34],[s*rb*1.5,yb,.43]],.0050,S.tr,{n:14});
    // muszka i wycior pod lufą
    b.sph?.(S.t,.0044,[0,yb+rb*1.05,.385],[0,0,0],G,8);lat(b,S.c2,[[.10,.0036],[.415,.0036],[.420,.0060],[.432,.0056]],S.me,{at:[0,-.0005,0],seg:8})});
  // zamek: blaszka, panewka, kurek z krzemieniem, spust z kabłąkiem
  b.as('gu',()=>{const x=.0185;lat(b,S.c2,[[-.0035,.0155],[.0015,.0160],[.0035,.0130]],S.me,{at:[x,.016,.085],dir:[1,0,0],seg:14,ell:[.75,2.4],cap:[0,1]});lat(b,S.t,[[-.004,.0055],[.004,.0085],[.006,.0070]],G,{at:[x+.008,.034,.108],dir:[0,1,0],seg:10});
    swp(b,S.c,[[x+.006,.020,.066],[x+.007,.044,.050],[x+.006,.064,.058],[x+.004,.068,.076]],u=>[.0052,.0074*(1-.35*u)],S.me,{k:7,n:14,up:[1,0,0]});lat(b,0x3a3634,[[0,.0062],[.013,.0050],[.017,.0010]],[.7,0,0,2],{at:[x+.004,.067,.074],dir:[0,-.35,1],seg:5,flat:1});swp(b,S.c,[[x+.006,.036,.116],[x+.006,.054,.108],[x+.005,.070,.112]],u=>[.0085,.0030],S.me,{k:6,n:7});rivet(b,S.t,[x+.012,.018,.066],[1,0,0],.0052,G);
    swp(b,S.t,[[0,.000,.118],[0,-.030,.104],[0,-.036,.066],[0,-.020,.030],[0,-.004,.018]],u=>[.0060,.0024],G,{k:7,n:18});swp(b,S.c2,[[0,.0,.070],[0,-.014,.066],[0,-.024,.072]],u=>.0034*(1-.3*u),S.me,{k:6,n:7})})};
/* ---------- Kotwica Admirała ---------- */
W.kotw=(b,t)=>{const S=ST[t],zc=1.07,R=rng(t*7+3),bar=S.c,gl=t===4?0xff5a14:t===11?0xffa226:0x46f0d0;
  b.as('ha',()=>lat(b,S.c2,[[-.44,.0190],[-.36,.0200],[.20,.0205],[.70,.0225],[1.02,.0285]],S.me,{seg:8,flat:t===10,cr:.5}));wrapG(b,-.36,.04,.0225,S,{ov:1,p:.021});wrapG(b,.40,.56,.0240,S,{ov:1,p:.021});
  // ucho, dwa ogniwa i poprzeczka z drewna
  b.as('po',()=>{ringAt(b,S.t,[0,0,-.505],[1,0,0],.050,.0110,S.tr);lat(b,S.c2,[[-.468,.0230],[-.455,.0275],[-.428,.0275],[-.415,.0215]],S.me,{seg:10,cr:.5});for(const[y,z,d]of[[-.030,-.575,[0,1,.4]],[-.052,-.640,[1,0,0]]])ringAt(b,S.c2,[0,y,z],d,.0250,.0075,S.me,{seg:16})});
  b.as('gu',()=>{lat(b,S.wood,[[-.165,.0135],[-.150,.0175],[-.02,.0225],[.02,.0225],[.150,.0175],[.165,.0135]],[.75,0,0,1],{at:[0,0,.155],dir:[1,0,0],seg:12});for(const x of[-.135,-.032,.032,.135])ringAt(b,S.t,[x,0,.155],[1,0,0],.0210,.0042,S.tr)});
  b.as('hd',()=>{// ramiona i łapy
    lat(b,bar,[[-.060,.034],[-.030,.050],[.020,.056],[.058,.040],[.088,.012],[.096,.0006]],S.me,{at:[0,0,zc],seg:10,ell:[.72,1.05],cr:.6});
    for(const e of S2){swp(b,bar,[[0,e*.012,zc+.022],[0,e*.130,zc+.012],[0,e*.240,zc-.060],[0,e*.305,zc-.170]],u=>[.0270*(1-.45*u),.0330*(1-.55*u)],S.me,{k:8,n:18,pw:.7,cr:.75});
      // łapa: gruba strzałka zwrócona do trzonu
      const c=[0,e*.300,zc-.165],F=(u,v,s)=>{const w=u<.62?lerp(.020,.074,u/.62):lerp(.074,.002,(u-.62)/.38),q=(v-.5)*2,L=lerp(.105,-.135,1-u);return[s*(.0135*(1-Math.abs(q)*.75)*(1-.5*Math.max(0,u-.6)/.4))+0,c[1]-e*(.006+.030*u)+e*q*w*.62,c[2]-L*.0+lerp(.055,-.135,u)]};
      for(const s of S2)grid(b,Array.from({length:12},(_,i)=>Array.from({length:7},(_,j)=>F(i/11,j/6,s))),bar,S.me,{face:[s,0,0],cr:.8,col:(i,j)=>(j===0||j===6?1.45:.78+.12*((i+j)%2))});
      for(const s of S2)gem(b,[s*.0165,e*.285,zc-.185],[s,0,0],.0125,gl,S,{gl:1.4});
      if(t===10)for(let i=0;i<4;i++)shard(b,[0,e*(.08+.05*i),zc+.03-.012*i*i*.5],[.2*(i%2?1:-1),e*.45,1],.0130,.070+.02*(i%2),{sd:i+7});if(t===4)swp(b,S.hot,[[.026,e*.03,zc+.02],[.024,e*.13,zc+.008],[.020,e*.22,zc-.05],[.014,e*.28,zc-.13]],.0030,HOT,{k:5,n:16});if(t===11)root(b,S.t,[[.02,e*.02,zc+.05],[-.03,e*.10,zc+.03],[.028,e*.19,zc-.02],[-.018,e*.27,zc-.10]],.0100,S.tr,{n:20})}
    for(const z of[-.085,-.115])ring(b,S.t,zc+z,.0270,.0058,S.tr);for(const s of S2){gem(b,[s*.040,0,zc+.012],[s,0,0],.0230,gl,S,{gl:1.8})}
    // pąkle, na starej stali i na nowej
    if(t!==10&&t!==4)for(let i=0;i<13;i++){const e=R()<.5?1:-1,u=R(),y=e*(.03+.23*u),z=zc+.02-.10*u*u,s=R()<.5?1:-1,r=.0055+R()*.006;lat(b,0xb8ae98,[[0,r],[r*.8,r*.72],[r*1.1,r*.42],[r*.7,r*.20]],[.9,0,0,2],{at:[s*(.024-.010*u),y+(R()-.5)*.03,z+(R()-.5)*.02],dir:[s,(R()-.5)*.6,(R()-.5)*.6],seg:7,cap:[0,0]})}});
  {const m=new THREE.Matrix4().makeTranslation(0,0,zc-.02).multiply(new THREE.Matrix4().makeScale(1.22,1.24,1.24)).multiply(new THREE.Matrix4().makeTranslation(0,0,-zc+.02));for(const g of b.g)if(g.userData.k==='hd')g.applyMatrix4(m),g.attributes.normal.needsUpdate=true}
  // wodorosty i lina
  b.as('or',()=>{const c=t===4?0x5a1612:0x1f6a4a;for(let i=0;i<5;i++){const a=i*1.3+.4,l=.13+.05*R();swp(b,i%2?c:0x2c8a5a,[[Math.cos(a)*.022,Math.sin(a)*.026,zc-.10],[Math.cos(a)*.036,Math.sin(a)*.036-.02,zc-.16],[Math.cos(a)*.030,Math.sin(a)*.030-.05,zc-.10-l],[Math.cos(a+.5)*.036,Math.sin(a)*.03-.075,zc-.16-l]],u=>[.0018,.0110*Math.sin(Math.PI*(.18+.80*u))+.0006],WET,{k:5,n:12})}
    const P=[];for(let i=0;i<=60;i++){const a=i/60*TAU*5;P.push([Math.cos(a)*.0290,Math.sin(a)*.0290,lerp(.80,.885,i/60)])}swp(b,0xb39a68,P,.0075,ROPE,{raw:1,k:6,col:i=>.72+.4*Math.abs(Math.sin(i*1.4))})})};
