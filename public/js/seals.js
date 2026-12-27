// Zadanie przed bossem: w dolinie bramę Rzeźni trzymają łańcuchy nadzorców, w katakumbach grób zamykają pieczęcie zniczy
import {THREE,B,M,stdMat,rnd,rng,TAU,clamp} from './util.js';
import {W,fire,limb} from './world.js';
import {blk} from './kit.js';
import {ring} from './open.js';
import {S,mtl} from './data.js';
import {Enemy,KIND,Pickup} from './enemies.js';
import {buildHog} from './models.js';import {nadzKit} from './ludki.js';
import {sfxPlay as sfx} from './audio.js';
import * as BT from './bait.js';
const V=THREE.Vector3;
/* nadzorca: mniejszy wieprz z kółkiem kluczy i łańcuchem bramy na piersi */
const buildNad=()=>{const r=buildHog();r.scale=.70;r.mat.color.setHex(0xb8a89c);for(const m of new Set(r.skins.map(q=>q.material)))if(m!==r.mat)m.color?.multiply(new THREE.Color(.78,.62,.56));const b=new B();for(let i=0;i<15;i++){const t=i/14,a=-1+t*2;b.tor(0x6a5f54,.062,.020,[a*.40,.56-.62*t,.40+.16*Math.cos(a*1.5)],[.3,i%2*1.4,.9],M.rust)}b.tor(0x9a7a3a,.13,.018,[.44,-.10,.42],[0,.4,0],M.metal);for(let i=0;i<4;i++)b.box(0x9a7a3a,.03,.17,.02,[.38+i*.04,-.27,.45],[0,0,(i-1.5)*.22],M.metal);const m=new THREE.Mesh(b.geo(),r.mat);m.castShadow=true;r.j.t.add(m);(r.own??=[]).push(m.geometry);return nadzKit(r)};
KIND.nadz={n:'Nadzorca Rzeźni',mk:buildNad,hp:175,dmg:20,spd:3.0,r:.80,poise:80,base:'hog',sp:16,elite:1,near:3,drop:[['ore',1],['ore',1],['ore2',1],['hide',1],['hide',1],['fang',1],['fang',.6],['coal',1],['shard',1]],atk:[{c:'slashR',d:1.45,h:.5,rg:2.5,a:1.25,lg:4,big:1,nx:'slashL'},{c:'over',d:1.7,h:.55,rg:2.8,a:.7,lg:5,m:1.3,big:1,slam:1},{ch:1,rg:13,mn:4.5}],snd:'grunt'};
const needZ=wp=>wp===3?[2]:wp===2?[1,2]:[0,1,2],TXT=[{t:'warden',n:'Nadzorca: trzyma łańcuch bramy',g:'Pokonaj nadzorców, żeby zerwać łańcuchy bramy',k:'Brama Rzeźni skuta łańcuchami: zostało',ok:'Łańcuch pękł',ok2:'Brama Rzeźni stoi otworem'},null,{t:'znicz',n:'Znicz: gasi pieczęć na wrotach',g:'Zapal znicze królów, żeby zgasić pieczęcie na wrotach',k:'Wrota trzymają pieczęcie: zostało',ok:'Znicz zapłonął',ok2:'Wrota Sali bez Grobu stoją otworem'},{t:'bait',n:'Przerębel: nakarm cień',g:'Dopchnij sanie z przynętą do przerębli',k:'Paszczę trzyma lód: zostało',ok:'Cień się najadł',ok2:'Paszcza Lewiatana stoi otworem'},{t:'bell',n:'Dzwon: jego strażnik trzyma przejście',g:'Pokonaj strażników trzech dzwonów',k:'Tron zamykają dzwony: zostało',ok:'Dzwon bije',ok2:'Droga na Tron Nieba stoi otworem'},{t:'warden',n:'Kapitan: ma lont do wielkiego działa',g:'Pokonaj kapitanów trzech flot',k:'Lont ma kapitan. Zostało kapitanów:',ok:'Lont jest twój',ok2:'Działo na okręt flagowy nabite'}];
export function install(G){
  const left=()=>G.L.wild?.seals?.filter(q=>!q.done).length||0,goal=()=>{const l=G.L.wild,T=TXT[S.map];if(!l?.seals||!T)return;const n=l.seals.length,d=n-left();G.ui.goal(d<n?`${T.g}: ${d} z ${n}`:T.ok2)};G.sealLeft=left;
  // co stoi na drodze do bossa; pusty napis: wrota otwarte
  G.gateLock=()=>S.map===1?S.bossM?'':'Wrota są zapieczętowane: pokonaj Asteriona w Marmurowym Kręgu':left()?`${TXT[S.map].k} ${left()}`:'';
  G.sealInit=(l,wp)=>{l.seals=null;const m=S.map;if(m===1||l.lo||!TXT[m]||m===3&&!l.baits)return;const R=rng((G.run?.sd||1)*7+31),mt=stdMat({detail:3});l.seals=needZ(wp).map((z,i)=>({z,i,done:0}));const gx=l.gate.x,gz=l.gate.z,gy=l.h(gx,gz-1.2);
    const free=(x,z,r)=>!l.col.some(c=>Math.hypot(c.x-x,c.z-z)<c.r+r);
    for(const q of l.seals){let x=0,z=0;if(m===3)BT.setup(G,l,q,mt);if(m>3){const o=l['b'+q.z];x=o.x;z=o.zz}else
      if(m===0){const u=[.28,.64,.925][q.z],p=l.pt(Math.round(u*150));for(let t=0;t<40;t++){const s=R()<.5?-1:1,o=1.5+t*.12;x=p.x+s*o*R();z=p.z+(R()-.5)*(2+t*.3);if(free(x,z,1.1))break}}
      else if(m===3){x=q.o.x;z=q.o.z}
      else{const r=l.main[[3,5,9][q.z]];let ok=0;for(const[a,c]of[[-.34,.0],[.34,.0],[-.33,-.28],[.33,-.28],[-.33,.28],[.33,.28],[-.18,-.3],[.18,-.3],[-.18,.3],[.18,.3],[0,.2]]){x=r.cx+a*r.w;z=r.cz+c*r.d;if(free(x,z,1.3)&&l.pathAt(x,z)[0]>1.6){ok=1;break}}if(!ok){x=r.cx;z=r.cz}}
      q.x=x;q.y=l.h(x,z);const e=q.e={t:TXT[m].t,n:TXT[m].n.split(':')[0],x,z:z,y:q.y,u:l.pathAt(x,z)[1],known:m===4?0:1,zone:q.z,sz:q.z};q.z0=z;l.poi.push(e);
      if(m===2){// misa na cokole, zimna, dopóki strażnicy nie padną
        const b=new B();blk(b,0x5a6468,1.5,.3,1.5,[0,.12,0]);blk(b,0x667074,.95,.9,.95,[0,.7,0]);blk(b,0x5a6468,1.2,.18,1.2,[0,1.22,0]);b.half(0x3a4040,[.72,-.46,.72],[0,1.72,0],[0,0,0],M.rust,18);b.tor(0x8a7340,.72,.045,[0,1.72,0],[Math.PI/2,0,0],M.metal);for(let i=0;i<5;i++)b.cone(0x8a7340,.06,.34,[Math.sin(i*TAU/5)*.70,1.92,Math.cos(i*TAU/5)*.70],[0,0,0],M.metal,5);const k=b.mesh(mt);k.position.set(x,q.y,z);l.scene.add(k);l.col.push({x,z,r:.85,h:2});e.ring=ring(l.scene,x,q.y+.06,z,2.5,0x48f0dc,.55);const f=q.f=fire(1.7,0x48c8e8);f.position.set(x,q.y+1.66,z);f.visible=false;l.scene.add(f);
        G.use.push({x,z,r:2.6,t:'Zapal znicz: strażnicy się przebudzą',y:2,if:()=>!e.done&&!e.on&&!G.fighting,act:()=>G.pup?G.net.trial(l.poi.indexOf(e)):G.trialGo(e)})}
      // ślad na wrotach
      if(m===3){e.ring=ring(l.scene,x,q.y+.10,z,q.o.r+1.1,0xffb050,.6);BT.bars(l,q,l.seals.length,mt)}
      else if(m>3)l.shut(q.z);
      else if(m===0){const g=q.g=new THREE.Group(),b=new B(),n=l.seals.length,k=i=>({0:[-3.2,1.1,3.2,6.4],1:[-3.2,6.4,3.2,1.1],2:[-3.3,3.8,3.3,3.8]})[i];const[a0,h0,a1,h1]=k(n===1?2:q.i),L=Math.hypot(a1-a0,h1-h0),N=Math.round(L/.36);for(let i=0;i<=N;i++){const t=i/N;b.tor(0x7a6c5e,.24,.075,[a0+(a1-a0)*t,h0+(h1-h0)*t-Math.sin(t*Math.PI)*.35,q.i*.16],[i%2*Math.PI/2,0,Math.atan2(h1-h0,a1-a0)],M.rust,TAU,[1.35,1,1])}const cx=(a0+a1)/2+(q.i-1)*.9*(n>1?1:0),cy=(h0+h1)/2-.45+(q.i===0?-.55:q.i===1?.55:0);blk(b,0x4a423c,.85,.95,.34,[cx,cy,.25+q.i*.16],[0,0,0],M.rust,.12,.02);b.tor(0x6a5f54,.30,.07,[cx,cy+.5,.25+q.i*.16],[0,0,0],M.rust,Math.PI);b.sph(0x0a0706,[.10,.10,.04],[cx,cy,.44+q.i*.16],[0,0,0],M.cloth,8);g.add(b.mesh(mt));g.position.set(gx,gy,gz-1.55);l.scene.add(g)}
      else{const n=l.seals.length,d=q.g=ring(l.scene,gx+(q.i-(n-1)/2)*(n>1?1.75:0),gy+2.6+(q.i===1&&n===3?.9:0),gz-1.25,1.05,0xff4a2a,1);d.rotation.x=Math.PI/2}}
    if(m===3){const t0=l.tick;l.tick=(dt,g)=>{t0(dt,g);BT.step(G,l,dt)}}
    setTimeout(()=>{if(G.level===l)goal()},4200)};
  G.baitNet=(...a)=>{if(S.map===3)BT.net(G,...a)};
  // potwory wystawia gospodarz wyprawy
  G.mkWard=l=>{if(l.seals&&S.map>3)for(const q of l.seals)if(!q.done&&!q.w){const e=q.w=new Enemy(G,S.map===5?'kapitan':'stroz',q.x,q.z0,q.z,{},{});e.wd=1;e.yaw=0;G.enemies.push(e)}if(!l.seals||S.map)return;for(const q of l.seals){if(q.done||q.w)continue;const id={},e=q.w=new Enemy(G,'nadz',q.x,q.z0,q.z,id,{});e.wd=1;e.yaw=0;G.enemies.push(e);if(S.runs>1)for(let i=0;i<(q.z?2:1);i++)G.enemies.push(new Enemy(G,'imp',q.x+(i?1.9:-1.9),q.z0+1.2,q.z,id,{}))}};
  G.sealDown=(z,mute)=>{const l=G.L.wild,q=l?.seals?.find(k=>k.z===z);if(!q||q.done)return;q.done=1;q.e.done=1;const T=TXT[S.map],near=G.player.pos.distanceTo(new V(l.gate.x,G.player.pos.y,l.gate.z))<60;
    if(S.map===0){const m=q.g.children[0];if(near&&!mute){const p=q.g.position;for(let i=0;i<30;i++)G.fx.spark(new V(p.x+rnd(-3,3),p.y+rnd(1,6),p.z+.3),new V(0,.3,1),3,6,0xffa050,.025);G.fx.dust(p.x,p.y,p.z+.5,20,1,0x8a7a68,4)}q.g.removeFromParent();m.geometry.dispose()}
    else if(S.map===3){BT.hide(l,q);const p=q.g.position;if(near&&!mute){for(let i=0;i<60;i++)G.fx.sparks.add(p.x+rnd(-3,3),p.y+rnd(.5,6.5),p.z+rnd(-.3,.8),rnd(-2,2),rnd(0,4),rnd(0,4),rnd(.03,.08),1.4,0xbfe8f4,9,0);sfx('crack2',.7)}q.g.removeFromParent();q.g.geometry.dispose()}
    else if(S.map>3)l.open(q.z,mute);
    else{q.g.material.uniforms.c.value.setHex(0x0);q.g.visible=false;q.f.visible=true;q.e.ring?.material.uniforms.c.value.setHex(0x9af8ff)}
    if(mute)return goal();const n=left();sfx('chain');sfx(n?'win':'fanfare');if(S.map===0)sfx('trap');G.ui.title(T.ok,n&&S.map>3?(S.map===5?'Wielkie działo czeka na dziobie':'Przejście do następnej krainy jest otwarte'):n?`Zostało: ${n}`:T.ok2,n?'':'win');goal()};
  // znicz: nagroda skromniejsza niż w Kręgu Pieczęci
  G.sealLit=e=>{const p=new V(e.x,e.y+2,e.z);G.fx.flash(p,0x48f0dc,120,.7);G.fx.spark(p,new V(0,1,0),70,6,0x48f0dc,.03,2,1.2);G.fx.wave(e.x,e.z,9,9,0x48f0dc);sfx('fire',1);for(const[k,n]of[['shard',2],['ore'+(S.map>2?10:Math.min(4,e.zone+1)),2],['coal',1]])for(let i=0;i<n;i++)G.picks.push(new Pickup(G,k,1,p));for(let i=0;i<4;i++)G.picks.push(new Pickup(G,'spark',Math.round((3+e.zone*2)*G.sparkK()),p));G.sealDown(e.sz)};
  G.fed=()=>S.map===3?(G.L.wild?.seals||[]).filter(q=>q.done).length:0;G.sealBits=()=>(G.L.wild?.seals||[]).reduce((n,q)=>n|(q.done?1<<q.z:0),0);G.sealSync=b=>{for(const z of[0,1,2])if(b&1<<z)G.sealDown(z,1)}}
