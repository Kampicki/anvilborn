// Znaki na ziemi: pokazują, gdzie i kiedy spadnie cios. Bursztyn da się zablokować, czerwień trzeba ominąć.
import {THREE,clamp,lerp,TAU} from './util.js';
import {S} from './data.js';
import {W} from './world.js';
export const AMB=0xffa428,HOT=0xff6a1c,RED=0xff2010,TOX=0x8ade30,SOU=0x48f0dc;
const NA=30,NR=5,VN=(NA+1)*(NR+1),HX=new THREE.Color();
const MATV='attribute vec2 q;varying vec2 p;void main(){p=q;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
// ty: 0 wycinek koła albo pierścień, 1 pas
const MATF=`varying vec2 p;uniform float t,k,o,R,r0,A,H,ty;uniform vec3 c;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){float r=length(p),d,v,ch=0.;if(ty<.5){float a=abs(atan(p.x,p.y));d=R-r;if(r0>.01)d=min(d,r-r0);if(A<3.1)d=min(d,(a<A?1.:-1.)*min(sin(min(abs(A-a),1.57))*r,9.));v=clamp((r-r0)/(R-r0),0.,1.);}
 else{d=min(H-abs(p.x),min(R-p.y,p.y-r0));v=clamp((p.y-r0)/(R-r0),0.,1.);float g=fract(p.y*.62-abs(p.x)*.45-t*1.5);ch=smoothstep(.0,.10,g)*smoothstep(.34,.20,g)*smoothstep(0.,.25,d);}
 if(d<0.)discard;float e=smoothstep(.085,.03,d),in_=smoothstep(.75,.0,d),m=n(p*2.3+vec2(0.,t*.35))*.6+n(p*6.1-t*.5)*.4,f=smoothstep(k+.015,k-.02,v),fr=smoothstep(.055,.0,abs(v-k))*step(.02,k)*step(k,.985),fl=smoothstep(.86,1.,k);
 float a=max(e*(.62+.38*k),max(in_*.17,f*(.07+.17*k)*(.25+1.5*m*m*1.6)));a=max(a,max(fr*.8,ch*(.18+.40*k)));a=max(a,.05);a+=fl*.09;vec3 q=c*(.85+1.2*e+1.5*fr+.7*f*m+1.0*fl)+vec3(.8,.55,.35)*(fr*.6+e*fl);gl_FragColor=vec4(q,clamp(a,0.,.95)*o);}`;
class Mark{constructor(){const g=this.g=new THREE.BufferGeometry(),ix=[];this.P=new THREE.BufferAttribute(new Float32Array(VN*3),3).setUsage(35048);this.Q=new THREE.BufferAttribute(new Float32Array(VN*2),2).setUsage(35048);g.setAttribute('position',this.P);g.setAttribute('q',this.Q);for(let j=0;j<NR;j++)for(let i=0;i<NA;i++){const a=j*(NA+1)+i,b=a+NA+1;ix.push(a,b,a+1,a+1,b,b+1)}g.setIndex(ix);
    this.u={t:W.t,k:{value:0},o:{value:0},R:{value:1},r0:{value:0},A:{value:4},H:{value:1},ty:{value:0},c:{value:new THREE.Color()}};this.m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:this.u,vertexShader:MATV,fragmentShader:MATF,transparent:true,depthWrite:false,side:2,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8}));this.m.frustumCulled=false;this.m.renderOrder=3;this.a=0;this.w=1}
  set(L,o){const u=this.u,c=this.o;u.k.value=clamp(o.k??1);u.c.value.setHex(o.c);this.w=o.w??1;const ty=o.H?1:0,A=o.A??4,r0=o.r0||0;if(c&&Math.abs(c.x-o.x)<.03&&Math.abs(c.z-o.z)<.03&&Math.abs(c.y-(o.yaw||0))<.008&&Math.abs(c.R-o.R)<.03&&c.r0===r0&&c.A===A&&c.ty===ty)return;
    this.o={x:o.x,z:o.z,y:o.yaw||0,R:o.R,r0,A,ty};u.R.value=o.R;u.r0.value=r0;u.A.value=A;u.H.value=o.H||1;u.ty.value=ty;const s=Math.sin(o.yaw||0),C=Math.cos(o.yaw||0),P=this.P.array,Q=this.Q.array,w=Math.min(Math.PI,A+.05);let n=0;
    for(let j=0;j<=NR;j++)for(let i=0;i<=NA;i++){let lx,lz;const v=j/NR,q=i/NA*2-1;if(ty){lx=q*o.H;lz=lerp(r0,o.R,v)}else{const a=q*w,r=lerp(r0,o.R,v);lx=Math.sin(a)*r;lz=Math.cos(a)*r}const x=o.x+lx*C+lz*s,z=o.z-lx*s+lz*C;P[n*3]=x;P[n*3+1]=L.h(x,z)+.07;P[n*3+2]=z;Q[n*2]=lx;Q[n*2+1]=lz;n++}
    this.P.needsUpdate=this.Q.needsUpdate=true}}
export class Tele{
  constructor(G){this.G=G;this.free=[];this.live=new Map;this.sc=null}
  // wołane co klatkę, dopóki znak ma być widoczny; potem sam gaśnie
  put(id,o){const L=this.G.level;if(this.sc!==L.scene)this.wipe(L);let m=this.live.get(id);if(!m){if(this.live.size>=30)return;m=this.free.pop()||new Mark;m.a=0;m.o=null;this.live.set(id,m);L.scene.add(m.m)}m.on=2;m.set(L,o)}
  wipe(L){for(const m of this.live.values()){m.m.removeFromParent();this.free.push(m)}this.live.clear();this.sc=L.scene}
  update(dt){if(this.sc&&this.sc!==this.G.level.scene)this.wipe(this.G.level);for(const[id,m]of this.live){m.a=clamp(m.a+(m.on>0?dt*9:-dt*6.5));m.on--;m.u.o.value=m.a*m.w;if(m.a<=0&&m.on<0){m.m.removeFromParent();this.live.delete(id);this.free.push(m)}}}}
let SQ=0;const mode=()=>S.opt.tele??1;
/* zwykłe potwory */
export function foeTele(G,e,d,qd){const o=+mode();if(!o||qd>26||G.level.lo&&0)return;const a=e.a,K=e.K,t=e.t,T=G.tele,strong=a.big||a.slam||K.elite||K.king||a.bm||a.ch&&K.elite||a.mh;if(o===2&&!strong)return;const id=(e.tid??='e'+ ++SQ),x=e.pos.x,z=e.pos.z,y=e.yaw,c=strong?HOT:AMB,w=strong?1:.7,sec=(R,A,k,q={})=>k<=1.04&&T.put(id,{x,z,yaw:y,R:e.r+R,A,k,c,w,...q}),line=(R,H,k,q={})=>k<=1.04&&T.put(id,{x,z,yaw:y,R,H,r0:e.r*.6,k,c,w,...q});
  if(a.tl)return a.tl(G,e,{T,id,x,z,y,d,qd,sec,line,c,w});if(a.fx){const D=t;if(a.fx==='scream')sec(6-e.r,4,t/.55,{c:HOT});else if(a.fx==='bones')sec(6.4-e.r,.95,t/1.07,{c:RED,w:1});else if(a.fx==='roots'){const n=e.zone>1?3:e.zone?2:1;for(let l=0;l<n;l++)if(D<1.05)T.put(id+l,{x,z,yaw:y+(n===1?0:(l-(n-1)/2)*.42),R:14.4,H:.8,r0:2.6,k:t/1,c:RED})}return}
  if(a.ch)return line(Math.min(K.spd*2.75+e.r,13),e.r+.7,t/.75);
  if(a.qm)return sec(a.rg,a.a,t/(a.w+a.f*.5));
  if(a.fb){if(t<2.1)T.put(id,{x,z,yaw:y,R:a.rg,A:.36,r0:e.r,k:t/.85,c:HOT,w:t<.85?1:.5});return}
  if(a.lp||a.bt){const sl=K.goo,W0=a.w||(a.bt?.34:sl?(K.big?.8:.6):K.king?.7:K.fly?.62:.55),f=a.f||(a.bt?.16:sl?(K.big?.7:.52):K.king?.8:K.fly?.62:.42);if(a.bt)return sec(1.5,.9,t/(W0+f*.6));if(t<W0){const l=clamp(d-.7,.5,a.ds||(K.king?13:K.fly?9:6.2));e.lx=x+Math.sin(y)*l;e.lz=z+Math.cos(y)*l}if(t<W0+f&&e.lx!==undefined)T.put(id,{x:e.lx,z:e.lz,R:e.r+(K.king?1.3:K.big?1.1:.8),k:t/(W0+f),c,w});return}
  if(a.bm)return T.put(id,{x,z,R:2.5,k:t/.95,c:TOX});
  const v=t/(a.d*(K.elite?1:lerp(1,.86,e.zone/2)));if(a.shot){if(a.shot==='arrow'||a.shot==='bolt'){if(v>a.h*.35&&v<a.h+.02)T.put(id,{x,z,yaw:y,R:Math.min(d+1.5,a.rg),H:.17,r0:e.r+.3,k:(v/a.h-.35)/.65,c,w:.6})}return}
  if(e.did&&!(a.mh&&v<a.h+.17*a.mh))return;sec(a.rg,a.mh?4:a.a,a.mh?Math.min(1,v/a.h):v/a.h)}
/* smuga ciosu bossa */
export const bossCut=(b,R,c,o={})=>{const h=o.h||2,p=b.pos.clone();p.y+=h;b.G.fx.slash(p,b.yaw+(o.yaw||0),b.r+R,o.A||1.4,c,{d:.34,...o})};
/* bossowie: te same liczby, z których liczą się trafienia */
export function bossTele(G,b){if(!+mode()||b.dead)return;const T=G.tele,x=b.pos.x,z=b.pos.z,y=b.yaw,at=(f,R,k,c=RED,s=0,n='')=>k<=1.03&&T.put('b'+n,{x:x+Math.sin(y)*f+Math.cos(y)*s,z:z+Math.cos(y)*f-Math.sin(y)*s,R,k,c}),sec=(R,A,k,c=HOT,n='')=>k<=1.03&&T.put('b'+n,{x,z,yaw:y,R:b.r+R,A,k,c}),line=(R,H,k,c=HOT,r0=b.r*.6,n='',yw=y)=>k<=1.03&&T.put('b'+n,{x,z,yaw:yw,R,H,r0,k,c}),p2=b.phase===2||b.isLich&&b.phase>1,s=b.state,n=b.n;
  // nowsi bossowie sami opisują swoje znaki
  if(b.tele)return b.tele(G,{T,at,sec,line,RED,HOT,AMB});
  if(b.isKowal){const t=b.t*(p2?1.14:1);if(s==='combo'){const q=[[1.35,.51],[1.10,.49],[1.55,.55]][n]||[1,1],k=t/q[0]/q[1];if(!b.did)n===2?at(3.9,2.4,k):sec(3.7,1.35,k)}
    else if(b.did&&!(s==='flail'));else if(s==='upper')sec(3.2,.75,t/1.45/.49);else if(s==='slam'){const k=t/2/.545;at(3.9,2.6,k);if(p2)line(13.4,1.4,k,RED,5.6,'2')}else if(s==='stomp')T.put('b',{x,z,R:3.7,k:t/.52,c:RED});else if(s==='fan'){const k=t/1.75/.545;at(3.8,2.2,k);const m=p2?7:5;for(let i=0;i<m;i++)line(15,.24,k,HOT,4.4,'f'+i,y+(i-(m-1)/2)*.21)}else if(s==='rage'&&b.t<2.9&&b.t>1.4)T.put('b',{x,z,R:6.5,k:(b.t-1.4)/1.5,c:RED})}
  else if(b.isLich||b.isMarz){const lv=b.lv||0,t=b.t*(b.phase>2?1.18+lv*.03:p2?1.14+lv*.03:1+lv*.03);if(s==='combo'){const q=[[1.25,.51],[1.0,.49],[1.05,.51]][n]||[1,1];if(!b.did)sec(3.9,1.35,t/q[0]/q[1])}
    else if(s==='over'){if(!b.did){const k=t/1.75/.545;sec(4,.6,k);for(const q of p2?[-.42,0,.42]:[0])line(16,1.1,k,RED,4.4,'l'+q,y+q)}}
    else if(s==='spin'){const v=t/1.9;if(v<.84)T.put('b',{x,z,R:b.r+4,k:Math.min(1,v/.26),c:HOT,w:v>.3?.6:1})}
    else if(s==='throw'){if(!b.did)line(18,1.9,t/1.35/.5,HOT)}
    else if(s==='van'){const T0=b.t*(p2?1.12:1);if(T0>.6&&!b.did)sec(3.9,1.4,(T0-.6)/.94)}
    else if(s==='reap'||s==='last'){const W=1.5+(s==='last'?.5:0);if(!b.did)T.put('b',{x,z,yaw:y,R:17,r0:4.5,A:b.reapA,k:b.t/W,c:RED})}
    else if((s==='rage'||s==='crown')&&!b.did)T.put('b',{x,z,R:5,k:b.t/(s==='rage'?1.9:2.2),c:RED})}
  else{const t=b.t*(p2?1.2:1);if(s==='combo'){const q=[[1.15,.5],[.95,.48],[1.3,.55]][n]||[1,1],k=t/q[0]/(q[1]-.02);if(!b.did)n===2?at(3.2,2.3,k):sec(3.3,1.4,k)}
    else if(s==='slam'){if(!b.did)at(3.4,2.4,t/1.75/.54)}else if(s==='kick'){if(!b.did)sec(1.9,.8,t/.95/.44)}
    else if(s==='charge'){if(t<1.05)line(19,b.r+.85,t/1.05)}else if(s==='hook'){const v=t/2.1;if(!b.did)line(17,.8,v/.5,AMB)}
    else if(s==='spin'){const v=t/3.1;if(v<.86)T.put('b',{x,z,R:b.r+3.3,k:Math.min(1,v/.2),c:HOT,w:v>.22?.6:1})}
    else if(s==='rage'&&b.t<.9)T.put('b',{x,z,R:6,k:b.t/.9,c:RED})}}
