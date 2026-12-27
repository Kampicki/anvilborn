// Ostatnie wcielenie Marzanny: serce lewiatana wrasta w kukłę. Kościane szpony z pleców, rozprute żebra, poroże i żyły w lodzie
import {THREE,B,M,stdMat,rng,TAU,clamp,lerp,smooth,damp,rnd,noise} from './util.js';
import {SB,weave,chain,tube,paint} from './morze0.js';
import {limb,W} from './world.js';
import {shard} from './gkit.js';
import {iceMat} from './marzkit.js';
import {sfxPlay as sfx} from './audio.js';
const V=THREE.Vector3,BN=[.55,0,0,5.3],MT=[.24,.05,0,5.3],AMB=[.07,.04,1.1,0],RED=0xff2848;
export const SK=1.72;const LA=1.85,LB=3.05;
/* serce: ten sam kształt co pod sklepieniem */
export const heartF=(x,y,z)=>{const p=new V(x,y,z).normalize();let r=1;r+=.16*Math.exp(-((p.x-.45)**2+(p.y-.45)**2+(p.z-.35)**2)*4)+.13*Math.exp(-((p.x+.55)**2+(p.y-.35)**2+(p.z-.2)**2)*5);r-=.10*Math.exp(-((p.x*.8+p.y*.45-.05)**2)*60)*smooth(-.2,.4,p.z);r+=.05*(noise(p.x*5+3,p.y*5+p.z*4)-.5)+.02*Math.sin(p.y*9+p.x*14);const t=smooth(.3,-1,p.y);return[p.x*r*(1-.42*t)+.20*t,p.y*r*1.28-.10*t,p.z*r*.86*(1-.35*t)]};
const arc=(b,c,f,n,r0,r1,m,k=9)=>{let p=null;for(let i=0;i<=n;i++){const q=f(i/n);if(p)limb(b,c,p,q,lerp(r0,r1,(i-1)/n),lerp(r0,r1,i/n),m,k);p=q}};
let GA,GB,GR,GH,GV,GJ,GT,GP;
/* szpon: udo z guzami i ścięgnem, potem długi kościany sierp */
const segA=()=>GA??=(()=>{const b=new B(),R=rng(5);arc(b,0xd8c8a4,u=>[0,u*LA,.12*Math.sin(u*3.1)],7,.155,.105,BN,11);b.sph(0xcdbb94,[.21,.19,.21],[0,0,0],[0,0,0],BN,14);b.sph(0xcdbb94,[.185,.17,.20],[0,LA,0],[0,0,0],BN,14);for(const e of[-1,1])arc(b,0x7a1424,u=>[e*.10+.03*Math.sin(u*7),u*LA,.12*Math.sin(u*3.1)-.10+.05*Math.sin(u*5+e)],9,.050,.036,MT,7);for(let i=0;i<4;i++)shard(b,[(R()-.5)*.12,.4+i*.36,.20],[(R()-.5)*.6,.35,1],.055+R()*.03,.24+R()*.26,{sd:i+2,seg:6,c:0xf08a18,m:AMB});return b.geo()})();
const segB=()=>GB??=(()=>{const b=new B(),f=u=>[0,u*LB,.42*Math.sin(u*2.7)*(1-u*.25)];arc(b,0xe2d4b2,f,13,.125,.006,BN,11);for(let i=1;i<10;i++){const q=f(i/11);b.cone(0xd6c6a0,.045*(1-i*.06),.26*(1-i*.05),[0,q[1],q[2]+.14*(1-i*.05)],[1.25,0,0],BN,6)}for(const e of[-1,1])arc(b,0x8a1628,u=>{const q=f(u*.62);return[e*(.08-.05*u),q[1],q[2]-.09+.03*Math.sin(u*9+e)]},9,.040,.010,MT,7);return b.geo()})();
/* połowa klatki żeber: pięć łuków zamykających się nad sercem */
const ribs=()=>GR??=(()=>{const b=new B();for(let i=0;i<5;i++){const y=.36-i*.20,L=[.74,.86,.86,.76,.58][i];arc(b,0xdccca6,u=>{const a=lerp(.15,2.35,u);return[Math.sin(a)*L*.62,y+.10*Math.sin(u*3)-.10*u,-.10+(1-Math.cos(a))*L*.50]},9,.062,.014,BN,8)}return b.geo()})();
const hrt=()=>GH??=(()=>{const g=new THREE.IcosahedronGeometry(1,14),P=g.attributes.position;for(let i=0;i<P.count;i++)P.setXYZ(i,...heartF(P.getX(i),P.getY(i),P.getZ(i)));g.computeVertexNormals();return g})();
const veinG=()=>GV??=(()=>{const b=new B(),R=rng(91);for(let k=0;k<15;k++){let a=k*2.4,y=.85-(k%6)*.12,p=null;for(let i=0;i<9;i++){const q=Math.sqrt(Math.max(.02,1-y*y)),n=heartF(Math.sin(a)*q,y,Math.cos(a)*q).map(v=>v*1.01);if(p)limb(b,0xffffff,p,n,.050*(1-i*.09),.050*(1-(i+1)*.09),[1,0,0,0],6);p=n;a+=(R()-.5)*.5;y-=.17;if(y<-.96)break}}return b.geo()})();
// żuchwa z kłami: wisi pod maską i rozwiera się przy krzyku
const jawG=()=>GJ??=(()=>{const b=new B();arc(b,0xd8c8a2,u=>{const a=(u-.5)*2.9;return[Math.sin(a)*.235,-.03-.05*Math.cos(a),.04+Math.cos(a)*.245]},14,.040,.040,BN,8);b.sph(0x2a0408,[.19,.045,.19],[0,-.03,.10],[0,0,0],[.2,0,.05,0],14);for(let i=0;i<9;i++){const a=(i/8-.5)*2.3,l=.12+.07*(i%2)+(i===1||i===7?.10:0);b.cone(0xf2e8cc,.022,l,[Math.sin(a)*.235,l*.5-.05,.04+Math.cos(a)*.245],[Math.cos(a)*-.16,0,Math.sin(a)*.1],BN,6)}return b.geo()})();
/* to, co obrasta ciało: poroże, kolce kręgosłupa, bursztyn w ranach i ścięgna */
const rot=J=>GT??=(()=>{const b=new SB('h'),R=rng(23),tr=chain(J,['h','t','n'],.4);
  b.on('hd');for(const e of[-1,1]){arc(b,0x6a5246,u=>[e*(.17+1.18*Math.sin(u*1.7)),4.46+1.55*u*u+.34*u,-.10-.55*Math.sin(u*2.4)],12,.105,.010,BN,10);for(const[u,l,k]of[[.34,.62,.2],[.55,.72,-.1],[.75,.52,.25]]){const p=[e*(.17+1.18*Math.sin(u*1.7)),4.46+1.55*u*u+.34*u,-.10-.55*Math.sin(u*2.4)];arc(b,0x7a604e,v=>[p[0]+e*k*l*v,p[1]+l*v*.95,p[2]+l*.45*v*v],5,.050*(1.2-u),.006,BN,7)}}
  // pęknięta maska: bursztyn rozsadza ją od środka
  for(let i=0;i<11;i++){const a=.55+(R()-.5)*1.1,y=4.12+R()*.36;shard(b,[Math.sin(a)*.215,y,Math.cos(a)*.20+.05],[Math.sin(a),.35+R()*.5,Math.cos(a)*.6],.030+R()*.028,.14+R()*.26,{sd:i+3,seg:6,c:0xf08a18,m:AMB})}
  // kolce wzdłuż pleców i narośla na barkach
  b.on(tr);for(let i=0;i<9;i++){const y=2.35+i*.15;b.cone(0xd8c8a2,.075,.52+.30*Math.sin(i/8*3.1),[0,y+.10,-.36-.22*Math.sin(i/8*3.1)],[-1.95,0,0],BN,8)}
  for(let i=0;i<26;i++){const e=i%2?1:-1,a=R()*TAU,x=e*(.30+R()*.24),y=3.05+R()*.44,z=Math.sin(a)*.24-.04;b.sph([0x8a1a2c,0xa83044,0x5c1020][i%3],[.07+R()*.07,.06+R()*.06,.07+R()*.06],[x,y,z],[0,0,0],[.18,.04,.10,5.3],10)}
  for(let i=0;i<14;i++){const e=i%2?1:-1;shard(b,[e*(.34+R()*.22),3.28+R()*.24,(R()-.5)*.36],[e*.7,1,(R()-.5)*.9],.05+R()*.035,.26+R()*.42,{sd:i+40,seg:6,c:[0xf08a18,0xe0600a][i%2],m:AMB})}
  for(const e of[1,-1]){const s=e>0?'L':'R';b.on(chain(J,['a'+s,'f'+s,'h'+s],.4));for(let k=0;k<3;k++)arc(b,0x7a1424,u=>[e*lerp(.34,1.9,u),3.40+.13*Math.sin(u*8+k*2.1),.13*Math.cos(u*8+k*2.1)],15,.040,.018,MT,7);for(let i=0;i<7;i++)b.sph([0x8a1a2c,0xa83044][i%2],[.06+R()*.05,.06+R()*.04,.06],[e*(.7+i*.16),3.40+(R()-.5)*.2,(R()-.5)*.22],[0,0,0],[.18,.04,.10,5.3],9)}
  const w=chain(J,['h','s','s2'],.45);b.on(w);for(let k=0;k<9;k++){const a=k/9*TAU;arc(b,0x7a1424,u=>[Math.sin(a+u*.8)*lerp(.34,1.02,Math.pow(u,.8)),lerp(2.15,.35,u),Math.cos(a+u*.8)*lerp(.34,1.02,Math.pow(u,.8))],10,.050,.018,MT,7)}
  return weave(b,Object.keys(J),.05)})();
/* cierń z tętnicy, który wyrasta z lodu */
export const thornG=()=>GP??=(()=>{const b=new B(),R=rng(8);for(const[x,z,h,a,k]of[[0,0,2.7,0,.6],[.36,.1,1.9,.9,.8],[-.34,.16,2.1,2.4,.8],[.05,-.38,1.6,4,.9]]){const f=u=>[x+Math.sin(a+u*k*2)*.30*u,-.2+u*h,z+Math.cos(a+u*k*2)*.30*u];arc(b,0x9a1a30,f,8,.17,.004,MT,8);for(let i=1;i<6;i++){const q=f(i/7),w=R()*TAU;b.cone(0xe8d8b4,.035,.24,[q[0]+Math.sin(w)*.13,q[1],q[2]+Math.cos(w)*.13],[Math.cos(w)*1.3,0,-Math.sin(w)*1.3],BN,5)}}return b.geo()})();
/* ---- ciało ---- */
const a0=new V,a1=new V,a2=new V,a3=new V,a4=new V,a5=new V,mb=new THREE.Matrix4;
export class Sick{
  constructor(b,J){this.b=b;const r=this.r=b.rig,G=this.G=b.G;this.on=0;this.op=0;this.pl=0;this.jw=0;this.lk=0;this.hv=1;this.mt=stdMat({detail:2});this.sk=r.skin(rot(J));this.sk.frustumCulled=false;
    this.hm=iceMat({c:0xc02438,env:1.5});this.hm.roughness=.22;this.hm.userData.u.uBl.value=1;this.vm=new THREE.MeshBasicMaterial({color:0,toneMapped:false});
    const h=this.h=new THREE.Group;h.position.set(0,.60,.34);for(const m of[new THREE.Mesh(hrt(),this.hm),new THREE.Mesh(veinG(),this.vm)]){m.castShadow=true;h.add(m)}r.j.t.add(h);
    this.rb=[1,-1].map(e=>{const g=new THREE.Group,m=new THREE.Mesh(ribs(),this.mt);m.scale.x=e;m.castShadow=true;g.add(m);g.position.set(e*.10,.74,.10);r.j.t.add(g);return{g,e}});
    this.jg=new THREE.Group;this.jg.position.set(0,.06,.05);this.jm=new THREE.Mesh(jawG(),this.mt);this.jg.add(this.jm);r.j.hd.add(this.jg);
    // cztery szpony: dwa przednie, dwa tylne; każdy stoi w świecie i przestępuje, gdy ciało odejdzie
    this.L=[[1,1],[-1,1],[1,0],[-1,0]].map(([e,u],i)=>{const A=new THREE.Mesh(segA(),this.mt),C=new THREE.Mesh(segB(),this.mt);for(const m of[A,C]){m.castShadow=true;m.frustumCulled=false;r.root.add(m)}return{e,u,i,A,C,f:new V,fr:new V,to:new V,k:1,S:new V(e*(u?.30:.24),u?.86:.42,-.26),h:new V(e*(u?2.35:2.15),0,u?1.55:-1.75),w:0,a:new V}});
    this.show(0)}
  show(v){this.on=v;this.sk.visible=this.h.visible=this.jg.visible=!!v;for(const q of this.rb)q.g.visible=!!v;for(const l of this.L)l.A.visible=l.C.visible=!!v}
  home(l,o){const b=this.b,s=Math.sin(b.yaw),c=Math.cos(b.yaw),x=l.h.x*SK,z=l.h.z*SK;return o.set(b.pos.x+x*c+z*s+b.vel.x*.20,0,b.pos.z-x*s+z*c+b.vel.z*.20)}
  plant(){for(const l of this.L){this.home(l,l.f);l.k=1;l.w=0}}
  // cel szponu w świecie; w: jak mocno słucha celu zamiast kroku
  act(i,x,y,z,w=1){const l=this.L[i];l.a.set(x,y,z);l.aw=w}
  up(dt,pulse,o={}){if(!this.on)return;const b=this.b,r=this.r,G=this.G;this.op=damp(this.op,o.open||0,7,dt);this.jw=damp(this.jw,o.jaw||0,9,dt);
    for(const q of this.rb){q.g.rotation.y=q.e*(.10+.95*this.op+.05*pulse);q.g.rotation.x=-.10*this.op}
    this.jg.rotation.x=.10+.75*this.jw+.03*Math.sin(b.T*3);const s=(.36+.03*this.op)*(1+.13*pulse)*this.hv;this.h.scale.setScalar(Math.max(.001,s));this.h.position.z=.34+.16*this.op;this.vm.color.setRGB(.8+3.4*pulse,.05+.42*pulse+.18*this.op,.08+.16*pulse);this.hm.userData.u.uGl.value=.55+1.0*pulse+.5*this.op;
    r.root.updateMatrixWorld(true);
    for(const l of this.L){// krok
      this.home(l,a0);const g=o.air?1:0;if(l.k<1){l.k=Math.min(1,l.k+dt/.24);const u=smooth(0,1,l.k);l.to.lerp(a0,1-Math.exp(-dt*10));l.f.lerpVectors(l.fr,l.to,u);l.f.y=Math.sin(l.k*Math.PI)*1.35;if(l.k>=1){l.f.y=0;if(b.op>.5&&!g){G.fx.dust(l.f.x,.08,l.f.z,2,.5,0xd8c4d0,2);if(Math.random()<.5)sfx('stone',.7)}}}
      else if(!g&&l.f.distanceToSquared(a0)>(l.u?2.4:2.9)&&!this.L.some(q=>q!==l&&q.k<1&&(q.i^l.i)!==3)){l.k=0;l.fr.copy(l.f);l.to.copy(a0)}
      if(g){l.f.lerp(a0,1-Math.exp(-dt*9));l.f.y=damp(l.f.y,b.sy+.4,9,dt);l.k=1}
      l.w=damp(l.w,l.aw||0,(l.aw||0)>l.w?22:7,dt);l.aw=0;a1.copy(l.f).lerp(l.a,l.w);
      // dwa ogniwa: kolano zawsze w górę i na zewnątrz
      const T=r.root.worldToLocal(a1),S=a2.copy(l.S).applyMatrix4(r.j.t.matrixWorld);r.root.worldToLocal(S);a3.subVectors(T,S);let d=a3.length()||1e-3;a3.divideScalar(d);d=clamp(d,Math.abs(LA-LB)+.05,LA+LB-.04);a4.set(l.e*.75,1.25,l.u?.10:-.45).addScaledVector(a3,-a4.dot(a3)).normalize();const co=(LA*LA+d*d-LB*LB)/(2*LA*d),si=Math.sqrt(Math.max(0,1-co*co));a5.copy(S).addScaledVector(a3,LA*co).addScaledVector(a4,LA*si);
      const nx=X0.crossVectors(a3,a4).normalize();this.seat(l.A,S,a5,nx,LA);this.seat(l.C,a5,T0.copy(S).addScaledVector(a3,d),nx,LB)}}
  seat(m,p,q,nx,L){const y=Y0.subVectors(q,p).normalize(),x=Z1.copy(nx).addScaledVector(y,-nx.dot(y)).normalize(),z=Z0.crossVectors(x,y);mb.makeBasis(x,y,z);m.quaternion.setFromRotationMatrix(mb);m.position.copy(p)}
  tip(i,o){return o.copy(this.L[i].f).lerp(this.L[i].a,this.L[i].w)}
  heart(o){this.h.updateWorldMatrix(true,false);return o.setFromMatrixPosition(this.h.matrixWorld)}
  dispose(){this.mt.dispose();this.hm.dispose();this.vm.dispose()}}
const X0=new V,Y0=new V,Z0=new V,Z1=new V,T0=new V;
/* ---- tętnice, które serce wbija w wodę ---- */
export function cords(HP,P){const R=rng(17),b=new B(),pos=[],nr=[],uv=[],ix=[];for(let k=0;k<9;k++){const a=k/9*TAU,A=new V(HP.x+Math.sin(a)*2.4,HP.y+Math.cos(a)*2.2,HP.z+2.2),E=new V(P.x+Math.sin(a)*(1.0+R()),-1.2,P.z+Math.cos(a)*(1.0+R())),c=new THREE.CatmullRomCurve3([A,A.clone().add(new V(Math.sin(a)*3.4,Math.cos(a)*2.2+1.2,3.4)),A.clone().lerp(E,.55).add(new V(Math.sin(a)*3.2,2.6+R()*2.4,0)),E.clone().add(new V(0,2.2,0)),E]),n=54,s=8,F=c.computeFrenetFrames(n,false),o=pos.length/3,r0=.13+R()*.10;for(let i=0;i<=n;i++){const u=i/n,q=c.getPointAt(u);for(let j=0;j<=s;j++){const w=j/s*TAU,N=F.normals[i].clone().multiplyScalar(Math.cos(w)).addScaledVector(F.binormals[i],Math.sin(w)),r=r0*(1-.45*u);pos.push(q.x+N.x*r,q.y+N.y*r,q.z+N.z*r);nr.push(N.x,N.y,N.z);uv.push(u,k*.37)}}for(let i=0;i<n;i++)for(let j=0;j<s;j++){const e=o+i*(s+1)+j;ix.push(e,e+s+1,e+1,e+1,e+s+1,e+s+2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nr,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{a:{value:0},b:{value:0},t:W.t},vertexShader:'uniform float t;varying vec2 u;varying vec3 n,v;void main(){u=uv;float p=pow(.5+.5*sin(uv.x*26.-t*13.+uv.y*9.),4.);vec3 q=position+normal*p*.09;vec4 m=modelViewMatrix*vec4(q,1.);n=normalMatrix*normal;v=-m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'uniform float a,b,t;varying vec2 u;varying vec3 n,v;void main(){if(u.x<a||u.x>b)discard;vec3 N=normalize(n);float d=abs(dot(N,normalize(v))),p=pow(.5+.5*sin(u.x*26.-t*13.+u.y*9.),4.);vec3 c=mix(vec3(.02,.001,.004),vec3(.40,.018,.04),d*d)+vec3(1.9,.14,.12)*p*.40*d+vec3(1.,.72,.78)*pow(max(dot(N,normalize(vec3(.3,.9,.3))),0.),22.)*.55;c+=vec3(3.,.7,.5)*smoothstep(.05,0.,b-u.x);gl_FragColor=vec4(c,1.);}'}));m.frustumCulled=false;m.castShadow=false;return m}
/* żyły w tafli: rozłażą się od środka i niosą każde uderzenie serca */
export function floorVeins(RR){const R=rng(33),p=[],u=[],ix=[],line=(x,z,a,l,w,d0,dep)=>{const n=Math.max(4,Math.round(l/.55)),L=[[x,z,a]];for(let i=0;i<n;i++){a+=(R()-.5)*.62;x+=Math.sin(a)*l/n;z+=Math.cos(a)*l/n;if(Math.hypot(x,z)>RR-.4)break;L.push([x,z,a])}L.forEach(([X,Z,A],i)=>{const k=i/n,W=w*(1-k*.80),o=p.length/3,D=(d0+k*l)/RR;p.push(X-Math.cos(A)*W,0,Z+Math.sin(A)*W,X+Math.cos(A)*W,0,Z-Math.sin(A)*W);u.push(0,D,1,D);if(i<L.length-1)ix.push(o,o+1,o+2,o+1,o+3,o+2);if(dep<2&&i>1&&i<L.length-1&&R()<(dep?.34:.44))line(X,Z,A+(R()<.5?-1:1)*(.5+R()*.6),l*(.30+R()*.28),W*.70,d0+k*l,dep+1)})};
  for(let i=0;i<11;i++){const a=i/11*TAU+R()*.3;line(Math.sin(a)*.6,Math.cos(a)*.6,a,RR*(.80+R()*.25),.17+R()*.08,.6,0)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);
  const U={k:{value:0},o:{value:1},b:{value:9},t:W.t},m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,uniforms:U,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float k,o,b,t;void main(){float e=smoothstep(k,k-.05,u.y);if(e<.01)discard;float x=abs(u.x-.5)*2.,c=smoothstep(1.,.35,x),q=smoothstep(.16,.0,abs(u.y-b*1.25)),h=smoothstep(k-.12,k,u.y);vec3 C=mix(vec3(.10,.004,.016),vec3(.34,.012,.035),c)+vec3(2.6,.26,.22)*c*(q*.9+h*.8);gl_FragColor=vec4(C,smoothstep(1.,.70,x)*e*o);}'}));m.position.y=.035;m.renderOrder=2.1;m.frustumCulled=false;m.U=U;return m}
/* plama chorej krwi po plunięciu: krótko parzy */
export const glob=(G,from,x,z,T,dmg,mk,hurt)=>{const g=new THREE.Mesh(hrt(),mk);g.scale.setScalar(.34);g.castShadow=true;const p0=from.clone();G.level.scene.add(g);let t=0,pl=null,h=0;const id='gl'+(QI=(QI+1)%30);return{m:{removeFromParent(){g.removeFromParent();pl?.rm()}},up(dt){t+=dt;const k=t/T;if(k<1){G.tele.put(id,{x,z,R:2.05,k,c:0xff2010});g.position.set(lerp(p0.x,x,k),lerp(p0.y,0,k)+Math.sin(k*Math.PI)*4.2,lerp(p0.z,z,k));g.rotation.x+=dt*9;g.rotation.z+=dt*6;if(Math.random()<dt*60)G.fx.blood.add(g.position.x,g.position.y,g.position.z,rnd(-1,1),rnd(-1,1),rnd(-1,1),rnd(.03,.08),.9,0xa01428,9,.6);return false}
    const P=G.player,d=Math.hypot(P.pos.x-x,P.pos.z-z);if(!pl){g.removeFromParent();pl=hurt.pool(x,z,2.0);sfx('splash2',1.3);G.shake(.2);for(let i=0;i<26;i++){const a=rnd(TAU),v=rnd(1,5);G.fx.blood.add(x,.2,z,Math.sin(a)*v,rnd(2,6),Math.cos(a)*v,rnd(.04,.11),1.4,[0xa01428,0xd02a3a,0xf08a18][i%3],11,.8)}if(d<2.05&&P.inv<=0)P.hit(dmg,new V(x+.1,0,z),{big:1,kb:4,unblock:1});h=.7}
    const q=t-T;pl.k=Math.min(1,q*6)*smooth(4.6,4.0,q);pl.set(pl.k,q);if((h-=dt)<0&&d<1.7&&q<4.1&&P.pos.y<1&&P.inv<=0){h=.6;P.hit(dmg*.30,new V(x+.1,0,z),{unblock:1})}if(q>4.6){pl.rm();return true}return false}}};let QI=0;
export {RED};
