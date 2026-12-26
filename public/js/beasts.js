// Stwory z gór: gluty, niedźwiedź, młody smok, minotaur i golem
import {THREE,B,M,stdMat,rng,rnd,TAU,clamp,lerp,damp,noise,fbm,col} from './util.js';
import {loadModel,model,skinned} from './mesh.js';
import {needStrand,assemble,stick,buildImp,buildImparch,plate,tube} from './models.js';
import {skullAt} from './kit.js';
import {W} from './world.js';
import {coat,equine} from './zwierz.js';import {golemKit} from './ludki.js';
import {dressDrake} from './bossy_drake.js';
const V=THREE.Vector3;
let NB;export const needBeasts=()=>NB||(NB=Promise.all(['bear','drake','mino','golem'].map(loadModel)).catch(e=>{NB=null;throw e}));
/* ---------- rygle zwierząt ---------- */
const QP={h:'body',f:'h',hd:'f',l0:'f',l1:'f',l2:'h',l3:'h',k0:'l0',k1:'l1',k2:'l2',k3:'l3',tl:'h'};
const DP={h:'body',f:'h',n1:'f',n2:'n1',n3:'n2',hd:'n3',jaw:'hd',l0:'f',l1:'f',l2:'h',l3:'h',k0:'l0',k1:'l1',k2:'l2',k3:'l3',a0:'k0',a1:'k1',a2:'k2',a3:'k3',t1:'h',t2:'t1',t3:'t2',t4:'t3',t5:'t4',w0:'f',w1:'f',x0:'w0',x1:'w1',y0:'x0',y1:'x1'};
const HP={h:'body',f:'h',n:'f',hd:'n',l0:'f',l1:'f',l2:'h',l3:'h',k0:'l0',k1:'l1',k2:'l2',k3:'l3',tl:'h'};
function rig(name,PR,mat){const q=model(name),root=new THREE.Group(),body=new THREE.Group(),j={};root.add(body);const names=Object.keys(PR).filter(n=>q.J[n]);for(const n of names){const p=q.J[n],a=PR[n],o=j[n]=new THREE.Group();(a==='body'?body:j[a]).add(o);const b=a==='body'?[0,0,0]:q.J[a];o.position.set(p[0]-b[0],p[1]-b[1],p[2]-b[2])}
  if(!q.inv)q.inv=q.names.map(n=>new THREE.Matrix4().makeTranslation(-q.J[n][0],-q.J[n][1],-q.J[n][2]));const sk=new THREE.Skeleton(q.names.map(n=>j[n]),q.inv),s=skinned(q,sk,q.M[0],mat);s.userData.names=q.names;body.add(s);return{q,root,body,j,sk,s}}
export function buildBear(v=0){const mat=stdMat({side:2,cut:2}),{q,root,body,j,sk,s}=rig('bear',QP,mat);
  return coat({root,body,j,mat,skins:[s],quad:1,scale:v===2?1.42:1.28,rest:q.J,blood:1,cuts:['hd','l0','l1'],tip:[0,.5],d:{},dispose(){if(s.userData.own)s.geometry.dispose();sk.dispose();mat.dispose()}},'bear',v)}
// zwierzęta gospodarza: koń, jeleń, wilk
let NA;export const needPets=()=>NA||(NA=Promise.all([...['horse','stag','wolf'].map(loadModel),needStrand()]).catch(e=>{NA=null;throw e}));
const pet=(name,PR,k,o)=>{const mat=stdMat({side:2,cut:2}),{q,root,body,j,sk,s}=rig(name,PR,mat);return Object.assign({root,body,j,mat,skins:[s],quad:1,scale:k,rest:q.J,blood:1,cuts:['hd','l0','l1'],tip:[0,.5],d:{},dispose(){if(s.userData.own)s.geometry.dispose();sk.dispose();mat.dispose()}},o)};
export const buildHorse=()=>equine(pet('horse',HP,1.08,{seat:[0,1.70,.02],bh:2.5}));export const buildStag=()=>equine(pet('stag',HP,1.06,{seat:[0,1.70,.02],bh:2.9}),1);export const buildWolf=(v=0)=>coat(pet('wolf',QP,1.22,{bh:1.35}),'wolf',v);
/* ---------- skrzydła: palce i błona na wspólnym szkielecie ---------- */
const FD=[[5.3,.7,-1.6],[4.4,-1.5,-4.7],[2.1,-2.7,-6.9]],WG={};
function wingGeo(name,S,c0,c1,cf){const wk=name+c0;if(WG[wk])return WG[wk];const q=model(name),P=[],C=[],A=[],I=[],K=[],X=[];const c=new THREE.Color(),a0=col(c0),a1=col(c1);
  const vert=(p,k,g,js)=>{P.push(...p);C.push(k.r,k.g,k.b);A.push(...g);const w=js.filter(e=>e[1]>.001).slice(0,4);while(w.length<4)w.push([0,0]);K.push(...w.map(e=>e[0]));X.push(...w.map(e=>e[1]));return P.length/3-1};
  for(const s of[0,1]){const m=s?-1:1,o=s*6,Wp=q.J['w'+s],Xp=q.J['x'+s],Yp=q.J['y'+s],F=(i,t)=>{const e=FD[i];return[Yp[0]+m*e[0]*S*t,Yp[1]+(e[1]*t+.55*Math.sin(t*Math.PI))*S,Yp[2]+e[2]*S*t]},H=[m*.75*S,3.35*S,-2.9*S],R=[m*.8*S,4.1*S,-.2*S];
    // tor ramienia od nadgarstka do biodra
    const path=[[Yp,o+2],[Xp,o+1],[Wp,o],[R,13],[H,12]],ln=[0];for(let i=1;i<5;i++)ln.push(ln[i-1]+Math.hypot(...[0,1,2].map(k=>path[i][0][k]-path[i-1][0][k])));
    const Q=t=>{const l=t*ln[4];let i=0;while(i<3&&l>ln[i+1])i++;const f=(l-ln[i])/(ln[i+1]-ln[i]);return[[0,1,2].map(k=>lerp(path[i][0][k],path[i+1][0][k],f)),i===0?[[o+1,1]]:i===1?[[o,1]]:i===2?[[13,1]]:[[13,1-f],[12,f]]]};
    const panel=(fa,fb,nu,nv,sc,sd)=>{const id=[];for(let i=0;i<=nv;i++)for(let k=0;k<=nu;k++){const u=k/nu,e=Math.sin(u*Math.PI),v=i/nv*(1-sc*Math.pow(e,.8)*(1-.18*Math.sin(u*31+sd))),[pa,wa]=fa(v),[pb,wb]=fb(v),p=[0,1,2].map(z=>lerp(pa[z],pb[z],u));p[1]+=-.10*S*e*(3*v*(1-v)+.5)*2;
          const vein=Math.pow(Math.abs(Math.sin(u*9.4+v*3+sd)),14),t=clamp(.25+v*.75+(noise(p[0]*1.7/S*.6+9,p[2]*1.7/S*.6)-.5)*.6);c.copy(a0).lerp(a1,t).multiplyScalar(1-.35*vein-.45*(1-Math.min(1,e*3)));id.push(vert(p,c,[.55,0,.10+.16*t*e,5.3],[...wa.map(w=>[w[0],w[1]*(1-u)]),...wb.map(w=>[w[0],w[1]*u])]))}
      for(let i=0;i<nv;i++)for(let k=0;k<nu;k++){const a=id[i*(nu+1)+k],b=id[i*(nu+1)+k+1],d=id[(i+1)*(nu+1)+k],e=id[(i+1)*(nu+1)+k+1];m>0?I.push(a,b,d,b,e,d):I.push(a,d,b,b,d,e)}};
    const fn=i=>v=>[F(i,v),[[o+3+i,1]]];panel(fn(0),fn(1),10,12,.30,1);panel(fn(1),fn(2),10,12,.32,2);panel(fn(2),Q,12,16,.30,3);
    // przednia błona między barkiem a nadgarstkiem
    panel(v=>[[0,1,2].map(k=>lerp(Wp[k],Yp[k],v)+(k===2?.55*S*Math.sin(v*Math.PI):0)),[[o,1-v],[o+1,v]]],v=>{const f=v<.5?v*2:v*2-1;return v<.5?[[0,1,2].map(k=>lerp(Wp[k],Xp[k],f)),[[o,1]]]:[[0,1,2].map(k=>lerp(Xp[k],Yp[k],f)),[[o+1,1]]]},3,12,0,4);
    const kf=col(cf);for(let i=0;i<3;i++){const n=10,g=7,id=[];for(let a=0;a<=n;a++){const t=a/n,p=F(i,t),r=(.115*(1-t*.86)+(a%3===0&&a?.02:0))*S;for(let b=0;b<g;b++){const w=b/g*TAU,e=FD[i],l=Math.hypot(...e),ux=-e[2]/l*m,uz=e[0]/l*m;c.copy(kf).multiplyScalar(.8+.3*(b%2));id.push(vert([p[0]+Math.cos(w)*ux*r*(m),p[1]+Math.sin(w)*r,p[2]+Math.cos(w)*uz*r*m],c,[.5,0,0,5.3],[[o+3+i,1]]))}}for(let a=0;a<n;a++)for(let b=0;b<g;b++){const x=id[a*g+b],y=id[a*g+(b+1)%g],z=id[(a+1)*g+b],w=id[(a+1)*g+(b+1)%g];I.push(x,z,y,y,z,w)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('aMat',new THREE.Float32BufferAttribute(A,4));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(K,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(X,4));g.setIndex(I);g.computeVertexNormals();g.setAttribute('aLoc',g.attributes.position.clone());return WG[wk]=g}
function wings(r,name,S,c0,c1,cf){const{j,q,body}=r,bn=[],pos=[];for(const s of[0,1]){for(const n of['w','x','y']){bn.push(j[n+s]);pos.push(q.J[n+s])}for(let i=0;i<3;i++){const o=j['g'+i+s]=new THREE.Group();j['y'+s].add(o);bn.push(o);pos.push(q.J['y'+s])}}bn.push(j.h,j.f);pos.push(q.J.h,q.J.f);
  const sk=new THREE.Skeleton(bn,pos.map(p=>new THREE.Matrix4().makeTranslation(-p[0],-p[1],-p[2]))),m=new THREE.SkinnedMesh(wingGeo(name,S,c0,c1,cf),r.mat);m.bind(sk,new THREE.Matrix4());m.boundingSphere=new THREE.Sphere(new V(0,4*S,-2*S),13*S);m.castShadow=m.receiveShadow=true;m.userData={names:[],own:false};body.add(m);r.wing=m;r.wsk=sk;
  const nz=a=>new V(...a).normalize();r.wr=[nz(q.J.x0.map((v,i)=>v-q.J.w0[i])),nz(q.J.y0.map((v,i)=>v-q.J.x0[i])),...FD.map(nz)];r.wd=WP.fold.map(nz);return m}
// kierunki: ramię, przedramię, trzy palce (strona lewa, druga jest odbiciem)
export const WP={fold:[[.42,.66,-.62],[.30,-.02,.95],[.20,-.16,-.96],[.17,-.26,-.95],[.12,-.40,-.90]],
  glide:[[.92,.30,-.25],[.96,.18,.20],[.93,.02,-.36],[.70,-.08,-.71],[.28,-.14,-.95]],up:[[.66,.74,-.15],[.60,.80,.06],[.58,.78,-.24],[.48,.55,-.68],[.22,.22,-.95]],
  down:[[.92,-.10,-.20],[.84,-.52,.18],[.72,-.66,-.20],[.58,-.56,-.60],[.24,-.34,-.91]],threat:[[.66,.72,-.20],[.72,.62,.32],[.72,.30,-.62],[.52,-.10,-.85],[.24,-.42,-.88]]};
const qa=new THREE.Quaternion,qb=new THREE.Quaternion,qi=new THREE.Quaternion,va=new V,vb=new V;
export function wingPose(r,A,k,dt,B2=A,mix=0){const f=1-Math.exp(-k*dt),j=r.j;for(let i=0;i<5;i++){va.set(...A[i]);if(mix)va.lerp(vb.set(...B2[i]),mix);r.wd[i].lerp(va.normalize(),f).normalize()}
  for(const s of[0,1]){const m=s?-1:1,dir=(i,o)=>o.setFromUnitVectors(va.copy(r.wr[i]).multiply(vb.set(m,1,1)),new V(r.wd[i].x*m,r.wd[i].y,r.wd[i].z));if(j['w'+s].userData.cut)continue;
    const a=dir(0,new THREE.Quaternion),b=dir(1,new THREE.Quaternion),h=dir(2,new THREE.Quaternion);j['w'+s].quaternion.copy(a);j['x'+s].quaternion.copy(qi.copy(a).invert().multiply(b));j['y'+s].quaternion.copy(qi.copy(b).invert().multiply(h));const hi=h.clone().invert();for(let i=0;i<3;i++)j['g'+i+s].quaternion.copy(hi).multiply(dir(2+i,qa))}}
// łuski: zachodzące na siebie rzędy liczone w shaderze, bez dodatkowej tekstury
function scaleMat(f){const m=stdMat({side:2}),o=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{o(s,r);s.fragmentShader=s.fragmentShader.replace('void main() {',`vec2 lsk(vec2 p){float r=floor(p.y);vec2 best=vec2(0.,1.);for(int i=0;i<2;i++){float w=r+float(i);vec2 c=vec2(p.x+mod(w,2.)*.5,p.y-w);c.x=fract(c.x)-.5;c.y=c.y+.05;float d=length(c*vec2(1.75,.95));if(d<1.){best=vec2(1.-d,float(i));break;}}return best;}
    void main() {`).replace('diffuseColor.rgb*=tc;',`vec3 fq=fwidth(vOP);float hgt=0.;if(kd>5.2&&kd<5.4&&vMat.z<.05){vec3 an=abs(on);vec2 q=vOP.xy;if(an.x>an.y&&an.x>an.z)q=vOP.yz;else if(an.y>an.z)q=vOP.xz;q*=${f.toFixed(1)};vec2 L=lsk(q);float fw=smoothstep(.85,.30,max(fq.x,max(fq.y,fq.z))*2.*${f.toFixed(1)});hgt=smoothstep(0.,.55,L.x)*fw;tc*=mix(1.,mix(.30,1.24,smoothstep(.0,.42,L.x)),fw);rg=clamp(rg-.14*hgt,.30,1.);}
      diffuseColor.rgb*=tc;{float mg=.45*max(fq.x,max(fq.y,fq.z));dH+=clamp(vec2(dFdx(hgt),dFdy(hgt))*${(.16/f).toFixed(4)},-mg,mg);}`)};m.customProgramCacheKey=()=>'lsk'+f;return m}
function dragonRig(name,S,cw,k){const mat=scaleMat(16),r=rig(name,DP,mat);r.mat=mat;wings(r,name,S,...cw);const{q,root,body,j,sk,s}=r;
  return Object.assign(r,{skins:[s,r.wing],quad:1,S,rest:q.J,blood:1,tip:[0,.5],d:{},scale:k,sv:{},dispose(){if(s.userData.own)s.geometry.dispose();sk.dispose();r.wsk.dispose();mat.dispose()}})}
export function buildDrake(v=0){const r=dragonRig('drake',.30,[[0x164434,0xb0702c,0x0c241c],[0x5a1410,0xc86a26,0x240808],[0x2a3450,0x7a5aa8,0x10141f]][v],v===2?1.18:1.02);dressDrake(r,v);r.cuts=['hd','l0','l1'];r.bh=1.9;return r}
/* sprężyny stawów */
const spr=(r,n,x,y,z,w,dt,zt=.8)=>{const o=r.j[n];if(!o||o.userData.cut)return;const s=r.sv[n]||(r.sv[n]=[0,0,0]),e=o.rotation,f=(i,k,t)=>{const v=s[i]=((s[i]||0)+dt*w*w*(t-e[k]))/(1+2*zt*w*dt+w*w*dt*dt);e[k]+=v*dt};f(0,'x',x);f(1,'y',y);f(2,'z',z)};
/* poza smoka. o: neck pochylenie, ny skręt szyi, jaw, tail skręt, wings nazwa, flap szybkość, crouch, rear stanięcie dęba, air */
export function dragonPose(r,ph,amt,t,o={}){const dt=clamp(t-(r.qt??t-.016),.001,.05);r.qt=t;const S=r.S,j=r.j,W0=o.w||9,sn=Math.sin,cs=Math.cos,br=sn(t*1.5),rear=o.rear||0,air=o.air||0,cr=o.crouch||0;
  const G=[0,.5,.5,0];for(let i=0;i<4;i++){const p=ph+G[i]*TAU,fr=i<2,sw=Math.max(0,sn(p));let l=cs(p)*.42*amt-sw*.10*amt,k=(fr?.55:-.50)*sw*amt+(fr?.0:0),a=(fr?-.45:.35)*sw*amt-l*.55;l+=cr*(fr?-.95:-1.0);k+=cr*(fr?1.75:1.65);a+=cr*(fr?-.80:-.65);
    if(fr&&rear){const u=i?o.pr||0:o.pl||0;l=lerp(l,-.55-u*1.0,rear);k=lerp(k,.9-u*.9,rear);a=lerp(a,.5,rear)}if(!fr&&rear){l=lerp(l,rear*.62,rear);k=lerp(k,-.25,rear);a=lerp(a,-.3,rear)}
    if(fr&&!rear&&(i?o.pr:o.pl)){const u=i?o.pr:o.pl;l-=u*1.25;k+=u*(o.pk??.2);a+=.3*u}if(air){l=lerp(l,fr?.55:.75,air);k=lerp(k,fr?.9:-.2,air);a=lerp(a,.7,air)}
    spr(r,'l'+i,l,0,(i%2?-1:1)*(.02+(o.wide||0)*.2),W0*1.6,dt);spr(r,'k'+i,k,0,0,W0*1.6,dt);spr(r,'a'+i,a,0,0,W0*1.6,dt)}
  const hy=r.rest.h[1]-cr*1.25*S+rear*.10*S+sn(ph*2)*.05*S*amt+br*.02*S*(1-air);j.h.position.y=damp(j.h.position.y,hy,W0,dt);spr(r,'h',-rear*.62+(o.pitch||0),sn(ph)*.05*amt,(o.roll||0)+sn(ph)*.03*amt,W0,dt);spr(r,'f',-rear*.18-cr*-.05,-sn(ph)*.05*amt,0,W0,dt);
  const n=o.neck||0,ny=clamp(o.ny||0,-1.5,1.5),sw=sn(t*.9)*.05;for(const[k,a,b]of[['n1',.34,.28],['n2',.30,.28],['n3',.16,.24]])spr(r,k,n*a+rear*.12+br*.012+(o.curl||0)*(k==='n1'?-.5:k==='n2'?.2:.5),ny*b+sw,0,o.nw||W0*1.1,dt,.7);spr(r,'hd',(o.head||0)+rear*.30-n*.55-br*.02,ny*.22,(o.tilt||0),o.nw||W0*1.2,dt,.65);spr(r,'jaw',.06+(o.jaw||0)+Math.max(0,sn(t*.7)-.9)*1.2,0,0,16,dt);
  const ta=o.tail||0,ts=o.tw||W0*.8;for(let i=1;i<6;i++){const u=t*1.3-i*.7;spr(r,'t'+i,.02+(i<3?.05:-.03)+rear*(i<3?.22:.05)+(o.tu||0)*.12+sn(u*.8)*.03,ta*(.25+i*.05)+sn(u)*(.07+.02*i)*(1-Math.min(1,Math.abs(ta)))+sn(ph-i*.8)*.08*amt,0,ts*(1.25-i*.08),dt,.6)}
  if(o.flap){r.fp=(r.fp||0)+dt*o.flap;const m=.5+.5*sn(r.fp),A=o.fa??1;wingPose(r,WP.up.map((v,i)=>v.map((x,k)=>lerp(WP.glide[i][k],x,A))),22,dt,WP.down.map((v,i)=>v.map((x,k)=>lerp(WP.glide[i][k],x,A))),m)}else wingPose(r,WP[o.wings||'fold'],o.ws||5,dt,WP.threat,o.wm||0)}
// ten sam szkielet dla młodego smoka, sterowany tak jak reszta zwierząt
export const drakePose=(r,ph,amt,t,q={})=>dragonPose(r,ph,amt,t,{neck:(q.head||0)*1.1,pitch:(q.pitch||0)*.8,crouch:q.y?-q.y*2:0,jaw:q.jaw||0,wings:q.up?'threat':q.run?'glide':'fold',flap:q.flap||0,air:q.air||0,rear:q.rear||0,tail:q.tail||0,ny:q.ny||0,w:14,...q.o});
/* niedźwiedź na zadnich łapach: dokładane do zwykłego chodu */
export function bearRear(r,k,a,dt){const j=r.j,f=(n,x,w=12)=>{const o=j[n];if(o&&!o.userData.cut)o.rotation.x=damp(o.rotation.x,x,w,dt)};f('h',-1.02*k);f('f',-.12*k);f('hd',.75*k-.2*a);f('l2',.95*k);f('l3',.95*k);f('l0',-.7*k-1.1*a);f('l1',-.7*k-1.1*a);f('k0',-.5*k+.5*a);f('k1',-.5*k+.5*a);j.h.position.y=damp(j.h.position.y,r.rest.h[1]+.18*k,12,dt)}
/* ---------- minotaur ---------- */
const axeB=v=>{const b=new B(),R=rng(5);b.cyl(0x3e2a1c,.026,.030,1.75,[0,0,.42],[Math.PI/2,0,0],M.wood,12);for(let i=0;i<10;i++)b.tor(0x1e130c,.034,.006,[0,0,-.24+i*.05],[0,0,0],M.leather);b.sph(0x8a6a2a,.05,[0,0,-.48],[0,0,0],M.metal,14);b.cyl(0x6a5020,.055,.055,.34,[0,0,1.04],[Math.PI/2,0,0],M.metal,14);b.cone(0x9a948c,.045,.34,[0,0,1.38],[Math.PI/2,0,0],M.metal,8);
  for(const s of[-1,1]){const e=[[.96,s*.04],[1.13,s*.04]];for(let i=0;i<=14;i++){const t=i/14;e.push([1.40-t*.74+(R()<.25?.02:0),s*(.40+.09*Math.sin(t*Math.PI))])}if(s<0)e.reverse();plate(b,v===2?0x7a5040:0x8c8880,e,.030,.016,M.metal,{size:.04});b.tor(0x8a6a2a,.05,.012,[0,s*.10,1.04],[Math.PI/2,0,0],M.metal)}return b};
export function buildMino(v=0){const r=assemble('mino',(j,add)=>{for(const m of j.M)add(m)});r.mat.color.setHex([0xffffff,0xe8c8b0,0x8a8494][v]);stick(r,'R',axeB(v),1.06);r.tip=[.8,1.42];r.blood=1;r.cuts=['hd','aR','aL','t'];r.bh=3.2;return r}
// król minotaurów w pełnym ubiorze: bossy_king.js
export {buildAsterion as buildKing} from './bossy_king.js';
/* ---------- golem ---------- */
export function buildGolem(v=0){const r=assemble('golem',(j,add)=>{for(const m of j.M)add(m)});r.tip=[0,.3];r.blood=0;r.cuts=['hd','aR','aL','t','lL','lR'];r.bh=3.1;return golemKit(r,v)}
/* gobliny: strażnicy obozu */
const gob=(r,v)=>{for(const m of r.mats)if(m.map&&m!==r.fur?.material)m.color.setHex([0x8c9e62,0x7c8c72,0x9c8c54][v]).multiplyScalar(1.7);r.mat.color.setHex(0xd8c8a8);return r};
export const buildGoblin=(v=0)=>gob(buildImp(1,{gob:1}),v);export const buildGobarch=(v=0)=>gob(buildImparch(0,{gob:1}),v);
/* ---------- glut ---------- */
const SC=[[0x5f8238,0x18300f,0x8aa860],[0x4c7484,0x10262e,0x86a8b4],[0x6e5648,0x2c0f08,0xc8602a]],SB=[[0x4a6a2a,0x3a5a22,0x7a9a4a],[0x3a6272,0x2c5262,0x6a96a6],[0x6a3a24,0x4a2416,0xa8603a]];
let SGm;const slimeG=()=>{if(SGm)return SGm;const g=new THREE.IcosahedronGeometry(1,14),P=g.attributes.position;for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);const b=clamp((.15-y)/1.15),k=1+.24*b*b;y=y<-.72?-.72-(y+.72)*-.12:y;const an=Math.atan2(x,z),lb=b*b*(.10*Math.sin(an*5+.6)+.07*Math.sin(an*8+2)),bm=.026*Math.sin(x*5+1)*Math.sin(z*4.6)*Math.sin(y*4+2);P.setXYZ(i,x*(k+lb+bm),(y+.72)*.62*(1+bm*1.4),z*(k+lb+bm))}const H=new Map,ix=[],Q=[];for(let i=0;i<P.count;i++){const k=[P.getX(i),P.getY(i),P.getZ(i)].map(v=>Math.round(v*2e3)).join();let n=H.get(k);if(n===undefined){H.set(k,n=H.size);Q.push(P.getX(i),P.getY(i),P.getZ(i))}ix.push(n)}const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(Q,3));o.setIndex(ix);o.computeVertexNormals();return SGm=o};
export function buildSlime(v=0,big=0){const c=SC[v],root=new THREE.Group(),body=new THREE.Group(),j={},u={uFlash:{value:new THREE.Color(0)},uBlood:{value:0},uW:{value:0},uC:{value:col(c[1])},uE:{value:col(c[2])}};root.add(body);const h=j.h=new THREE.Group();body.add(h);
  const mat=new THREE.MeshStandardMaterial({color:c[0],roughness:.10,metalness:0,transparent:true,envMapIntensity:1.7});mat.userData.u=u;mat.onBeforeCompile=s=>{Object.assign(s.uniforms,u,{uT:W.t});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT,uW;varying vec3 vL;').replace('#include <begin_vertex>','vec3 transformed=position;float w=uW+.35;transformed+=normal*(sin(position.x*5.+uT*3.1)*sin(position.z*4.3-uT*2.3)*.035+sin(position.y*9.-uT*4.2+position.x*2.)*.022)*w*smoothstep(0.,.35,position.y);vL=position;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uT;uniform vec3 uFlash,uC,uE;varying vec3 vL;').replace('#include <color_fragment>','#include <color_fragment>\nfloat fz=1.-clamp(dot(normalize(vViewPosition),normalize(vNormal)),0.,1.);vec3 bq=fract(vL*3.4+vec3(0.,-uT*.10,0.))-.5;float bub=smoothstep(.13,.10,length(bq+sin(floor(vL*3.4+vec3(0.,-uT*.10,0.))*7.)*.2));diffuseColor.rgb=mix(uC,diffuseColor.rgb,.25+.75*pow(fz,.8));diffuseColor.a=clamp(.60+.38*fz+bub*.12,0.,1.);')
      .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=uFlash+uE*(pow(fz,2.6)*.42+bub*.10)+diffuseColor.rgb*(.10+.10*smoothstep(1.2,0.,vL.y));')};
  const m=new THREE.Mesh(slimeG(),mat);m.castShadow=m.receiveShadow=true;m.renderOrder=2;h.add(m);
  const b=new B(),R=rng(v*7+3);skullAt(b,[.10,.50,.16],2.6,.4);for(let i=0;i<6;i++){const a=R()*TAU,q=.2+R()*.4,y=.22+R()*.55;b.cyl(0xc8b890,.022,.026,.30,[Math.cos(a)*q,y,Math.sin(a)*q],[R()*3,R()*3,R()*3],M.bone,7)}if(v===2)for(let i=0;i<7;i++){const a=R()*TAU;b.put(new THREE.IcosahedronGeometry(1,0),0x2a1c18,[Math.cos(a)*.5,.2+R()*.5,Math.sin(a)*.5],[R()*6,R()*6,0],[.12,.10,.12],[.9,0,0,2])}else b.box(0x7a6a5e,.05,.55,.03,[-.25,.42,-.1],[.5,0,.6],M.rust);
  const im=new THREE.Mesh(b.geo(),stdMat());im.position.y=.02;h.add(im);
  return{root,body,j,mat,skins:[],quad:1,slime:1,big,scale:big?1.75:[.72,.78,.86][v],blood:.7,bc:SB[v],cuts:[],tip:[0,.3],d:{},bh:big?2.3:1.35,dispose(){mat.dispose();im.geometry.dispose();im.material.dispose()}}}
// skoki galarety: przysiad, wydłużenie w locie, rozlanie przy lądowaniu
export function slimePose(r,ph,amt,t,q={}){const dt=clamp(t-(r.qt??t-.016),.001,.05);r.qt=t;const h=r.j.h,hop=amt>.08?Math.abs(Math.sin(ph*.62)):0;let y=amt>.08?.82+.36*hop:1+.035*Math.sin(t*2.6),up=hop*.34*amt;if(q.sq!==undefined)y=q.sq;r.sv??=[0,1];const w=15,z=.32,v=r.sv[0]=(r.sv[0]+dt*w*w*(y-r.sv[1]))/(1+2*z*w*dt+w*w*dt*dt);r.sv[1]+=v*dt;const s=clamp(r.sv[1],.35,1.7),k=1/Math.sqrt(s);h.scale.set(k,s,k);h.position.y=damp(h.position.y,up,18,dt);r.mat.userData.u.uW.value=clamp(Math.abs(v)*.5+(q.sq!==undefined?1:0)+amt*.6,0,2.2)}
