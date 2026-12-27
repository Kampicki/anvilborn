// Czwarta faza Marzanny: odrodzenie przez serce lewiatana i walka z tym, co z niej wyrosło
import {THREE,clamp,lerp,smooth,damp,angDiff,rnd,pick,TAU} from './util.js';
import {sfxPlay as sfx,music} from './audio.js';
import {bossCut} from './tele.js';
import {P as Q,kf} from './marzrig.js';
import {curve} from './film.js';
import {SK,RED,Sick,cords,floorVeins,glob} from './chora.js';
const V=THREE.Vector3,$=q=>document.querySelector(q),WET=0xff3a50,HY=.55;
export const REB='reborn',BORN=12.9,ST4=['reborn','rake','stab','leap','roots','pump','spew'];
// pozy olbrzymki: pochylona, ręce rozłożone, sierp przy lodzie
export const I4=Q(.26,.06,.03,.02,.10,0,[-.25,.75,.55,0],[-.55,.45,.35,0],.6),R4=Q(-.42,0,0,.22,-.70,0,[.62,-.10,.45,0],[.58,-.10,.40,0],.9),C4=Q(.58,0,0,-.42,-.35,0,[-.75,.95,.75,0],[-.85,.95,.6,0],.3),H4=Q(.62,.12,.10,-.40,.62,.12,[-1.0,.55,.35,0],[-1.0,.55,.35,0],.1),
  L4=Q(.18,.55,.10,0,.05,-.35,[-.1,-.4,.6,0],[-.35,1.2,.4,0],.5),P4=Q(.18,-.55,-.10,0,.05,.35,[-.1,1.2,.5,0],[-.35,-.5,.4,0],.5),W4=Q(-.20,0,0,.10,-.35,0,[.95,.35,.35,0],[1.0,.35,.3,0],1);
const mk=(b,Z)=>{const L=b.G.level;b.sk??=new Sick(b);return b.sk};
/* pełne wcielenie bez sceny: dla kogoś, kto dołączył później, i na końcu sceny */
export function become(b){if(b.big)return;const r=b.rig,L=b.G.level,s=b.sk;b.big=1;b.r=1.75;b.poise=b.poiseM=560;b.wet=0;b.br=1;b.cr=1;r.root.scale.setScalar(SK);for(const g of r.rib.g)g.L*=SK;for(const c of r.cap)c[2]*=SK;r.rib.first=1;r.lamp.distance=22;s.show(1);s.plant();b.lockAt=new V;b.trail.u.c.value.setHex(0xff4058);L.ph=4;L.fire=0;L.hs=1;L.still=0;if(L.hh)L.hh.visible=false;L.torn=1;if(!b.G.pup)b.hpM*=1.6;for(const p of L.thin){p.off=1;p.k=0;if(p.st===2)p.t=(p.op||15)-.5}b.name='Marzanna, Serce Lewiatana'}
const splash=(b,n,R=2)=>{const G=b.G,p=b.pos;for(let i=0;i<n;i++){const a=rnd(TAU),v=rnd(1,8);G.fx.blood.add(p.x+Math.sin(a)*R,.1,p.z+Math.cos(a)*R,Math.sin(a)*v,rnd(3,13),Math.cos(a)*v,rnd(.02,.075),2.2,pick([0xa01428,0xd02a3a,0x6a0c1c,0xf08a18]),11,.8)}};
/* ---- scena ---- */
export function reborn(b,dt,c){const G=b.G,L=G.level,T=b.t,me=c.me,s=b.sk,X=0,Z=-5,o={q:H4,sy:0,op:1,w:9,calm:.6,puff:0,fr:0},solo=!G.net.many(),HP=L.hp0;
  if(!b.ev){b.ev=1;b.en=0;b.ct=null;const F=(t,f)=>[t,f],bt=(v,k)=>q=>{L.kick?.();L.hs=k;if(!q){sfx('thud2',v);G.shake(.25+.3*(k-1)*4);for(let i=0;i<12;i++){const a=rnd(TAU),R=rnd(2,4.4);G.fx.sparks.add(HP.x+Math.sin(a)*R,HP.y+Math.cos(a)*R,HP.z+2,rnd(-2,2),rnd(-1,3),rnd(1,6),rnd(.03,.08),1.4,0xc8f0ff,10,0)}}};
    b.E=[F(.02,q=>{L.still=1;music('');if(!q){sfx('scream',.6);sfx('die')}G.shake(.9);G.slow(.25,1.5);const p=b.sink(b.pos.x,b.pos.z,4);p.hot=0;p.m.material.uniforms.h.value=.1;p.hold=1;L.fire=0}),
      F(1.5,q=>{if(!q){sfx('splash2',.7);b.burst(40)}}),
      F(2.7,()=>{b.hideBar=1;G.ui.boss();for(const p of b.pl)p.to=0}),
      // cisza, a potem jedno uderzenie
      F(3.5,q=>{b.pos.set(X,0,Z);b.vel.set(0,0,0);b.yaw=0;if(!me.dead){const i=(G.net.id||0)%4;me.pos.set([0,2.4,-2.4,4.6][i],0,9.2);me.pos._x=undefined;me.vel.set(0,0,0);me.yaw=Math.PI;me.x=null;if(me.state!=='dead')me.state='still'}b.cd0=cords(HP,b.pos);L.scene.add(b.cd0);if(!q)sfx('deepb')}),
      F(4.1,bt(.45,1.03)),F(5.0,bt(.5,1.06)),F(5.6,bt(.6,1.10)),F(6.0,bt(.7,1.14)),F(6.3,bt(.8,1.18)),F(6.52,bt(.9,1.22)),
      // lód wokół serca pęka, tętnice strzelają w wodę
      F(6.75,q=>{L.hs=1.12;if(L.hb)L.hb.im.visible=false;L.sk=.55;if(!q){sfx('crack2',.55);sfx('shim2');sfx('squish');G.shake(1.1);G.fx.flash(HP.clone().add(new V(0,0,5)),RED,130,.5);for(let i=0;i<170;i++){const a=rnd(TAU),R=rnd(2,4.6);G.fx.sparks.add(HP.x+Math.sin(a)*R,HP.y+Math.cos(a)*R,HP.z+rnd(0,3),Math.sin(a)*rnd(2,9),rnd(-1,7),rnd(1,11),rnd(.05,.16),2.2,0xbfeaff,11,0)}}}),
      F(7.25,q=>{const p=b.sink(X,Z,5.2);p.sick=1;p.m.material.uniforms.s.value=1;p.hold=1;if(!q){sfx('splash2',.8);splash(b,50,2);G.shake(.7)}}),
      F(7.45,q=>{if(!q){sfx('creak');sfx('growl',.5)}}),
      // serce wpada do wody
      F(8.45,q=>{if(L.hh)L.hh.visible=false;L.sk=1;b.fv.visible=true;b.fv.U.k.value=0;b.fvt=1;become(b);b.sy=-12;if(!q){sfx('splash2',.5);sfx('blast',.7);G.shake(1.3);G.fx.flash(new V(X,2,Z),RED,170,.7);splash(b,150,2.6);G.fx.wave(X,Z,24,20,RED);L.kick?.()}}),
      ...[0,1,3,2].map((i,n)=>F(8.95+n*.24,q=>{if(q)return;const f=s.L[i].f;sfx('slam');sfx('stone',.8);G.shake(.7);G.fx.crack(f.x,f.z,2.6,RED,.9);G.fx.chips(f.x,f.z,14,0xbfe8f6,6);G.fx.dust(f.x,.1,f.z,6,.8,0xe0c8d4,3)})),
      F(9.95,q=>{if(!q){sfx('splash2',.55);sfx('creak');splash(b,90,2.4);G.shake(.8)}}),
      F(11.0,q=>{sfx('roar',.42);sfx('scream',.42);sfx('dragon',.5);music('boss4d');G.shake(1.4);G.ui.title('Serce Lewiatana','Zima nie chce umrzeć');G.fx.flash(b.pos.clone().setY(6),RED,140,.7);for(const v of[16,22])G.fx.wave(X,Z,26,v,RED);splash(b,70,2);b.hideBar=0;b.hp=1;G.ui.boss();for(const p of b.pl)p.to=0})]}
  if(b.cd0){const U=b.cd0.material.uniforms;U.b.value=1.02*smooth(6.75,7.25,T);U.a.value=1.02*smooth(7.5,8.45,T)}
  while(b.en<b.E.length&&T>=b.E[b.en][0]){const e=b.E[b.en++];e[1](T-e[0]>.35)}
  if(!me.dead){me.inv=Math.max(me.inv,1);if(T>3.5&&me.state==='free')me.state='still'}
  // ciało: tonie, a potem wychodzi większe
  if(T<3.5){o.q=kf(T,[[0,H4],[.9,H4],[1.6,W4],[3,W4]]);o.sy=-7*Math.pow(smooth(1.0,2.7,T),1.3);o.op=T>2.8?0:1}
  else if(T<8.45){o.sy=-12;o.op=0;if(L.hh&&T>7.5){L.torn=1;const k=smooth(7.5,8.45,T),u=k*k;L.hh.position.set(lerp(HP.x,X,u),lerp(HP.y,-1.6,u)+Math.sin(k*Math.PI)*2.6,lerp(HP.z,Z,u));L.hs=lerp(1.12,.17,u);L.hh.rotation.z=.5*Math.sin(k*9)*k}}
  else{const rs=smooth(9.45,10.75,T);b.sy=o.sy=lerp(lerp(-12,-7.9,smooth(8.45,9.0,T)),HY,rs);o.q=kf(T,[[8.45,C4],[10.2,C4],[10.75,H4],[11.0,R4],[12.2,R4],[12.8,I4]]);o.w=11;o.jaw=smooth(10.9,11.05,T)*smooth(12.4,12.0,T);o.open=smooth(10.6,11.0,T)*smooth(12.9,12.3,T);o.puff=.3*o.jaw;o.fr=2*o.jaw;
    s.L.forEach((l,j)=>{const n=[0,1,3,2].indexOf(j),t0=8.95+n*.24;if(T<t0+.02){s.home(l,TV);const k=smooth(t0-.42,t0,T);s.act(j,lerp(b.pos.x,l.f.x,Math.min(1,k*1.4)),k<.7?lerp(-3,6.5,k/.7):lerp(6.5,0,(k-.7)/.3),lerp(b.pos.z,l.f.z,Math.min(1,k*1.4)),1);l.w=1}});
    if(T>11){const k=smooth(11.1,12.5,T);b.hp=Math.max(1,b.hpM*k);G.ui.boss()}if(o.jaw>.5&&Math.random()<dt*60)splash(b,1,1.4)}
  if(b.fv)b.fv.U.k.value=T>8.45?1.25*smooth(8.45,11.2,T):0;
  // kamera: jedna gładka droga od gracza do serca i z powrotem
  if(T>2.2&&T<BORN&&!me.dead&&!G.cut){const c0=G.cam;b.ct=[[2.2,...c0.pos.toArray(),...c0.tgt.toArray(),c0.fov],[4.3,3.6,4.4,-7.5,0,7.0,-22,46],[6.7,1.8,3.4,-8.6,0,7.4,-22,44],[7.8,6.2,3.8,3.5,0,5.6,-15,54],[8.9,7.2,2.2,6.8,0,2.6,-5,54],[10.2,5.2,1.5,9.0,0,4.6,-5,56],[11.6,2.2,1.7,11.4,0,6.0,-5,60],[BORN,me.pos.x+.5,3.6,15.4,me.pos.x+.3,3.0,2,58]];if(b.en>4)b.ct.splice(0,1,[2.2,3.6,4.4,-7.5,0,7,-22,46]);document.body.classList.add('cine');const p=new V,t=new V;G.cut=()=>{if(b.state!==REB||me.dead||b.gone2){return p&&b.ct?{p,t,f:58}:null}const k=curve(b.ct,clamp(b.t,2.2,BORN));p.set(k[0],Math.max(.5,k[1]),k[2]);t.set(k[3],k[4],k[5]);return{p,t,f:k[6]}};b.cut=G.cut;
    if(solo){const e=b.skb=document.createElement('button');e.id='skp';e.textContent='Spacja: pomiń';const go=ev=>{if(ev.type==='keydown'&&ev.code!=='Space')return;ev.preventDefault?.();ev.stopPropagation?.();if(b.state===REB&&b.t>2.4&&b.t<10.7)b.t=10.7;b.unskip()};b.unskip=()=>{removeEventListener('keydown',go,true);e.remove();b.unskip=null};addEventListener('keydown',go,true);e.onclick=go;document.body.appendChild(e)}}
  if(T>10.75)b.unskip?.();
  if(T>=BORN){finish(b);c.next(.5,.9)}return o}
/* koniec sceny: sterowanie wraca, gracz ma pełne siły */
export function finish(b){if(b.gone2)return;b.gone2=1;const G=b.G,me=G.player,L=G.level;b.unskip?.();if(b.cd0){b.cd0.removeFromParent();b.cd0.geometry.dispose();b.cd0.material.dispose();b.cd0=null}become(b);L.sk=1;if(b.fv){b.fv.visible=true;b.fv.U.k.value=1.25}b.phase=4;b.hideBar=0;if(!G.pup)b.hp=b.hpM;if(L.hb)L.hb.im.visible=false;
  if(b.cut&&G.cut===b.cut){G.cut=null;document.body.classList.remove('cine')}if(!me.dead){if(me.state==='still')me.state='free';me.hp=me.hpM;me.sta=me.staM;me.brn=me.psn=0;me.flasks=Math.max(me.flasks,G.flaskM?.()||2);me.lock=b;G.cam.yaw=me.yaw=Math.atan2(b.pos.x-me.pos.x,b.pos.z-me.pos.z);G.ui.hud()}G.ui.boss()}
const TV=new V,TP=new V;
/* ---- ataki ---- */
export function choose(b,d,rel){const p=b.hp/b.hpM,h=b.lv,o=[];b.nP=(b.nP||0)+1;if(b.nP>(h?4:3)){b.nP=0;return b.begin('pump')}
  if(d<8.5)o.push('rake','rake','stab');if(d<5&&Math.abs(rel)>1.6)o.push('leap');if(d>8)o.push('leap','leap','stab');o.push('roots','spew');if(p<.5)o.push('roots','leap');const f=o.filter(x=>x!==b.last);b.begin(pick(f.length?f:o))}
export function four(b,dt,c){const{P,me,d,face,t,lv,pup,next}=c,G=b.G,L=G.level,s=b.sk,k0=b.hp<b.hpM*.45?1:0,o={q:I4,w:14,tf:b.yaw,tk:3,want:0,dir:face,snap:6,calm:1.1,open:0,jaw:0,sy:0},x=b.pos.x,z=b.pos.z,at=(a,R,y,i,w=1)=>s.act(i,x+Math.sin(a)*R,y,z+Math.cos(a)*R,w);
  switch(b.state){
  // szpon zamiata pół areny, potem drugi
  case'rake':{const N=2+(lv?1:0)+k0*(lv?1:0),D=b.n?1.02:1.28,v=t/D,e=b.n%2?-1:1,i=e>0?0:1;o.q=kf(v,[[0,I4],[.34,e>0?L4:P4],[.50,e>0?L4:P4],[.62,e>0?P4:L4],[1,I4]]);o.w=v>.5&&v<.66?30:14;if(v<.42){o.tf=face;o.tk=5}if(v>.2&&v<.5&&d>5.5){o.want=8;o.snap=14}
    const a=b.yaw+e*(v<.50?lerp(.5,1.75,smooth(.05,.40,v)):lerp(1.75,-1.45,smooth(.50,.64,v))),R=v<.5?5.2:7.4,y=v<.5?lerp(.5,4.2,smooth(.05,.35,v)):lerp(1.5,.9,smooth(.5,.56,v));if(v<.80)at(a,R,y,i,smooth(0,.12,v));o.jaw=v>.45&&v<.7?.6:0;
    if(!b.did&&v>=.55){b.did=1;sfx('whoosh',1);G.shake(.45);bossCut(b,6.4,WET,{l:e<0,h:1.5,A:1.5,d:.42});bossCut(b,5.2,0xffffff,{l:e<0,h:1.9,A:1.4,d:.3});if(b.melee(6.6,1.45,35,{big:1,kb:11})==='parry')break}
    if(v>=1){if(b.n<N-1&&d<12){b.n++;b.t=0;b.did=0}else next(.65,1.15)}break}
  // seria pchnięć w miejsce, gdzie stoisz
  case'stab':{const N=4+lv+k0,D=.66,u=(t-.45)/D,i=Math.floor(u),f=u-i;o.tf=face;o.tk=2.6;o.q=kf(t,[[0,I4],[.4,C4],[.45+N*D,C4],[.9+N*D,I4]]);if(t>.45&&i<N){if(b.n<=i){b.n=i+1;b.did=0;const l=Math.hypot(P.pos.x-x,P.pos.z-z)||1,m=Math.min(10.5,l+1e-3);b.gx=x+(P.pos.x+P.vel.x*.28-x)*m/l;b.gz=z+(P.pos.z+P.vel.z*.28-z)*m/l}const j=i%2;s.act(j,b.gx,f<.62?lerp(2.5,6.4,smooth(0,.5,f)):lerp(6.4,-.35,smooth(.62,.78,f)),b.gz,1);if(!b.did&&f>.76){b.did=1;sfx('slam');sfx('stone',.9);G.shake(.5);G.fx.crack(b.gx,b.gz,2,RED,.7);G.fx.chips(b.gx,b.gz,10,0xbfe8f6,6);G.fx.flash(TV.set(b.gx,.8,b.gz),RED,60,.22);if(me.inv<=0&&Math.hypot(me.pos.x-b.gx,me.pos.z-b.gz)<2.0)me.hit(30*b.dm,TV.set(b.gx+.1,0,b.gz),{big:1,kb:6,up:3,unblock:1})}}if(t>1.0+N*D)next(.6,1.1);break}
  // skok przez arenę
  case'leap':{const A=.72,F=.86;if(t<A){o.tf=face;o.tk=6;o.q=kf(t,[[0,I4],[.4,C4],[A,C4]]);o.sy=-.9*smooth(0,.6,t);if(!b.gl&&t>.15){b.gl=1;sfx('creak');sfx('growl',.6)}const m=L.R-3;b.gx=P.pos.x+P.vel.x*.35;b.gz=P.pos.z+P.vel.z*.35;const l=Math.hypot(b.gx,b.gz);if(l>m){b.gx*=m/l;b.gz*=m/l}b.ox=x;b.oz=z}
    else if(t<A+F){const u=(t-A)/F,h=4*u*(1-u);if(!b.did){b.did=1;sfx('whoosh',.6);G.fx.dust(x,.1,z,14,1,0xe0c8d4,4);G.shake(.4)}o.q=u<.55?W4:kf(u,[[.55,W4],[.95,H4]]);o.air=1;o.sy=b.air=h*7.5;b.sy=HY+o.sy;const e=smooth(0,1,u);if(!pup||!b.np){b.pos.x=lerp(b.ox,b.gx,e);b.pos.z=lerp(b.oz,b.gz,e)}b.vel.set(0,0,0);o.w=18}
    else{b.air=0;o.sy=-1.1*Math.exp(-(t-A-F)*3.5);o.q=kf(t-A-F,[[0,H4],[.5,H4],[1.1,I4]]);o.w=24;if(b.did===1){b.did=2;s.plant();sfx('slam');sfx('blast',.7);sfx('crack2',.6);G.shake(1.2);G.fx.crack(b.pos.x,b.pos.z,5,RED,1.2);G.fx.chips(b.pos.x,b.pos.z,34,0xbfe8f6,9,1);G.fx.flash(b.pos.clone().setY(1.5),RED,160,.4);if(me.inv<=0&&Math.hypot(me.pos.x-b.pos.x,me.pos.z-b.pos.z)<5.1)me.hit(41*b.dm,b.pos,{big:1,kb:12,up:6,unblock:1});b.ring(12+lv,26,24)}if(t>A+F+1.25)next(.6,1.1)}break}
  // tętnice wychodzą spod lodu: trzy gwiazdy, każda obrócona
  case'roots':{const N=3+k0,D=.92;o.tf=face;o.tk=1.2;o.q=kf(t,[[0,I4],[.35,W4],[.7,C4],[.5+N*D,C4],[1+N*D,I4]]);o.w=16;o.jaw=.5;if(!b.gl){b.gl=1;b.ga=face;sfx('squish');sfx('growl',.7)}for(const e of[0,1])if(t>.35&&t<.5+N*D)at(b.yaw+(e?-1:1)*.85,3.4,.25*Math.max(0,Math.sin(t*9)),e,1);if(b.n<N&&t>.72+b.n*D){const M=5,a=b.ga+b.n*Math.PI/M;b.n++;sfx('crack2',.8);sfx('squish');G.shake(.55);L.kick?.();for(let i=0;i<M;i++)b.row(a+i/M*TAU,8,3.6,.03,.030,0,2)}if(t>1.15+N*D)next(.6,1.1);break}
  // serce wali tak mocno, że żebra się rozchodzą: pierścienie, a potem chwila na zemstę
  case'pump':{const N=3+(lv?1:0),D=.86,E=1.05+N*D,W=lv>1?2.5:3.1;o.tf=face;o.tk=t<E?1.4:.3;o.open=smooth(.3,.9,t)*smooth(E+W+.5,E+W,t);o.jaw=t<E?.9*Math.max(0,Math.sin((t-.7)*Math.PI/D))+.1:0;o.q=t<E?kf(t,[[0,I4],[.6,R4],[E,R4]]):kf(t-E,[[0,R4],[.5,H4],[W,H4],[W+.6,I4]]);o.sy=t<E?0:-1.15*smooth(0,.6,t-E)*smooth(W+.6,W,t-E);o.w=13;if(!b.gl){b.gl=1;sfx('deepb')}if(b.n<N&&t>1.05+b.n*D){b.n++;L.kick?.();sfx('thud2',.6);G.shake(.7);const h=s.heart(TP);G.fx.flash(h,RED,150,.35);for(let i=0;i<26;i++)G.fx.blood.add(h.x,h.y,h.z,rnd(-4,4),rnd(-1,6),rnd(-4,4),rnd(.04,.1),1.5,pick([0xa01428,0xd02a3a]),10,.7);b.ring(11+lv*.8,25,25)}if(t>E&&!b.did){b.did=1;sfx('creak');if(!b.told){b.told=1;G.ui.note('Serce odsłonięte')}}b.bare=t>E-.1&&t<E+W?1:0;if(t>E+W+.6){b.bare=0;next(.5,1)}break}
  // pluje chorą krwią
  case'spew':{const D=2.1;o.tf=face;o.tk=2.2;o.q=kf(t,[[0,I4],[.5,R4],[.8,Q(.35,0,0,-.05,-.2,0,[.3,.5,.4,0],[.3,.5,.4,0],.8)],[D-.3,Q(.35,0,0,-.05,-.2,0,[.3,.5,.4,0],[.3,.5,.4,0],.8)],[D+.3,I4]]);o.jaw=smooth(.3,.7,t)*smooth(D,D-.3,t);if(!b.gl){b.gl=1;sfx('squish');sfx('growl',.5)}const n=7+lv*2+k0*2,q=b.xd2||[P.pos.x,P.pos.z,0];if(b.n<n&&t>.8+b.n*.11){const i=b.n++,a=q[2]+i*2.4,R=i?1.6+i*.75:0,X=q[0]+Math.sin(a)*R,Z=q[1]+Math.cos(a)*R;b.rig.j.hd.updateWorldMatrix(true,false);if(Math.hypot(X,Z)<L.R-.5)G.shots.push(glob(G,TV.set(0,0,.35).applyMatrix4(b.rig.j.hd.matrixWorld),X,Z,.95+.05*(i%3),21*b.dm,s.hm,b));if(i%2===0)sfx('squish')}if(t>D+.5)next(.6,1.1);break}}
  return o}
/* znaki na lodzie */
export function marks(b,put,RD){const s=b.state,t=b.t*(b.rage||1),lv=b.lv,k0=b.hp<b.hpM*.45?1:0;
  if(s==='rake'){if(!b.did)put('',{R:b.r+6.6,A:1.45,k:t/(b.n?1.02:1.28)/.55})}
  else if(s==='stab'){const u=(t-.45)/.66,i=Math.floor(u),f=u-i;if(t>.45&&i<4+lv+k0&&!b.did&&b.n===i+1)put('',{x:b.gx,z:b.gz,R:2.0,k:f/.76,c:RD})}
  else if(s==='leap'){if(t<1.58&&b.gx!==undefined)put('',{x:b.gx,z:b.gz,R:5.1,k:t/1.58,c:RD})}
  else if(s==='roots'){const N=3+k0,n=b.n,T=.72+n*.92,W=n?.80:.60;if(n<N&&t>T-W&&b.ga!==undefined)for(let i=0;i<5;i++)put('r'+i,{yaw:b.ga+n*Math.PI/5+i/5*TAU,R:17,H:1.25,r0:3,k:(t-T+W)/W,c:RD})}
  else if(s==='pump'){const T=1.05+b.n*.86;if(b.n<3+(lv?1:0)&&t>T-.7)put('',{R:3.4,k:(t-T+.7)/.7,c:RD})}
  else if(s===REB&&b.t>9.6&&b.t<11)put('',{R:6,k:(b.t-9.6)/1.4,c:RD})}
export {floorVeins,Sick,HY};
