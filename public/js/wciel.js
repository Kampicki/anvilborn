// Wcielenia Czarnoboga: dawni bossowie z ich prawdziwymi atakami. Czekają schowani, a bóg wskakuje w nich na jeden atak
import {THREE} from './util.js';
import {Boss} from './boss.js';
import {Kowal} from './kowal.js';
import {Lich} from './lich.js';
import {Marz} from './marz.js';
import {Enemy} from './enemies.js';
import {needKowal} from './models.js';
import {needBeasts} from './beasts.js';
import {needFoes} from './foes2.js';
export const needWciel=G=>Promise.all([G.mon,needKowal(),needBeasts(),needFoes()]);
const T=[{n:'Grumhog',c:0xff5a30,mk:G=>new Boss(G),at:['charge','spin'],s:'squeal'},{n:'Asterion',c:0xffa040,mk:G=>{const e=new Enemy(G,'king',0,0,2,{},{});e.aggro=true;return e},at:[3,4],s:'bull'},{n:'Morgran',c:0xff8020,mk:G=>new Kowal(G),at:['leap','slam'],s:'growl'},{n:'Welmir',c:0x48f0dc,mk:G=>new Lich(G),at:['over','spin'],s:'wail'},{n:'Marzanna',c:0x9adcff,mk:G=>{const m=new Marz(G);m.sk?.show(0);if(m.fv)m.fv.visible=false;return m},at:['twirl','skate'],s:'scream'}];
export class Wciel{
  constructor(b){this.b=b;const G=b.G,s=G.level.scene,tc=G.player.torch;this.L=T.map((t,i)=>{const n0=new Set(s.children);let p=null;try{p=t.mk(G)}catch(e){console.error('wcielenie',t.n,e);return null}const g=new THREE.Group();for(const o of s.children.slice())if(!n0.has(o))g.add(o);g.visible=false;s.add(g);p.hp=p.hpM=1e9;return{t,p,g,i}});G.player.torch=tc;G.level.ph=1}
  start(i,k){const b=this.b,o=this.L[i];this.stop();if(!o)return false;const p=o.p,G=b.G;this.o=o;this.T=0;o.g.visible=true;p.pos.copy(b.pos);p.pos.y=0;p.pos._x=undefined;p.vel.set(0,0,0);p.yaw=b.yaw;p.hp=p.hpM=1e9;p.poise=p.poiseM=1e9;p.dead=false;p.air=0;p.phase=2;p.op=1;p.sy=0;p.fl=0;p.cd=9;p.np=undefined;p.tg=b.tg;p.tn=1e12;
    if(p.K?.king&&!p.isBoss){p.dmg=25*b.dm;p.state='chase';p.startAtk(p.K.atk[o.t.at[k]]);p.big0=1}else{p.dm=b.dm*(p.isMarz?.95:p.isKowal?.80:.88);if(p.isMarz){p.br=0;p.cr=1;p.wet=0;p.phase=1}p.begin(o.t.at[k])}return true}
  // true = atak skończony
  up(dt){const o=this.o,b=this.b;if(!o)return true;const p=o.p;this.T+=dt;p.tg=b.tg;p.hp=p.hpM;p.poise=1e9;if(b.fl>.9)p.fl=1;const st=p.state;p.update(dt);b.pos.x=p.pos.x;b.pos.z=p.pos.z;b.yaw=p.yaw;b.air=p.air||0;b.r=Math.min(1.3,p.r);const e=['walk','idle','chase','stun'].includes(p.state);if(e||this.T>7){this.stop();return true}return false}
  parried(){this.o?.p.parried?.()}
  stop(){const o=this.o;if(!o)return;if(o.p.trail)o.p.trail.on=false;o.g.visible=false;this.o=null;this.b.air=0;this.b.r=1}
  dispose(){this.stop();for(const o of this.L){if(!o)continue;if(o.p.remove)o.p.remove();else{o.p.trail?.rm();o.p.rig.root.removeFromParent()}o.g.removeFromParent()}this.L=[]}
}
export const names=T.map(t=>t.n),cols=T.map(t=>t.c),snd=T.map(t=>t.s);
