// Broń zależna od roboty: kształt, wykończenie i oprawa zmieniają bryłę
import {THREE,B,M,rng,TAU,lerp,clamp,smooth} from './util.js';
import {plate,tube,curveP} from './models.js';import {skullAt} from './kit.js';
const Z90=[Math.PI/2,0,0];
// głownie: początek, głowice: środek
const BL={sword:.10,great:.13,dagger:.07,rapier:.085,saber:.085,cleaver:.20},HD={axe:[.62,.07],hammer:[.80,.085],mace:[.63,.072],gaxe:[.84,.05],halberd:[1.06,.05],scythe:[1.07,.03],wyrm:[1.06,.10],spear:[1.13,.02]};
const LF={dl:[1.15,.84,.95],sz:[.95,1.32,1.12],le:[.86,.94,.88]};
export const bladeK=i=>LF[i.mk?.form]||[1,1,1];
export const lenK=i=>{const f=i.mk?.form;if(!f)return 1;return BL[i.type]?1+(LF[f][0]-1)*.92:{dl:1.12,sz:1,le:.95}[f]};
export const bowK=i=>({dl:1.13,sz:1,le:.88})[i.mk?.form]||1;
const bbox=g=>{g.computeBoundingBox();return g.boundingBox},each=(g,f)=>{const P=g.attributes.position,v=[0,0,0];for(let i=0;i<P.count;i++){v[0]=P.getX(i);v[1]=P.getY(i);v[2]=P.getZ(i);f(v,i);P.setXYZ(i,v[0],v[1],v[2])}P.needsUpdate=true;g.computeVertexNormals()};
/* opcje dla ostrzy rysowanych w models.js */
export const bladeOpts=(type,mk)=>mk?{ser:mk.edge==='zab',brz:mk.edge==='brz',rough:mk.edge==='sur'||mk.v?.[0]<1,nick:mk.v&&mk.v[2]<1&&mk.edge?1:0,seed:mk.sd||1}:null;
export function shapeW(b,type,mk){const f=mk.form,G=b.g;
  if(f&&BL[type]!==undefined){const z0=BL[type],[L,W,T]=LF[f];for(const g of G)if(bbox(g).min.z>=z0-.02&&g.boundingBox.max.z>z0+.06)each(g,v=>{const k=smooth(z0,z0+.05,v[2]);v[2]=z0+(v[2]-z0)*L;v[1]*=lerp(1,W,k);v[0]*=lerp(1,T,k)})}
  else if(f&&HD[type]){const[zc]=HD[type],sp=type==='spear';if(sp){const[L,W]=f==='dl'?[1.35,.86]:f==='sz'?[.96,1.55]:[.76,.95];for(const g of G)if(bbox(g).min.z>zc-.045)each(g,v=>{v[2]=zc+(v[2]-zc)*L;v[1]*=W})}
    else{if(f!=='dl'){const K=f==='sz'?1.24:.82;for(const g of G){const q=bbox(g),c=(q.min.z+q.max.z)/2;if(Math.abs(c-zc)<.26&&q.max.z-q.min.z<.62&&(type!=='scythe'||q.max.y-q.min.y>.1||Math.abs(c-zc)<.09))each(g,v=>{v[2]=zc+(v[2]-zc)*K;v[1]*=K;v[0]*=lerp(1,K,.8)})}}
      if(f==='dl')for(const g of G)each(g,v=>{if(v[2]>.12)v[2]+=.15*smooth(.12,zc-.2,v[2])})}}
  else if(f&&type==='bow'){const K=bowK({mk});for(const g of G)each(g,v=>{v[2]*=K;if(f==='sz'){v[0]*=1.35;v[1]=v[1]+(v[1]>-.02?.004:0)}})}
  else if(f&&(type==='wand'||type==='staff')){const zt=type==='staff'?.93:.28;if(f==='dl')for(const g of G)each(g,v=>{if(v[2]>.05)v[2]+=(type==='staff'?.14:.07)*smooth(.05,zt-.05,v[2])});else{const K=f==='sz'?1.45:.80;for(const g of G)if(bbox(g).min.z>zt-.06)each(g,v=>{const z1=zt;v[2]=z1+(v[2]-z1)*K;v[0]*=K;v[1]*=K})}}
  // hartowanie zmienia barwę stali, krzywa robota zostawia ślady
  const z1=BL[type]??(HD[type]?HD[type][0]-.16:9),R=rng((mk.sd||1)*13+5),q=mk.quen,bad=mk.v&&mk.v[1]<1&&q;
  if(q)for(const g of G){const a=g.attributes.aMat,c=g.attributes.color,P=g.attributes.position;if(a.getY(0)<.5||a.getZ(0)>.05||bbox(g).max.z<z1+.04)continue;for(let i=0;i<P.count;i++){const z=P.getZ(i),y=P.getY(i),n=.5+.5*Math.sin(z*61+Math.sin(y*140+z*23)*1.7);let k;
      if(q==='wod'){const e=smooth(.55,1,Math.abs(y)/.03);k=[.86+.10*n,.98+.06*n,1.18+.10*n];a.setX(i,Math.max(.10,a.getX(i)-.10))}
      else if(q==='olj'){const m=.40+.12*n;k=[m,m*.97,m*.95];a.setX(i,Math.min(.6,a.getX(i)+.10))}
      else{const t=smooth(z1,z1+.75,z)*.75+.25*n;k=[lerp(.92,.78,t),lerp(.72,.20,t),lerp(.66,.16,t)]}
      if(bad&&n>.72){k=k.map(v=>v*.45);a.setX(i,.7)}c.setXYZ(i,c.getX(i)*k[0],c.getY(i)*k[1],c.getZ(i)*k[2])}}
  if(mk.v&&mk.v[0]<1&&BL[type]!==undefined){const w=(.5+R()*.5)*(R()<.5?-1:1);for(const g of G)if(bbox(g).max.z>BL[type]+.1)each(g,v=>{const t=Math.max(0,v[2]-BL[type]);v[1]+=w*.026*t*t*1.6;v[0]+=Math.sin(t*9)*.0016})}
}
/* obuchy: kolce, żłobienia, poler */
export function edgeW(b,type,mk,c){const H=HD[type];if(!H||!mk.edge)return;const zc=H[0]+(mk.form==='dl'?.15:0),k=mk.form==='sz'?1.24:mk.form==='le'?.82:1,r=H[1]*k;
  if(mk.edge==='kol')for(let j=0;j<2;j++)for(let i=0;i<6;i++){const a=(i+j*.5)*TAU/6,d=[Math.cos(a),Math.sin(a)],e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(d[0],d[1],(j-.5)*.5).normalize()));const R=type==='hammer'||type==='wyrm'?[.066,.05]:[.8*r,.8*r];b.cone(c.sp,.011*k,.062*k,[d[0]*(R[0]+.026*k),d[1]*(R[1]+.026*k),zc+(j-.5)*.075*k],[e.x,e.y,e.z],c.me,6)}
  if(mk.edge==='ryf')for(const z of[-.055,-.02,.02,.055])b.tor(c.sp,r*(type==='mace'?.98:.80),.0062*k,[0,0,zc+z*k],[0,0,0],c.me)}
/* oprawa: jelec, głowica, owijka i ozdoba pod głowicą */
const FZ={sword:{p:-.078,g:[.077,.165],z:.094,w:.108,r:.025},great:{p:-.332,g:[.088,.215],z:.118,w:.185,r:.031},dagger:{p:-.060,g:[.050,.098],z:.064,w:.056,r:.018},saber:{p:-.0655,r:.021},rapier:{p:-.076,r:.018}},HP={axe:-.215,hammer:-.33,mace:-.152,gaxe:-.41,halberd:-.625,scythe:-.63,spear:-.625,cleaver:-.335,wyrm:-.44,staff:-.635,wand:-.108},HN={axe:.44,hammer:.60,mace:.46,gaxe:.62,halberd:.86,scythe:.86,spear:.94,cleaver:null,wyrm:null,staff:.70,wand:null};
export function fitW(b,type,mk,o){const f=mk.fit;if(!f)return;const wd=o?.wood,F=FZ[type],soft=[.95,0,0,3],GO=wd?[.82,0,0,1]:[.3,1,0,6],ST=wd?[.82,0,0,1]:[.30,.95,0,6],BO=[.55,0,0,9],G=b.g,wrap={ryc:[0x1c1512,M.leather],skr:[0x26365c,M.leather],kos:[0xa79a7c,soft],zak:[0x2a2048,M.leather],prz:[0x7a1c18,soft]}[f],tc=(wd?{ryc:0x5a4028,skr:0x8a6a44,kos:0xb5a27a,zak:0x4a3424,prz:0x7a5636}:{ryc:0x9a9ea4,skr:0xc49a4c,kos:0xb5a27a,zak:0x8fa6cf,prz:0xb58a48})[f],wc=new THREE.Color(wrap[0]);
  const top=F?F.g?.[0]??.06:type==='bow'?.12:.20,low=F?F.p-.004:-9;
  // nowa barwa owijki
  for(const g of G){const q=bbox(g),m=g.attributes.aMat;if(q.max.z>top+.05&&!(type==='spear'||type==='halberd'||type==='scythe'||type==='staff')||Math.max(q.max.x,-q.min.x)>.032||m.getW(0)!==4)continue;const c=g.attributes.color;if(c.getX(0)<.012&&c.getY(0)<.009)continue;for(let i=0;i<c.count;i++){c.setXYZ(i,wc.r,wc.g,wc.b);m.setXYZW(i,wrap[1][0],0,0,wrap[1][3])}}
  const pom=F?F.p:HP[type];
  if(pom!==undefined){for(let i=G.length-1;i>=0;i--){const q=bbox(G[i]);if(q.max.z<=pom+.012)G.splice(i,1)}
    const r=F?F.r:type==='wand'?.014:.026,z=pom-r*1.05;b.cyl(0x3a3634,r*.52,r*.60,r*.8,[0,0,pom-r*.1],Z90,ST,12);
    if(f==='ryc'){b.cyl(tc,r*1.12,r*1.12,r*.62,[0,0,z-r*.35],[0,0,Math.PI/2],ST,26);for(const s of[-1,1]){b.tor(0xb08c48,r*.84,r*.10,[s*r*.32,0,z-r*.35],[0,Math.PI/2,0],GO);b.sph(0x7a1a16,[r*.16,r*.40,r*.40],[s*r*.30,0,z-r*.35],[0,0,0],[.3,.1,0,0],12)}}
    if(f==='skr'){b.sph(tc,[r*.8,r*.8,r*1.15],[0,0,z-r*.3],[0,0,0],GO,16);for(const s of[-1,1])for(let k=0;k<3;k++)plate(b,tc,curveP([[z+r*.4-k*r*.3,s*r*.5],[z-r*.1-k*r*.35,s*r*(1.5-k*.2)],[z-r*.9-k*r*.35,s*r*(1.75-k*.3)],[z-r*.5-k*r*.35,s*r*.8],[z-r*.1-k*r*.3,s*r*.4]],14),r*.26-k*r*.05,r*.07,GO)}
    if(f==='kos')skullAt({sph:(c,s,p,q,m,n)=>b.sph(c,s,[p[0],-p[2],p[1]+z-r*.6],[Math.PI/2,0,0],m,n),box:(c,w,h,d,p,q,m,e)=>b.box(c,w,h,d,[p[0],-p[2],p[1]+z-r*.6],[Math.PI/2,0,0],m,e)},[0,0,0],r*9.5);
    if(f==='zak'){b.put(new THREE.OctahedronGeometry(r*.72,1),0x7fb8ff,[0,0,z-r*.45],[0,0,0],[1,1,1.35],[.1,.1,1.5,0]);for(let k=0;k<4;k++){const a=k*TAU/4+.4;tube(b,tc,[[Math.cos(a)*r*.5,Math.sin(a)*r*.5,pom],[Math.cos(a)*r*1.05,Math.sin(a)*r*1.05,z-r*.3],[Math.cos(a)*r*.45,Math.sin(a)*r*.45,z-r*1.5]],r*.13,GO,5)}}
    if(f==='prz'){b.tor(tc,r*.85,r*.22,[0,0,z-r*.75],[0,Math.PI/2,0],GO);for(let k=0;k<5;k++){const a=(k-2)*.5;tube(b,0x7a1c18,[[0,0,z-r*1.5],[Math.sin(a)*r*.6,-r*.8,z-r*2.0],[Math.sin(a)*r*1.1,-r*2.6,z-r*(2.5+.3*(k%2))],[Math.sin(a)*r*.9,-r*4.6,z-r*2.9]],r*.15,soft,5,t=>1-.45*t)}}}
  if(F?.g){for(let i=G.length-1;i>=0;i--){const q=bbox(G[i]);if(q.min.z>=F.g[0]-.028&&q.max.z<=F.g[1]&&Math.max(q.max.y,-q.min.y)>.021)G.splice(i,1)}
    const z=F.z,w=F.w,h=w/.108,H=Math.pow(h,.6);b.box(wd?0x4a3322:{ryc:0x7a7e86,skr:0xa07c3c,kos:0x9c8a62,zak:0x4e5878,prz:0x8a6a3a}[f],.024*H,.042*H,.026*H,[0,0,z],[0,0,0],f==='kos'?BO:ST,.25);
    if(f==='ryc'){tube(b,tc,[[0,-w,z+.004],[0,-w*.5,z+.001],[0,0,z],[0,w*.5,z+.001],[0,w,z+.004]],.0082*H,ST,8,t=>1.35-.75*Math.pow(1-Math.abs(t-.5)*2,1.2)*.5);for(const s of[-1,1]){b.box(tc,.019*H,.017*H,.030*H,[0,s*w,z+.004],[0,0,0],ST,.3);b.sph(0xb08c48,.0072*H,[0,s*(w+.013*H),z+.004],[0,0,0],GO,9)}}
    if(f==='skr')for(const s of[-1,1])for(let k=0;k<4;k++){const L=w*(1.25-k*.20),u=.030-k*.013;plate(b,tc,curveP([[z-.008+u*.2,s*.012],[z+u*.6+.004,s*L*.55],[z+u+.034,s*L],[z+u*.7-.004,s*L*.70],[z-.012+u*.1,s*.030]],18),.013-.002*k,.0032,GO)}
    if(f==='kos')for(const s of[-1,1]){tube(b,0xb5a27a,[[0,s*.010,z],[0,s*w*.45,z-.006],[0,s*w*.85,z+.012],[0,s*w*1.12,z+.050*H]],.0105*H,BO,9,t=>t<.12?1.25:t>.55?1.05*(1-Math.pow((t-.55)/.45,1.5))+.05:.85);for(const y of[.40,.62])b.cone(0xa8976f,.0055*H,.026*H,[0,s*w*y,z+.018*H],Z90,BO,6)}
    if(f==='zak'){for(const s of[-1,1]){tube(b,tc,[[0,s*.012,z+.002],[0,s*w*.5,z-.016],[0,s*w*.95,z+.004],[0,s*w*.98,z+.040*H],[0,s*w*.72,z+.036*H]],.0062*H,GO,7,t=>1.25-.8*t);b.sph(0x7fb8ff,.0075*H,[0,s*w*.70,z+.034*H],[0,0,0],[.1,.1,1.4,0],10)}for(const s of[-1,1])b.sph(0x7fb8ff,[.006,.013*H,.011*H],[s*.013*H,0,z],[0,0,0],[.1,.1,1.4,0],12)}
    if(f==='prz')for(const s of[-1,1]){const p=[],q=[];for(let i=0;i<=12;i++){const t=i/12,y=s*(.008+w*.92*t),zz=z+s*.030*h*Math.sin(t*2.4)*t;p.push([Math.cos(t*13)*.0050*H,y,zz+Math.sin(t*13)*.0050*H]);q.push([-Math.cos(t*13)*.0050*H,y,zz-Math.sin(t*13)*.0050*H])}tube(b,tc,p,.0058*H,GO,6);tube(b,0x7a5a2a,q,.0058*H,GO,6);b.sph(tc,.0115*H,[0,s*(.008+w*.94),z+s*.030*h*Math.sin(2.4)],[0,0,0],GO,10)}}
  // ozdoba na drzewcu, pod głowicą
  const n=type==='bow'?null:HN[type];if(n){const z=n+(mk.form==='dl'&&type!=='spear'?.08:0),r=type==='spear'?.0185:type==='staff'?.020:.0225;
    if(f==='ryc')for(const e of[-.03,.03])b.tor(tc,r,.0052,[0,0,z+e],[0,0,0],ST);
    if(f==='skr')for(let k=0;k<5;k++){const a=k*TAU/5;plate(b,[0xd8d0c0,0x26365c][k%2],curveP([[0,-.004],[-.05,-.013],[-.12,-.008],[-.155,0],[-.12,.008],[-.05,.013],[0,.004]],16),.003,.001,[.9,0,0,7],{p:[Math.cos(a)*(r+.006),Math.sin(a)*(r+.006),z],r:[.14*Math.sin(a),-.14*Math.cos(a),a]})}
    if(f==='kos'){skullAt({sph:(c,s,p,q,m,k)=>b.sph(c,s,[p[2]+r,p[0],p[1]+z],[Math.PI/2,0,Math.PI/2],m,k),box:(c,w,h,d,p,q,m,e)=>b.box(c,w,h,d,[p[2]+r,p[0],p[1]+z],[Math.PI/2,0,Math.PI/2],m,e)},[0,0,0],.26);for(const e of[-.012,.012])b.tor(0x4a3a28,r,.0042,[0,0,z+e],[0,0,0],soft)}
    if(f==='zak'){b.tor(tc,r,.0062,[0,0,z],[0,0,0],GO);for(let k=0;k<4;k++){const a=k*TAU/4;b.sph(0x7fb8ff,.0075,[Math.cos(a)*r*1.18,Math.sin(a)*r*1.18,z],[0,0,0],[.1,.1,1.4,0],9)}}
    if(f==='prz')for(let k=0;k<4;k++){const a=k*TAU/4+.3;tube(b,0x7a1c18,[[Math.cos(a)*r,Math.sin(a)*r,z],[Math.cos(a)*r*2.1,Math.sin(a)*r*2.1,z-.03],[Math.cos(a)*r*1.9,Math.sin(a)*r*1.9-.03,z-.13]],.0072,soft,5,t=>1-.7*t)}}
  if(type==='bow')for(const s of[-1,1]){const z=s*.13;if(f==='kos')b.tor(0xb5a27a,.021,.0065,[0,-.032,z],[0,0,0],BO);else if(f==='prz')b.tor(0x7a1c18,.021,.0075,[0,-.032,z],[0,0,0],soft);else b.tor(tc,.020,.0055,[0,-.032,z],[0,0,0],f==='ryc'?ST:GO);if(f==='zak')for(const x of[-1,1])b.sph(0x7fb8ff,.008,[x*.021,-.032,z],[0,0,0],[.1,.1,1.4,0],10);if(f==='skr')for(let k=0;k<3;k++)plate(b,[0xd8d0c0,0x26365c,0xd8d0c0][k],curveP([[z,-.03],[z+s*(.05+k*.02),-.075+k*.012],[z+s*(.10+k*.02),-.085+k*.022],[z+s*(.05+k*.02),-.05+k*.012],[z,-.03]],14),.003,.001,[.9,0,0,7])}}
