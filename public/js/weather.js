// Pogoda na wyprawach: mgła, deszcz, burza z piorunami, a na przełęczy zamieć. Działa jako mnożnik na światło ustawione przez poziom
import {THREE,WET,rnd,pick,TAU,clamp,lerp,smooth} from './util.js';
import {S} from './data.js';
import {W} from './world.js';
import {sfxPlay as sfx,weatherSnd} from './audio.js';
import {bolt} from './runes.js';
const V=THREE.Vector3;
// s słońce, h światło nieba, d zasięg widzenia, g szarość, r opad, w kałuże, wi wiatr
const K={clear:{n:'',s:1,h:1,d:1,g:0,r:0,w:0,wi:0},mist:{n:'gęsta mgła',s:.42,h:1.08,d:.27,g:.60,r:0,w:.15,wi:0},rain:{n:'deszcz',s:.30,h:.98,d:.60,g:.82,r:.66,w:.85,wi:.35},storm:{n:'burza',s:.12,h:.82,d:.50,g:.94,r:1,w:1,wi:.8}};
const SNOW={s:.30,h:1.12,d:.20,g:.80};
const F=['s','h','d','g','r','w','wi'],N=[0,700,1300,2100];
export function makeWeather(G){
  const cur={...K.clear},T={kind:'clear',left:0,sees:1};let L=null,mesh=null,off=new V,cold=0,fl=0,flT=0,nx=6,strikes=[],e0=1,said=0;
  const u={o:{value:off},vh:{value:0},k:{value:0},c:{value:0},col:{value:new THREE.Color()}};
  const build=()=>{const n=N[3],g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);const p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=Math.random();g.setAttribute('q',new THREE.InstancedBufferAttribute(p,3));g.instanceCount=n;
    mesh=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,uniforms:u,vertexShader:`uniform vec3 o;uniform float c;attribute vec3 q;varying vec2 v;varying float a;void main(){
      vec3 B=vec3(30.,18.,30.);float s=.82+.36*fract(q.x*91.7);vec3 p=q*B+o*s;if(c>.5){p.x+=sin(o.y*.35+q.z*40.)*.7;p.z+=cos(o.y*.28+q.x*50.)*.6;}p=mod(p-cameraPosition+B*.5,B)-B*.5+cameraPosition;
      vec3 w=mix(normalize(vec3(.09,-1.,.05)),normalize(vec3(.92,-.32,.42)),c);float l=mix(.62,.13+.10*fract(q.z*33.),c);vec3 e=cameraPosition-p;vec3 sd=normalize(cross(w,e));float dd=length(e);float wd=mix(.0085,.014+.024*fract(q.y*57.),c)*max(1.,dd*.20);
      p+=sd*position.x*wd-w*position.y*l*s;v=vec2(position.x,position.y);a=smoothstep(.8,2.4,dd)*smoothstep(15.,10.,dd);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader:`uniform float k,c;uniform vec3 col;varying vec2 v;varying float a;void main(){float e=max(1.-abs(v.x),0.),t=mix(v.y*(1.-v.y)*3.,sin(v.y*3.14159),c);float q=clamp(e*t*a*k*mix(.62,.95,c),0.,1.);if(q<.008)discard;gl_FragColor=vec4(col,q);}`}));mesh.frustumCulled=false;mesh.renderOrder=7};
  const count=()=>{if(mesh)mesh.geometry.instanceCount=Math.round(N[clamp(+S.opt.far||2,1,3)]*(G.dynDet?G.dynDet()>1?.4:G.dynDet()?.7:1:1))};
  const set=(k,now)=>{T.kind=k;T.left=k==='clear'?rnd(80,170):k==='storm'?rnd(70,120):rnd(80,150);if(now)Object.assign(cur,K[k]);said=0};
  // jasny cios z nieba: najpierw iskry i krąg na ziemi, po chwili piorun
  const warn=(x,z)=>{const y=L.h(x,z),m=new THREE.Mesh(new THREE.RingGeometry(.9,1,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:new THREE.Color(1.0,1.8,3.2),transparent:true,opacity:.1,depthWrite:false,blending:2})),d=new THREE.Mesh(new THREE.CircleGeometry(1,40).rotateX(-Math.PI/2),m.material.clone());for(const q of[m,d]){q.position.set(x,y+.14,z);q.scale.setScalar(2.6);L.scene.add(q)}d.material.color.setRGB(.3,.6,1.3);strikes.push({x,y,z,t:0,m,d})};
  const boom=s=>{const t=new V(s.x,s.y,s.z),P=G.player;bolt(G,t.clone().add(new V(rnd(-5,5),30,rnd(-5,5))),t,0x9ac4ff,.30,5,.42);G.fx.flash(t.clone().setY(s.y+1.6),0xa8ccff,260,.45);fl=1;flT=0;sfx('thunder',1);G.shake(.7*clamp(1.5-Math.hypot(P.pos.x-s.x,P.pos.z-s.z)/18));G.fx.wave(s.x,s.z,3.2,16,0x9ac4ff);G.fx.dust(s.x,s.y,s.z,14,.9,0x6a6460,4);G.fx.spark(t,new V(0,1,0),34,7,0xbfe0ff,.02,10,.7);
    const near=(e,r)=>Math.hypot(e.pos.x-s.x,e.pos.z-s.z)<2.6+r;for(const e of G.pup?[]:[...G.enemies])if(!e.dead&&near(e,e.r||.4))e.hurt(e.isBoss?20:Math.min(e.hpM*.55,60+(e.zone||0)*40),{dir:new V(e.pos.x-s.x,.4,e.pos.z-s.z).normalize(),from:t,poise:60,heavy:true,w:'blunt',kd:1});
    if(!P.dead&&P.inv<=0&&near(P,.2))P.hit(12+P.hpM*.14,t,{kb:8,big:1,unblock:1})};
  T.pick=()=>S.runs<=1||Math.random()<.42?'clear':pick(['mist','rain','rain','storm']);T.roll=(l,fk)=>{L=l;strikes=[];fl=0;off.set(0,0,0);nx=8;e0=l.scene.environmentIntensity;Object.assign(cur,K.clear);const k=K[fk]?fk:T.pick();set(+S.opt.wth?k:'clear',true);if(!mesh)build();l.scene.add(mesh);count();T.tick(0);return T.name()};
  T.set=set;T.cur=cur;T.strike=warn;T.name=()=>T.kind==='clear'?'':cold>.5&&K[T.kind].r?'zamieć':K[T.kind].n;
  T.end=()=>{weatherSnd(0,0);mesh?.removeFromParent();for(const s of strikes){s.m.removeFromParent();s.d.removeFromParent()}strikes=[];L=null;T.sees=1};
  T.tick=dt=>{if(!L||G.level!==L)return;const P=G.player,on=+S.opt.wth;if(!on&&T.kind!=='clear')set('clear');
    if(dt&&on&&!G.pup&&(T.left-=dt)<0){const o=T.kind,n=o==='clear'?pick(['rain','rain','mist','storm']):o==='rain'&&Math.random()<.45?'storm':o==='storm'?pick(['rain','clear']):'clear';set(n);if(S.runs<=1&&n==='storm')set('rain')}
    const k=K[T.kind],r=1-Math.exp(-dt*.16);for(const f of F)cur[f]+=(k[f]-cur[f])*r;
    cold=L.name==='highland'?smooth(1.08,1.5,L.zoneF||0):0;const c=cold*clamp(cur.r*1.5),m=f=>lerp(cur[f],SNOW[f],c),s=m('s'),h=m('h'),d=m('d'),g=m('g');
    if(cur.r>.3&&said<1&&k.r){said=1;if(!G.fading&&!G.ui.cur)G.ui.note(cold>.5?'Nadchodzi zamieć':T.kind==='storm'?'Burza. Uważaj na niebieskie kręgi':'Zaczyna padać')}
    // błyski
    if(T.kind==='storm'&&cur.r>.6&&dt&&cold<.5&&!G.cut){if((nx-=dt)<0){nx=rnd(3.5,8);if(Math.random()<.42&&!G.fading&&!P.dead&&Math.hypot(P.pos.x-L.home.x,P.pos.z-L.home.z)>14){const e=Math.random()<.4&&G.enemies.find(q=>q.aggro&&!q.dead&&Math.hypot(q.pos.x-P.pos.x,q.pos.z-P.pos.z)<22),a=rnd(TAU),R=rnd(1.5,7);e?warn(e.pos.x,e.pos.z):warn(P.pos.x+P.vel.x*.5+Math.cos(a)*R,P.pos.z+P.vel.z*.5+Math.sin(a)*R)}else{fl=rnd(.45,.8);flT=0;const q=rnd(.6,2.4);setTimeout(()=>G.level===L&&sfx('thunder',lerp(.75,.3,q/2.4)),q*1000)}}}
    for(let i=strikes.length-1;i>=0;i--){const q=strikes[i];q.t+=dt;const f=clamp(q.t/1.35);q.m.material.opacity=.25+.75*f;q.d.material.opacity=.05+.4*f*f;q.d.scale.setScalar(2.6*f+.01);if(Math.random()<dt*50)G.fx.sparks.add(q.x+rnd(-2.2,2.2),q.y+.1,q.z+rnd(-2.2,2.2),0,rnd(1,4),0,.013,.6,0x9ac8ff,-3,.6);if(f>=1){q.m.removeFromParent();q.d.removeFromParent();strikes.splice(i,1);boom(q)}}
    let b=0;if(fl>0){flT+=dt;b=fl*(Math.exp(-flT*9)+.7*Math.exp(-Math.abs(flT-.16)*22));if(flT>.8)fl=0}
    // światło i mgła
    const sc=L.scene,fg=sc.fog,H=L.hem,SU=L.SU;L.sun.intensity*=s;H.intensity=H.intensity*h+b*5;sc.environmentIntensity=e0*lerp(1,.72,g)*(1+b*2.2);L.vk=clamp(s*1.1-.1);
    const gc=(q,a,lum=1)=>{const y=(q.r*.3+q.g*.55+q.b*.15)*lum;q.setRGB(lerp(q.r,y*.88,a),lerp(q.g,y*1.0,a),lerp(q.b,y*1.16,a))};
    gc(fg.color,g,lerp(.90,1.7,c));gc(H.color,g*.6);gc(L.sun.color,g*.7);if(b){fg.color.r+=b*.22;fg.color.g+=b*.28;fg.color.b+=b*.42}fg.far*=d;fg.near=10*d;(SU.fgm??={value:0}).value=clamp((1-d)*1.9);SU.hor.value.copy(fg.color);gc(SU.mid.value,g,lerp(.9,1.15,c));gc(SU.sc.value,g,.35);
    if(b){SU.mid.value.r+=b*.16;SU.mid.value.g+=b*.22;SU.mid.value.b+=b*.40}
    if(!T.top)T.top=new WeakMap;if(!T.top.has(L))T.top.set(L,SU.top.value.clone());SU.top.value.copy(T.top.get(L)).lerp(fg.color,g*.55);
    WET.value=lerp(WET.value0??0,1,cur.w*(1-cold));T.sees=lerp(1,.62,clamp((1-d)*1.3));
    // opad
    const rn=cur.r;mesh.visible=rn>.02;if(rn>.02){u.k.value=rn*lerp(1,1.1,cold);u.c.value=cold>.5?1:0;const q=u.c.value;off.x+=dt*(q?11:1.8);off.y-=dt*(q?3.6:19);off.z+=dt*(q?5:1);u.col.value.copy(fg.color).multiplyScalar(q?1.5:1.35).addScalar(q?.20+b*.4:.10+b*.5);
      if(!q&&dt)for(let i=dt*rn*70;i>0;i--){if(i<1&&Math.random()>i)break;const a=rnd(TAU),R=rnd(1,9),x=P.pos.x+Math.cos(a)*R,z=P.pos.z+Math.sin(a)*R,y=L.h(x,z);G.fx.sparks.add(x,y+.03,z,rnd(-.4,.4),rnd(.5,1.1),rnd(-.4,.4),.006,.18,0x8894a0,9,.4)}}
    weatherSnd(rn*(1-cold),Math.max(cur.wi,cold*rn*1.2))};
  T.count=count;return T}
