// Czaszka Lewiatana przy wejściu do Serca: jedna rzeźbiona bryła z oczodołami, oknami kości, szwami i śniegiem na wierzchu; do tego żuchwa, kły, rogi i kręgi
import {THREE,M,rng,TAU,clamp,lerp,smooth,noise,fbm,col} from './util.js';
import {limb} from './world.js';
import {shard} from './gkit.js';
const V=THREE.Vector3,BONE=[.62,0,0,5.3],WLD=[.84,0,0,1],AMB=[.07,.04,.34,0];
const lin=h=>{const c=col(h);return[c.r,c.g,c.b]},mix=(a,b,t)=>a.map((x,i)=>lerp(x,b[i],t));
const C0=lin(0xffe8b4),C1=lin(0xe6b878),C2=lin(0x6a4a30),CK=lin(0x140a08),SN=lin(0xe6eefa),AM=lin(0xc8701c),MO=lin(0x6f8a86);
/* profil: [z, pół szerokości, dolna krawędź, szczyt] od pyska do potylicy */
const PF=[[13.7,.55,5.9,6.5],[13.0,1.9,5.45,7.5],[11.4,2.9,5.15,8.5],[9.0,3.35,5.05,8.9],[6.5,3.8,5.05,9.3],[4.0,4.9,5.15,10.2],[1.8,6.6,5.1,11.9],[-.6,8.0,4.9,13.7],[-3.5,8.7,4.3,14.6],[-6.8,8.3,3.2,14.2],[-9.8,6.7,1.6,12.0],[-12.2,4.0,.2,8.8]];
const pf=k=>{const t=clamp(k)*(PF.length-1),i=Math.min(PF.length-2,t|0),u=t-i,a=PF[Math.max(0,i-1)],b=PF[i],c=PF[i+1],d=PF[Math.min(PF.length-1,i+2)];return b.map((p,n)=>.5*(2*p+(c[n]-a[n])*u+(2*a[n]-5*p+4*c[n]-d[n])*u*u+(3*p-a[n]-3*c[n]+d[n])*u*u*u))};
const g2=(x,s)=>Math.exp(-(x*x)/(s*s));
/* wypukłość i zagłębienia: dodatnie na zewnątrz; drugi wynik to ciemność wnęki */
const relief=(a,z)=>{const A=Math.abs(a);let q=0,d=0;const hole=(za,aa,sz,sa,dp,rim)=>{const r=Math.sqrt(((z-za)/sz)**2+((A-aa)/sa)**2),h=smooth(1.05,.62,r);q-=dp*h;q+=rim*Math.exp(-Math.pow((r-1.22)*3.4,2));d=Math.max(d,h)};
  hole(.45,.90,1.95,.225,1.95,.80);hole(5.9,1.13,1.45,.20,1.15,.24);hole(11.5,.60,.85,.24,.95,.26);hole(-5.6,1.20,1.75,.21,1.9,.40);hole(8.7,.98,.60,.10,.6,.12);
  q+=.95*g2(A-.60-.02*(z+1),.13)*smooth(6.5,3.2,z)*smooth(-5.5,-1.8,z);q+=.85*g2(A,.10)*smooth(1.5,-2.5,z)*(1+.18*Math.sin(z*2.4));q+=.42*g2(A,.16)*smooth(2,5,z)*(1+.35*Math.sin(z*2.1));q+=.55*g2(A-1.42,.12)*smooth(4.5,1.5,z)*smooth(-8,-3,z);q-=.16*smooth(.09,.02,Math.abs(Math.sin(z*.62+1.1+.55*Math.sin(A*9)+.35*Math.sin(a*23))));q-=.30*g2(A-.30,.09)*smooth(12,8,z)*smooth(1,4,z);return[q,d]};
export const skullPt=(a,k,o=0)=>{const[z,W,yl,yt]=pf(k),A=Math.abs(a),s=Math.sin(Math.min(A,1.5708)),c=Math.max(0,Math.cos(Math.min(A,1.5708))),und=Math.max(0,A-1.5708),[q,d]=relief(a,z),n=(fbm(a*2.6+9,z*.34+4,3)-.5)*.55+(noise(a*11+5,z*1.7+3)-.5)*.16,R=q+n*(1-d)+o,x0=W*Math.pow(s,.84),y0=yl+(yt-yl)*Math.pow(c,.80),L=Math.hypot(s*.9,c)||1;return[Math.sign(a||1)*(x0+R*s*.9/L-und*1.1),y0+R*c/L-und*.5,z+(k<.1?-R*.2:0)+(d>0?0:.08*Math.sin(a*9))]};
const surf=(t,f,nu,nv,cf,m,fl)=>{const P=[],U=[],I=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){P.push(...f(i/nu,j/nv));U.push([i/nu,j/nv])}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i;fl?I.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1):I.push(a,a+nu+1,a+1,a+1,a+nu+1,a+nu+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const N=g.attributes.normal;t.put(g,0xffffff,[0,0,0],[0,0,0],[1,1,1],m||BONE);const e=t.g.at(-1),C=e.attributes.color,Q=e.attributes.aMat;for(let i=0;i<I.length;i++){const v=I[i],r=cf(U[v][0],U[v][1],[P[v*3],P[v*3+1],P[v*3+2]],[N.getX(v),N.getY(v),N.getZ(v)]);C.setXYZ(i,...r);if(r.g)Q.setZ(i,r.g)}return t};
const swept=(t,pts,rf,cf,nu,nv,m)=>{const cv=new THREE.CatmullRomCurve3(pts.map(p=>new V(...p))),F=cv.computeFrenetFrames(nv,false),K=[];for(let i=0;i<=nv;i++)K.push(cv.getPointAt(i/nv));surf(t,(u,v)=>{const i=Math.round(v*nv),a=u*TAU,r=rf(v,a),c=Math.cos(a)*r,s=Math.sin(a)*r,N=F.normals[i],Q=F.binormals[i],p=K[i];return[p.x+N.x*c+Q.x*s,p.y+N.y*c+Q.y*s,p.z+N.z*c+Q.z*s]},nu,nv,cf,m,1)};
/* kieł: zakrzywiony, żłobkowany u nasady */
const F0=lin(0xc89a5c),F1=lin(0xf4dca4),F2=lin(0xfff8e4);
const fang=(t,p,d,l,r,bend,brk)=>{const D=new V(...d).normalize(),B=new V(...bend),at=u=>[0,1,2].map(k=>p[k]+D.getComponent(k)*l*u+B.getComponent(k)*l*u*u),E=brk?.58:1,h=Math.min(.35,r*2/l);swept(t,[at(-h),at(0),at(E*.33),at(E*.66),at(E)],(v,a)=>{const u=v*(1+h)-h;return r*(u<0?1.12:1.12-.12*smooth(0,.1,u))*Math.pow(Math.max(0,1-Math.max(0,u)*E),.8)*(1+.05*Math.sin(a*6)*smooth(.7,0,v))*(brk?smooth(1,.95,v+.03*Math.sin(a*3)):1)+.004},(u,v,q)=>mix(mix(F0,F1,smooth(.05,.35,v)),F2,smooth(.4,.9,v)).map(x=>x*(.84+.3*noise(q[0]*9+u*6,q[1]*2.2))),10,12,[.26,0,0,0])};
const HA=lin(0x4a3424),HB=lin(0xa07c50),HC=lin(0xe0c48c);
const horn=(t,pts,r0,rings)=>swept(t,pts,(v,a)=>{const w=v*(34-v*8),k=Math.abs(Math.sin(w));return r0*(1+.30*Math.exp(-v*v*260))*Math.pow(Math.max(0,1-v),.72)*(1+rings*(k-.6)*Math.max(0,1-v*1.15)+.05*Math.sin(a*5+v*7))+.02},(u,v,p,n)=>{const k=Math.abs(Math.sin(v*(34-v*8))),f=noise(p[0]*1.7+u*9,p[1]*1.7);let c=mix(HA,HB,clamp(.15+.75*k+(f-.5)*.5));c=mix(c,HC,smooth(.62,1,v));c=mix(c,SN,.8*smooth(.72,.95,n[1])*smooth(.42,.6,f)*(1-v));return c},16,110,BONE);
/* kręg: szpula z wywiniętymi brzegami, łuk nad kanałem i wygięte wyrostki */
export function vertebra(t,[x,y,z],s,sd=0){const cl=(u,v,p,n)=>{const f=noise(p[0]*2.2+u*6+sd,p[1]*2+p[2]*2);let c=mix(C0,C1,clamp(.35+(f-.5)*1.2-n[1]*.2));return mix(c,C2,.55*smooth(.62,.75,f)).map(q=>q*(.78+.36*f))},w=(pts,rf,a=12,n=12)=>swept(t,pts.map(p=>[x+p[0]*s,y+p[1]*s,z+p[2]*s]),(v,g)=>rf(v,g)*s,cl,a,n,BONE);
  w([[0,0,1.12],[0,0,.4],[0,0,-.4],[0,0,-1.12]],(v,a)=>{const k=Math.abs(v-.5)*2;return(.92+.42*k*k*k)*Math.sqrt(smooth(1.02,.90,k))*(1+.06*Math.sin(a*3+sd))+.01},20,16);
  w([[0,.7,.35],[0,1.7,.1],[0,2.8,-.5],[0,3.7,-1.5]],(v,a)=>lerp(.52,.10,v)*(1+.55*Math.abs(Math.sin(a))*(1-v*.5))*smooth(1.02,.9,v)+.01);
  for(const e of[-1,1]){w([[e*.6,.35,0],[e*1.7,.55,-.1],[e*2.6,.15,-.4],[e*3.1,-.6,-.8]],(v,a)=>(lerp(.50,.16,v)+.10*Math.exp(-Math.pow((v-.72)*7,2)))*smooth(1.02,.92,v)+.01);w([[e*.45,.75,.5],[e*.75,1.25,1.0],[e*.6,1.35,1.6]],v=>lerp(.34,.16,v)*smooth(1.02,.88,v)+.01,8,8)}}
export function leviathan(t,o){const R=rng(17),{ici,amber}=o;
  // czaszka
  surf(t,(u,v)=>skullPt((u-.5)*3.5,v),124,96,(u,v,p,n)=>{const a=(u-.5)*3.5,[q,d]=relief(a,p[2]),e=fbm(p[0]*.5+p[1]*.3+3,p[2]*.5+p[1]*.4,3),f=noise(p[0]*2.3+9,p[2]*2.3+p[1]*1.9),low=smooth(8,3.5,p[1]);let c=mix(C0,C1,clamp(.25+low*.45+(e-.45)*1.1));c=mix(c,C2,.75*smooth(.30,.44,f)*smooth(.62,.48,f)*.6);
    // szwy między kośćmi i spękania
    const s1=Math.abs(Math.sin(p[2]*.62+1.1+.55*Math.sin(Math.abs(a)*9)+.35*Math.sin(a*23))),s2=Math.abs(Math.abs(a)-.36-.05*Math.sin(p[2]*4.1)-.025*Math.sin(p[2]*11));c=mix(c,C2,.85*smooth(.085,.020,s1)*(1-d)+.75*smooth(.034,.010,s2)*smooth(-9,-3,p[2])*smooth(10,6,p[2]));c=mix(c,MO,.35*smooth(.56,.70,noise(p[0]*.7+3,p[1]*.8+p[2]*.3)));c=mix(c,AM,.55*smooth(.62,.75,noise(p[2]*.6+7,p[1]*.7+p[0]*.4))*low);c=mix(c,mix(C2,CK,.6),.7*smooth(.10,.55,d));c=mix(c,CK,smooth(.55,1,d));const sn=smooth(.80,.96,n[1]+(e-.5)*.8)*smooth(8.6,10,p[1])*(1-d);return mix(c,SN,sn).map(x=>x*(.82+.36*f*(1-sn)+.18*sn))},BONE,1);
  // podniebienie: ciemne, w poprzeczne fałdy
  surf(t,(u,v)=>{const k=.03+v*.86,[z,W,yl,yt]=pf(k),x=(u-.5)*2;return[x*W*.93,yl+.02+(1-x*x)*(yt-yl)*.34*smooth(0,.25,v)-.10*Math.abs(Math.sin(v*44))*(1-x*x),z]},26,60,(u,v)=>{const x=Math.abs(u-.5)*2,w=Math.abs(Math.sin(v*44));return mix(lin(0x8a4634),lin(0x2c100c),clamp(.25+.5*(1-w)+v*.5-.3*x))},[.5,0,0,5.3]);
  // żar w oczodołach: jeden czysty, w drugim wyrosły kryształy
  for(const e of[-1,1]){const p=skullPt(e*.92,.60,-.1);t.sph(CK_,[.95,.95,.95],[p[0]*.93,p[1],p[2]],[0,0,0],M.cloth,16);if(e>0){t.sph(0xff7a14,[.95,.95,.95],[p[0]*1.05,p[1]+.05,p[2]+.15],[0,0,0],[.35,0,3.2,0],18);t.sph(0xffd890,[.34,.66,.34],[p[0]*1.15,p[1]+.1,p[2]+.5],[0,0,0],[.35,0,3.4,0],12)}else for(let i=0;i<9;i++){const a=i*2.4,b=.35+R()*.5;shard(t,[p[0]*1.0+Math.cos(a)*.35,p[1]+Math.sin(a)*.5,p[2]+.1],[e*(.9+R()*.4),Math.sin(a)*b+.15,Math.cos(a)*b+.45],.20+R()*.16,1.3+R()*1.7,{sd:i+3,seg:6,c:[0xf0a020,0xf6bc3c,0xe0700a][i%3],m:[.07,.04,1.1,0]})}o.lamp(p[0]*1.25,p[1],p[2]+1.6)}
  // górne kły wzdłuż krawędzi
  for(const e of[-1,1])for(let i=0;i<15;i++){const k=.055+i*.040,[z,W,yl]=pf(k),big=[2.0,3.1,1.5,2.5,1.2,1.7,2.3,1.1,1.5,1.0,1.4,.9,1.2,.8,1.0][i],bk=(i===4&&e>0)||(i===9&&e<0);fang(t,[e*(W*.90-.05),yl+.12,z],[e*.10,-1,.10],big,.155+.085*big,[-e*.05,0,-.20],bk)}
  t.sph(0xeadab2,[1.35,.95,1.0],[0,6.35,13.0],[.15,0,0],BONE,20);for(const e of[-1,1])t.sph(0xe2d0a4,[.80,.72,.9],[e*.85,6.0,12.95],[0,0,0],BONE,16);
  for(const x of[-.55,.55])fang(t,[x,5.72,13.35],[x*.1,-1,.35],1.35,.22,[0,0,-.25]);
  /* żuchwa na lodzie: wysoka płyta z dwóch stron, przejście środkiem */
  const J=(e,v)=>{const x=3.35+5.3*Math.pow(v,.80),z=14.9-v*20.5,y=.25+.5*Math.pow(v,3);return[e*x,y,z]},jh=v=>lerp(1.05,1.75,smooth(0,.45,v))*Math.sqrt(clamp(v/.05)*.94+.06)+3.9*g2(v-.90,.085)+1.4*smooth(.72,.86,v);
  for(const e of[-1,1]){surf(t,(u,v)=>{const p=J(e,v),h=jh(v),a=u*TAU,s=Math.sin(a),c=Math.cos(a),th=lerp(.62,.46,v)*(1+.35*Math.max(0,-c)),n=(noise(v*22+e*3,u*7)-.5)*.16;return[p[0]+e*s*(th+n),p[1]+h*.5+c*(h*.5+n)+.1,p[2]+(v<.05?.5*(1-v/.05)*Math.abs(c)*0:0)]},22,58,(u,v,p,n)=>{const f=noise(p[2]*1.9+4,p[1]*2.1+e),q=smooth(.42,.55,fbm(p[2]*.6,p[1]*.8+e*3,3));let c=mix(C0,C1,clamp(.35+q*.5-n[1]*.2));c=mix(c,C2,.6*smooth(.05,.01,Math.abs(Math.sin(p[2]*.8+p[1]*.7))));c=mix(c,SN,.9*smooth(.75,.93,n[1])*smooth(.44,.56,noise(p[2]*.8,3)));return c.map(x=>x*(.76+.42*f))},BONE,e>0);
    {const p=J(e,0);t.sph(0xeadab2,[.60,.40,.62],[p[0],.62,p[2]-.15],[0,e*-.3,0],BONE,16)}
    for(let i=0;i<13;i++){const v=.015+i*.053,p=J(e,v),h=jh(v),l=[2.6,1.4,2.0,1.0,1.7,1.2,1.9,.9,1.3,1.0,1.2,.8,1.0][i];fang(t,[p[0]-e*.05,p[1]+h-.12,p[2]],[-e*.04,1,.05],l,.15+.080*l,[e*.10,0,-.16],i===3&&e<0)}
    // staw i łuk jarzmowy
    t.sph(0xc2b088,[1.15,1.25,1.2],[e*8.55,4.3,-4.6],[0,0,0],BONE,18);swept(t,Array.from({length:9},(_,i)=>{const u=i/8;return[e*(4.7+4.3*Math.sin(u*2.15)),6.8-2.5*u*u+.5*Math.sin(u*3.1),4.4-9*u]}),(v,a)=>(.34+.42*Math.sin(v*2.9))*Math.sqrt(smooth(-.01,.16,v)*smooth(1.01,.92,v))*(1+.22*Math.cos(a*2)+.05*Math.sin(v*31+a)),(u,v,p,n)=>{const f=noise(p[2]*2+3,p[1]*2+e);let c=mix(C0,C1,clamp(.3+(f-.5)*1.2-n[1]*.25));c=mix(c,C2,.8*smooth(.022,.008,Math.abs(v-.42-.02*Math.sin(u*25))));return mix(c,SN,.85*smooth(.7,.92,n[1])*smooth(.4,.55,f)).map(x=>x*(.8+.36*f))},16,60,BONE);
    /* rogi: wielki zakręcony, mniejszy za okiem i kolce na potylicy */
    horn(t,[[e*3.6,11.6,-2.6],[e*7.2,15.2,-6.6],[e*11.2,16.6,-7.8],[e*13.8,18.6,-5.2],[e*13.6,21.6,-1.6],[e*12.0,23.4,.2]],1.35,.16);horn(t,[[e*5.8,9.0,-3.4],[e*10.0,10.4,-6.4],[e*12.2,10.2,-7.0],[e*13.8,11.4,-5.6]],.78,.10);horn(t,[[e*6.6,5.6,-5.8],[e*10.2,5.2,-8.0],[e*11.8,6.0,-8.2]],.55,.06);
    for(let i=0;i<4;i++){const q=skullPt(e*(.62-.02*i),.40+i*.062,.45);fang(t,q,[e*.45,1,-.5],.95-.12*i,.30-.03*i,[0,.1,-.35])}
    for(let i=0;i<9;i++){const k=.08+i*.085,[z,W,yl]=pf(k);if(R()<.75)ici(t,e*W*1.02,yl-.2,z+.25,.5+R()*1.1)}}
  for(let i=0;i<6;i++){const q=skullPt(0,.60+i*.062,.5);fang(t,q,[0,1,-.75],1.5-.14*i,.42-.03*i,[0,-.05,-.35])}
  // kręgi szyi wychodzą z lodu za głową
  for(let i=0;i<5;i++){const z=-13.6-i*3.0,y=6.4+1.5*Math.sin(i*.9),q=1.9-.12*i;vertebra(t,[0,y,z],q/1.35)}
  /* ślady ludzi: harpuny z linami, kotwica na kle, podarty żagiel i latarnie */
  for(const[a,k,l]of[[.35,.70,3.4],[-.55,.52,2.8],[.82,.80,2.6],[-.18,.30,2.2]]){const p=skullPt(a,k,-.3),d=new V(Math.sin(a)*.8+.1,1,-.35).normalize().toArray(),at=u=>p.map((x,i)=>x+d[i]*u);limb(t,0x6a4a30,at(0),at(l),.085,.065,WLD,7);limb(t,0x4c4850,at(-.1),at(.6),.11,.10,M.rust,7);let q=at(l*.8);for(let i=1;i<=9;i++){const u=i/9,e=[q0(p,d,l)[0]+Math.sign(a)*u*2.6,q0(p,d,l)[1]-u*u*4.4+u*.4,q0(p,d,l)[2]+u*.9];limb(t,0x9a8258,q,e,.045,.045,M.cloth,4);q=e}}
  {const p=[-2.55,2.35,11.9];let q=[-2.62,4.6,11.9];for(let i=0;i<8;i++)t.tor(0x6a5f58,.17,.05,[p[0],4.7-i*.27,p[2]],[i%2*1.57,0,.1],M.rust,TAU,[.8,1.25,1]);limb(t,0x5c6068,[p[0],2.6,p[2]],[p[0]+.1,.75,p[2]+.1],.13,.11,M.rust,8);let r=null;for(let i=0;i<=10;i++){const a=-1.25+i*.25,w=[p[0]+.1+Math.sin(a)*.95,1.55-Math.cos(a)*.85,p[2]+.1];if(r)limb(t,0x5c6068,r,w,.13,.12,M.rust,8);r=w}}
  for(const e of[-1,1]){const z=9.6,[ ,W,yl]=pf(.27);limb(t,0x4a4038,[e*W*1.02,yl,z],[e*W*1.05,yl-1.1,z],.02,.02,M.rust,4);t.sph(0xffa040,[.22,.28,.22],[e*W*1.05,yl-1.42,z],[0,0,0],[.4,0,2.6,0],10);t.cone(0x3c3a3c,.31,.24,[e*W*1.05,yl-1.08,z],[0,0,0],M.rust,10);t.cyl(0x3c3a3c,.24,.24,.08,[e*W*1.05,yl-1.72,z],[0,0,0],M.rust,10);o.lamp(e*W,yl-1.4,z+.6)}
  o.sail(12.9,18.9,-4.4,.6,3.4,2.6,0xa8322c,.6);o.sail(-13.3,18.4,-5.0,-.5,3.0,2.2,0x2c6a78,.55);
  for(let i=0;i<9;i++)ici(t,(i-4)*.62,5.3,12.6-Math.abs(i-4)*.35,.6+R()*1.1);
  // bursztyn wyrasta z pęknięć
  for(const[a,k,s]of[[1.0,.40,1.5],[-1.25,.66,1.7],[.25,.87,1.3],[-.9,.24,1.0]]){const p=skullPt(a,k,-.2);amber(t,p[0],p[1]-.2,p[2],s,6,Math.round(k*90))}}
const CK_=0x120806,q0=(p,d,l)=>p.map((x,i)=>x+d[i]*l*.8);
