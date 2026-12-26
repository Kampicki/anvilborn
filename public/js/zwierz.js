// Sierść i barwy zwierząt: wilk, dzik, świnia, niedźwiedź, koń i jeleń; każda sztuka dostaje własne umaszczenie
import {THREE,B,M,rng,TAU,clamp,lerp,smooth,noise} from './util.js';
import {Strips,grow,reskin,wear,eye,mixC,mulC,C3,furMat} from './futro.js';
const HD=[],G=(x,c,w)=>Math.exp(-(((x-c)/w)**2)),pal=o=>{const r={};for(const k in o)r[k]=C3(o[k]);return r},CH={};
const memo=(k,f)=>CH[k]||(CH[k]=f());
// n3: plamistość sierści bez tekstury
const mott=(p,k=9)=>noise(p[0]*k+p[1]*3+40,p[2]*k+p[1]*k+20);
/* umaszczenia */
const WOLF=[{back:0x38332f,side:0x857a6c,belly:0xd0c6b2,face:0x9c8f7e,tip:0x1c1917,leg:0x9a8c78},{back:0x17151a,side:0x3a343a,belly:0x6c6468,face:0x4a4348,tip:0x0b0a0c,leg:0x453e42},{back:0x8d959e,side:0xc9d0d6,belly:0xf0f2f2,face:0xdfe4e6,tip:0x5c656e,leg:0xd8dcde},{back:0x3a2a1f,side:0x8d7050,belly:0xd6c4a2,face:0xa3845f,tip:0x20160f,leg:0xa38a68}];
const BOAR=[{back:0x261b15,side:0x64503c,belly:0x8a745c,face:0x6e5743,tip:0xb29a78,leg:0x241b16},{back:0x2a1a10,side:0x6b4426,belly:0x8a6442,face:0x7a5434,tip:0xb89468,leg:0x20150f},{back:0x2a2c32,side:0x6c6e74,belly:0x9a9a9a,face:0x7e7f84,tip:0xc8ccd0,leg:0x26282c}];
const BEAR=[{back:0x3a2214,side:0x6a4a30,belly:0x46301f,face:0x94704a,tip:0xb08a5a,leg:0x24160f},{back:0x15110f,side:0x2e2420,belly:0x1e1816,face:0x54402e,tip:0x5a463a,leg:0x100d0c},{back:0x4a4a54,side:0x85858e,belly:0x5c5c66,face:0x9a9aa2,tip:0xc6c8ce,leg:0x34343c}];
const PIG=[{c:0xd49a86,d:0x9a5a4c,s:0x6a3a32},{c:0xc88a78,d:0x3a2a28,s:0x2c2020,sp:1},{c:0x8a6250,d:0x5a3a2c,s:0x2c1c16,sp:2}];
/* rzeźba: garb dzika i niedźwiedzia przechodzi łagodnie w grzbiet, nogi wilka chudną, pysk się wydłuża */
const SC={
  wolf:p=>{let[x,y,z]=p;if(y<.46&&z>-.56){const k=lerp(.80,1,smooth(.28,.46,y)),cx=x>0?.105:-.105;x=cx+(x-cx)*k}if(z<-.52){const t=clamp((-.52-z)/.33);y-=.05*t*t;const cy=.68-.20*t;y=cy+(y-cy)*lerp(1,.72,t);x*=lerp(1,.72,t)}if(y>.90&&z<.54){const t=(y-.90)/.10;x+=Math.sign(x)*.010*t;y+=.022*t}if(y>.66&&z>-.5)y+=.050*G(z,-.13,.13)*smooth(.66,.78,y);if(y>.45&&z>-.30&&z<.02&&y<.60)y+=.045*G(z,-.17,.12)*(1-smooth(.45,.62,y));return[x,y,z]},
  boar:p=>{let[x,y,z]=p;if(y>.60&&z<.42){y+=(.15*G(z,-.20,.17)+.055*G(z,-.46,.13))*smooth(.60,.90,y)*(z>-.62?1:0)}if(y>.88&&z>.0&&z<.36)y-=.035*smooth(.92,1.06,y);if(y<.42){const k=.86,cx=x>0?.165:-.165;x=cx+(x-cx)*k}return[x,y,z]},
  bear:p=>{let[x,y,z]=p;if(y>.7&&z<.5&&z>-.75){y+=(.14*G(z,-.12,.19)+.05*G(z,-.42,.16))*smooth(.7,1.0,y);if(y>1.08&&z>-.1)y-=.62*(y-1.08)}return[x,y,z]}};
// krótki włos przy skórze nie ciemnieje u nasady
const rk=(l,a)=>lerp(.92,a,smooth(.035,.09,l));
const near=(p,a,r)=>Math.hypot(Math.abs(p[0])-a[0],p[1]-a[1],p[2]-a[2])<r;
/* pola sierści: kierunek, długość i kolor zależnie od miejsca na ciele */
const F={
  wolf:c=>(p,n,R)=>{const[x,y,z]=p,s=Math.sign(x),top=n[1];if(z>.655||y<.13)return null;if(near(p,[.04,.87,.56],.034))return null;const j=.8+R()*.45,tail=z<-.535,head=z>.40&&y>.72;let d,l,w=.042,lift=.35,k=0,dr=.25,c0,c1;
    let q=mixC(c.side,c.back,smooth(.25,.95,top+(mott(p)-.5)*.7+(y-.74)*3));q=mixC(q,c.belly,smooth(.15,-.6,top)*smooth(.75,.5,y));
    if(tail){const t=clamp((-.53-z)/.32);d=[x*2,-.35,-1];l=.12+.05*Math.sin(t*3);w=.055;lift=.42;q=mixC(mixC(c.side,c.back,.5+.5*top),c.tip,smooth(.72,1,t))}
    else if(head){if(z>.53){d=[s*.25,.12,-1];l=.034;w=.034;lift=.14;q=mixC(c.face,c.back,smooth(.4,.95,top)*.7);if(y<.80)q=mixC(q,c.belly,.7)}else if(y>.915){d=[0,.9,-.3];l=.035;w=.022;lift=.15;q=mixC(c.back,c.side,.3)}else{const low=y<.86;d=low?[s*.55,-.45,-.75]:[s*.2,.1,-1];l=low?.12:.07;w=.045;lift=low?.45:.3;q=low?mixC(c.face,c.belly,smooth(.84,.76,y)):mixC(c.back,c.face,.35)}}
    else if(y<.52&&Math.abs(x)>.045){if(y<.28&&R()<.3)return null;d=[0,-1,-.35];l=lerp(.035,.095,smooth(.25,.5,y));w=lerp(.030,.050,smooth(.25,.5,y));lift=.2;q=mixC(c.leg,c.side,smooth(.25,.45,y));if(z<-.3&&z<-.40)l*=1.25}
    else if(z>.10){const up=smooth(-.2,.8,top);d=[s*.10,-.30*(1-up),-1];l=lerp(.12,.15,up);w=.052;lift=lerp(.32,.55,up);if(top<-.1||z>.30&&y<.66){d=[0,-1,-.25];l=.13;lift=.30;q=mixC(q,c.belly,.55)}q=mixC(q,c.back,.45*up)}
    else{d=[s*.05,-.32,-1];l=.085;w=.048;lift=.28+.22*Math.max(0,top);if(top<-.35){d=[0,-.8,-.7];l=.065}}
    const v=.90+R()*.20;c0=mulC(q,rk(l,.55)*v);c1=mulC(top>.5&&!head?mixC(q,c.tip,.12+R()*.30):mixC(q,c.belly,R()*.22),1.5*v);return{d,l:l*j,wd:w*j,lift,drop:dr,k,c0,c1}},
  boar:c=>(p,n,R)=>{const[x,y,z]=p,s=Math.sign(x),top=n[1];if(z>.80||y<.20||near(p,[.11,.75,.68],.045))return null;const j=.75+R()*.5,ridge=Math.abs(x)<.075&&top>.4&&y>.72&&z<.52;let d=[s*.05,-.42,-1],l=.095,w=.050,lift=.26,k=1,q=mixC(c.side,c.back,smooth(.1,.9,top+(mott(p)-.5)*.6));q=mixC(q,c.belly,smooth(.0,-.7,top)*.8);
    if(ridge){d=[x*2,.25,-1];l=.17+.10*G(z,.12,.30);w=.075;lift=1.15;q=mixC(c.back,c.tip,.10)}else if(z>.42&&y>.52){if(y>.90){d=[0,1,-.2];l=.045;w=.03;lift=.2;q=c.back}else{d=[s*.3,-.3,-1];l=z>.62?.035:.075;w=z>.62?.036:.05;lift=.22;q=mixC(c.face,c.back,smooth(.3,.95,top)*.6);if(y<.62){l=.10;d=[0,-.7,-.7]}}}else if(y<.42){if(R()<.4)return null;d=[0,-1,-.3];l=.05;w=.034;lift=.15;q=mixC(c.leg,c.side,smooth(.24,.48,y))}else if(z<-.66){d=[0,-1,-.4];l=.13;w=.04;q=c.back}else if(top<-.3){d=[0,-.8,-.7];l=.10}
    const v=.90+R()*.20;return{d,l:l*j,wd:w*j,lift,drop:ridge?.35:.22,k,c0:mulC(q,rk(l,.55)*v),c1:mulC(mixC(q,c.tip,.12+R()*.30),1.45*v),tw:ridge?1.57+(R()-.5)*.9:undefined}},
  bear:c=>(p,n,R)=>{const[x,y,z]=p,s=Math.sign(x),top=n[1];if(z>1.02||y<.10||near(p,[.07,.91,.89],.034))return null;const j=.75+R()*.5,head=z>.60&&y>.62;let d=[s*.08,-.55,-1],l=.125,w=.070,lift=.32,k=0,q=mixC(c.side,c.back,smooth(.2,1,top+(mott(p,6)-.5)*.9));q=mixC(q,c.belly,smooth(-.1,-.8,top));
    if(head){if(z>.86){if(y<.84&&z>.95)return null;d=[s*.3,.1,-1];l=.038;w=.04;lift=.13;q=mixC(c.face,c.side,smooth(.98,.86,z)*.5)}else if(near(p,[.15,1.04,.62],.095)){d=[s*.4,.9,-.3];l=.05;w=.045;lift=.3;q=mixC(c.back,c.side,.5)}else{d=[s*.45,-.12,-1];l=lerp(.05,.12,smooth(.86,.64,z));w=.055;lift=.34;q=mixC(c.face,c.side,smooth(.96,.74,z));if(y<.80){d=[s*.3,-.8,-.6];l*=1.2}}}
    else if(y<.40){d=[0,-1,-.3];l=.075;w=.055;lift=.20;q=mixC(c.leg,c.side,smooth(.15,.55,y));if(R()<.25)return null}else if(top>.45){l=.135+.05*G(z,.22,.22);lift=.42;q=mixC(q,c.back,.3)}else if(top<-.3){d=[0,-.9,-.5];l=.12}else if(z>.42){d=[0,-1,-.3];l=.13}
    const v=.90+R()*.22;return{d,l:l*j,wd:w*j,lift,drop:.32,k,c0:mulC(q,rk(l,.52)*v),c1:mulC(mixC(q,c.tip,.10+R()*.28),1.5*v)}}};
const TINT={wolf:c=>(p,n,f)=>{const[x,y,z]=p;let q=mixC(c.side,c.back,smooth(.2,.9,n[1]));q=mixC(q,c.belly,smooth(.1,-.6,n[1]));if(z>.46&&y>.7){q=mixC(c.face,c.back,smooth(.3,.9,n[1])*.75);if(y<.80)q=mixC(q,c.belly,.6);if(z>.712&&y>.795)q=[.012,.010,.010]}if(y<.42)q=mixC(c.leg,c.side,smooth(.2,.45,y));return mulC(q,.62*f)},
  boar:c=>(p,n,f)=>{const[x,y,z]=p;let q=mixC(c.side,c.back,smooth(0,.9,n[1]));if(z>.45)q=mixC(c.face,q,smooth(.2,.9,n[1])*.6);if(z>.86)q=mixC(q,C3(0x5e4038),smooth(.88,.98,z)*.8);if(y<.40)q=mixC(c.leg,c.side,smooth(.2,.42,y));return mulC(q,.58*f)},
  bear:c=>(p,n,f)=>{const[x,y,z]=p;let q=mixC(c.side,c.back,smooth(.1,.9,n[1]));if(z>.62)q=mixC(q,c.face,smooth(.80,1.0,z));if(y<.4)q=mixC(c.leg,c.side,smooth(.1,.5,y));return mulC(q,.58*f)}};
const EY={wolf:[[.0405,.870,.556],0.0112,[0xffb21e,0xff9a10,0x8fdcff,0xe8c030],[.72,.10,.70]],boar:[[.110,.752,.683],.0165,[0xc85a14,0xd8701a,0xff8a50],[.86,.12,.48]],bear:[[.0720,.915,.894],.0190,[0xc07a2c,0xc8822c,0xd8b070],[.55,.18,.82]]};
const N0={wolf:1500,boar:1500,bear:1500},FC={wolf:[.46,.76,420],boar:[.46,.56,420],bear:[.64,.74,420]};
// r: gotowy rygiel z beasts.js albo models.js; v umaszczenie, gl siła blasku oczu
export function coat(r,k,v=0,o={}){const s=r.skins[0],m0=s.geometry,names=s.userData.names,PL=(k==='wolf'?WOLF:k==='boar'?BOAR:BEAR)[v],key=k+v,hz={wolf:.42,boar:.50,bear:.62}[k];
  const g=memo('g'+key,()=>reskin(m0,{sculpt:SC[k],tint:TINT[k](pal(PL)),keep:.45,kd:5,hi:i=>m0.attributes.position.getZ(i)>hz&&m0.attributes.position.getY(i)>.6,drop:(kd,ro,gl)=>Math.abs(kd-7)<.2||gl>.3||kd<.1&&ro<.35&&ro!==.25&&k!=='bear'}));s.geometry=g;
  const f=memo('f'+key,()=>{const S=grow(new Strips,g,N0[k],91+v,F[k](pal(PL))),P=g.attributes.position,Q=FC[k],h=i=>P.getZ(i)>Q[0]&&P.getY(i)>Q[1];return grow(S,g,Q[2],17+v,F[k](pal(PL)),(a,b,c)=>h(a)&&h(b)&&h(c)).geo()});r.fur=wear(r,f,s.skeleton,names);
  const e=memo('e'+key,()=>{const b=new B(),[p,rd,ir,d]=EY[k],J=r.rest.hd;for(const q of[-1,1])eye(b,[q*p[0],p[1]-J[1],p[2]-J[2]],rd,ir[v]??ir[0],[q*d[0],d[1],d[2]],{g:o.gl??(k==='bear'?.7:.9),slit:0,lid:PL.tip&&0x0e0a08});return b.geo()});const em=new THREE.Mesh(e,r.mat);r.j.hd.add(em);r.eyes=em;
  // osobnicza barwa: cieplejsza, chłodniejsza, jaśniejsza
  const a=Math.random(),h=.88+Math.random()*.26,t=(a-.5)*.14;r.mat.color.setRGB(h*(1+t),h,h*(1-t));r.fur.material.color.copy(r.mat.color);return r}

/* ---------- świnia domowa i prosiak ---------- */
const PSC=p=>{let[x,y,z]=p;if(y>.60&&z<.42)y-=.22*G(z,.10,.20)*smooth(.72,1.04,y);if(y>.70&&z<-.02&&z>-.64)y+=.05*G(z,-.28,.24)*smooth(.7,.9,y);if(y<.50&&z>-.30&&z<.20)y-=.05*G(z,-.06,.16)*(1-smooth(.36,.5,y))*(Math.abs(x)<.16?1:.3);if(z>.80){const k=1-.10*smooth(.80,.96,z);y=.60+(y-.60)*k}
  // uszy opadają do przodu
  if(y>.80&&z>.40&&z<.62&&Math.abs(x)>.06){const t=clamp((y-.80)/.20);z+=.15*t;y-=.15*t*t;x+=Math.sign(x)*.07*t}return[x,y,z]};
export function pigSkin(r,small){const s=r.skins[0],m0=s.geometry,v=Math.random()<.5?0:1+(Math.random()*2|0),c=pal({c:PIG[v].c,d:PIG[v].d,s:PIG[v].s}),sp=PIG[v].sp||0,g=memo('gpig'+v,()=>reskin(m0,{sculpt:PSC,keep:.25,hi:i=>m0.attributes.position.getZ(i)>.44,drop:(k,ro,gl)=>gl>.3,tint:(p,n,f)=>{const[x,y,z]=p;let q=mixC(c.c,mulC(c.c,.62),smooth(-.1,-.9,n[1]));const w=noise(x*4.2+y*3.1+sp*9,z*4.6+y*2.3);if(sp)q=mixC(q,c.s,smooth(.54,.60,w+(sp>1?.05:0)));q=mixC(q,c.d,.55*smooth(.86,.96,z)+.45*smooth(.22,.06,y));if(y>.76&&z>.46&&z<.80&&Math.abs(x)>.10&&n[2]>.1)q=mixC(q,c.d,.45);q=mulC(q,.90+.22*mott(p,14));return mulC(q,.80*f)}}));s.geometry=g;
  const S=memo('fpig'+v,()=>grow(new Strips,g,560,8+v,(p,n,R)=>{const[x,y,z]=p;if(z>.84||y<.16||near(p,[.11,.75,.68],.05))return null;const rd=n[1]>.5&&z<.5;const w=noise(x*4.2+y*3.1+sp*9,z*4.6+y*2.3),q=mixC(mixC(c.c,[.95,.80,.66],.45),c.s,sp&&w>.56?.8:0);return{d:[0,-.35,-1],l:(rd?.075:.045)*(.7+R()*.6),wd:.045,lift:rd?.45:.2,k:1,c0:mulC(q,.8),c1:mulC(q,1.25)}}).geo());r.fur=wear(r,S,s.skeleton,s.userData.names);
  const e=memo('epig',()=>{const b=new B(),J=r.rest.hd;for(const q of[-1,1])eye(b,[q*.112-J[0],.752-J[1],.684-J[2]],.017,0x5a3a1c,[q*.86,.12,.48],{g:.25,lid:0x8a5648,ang:.1});return b.geo()}),em=new THREE.Mesh(e,r.mat);r.j.hd.add(em);
  // zakręcony ogon
  const t=memo('tpig',()=>{const b=new B();let p=[0,0,-.03];for(let i=1;i<=16;i++){const a=i*.72,q=[Math.sin(a)*.030,.02-i*.004+Math.cos(a)*.030,-.03-i*.0065];const A=new THREE.Vector3(...p),E=new THREE.Vector3(...q),d=E.clone().sub(A),L=d.length(),u=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));b.cyl(0xc88a78,.012*(1-i/20),.012*(1-(i-1)/20),L*1.15,A.add(E).multiplyScalar(.5).toArray(),[u.x,u.y,u.z],[.6,0,0,5],6);p=q}return b.geo()});r.j.tl.add(new THREE.Mesh(t,r.mat));
  const h=.92+Math.random()*.2;r.mat.color.setRGB(h,h*.98,h*.97);r.fur.material.color.copy(r.mat.color);return r}
/* ---------- koń i jeleń ---------- */
const HORSE=[{c:0x6a3a20,d:0x1c120e,b:0x8a5a38},{c:0x2a2220,d:0x0e0c0c,b:0x4a3c34},{c:0x9a948c,d:0x3a3838,b:0xc8c2b8},{c:0xa8743c,d:0x4a2c18,b:0xd0a468}],STAG={c:0x8a5a34,d:0x3a2418,b:0xd8c09a};
