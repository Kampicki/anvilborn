// Ruchy broni z Morza Bitew: rzut harpunem na linie, strzał z pistoletu i fala spod kotwicy
import {THREE,rnd,clamp,lerp,TAU} from './util.js';
import {sfxPlay as sfx} from './audio.js';
import {weaponB} from './models.js';
import {fireShot,wallHit} from './extra.js';
const V=THREE.Vector3,HM={},RG=new THREE.CylinderGeometry(1,1,1,5,1,true).rotateX(Math.PI/2).translate(0,0,.5);let RM;
const rope=()=>new THREE.Mesh(RG,RM??=new THREE.MeshStandardMaterial({color:0xb39a68,roughness:.95}));
const span=(m,a,b,w=.012)=>{m.position.copy(a);m.scale.set(w,w,Math.max(.01,a.distanceTo(b)));m.lookAt(b)};
/* przyciąganie liczy tylko gospodarz wyprawy: h() = dokąd */
export function drag(G,e,h){let t=0;const L=G.level;G.shots.push({m:{removeFromParent(){}},sea:1,up(dt){t+=dt;const a=h(),x=a.x-e.pos.x,z=a.z-e.pos.z,k=Math.hypot(x,z),m=1.25+e.r;if(e.dead||G.level!==L||k<m||t>.75)return true;const f=Math.min(k-m,22*dt)/k;e.pos.x+=x*f;e.pos.z+=z*f;e.vel.multiplyScalar(.6);return false}})}
/* o: p, dir, tier, own() = dłoń, dmg, poise, hit(e,x), end(), vis = cudzy rzut */
export function harpShot(G,o){if(!o.vis)G.net?.shot({kind:'harp',p:o.p,dir:o.dir,sp:36,tier:o.tier});const g=new THREE.Group(),w=(HM[o.tier]??=weaponB('harp',o.tier).mesh()).clone(),l=rope(),v=o.dir.clone().multiplyScalar(36),q=new V;w.position.z=-.95;g.add(w);g.position.copy(o.p);G.level.scene.add(g,l);let d=0,back=0,e0=null,t=0;
  const rm=()=>{g.removeFromParent();l.removeFromParent();o.end?.();return true},turn=()=>{if(back)return;back=1;t=0;sfx('chain')};
  return{m:g,sea:1,up(dt){t+=dt;const h=o.own();if(!back){const s=36*dt,n=Math.max(1,Math.ceil(s/.25));for(let i=0;i<n&&!back;i++){g.position.addScaledVector(v,dt/n);v.y-=5*dt/n;d+=s/n;const p=g.position;
        if(!o.vis)for(const e of[...G.enemies,...G.props]){if(e.dead||!e.hurt)continue;const top=e.isBoss?4.2:(e.hy||.6)*2.05,y=p.y-e.pos.y-(e.air||0);if(y<-.2||y>top||(e.pos.x-p.x)**2+(e.pos.z-p.z)**2>(e.r+.18)**2)continue;
          // siła idzie od tyłu wroga, więc odrzut ciągnie go do rzucającego
          const c=new V(h.x-e.pos.x,0,h.z-e.pos.z),L=c.length()||1;c.divideScalar(L);const big=e.isBoss||e.isProp||e.K?.root||e.K?.elite||e.K?.king||e.K?.big;const ok=e.hurt(o.dmg,{dir:c.clone().setY(.15).normalize(),from:big?h:e.pos.clone().addScaledVector(c,-1),poise:o.poise*(big?1.6:9),heavy:true,v:false,w:'pierce',bleed:.3,pull:big?0:1,stun:big?0:1.1});if(ok!==false){o.hit?.(e,o.dmg);G.hitMark(false);G.hitstop(.06);G.shake(.25);if(!big&&!e.dead){e0=e;if(!G.pup)drag(G,e,()=>o.own())}}turn();break}
        if(!back&&(d>15||p.y<G.level.h(p.x,p.z)+.04||!G.level.sea&&wallHit(G,p))){if(d<=15){sfx('thunk');G.fx.spark(p,v.clone().normalize().negate(),10,4)}turn()}}}
    else{q.copy(h).sub(g.position);const L=q.length(),s=Math.min(L,(16+t*40)*dt);
      if(e0){const x=h.x-e0.pos.x,z=h.z-e0.pos.z,k=Math.hypot(x,z),m=1.25+e0.r;if(e0.dead||k<m||t>.75)e0=null;if(e0)g.position.set(e0.pos.x,e0.pos.y+(e0.hy||.8),e0.pos.z)}
      if(!e0){g.position.addScaledVector(q.normalize(),s);if(L<.55||t>1.6)return rm()}}
    if(!back)g.lookAt(q.copy(g.position).add(v));else g.lookAt(q.copy(g.position).multiplyScalar(2).sub(h));span(l,h,g.position);if(d>60)return rm();return false}}}
/* strzał: błysk na panewce, ogień i kłąb dymu z lufy */
export function gunFx(G,p,d,hv){sfx('gun',hv?1:.8);G.fx.flash(p,0xffb050,hv?130:90,.12);G.fx.spark(p,d,hv?44:26,hv?13:10,0xffc060,.020,5,.45);for(let i=0;i<(hv?26:15);i++){const k=rnd(1,hv?5.5:4);G.fx.smoke.add(p.x+d.x*rnd(0,.4),p.y+d.y*rnd(0,.4),p.z+d.z*rnd(0,.4),d.x*k+rnd(-.5,.5),d.y*k+rnd(.1,.8),d.z*k+rnd(-.5,.5),rnd(.10,.20),rnd(.6,1.3),1.5,0xcfc8bc,.34)}for(let i=0;i<5;i++)G.fx.flames.add(p.x+d.x*i*.09,p.y+d.y*i*.09,p.z+d.z*i*.09,d.x*3,d.y*3,d.z*3,.20-.02*i,.12,.3)}
export function gunShot(G,P,p,d,tg,hv){const t=P.wtype.tier,one=(q,k,sp)=>G.shots.push(fireShot(G,{p,dir:q,sp,kind:'ball',c:0xffd090,tier:t,dmg:P.dmgRoll(k),poise:P.st.poise*(hv?.7:1.3),heavy:!hv,g:hv?3:1,crit:Math.random()<(P.st.wt.crit||.08),hit:(e,x)=>P.after(e,x),burn:P.st.aff.burn}));
  if(hv)for(let i=0;i<6;i++){const q=d.clone();q.x+=rnd(-.11,.11);q.y+=rnd(-.05,.07);q.z+=rnd(-.11,.11);one(q.normalize(),.30,44)}else one(d,1,58);
  gunFx(G,p.clone().addScaledVector(d,.12),d,hv);G.shake(hv?.45:.28);G.kick(hv?1.4:1);P.vel.x-=d.x*(hv?4.5:2);P.vel.z-=d.z*(hv?4.5:2)}
/* mocny cios kotwicą: grzywacz idzie przed siebie */
let WG,WM;const crest=()=>{WG??=(()=>{const nu=28,nv=12,P=[],C=[],I=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu*2-1,v=j/nv,e=Math.sqrt(Math.max(0,1-u*u)),h=1.25*e*(.86+.14*Math.sin(u*9+1)),a=v*2.35,x=u*(1.02+.05*Math.sin(v*7)),y=h*Math.sin(Math.min(a,1.75))*(a>1.75?1-.22*(a-1.75):1),z=-.62+.95*v*v+.30*Math.sin(a)*e-.42*u*u;P.push(x,y,z);const f=Math.min(1,Math.max(0,(v-.62)/.26)+Math.max(0,.12-v)*4+(Math.sin(u*31+v*9)>.72?.35:0));C.push(.03+.90*f,.34+.62*f+.10*v,.46+.52*f+.08*v)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i;I.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g})();WM??=new THREE.MeshStandardMaterial({vertexColors:true,side:2,transparent:true,opacity:.86,roughness:.12,metalness:.1,emissive:0x0a3038,emissiveIntensity:.5});const m=new THREE.Mesh(WG,WM);m.renderOrder=3;return m};
export function seaSwing(G,P,m){if(!m.sea)return;const f=new V(Math.sin(P.yaw),0,Math.cos(P.yaw));G.net?.shot({kind:'sea',p:P.pos,dir:f,sp:15,tier:0});seaWave(G,P.pos.clone(),f,P.st.dmg*.8,P.st.poise)}
// bez dm to sam widok cudzej fali
export function seaWave(G,P0,f,dm,ps){const done=new Set,L=G.level;let d=1.2,t=0,tk=0;sfx('splat');sfx('slam');G.shake(.5);
  const wv=crest();wv.position.copy(P0);wv.rotation.y=Math.atan2(f.x,f.z);wv.scale.setScalar(.01);L.scene.add(wv);G.shots.push({m:wv,sea:1,up(dt){t+=dt;tk-=dt;d+=dt*15;const x=P0.x+f.x*d,z=P0.z+f.z*d;if(d>10.5||G.level!==L){wv.removeFromParent();return true}const y=L.h(x,z),w=1.1+d*.12,k=Math.min(1,(d-1)/1.6)*Math.min(1,(10.6-d)/2.2);wv.position.set(x,y-.05,z);wv.scale.set(w*1.12,.15+k*.95,.7+.4*k);if(tk<0){tk=.028;for(let i=0;i<16;i++){const s=rnd(-1,1),c=1-Math.abs(s)*.6;G.fx.sparks.add(x+f.z*s*w,y+rnd(.05,.5)*c,z-f.x*s*w,f.x*rnd(3,8)+rnd(-.8,.8),rnd(2,6.5)*c,f.z*rnd(3,8)+rnd(-.8,.8),rnd(.03,.07),rnd(.4,.8),Math.random()<.55?0xe8fbff:0x4ac8d8,13,.25)}for(let i=0;i<3;i++){const s=rnd(-1,1);G.fx.smoke.add(x+f.z*s*w,y+rnd(.2,.8),z-f.x*s*w,f.x*3,rnd(.5,1.6),f.z*3,rnd(.18,.34),.55,1.3,0xbfe6ee,.30)}}
      if(dm)for(const e of[...G.enemies,...G.props]){if(e.dead||!e.hurt||done.has(e))continue;const a=(e.pos.x-P0.x)*f.x+(e.pos.z-P0.z)*f.z,b=Math.abs((e.pos.x-P0.x)*f.z-(e.pos.z-P0.z)*f.x);if(a<.3||a>d+e.r+.3||a<d-3||b>w+e.r)continue;done.add(e);if(e.hurt(dm,{dir:f.clone().setY(.25).normalize(),from:P0,poise:ps*1.4,heavy:true,w:'blunt',kd:1,sub:1})!==false)G.hitMark(false)}return false}})}
