// Lód Zamarzniętego Morza: tafla z głębią, cienkie czarne pola, które pękają pod ciężarem, i cień pod spodem
import {THREE,TAU,clamp,lerp,smooth,rnd,tex,texNow} from './util.js';
import {W} from './world.js';
import {sfxPlay as sfx} from './audio.js';
const V3=THREE.Vector3;
export const needIce=()=>Promise.all([tex('tex/ice_a.webp',false),tex('tex/ice_n.webp',false),tex('tex/aurora.webp',false)]).then(L=>{for(const t of L){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true}});
const NO=`float ih(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float in2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ih(i),ih(i+vec2(1,0)),f.x),mix(ih(i+vec2(0,1)),ih(i+vec2(1,1)),f.x),f.y);}float ifb(vec2 p){return in2(p)*.55+in2(p*2.1+7.)*.3+in2(p*4.3+3.)*.15;}`;
/* wspólny materiał: ziemia (ic = śnieg, błękit, droga, stromizna) albo cienkie pole (THIN) */
export function iceMat(U,thin){const m=new THREE.MeshStandardMaterial({vertexColors:!thin,roughness:1,metalness:0,transparent:!!thin,envMapIntensity:thin?.42:1,depthWrite:!thin,polygonOffset:!!thin,polygonOffsetFactor:-2,polygonOffsetUnits:-2});if(thin)m.defines.THIN=1;
  const u=m.userData.u={iA:{value:texNow('tex/ice_a.webp')},iN:{value:texNow('tex/ice_n.webp')},t:W.t,uSh:U.sh,uDp:U.dp,uSn:U.sn,uAu:U.au,uAm:U.am,...(thin||{})};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 iw;\n#ifndef THIN\nattribute vec4 ic;varying vec4 vI;\n#endif').replace('#include <begin_vertex>','#include <begin_vertex>\niw=(modelMatrix*vec4(position,1.)).xyz;\n#ifndef THIN\nvI=ic;\n#endif');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 iw;uniform sampler2D iA,iN;uniform float t;uniform vec4 uSh;uniform vec3 uDp,uSn,uAu;uniform float uAm;float iR=1.,iE=0.;vec2 iG=vec2(0.);vec3 iL=vec3(0.);
      #ifndef THIN
      varying vec4 vI;
      #else
      uniform vec4 uP;uniform float uK,uO;
      #endif
      ${NO}
      // wieloryb widziany przez lód
      float whale(vec2 p){p-=uSh.xy;float c=cos(uSh.z),s=sin(uSh.z);p=vec2(c*p.x-s*p.y,s*p.x+c*p.y);p.x+=sin(p.y*.22+t*1.1)*.7*smoothstep(3.,-9.,p.y);float w=2.3*smoothstep(8.,2.5,p.y)*smoothstep(-11.,1.,p.y)+.12,d=smoothstep(w+1.1,w-.9,abs(p.x))*step(-12.,p.y)*step(p.y,8.);float f=smoothstep(1.4,.2,abs(p.y+10.5-abs(p.x)*.35))*smoothstep(3.4,2.2,abs(p.x)),g=smoothstep(1.,.1,abs(p.y-2.2+abs(p.x)*.75))*smoothstep(4.8,3.6,abs(p.x));return clamp(max(d,max(f,g)),0.,1.)*uSh.w;}`)
     .replace('#include <color_fragment>',`#include <color_fragment>
      vec3 V=normalize(iw-cameraPosition);vec2 px=V.xz/max(-V.y,.22),q=iw.xz;
      vec3 a0=texture2D(iA,q*.085).rgb,a1=texture2D(iA,(q+px*.55)*.061+.37).rgb,a2=texture2D(iA,(q+px*1.5)*.034+.71).rgb;vec2 n0=texture2D(iN,q*.085).xy-.5;
      float sh=whale(q+px*2.2);
      #ifdef THIN
        // czarny lód: im więcej pęknięć, tym bliżej kąpieli
        vec2 c=q-uP.xy;float r=length(c)/uP.z,rn=r+(ifb(q*.8)-.5)*.34;float al=smoothstep(1.,.90,rn);if(al<.01)discard;
        vec2 g=q*.62,ig=floor(g),fg=fract(g);float d1=9.,d2=9.;vec2 id=vec2(0.),cc=vec2(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(float(i),float(j)),hh=vec2(ih(ig+o),ih(ig+o+31.7));hh=.5+.40*sin(t*(.25+.5*uO)*uO*.8+6.283*hh);vec2 w=o+hh-fg;float dd=dot(w,w);if(dd<d1){d2=d1;d1=dd;id=ig+o;cc=w;}else if(dd<d2)d2=dd;}float e=sqrt(d2)-sqrt(d1);
        float ck=smoothstep(.02+.07*uK,.0,e)*smoothstep(uK*1.25+.02,uK*1.25-.25,r+.15*ih(id))*step(.01,uK);
        float gap=smoothstep(.10+.46*uO*(.55+.75*ih(id+5.)),.02+.36*uO*(.55+.75*ih(id+5.)),e)*step(.02,uO);
        float wv=in2(q*2.2+t*.9)+in2(q*4.7-t*1.2)*.5;vec2 wg=vec2(in2(q*2.2+t*.9+vec2(.25,0.)),in2(q*2.2+t*.9+vec2(0.,.25)))-in2(q*2.2+t*.9);
        vec3 bl=vec3(.010,.030,.045)+uDp*.10*a2.b+vec3(.25,.42,.46)*a0.r*.34+vec3(.5,.7,.75)*a0.g*.25;bl+=vec3(.75,1.,1.05)*ck*1.1;bl*=1.-.65*sh;
        vec3 fl=mix(vec3(.42,.62,.68),uSn,.45)*(.75+.4*ih(id));bl=mix(bl,fl,smoothstep(.05,.4,uO)*(1.-gap));vec3 wt=vec3(.006,.032,.044)+uDp*.05*wv;
        diffuseColor=vec4(mix(bl,wt,gap),al);iR=mix(mix(.06,.5,smoothstep(.05,.4,uO)),.04,gap);iG=mix(n0*(.35+.5*uO)+cc*.35*uO,wg*2.2,gap);iL=uAu*.25*(1.-gap)*a0.r;
        iL+=vec3(.05,.16,.18)*smoothstep(1.,.86,rn)*smoothstep(.80,.92,rn);
      #else
        float dn=ifb(q*.55)-.5,f2=ifb(q*2.6)-.5,sn=smoothstep(.40,.58,vI.x+dn*.55+f2*.12),bu=smoothstep(.42,.56,vI.y+dn*.35+f2*.08),st=vI.w;
        vec3 dp=mix(uDp*.55,uDp*vec3(.16,.42,.72),bu),mk=mix(vec3(.52,.72,.76),uDp*.8,.45);
        vec3 ic=mix(dp,mk,clamp(a2.b*.55+a1.b*.35-.12-.35*bu,0.,1.));ic+=vec3(.60,.85,.90)*(a1.r*.16+a2.r*.09);float cm=smoothstep(.30,.62,ifb(q*.16+5.)),fd=smoothstep(60.,14.,length(vViewPosition));ic=mix(ic,vec3(.85,.97,1.),a0.r*mix(.46,.30,bu)*mix(.18,1.,cm)*mix(.45,1.,fd));ic+=vec3(.6,.8,.85)*(a0.g*.30+a1.g*.16);
        // bursztyn zatopiony w lodzie Paszczy
        float ab=smoothstep(.70,.80,ifb((q+px*.7)*.42+19.))*uAm*(1.-st);ic=mix(ic,vec3(1.,.42,.06),ab*.8);iL+=vec3(1.,.36,.04)*ab*.55*(.7+.3*sin(t*.8+q.x*.3));
        ic*=1.-.80*sh*(1.-st);iL+=uAu*(a0.r*.10*cm+a1.r*.12)*(1.-st)*(1.-sh);
        // ściany spiętrzonego lodu: warstwy, zielonkawa głębia
        float ly=in2(vec2(iw.y*1.5+in2(q*.12)*4.,q.x*.05+q.y*.05)),vg=in2(vec2(q.x*.8+q.y*.8,iw.y*.18));vec3 cl=mix(uDp*vec3(.24,.50,.62),mix(uDp,vec3(.78,.94,1.),.45),ly*.65+vg*.35);cl=mix(cl,uDp*.32,smoothstep(.62,.78,in2(vec2((q.x-q.y)*.35,iw.y*.10+3.)))*.7);ic=mix(ic,cl,st);iL+=uDp*.045*st*(1.-ly);
        vec3 so=uSn*(.80+.22*ifb(q*.9+3.)+.12*f2);so*=mix(vec3(1.),vec3(.80,.86,.97),smoothstep(.25,.75,vI.z)*.75);so*=1.-.16*sh;
        sn*=1.-smoothstep(.30,.75,st);float cap=smoothstep(.55,.25,st)*smoothstep(1.2,3.,iw.y);sn=max(sn,cap*.95);
        diffuseColor.rgb=mix(ic,so,sn)*vColor;iR=mix(mix(mix(.36,.15,bu)+a0.r*.12,.38,st),.80,sn);float sp=step(.986,ih(floor(q*34.)))*sn*smoothstep(16.,4.,length(vViewPosition));iR=mix(iR,.15,sp);
        vec2 sg=vec2(in2(q*3.1+vec2(.3,0.)),in2(q*3.1+vec2(0.,.3)))-in2(q*3.1);iG=mix(n0*mix(.75,.30,bu)*(1.-st)+n0*1.3*st,sg*1.25+(vec2(ih(floor(q*34.)),ih(floor(q*34.)+9.))-.5)*sp*2.,sn);
      #endif`)
     .replace('#include <roughnessmap_fragment>','float roughnessFactor=iR;')
     .replace('#include <normal_fragment_maps>','{vec3 X=(viewMatrix*vec4(1.,0.,0.,0.)).xyz,Z=(viewMatrix*vec4(0.,0.,1.,0.)).xyz;normal=normalize(normal-X*iG.x*.55-Z*iG.y*.55);}')
     .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=iL;')};
  m.customProgramCacheKey=()=>'ice'+(thin?1:0);return m}
/* cienkie pola: stoją całe, pękają pod graczem, otwierają się i po chwili zamarzają */
const WARN=1.25,OPEN=15;
export function thinIce(L,U,list){const G0=new THREE.CircleGeometry(1,48).rotateX(-Math.PI/2),T=L.thin=list.map((p,i)=>{const u={uP:{value:new THREE.Vector4(p.x,p.z,p.r,i)},uK:{value:0},uO:{value:0}},m=new THREE.Mesh(G0,iceMat(U,u));m.scale.set(p.r*1.06,1,p.r*1.06);m.position.set(p.x,p.y+.03,p.z);m.receiveShadow=true;m.renderOrder=1.5;L.scene.add(m);return{...p,i,m,u,k:p.perm?1:0,st:p.perm?2:0,t:p.perm?1:0,hit:new Set}});
  const at=(x,z,f=.88)=>{for(const p of T)if(!p.off&&(p.x-x)**2+(p.z-z)**2<(p.r*f)**2)return p;return null};L.thinAt=at;
  L.hole=(x,z)=>{const p=at(x,z,.84);return!!p&&p.st===2};
  const brk=p=>{if(p.st===2)return;const G=L.G;p.st=2;p.t=0;p.k=1;p.hit.clear();if(!G)return;const P=G.player.pos,d=Math.hypot(P.x-p.x,P.z-p.z);if(d<46){sfx('crack2',.62);sfx('splash2');if(d<14)G.shake(.55);G.fx.chips?.(p.x,p.z,26,0xbfe6ee,6,p.r*.7);for(let i=0;i<34;i++){const a=rnd(TAU),r=rnd(p.r*.8);G.fx.sparks.add(p.x+Math.cos(a)*r,p.y+.1,p.z+Math.sin(a)*r,rnd(-1.4,1.4),rnd(1.5,5),rnd(-1.4,1.4),rnd(.015,.035),1.1,0xa8dcE8,9,0)}}};
  L.crack=(x,z,r=1)=>{let n=0;for(const p of T)if(Math.hypot(p.x-x,p.z-z)<p.r*.9+r){brk(p);n++}return n};
  // kąpiel: gracz wychodzi na brzeg o własnych siłach, słabszy o 15% życia
  let dv=null;const dunk=(G,p)=>{const P=G.player;P.mount?.off();const a=Math.atan2(P.pos.x-p.x,P.pos.z-p.z);dv={p,t:0,x:P.pos.x,z:P.pos.z,X:p.x+Math.sin(a)*(p.r+1.1),Z:p.z+Math.cos(a)*(p.r+1.1),s:P.state};P.hp=Math.max(1,P.hp-P.hpM*.15);P.state='still';P.inv=1.8;P.vel.set(0,0,0);sfx('splash2');splash(G,P.pos.x,p.y,P.pos.z,1);G.shake(.3);G.ui.hud()};
  const splash=(G,x,y,z,k)=>{for(let i=0;i<40*k;i++){const a=rnd(TAU),v=rnd(.6,2.6);G.fx.sparks.add(x+Math.cos(a)*.3,y+.1,z+Math.sin(a)*.3,Math.cos(a)*v,rnd(2,6.5),Math.sin(a)*v,rnd(.02,.045),1.1,0xb8e4f0,11,0)}G.fx.dust(x,y+.2,z,10,.9,0xcfe8f0,3)};
  L.iceStep=(dt,G)=>{const P=G.player,who=[P.pos];if(!P.dead&&!dv&&!(P.air>.4)){const p=at(P.pos.x,P.pos.z);if(p&&p.st===2&&at(P.pos.x,P.pos.z,.80)&&P.state!=='roll')dunk(G,p)}if(G.net?.peers)for(const q of G.net.peers.values())if(q.here&&q.pos)who.push(q.pos);
    for(const p of T){if(p.off){p.m.visible=false;p.k=0;p.st=0;continue}const dx=P.pos.x-p.x,dz=P.pos.z-p.z,d=dx*dx+dz*dz;p.m.visible=d<90*90;if(p.st<2){let on=0;for(const w of who)if((w.x-p.x)**2+(w.z-p.z)**2<(p.r*.86)**2)on=1;for(const e of G.enemies)if(!on&&e.K?.elite&&!e.dead&&(e.pos.x-p.x)**2+(e.pos.z-p.z)**2<(p.r*.8)**2)on=1;const k0=p.k;p.k=clamp(p.k+(on?dt/WARN:-dt*.22));if(on&&(k0===0||k0<.5&&p.k>=.5)&&d<1600)sfx('crack2',1.75-p.k*.5);if(p.k>=1&&on)brk(p)}
      else{if(p.perm){p.t=1}else p.t+=dt;const o=p.t<(p.op||OPEN)?smooth(0,.55,p.t):1-smooth(p.op||OPEN,(p.op||OPEN)+3,p.t);p.u.uO.value=o;if(p.t>(p.op||OPEN)+3){if(dv?.p===p)continue;p.st=0;p.k=0;p.u.uO.value=0}
        if(p.t>.25&&p.t<(p.op||OPEN)&&!G.pup)for(const e of G.enemies){if(e.dead||e.isBoss||e.K.fly||e.K.ghost||p.hit.has(e)||(e.air||0)>.5||(e.pos.x-p.x)**2+(e.pos.z-p.z)**2>(p.r*.78)**2)continue;p.hit.add(e);splash(G,e.pos.x,p.y,e.pos.z,1);sfx('splash2');if(e.K.wet)continue;e.hurt(e.K.elite?e.hpM*.25:1e6,{dir:new V3(0,1,0),from:e.pos.clone(),poise:e.K.elite?400:0,dot:e.K.elite?0:1})}}
      p.u.uK.value=p.k}
    if(dv){dv.t+=dt;const k=smooth(.35,1.15,dv.t);P.pos.x=lerp(dv.x,dv.X,k);P.pos.z=lerp(dv.z,dv.Z,k);P.pos._x=undefined;P.vel.set(0,0,0);if(P.dead)dv=null;else if(dv.t>1.2){P.state='free';dv=null;G.ui.hud()}else P.state='still'}};
  // głębokość: w otwartym przeręblu grunt opada
  L.dip=(x,z)=>{for(const p of T)if(p.st===2){const d=Math.hypot(p.x-x,p.z-z)/p.r;if(d<.95)return-1.25*smooth(.95,.6,d)*p.u.uO.value}return 0};
  L.swim=()=>!!dv;return T}
