// Welmir, późne fazy: Wyrok królów (trzy pasy), Podzwonne (fale od dzwonów), Żniwo (wielki wycinek) i lodowa korona.
// Losy ataku siedzą w b.xd2 (do 12 liczb), które wysyła gospodarz, więc w drużynie każdy widzi to samo
import {THREE,B,M,stdMat,clamp,lerp,smooth,rnd,pick,TAU} from './util.js';
import {S} from './data.js';
import {ghostKing} from './bossy_lich.js';
import {sfxPlay as sfx} from './audio.js';
import {RED,HOT} from './tele.js';
const V=THREE.Vector3,UPV=new V(0,1,0);
export const ICE=0x86c4ff,SOUL2=0x52f0dc;
export const REAP={r0:4.5,R:17,T:1.5};
/* korona z lodu: wyrasta w trzeciej fazie */
export function iceCrown(r){const b=new B(),IM=k=>[.08,.05,k,0];for(let i=0;i<13;i++){const a=i/13*TAU,k=i===0?2.1:i%2?.95:1.5,x=Math.sin(a),z=Math.cos(a),h=.125*k,t=.30+.10*(i%3);b.put(new THREE.CylinderGeometry(.001,.0175+.004*(k>1.4),h,5),[0x2f78c8,0x5aa4e6,0x3f8ad8][i%3],[x*(.108+h*.13),.225+h*.46,z*(.126+h*.13)],[z*t,a,-x*t],[1,1,1],IM(i%2?.10:.22));if(k>1.2)for(const e of[-1,1])b.put(new THREE.CylinderGeometry(.001,.0095,h*.5,4),0x7cc0f2,[x*(.112+h*.05)+z*e*.016,.222+h*.22,z*(.130+h*.05)-x*e*.016],[z*(t+.18)+x*e*.2,a,-x*(t+.18)+z*e*-.2],[1,1,1],IM(.12))}
  for(let i=0;i<9;i++){const a=(i+.5)/9*TAU;b.put(new THREE.OctahedronGeometry(.019),0x4a96e0,[Math.sin(a)*.112,.202,Math.cos(a)*.132],[a,a*2,0],[1,1.6,1],IM(.25))}
  // jasne rdzenie w trzech największych soplach
  for(const i of[0,4,8]){const a=i/13*TAU,k=i?1.4:2.1,h=.125*k,x=Math.sin(a),z=Math.cos(a),t=.30+.10*(i%3);b.put(new THREE.CylinderGeometry(.0004,.0062,h*1.02,4),0x9ad8ff,[x*(.108+h*.135),.226+h*.48,z*(.126+h*.135)+.006],[z*t,a,-x*t],[1,1,1],[.1,0,1.5,0])}
  const m=new THREE.Mesh(b.geo(),stdMat());m.scale.setScalar(.001);m.visible=false;r.j.hd.add(m);r.own.push(m.geometry);r.ice=m;return m}
/* widmowy król: płaszcz, korona i miecz wysunięty do przodu */
let KG,KM,KZ;const kingGeo=()=>KG??=ghostKing().geo();
// widmo: mocniejsze cieniowanie, a pod nim zapis samej głębi, żeby nie prześwitywały warstwy w środku
const kingMat=()=>{if(KM)return KM;KM=stdMat({ghost:1,transparent:true,depthWrite:false,side:2});const f=KM.onBeforeCompile;KM.onBeforeCompile=(q,r)=>{f(q,r);q.fragmentShader=q.fragmentShader.replace('outgoingLight*.10','outgoingLight*.85+diffuseColor.rgb*vec3(.10,.19,.22)').replace('clamp((.20+.85*gf)*(.30+1.1*gn),0.,1.)*1.25','clamp((.42+.62*gf)*(.55+.75*gn),0.,.94)*smoothstep(-.1,1.1,vLy)')
  .replace('#include <common>','#include <common>\nvarying float vLy;');q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying float vLy;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLy=position.y;')};KM.customProgramCacheKey=()=>'krol';KZ=new THREE.MeshBasicMaterial({colorWrite:false,transparent:true,side:2});return KM};
export function kingRun(G,o){const m=new THREE.Mesh(kingGeo(),kingMat()),dz=new THREE.Mesh(m.geometry,KZ),L=G.level,s=Math.sin(o.a),c=Math.cos(o.a),LN=46,x0=o.x-s*LN/2,z0=o.z-c*LN/2,id='kg'+o.i,H=1.45;m.scale.setScalar(1.75);m.rotation.y=o.a;m.visible=false;m.renderOrder=4;dz.renderOrder=3.9;m.add(dz);L.scene.add(m);let t=0,hit=0,w=0;const T=o.T,sp=44;
  return{m,up(dt){t+=dt;if(t<T){G.tele.put(id,{x:x0,z:z0,yaw:o.a,R:LN,H,r0:.1,k:t/T,c:RED,w:.75+.25*clamp(t/T)});const q=t/T;m.visible=q>.25;m.position.set(x0-s*2,.1+.12*Math.sin(t*6+o.i),z0-c*2);return false}
    if(!w){w=1;sfx('wail',.7);sfx('whoosh',1);G.shake(.25)}const f=(t-T)*sp,x=x0+s*f,z=z0+c*f;m.position.set(x,.1,z);G.tele.put(id,{x:x0,z:z0,yaw:o.a,R:LN,H,r0:Math.min(LN-1,f),k:1,c:RED,w:.6});
    for(let i=dt*150;i>0;i--){if(i<1&&Math.random()>i)break;G.fx.sparks.add(x+rnd(-.9,.9),rnd(.2,3.4),z+rnd(-.9,.9),s*rnd(4,14),rnd(-.4,1),c*rnd(4,14),rnd(.02,.045),rnd(.3,.7),0x8adcff,0,1.4)}if(Math.random()<dt*30)G.fx.dust(x,0,z,1,.7,0x8aa4b0,1.5);
    const P=G.player,dx=P.pos.x-x,dz=P.pos.z-z,al=dx*s+dz*c,pe=Math.abs(dx*c-dz*s);if(!hit&&pe<H+.15&&al<2.4&&al>-1.6-sp*dt&&P.inv<=0){const h=P.hit(o.dmg,new V(x-s*2,0,z-c*2),{big:1,kb:10,up:3,unblock:1});if(h!=='miss')hit=1}
    if(f>LN){m.removeFromParent();return true}return false}}}
/* pas na ziemi dokładnie tam, gdzie fala rani: stała szerokość niezależnie od promienia */
export const waveMark=(G,id,x,z,r)=>r>1.4&&G.tele.put(id,{x,z,R:r+.32,r0:r-.42,k:1,c:RED,w:.85});
/* dzwony nad salą biją po kolei, od każdego idzie fala po ziemi; dzwon leżący na posadzce milczy */
export function knell(G,o){const L=G.level,g=new THREE.Group();let t=0,n=0;L.scene.add(g);const live=[];
  return{m:g,up(dt){t+=dt;if(n<o.n){const l=L.loads?.[(o.i0+n*o.d+30)%(L.loads?.length||1)],T=1.0+n*1.1,near=clamp((t-T+.8)/.8);if(l&&near>0&&(l.st===0||l.st===3)){l.sw=near;G.tele.put('kn'+n%2,{x:l.x,z:l.z,R:1.6,k:near,c:RED});if(Math.random()<dt*50){const a=rnd(TAU);G.fx.sparks.add(l.x+Math.sin(a)*1.2,(l.y||8)+.3,l.z+Math.cos(a)*1.2,0,-rnd(3,9),0,.03,.9,ICE,3,.2)}}
      if(t>=T){n++;if(l&&(l.st===0||l.st===3)){sfx('bell');sfx('zap');G.shake(.45);L.gl.value=1.5;G.fx.flash(new V(l.x,2.4,l.z),ICE,150,.4);G.fx.crack(l.x,l.z,2.4,ICE,1);let hit=0;const wi='kw'+n;G.fx.wave(l.x,l.z,36,o.sp,ICE,{th:.03,tick:w=>{waveMark(G,wi,l.x,l.z,w.r);const P=G.player,d=Math.hypot(P.pos.x-l.x,P.pos.z-l.z);if(!hit&&w.r>1.7&&Math.abs(d-w.r)<.5&&P.inv<=0){hit=1;P.hit(o.dmg,new V(l.x,0,l.z),{big:1,unblock:1})}for(let i=0;i<3;i++){const a=rnd(TAU),x=l.x+Math.cos(a)*w.r,z=l.z+Math.sin(a)*w.r;if(Math.hypot(x,z)<L.R)G.fx.sparks.add(x,.1,z,0,rnd(.6,3),0,.026,.6,ICE,-1,.6)}}})}}}
    else if(t>1.2+o.n*1.1){for(const l of L.loads||[])l.sw=0;g.removeFromParent();return true}return false}}}
/* skutek Żniwa: lodowe ostrza wyrastają łukiem w całym wycinku */
export function reapFx(G,b,A){const x=b.pos.x,z=b.pos.z,y=b.yaw,L=G.level;sfx('whoosh',1);sfx('slam');sfx('shim2');G.shake(.9);
  for(const[R,w]of[[17,.9],[12.5,1.5],[8.2,2.1]])G.fx.slash(new V(x,w,z),y,R,Math.min(A,2.6),ICE,{d:.46,tl:rnd(-.03,.03)});
  for(let i=0;i<150;i++){const a=y+rnd(-A,A),r=rnd(REAP.r0,REAP.R),X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;if(Math.hypot(X,Z)>L.R)continue;G.fx.sparks.add(X,rnd(.1,.5),Z,Math.cos(a)*rnd(2,9),rnd(1,6),-Math.sin(a)*rnd(2,9),rnd(.02,.05),rnd(.4,1),i%3?ICE:0xe0f4ff,6,.6);if(i%6===0)G.fx.dust(X,0,Z,1,1.1,0xa8c4dc,2)}
  for(let i=0;i<4;i++){const a=y+lerp(-A,A,(i+.5)/4)*.85,r=7+i%2*5,X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;if(Math.hypot(X,Z)<L.R-1)G.fx.crack(X,Z,2.8,ICE,.9)}G.fx.flash(new V(x+Math.sin(y)*8,2,z+Math.cos(y)*8),ICE,240,.4)}
