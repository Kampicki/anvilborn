// Sanie z przynętą: pcha się je własnym ciałem po lodzie aż do przerębla, a cień spod tafli wychodzi po swoje
import {THREE,B,M,stdMat,rnd,TAU,clamp,lerp,smooth,damp} from './util.js';
import {limb,collide} from './world.js';
import {blk,sheet} from './kit.js';
import {ring} from './open.js';
import {shard} from './gkit.js';
import {S,mtl} from './data.js';
import {Enemy,KIND,Pickup} from './enemies.js';
import {sfxPlay as sfx} from './audio.js';
const V=THREE.Vector3,WLD=[.84,0,0,1],SKIN=[.34,.05,0,5.1],BN=[.45,0,0,5.3],R0=.95;
/* sanie: gięte płozy, deski, stos ryb pod siatką, latarnia na kiju */
const sledGeo=()=>{const b=new B(),W=[0x7a5a40,0x6a4c36,0x8a6848];
  for(const e of[-1,1]){let p=null;for(let i=0;i<=14;i++){const u=i/14,z=-1.25+u*2.6,y=.07+Math.pow(Math.max(0,u-.72)/.28,2)*.62,q=[e*.56,y,z-Math.pow(Math.max(0,u-.86)/.14,2)*.12];if(p){limb(b,W[1],p,q,.060,.060,WLD,8);limb(b,0x8a8f98,[p[0],p[1]-.055,p[2]],[q[0],q[1]-.055,q[2]],.022,.022,M.metal,5)}p=q}for(let i=0;i<4;i++)limb(b,W[2],[e*.56,.10,-1.0+i*.62],[e*.50,.42,-1.0+i*.62],.05,.045,WLD,7)}
  for(let i=0;i<9;i++)blk(b,W[i%3],1.24,.07,.25,[0,.45,-1.12+i*.27],[0,(i%2-.5)*.04,(i%3-1)*.015],WLD,.05,.02);
  for(const e of[-1,1]){limb(b,W[0],[e*.60,.66,-1.15],[e*.60,.66,1.02],.045,.045,WLD,7);for(let i=0;i<5;i++)limb(b,W[1],[e*.58,.44,-1.1+i*.52],[e*.60,.68,-1.1+i*.52],.035,.030,WLD,6)}
  limb(b,W[1],[-.50,.45,-1.18],[-.48,1.12,-1.46],.045,.040,WLD,8);limb(b,W[1],[.50,.45,-1.18],[.48,1.12,-1.46],.045,.040,WLD,8);limb(b,W[2],[-.58,1.12,-1.46],[.58,1.12,-1.46],.05,.05,WLD,8);for(let i=0;i<5;i++)b.tor(0xb09a70,.056,.014,[-.12+i*.06,1.12,-1.46],[0,Math.PI/2,0],M.cloth);
  // ryby: pękate, z ogonem i okiem
  const FC=[0x5f8fa0,0x8a9aa8,0xc07858,0x4f7488,0xa8b4bc];for(let i=0;i<17;i++){const a=i*2.4,L=i<8?0:i<14?1:2,r=[.38,.24,.06][L],x=Math.cos(a)*r,z=-.05+Math.sin(a)*r*1.9,y=.62+L*.21,w=a*1.3+.4,k=.34+.07*(i%3),t=(i%2-.5)*.4,s=Math.sin(w),c=Math.cos(w);b.sph(FC[i%5],[.105,.125,k],[x,y,z],[t,w,.2],[.22,.25,0,5.1],12);b.sph(0xe4e6e0,[.085,.085,k*.86],[x,y-.045,z],[t,w,.2],[.28,.1,0,0],10);const T=e=>[x-s*k*e,y+Math.sin(t)*k*e,z-c*k*e];for(const e of[-1,1])limb(b,FC[(i+3)%5],T(.92),[T(1.35)[0]+c*.09*e*.3,T(1.35)[1]+.12*e,T(1.35)[2]-s*.09*e*.3],.034,.012,[.3,.1,0,0],6);const o=T(-.72);for(const e of[-1,1])b.sph(0x0c0c10,.018,[o[0]+c*e*.075,o[1]+.03,o[2]-s*e*.075],[0,0,0],[.1,0,0,0],7)}
  // siatka
  for(let k=0;k<6;k++){let p=null;for(let i=0;i<=12;i++){const u=i/12*2-1,z=-.85+k*.33,q=[u*.60,.66+.40*Math.pow(Math.cos(u*1.45),.5)*(1-Math.abs(k-2.5)*.09),z+.16*u];if(p)limb(b,0xb8a274,p,q,.014,.014,M.cloth,4);p=q}}
  limb(b,W[1],[.50,.45,1.0],[.56,1.95,1.12],.042,.030,WLD,8);limb(b,W[1],[.56,1.90,1.12],[.18,2.02,1.20],.028,.020,WLD,7);b.cyl(0x3c3a3c,.10,.13,.05,[.18,1.62,1.20],[0,0,0],M.rust,10);b.cone(0x3c3a3c,.15,.13,[.18,1.92,1.20],[0,0,0],M.rust,10);b.sph(0xffb050,[.09,.12,.09],[.18,1.76,1.20],[0,0,0],[.4,0,2.4,0],10);limb(b,0x5a5048,[.18,1.98,1.20],[.18,2.02,1.20],.012,.012,M.rust,5);
  return b};
/* paszcza cienia: pionowo z wody, dwie szczęki, bursztynowe oczy; dn = dolna */
export const jaw=dn=>{const b=new B(),c=dn?0x2c4654:0x223a4a;
  sheet(b,c,(u,v)=>{const a=(u-.5)*Math.PI*1.08,t=v,w=1.42*Math.pow(1-Math.pow(t,2.6),.5)+.02,d=(dn?.92:1.10)*Math.pow(1-Math.pow(t,2.2),.5);return[Math.sin(a)*w*(1+.03*Math.sin(t*19)),t*3.5-.3,Math.cos(a)*d+.05+(1-t)*.12+.035*Math.sin(u*31)*Math.sin(t*3.1)]},26,20,SKIN);
  sheet(b,0x7c2c38,(u,v)=>{const a=(u-.5)*Math.PI*1.04,w=1.30*Math.pow(1-Math.pow(v,2.6),.5),d=.80*Math.pow(1-Math.pow(v,2.2),.5);return[Math.sin(a)*w,v*3.36-.3,Math.cos(a)*d*(.72+.05*Math.sin(v*34))]},18,16,[.25,0,.05,0]);
  for(let i=0;i<15;i++){const s=(i/14-.5)*2,t=Math.sqrt(Math.max(0,1-Math.abs(s)))*.93,w=1.36*Math.pow(1-Math.pow(t,2.6),.5)*(Math.sign(s)||0),l=.30+.26*(i%2)+(Math.abs(s)<.2?.14:0);b.cone(0xf0e6cc,.075,l,[w,t*3.4-.3,-.02-l*.40],[-Math.PI/2+.12,0,-w*.15],BN,9)}
  if(!dn){for(const e of[-1,1]){b.sph(0x101820,[.27,.31,.20],[e*.86,1.55,.80],[0,e*.7,0],SKIN,14);b.sph(0xffa828,[.19,.23,.15],[e*.92,1.56,.89],[0,e*.7,0],[.12,0,1.9,0],14);b.sph(0x050304,[.045,.18,.06],[e*.99,1.57,1.02],[0,e*.7,0],[.1,0,0,0],8);limb(b,c,[e*.62,2.05,.82],[e*1.12,1.20,.72],.13,.09,SKIN,9)}for(let i=0;i<6;i++)b.cone(0x48808c,.10+.03*(i%2),.62-.05*i,[0,.05+i*.50,1.18-.02*i*i],[1.0,0,0],[.3,.05,.12,0],8);for(let i=0;i<10;i++)for(const e of[-1,1])b.sph(0x5ce0d0,.035+.01*(i%3),[e*(1.30-.05*i),.05+i*.23,.50+.03*(i%2)],[0,0,0],[.2,0,1.6,0],7)}
  else for(let i=0;i<4;i++)for(const e of[-1,1])limb(b,0x7c98a0,[e*(.25+.15*i),2.6-.3*i,.60],[e*(.45+.22*i),2.9-.25*i,1.25],.028,.006,SKIN,6);
  return b};
let GS,GJ;
export function setup(G,l,q,mt){G.eelLoot=e=>{const L=G.L.wild,k=L?.seals?.find(a=>a.z===e.zone);if(k)loot(G,k,k.o,k.o.y)};G.eelIn=e=>{const L=G.L.wild,k=L?.seals?.find(a=>a.z===e.zone);if(k)hide(L,k)};const o=l.baits[q.z],y=l.h(o.sx,o.sz);GS??=sledGeo().geo();q.x=o.x;q.z0=o.z;q.X=o.sx;q.Z=o.sz;q.ya=Math.atan2(o.x-o.sx,o.z-o.sz);q.v=new V;q.o=o;q.st=0;q.tt=0;const m=q.m=new THREE.Mesh(GS,mt);m.castShadow=m.receiveShadow=true;m.position.set(q.X,y,q.Z);m.rotation.y=q.ya;l.scene.add(m);q.sr=ring(l.scene,q.X,y+.06,q.Z,1.9,0xffb050,.55);
  // latarnie i maszt z dzwonem przy przeręblu
  const b=new B(),Y=(x,z)=>l.h(x,z);for(let i=0;i<5;i++){const a=q.ya+Math.PI/2+i*Math.PI/4*1.0-Math.PI/2+.0,X=o.x+Math.sin(a+(i-2)*.12)*(o.r+1.0),Z=o.z+Math.cos(a+(i-2)*.12)*(o.r+1.0),H=i===2?3.1:1.25,yy=Y(X,Z);limb(b,0x5e4838,[X,yy-.3,Z],[X+.05,yy+H,Z],.075,.055,WLD,8);b.sph(0xe0eaf4,[.20,.09,.20],[X,yy+.03,Z],[0,0,0],[.85,0,0,0],9);if(i===2){limb(b,0x5e4838,[X,yy+H-.15,Z],[X-Math.sin(a)*1.1,yy+H+.1,Z-Math.cos(a)*1.1],.055,.04,WLD,7);const x=X-Math.sin(a)*1.0,z=Z-Math.cos(a)*1.0;b.sph(0xffb050,[.15,.19,.15],[x,yy+H-.42,z],[0,0,0],[.4,0,2.6,0],10);b.cone(0x3c3a3c,.22,.17,[x,yy+H-.16,z],[0,0,0],M.rust,10);b.cyl(0x3c3a3c,.16,.16,.05,[x,yy+H-.62,z],[0,0,0],M.rust,10)}else{b.sph(0xffb050,.07,[X+.05,yy+H+.06,Z],[0,0,0],[.4,0,2.2,0],8)}l.col.push({x:X,z:Z,r:.12,h:H})}
  q.p=b.mesh(mt);l.scene.add(q.p)}
/* lodowe zęby w paszczy: po jednej kępie na każdy przerębel */
export function bars(l,q,n,mt){const b=new B(),x=(q.i-(n-1)/2)*(n>1?2.5:0),k=n===1?5:3;for(let i=0;i<k;i++){const X=x+(i-(k-1)/2)*.85;shard(b,[X,-.3,(i%2)*.3],[(i-1)*.05,1,0],.36+.08*(i%2),3.5+.8*((i+q.i)%2),{sd:q.i*7+i+1,seg:6,c:0x8fd4e8});shard(b,[X+.4,7.2,.15+(i%2)*.2],[0,-1,0],.34,3.2+.6*(i%2),{sd:q.i*7+i+4,seg:6,c:0x8fd4e8})}const m=b.mesh(mt);m.position.set(l.gate.x,l.h(l.gate.x,l.gate.z),l.gate.z-1.5);l.scene.add(m);q.g=m}
const feed=(G,l,q,own)=>{q.st=2;q.tt=0;q.sr.visible=false;q.from=[q.X,q.Z];sfx('crack2',.7);const w=l.whale;if(w){w.x=q.o.x;w.z=q.o.z;w.a=q.ya;w.k=.9;w.l=4}if(own)G.net.bait?.(q.z,q.X,q.Z,q.ya,2)};
export function net(G,z,x,Z,a,st){const l=G.L.wild,q=l?.seals?.find(k=>k.z===z);if(!q?.m||q.st>1)return;q.nx=x;q.nz=Z;q.na=a;if(st===1&&!q.st)q.st=1;if(st===2){q.X=x;q.Z=Z;feed(G,l,q)}}
export function hide(l,q){q.st=3;if(q.m)q.m.visible=false;if(q.sr)q.sr.visible=false;if(q.e?.ring)q.e.ring.visible=false}
export function step(G,l,dt){const P=G.player;for(const q of l.seals||[]){if(!q.m||q.st===3)continue;const o=q.o,m=q.m;
    if(q.st<2){const dx=o.x-q.X,dz=o.z-q.Z,D=Math.hypot(dx,dz);
      if(G.pup){if(q.nx!==undefined){q.X=damp(q.X,q.nx,10,dt);q.Z=damp(q.Z,q.nz,10,dt);q.ya+=Math.atan2(Math.sin(q.na-q.ya),Math.cos(q.na-q.ya))*Math.min(1,dt*8)}}
      else{const who=P.dead||P.mount?[]:[P.pos];if(G.net?.peers)for(const k of G.net.peers.values())if(k.here&&k.pos&&!k.dead)who.push(k.pos);let on=0;
        for(const p of who){const X=q.X-p.x,Z=q.Z-p.z,d=Math.hypot(X,Z);if(d>R0+.62||d<1e-3)continue;let nx=X/d,nz=Z/d;const f=(nx*dx+nz*dz)/(D||1);if(p===P.pos){const s=Math.hypot(P.vel.x,P.vel.z);if(s<.3||P.vel.x*X+P.vel.z*Z<=0)continue}
          // sanie same ustawiają się w stronę przerębla, gdy pcha się mniej więcej tam
          if(f>-.2){const k=.55*smooth(-.2,.5,f);nx=lerp(nx,dx/D,k);nz=lerp(nz,dz/D,k);const n=Math.hypot(nx,nz)||1;nx/=n;nz/=n}q.v.x+=nx*dt*17;q.v.z+=nz*dt*17;on=1}
        const sp=Math.hypot(q.v.x,q.v.z),ic=l.ice?.(q.X,q.Z)||0,fr=ic===2?1.4:ic===1?2.6:4.2;if(sp>3.3)q.v.multiplyScalar(3.3/sp);q.v.multiplyScalar(Math.exp(-fr*dt*(on?.6:1)));
        if(sp>.04){const p=q.t0??=new V;p.set(q.X+q.v.x*dt,0,q.Z+q.v.z*dt);collide(l,p,R0*.86);l.bound(p,R0*.8);if(!l.hole?.(p.x,p.z)||Math.hypot(o.x-p.x,o.z-p.z)<o.r){q.X=p.x;q.Z=p.z}else q.v.multiplyScalar(-.3);const a=Math.atan2(q.v.x,q.v.z);if(sp>.35)q.ya+=Math.atan2(Math.sin(a-q.ya),Math.cos(a-q.ya))*Math.min(1,dt*1.8)}
        if(on&&!q.st){q.st=1;ambush(G,l,q)}
        if((q.nt=(q.nt||0)-dt)<0&&(sp>.05||q.mv)){q.nt=.1;q.mv=sp>.05;G.net.bait?.(q.z,q.X,q.Z,q.ya,q.st)}
        if(D<o.r+.55)feed(G,l,q,1)}
      // gracz nie wchodzi w sanie
      {const X=P.pos.x-q.X,Z=P.pos.z-q.Z,d=Math.hypot(X,Z),R=R0+.36;if(d<R&&!P.mount&&P.state!=='roll'){const k=d>.01?R/d:0;if(k){P.pos.x=q.X+X*k;P.pos.z=q.Z+Z*k}else P.pos.x+=R;l.bound(P.pos,.38)}}
      const vx=(q.X-(q.lx??q.X))/Math.max(dt,.001),vz=(q.Z-(q.lz??q.Z))/Math.max(dt,.001),s=Math.min(4,Math.hypot(vx,vz));q.lx=q.X;q.lz=q.Z;q.w=(q.w||0)+s*dt;const y=l.h(q.X,q.Z),S1=Math.sin(q.ya),C1=Math.cos(q.ya);m.position.set(q.X,y+.02*Math.abs(Math.sin(q.w*5))*Math.min(1,s),q.Z);m.rotation.set(damp(m.rotation.x,(l.h(q.X-S1,q.Z-C1)-l.h(q.X+S1,q.Z+C1))*.5,6,dt),q.ya,Math.sin(q.w*3.1)*.018*Math.min(1,s),'YXZ');q.sr.position.set(q.X,y+.07,q.Z);
      if(s>.5&&Math.hypot(P.pos.x-q.X,P.pos.z-q.Z)<30){if((q.sn=(q.sn||0)-dt*s)<0){q.sn=1.5;sfx('creak',.35)}if(Math.random()<dt*16)for(const e of[-1,1])G.fx.sparks.add(q.X+C1*.56*e-S1*1.1,y+.05,q.Z-S1*.56*e-C1*1.1,rnd(-.6,.6),rnd(.3,1.3),rnd(-.6,.6),rnd(.012,.03),.6,0xd8ecf6,6,0)}
    }else{const t0=q.tt;q.tt+=dt;const t=q.tt,y=o.y,near=Math.hypot(P.pos.x-o.x,P.pos.z-o.z)<45,at=k=>t0<k&&t>=k;
      // sanie zjeżdżają przodem do wody
      const k=smooth(0,.75,t);m.position.set(lerp(q.from[0],o.x,k),lerp(l.h(...q.from),y-.55-1.1*smooth(.7,1.5,t),k*k),lerp(q.from[1],o.z,k));m.rotation.set(.75*k,q.ya,.12*Math.sin(t*5)*k,'YXZ');if(at(.45)&&near){sfx('splash2');burst(G,o,y,26,4)}
      if(at(1.15)){GJ??=[jaw(0).geo(),jaw(1).geo()];const g=q.j=new THREE.Group,mt=q.jm=stdMat({side:2,detail:3});q.jw=GJ.map((e,i)=>{const z=new THREE.Mesh(e,mt),h=new THREE.Group;z.castShadow=true;if(i)z.rotation.y=Math.PI;h.add(z);g.add(h);return h});g.rotation.y=q.ya+Math.PI/2;g.position.set(o.x,y-5,o.z);l.scene.add(g);if(near){sfx('dragon');G.shake(.5)}}
      if(q.j){const u=t-1.15,up=u<.55?1-Math.pow(1-u/.55,3):u<1.15?1:1-Math.pow(smooth(1.15,2.2,u),1.6),op=u<.62?.62*smooth(0,.4,u):.62*Math.pow(1-clamp((u-.62)/.13),2);q.j.position.y=y-5.2+up*4.7+.05*Math.sin(u*9);q.jw[0].rotation.x=op;q.jw[1].rotation.x=-op;q.j.rotation.z=.09*Math.sin(u*3.2);q.j.scale.setScalar(o.r/2.6);if(u<.62)m.position.y=Math.max(m.position.y,q.j.position.y+1.2*up);else m.visible=false;
        if(u-dt<.1&&u>=.1&&near){sfx('splash2',.7);burst(G,o,y,60,7)}if(u-dt<.74&&u>=.74&&near){sfx('bone');sfx('slam',.8);G.shake(.9);burst(G,o,y+2,34,5)}if(u-dt<1.7&&u>=1.7&&near){sfx('splash2',.6);burst(G,o,y,60,6)}
        if(u>=2.25){l.scene.remove(q.j);q.jm.dispose();q.j=null;hide(l,q);if(!q.done)eel(G,l,q,o,y)}}}}}
const burst=(G,o,y,n,v)=>{for(let i=0;i<n;i++){const a=rnd(TAU),r=rnd(o.r*.9);G.fx.sparks.add(o.x+Math.cos(a)*r,y+.1,o.z+Math.sin(a)*r,Math.cos(a)*rnd(.4,2.2),rnd(v*.4,v),Math.sin(a)*rnd(.4,2.2),rnd(.03,.07),1.3,0xb8e4f0,11,0)}G.fx.dust(o.x,y+.4,o.z,14,1.4,0xcfe8f0,4)};
// pierwszy ruch sań budzi to, co mniejsze pod lodem
const ambush=(G,l,q)=>{if(q.am)return;q.am=1;const id={},n=Math.min(3,1+(q.z?1:0)+(S.runs>1?1:0));for(let i=0;i<n;i++)setTimeout(()=>{if(G.level!==l||G.pup||q.st>2||!KIND.minog)return;const a=q.ya+(i-1)*.9,x=q.o.x-Math.sin(a)*(q.o.r+1.4),z=q.o.z-Math.cos(a)*(q.o.r+1.4),e=new Enemy(G,'minog',x,z,q.z,id,{});e.wake?.();G.enemies.push(e);G.fx.dust(x,l.h(x,z)+.2,z,8,.9,0xcfe8f0,3);sfx('splash2')},700+i*650)};
/* przynęta zjedzona, ale to nie koniec: ktoś wychodzi po resztę. Pieczęć puszcza dopiero po jej śmierci */
// trzy olbrzymy w losowej kolejności: przy każdych saniach w wyprawie wychodzi inny
export const GIG=['wegorz','wrak','zabn'],who=(G,z)=>GIG[((G.run?.sd||1)%6<3?[0,1,2]:[0,2,1])[(z+(G.run?.sd||1)%3)%3]];
const eel=(G,l,q,o,y)=>{const K=who(G,q.z);if(!KIND[K]){loot(G,q,o,y);return G.sealDown(q.z)}if(G.pup||G.enemies.some(e=>e.wd&&e.zone===q.z))return;setTimeout(()=>{if(G.L.wild!==l||q.done||G.pup||!G.level.wild)return;const a=Math.atan2(G.player.pos.x-o.x,G.player.pos.z-o.z),e=new Enemy(G,K,o.x,o.z,q.z,{},{yaw:a});e.wd=1;e.yaw=a;G.enemies.push(e);e.wake()},1100)};
const loot=(G,q,o,y)=>{const P=G.player.pos,a=Math.atan2(P.x-o.x,P.z-o.z),p=new V(o.x+Math.sin(a)*(o.r+1.4),y+.8,o.z+Math.cos(a)*(o.r+1.4));for(const[k,n]of[['shard',4],['ore10',4],...(q.z?[['ore11',q.z]]:[]),['ore4',2],['oil',3],['fscale',2]])for(let i=0;i<n;i++)G.picks.push(new Pickup(G,k,1,p));for(let i=0;i<8;i++)G.picks.push(new Pickup(G,'spark',Math.round((4+q.z*2)*G.sparkK()),p))};
