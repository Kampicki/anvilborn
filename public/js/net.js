// Wspólna wyprawa: pokój, gracze, potwory i bossowie. Jedna osoba (ta, która ruszyła pierwsza) prowadzi potwory,
// reszta widzi ich kopie. Każdy sam liczy, czy cios trafił w jego postać, więc uniki i parady działają od razu.
import {THREE,damp,dampAng,clamp,rnd,TAU} from './util.js';
import {S,save,eq,hold,TYPES,SETS,CHARS,MAPS,PATHS,KEYS,PROTO} from './data.js';
import {Enemy,KIND} from './enemies.js';
import {buildPlayer,needPlayer,glowOf} from './models.js';
import {applyPose} from './anim.js';
import {petRig,petPose,needPet,PETS} from './pets.js';
import {fireShot} from './extra.js';
import {VR,TH,HOUR} from './los.js';
import {lenK} from './make.js';
import {hush,sfxPlay as sfx} from './audio.js';
import {BODY,SKINS,HAIRS,BEARDS,EYES,MARKS,TONES,FACE,defLook} from './look.js';
const V=THREE.Vector3,$=s=>document.querySelector(s),now=()=>performance.now(),own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const num=(v,a,b,d=0)=>typeof v==='number'&&isFinite(v)?Math.min(b,Math.max(a,v)):d,int=(v,a,b,d=0)=>Math.round(num(v,a,b,d)),i2=v=>Math.round(v*100);
const JN=['h','t','hd','aL','fL','hL','aR','fR','hR','lL','sL','lR','sR','kL','kR'],ST=['idle','chase','atk','hurt','down','rise','mim','exec'],WC=['cut','blunt','chop','pierce'];
const BST={isKowal:['walk','rage','combo','upper','slam','stomp','fan','flail','toss','leap','channel','stag','stun','dead','sleep','intro'],isLich:['walk','rage','combo','over','spin','spikes','throw','van','summon','rings','orbs','stag','stun','dead','sleep','intro'],hog:['walk','rage','combo','slam','kick','charge','flop','hook','spin','feast','stag','stun','dead','sleep','intro']};
const CODE='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
/* cudze dane: przechodzi tylko to, co gra zna */
const LEN={dl:1,sz:1,le:1},one=(v,L,d)=>L.includes(v)?v:d;
const cleanItem=i=>{if(!i||typeof i!=='object'||!own(TYPES,i.type))return null;const o={id:0,type:i.type,tier:int(i.tier,0,12),q:int(i.q,1,4,1),plus:0};if(typeof i.s==='string'&&own(SETS,i.s))o.s=i.s;if(i.d!==undefined)o.d=int(i.d,0,30);if(i.mk&&typeof i.mk==='object'){const m={};for(const k of['form','quen','edge','fit'])if(typeof i.mk[k]==='string'&&/^[a-z]{2,4}$/.test(i.mk[k]))m[k]=i.mk[k];if(m.form&&!LEN[m.form])delete m.form;if(m.fit&&!['ryc','skr','kos','zak','prz'].includes(m.fit))delete m.fit;if(m.quen&&!['wod','olj','krw'].includes(m.quen))delete m.quen;if(Array.isArray(i.mk.v))m.v=[0,1,2].map(n=>num(i.mk.v[n],0,4,2));m.sd=int(i.mk.sd,1,1e6,1);o.mk=m}return o};
const cleanLook=l=>{const o=defLook();if(!l||typeof l!=='object')return o;const F=(k,L)=>{o[k]=one(l[k],L.map(q=>q[0]),o[k])},C=k=>{o[k]=int(l[k],0,0xffffff,o[k])};F('b',BODY);F('sk',SKINS);F('ht',HAIRS);F('bd',BEARDS);F('eye',EYES);F('mark',MARKS);o.brow=one(l.brow,['eyebrow001','eyebrow010'],o.brow);o.tone=int(l.tone,0,TONES.length-1,1);for(const k of['hair','mc','shirt','pants'])C(k);o.h=num(l.h,-1,1);o.w=num(l.w,-1,1);if(l.m&&typeof l.m==='object')for(const[k]of FACE)if(own(l.m,k))o.m[k]=num(l.m[k],-1.2,1.2);return o};
const cleanRun=c=>{if(!c||typeof c!=='object')return null;const m=int(c.m,0,5),r=c.run||{},o={m,wp:int(c.wp,0,3),cy:int(c.cy,0,6),df:int(c.df,0,2,1),n:int(c.n,0,99999),w:one(c.w,['clear','mist','rain','storm'],'clear'),run:{sd:int(r.sd,1,1e7,1),th:int(r.th,0,TH[m].length-1),vr:int(r.vr,0,VR[m].length-1),mo:int(r.mo,0,(HOUR[m]?.length||1)-1)},out:{}};if(c.out&&typeof c.out==='object')for(const k of Object.keys(c.out).slice(0,20))if(/^[a-z]{2,10}$/.test(k))o.out[k]=int(c.out[k],0,9);return o};
const isTr=q=>q?.t==='altar'||q?.t==='znicz';const ZERO={aff:{},wt:{},dmg:0};
/* ---------- płynny ruch cudzych postaci ----------
   Każda paczka niesie chwilę wysłania. Odbiorca odtwarza ruch z małym opóźnieniem, które samo rośnie i maleje razem z nierównością łącza,
   więc spóźniona paczka nie robi szarpnięcia ani skoku. */
const TICK=58,GAP=150;
class Clock{constructor(){this.off=undefined;this.jit=20;this.dly=130}
  // o = chwila odebrania minus chwila wysłania; najmniejsza z ostatnich to łącze bez zatoru
  hear(ts){const o=now()-ts;if(this.off===undefined||Math.abs(o-this.off)>4000){this.off=o;this.jit=20}else if(o<this.off)this.off+=(o-this.off)*.35;else this.off+=(o-this.off)*.012;this.jit=Math.max(this.jit*.985,Math.min(420,o-this.off))}
  tick(dt){const w=clamp(TICK*1.3+this.jit+12,90,420);this.dly=damp(this.dly,w,w>this.dly?5:.8,dt)}
  get t(){return now()-(this.off||0)-this.dly}}
// b: próbki {t,x,z,...}; prędkość w próbce to średnia z obu stron, dlatego tor jest gładką krzywą
const put=(b,n)=>{const l=b[b.length-1];if(l){if(n.t<=l.t)return;const d=(n.t-l.t)/1000,vx=(n.x-l.x)/d,vz=(n.z-l.z)/d;if(Math.hypot(n.x-l.x,n.z-l.z)>3&&Math.hypot(vx,vz)>24){n.j=1;n.vx=n.vz=0}else{const p=b[b.length-2],k=p&&!l.j&&l.t-p.t<700?.5:1;l.vx=l.vx*(1-k)+vx*k;l.vz=l.vz*(1-k)+vz*k;n.vx=vx;n.vz=vz}}else n.vx=n.vz=0;b.push(n);if(b.length>14)b.shift()};
const SM={x:0,z:0,vx:0,vz:0,a:null,b:null,u:0,j:0};
const at=(b,t)=>{const n=b.length;if(!n)return null;const o=SM;o.j=0;let i=n-1;while(i>0&&b[i].t>t)i--;const a=b[i],c=b[i+1];o.a=a;o.b=c||a;if(!c||t<=a.t){// brak nowszej próbki: jeszcze chwilę siłą rozpędu, potem stop
    const e=Math.max(0,Math.min(GAP*1.6,t-a.t))/1000,k=e-e*e/(GAP*.0032);o.u=0;o.x=a.x+a.vx*k;o.z=a.z+a.vz*k;const w=Math.max(0,1-e/(GAP*.0016));o.vx=a.vx*w;o.vz=a.vz*w;return o}
  const d=(c.t-a.t)/1000,u=(t-a.t)/1000/d;o.u=u;if(c.j){const h=u<.5?a:c;o.x=h.x;o.z=h.z;o.vx=o.vz=0;o.u=u<.5?0:1;o.j=1;return o}
  const u2=u*u,u3=u2*u,h0=2*u3-3*u2+1,h1=u3-2*u2+u,h2=3*u2-2*u3,h3=u3-u2;o.x=h0*a.x+h1*d*a.vx+h2*c.x+h3*d*c.vx;o.z=h0*a.z+h1*d*a.vz+h2*c.z+h3*d*c.vz;o.vx=a.vx+(c.vx-a.vx)*u;o.vz=a.vz+(c.vz-a.vz)*u;return o};
const la=(a,b,u)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return a+d*u};
/* ---------- drugi gracz ---------- */
class Ally{
  constructor(G,id,name){this.G=G;this.id=id;this.name=name;this.pos=new V;this.to=new V;this.vel=new V;this.yaw=0;this.spd=0;this.hp=1;this.st=ZERO;this.inv=1;this.air=0;this.state='free';this.dead=false;this.mount=null;this.lv='';this.q=new Float32Array(JN.length*3);this.rt=[0,0,0];this.hy=0;this.seen=now();this.rig=null;this.nw=0;this.tool='';this.info=null;this.sp=0;this.ck=new Clock;this.bf=[]}
  // ciosy w sojusznika liczy jego własny komputer
  hit(){return'miss'}ignite(){}poison(){}
  get here(){return!!this.lv&&this.lv===this.G.net.key()}
  setInfo(j){const G=this.G;const ch=own(CHARS,j?.c)&&j.c!=='me'?j.c:'me',look=ch==='me'?cleanLook(j?.l):CHARS[ch].look,e={};if(j?.e&&typeof j.e==='object')for(const k of['weapon','shield','helm','chest','hands','boots','cape']){const i=cleanItem(j.e[k]);if(i&&TYPES[i.type].slot===k)e[k]=i}if(!e.weapon)e.weapon={id:0,type:'tool',tier:0,q:1,plus:0};this.info={ch,look,e};const n=++this.nw,c0=ch==='me'?'bram':ch;
    needPlayer(c0,e,look).then(()=>{if(n!==this.nw||this.gone)return;let r;try{r=buildPlayer(c0,e,{look})}catch{r=buildPlayer(c0,{weapon:{id:0,type:'tool',tier:0,q:1,plus:0}},{look})}this.drop();this.rig=r;const w=e.weapon,L=lenK(w)*({great:1.45,cleaver:1.1,wyrm:1.35,tool:.36,mace:.72,dagger:.4,spear:1.42,halberd:1.42,scythe:1.2,saber:.86,gaxe:1.1,axe:.76}[w.type]||.95),a=new V,b=new V;this.trail=G.fx.trail(()=>{const o=this.rig?.weapon;if(!o)return[a,b];o.updateWorldMatrix(true,false);return[a.set(0,0,L*.35).applyMatrix4(o.matrixWorld),b.set(0,0,L*1.02).applyMatrix4(o.matrixWorld)]});this.trail.u.c.value.setHex(w.q>=4?glowOf(w):0xe8d8b8);this.trail.on=false}).catch(()=>{})}
  drop(){this.trail?.rm();this.trail=null;if(this.rig){this.rig.root.removeFromParent();this.rig.dispose();this.rig=null}}
  unpet(){if(this.pet){this.pet.root.removeFromParent();this.pet.dispose?.();this.pet=null}this.pk=''}
  rm(){this.gone=1;this.nw++;this.drop();this.unpet();this.tag?.remove()}
  take(m){const t=now(),h=this.lv;this.lv=typeof m[1]==='string'?m[1].slice(0,24):'';const x=num(m[2],-400,400),y=num(m[3],-60,120),z=num(m[4],-400,400),T=this.ts??t;this.seen=t;if(h!==this.lv){this.bf.length=0;this.pos.set(x,y,z);this.vel.set(0,0,0);this.yaw=num(m[5],-1e4,1e4)}
    this.to.set(x,y,z);const sn={t:T,x,y,z,w:num(m[5],-1e4,1e4),q:null,r:null,p:null};this.yw=num(m[5],-1e4,1e4);this.hp=num(m[6],0,100)/100;const f=int(m[7],0,255);this.dead=!!(f&1);this.down=!!(f&2);this.sw=!!(f&4);this.hid=!!(f&8);this.air=f&16?1:0;this.state=f&32?'atk':'free';this.bw=num(m[11],0,1);
    if(typeof m[8]==='string'&&m[8].length<120){try{const s=atob(m[8]),n=Math.min(s.length,this.q.length);for(let i=0;i<n;i++){let v=s.charCodeAt(i);if(v>127)v-=256;(sn.q??=new Float32Array(this.q.length))[i]=v/127*Math.PI}}catch{}}if(Array.isArray(m[9]))this.rt=[num(m[9][0],-7,7),num(m[9][1],-7,7),num(m[9][2],-3,3)];put(this.bf,sn);
    const tl=one(m[10],['pick','hatchet'],'');if(tl!==this.tool&&this.rig){this.tool=tl;try{this.rig.setWeapon(tl?{type:tl,tier:0}:this.info.e.weapon)}catch{}}
    const p=m[12];this.mount=null;this.pt=null;if(Array.isArray(p)&&own(PETS,p[0])&&p[0]!=='hen'){const o={k:p[0],yaw:num(p[1],-1e4,1e4),sp:num(p[2],0,20),ph:num(p[3],-1e6,1e6),y:num(p[4],-60,120)};if(p.length>5){o.x=num(p[5],-400,400);o.z=num(p[6],-400,400)}else this.mount=o;this.pt=o;sn.p=o;if(this.pk!==p[0]){this.unpet();const k=this.pk=p[0];needPet(k).then(()=>{if(this.pk===k&&!this.gone){this.pet=petRig(k);this.mph=0}}).catch(()=>{})}}else if(this.pk)this.unpet()}
  update(dt){const G=this.G,r=this.rig,on=this.here&&!this.hid;this.ck.tick(dt);const o=at(this.bf,this.ck.t);let ph=null;if(o){const a=o.a,b=o.b,u=o.u,dx=o.x-this.pos.x,dz=o.z-this.pos.z,D=Math.hypot(dx,dz),k=o.j||D>9?1:1-Math.exp(-dt*32);this.pos.x+=dx*k;this.pos.z+=dz*k;const y=a.y+(b.y-a.y)*u;this.pos.y+=(y-this.pos.y)*(k===1?1:1-Math.exp(-dt*24));this.vel.set(o.vx,0,o.vz);this.yaw=dampAng(this.yaw,la(a.w,b.w,u),30,dt);
      const A=a.q,C=b.q||A;if(A)for(let i=0;i<this.q.length;i++)this.q[i]=la(A[i],C[i],u);
      const m=a.p,n=b.p;if(m&&n&&m.k===n.k)ph={ph:m.ph+(Math.abs(n.ph-m.ph)<9?n.ph-m.ph:0)*u,yaw:la(m.yaw,n.yaw,u),y:m.y+(n.y-m.y)*u,x:m.x===undefined||n.x===undefined?undefined:m.x+(Math.hypot(n.x-m.x,n.z-m.z)<8?n.x-m.x:0)*u,z:m.x===undefined||n.x===undefined?undefined:m.z+(Math.hypot(n.x-m.x,n.z-m.z)<8?n.z-m.z:0)*u}}
    this.spd=Math.hypot(this.vel.x,this.vel.z);
    if(this.trail){this.trail.on=!!(on&&this.sw);if(this.sw&&!this.s0&&on&&this.pos.distanceTo(G.player.pos)<18)sfx('whoosh');this.s0=this.sw}
    if(!r)return;if(!on){if(r.root.parent)r.root.removeFromParent();if(this.pet?.root.parent)this.pet.root.removeFromParent();return}
    if(r.root.parent!==G.level.scene)G.level.scene.add(r.root);const d=this.pos.distanceTo(G.player.pos);r.root.visible=d<90;if(!r.root.visible)return;
    applyPose(r,{y:this.hy},20,dt);const w=1-Math.exp(-dt*34);JN.forEach((n,i)=>{const j=r.j[n];if(!j?.isObject3D)return;const e=j.rotation,q=this.q,o=i*3;for(const[c,x]of[['x',0],['y',1],['z',2]]){let a=q[o+x]-e[c];a-=Math.round(a/TAU)*TAU;e[c]+=a*w}});
    r.root.position.copy(this.pos);r.root.rotation.set(damp(r.root.rotation.x,this.rt[0],12,dt),this.yaw,0);r.sp=this.spd;if(this.dead&&!this.down)r.root.rotation.x=damp(r.root.rotation.x,1.45,4,dt);r.bow?.pull(this.bw,this.bw>.02);
    const m=this.pt,p=this.pet;if(!m&&p?.root.parent)p.root.removeFromParent();if(m&&p&&m.k===this.pk){if(p.root.parent!==G.level.scene)G.level.scene.add(p.root);const M=ph||m;this.mph=M.ph;petPose(p,m.k,this.mph,clamp(m.sp/2.4),G.time,{run:m.sp>PETS[m.k].walk*1.15?1:0});if(M.x===undefined){this.mx=this.pos.x;this.mz=this.pos.z;this.mw=this.yaw}else{if(this.mx===undefined||Math.hypot(M.x-this.mx,M.z-this.mz)>8){this.mx=M.x;this.mz=M.z}this.mx=damp(this.mx,M.x,28,dt);this.mz=damp(this.mz,M.z,28,dt);this.mw=dampAng(this.mw||0,M.yaw,20,dt)}p.root.position.set(this.mx,(this.my=damp(this.my??M.y,M.y,24,dt)),this.mz);p.root.rotation.set(0,this.mw,0)}}
}
const p0=new V;
export function installNet(G){
  const N=G.net={on:false,id:0,code:'',peers:new Map,run:null,inv:null,E:new Map,seq:0,avail:undefined,died:0,err:'',max:4,pend:new Set};G.pup=false;
  let ws=null,Q={},tF=0,tP=0,tK=0,tB=0,hb=0,sig='',L0=null,busy=0,rt=0,rn=0;
  const here=()=>[...N.peers.values()].filter(p=>p.here),inRun=()=>N.run?[...N.peers.values()].filter(p=>p.lv.startsWith('r'+N.run.rid+':')):[],nameOf=i=>i===N.id?N.name:N.peers.get(i)?.name||'Ktoś';
  N.key=()=>{const l=G.level;if(!l||G.mode!=='play'||l.lo)return'';if(l.name==='forge')return S.hub?'f1':'f';if(l.name==='grod')return S.hub?'g1':'g';return N.run?`r${N.run.rid}:${l.wild?0:1}`:''};
  N.many=()=>!!N.run&&N.peers.size>0;
  /* łączność */
  const tx=(m,to='*')=>{if(N.on)(Q[to]??=[]).push(m)};
  const flush=()=>{tF=now();if(!ws||ws.readyState!==1){Q={};return}const st=['t',Math.round(tF)];for(const k in Q)if(Q[k].length)ws.send(k+JSON.stringify([st,...Q[k]]));Q={}};
  N.check=async()=>{if(N.avail!==undefined)return N.avail;try{const c=new AbortController,t=setTimeout(()=>c.abort(),6000),r=await fetch('/api/ping',{signal:c.signal,cache:'no-store'});clearTimeout(t);const j=await r.json();N.avail=j?.anvilborn===1}catch{N.avail=false}N.draw();return N.avail};
  const WHY={taken:'Ten kod jest już zajęty, spróbuj jeszcze raz.',empty:'Nie ma pokoju o takim kodzie.',full:'Ten pokój jest pełny.'};
  N.connect=(make,code,nm,re)=>{if(ws||busy)return;clearTimeout(rt);if(!re)rn=0;busy=1;N.err='';code=make&&!re?Array.from({length:5},()=>CODE[Math.random()*CODE.length|0]).join(''):String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);nm=String(nm||'').trim().slice(0,18)||'Kowal';try{localStorage.setItem(KEYS+'-nm',nm)}catch{}
    if(code.length!==5){busy=0;N.err='Kod pokoju ma 5 znaków.';return N.draw()}N.code=code;let ok=0,why='';const w=ws=new WebSocket(`${location.protocol==='https:'?'wss':'ws'}://${location.host}/api/room?c=${code}&n=${encodeURIComponent(nm)}${make?'&new=1':''}`);N.draw();
    const to=setTimeout(()=>{if(!ok){why='time';w.close()}},12000);
    w.onmessage=e=>{const d=e.data;if(typeof d!=='string'||d==='pong')return;const c=d[0];if(c==='!'){clearTimeout(to);clearInterval(hb);if(ws===w){ws=null;busy=0;const y=d.slice(1);if(re&&y!=='full'&&rn<9)again(y==='empty');else{N.err=WHY[y]||'Nie udało się połączyć z pokojem.';N.draw()}}w.close(1000);return}
      if(c==='@'){const j=JSON.parse(d.slice(1));ok=1;rn=0;clearTimeout(to);N.on=true;busy=0;setTimeout(adopt,1500);N.id=j.id;N.max=j.max;for(const[i,n]of j.l)if(i===N.id)N.name=n;else N.peers.set(i,new Ally(G,i,n));sig='';sendInfo();if(G.mode==='play')G.ui.note('Pokój '+code);sfx('fanfare');N.draw();return}
      if(!ok)return;if(c==='+'){const[i,n]=JSON.parse(d.slice(1));N.peers.get(i)?.rm();N.peers.set(i,new Ally(G,i,n));G.ui.note(n+' dołącza do drużyny');sfx('open');sendInfo(String(i));if(N.run&&N.run.own===N.id&&N.run.cf)tx(['run',N.run.rid,N.run.cf],String(i));N.draw();return}
      if(c==='-'){const i=+d.slice(1),p=N.peers.get(i);if(!p)return;p.rm();N.peers.delete(i);G.ui.note(p.name+' wychodzi z drużyny');lost(i);N.draw();return}
      const id=+c,p=N.peers.get(id);if(!p)return;let a;try{a=JSON.parse(d.slice(1))}catch{return}if(!Array.isArray(a))return;for(const m of a.slice(0,400))if(Array.isArray(m)&&own(H,m[0]))try{H[m[0]](p,m,id)}catch(e){if(G.test)console.error('net',m[0],e)}bg()};
    w.onclose=()=>{clearTimeout(to);clearInterval(hb);if(ws!==w)return;ws=null;busy=0;const was=N.on;N.on=false;for(const p of N.peers.values())p.rm();N.peers.clear();N.inv=null;Q={};if(!N.bye&&(was||re)&&rn<9){if(was)G.ui.note('Połączenie zerwane, łączę ponownie');again(0)}else if(!N.bye&&(was||re)){N.err='Połączenie z pokojem się zerwało.';G.ui.note('Nie udało się wrócić do pokoju, grasz sam')}else if(!ok&&!N.bye)N.err=WHY[why]||'Nie udało się połączyć z pokojem.';if(N.run){solo()}N.bye=0;N.draw()};
    hb=setInterval(()=>{if(w.readyState===1)w.send('ping')},20000)};
  // zerwane łącze: kilka prób powrotu do tego samego pokoju
  const again=mk=>{const c=N.code,n=N.name;rn++;clearTimeout(rt);rt=setTimeout(()=>{if(!ws&&!N.on)N.connect(mk,c,n,1)},400+Math.random()*600+Math.min(rn,5)*700)};
  N.quit=()=>{clearTimeout(rt);rn=99;if(!ws){N.draw();return}N.bye=1;if(N.run&&N.run.own===N.id){pass();flush()}ws?.close(1000);N.draw()};
  addEventListener('pagehide',()=>{if(N.on){if(N.run&&N.run.own===N.id){pass();flush()}ws?.close(1000)}});
  // schowana karta: przeglądarka wstrzymuje rysowanie, więc świat popychają wiadomości od reszty
  let bt=0;const bg=()=>{if(!document.hidden||!N.run||G.test&&!G.testBg)return;const t=now();let d=Math.min(.5,(t-(bt||t))/1000);bt=t;while(d>.008){const q=Math.min(.05,d);d-=q;G.frame(q,false)}};document.addEventListener('visibilitychange',()=>{bt=now()});
  /* kto jak wygląda */
  const sendInfo=to=>{const e={};for(const k in S.eq){const i=eq(k);if(i)e[k]={type:i.type,tier:i.tier,q:i.q,s:i.s,d:i.d,mk:i.mk}}const j={v:PROTO,c:S.char,l:S.char==='me'?S.look:null,e},s=JSON.stringify(j);if(!to&&s===sig)return;sig=s;tx(['i',j],to)};
  /* ---------- wyprawa ---------- */
  // ktoś z pokoju rusza: reszta dostaje te same ustawienia i buduje tę samą krainę
  N.begin=c=>{N.run=null;G.pup=false;N.E.clear();N.pend.clear();N.rdy=0;N.pop=null;N.last={...c,cy:S.cycle,df:S.diff,n:S.runs,out:{...S.out}};if(N.on)open(0)};
  const open=ad=>{const rid=1+(Math.random()*1e9|0),cf=N.last;N.run={rid,own:N.id,cf,k:1,got:1,t:now(),ad};N.inv=null;N.auto=0;tx(['run2',rid,cf]);flush();N.draw()};
  // pokój powstał albo połączenie wróciło w środku wyprawy: ta wyprawa staje się wspólna
  const adopt=()=>{if(!N.on||N.run||N.inv||!N.last||G.mode!=='play'||G.fading||!G.level?.wild||G.level.lo||G.player.dead)return;N.E.clear();for(const e of G.enemies){e.nid=0;e.xs=0;e.np=null}N.rdy=1;open(1);N.draw()};
  // ta sama kraina, w której już stoję: wystarczy przejąć potwory od gospodarza
  const link=i=>{N.E.clear();N.pend.clear();N.run={rid:i.rid,own:i.own,cf:i.cf,k:1,got:0,t:now()};N.inv=null;N.auto=0;G.pup=true;G.amb=[];for(const e of G.enemies)e.nid=0;N.rdy=1;tx(['rq',i.rid],String(i.own));flush();N.draw()};
  const atRun=i=>[...N.peers.values()].filter(p=>p.lv.startsWith('r'+i.rid+':')),fresh=i=>!i.on&&N.peers.has(i.own)&&now()-i.t<60000;
  N.canJoin=()=>{const i=N.inv;return!!i&&N.on&&!N.run&&G.mode==='play'&&!!G.level?.safe&&!G.level.lo&&S.intro>=9&&i.rid!==N.died&&(atRun(i).some(p=>p.lv.endsWith(':0'))||!atRun(i).length&&fresh(i))};
  // drużyna jest w drodze: własnej wyprawy nie da się wtedy zacząć
  N.away=()=>!!N.inv&&N.on&&!N.run&&(atRun(N.inv).length>0||fresh(N.inv));
  N.go=()=>{if(N.canJoin())N.join();else{sfx('no');G.ui.note(N.inv?.rid===N.died?'Drużyna jeszcze walczy. Poczekaj, aż wróci':'Drużyna walczy z bossem. Poczekaj, aż wróci')}};
  N.join=f=>{const i=N.inv;if(!i||!f&&!N.canJoin()||G.fading||G.smith?.on||G.cut)return;N.auto=0;if(G.ui.cur)G.ui.close();if(G.sparE)G.sparEnd(false);N.E.clear();N.pend.clear();N.rdy=0;N.pop=null;hold.v={map:S.map,cycle:S.cycle,diff:S.diff};S.map=i.cf.m;S.cycle=i.cf.cy;S.diff=i.cf.df;N.run={rid:i.rid,own:i.own,cf:i.cf,k:1,got:0,t:now()};N.last=i.cf;G.pup=true;G.startRun(i.cf.wp,i.cf);N.draw()};
  // kraina gotowa: gospodarz rozsyła potwory, gość o nie prosi
  N.ready=()=>{if(!N.run)return;N.rdy=1;if(N.run.own===N.id){if(!N.run.got)take();for(const i of N.pend)all(i);N.pend.clear()}else{tx(['rq',N.run.rid],String(N.run.own));flush();const P=G.player,o=[...N.peers.values()].filter(p=>p.here&&!p.dead).sort((a,b)=>a.pos.distanceTo(P.pos)-b.pos.distanceTo(P.pos))[0];P.pos.x+=[0,1.4,-1.4,2.8][N.id]||0;if(o&&o.pos.distanceTo(P.pos)>14){P.pos.set(o.pos.x+1.6,0,o.pos.z+1.2);G.cam.yaw=P.yaw=o.yaw}P.pos._x=undefined;G.level.bound(P.pos);P.pos.y=G.level.h(P.pos.x,P.pos.z);G.level.growAll?.(P.pos,44);G.cam.tgt.copy(P.pos);G.cam.pos.copy(P.pos).add(new V(-Math.sin(P.yaw)*4.6,2.6,-Math.cos(P.yaw)*4.6))}};
  const pass=()=>{const r=N.run,l=inRun().sort((a,b)=>(a.dead-b.dead)||a.id-b.id);if(r&&l.length)tx(['ow',r.rid,l[0].id])};
  const solo=()=>{const r=N.run;if(!r)return;if(r.own!==N.id&&G.pup){r.own=N.id;take()}for(const e of G.enemies)if(!e.dead&&(e.nid||e.sc)){e.hp/=r.k;e.hpM/=r.k;e.sc=0}const P=G.player;N.run=null;G.pup=false;if(P.down>0){P.down=0;N.die()}};
  N.leave=()=>{const r=N.run;if(r){if(r.own===N.id)pass();flush();if(N.on){const o=inRun()[0];N.inv=o?{rid:r.rid,own:r.own===N.id?o.id:r.own,cf:r.cf,t:now()-99999}:N.alt&&atRun(N.alt).length?N.alt:null;N.alt=null}}N.run=null;G.pup=false;N.E.clear();N.pop=null;G.player.down=0;if(hold.v){Object.assign(S,hold.v);hold.v=null}N.draw()};
  // przejęcie potworów, kiedy dotychczasowy gospodarz znika
  const take=()=>{const r=N.run;G.pup=false;if(!r)return;r.own=N.id;if(!r.got){r.got=1;if(N.rdy&&N.pop){N.pop();G.mkKing?.(G.level);G.mkWard?.(G.level)}return}for(const e of G.enemies){e.np=null;e.tg=undefined;e.tn=0;e.sq=undefined;if(e.state==='exec'&&!e.xq){e.state='chase'}e.cd=Math.max(e.cd||0,.6)}const t=N.tr;if(t&&!t.done){t.foes=G.enemies.filter(e=>e.tr);t.n0=t.foes.length;if(t.n0)G.trial=t}};
  const lost=id=>{const r=N.run;if(N.inv?.own===id){const o=[...N.peers.values()].find(p=>p.lv.startsWith('r'+N.inv.rid+':'));if(o)N.inv.own=o.id;else N.inv=null}if(!r||r.own!==id)return;const l=[N.id,...inRun().map(p=>p.id)].sort((a,b)=>a-b);r.own=l[0];if(l[0]===N.id){take();tx(['ow',r.rid,N.id]);flush()}};
  const row=e=>[e.nid,e.kind,i2(e.pos.x),i2(e.pos.z),i2(e.yaw),e.zone,e.mod?1:0,Math.round(e.hp),Math.round(e.hpM),+e.dmg.toFixed(1),Math.max(0,ST.indexOf(e.state)),(e.aggro?1:0)|(e.summ?2:0)|(e.tr?4:0)|(e.mim?8:0)|(e.rw?16:0)|(e.rage?64:0)|(e.orb>0?128:0)|(e.wd?32:0),e.rc||0];
  const all=i=>{for(const e of G.enemies)reg(e,1);tx(['all',N.run.rid,N.run.k,G.enemies.filter(e=>e.nid&&!e.dead).map(row),G.wth.kind||'clear',(G.level.poi||[]).map((q,n)=>isTr(q)&&(q.done||q.on)?[n,q.done?1:0]:0).filter(Boolean),G.sealBits()],String(i));flush()};
  const reg=(e,mute)=>{if(e.nid||e.dead||e.isBoss||e.isDummy||e.isPart||!e.K)return;e.nid=(++N.seq<<3)|N.id;N.E.set(e.nid,e);const k=N.run.k;if(k!==1){e.hp*=k;e.hpM*=k}if(!mute)tx(['+',N.run.rid,row(e)])};
  const born=(r,quiet)=>{if(!Array.isArray(r)||!own(KIND,r[1])||N.E.has(r[0])||N.E.size>400)return;const zn=int(r[5],0,2),f=int(r[11],0,255),st=ST[int(r[10],0,7)],e=new Enemy(G,r[1],num(r[2],-4e4,4e4)/100,num(r[3],-4e4,4e4)/100,zn,undefined,{mod:r[6]?1:0,yaw:num(r[4],-1e5,1e5)/100});e.nid=r[0];e.yaw=num(r[4],-1e5,1e5)/100;e.hpM=num(r[8],1,1e8,e.hpM);e.hp=num(r[7],1,e.hpM,e.hpM);e.dmg=num(r[9],0,1e5,e.dmg);e.aggro=!!(f&1);e.summ=f&2?1:0;e.tr=f&4?1:0;e.wd=f&32?1:0;e.rage=f&64?1:0;e.orb=f&128?1:-1;if(e.K.mim){e.mim=f&8?1:0;e.state=e.mim?'mim':'chase'}else if(st==='rise'){e.state='rise';e.t=0;e.rw=f&16?1:0;if(!quiet){const y=e.pos.y;sfx(e.rw?'splat':'stone',1.2);G.fx.dust(e.pos.x,y,e.pos.z,14,.8,e.rw?0x4a6a68:0x5a4c3c,2.4);const c=int(r[12],0,0xffffff);if(c)G.fx.flash(e.pos.clone().setY(y+.6),c,40,.5)}}else e.state=e.aggro?'chase':'idle';e.home.copy(e.pos);e.np={x:e.pos.x,z:e.pos.z,vx:0,vz:0,y:e.yaw,t:now()};N.E.set(e.nid,e);G.enemies.push(e);if(e.kind==='king'){G.king=e;e.zero=G.level.king}if(!quiet&&st!=='rise'&&e.pos.distanceTo(G.player.pos)<40)G.fx.dust(e.pos.x,e.pos.y,e.pos.z,10,.8,0x8a8478,2)};
  const wipe=e=>{e.trail&&!e.dead&&e.trail.rm();e.rig.root.removeFromParent();const i=G.enemies.indexOf(e);if(i>=0)G.enemies.splice(i,1)};
  /* na kogo poluje potwór */
  G.tgt=e=>{const P=G.player;if(!N.many()||G.level.safe)return P;if(G.pup){const i=e.ti;if(i===undefined||i===N.id)return P;const p=N.peers.get(i);return p?.here?p:P}
    const t=G.time,c=e.tg;if(c&&(!c.here||c.dead||c.gone)){e.tg=undefined;e.tn=0}if(t>(e.tn||0)&&(e.isBoss?e.state==='walk'||e.state==='sleep':e.state!=='atk'&&e.state!=='exec')){e.tn=t+(e.isBoss?rnd(3.5,7):rnd(.4,.8));const l=[...P.dead?[]:[undefined],...here().filter(p=>!p.dead)];if(l.length){if(e.isBoss)e.tg=l[Math.random()*l.length|0];else{let b=1e9,g=e.tg;for(const q of l){const o=q||P,d=Math.hypot(o.pos.x-e.pos.x,o.pos.z-e.pos.z)*(q===e.tg?.72:1);if(d<b){b=d;g=q}}e.tg=g}}}return e.tg||P};
  // kopia potwora dogania położenie znane gospodarzowi
  N.fix=(e,dt,far)=>{const n=e.np;if(!n)return;const c=N.peers.get(N.run?.own)?.ck,B=e.nb;let o=null;if(c&&B?.length){// rzadziej wysyłany potwór (spokojny, daleko) potrzebuje dłuższego zapasu
      const w=clamp((e.iv||TICK)*1.12-TICK,0,480);e.dl=damp(e.dl??w,w,w>(e.dl??w)?6:2,dt);const f=e.isBoss&&e.state!=='walk';o=at(B,f?c.t+c.dly*.8:c.t-e.dl)}
    const x=o?o.x:n.x,z=o?o.z:n.z,dx=x-e.pos.x,dz=z-e.pos.z,d=Math.hypot(dx,dz);if(far){e.pos.x=x;e.pos.z=z;e.pos._x=undefined;e.pos.y=G.level.h(x,z);e.state=e.aggro?'chase':e.mim?'mim':'idle';return}
    if(G.player.x?.e===e||e.isBoss&&(e.air||e.state==='flop'||e.state==='leap'))return;
    // skok tylko wtedy, kiedy naprawdę zrobił go gospodarz (zjawa, mag) albo kopia zgubiła się daleko
    if(d>(e.isBoss?9:o?.j?2.2:11)){if(!e.isBoss&&(e.K.phase||e.K.blink)){const c=e.K.phase?0x6ad8ff:0xa060ff;for(const q of[e.pos.clone(),new V(x,e.pos.y,z)]){G.fx.dust(q.x,q.y+.6,q.z,12,.8,e.K.phase?0x4a7a8a:0x5a3a8a,2.4);G.fx.flash(q.setY(q.y+1),c,28,.3)}sfx('poof');e.fade=0}e.pos.x=x;e.pos.z=z;e.pos._x=undefined;return}
    // miejsce bierze z zapisu ruchu gospodarza; własny ruch kopii tylko porusza nogami
    const k=1-Math.exp(-dt*(e.isBoss?e.state==='walk'?12:3.2:d>2.5?9:20));e.pos.x+=dx*k;e.pos.z+=dz*k;if(o&&!e.isBoss&&e.vel&&(e.state==='chase'||e.state==='idle')){e.vel.x=o.vx;e.vel.z=o.vz}};
  const toOwn=m=>{tx(m,String(N.run.own));if(now()-tF>24)flush()};
  N.hit=(e,d,o)=>{if(!e.nid&&!e.isBoss)return;e.mh=now();const f=o.dir||p0.set(0,1,0),r=o.from||e.pos;toOwn(['h',e.isBoss?0:e.nid,+d.toFixed(1),Math.round(o.poise||0),(o.heavy?1:0)|(o.crit?2:0)|(o.v?4:0)|(o.kd?8:0)|(o.exec?16:0)|(e.hp-d<=0?32:0)|(o.burn?64:0),i2(f.x),i2(f.y),i2(f.z),i2(r.x),i2(r.z),o.burn?+(G.player.st.dmg*(e.isBoss&&(e.isLich||e.isKowal)?.08:.12)).toFixed(1):0,o.bleed||0,Math.max(0,WC.indexOf(o.w)),o.sw||0])};
  N.parry=e=>toOwn(['pr',e.isBoss?0:e.nid]);N.exec=(e,d)=>toOwn(['xs',e.isBoss?0:e.nid,+d.toFixed(2)]);N.fell=(e,a)=>toOwn(['fd',e.nid,+a.toFixed(2)]);N.bite=e=>toOwn(['mi',e.nid]);N.trial=i=>toOwn(['tr',i]);
  N.bait=(z,x,Z,a,st)=>{if(N.run&&!G.pup)tx(['bt',z,i2(x),i2(Z),i2(a),st])};N.trialOn=e=>{if(N.run&&!G.pup)tx(['to',G.level.poi.indexOf(e)])};N.trialWon=e=>{if(N.run&&!G.pup)tx(['tw',G.level.poi.indexOf(e)])};
  N.shot=o=>{if(!N.many()||!here().length)return;const p=o.p,d=o.dir;tx(['sh',one(o.kind,['arrow','bolt','fire'],'arrow'),i2(p.x),i2(p.y),i2(p.z),i2(d.x),i2(d.y),i2(d.z),Math.round(o.sp),o.tier||0,o.c||0,o.g||0,o.r||0])};
  N.load=i=>{if(N.run)tx(['ld',i])};
  N.boss=()=>{if(N.run){tx(['bo',N.run.rid]);flush()}};
  // filary w salach bossów pękają u wszystkich naraz
  N.hall=l=>{if(!l.breakPillar||l.bp0)return;const f=l.bp0=l.breakPillar;l.breakPillar=(p,fx,dir)=>{if(!p.on||G.pup&&!N.fp)return;f(p,fx,dir);if(N.run&&!G.pup)tx(['pl',l.pillars.indexOf(p),i2(dir.x),i2(dir.z)])}};
  /* powalony: 30 sekund, żeby ktoś cię podniósł */
  N.canDown=()=>!!N.run&&here().some(p=>!p.dead);
  N.fall=()=>{const P=G.player;P.mount?.off(true);P.dead=true;P.state='down';P.t=0;P.hp=0;P.brn=P.psn=0;P.lock=null;P.buf=null;P.pull=null;P.down=30;if(P.trail)P.trail.on=false;P.rig.bow?.pull(0,false);sfx('die');G.shake(.6);G.ui.hud();G.ui.title('Powalony','Ktoś z drużyny może cię podnieść','dead');tP=0};
  N.up=k=>{const P=G.player;if(!(P.down>0))return;P.down=0;P.dead=false;P.state='free';P.t=0;P.hp=P.hpM*k;P.sta=P.staM;P.inv=2.2;P.buf=null;G.ui.hud();G.ui.title('Wracasz do walki');sfx('win');G.fx.flash(P.pos.clone().setY(P.pos.y+1),0xffc060,50,.5);$('#hurt').className='';tP=0};
  N.die=()=>{const P=G.player;P.down=0;P.dead=true;P.state='dead';P.t=0;if(N.run)N.died=N.run.rid;G.onDeath()};
  const rv={r:2.3,lowp:0,t:'',x:0,z:0,p:null,if(){if(G.player.dead)return false;let b=2.3;this.p=null;for(const p of here())if(p.down){const d=p.pos.distanceTo(G.player.pos);if(d<b){b=d;this.p=p}}if(!this.p)return false;this.x=this.p.pos.x;this.z=this.p.pos.z;this.t=`Przytrzymaj, żeby podnieść: ${this.p.name}`;return true},act(){}};
  /* ---------- odbieranie ---------- */
  const mineRun=(p,rid)=>N.run&&N.run.rid===rid,fromOwn=id=>N.run&&G.pup&&N.run.own===id,E=n=>n===0?G.enemies.find(e=>e.isBoss):N.E.get(n);
  const H={
    i(p,m){p.setInfo(m[1]);const v=int(m[1]?.v,0,999);if(v!==PROTO&&!p.vn){p.vn=1;G.ui.note(v>PROTO?'Masz starszą wersję gry niż drużyna. Odśwież stronę':`${p.name} ma starszą wersję gry i musi odświeżyć stronę`)}},
    t(p,m){p.ts=num(m[1],0,1e12);p.ck.hear(p.ts)},
    p(p,m){p.take(m)},
    run2(p,m,id){const cf=cleanRun(m[2]),rid=int(m[1],1,1e9);if(!cf||!rid)return;const i={rid,own:id,cf,t:now()},r=N.run,L=N.last;
      // stoję już w tej samej krainie (na przykład po zerwanym połączeniu)
      if(G.level?.wild&&!G.level.lo&&!G.fading&&L&&L.m===cf.m&&L.run.sd===cf.run.sd&&(!r||r.own===N.id&&id<N.id&&!inRun().length)){link(i);return}
      if(r){// dwie osoby ruszyły w tej samej chwili: zostaje wyprawa tej, która jest w pokoju wyżej na liście
        N.alt=i;if(r.own===N.id&&id<N.id&&!r.ad&&now()-r.t<30000&&!inRun().length)N.swap=i;else if(!G.fading&&!(L&&L.m===cf.m&&L.run.sd===cf.run.sd)&&(r.ad||now()-r.t>30000))G.ui.note(`${p.name} jest na innej wyprawie. Wróć do grodu, żeby dołączyć`);return}
      const o=N.inv;if(o&&o.rid!==rid&&o.own<id&&now()-o.t<15000&&N.peers.has(o.own))return;N.inv=i;N.auto=rid;N.at=0;if(G.mode==='play'){sfx('bell');if(!G.level?.safe)G.ui.note(`${p.name} rusza: ${MAPS[cf.m].n}. Wróć do grodu, żeby dołączyć`)}N.draw()},
    rq(p,m,id){if(!mineRun(p,m[1])){tx(['ow',m[1],id],String(id));return}if(N.run.own!==N.id)return;if(N.rdy&&G.level.wild)all(id);else N.pend.add(id)},
    all(p,m,id){if(!mineRun(p,m[1])||!fromOwn(id)||!Array.isArray(m[3]))return;for(const e of[...G.enemies])if(!e.isBoss)wipe(e);N.E.clear();N.run.k=num(m[2],.5,9,1);N.run.got=1;for(const r of m[3].slice(0,260))born(r,1);if(one(m[4],['clear','mist','rain','storm'],0))G.wth.kind!==m[4]&&G.wth.set(m[4],true);if(Array.isArray(m[5]))for(const[i,d]of m[5]){const q=G.level.poi?.[i];if(isTr(q)){if(d)q.done=1;else{q.on=1;N.tr=q}}}G.sealSync(int(m[6],0,7))},
    '+'(p,m,id){if(mineRun(p,m[1])&&fromOwn(id)&&N.run.got)born(m[2])},
    k(p,m,id){if(!fromOwn(id))return;const k=num(m[1],.5,9,1),f=k/N.run.k;N.run.k=k;for(const e of G.enemies)if(!e.dead&&(e.nid||e.sc)){e.hp*=f;e.hpM*=f}},
    wt(p,m,id){if(fromOwn(id)&&one(m[1],['clear','mist','rain','storm'],0))G.wth.set(m[1])},
    u(p,m,id){if(!fromOwn(id))return;const t=now();for(let i=1;i<m.length&&i<200;i++){const r=m[i],e=N.E.get(r[0]);if(!e||e.dead)continue;const x=num(r[1],-4e4,4e4)/100,z=num(r[2],-4e4,4e4)/100,o=e.np,dt=o?(t-o.t)/1000:9;const n={x,z,y:num(r[3],-1e5,1e5)/100,t,vx:0,vz:0};if(o&&dt<.3&&dt>.02){n.vx=clamp((x-o.x)/dt,-12,12)*.7;n.vz=clamp((z-o.z)/dt,-12,12)*.7}e.np=n;const T=p.ts??t,B=e.nb??=[],q0=B[B.length-1];if(q0)e.iv=clamp(T-q0.t,TICK,1500);put(B,{t:T,x,z});
        const hp=num(r[4],0,1e8,e.hp);if(hp<e.hp-1&&t-(e.mh||0)>400){e.fl=.7;e.showT=3;if(e.pos.distanceTo(G.player.pos)<26)G.fx.spray(e.pos.clone().setY(e.pos.y+e.hy),new V(rnd(-1,1),.4,rnd(-1,1)),e.rig.blood?12:0,4,.5,1,e.rig.bc)}if(!(hp>e.hp&&t-(e.mh||0)<350))e.hp=Math.max(1,hp);
        const f=int(r[9],0,255);e.ti=int(r[8],-1,7,-1);if(e.ti<0)e.ti=undefined;const ag=!!(f&1);if(ag&&!e.aggro){e.aggro=true;e.mim=0;sfx(e.K.snd,e.K.elite?.8:1)}else if(!ag&&e.aggro&&t-(e.mh||0)>600){e.aggro=false;if(e.state==='chase')e.state='idle'}e.orb=f&2?1:-1;if(f&4&&!(e.frz>0))e.frz=.25;if(f&8&&!e.rage)e.enrage();
        if(e.sq===r[6])continue;e.sq=r[6];if(G.player.x?.e===e)continue;const st=ST[int(r[5],0,7)],tt=num(r[7],0,900)/100+.04,a=r[10];
        if(st==='atk'){const A=e.K.atk[int(a,0,e.K.atk.length-1)];e.startAtk(A);e.t=tt;e.sp0=0;if(e.air)e.air=0}
        else if(st==='hurt'||st==='exec'){if(e.state==='hurt'&&e.t<.5||e.state==='down')continue;e.state='hurt';e.xd=0;e.t=tt;e.hd=st==='exec'?1.4:num(a,10,500,50)/100;e.sp0=0;if(e.trail)e.trail.on=false}
        else if(st==='down'){if(e.state!=='down'){e.fallDown(new V(-Math.sin(n.y),0,-Math.cos(n.y)),3);e.hd=num(a,10,900,190)/100}}
        else if(st==='chase'){if(['idle','mim','rise','exec'].includes(e.state))e.state='chase';e.mim=0}
        else if(st==='idle'){if(e.state==='chase')e.state='idle'}}},
    b(p,m,id){const b=E(0);if(!fromOwn(id)||!b||b.dead)return;const t=now(),x=num(m[1],-6e3,6e3)/100,z=num(m[2],-6e3,6e3)/100,o=b.np,dt=o?(t-o.t)/1000:9,n={x,z,y:num(m[3],-1e5,1e5)/100,t,vx:0,vz:0};if(o&&dt<.3&&dt>.02){n.vx=clamp((x-o.x)/dt,-14,14)*.6;n.vz=clamp((z-o.z)/dt,-14,14)*.6}b.np=n;b.iv=TICK*1.6;put(b.nb??=[],{t:p.ts??t,x,z});b.sc=1;const hp=num(m[4],0,1e8,b.hp);b.hpM=num(m[5],1,1e8,b.hpM);if(hp<b.hp-1&&t-(b.mh||0)>400)b.fl=.6;if(!(hp>b.hp&&t-(b.mh||0)<350))b.hp=Math.max(1,hp);b.ti=int(m[10],-1,7,-1);if(b.ti<0)b.ti=undefined;G.ui.boss();
      if(Array.isArray(m[12]))b.xd2=m[12].slice(0,12).map(q=>num(q,-1e4,1e4));if(b.sq===m[7])return;b.sq=m[7];const st=one(m[6],b.ST||BST[b.isKowal?'isKowal':b.isLich?'isLich':'hog'],''),tt=num(m[8],0,3e3)/100+.04,ph=int(m[9],1,4,1);if(!st)return;
      if(st==='dead'){b.hp=0;b.die();return}if(b.phaseTo){if(ph>b.phase&&!(b.SHIFT||[]).includes(st))b.phaseTo(ph)}else if(ph>1&&b.phase<2&&st!=='rage'){b.phase=2;if(b.isKowal)G.level.hv=1;if(b.isLich)G.level.hv=0}
      if(st==='sleep'||st==='intro')return;if(st==='walk'){if((b.state==='sleep'||b.state==='intro')&&!G.cut){b.state='walk';b.cd=9}return}b.net=1;if(st==='stun'){b.stun(num(m[11],50,900,300)/100);b.t=tt}else if(st==='stag'){b.state='stag';b.t=tt;b.trail.on=false}else{b.begin(st);b.t=tt;b.fd=0}b.net=0},
    x(p,m,id){if(!fromOwn(id))return;const e=N.E.get(m[1]);if(!e||e.dead)return;const d=new V(num(m[2],-300,300)/100,.3,num(m[3],-300,300)/100).normalize();e.hp=0;e.die({dir:d,heavy:!!m[4],net:1},new V(d.x,0,d.z).normalize())},
    h(p,m){if(!N.run||G.pup)return;const e=E(m[1]);if(!e||e.dead)return;const f=int(m[4],0,127),d=num(m[2],0,1e7),dir=new V(num(m[5],-400,400),num(m[6],-400,400),num(m[7],-400,400)).divideScalar(100),fr=new V(num(m[8],-4e4,4e4)/100,e.pos.y,num(m[9],-4e4,4e4)/100);if(dir.lengthSq()<.01)dir.set(0,1,0);dir.normalize();if(e.isBoss&&(e.state==='sleep'||e.state==='intro'))return;
      const o={dir,from:fr,poise:num(m[3],0,4e3),heavy:!!(f&1),crit:!!(f&2),v:!!(f&4),kd:f&8?1:0,exec:f&16?1:0,burn:f&64?1:0,bd:num(m[10],0,1e5),bleed:num(m[11],0,5),w:WC[int(m[12],0,3)],sw:int(m[13],-1,1),net:1,quiet:1,clean:1};if(!e.isBoss&&e.state!=='atk'&&!p.dead){e.tg=p;e.tn=G.time+2}const fn=e.fin,es=e.state;e.hurt(d,o);if(f&32&&!e.dead&&!(e.isBoss&&e.fin!==undefined&&(e.fin!==fn||e.state!==es||e.state==='reborn'||e.state==='stun'&&e.t<.5))){e.hp=0;if(e.isBoss)e.die();else e.die(o,new V(e.pos.x-fr.x,0,e.pos.z-fr.z).normalize())}},
    pr(p,m){if(!N.run||G.pup)return;const e=E(m[1]);if(!e||e.dead)return;if(e.isBoss&&e.state==='charge')e.stun(2.6);else if(!e.isBoss||e.state!=='stun')e.parried()},
    xs(p,m){if(!N.run||G.pup)return;const e=E(m[1]),d=num(m[2],.2,3,1);if(!e||e.dead)return;e.xd=1;if(e.isBoss){if(e.state==='stun')e.sd=Math.max(e.sd,e.t+d+.55);return}if(e.state==='down'){e.hd=Math.max(e.hd,e.t+d+.2);return}const u=G.time+d+.25;e.state='exec';e.xv=null;e.xm=null;e.xb=0;e.xq={pos:p.pos,x:{e},get state(){return G.time<u?'exec':'free'}};if(e.trail)e.trail.on=false;e.vel.set(0,0,0);e.air=0;e.sp0=0},
    fd(p,m){if(!N.run||G.pup)return;const e=E(m[1]),a=num(m[2],-10,10);if(e&&!e.dead&&!e.isBoss&&!e.K.quad&&!e.K.elite&&e.state!=='down')e.fallDown(new V(Math.sin(a),0,Math.cos(a)),6)},
    fz(p,m){if(!N.run||G.pup)return;const e=E(m[1]);if(!e||e.dead)return;e.cold=num(m[2],0,1);e.coldT=3.2;if(m[3]&&!e.isBoss&&!e.K.king&&!(e.frzI>0)){e.frz=e.K.elite?.8:1.5;e.frzI=5}},
    mi(p,m){if(!N.run||G.pup)return;const e=E(m[1]);if(e?.mim&&!e.dead)G.bite?.(e)},
    tr(p,m){if(!N.run||G.pup)return;const q=G.level.poi?.[int(m[1],0,200)];if(isTr(q)&&!q.done&&!q.on)G.trialGo?.(q)},
    to(p,m,id){if(!fromOwn(id))return;const q=G.level.poi?.[int(m[1],0,200)];if(isTr(q)){q.on=1;N.tr=q;G.trialFx?.(q)}},
    bt(p,m,id){if(fromOwn(id))G.baitNet?.(int(m[1],0,2),num(m[2],-2e4,2e4)/100,num(m[3],-2e4,2e4)/100,num(m[4],-4e3,4e3)/100,int(m[5],0,2))},
    tw(p,m,id){if(!fromOwn(id))return;const q=G.level.poi?.[int(m[1],0,200)];if(isTr(q)&&!q.done){N.tr=null;G.reward?.(q)}},
    ld(p,m){if(N.run&&p.here&&G.level?.arena)G.dropLoad?.(int(m[1],0,9),1)},
    pl(p,m,id){if(!fromOwn(id))return;const l=G.level,q=l.pillars?.[int(m[1],0,60)];if(q?.on){N.fp=1;l.breakPillar(q,G.fx,new V(num(m[2],-200,200)/100,0,num(m[3],-200,200)/100));N.fp=0;sfx('slam');G.shake(.6)}},
    sh(p,m){if(!p.here)return;const d=new V(num(m[5],-200,200),num(m[6],-200,200),num(m[7],-200,200)).divideScalar(100);if(d.lengthSq()<.1||G.shots.length>80)return;G.shots.push(fireShot(G,{p:new V(num(m[2],-4e4,4e4)/100,num(m[3],-6e3,2e4)/100,num(m[4],-4e4,4e4)/100),dir:d.normalize(),sp:num(m[8],5,60,20),kind:one(m[1],['arrow','bolt','fire'],'arrow'),tier:int(m[9],0,12),c:int(m[10],0,0xffffff),g:num(m[11],0,20),r:num(m[12],0,4),dmg:0,poise:0,vis:1}));if(p.pos.distanceTo(G.player.pos)<25)sfx(m[1]==='arrow'?'loose':m[1]==='fire'?'fire':'cast',.6)},
    bo(p,m){if(!mineRun(p,m[1]))return;const go=()=>{if(!N.run||!G.level.wild)return;if(G.fading||!N.rdy)return setTimeout(go,300);if(G.ui.cur)G.ui.close();if(G.player.down>0)N.up(.4);if(!G.player.dead)G.toBoss(1)};go()},
    ow(p,m){const id=int(m[2],0,7);if(N.inv?.rid===m[1])N.inv.own=id;if(!mineRun(p,m[1]))return;if(id===N.id){if(N.run.own!==N.id||G.pup)take()}else{N.run.own=id;if(!G.pup){G.pup=true;for(const e of G.enemies){e.tg=undefined;e.ti=undefined;e.sq=undefined}G.amb=[];if(G.trial){N.tr=G.trial;G.trial=null}}}},
    rv(p,m){if(int(m[1],0,7,-1)===N.id&&p.here){N.up(.4);G.ui.note(`${p.name} stawia cię na nogi`)}}
  };
  /* ---------- co klatkę ---------- */
  const pack=()=>{const P=G.player,r=P.rig,u=new Uint8Array(JN.length*3);JN.forEach((n,i)=>{const e=r.j[n]?.rotation;if(!e)return;let k=0;for(const v of[e.x,e.y,e.z]){let a=v-Math.round(v/TAU)*TAU;u[i*3+k++]=Math.round(a/Math.PI*127)&255}});return btoa(String.fromCharCode(...u))};
  const zw=()=>{const p=G.pet;return p&&!p.hen&&p.state!=='down'&&p.rig?[p.k,+p.yaw.toFixed(2),+p.sp.toFixed(1),+p.ph.toFixed(1),+p.pos.y.toFixed(2),+p.pos.x.toFixed(2),+p.pos.z.toFixed(2)]:0};
  const me=full=>{const P=G.player,r=P.rig,q=r.root,m=P.mount,f=(P.dead?1:0)|(P.down>0?2:0)|(P.trail?.on?4:0)|(G.cre||!q.parent||G.fading?8:0)|(P.air>.05?16:0)|(P.state==='atk'?32:0),X=['p',N.key(),+q.position.x.toFixed(2),+q.position.y.toFixed(2),+q.position.z.toFixed(2),+q.rotation.y.toFixed(2),Math.round(clamp(P.hp/P.hpM)*100),f];if(full)X.push(pack(),[+q.rotation.x.toFixed(2),0,0],P.tool||'',P.state==='draw'?+P.drawK().toFixed(2):0,m?[m.k,+m.yaw.toFixed(2),+m.sp.toFixed(1),+m.ph.toFixed(1),+(m.pos.y+m.air).toFixed(2)]:zw());return X};
  // reszta drużyny rusza sama po 3 sekundach; kto kuje, dołącza po skończeniu
  const together=rdt=>{if(N.swap&&!G.fading&&N.rdy&&N.run){const i=N.swap;N.swap=null;if(N.peers.has(i.own)&&!inRun().length){N.run=null;G.pup=false;N.inv=i;N.join(1)}return}if(!N.auto||N.run)return;if(N.inv?.rid!==N.auto){N.auto=0;return}if(!N.canJoin()||G.fading||G.smith?.on||G.cut||G.cre)return;const a=Math.ceil(3-(N.at||0));N.at=(N.at||0)+rdt;if(Math.ceil(3-N.at)!==a||a===3)banner();if(N.at>=3)N.join()};
  N.tick=(dt,rdt)=>{if(!N.on){return}together(rdt);const t=now(),r=N.run,P=G.player,l=G.level;for(const p of N.peers.values())p.update(rdt);
    if((tB-=rdt)<0){tB=.5;const iv=N.inv;if(iv){if(atRun(iv).length)iv.on=1;else if(iv.on)N.inv=null}sendInfo();banner();if(r&&!G.pup&&N.rdy){const n=1+inRun().length,k=1+.6*(n-1);if(Math.abs(k-r.k)>.01){const f=k/r.k;r.k=k;for(const e of G.enemies)if(!e.dead&&(e.nid||e.sc)){e.hp*=f;e.hpM*=f}tx(['k',k])}if(l.wild&&G.wth.kind!==r.wk){r.wk=G.wth.kind;tx(['wt',r.wk])}}
      // gospodarz milczy: ktoś musi przejąć potwory
      if(r&&G.pup&&r.got&&N.rdy){const o=N.peers.get(r.own);if(!o||t-o.seen>12000&&[N.id,...inRun().filter(p=>p.id!==r.own&&t-p.seen<4000).map(p=>p.id)].sort((a,b)=>a-b)[0]===N.id){take();tx(['ow',r.rid,N.id])}}}
    if(r){if(!G.use.includes(rv))G.use.push(rv);
      if(P.down>0){P.down-=rdt;if(P.down<=0||!here().some(p=>!p.dead))N.die()}
      // podnoszenie powalonego
      if(G.near===rv&&rv.p&&G.input.k.KeyE&&!G.ui.cur&&!P.dead){N.rv=(N.rv||0)+rdt;P.vel.multiplyScalar(Math.max(0,1-10*rdt));if(N.rv>2.4){N.rv=0;G.input.k.KeyE=0;tx(['rv',rv.p.id]);rv.p.down=false;flush();sfx('win')}}else N.rv=0}
    const sh=here(),near=sh.length>0,due=t-tF>=TICK;let urg=0;
    if(r&&!G.pup&&N.rdy&&N.peers.size){const U=['u'];for(const e of G.enemies){if(e.isBoss){if(!e.sc){e.sc=1;e.hp*=r.k;e.hpM*=r.k}const q=e.bq+(e.state==='walk'?'w':e.state==='stag'?'s'+Math.floor(e.t<(e.lt||0)?++e.sn||(e.sn=1):e.sn||0):'');e.lt=e.t;const ch=q!==e.k0;if(ch){e.k0=q;e.sq=(e.sq||0)+1}if(ch||due){e.st0=t;tx(['b',i2(e.pos.x),i2(e.pos.z),i2(e.yaw),Math.round(e.hp),Math.round(e.hpM),e.state,e.sq||0,Math.round(Math.min(e.t,30)*100),e.phase,e.tg?e.tg.id:N.id,Math.round((e.sd||0)*100),...(e.xd2?[e.xd2]:[])]);if(ch)urg=1}continue}
        reg(e);if(!e.nid)continue;if(e.dead){if(!e.xs){e.xs=1;const f=e.fall?.v;tx(['x',e.nid,f?i2(f.x/7):0,f?i2(f.z/7):0,f&&f.lengthSq()>30?1:0])}continue}
        const a=e.state==='atk',re=e.t<(e.lt||0)-.02,q=e.state+(a?e.an:e.state==='hurt'||e.state==='down'?(re?e.hn=(e.hn||0)+1:e.hn||0):'');e.lt=e.t;const ch=q!==e.k0;if(ch){e.k0=q;e.sq=(e.sq||0)+1}if(!ch&&!due)continue;let ok=1e9;for(const p of sh)ok=Math.min(ok,(p.pos.x-e.pos.x)**2+(p.pos.z-e.pos.z)**2);if(ok>=6400)continue;const iv=e.aggro?ok<900?0:TICK*1.7:ok<900?TICK*2.6:400;if(!ch&&t-(e.st0||0)<iv-4)continue;if(!ch&&!e.aggro&&e.lx===i2(e.pos.x)&&e.lz===i2(e.pos.z)&&t-(e.st0||0)<4000)continue;e.st0=t;e.lx=i2(e.pos.x);e.lz=i2(e.pos.z);if(ch)urg=1;
        U.push([e.nid,e.lx,e.lz,i2(e.yaw),Math.round(e.hp),Math.max(0,ST.indexOf(e.state)),e.sq||0,Math.round(Math.min(e.t,9)*100),e.tg?e.tg.id:N.id,(e.aggro?1:0)|(e.orb>0?2:0)|(e.frz>0?4:0)|(e.rage?8:0),a?e.K.atk.includes(e.a)?e.K.atk.indexOf(e.a):Math.max(0,e.K.atk.findIndex(A=>A===e.a||A.c===e.a.c&&A.d===e.a.d||A.nx&&A.nx===e.a.c&&A.d===e.a.d)):Math.round((e.hd||0)*100)])}if(U.length>1)tx(U)}
    if(r&&G.pup)for(let i=G.enemies.length-1;i>=0;i--){const e=G.enemies[i];if(e.isBoss||e.isDummy||e.isPart)continue;if(!e.nid){wipe(e);continue}if(e.cold>0&&(e.cold!==e.c0||e.frz>1&&!e.f0)&&t-(e.ct||0)>120){e.ct=t;if(e.frz>1)e.f0=1;e.c0=e.cold;toOwn(['fz',e.nid,+e.cold.toFixed(2),e.frz>1?1:0])}if(!(e.frz>0))e.f0=0}
    if(near?due||urg:t-tP>1000){tP=t;tx(me(near))}if(due||urg&&t-tF>26)flush()};
  // głośno i z drganiem tylko to, co blisko
  N.far=e=>N.many()&&!G.level.safe&&!e.isBoss&&Math.hypot(e.pos.x-G.player.pos.x,e.pos.z-G.player.pos.z)>34;
  /* ---------- na ekranie ---------- */
  const el=(id,c='')=>{const e=document.createElement('div');e.id=id;e.className=c;document.body.appendChild(e);return e},party=el('party'),inv=el('coinv'),dn=el('dwn');dn.innerHTML='<b></b><i></i>';inv.innerHTML='<b></b><span></span>';
  const banner=()=>{const on=N.canJoin()&&!G.fading;inv.classList.toggle('on',on);if(on){inv.firstChild.textContent=`${nameOf(N.inv.own)}: ${MAPS[N.inv.cf.m].n}`;inv.lastChild.innerHTML=N.auto&&G.smith?.on?'Dokończ kucie, potem ruszasz':N.auto?`Ruszacie razem za ${Math.max(1,Math.ceil(3-(N.at||0)))}`:'<kbd>J</kbd> Dołącz do wyprawy'}};
  addEventListener('keydown',e=>{if(e.code==='KeyJ'&&!e.repeat&&!e.target.matches?.('input,textarea')&&N.canJoin()&&!G.smith?.on)N.join()});
  const v3=new V;N.over=(cam,W,Hh)=>{const show=N.on&&G.mode==='play'&&!G.cut&&G.ui.cur!=='gate';party.classList.toggle('on',show&&N.peers.size>0);if(!N.on||!N.peers.size){if(party.firstChild)party.innerHTML='';if(dn.className)dn.className='';if(!N.on&&inv.className)inv.className='';return}
    for(const p of N.peers.values()){let c=p.card;if(!c||c.parentNode!==party){c=p.card=document.createElement('div');c.innerHTML='<b></b><u><i></i></u><small></small>';c.firstChild.textContent=p.name;party.appendChild(c)}const w=p.lv===''?'w menu':p.lv==='g'?'w grodzie':p.lv==='g1'?'na molo':p.lv[0]==='f'?'w kuźni':N.run&&!p.lv.startsWith('r'+N.run.rid+':')?'inna wyprawa':p.lv.endsWith(':1')?'u bossa':'na wyprawie',s=p.down?'powalony':p.dead?'poległ':p.here&&!G.level.safe?Math.round(p.pos.distanceTo(G.player.pos))+' m':w;if(c.t!==s){c.t=s;c.lastChild.textContent=s}c.className=p.down?'dn':p.dead?'dd':'';c.children[1].firstChild.style.width=p.hp*100+'%';
      let g=p.tag;if(!g){g=p.tag=document.createElement('div');g.className='ptag';g.innerHTML='<b></b><u><i></i></u>';g.firstChild.textContent=p.name;document.body.appendChild(g)}let on=show&&p.here&&!p.hid&&!!p.rig&&!G.ui.cur;if(on){v3.copy(p.pos);v3.y+=p.down?1.3:p.mount?2.9:2.15;v3.project(cam);on=v3.z<1&&Math.abs(v3.x)<1.1&&Math.abs(v3.y)<1.1}g.style.display=on?'':'none';if(on){g.style.transform=`translate(${(v3.x*.5+.5)*W}px,${(-v3.y*.5+.5)*Hh}px) translate(-50%,-100%)`;g.classList.toggle('dn',!!p.down);g.lastChild.firstChild.style.width=p.hp*100+'%'}}
    for(const c of[...party.children])if(![...N.peers.values()].some(p=>p.card===c))c.remove();
    const P=G.player,a=P.down>0?P.down/30:N.rv>0?N.rv/2.4:0;dn.className=a?'on':'';if(a){dn.firstChild.textContent=P.down>0?`Czekasz na pomoc: ${Math.ceil(P.down)}`:'Podnosisz';dn.lastChild.style.width=a*100+'%'}};
  /* menu pokoju i przenoszenie zapisu */
  const esc=s=>String(s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'})[c]);let nm0='';try{nm0=localStorage.getItem(KEYS+'-nm')||''}catch{}const url=new URLSearchParams(location.search),code0=(url.get('pokoj')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);N.link=code0;
  N.html=()=>{if(N.avail===undefined){N.check();return'<p class="dim">Szukam serwera pokoi.</p>'}if(!N.avail)return'<p>Drużyna działa w wersji gry na własnej stronie. Ta strona nie ma serwera pokoi.</p>';
    if(N.on){const L=[[N.id,N.name],...[...N.peers.values()].map(p=>[p.id,p.name])].sort((a,b)=>a[0]-b[0]);return`<div class="room"><small>Kod pokoju</small><strong>${N.code}</strong><button data-a="co:link">Kopiuj link do pokoju</button></div><ul class="crew">${Array.from({length:N.max},(_,i)=>{const p=L[i];return`<li class="${p?'':'no'}">${p?esc(p[1])+(p[0]===N.id?' <small>ty</small>':''):'Wolne miejsce'}</li>`}).join('')}</ul><p class="dim">${N.run?'Trwa wspólna wyprawa.':'Kto pierwszy ruszy z bramy grodu, ten wybiera krainę. Reszta rusza razem z nim.'}</p><button data-a="co:quit">Wyjdź z pokoju</button>`}
    return`<label class="cof">Twoje imię<input id="conm" maxlength="18" value="${esc(nm0||S.look?.name||'')}" placeholder="Kowal" autocomplete="off" spellcheck="false"></label><button class="go" data-a="co:make" ${busy?'disabled':''}>Załóż pokój</button><div class="coj"><input id="cocd" maxlength="5" value="${esc(code0)}" placeholder="KOD" aria-label="Kod pokoju" autocomplete="off" spellcheck="false"><button data-a="co:join" ${busy?'disabled':''}>Dołącz</button></div>${busy?'<p class="dim">Łączę.</p>':N.err?`<p class="coe">${N.err}</p>`:''}`};
  N.draw=()=>{const a=$('#mco');if(a&&document.body.classList.contains('title'))a.innerHTML=N.html();if(G.ui?.cur==='pause'&&G.ui.ptab==='co')G.ui.draw();banner()};
  const copy=async(t,box)=>{try{await Promise.race([navigator.clipboard.writeText(t),new Promise((_,n)=>setTimeout(n,900))]);return true}catch{if(box){box.value=t;box.focus();box.select();try{return document.execCommand('copy')}catch{}}return false}};
  N.cmd=async c=>{if(c==='make'||c==='join'){const n=document.querySelector('#panel.on #conm')||$('#conm'),k=document.querySelector('#panel.on #cocd')||$('#cocd');nm0=n?.value||'';N.connect(c==='make',k?.value,nm0)}else if(c==='quit')N.quit();else if(c==='link'){const u=`${location.origin}${location.pathname}?pokoj=${N.code}`;G.ui.note(await copy(u)?'Link skopiowany':'Kod pokoju: '+N.code)}};
  const gz=async(b,S_)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new S_('gzip'))).arrayBuffer());
  const packSv=async()=>{save();const j=localStorage.getItem(KEYS)||JSON.stringify(S),u=await gz(new TextEncoder().encode(j),CompressionStream);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return(S.north>1||S.items.some(i=>i.tier>9)?'ANV2.':'ANV1.')+btoa(s)};
  N.saveOut=async box=>{const t=await packSv();if(box)box.value=t;return await copy(t,box)?'Kod skopiowany. Wklej go w grze na drugim urządzeniu.':'Zaznacz kod i skopiuj go ręcznie.'};
  N.saveFile=async()=>{const u=URL.createObjectURL(new Blob([await packSv()],{type:'text/plain'})),a=document.createElement('a'),d=new Date(),n=String(S.look?.name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l').replace(/Ł/g,'L').replace(/[^\w-]+/g,'-').replace(/^-+|-+$/g,'');a.href=u;a.download=`anvilborn-${n?n+'-':''}${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.txt`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2e4);return self!==top?'Plik powinien być w pobranych. Jeśli go nie ma, użyj kodu poniżej.':'Plik jest w pobranych. Wczytaj go w grze na drugim urządzeniu.'};
  N.saveIn=async t=>{try{t=String(t||'').replace(/\s+/g,'');if(!/^ANV[12]\./.test(t)||t.length>4e5)throw 0;const s=atob(t.slice(5)),u=Uint8Array.from(s,c=>c.charCodeAt(0)),j=JSON.parse(new TextDecoder().decode(await gz(u,DecompressionStream)));if(j?.v!==1||!Array.isArray(j.items)||!j.eq||!j.mats)throw 0;return j}catch{return null}};
  if(location.hostname==='localhost')N.kick=()=>ws?.close(4009);
  N.saveUse=j=>{hold.v=null;try{localStorage.setItem(KEYS,JSON.stringify(j))}catch{}N.bye=1;ws?.close(1000);location.href=location.pathname};
  // czy ktokolwiek z drużyny podszedł do tego miejsca
  N.any=(x,z,r)=>[G.player,...N.many()?here():[]].find(p=>!p.dead&&Math.hypot(p.pos.x-x,p.pos.z-z)<r);
  // wejście z linku: od razu otwiera się okno drużyny z wpisanym kodem
  if(code0)N.check().then(ok=>{const f=()=>{const b=$('[data-mm=co]'),B=document.body.classList;if(B.contains('load'))return setTimeout(f,300);if(ok&&B.contains('title')&&!b.classList.contains('on'))b.click()};f()});
  return N}
