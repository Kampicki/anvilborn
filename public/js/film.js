// Przerywnik po Welmirze: korona, zgaszone palenisko i droga na północ. Każde ujęcie to jedna gładka ścieżka kamery, między miejscami malowane plansze
import {THREE,B,M,stdMat,clamp,lerp,smooth,rnd,TAU,rng} from './util.js';
import {up,give,save,MATS} from './data.js';
import {sfxPlay as sfx} from './audio.js';
import {W} from './world.js';
import {sample} from './anim.js';
const V=THREE.Vector3,$=q=>document.querySelector(q),ICE=0x86c4ff,wait=t=>new Promise(r=>setTimeout(r,t));
/* Zimna Korona w skali dłoni: złota obręcz obrośnięta lodem, dwa zęby ułamane jak u Welmira */
let CG;const crownG=()=>CG??=(()=>{const b=new B(),R=rng(6),GO=0xb4862e,r=.112;b.put(new THREE.CylinderGeometry(1,1,1,34,1,true),GO,[0,.022,0],[0,0,0],[r,.040,r],[.34,1,0,6]);b.put(new THREE.CylinderGeometry(1,1,1,34,1,true).scale(-1,1,1),0x5a4018,[0,.022,0],[0,0,0],[r*.955,.040,r*.955],[.5,.8,0,6]);for(const y of[.002,.042])b.tor(0xd0a448,r,.0055,[0,y,0],[Math.PI/2,0,0],M.metal);
  for(let i=0;i<11;i++){const a=i/11*TAU,br=i===3||i===8,h=(br?.022:i===0?.105:i%2?.058:.076),x=Math.sin(a),z=Math.cos(a);b.put(new THREE.CylinderGeometry(br?.007:.001,.0165,h,4,1),GO,[x*(r+.004),.044+h/2,z*(r+.004)],[z*.16,a,-x*.16],[1,1,.40],M.metal);b.put(new THREE.OctahedronGeometry(i===0?.013:.0085),i%2?0x8a1c30:0x1f8a80,[x*(r+.003),.022,z*(r+.003)],[0,a,0],[1,1.2,.6],[.10,.25,.7,0])}
  for(let i=0;i<30;i++){const a=R()*TAU,h=.025+R()*.055,x=Math.sin(a),z=Math.cos(a),dn=R()<.35;b.put(new THREE.CylinderGeometry(.0006,.0055+R()*.004,h,5),[0x8fd0ff,0xc4eaff,0x5aa4e8][i%3],[x*(r+.006),(dn?.0-h/2:.040+h/2),z*(r+.006)],[(dn?Math.PI:0)+z*.3,a*0,-x*.3],[1,1,1],[.06,.05,.30,0])}
  return b.geo()})();
export const crown=()=>{const g=new THREE.Group(),m=new THREE.Mesh(crownG(),stdMat({detail:.2})),l=new THREE.PointLight(ICE,3,7,1.6);m.castShadow=true;l.position.y=.12;g.add(m,l);g.m=m;g.l=l;g.scale.setScalar(1.35);return g};
/* pęknięcia na kopule: jasne szczeliny rosną od świetlika w dół */
const DOME=(q,a,k=.93)=>{const r=lerp(29.4,4.2,Math.pow(q,1.35))*k;return new V(Math.sin(a)*r,(18+9*Math.sin(q*Math.PI/2))*k,Math.cos(a)*r)};
const cracks=()=>{const p=[],u=[],ix=[],R=rng(12),C=new V(0,6,0),line=(q,a,n,st,w,u0,sl,dep)=>{const L=[],K=[];let dr=0;for(let i=0;i<=n;i++){const A=DOME(q,a);L.push(A);K.push([q,a]);const r=Math.hypot(A.x,A.z);dr=dr*.35+(R()-.5)*1.5;q=clamp(q-st*(.75+R()*.5),.0,1);a+=(dr+sl)/r}
    L.forEach((A,i)=>{const k=i/n,W=w*Math.pow(1-k,.7)*(.75+R()*.5)+.02,T=L[Math.min(n,i+1)].clone().sub(L[Math.max(0,i-1)]).normalize(),S=T.cross(C.clone().sub(A).normalize()).normalize().multiplyScalar(W),o=p.length/3;p.push(A.x-S.x,A.y-S.y,A.z-S.z,A.x+S.x,A.y+S.y,A.z+S.z);const uu=u0+k*(1-u0);u.push(0,uu,1,uu);if(i<n)ix.push(o,o+1,o+2,o+2,o+1,o+3);if(dep<2&&i>1&&i<n-2&&R()<(dep?.30:.42))line(K[i][0],K[i][1],4+R()*6|0,st*.8,W*.62,uu,(R()<.5?-1:1)*(.8+R()*1.1),dep+1)})};
  for(let i=0;i<8;i++)line(.995,i/8*TAU+R()*.35,24,.036,.20+.10*(i%3===0),0,0,0);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,uniforms:{k:{value:0},t:W.t},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float k,t;void main(){float e=smoothstep(k,k-.05,u.y);if(e<.01)discard;float a=smoothstep(0.,.35,u.x)*smoothstep(1.,.65,u.x),h=smoothstep(k-.22,k,u.y);gl_FragColor=vec4(mix(vec3(.55,1.05,1.9),vec3(2.4,2.8,3.2),h)*(1.+.2*sin(t*5.+u.y*9.)),a*e);}'}));m.frustumCulled=false;return m};
/* gładka ścieżka: krzywa przez wszystkie punkty w zadanych chwilach, bez szarpnięć i bez cięć */
export const curve=(K,t)=>{let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const n=K[0].length-1,a=K[i],b=K[i+1],h=b[0]-a[0],u=clamp((t-a[0])/h),u2=u*u,u3=u2*u,o=[],tg=(j,c)=>{const p=K[j-1],q=K[j+1];return p&&q?(q[c]-p[c])/(q[0]-p[0]):0};for(let c=1;c<=n;c++)o.push((2*u3-3*u2+1)*a[c]+(u3-2*u2+u)*h*tg(i,c)+(3*u2-2*u3)*b[c]+(u3-u2)*h*tg(i+1,c));return o};
// miejsce kamery za plecami gracza, takie samo jak w grze: koniec ujęcia przechodzi w sterowanie bez skoku
const behind=(x,y,z,yaw,D)=>{const s=Math.sin(yaw),c=Math.cos(yaw),tx=x-c*.5,ty=y+1.58,tz=z+s*.5,L=D*Math.cos(.28);return[tx-s*L,ty+Math.sin(.28)*D,tz-c*L,tx,ty,tz,56]};
export function installFilm(G,{S,HUBS}){
  // łup z wyprawy przerwanej zamknięciem karty: spokojna chwila oddaje całość, walka tyle co po śmierci
  G.lostBag=()=>{const b=S.lb;S.lb=null;if(!b)return;const k=b.f?Math.min(1,.4+.12*up('pack')):1,sp=Math.round((b.s||0)*k);let n=0;for(const q in b.m||{})if(MATS[q]){const v=Math.round(b.m[q]*k);if(v){give(q,v);n+=v}}S.sparks+=sp;save();if(n||sp)setTimeout(()=>G.ui.note(`Odzyskany łup z przerwanej wyprawy: ${n} szt. i ${sp} iskier`),1600)};
  /* odtwarzacz: jedno ujęcie = czas, ścieżka, zdarzenia i ruch. Spacja kończy cały film */
  let F=null;const p=new V,t=new V;
  const open=()=>{let e=$('#film');if(!e){e=document.createElement('div');e.id='film';document.body.appendChild(e)}e.className='';e.innerHTML='<div class="fr"></div><p></p><button>Spacja: pomiń</button>';F={e,skip:0,tx:e.querySelector('p'),fr:e.querySelector('.fr')};const sk=ev=>{if(ev.type==='keydown'&&!['Space','Enter','Escape'].includes(ev.code))return;ev.preventDefault?.();ev.stopPropagation();F.skip=1;F.nx?.()};F.sk=sk;addEventListener('keydown',sk,true);e.querySelector('button').onclick=sk;document.body.classList.add('cine');return F};
  const close=()=>{removeEventListener('keydown',F.sk,true);F.e.remove();F=null;document.body.classList.remove('cine')};
  const say=s=>{if(!F)return;if(s){F.tx.textContent=s;F.tx.className='on'}else F.tx.className=''};
  const shot=o=>new Promise(res=>{let T=0,n=0,done=0;const E=(o.ev||[]).slice().sort((a,b)=>a[0]-b[0]),end=()=>{if(done)return;done=1;res()};G.film.T=()=>T;G.cut=dt=>{if(F?.skip&&!done){end()}const d=Math.min(dt,.05)*(G.fspd||1);T=Math.min(o.len,T+d);while(n<E.length&&T>=E[n][0])E[n++][1]();o.up?.(T,d);const k=curve(o.path(T),T);p.set(k[0],k[1],k[2]);t.set(k[3],k[4],k[5]);if(T>=o.len)end();return{p,t,f:k[6]}}});
  const pause=ms=>new Promise(r=>{F.nx=r;setTimeout(r,F.skip?0:ms/(G.fspd||1))});
  // plansza: tło i postacie na dwóch warstwach, jak w historii świata
  const img=n=>[`tex/lore${n}.webp`,`tex/lore${n}f.webp`].map(u=>{const i=new Image;i.src=u;return i});
  const plate=(I,k,s)=>{const d=document.createElement('div');d.className='sc on s'+k;d.style.transition='none';d.append(...I);F.fr.replaceChildren(d);F.e.classList.add('pl');say(s)};
  const unplate=()=>F.e.classList.remove('pl');
  /* 1. Sala bez Grobu: korona w dłoni, pęka kopuła */
  G.crownDrop=at=>{const L=G.level,c=crown(),x=clamp(at.x,-13,13),z=clamp(at.z,-13,13);c.position.set(x,1.05,z);L.scene.add(c);let a=0;const f=(tm,dt)=>{a+=dt||0;if(c.held)return;c.position.y=1.05+.07*Math.sin(a*1.7);c.rotation.y=a*.7;c.l.intensity=5+1.5*Math.sin(a*3);if(Math.random()<(dt||0)*16)G.fx.sparks.add(x+rnd(-.3,.3),rnd(.3,1.4),z+rnd(-.3,.3),0,rnd(.2,.7),0,.018,1.1,ICE,-.3,.4)};L.upd.push(f);
    const u={x,z,r:2.2,y:1.5,t:'Podnieś Zimną Koronę',act:()=>{G.use.splice(G.use.indexOf(u),1);takeCrown(c,x,z)}};G.use.push(u)};
  const lift=k=>({aR:[lerp(-1.25,-2.78,k),lerp(-.10,-.02,k),lerp(-.05,-.16,k)],fR:[lerp(-.35,-.20,k),0,0],hR:[.2,0,0],aL:[lerp(-.2,.15,k),0,lerp(.25,.45,k)],t:[lerp(.16,-.12,k),0,0],hd:[lerp(.05,-.42,k),0,0]});
  const inHand=(P,c,w,q0,s='R')=>{const h=P.rig.j['h'+s];h.updateWorldMatrix(true,false);const q=new V(0,-.13,.02).applyMatrix4(h.matrixWorld);c.position.lerpVectors(q0,q,w)};
  const takeCrown=async(c,x,z)=>{const P=G.player,L=G.level;open();c.held=1;{const T=$('#title');if(T)T.className=''}G.ui.hud?.();const wp=P.rig.weapon,sh=P.rig.shield;P.mount?.off?.();P.lock=null;P.state='still';P.t=0;let yaw=Math.atan2(x-P.pos.x,z-P.pos.z);const d=Math.hypot(x-P.pos.x,z-P.pos.z);if(d<.2)yaw=P.yaw;const y0=P.yaw,dy=Math.atan2(Math.sin(yaw-y0),Math.cos(yaw-y0)),sx=P.pos.x,sz=P.pos.z,ex=x-Math.sin(yaw)*.80,ez=z-Math.cos(yaw)*.80,s=Math.sin(yaw),co=Math.cos(yaw),q0=c.position.clone(),r0=c.rotation.y;if(wp)wp.visible=false;if(sh)sh.visible=false;
    const O=(f,r,y)=>[ex+s*f+co*r,y,ez+co*f-s*r],cr=cracks();L.scene.add(cr);const C=G.cam,first=[C.pos.x,C.pos.y,C.pos.z,C.tgt.x,C.tgt.y,C.tgt.z,C.fov],B0=behind(ex,0,ez,yaw,6);
    const K=[[0,...first],[1.7,...O(1.9,1.5,1.35),...O(.5,0,1.15),44],[3.4,...O(2.3,.55,.62),...O(.15,0,2.25),50],[4.7,...O(2.1,-.35,.55),...O(-1.2,0,5.0),58],[6.1,...O(1.1,-1.7,1.0),...O(-3.0,.2,5.2),60],[7.6,...O(-2.6,-2.0,2.5),...O(1.2,-.3,2.6),58],[9.2,...B0]];
    const sc=P.sc={k:7,p:b=>({...b})};let lt=0;
    await shot({len:9.2,path:()=>K,ev:[[.5,()=>sfx('step')],[1.15,()=>{sfx('latch2');sfx('shim2')}],[3.1,()=>{sfx('deepb');G.shake(.5);G.fx.flash(c.position.clone(),ICE,40,.7);G.fx.wave(ex,ez,15,11,ICE)}],[3.5,()=>{sfx('crack2',.6);sfx('stone',.6);G.shake(.7)}],[4.3,()=>{sfx('crack2',.5);G.shake(.5)}],[5.2,()=>{sfx('slam');sfx('stone',.5);G.shake(.6)}],[7.4,()=>sfx('shim2')]],up:(T,dt)=>{const w=smooth(0,.8,T);P.pos.x=lerp(sx,ex,w);P.pos.z=lerp(sz,ez,w);P.yaw=y0+dy*smooth(0,.7,T);const k=smooth(1.5,3.0,T)*smooth(7.4,6.2,T),on=smooth(.5,1.0,T)*smooth(8.1,7.3,T);sc.p=b=>{const l=lift(k),o={...b};for(const j in l)o[j]=l[j].map((v,i)=>lerp((b[j]||[0,0,0])[i],v,on));return o};
        inHand(P,c,smooth(1.0,1.55,T),q0);c.rotation.y=r0+T*.5;c.l.intensity=5+9*smooth(2.8,3.2,T)*smooth(6.6,5.2,T);c.scale.setScalar(1.35*Math.max(.001,smooth(8.0,7.3,T)));c.l.visible=T<8;cr.material.uniforms.k.value=1.06*smooth(3.3,5.8,T);
        // odłamki lodu i kurz spod kopuły
        lt+=dt;if(T>3.5&&T<7&&lt>.05){lt=0;for(let i=0;i<3;i++){const a=rnd(TAU),r=rnd(1,12);G.fx.sparks.add(ex+Math.sin(a)*r,rnd(8,15),ez+Math.cos(a)*r,rnd(-.4,.4),rnd(-3,-1),rnd(-.4,.4),rnd(.03,.09),2.2,i?0xbfe4ff:0x9a9a98,6,.2)}if(Math.random()<.5){const a=rnd(TAU),r=rnd(3,11);G.fx.chips(ex+Math.sin(a)*r,ez+Math.cos(a)*r,7,0xbfe4ff,4)}}}});
    cr.material.uniforms.k.value=1.06;c.removeFromParent();P.sc=null;P.state='free';if(P.rig.weapon)P.rig.weapon.visible=!G.noWep;if(P.rig.shield)P.rig.shield.visible=P.st?.wt.type_!=='bow';P.yaw=yaw;P.pos.x=ex;P.pos.z=ez;G.cam.yaw=yaw;G.cam.pitch=.28;G.cut=null;close();G.ui.hud();G.ui.note('Zimna Korona. Połóż ją w ogniu kuźni')};
  /* 2. Kuźnia: ogień gaśnie, młot nie zostawia śladu */
  const forge=async()=>{const L=G.level,P=G.player,c=crown(),An=L.anvil,C=G.cam;L.scene.add(c);G.noW2=1;P.state='still';P.t=0;P.lock=null;P.vel.set(0,0,0);const x0=P.pos.x,z0=P.pos.z,y0=P.yaw,sx=-.15,sz=-3.75,dy=Math.atan2(Math.sin(Math.PI-y0),Math.cos(Math.PI-y0)),wp=()=>P.rig.weapon;if(wp())wp().visible=false;if(P.rig.shield)P.rig.shield.visible=false;const cc=L.coals?.material.color,cc0=cc?.clone();c.l.intensity=2;
    const first=[C.pos.x,C.pos.y,C.pos.z,C.tgt.x,C.tgt.y,C.tgt.z,C.fov],fire=new V(0,1.22,-5.35),top=new V(An.x,An.y+.02,An.z),hold=new V;
    const blue=new THREE.PointLight(0x6ab4ff,0,11,1.4);blue.position.set(0,1.7,-4.9);L.scene.add(blue);const cs=L.fires.map(f=>[]);L.fires.forEach((f,i)=>f.traverse(o=>{const u=o.material?.uniforms?.c;if(u)cs[i].push([u.value,u.value.clone()])}));const CB=new THREE.Color(0x4aa8ff);
    const K=[[0,...first],[2.2,1.75,1.75,-3.1,-.05,1.35,-5.0,44],[4.4,1.35,1.55,-3.35,-.02,1.28,-5.3,38],[7.0,1.9,1.62,-2.7,-.1,1.30,-4.8,42],[9.2,3.0,1.70,-1.6,.0,1.20,-3.2,46],[11.6,2.35,1.50,.55,.0,1.10,-1.2,44],[13.6,2.05,1.46,.75,.02,1.22,-.80,42],[15.6,1.75,1.42,.70,.0,1.16,-.70,40],[18.2,.80,1.25,.30,.0,1.06,-.5,32],[21.4,.55,1.20,.18,.0,1.05,-.5,30]];
    const sc=P.sc={k:9,p:null,o:null},arm={aL:[-1.05,.18,-.05],fL:[-.55,0,0],aR:[-1.05,-.18,.05],fR:[-.55,0,0]};let ham=0;
    const strike=T0=>[T0,()=>{const q=top.clone();q.y+=.13;sfx('anvil',523);sfx('shim2');G.shake(.28);G.fx.spark(q,new V(.3,.5,.6),26,3,ICE,.009,7,.8);G.fx.flash(q,ICE,9,.18)}];
    await shot({len:21.4,path:()=>K,ev:[[2.0,()=>sfx('sizzle')],[2.7,()=>{sfx('hiss2');sfx('deepb');G.fx.flash(fire,ICE,40,.6);G.shake(.3)}],[3.6,()=>{sfx('sizzle');G.music('')}],[4.6,()=>say('Zgasło. Ona wciąż jest głodna.')],[8.2,()=>say('')],[8.0,()=>sfx('latch2')],[11.5,()=>sfx('clang')],[12.0,()=>{ham=1;P.rig.setWeapon({type:'tool',tier:0});if(wp())wp().visible=true;if(P.rig.shield)P.rig.shield.visible=false;sfx('latch2')}],strike(13.42),strike(14.92),[16.0,()=>say('Tego żelaza nie ruszy żaden piec w dolinie.')],[20.6,()=>say('')]],
      up:(T,dt)=>{const w=smooth(0,1.2,T),wk=smooth(9.1,11.3,T);
        // podejście do ognia, potem obrót i droga do kowadła
        if(T<9.05){sc.v=null;P.pos.x=lerp(x0,sx,w);P.pos.z=lerp(z0,sz,w);P.yaw=y0+dy*smooth(0,.8,T)-(T>8.4?Math.PI*smooth(8.4,9.2,T):0)}else{P.yaw=y0+dy-Math.PI*smooth(8.4,9.2,T);const z=lerp(sz,An.z-.78,wk),vz=dt?(z-P.pos.z)/dt:0;sc.v=wk<1?[0,vz]:null;if(wk>=1){P.pos.z=An.z-.78}P.pos.x=lerp(sx,0,wk)}
        // dłonie i korona
        const r=P.rig,g=(a,b,q)=>smooth(a,b,T)*q;for(const s of'LR')r.j['h'+s].updateWorldMatrix(true,false);hold.set(0,-.10,.03).applyMatrix4(r.j.hL.matrixWorld).add(new V(0,-.10,.03).applyMatrix4(r.j.hR.matrixWorld)).multiplyScalar(.5);
        const a1=smooth(.3,1.0,T)*(1-smooth(2.5,3.1,T)),a2=smooth(7.5,8.0,T)*(1-smooth(11.5,12,T)),A=Math.max(a1,a2),inF=smooth(1.7,2.5,T)*(1-smooth(7.6,8.3,T)),onA=smooth(11.1,11.7,T);
        c.position.copy(hold).lerp(fire,inF).lerp(top,onA);c.position.y+=.18*Math.sin(Math.PI*inF)*(inF<1?1:0);c.rotation.y=.4+T*.12*(1-onA);c.scale.setScalar(1.35*smooth(.1,.7,T));
        if(!ham){sc.p=null;if(A>.01){const reach=smooth(1.4,2.3,T)*(1-smooth(2.5,3,T))+smooth(7.3,7.9,T)*(1-smooth(8.0,8.5,T))+smooth(10.9,11.4,T)*(1-smooth(11.6,12,T));sc.o={};for(const j in arm)sc.o[j]=arm[j].map((v,i)=>v*A+(i===0?-.22*reach:0))}else sc.o=null}
        else{sc.o=null;const h=T<13?0:T<14.35?(T-12.85)/1.15:T<15.9?(T-14.35)/1.15:0;sc.k=h>.34&&h<.62?30:12;sc.p=b=>sample('mine',clamp(h),b)}
        // ogień oddaje ciepło koronie: błękitnieje, maleje i gaśnie
        const cold=smooth(2.6,3.2,T),out=smooth(3.2,4.6,T);L.heat=lerp(0,-.77,out);cc?.copy(cc0).multiplyScalar(1-.93*smooth(3.0,5.2,T));L.fires.forEach((f,i)=>{f.scale.multiplyScalar(Math.max(.001,(1+.5*Math.sin(Math.PI*smooth(2.6,3.3,T)))*(1-out)));for(const[v,o]of cs[i])v.copy(o).lerp(CB,cold)});
        blue.intensity=26*cold*(1-.62*out);c.l.intensity=(2+16*smooth(2.6,4.6,T))*(1-.72*smooth(11,12.4,T));if(T>2.6&&T<4.8&&Math.random()<dt*70)G.fx.flames.add(rnd(-.9,.9),rnd(1.1,1.6),-5.4+rnd(-.4,.4),0,0,0,.4,.6,.4);
        if(T>2.7&&T<9)for(let i=0;i<2;i++)if(Math.random()<dt*26){const a=rnd(TAU),q=rnd(.5,1.5);G.fx.sparks.add(Math.sin(a)*q,rnd(.9,2),-5.1+Math.cos(a)*q*.5,-Math.sin(a)*q*.8,.1,-Math.cos(a)*q*.4,.02,.9,T<5?0xffa050:ICE,-.1,.3)}}});
    return()=>{c.removeFromParent();blue.removeFromParent();L.heat=0;cc?.copy(cc0);cs.forEach(l=>l.forEach(([v,o])=>v.copy(o)));P.sc=null;if(ham||1)P.rebuild()}};
  /* 3. Brama i sanie */
  const gate=async()=>{const P=G.player,L=G.level,h=L.h;P.state='still';P.pos.set(.2,h(.2,-15),-15);P.yaw=Math.PI;if(P.rig.weapon)P.rig.weapon.visible=true;const sc=P.sc={v:[0,-1.55],k:14},g=z=>h(0,z);const K=[[0,-1.5,g(-9)+1.5,-9.4,.2,g(-16)+1.45,-17,50],[2.6,-2.5,g(-13)+2.1,-12.6,.1,g(-20)+1.7,-21,50],[5.2,-1.2,g(-18)+4.6,-14.4,0,g(-26)+2.6,-28,52],[7.6,0,g(-22)+8.4,-16.4,0,g(-36)+5.2,-42,54]];
    await shot({len:7.6,path:()=>K,ev:[],up:()=>{}});P.sc=null};
  /* 4. Północ: kamera schodzi z nieba za plecy gracza */
  const north=async()=>{const P=G.player,L=G.level;P.state='still';const y=P.yaw,s=Math.sin(y),c=Math.cos(y),O=(f,r,u)=>[P.pos.x+s*f+c*r,P.pos.y+u,P.pos.z+c*f-s*r],E=behind(P.pos.x,P.pos.y,P.pos.z,y,L.cd||4.7),K=[[0,...O(-19,7,15),...O(16,0,3),54],[2.6,...O(-15,5.5,9.5),...O(12,0,2.4),54],[5.0,...O(-8.5,1.5,4.6),...O(5,0,1.9),55],[6.8,...E]];await shot({len:6.8,path:()=>K,ev:[[2.0,()=>G.ui.title(HUBS[1].n,HUBS[1].s)]]})};
  let busy=0;G.film=async()=>{if(busy||S.north!==1)return;busy=1;const P=G.player;G.ui.close?.();open();const I6=img(6),I7=img(7),nd=HUBS[1].need?.();let clean=null;
    try{clean=await forge();
      if(!F.skip){await Promise.race([Promise.all(I6.map(i=>i.decode().catch(()=>{}))),wait(3000)]);plate(I6,1,'Morgran przywiózł ją z północy. Z kuźni w brzuchu okrętu.');await pause(1250)}
      clean();clean=null;S.north=2;save();
      if(!F.skip){G.toGrod('gate');P.state='still';await pause(5600);say('');await pause(500);const g=gate();await wait(60);unplate();await g}
      if(!F.skip){await Promise.race([Promise.all(I7.map(i=>i.decode().catch(()=>{}))),wait(3000)]);plate(I7,2,'');sfx('wail',.4);await pause(1250)}else plate(I7,2,'');
      const t0=performance.now();await nd;G.cut=null;P.sc=null;G.setHub(1);G.toGrod('gate');P.state='still';const left=4600-(performance.now()-t0);if(!F.skip&&left>0)await pause(left);
      if(!F.skip){const q=north();await wait(60);unplate();await q}else{unplate();G.ui.title(HUBS[1].n,HUBS[1].s);await wait(500)}
    }catch(e){console.error(e);clean?.();if(S.hub!==1){S.north=2;save();G.cut=null;close();busy=0;P.sc=null;P.state='free';return G.sleigh(1)}}
    P.sc=null;P.state='free';G.cam.yaw=P.yaw;G.cam.pitch=.28;G.cut=null;close();G.ui.hud();busy=0}}
