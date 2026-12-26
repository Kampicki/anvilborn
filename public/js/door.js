// Drzwi kuźni bez ładowania: wnętrze i podwórze to dwie sceny zszyte w progu.
// Przez otwarte drzwi widać drugą scenę narysowaną z odpowiadającego punktu, a gracz i kamera przechodzą przez próg w ruchu.
import {THREE,B,M,clamp,lerp,smooth,damp,angDiff} from './util.js';
import {blk,place} from './kit.js';
import {stdMat} from './util.js';
import {sfxPlay as sfx} from './audio.js';
import {W} from './world.js';
const V=THREE.Vector3;
export const PF=10.04,PO=7.38,DY=.14;           // próg we wnętrzu i na podwórzu, różnica poziomów
const RY=new THREE.Matrix4().makeRotationY(Math.PI);
export const F2O=new THREE.Matrix4().makeTranslation(0,DY,PF+PO).multiply(RY),O2F=new THREE.Matrix4().makeTranslation(0,-DY,PF+PO).multiply(RY);
const WD=[0x5a4330,0x4c3826,0x664c34,0x42301f];
function leaf(e,w,H,c){const q=new B(),n=5,s=w/n;for(let i=0;i<n;i++)blk(q,c[i%4],s-.01,H,.12,[e*-(s*(i+.5)),H/2+.04,0],[0,0,0],M.wood,.05,.02);for(const y of[.55,H*.5,H-.45])for(const f of[-1,1]){q.box(0x3a3634,w*.94,.12,.04,[e*-w*.5,y,f*.075],[0,0,0],M.rust);for(let i=0;i<n;i++)q.sph(0x4a4542,.035,[e*-(s*(i+.5)),y,f*.10],[0,0,0],M.rust,6)}for(const f of[-1,1])q.tor(0x8a7a5a,.10,.018,[e*-(w-.18),1.15,f*.13],[0,0,0],M.metal);const m=q.mesh(stdMat({detail:3}));m.castShadow=m.receiveShadow=true;return m}
export class Door{
  constructor(G){this.pm=new V;this.G=G;this.a=0;this.rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:2,depthBuffer:true});this.cb=new THREE.PerspectiveCamera;this.cb.matrixAutoUpdate=false;this.cb.matrixWorldAutoUpdate=false;this.cm=new THREE.PerspectiveCamera;this.cm.matrixAutoUpdate=false;this.cm.matrixWorldAutoUpdate=false;
    this.mat=new THREE.ShaderMaterial({side:2,fog:false,uniforms:{m:{value:this.rt.texture},s:{value:new THREE.Vector2(1,1)},k:{value:1}},vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D m;uniform vec2 s;uniform float k;void main(){gl_FragColor=vec4(texture2D(m,gl_FragCoord.xy/s).rgb*k,1.);}'});
    // atrapy świateł: obie sceny mają zawsze tyle samo lamp, więc karta nie przelicza materiałów w progu
    this.dum=new THREE.Group();for(let i=0;i<4;i++)this.dum.add(new THREE.PointLight(0xffffff,0,1))}
  // tafla i skrzydła w scenie
  fit(L){if(L.dq)return;const f=L.name==='forge',w=f?3.7:4.3,H=f?4.5:4.15,q=new THREE.Mesh(new THREE.PlaneGeometry(w,H).translate(0,H/2-.06,0),this.mat);q.position.set(0,0,f?PF:PO);if(f)q.rotation.y=Math.PI;q.frustumCulled=false;q.renderOrder=-5;L.scene.add(q);L.dq=q;L.dl=[-1,1].map(e=>{const m=leaf(e,f?1.36:1.82,f?3.72:3.6,WD),g=new THREE.Group();g.add(m);g.position.set(e*(f?1.37:1.83),f?0:DY-.02,f?9.22:6.92);L.scene.add(g);return g})}
  get on(){const l=this.G.level;return(l.name==='forge'||l.name==='grod')&&!!this.F.dq&&!!this.O?.dq}
  get F(){return this.G.L.forge}get O(){return this.G.L.grod}
  // odległość punktu od progu, dodatnia po drugiej stronie
  side(L,z){return L.name==='forge'?z-PF:z-PO}
  update(dt){if(!this.on)return;const G=this.G,L=G.level,P=G.player.pos,d=Math.hypot(P.x,Math.max(0,-this.side(L,P.z))),c=G.cam.pos,want=G.mode==='play'&&!G.player.mount&&(d<(this.open?5.2:4.3)||Math.hypot(c.x,this.side(L,c.z))<1.2);if(want!==!!this.open){this.open=want;if(G.mode==='play'){sfx('creak');sfx('door2')}this.fresh=1}
    this.a=damp(this.a,want?1:0,want?5.2:3.6,dt);if(!want&&this.a<.004)this.a=0;const a=this.a*1.78;for(const l of[this.F,this.O])l.dl.forEach((g,i)=>{const e=i?1:-1;g.rotation.y=(l.name==='forge'?1:-1)*e*a});this.F.doorK=this.a}
  // ukośna płaszczyzna przycinania: w drugiej scenie rysuje się tylko to, co jest za progiem
  clip(cam,z,sgn){const p=new THREE.Plane(new V(0,0,sgn),-sgn*z).applyMatrix4(cam.matrixWorldInverse),q=new THREE.Vector4(p.normal.x,p.normal.y,p.normal.z,p.constant),m=cam.projectionMatrix.elements,r=new THREE.Vector4((Math.sign(q.x)+m[8])/m[0],(Math.sign(q.y)+m[9])/m[5],-1,(1+m[10])/m[14]);q.multiplyScalar(2/q.dot(r));m[2]=q.x;m[6]=q.y;m[10]=q.z+1;m[14]=q.w;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()}
  rig(to,m){const g=this.G.player.rig.root;this.sv={p:g.parent,o:g.position.clone(),y:g.rotation.y};to.scene.add(g);g.position.applyMatrix4(m);g.rotation.y+=Math.PI}
  back(){const g=this.G.player.rig.root,s=this.sv;s.p.add(g);g.position.copy(s.o);g.rotation.y=s.y}
  // zwraca, którą scenę i z jakiej kamery rysować jako główną
  render(r,cam,sz,sh,LOOK){const LK=l=>typeof l.look==='object'?l.look:LOOK[l.look||l.name];const G=this.G,L=G.level,X=L.name==='forge'?this.O:this.F,T=L.name==='forge'?F2O:O2F,use=(l,k)=>{G.look(l.look||l.name)};cam.updateMatrixWorld();if(X.aim){// słońce na podwórzu celuje tam, gdzie będzie po przejściu progu
      const w=W.cd,p=this.pm.copy(G.player.pos).applyMatrix4(T);p.y=0;w.negate();X.aim(p);w.negate()}const cs=this.side(L,cam.position.z),thru=cs>0&&(L.name==='forge'||Math.abs(cam.position.x)<9.4);
    let main=L,other=X,mc=cam;if(thru){main=X;other=L;mc=this.cm;mc.matrixWorld.multiplyMatrices(T,cam.matrixWorld);mc.matrixWorldInverse.copy(mc.matrixWorld).invert();mc.projectionMatrix.copy(cam.projectionMatrix);mc.projectionMatrixInverse.copy(cam.projectionMatrixInverse)}
    // światło idące za graczem świeci po obu stronach progu
    this.lt.forEach((l,i)=>{const q=this.dum.children[i];q.position.copy(l.position).applyMatrix4(T);q.color.copy(l.color);q.intensity=l.distance<20?l.intensity:0;q.distance=l.distance;q.decay=l.decay});
    const near=Math.abs(this.side(L,G.player.pos.z))<2.4&&Math.abs(G.player.pos.x)<3;main.dq.visible=other.dq.visible=false;
    // tuż przy progu tafla odsuwa się od kamery, żeby jej nie ucięła bliska płaszczyzna
    {const z=main.name==='forge'?PF:PO,cz=mc.matrixWorld.elements[14];main.dq.position.z=z+Math.max(0,.13-Math.max(0,z-cz))}
    if(this.a>0){// czy drzwi są w kadrze
      const z=main.name==='forge'?PF:PO,w=1.9,pr=[];let vis=0,bad=0,b=[1,1,-1,-1];const v=new V;for(const x of[-w,w])for(const y of[-.1,4.4]){v.set(x,y,z).applyMatrix4(mc.matrixWorldInverse);if(v.z>-.1)bad=1;else{v.applyMatrix4(mc.projectionMatrix);b=[Math.min(b[0],v.x),Math.min(b[1],v.y),Math.max(b[2],v.x),Math.max(b[3],v.y)]}pr.push(v.z)}
      if(bad)b=[-1,-1,1,1];b=b.map(e=>clamp(e,-1,1));vis=b[2]-b[0]>.002&&b[3]-b[1]>.002;const camZ=mc.matrixWorld.elements[14];if(vis&&camZ<z){const W=sz.width,H=sz.height;if(this.rt.width!==W||this.rt.height!==H)this.rt.setSize(W,H);this.mat.uniforms.s.value.set(W,H);
        const Tm=main.name==='forge'?F2O:O2F,c=this.cb;if(thru)c.matrixWorld.copy(cam.matrixWorld);else c.matrixWorld.multiplyMatrices(Tm,mc.matrixWorld);c.matrixWorldInverse.copy(c.matrixWorld).invert();c.projectionMatrix.copy(mc.projectionMatrix);this.clip(c,other.name==='forge'?PF:PO,-1);
        const x0=Math.floor((b[0]*.5+.5)*W)-2,y0=Math.floor((b[1]*.5+.5)*H)-2;this.rt.scissorTest=true;this.rt.scissor.set(Math.max(0,x0),Math.max(0,y0),Math.min(W,Math.ceil((b[2]-b[0])*.5*W)+4),Math.min(H,Math.ceil((b[3]-b[1])*.5*H)+4));
        const own=other===L,tk=!own&&near;if(tk)this.rig(other,T);use(other);r.shadowMap.needsUpdate=sh&&(this.fresh||near||own||(this.fr=(this.fr||0)+1)%4===0);this.fresh=0;r.setRenderTarget(this.rt);r.clear();r.render(other.scene,c);if(tk)this.back();this.mat.uniforms.k.value=LK(other).ex/LK(main).ex;main.dq.visible=true}}
    use(main);this.mv=null;if(main!==L&&near){this.rig(main,T);this.mv=1}return{scene:main.scene,cam:mc,name:main.name}}
  // przy wczytywaniu rysuje próg z obu stron, żeby pierwsze otwarcie drzwi nie przycięło gry
  warm(r,LOOK){if(!this.on)return;const G=this.G,P=G.player,g=P.rig.root,p0=P.pos.clone(),q0=g.position.clone(),a0=this.a,c=new THREE.PerspectiveCamera(75,1.6,.08,700),t=new THREE.WebGLRenderTarget(64,40,{type:THREE.HalfFloatType,samples:2}),F=G.level.name==='forge';this.a=1;P.pos.set(0,0,F?9.6:6.9);g.position.copy(P.pos);
    for(const[z,y]of F?[[5.2,12],[14.2,8]]:[[2.6,9],[12,4]]){c.position.set(0,2.4,z);c.lookAt(0,1.3,y);c.updateMatrixWorld();this.fresh=1;const q=this.render(r,c,{width:64,height:40},true,LOOK);q.scene.add(G.fx.group);r.shadowMap.needsUpdate=true;r.setRenderTarget(t);r.render(q.scene,q.cam);this.done()}
    G.level.scene.add(G.fx.group);r.setRenderTarget(null);t.dispose();for(const q of r.info.programs)if(!q.kp){q.kp=1;q.usedTimes++}this.a=a0;P.pos.copy(p0);g.position.copy(q0);G.look(G.level.look||G.level.name)}
  done(){if(this.mv){this.back();this.mv=null}}
  /* ramię kamery na podwórzu: do środka tylko przez otwarte drzwi, nigdy przez ścianę */
  yardCam(){let ck=null,cv=0,cap=16;const F=()=>this.F,okk=(x,z)=>{const w=Math.abs(x);if(z<6.45||w>19.4)return 1;if(z<8.75)return w<1.12?2:(w>9.4&&z<10)?1:0;if(z<PO+PF-7.2+7.2+.0&&w<1.12&&z<PO+PF-8.6)return 2;if(w>9.4)return z<9.9?1:0;return z<PO+PF+6.6?2:0};
    // zasięg ramienia w danym kierunku; przy obracaniu się sprawdzany też tam, gdzie kamera zaraz będzie
    const ray=(o,dx,dz,r)=>{r.low=0;const z0=Math.abs(o.x)>1.2&&o.z>6.2&&o.z<7.2?o.z+.12:0,lf=this.a>.3&&Math.abs(o.x)<1.6&&o.z>4.6;for(let i=1;i<=30;i++){const t=i/30,x=o.x+dx*t,z=o.z+dz*t,w=Math.abs(x),q=lf&&w>1.62&&w<2.5&&z>5&&z<6.6?0:z<z0?1:okk(x,z);if(!q||q===2&&!(this.a>.3))return(i-1)/30;if(q===2)r.low=1}return 1},R={low:0},R2={low:0};let ya=null,om=0;const O=()=>this.O;
    const fix=(p,o,dt)=>{const dx=p.x-o.x,dz=p.z-o.z,a=Math.atan2(dx,dz);om=ya===null?0:lerp(om,clamp(angDiff(ya,a)/Math.max(dt,.004),-9,9),1-Math.exp(-dt*20));ya=a;const k0=ray(o,dx,dz,R);let k=k0;if(o.z>-1.5&&Math.abs(om)>.15)for(let i=1;i<=5;i++){const f=om*i*.045,c=Math.cos(f),s=Math.sin(f);k=Math.min(k,ray(o,dx*c+dz*s,dz*c-dx*s,R2)+i*.03)}
      const low=R.low||okk(o.x,o.z)===2;if(ck===null){ck=k;cap=low?3.1:16}else{const g=k-ck;cv+=((g<0?g*15:g*3.2)-cv)*(1-Math.exp(-dt*(g<0?26:16)));ck=clamp(Math.min(ck+cv*dt,Math.max(k0+.02,.05)),.05,1)}
      cap=low?Math.min(cap,damp(Math.min(cap,5),3.1,12,dt)):Math.min(16,cap+dt*6);O().top=cap<9?cap:0;p.x=o.x+dx*ck;p.z=o.z+dz*ck;p.y=Math.min(p.y,cap)};
    return{fix,ok:okk,K:v=>{if(v===undefined)return ck??1;ck=v;cv=0;cap=4;ya=null},reset:()=>{ck=null;cv=0;cap=16;ya=null}}}
}
