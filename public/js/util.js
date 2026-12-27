import * as THREE from 'three';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
/* Każdy InstancedMesh dostaje własną oprawkę modelu, a same dane (atrybuty) zostają wspólne. Gdy kawałki mapy dzieliły jeden obiekt geometrii,
   three.js co klatkę podpinał ich bufory od nowa: w dolinie ok. 1800 wywołań na klatkę zamiast zera. */
Object.defineProperty(THREE.InstancedMesh.prototype,'geometry',{configurable:true,get(){return this._geo},set(g){if(!g||g.isInstancedBufferGeometry){this._geo=g;return}const C=this._gcs??=new Map;let c=C.get(g);if(!c){c=new THREE.BufferGeometry();for(const k of['attributes','morphAttributes','index','groups','boundingBox','boundingSphere','drawRange','userData'])c[k]=g[k];C.set(g,c);C.set(c,c)}this._geo=c}});
// ukryta grupa (potwór daleko, chowany budynek) nie przelicza co klatkę położenia swoich kości
{const f=THREE.Object3D.prototype.updateMatrixWorld;THREE.Object3D.prototype.updateMatrixWorld=function(b){if(!this.visible&&this.isGroup)return;f.call(this,b)}}
export const TAU=Math.PI*2, clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
export const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
export const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
export const pick=a=>a[Math.random()*a.length|0];
export const angDiff=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
export const dampAng=(a,b,k,dt)=>a+angDiff(a,b)*(1-Math.exp(-k*dt));
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const h2=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967295};
export function noise(x,y){const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return lerp(lerp(h2(i,j),h2(i+1,j),u),lerp(h2(i,j+1),h2(i+1,j+1),u),v)}
export const fbm=(x,y,o=4)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*noise(x,y);x=x*2.03+17;y=y*2.03+9;a*=.5}return s};
export const col=h=>new THREE.Color(h);

// [chropowatość, metaliczność, świecenie, faktura]; faktury: 1 drewno 2 kamień 3 tkanina 4 skóra wyprawiona 5 ciało 5.3 gruba skóra 6 metal 6.4 rdza 7 włosy 8 ziemia 9 kość 10 kora 11 kolczuga 12 bruk
export const M={skin:[.58,0,0,5],hide:[.6,0,0,5.3],cloth:[.95,0,0,3],leather:[.62,0,0,4],wood:[.82,0,0,1],stone:[.92,0,0,2],bone:[.62,0,0,9],wet:[.22,0,0,0],metal:[.3,.95,0,6],rust:[.6,.55,0,6.4],hair:[.7,0,0,7],bark:[.95,0,0,10],chain:[.4,.85,0,11],pave:[.8,0,0,12],glow:[.5,0,3,0],hot:[.5,0,6,0]};
export const WET={value:0};
export const RIM={value:new THREE.Color(.5,.4,.3)};
/* tekstury kafelkowe w dwóch tablicach: kolor oraz normalna + chropowatość */
const LAY=['wood','stone','cliff','cloth','leather','hide','metal','rust','bark','bone','chain','hair','pave','mud','moss','leaf'];
// szum przestrzenny jako mała tekstura 3D: jeden odczyt zamiast ośmiu funkcji skrótu na piksel
const n3t=(()=>{const n=32,d=new Uint8Array(n*n*n),R=rng(1234);for(let i=0;i<d.length;i++)d[i]=R()*256;const t=new THREE.Data3DTexture(d,n,n,n);t.format=THREE.RedFormat;t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t})();
export const TX={tC:{value:null},tN:{value:null},tZ:{value:n3t}};
const img=u=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>j(new Error('Brak pliku '+u));i.src=u});
export async function loadTextures(px,prog){let k=0;const mk=async(suf,srgb)=>{const data=new Uint8Array(px*px*4*LAY.length),c=document.createElement('canvas');c.width=c.height=px;const x=c.getContext('2d',{willReadFrequently:true});
    const ims=await Promise.all(LAY.map(n=>img(`tex/${n}${suf}.webp`).then(i=>{prog?.(++k/LAY.length/2);return i})));ims.forEach((i,n)=>{x.drawImage(i,0,0,px,px);data.set(x.getImageData(0,0,px,px).data,n*px*px*4)});
    const t=new THREE.DataArrayTexture(data,px,px,LAY.length);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t};
  [TX.tC.value,TX.tN.value]=await Promise.all([mk('_c',true),mk('_n',false)])}
const NOISE=`precision highp sampler2DArray;uniform sampler2DArray tC,tN;
uniform highp sampler3D tZ;
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return texture(tZ,(i+f+.5)*.03125).r;}
`;
const TRI=`vec3 tc,tg;float tr;
void smp(vec2 u,vec2 dx,vec2 dy,float L,float w,vec3 eu,vec3 ev){vec3 c=textureGrad(tC,vec3(u,L),dx,dy).rgb,n=textureGrad(tN,vec3(u,L),dx,dy).rgb;vec2 q=n.xy*2.-1.;q/=sqrt(max(1.-dot(q,q),.08));tc+=c*w*3.125;tg-=(eu*q.x+ev*q.y)*w;tr+=n.z*w;}
void tri(vec3 p,vec3 n,float L){tc=vec3(0.);tg=vec3(0.);tr=0.;vec3 dx=dFdx(p),dy=dFdy(p),w=pow(abs(n),vec3(5.));w=max(w/(w.x+w.y+w.z)-.08,0.);if(vViewPosition.z>30.)w=step(vec3(max(w.x,max(w.y,w.z))),w);w/=w.x+w.y+w.z;
  if(w.x>0.)smp(p.zy,dx.zy,dy.zy,L,w.x,vec3(0,0,1),vec3(0,1,0));if(w.y>0.)smp(p.xz,dx.xz,dy.xz,L,w.y,vec3(1,0,0),vec3(0,0,1));if(w.z>0.)smp(p.xy+.37,dx.xy,dy.xy,L,w.z,vec3(1,0,0),vec3(0,1,0));}
`;
const BUMP=`{vec3 sp=-vViewPosition;vec3 sx=dFdx(sp),sy=dFdy(sp);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1)*faceDirection;vec3 gg=sign(dt)*(dH.x*r1+dH.y*r2);float gl=length(gg),lim=abs(dt)*2.2;if(gl>lim)gg*=lim/gl;vec3 nn=abs(dt)*normal-gg;if(dot(nn,nn)>1e-16)normal=normalize(nn);}`;
const BLOOD=`bl=uBlood>0.?smoothstep(1.02-uBlood*.75,1.12-uBlood*.75,n3(vOP*7.)*.65+n3(vOP*19.)*.35+.18):0.;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.002,.004),bl);`;
const GUARD='if(!(outgoingLight.x<1e4)||!(outgoingLight.y<1e4))outgoingLight=vec3(0.);\n#include <opaque_fragment>';
export const MQT={value:0};
export const CUTY={value:0},CUTV={value:new THREE.Vector4(0,0,1,-1e3)},CUTM={v:0};
const CUTG=`#ifdef CUT
{vec2 qc=(gl_FragCoord.xy-uCut.xy)/uCut.z;qc.y*=.5;float ca=1.-(1.-smoothstep(.55,1.,length(qc)))*smoothstep(.0,.45,uCut.w-vViewPosition.z);
#if CUT==2
ca=min(max(ca,.30),uCut.w<-99.?1.:smoothstep(.45,1.7,vViewPosition.z));
#else
#ifdef USE_FOG
ca=max(ca,1.-smoothstep(.10,.22,vFogQ.x-uCy));
#endif
ca=max(ca,.05);
#endif
if(ca<.99&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>ca)discard;}
#endif
`;
const flags=()=>({uCut:CUTV,uCy:CUTY,uGt:MQT,uFlash:{value:new THREE.Color(0,0,0)},uBlood:{value:0},uRim:RIM,uWet:WET,...TX});
// zdobienie dobrej roboty: q3 = trawione linie, q4 = złota inkrustacja, po której przebiega blask
const MQ=`#ifdef MQ
        float qg=0.,qp=0.;{float me=smoothstep(.55,.75,vMat.y)*step(vMat.z,.6),far=1.-smoothstep(7.,15.,vViewPosition.z);if(far>.01){
          #if MQ_K==3
          me=max(me,uMq.w*step(abs(vK-1.),.4));
          #endif
          #if MQ_K==1
            float y=vOP.y,z=vOP.z,sd=smoothstep(.45,.7,abs(on.x)),am=uMq.z,ph=z*uMq.w,w=.0017+fwidth(y)*.7;float br=1.-smoothstep(w*.45,w,min(abs(y-am*sin(ph)),abs(y+am*sin(ph))));br=max(br,1.-smoothstep(w*.4,w*.9,abs(abs(y)-am*1.42)));qg=br*sd*smoothstep(uMq.x,uMq.x+.02,z)*(1.-smoothstep(uMq.y-.05,uMq.y,z));
            tc*=mix(1.,.80+.36*smoothstep(.35,.65,.5+.5*sin(y*420.+n3(vOP*34.)*17.+z*26.)),me*.8*far);
          #elif MQ_K==2
            {vec3 an=abs(on);float m1=max(an.x,max(an.y,an.z)),m2=an.x+an.y+an.z-m1-min(an.x,min(an.y,an.z));vec2 p=(an.z==m1?vOP.xy:an.x==m1?vOP.zy:vOP.xz)*vec2(118.,82.);p.x+=.45*sin(p.y);float v=cos(p.x)+cos(p.y),fw=fwidth(v);fw=min(fw,.5);float o=1.-smoothstep(.02,.06+fw*.8,abs(v));o=max(o,smoothstep(1.84-fw*.5,1.93,abs(v)));qg=o*smoothstep(.02,.16,m1-m2)*smoothstep(.46,.60,n3(vOP*8.+11.))*.8*(1.-smoothstep(.25,.5,fw)*.6);}
          #else
            float n0=n3(vOP*uMq.x)*.66+n3(vOP*uMq.x*2.1+5.)*.34,ln=abs(fract(n0*uMq.y)-.5),fw=fwidth(n0*uMq.y);qg=(1.-smoothstep(uMq.z,uMq.z+.03+fw,ln))*smoothstep(.44,.60,n3(vOP*uMq.x*.36+11.));
          #endif
          qg*=me*far;
          #if MQ_K==2
            if(vK>2.5&&vK<3.5&&vMat.z<.1){vec3 an=abs(on);vec2 p=(an.z>=an.x&&an.z>=an.y?vOP.xy:an.x>an.y?vOP.zy:vOP.xz)*13.;p.x+=.5*mod(floor(p.y),2.);vec2 c=abs(fract(p)-.5);float r=length(c),st=1.-smoothstep(.0,.05,(c.x+c.y)*(.55+1.6*min(c.x,c.y)/max(r,.001))-.085);qg=max(qg,st*far*.9);}
          #endif
        }
        #if MQ==4
          tc=mix(tc,vec3(1.),qg);diffuseColor.rgb=mix(diffuseColor.rgb,uGc,qg);mt=mix(mt,1.,qg);rg=mix(rg,.24,qg);G*=1.-.7*qg;dH=vec2(dot(G,dFdx(vOP)),dot(G,dFdy(vOP)));
          qp=qg*(.10+1.5*pow(.5+.5*sin((vOP.z+vOP.y)*6.5-uTm*1.9),12.));
          #if MQ_K==2
          qp*=.55;
          #endif
        #else
          diffuseColor.rgb*=1.-.62*qg;rg=mix(rg,.55,qg);
        #endif
        }
        #endif`;
export function stdMat(o={}){
  const {detail,mq,...rest}=o;
  const cut=rest.cut??CUTM.v,ghost=rest.ghost;delete rest.cut;delete rest.ghost;const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,...rest});if(cut)m.defines.CUT=cut;if(ghost)m.defines.GHOST=1;
  const u=m.userData.u=flags();if(mq){m.defines.MQ=mq.q;m.defines.MQ_K=mq.k;Object.assign(u,{uMq:{value:new THREE.Vector4(...mq.p)},uGc:{value:new THREE.Color(0xe8b050)},uGl:{value:new THREE.Color(mq.c??0xffc870)},uTm:MQT})}
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aMat;attribute vec3 aLoc;varying vec2 vKq;varying vec4 vMat;varying vec3 vOP;')
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        vMat=aMat;vKq=vec2(aMat.w,aMat.w*aMat.w);vOP=aLoc;
        #ifdef USE_INSTANCING
        vOP=aLoc*length(instanceMatrix[0].xyz)+instanceMatrix[3].xyz*1.7;
        #endif`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vKq;float vK;varying vec4 vMat;varying vec3 vOP;uniform vec3 uFlash,uRim;uniform vec4 uCut;uniform float uCy;\n#ifdef GHOST\nuniform float uGt;\n#endif\n#ifdef MQ\nuniform vec4 uMq;uniform vec3 uGc,uGl;uniform float uTm;\n#endif\nuniform float uBlood,uWet;float bl,rg,mt,sq=1.;vec2 dH;'+NOISE+TRI)
      .replace('#include <color_fragment>',CUTG+`#include <color_fragment>
        // bez 'flat': na Windowsie każe on sterownikowi iść bardzo wolną drogą. Trójkąt na styku dwóch materiałów zostaje bez faktury
        vK=vKq.y-vKq.x*vKq.x>.25?0.:vKq.x;float kd=vK>7.95&&vK<8.96?clamp(vMat.w,8.,8.95):vK;float big=n3(vOP*1.7+3.);vec3 on=normalize(cross(dFdx(vOP),dFdy(vOP))+vec3(1e-9));rg=vMat.x;mt=vMat.y;dH=vec2(0.);vec3 G=vec3(0.);
        if(kd<.5){tc=vec3(1.);tr=.5;}
        else if(kd>7.95&&kd<8.96){float rk=clamp((kd-8.)*1.12,0.,1.),pa=vMat.x,z=vMat.y*2.;mt=0.;rk=smoothstep(.15,.6,rk+(n3(vOP*.9)-.5)*.5);
          vec3 a=vec3(0.),g=vec3(0.);float r=0.;vec2 q=vOP.xz,dx=dFdx(q),dy=dFdy(q);
          if(rk<.99){tc=vec3(0.);tg=vec3(0.);tr=0.;float hn=n3(vOP*.7+9.)*.6+n3(vOP*2.9)*.4,pk=smoothstep(.42,.6,pa+(hn-.5)*.7),lf=clamp(z,0.,1.)*(1.-clamp(z-1.,0.,1.)),md=clamp(max(clamp(z-1.,0.,1.)*.75,smoothstep(.55,.8,n3(vOP*.23+2.))*.8)+(hn-.5)*1.1,0.,1.)*(1.-pk);float ms=(1.-pk)*(1.-md);
            if(ms>.01){if(lf<.99)smp(q*.42,dx*.42,dy*.42,14.,ms*(1.-lf),vec3(1,0,0),vec3(0,0,1));if(lf>.01)smp(q*.36,dx*.36,dy*.36,15.,ms*lf,vec3(1,0,0),vec3(0,0,1));}
            if(md>.01)smp(q*.4,dx*.4,dy*.4,13.,md,vec3(1,0,0),vec3(0,0,1));if(pk>.01){float cb=smoothstep(.38,.55,n3(vOP*.31+20.)+.12*hn);if(cb<.99)smp(q*.4+.3,dx*.4,dy*.4,13.,pk*(1.-cb),vec3(1,0,0),vec3(0,0,1));if(cb>.01)smp(q*.45,dx*.45,dy*.45,12.,pk*cb,vec3(1,0,0),vec3(0,0,1));}
            a=tc;g=tg;r=tr;}
          if(rk>.01){tri(vOP*.17,on,2.);a=mix(a,tc,rk);g=mix(g,tg,rk);r=mix(r,tr,rk);}
          {float sn=smoothstep(.20,.33,min(vColor.r,min(vColor.g,vColor.b)))*(1.-rk);a=mix(a,vec3(dot(a,vec3(.3,.6,.1)))*vec3(.98,1.,1.05)*1.2,sn);a=mix(a,vec3(dot(a,vec3(.3,.6,.1))),.38);}tc=a*mix(.72,1.2,big);G=g;rg=max(r,mix(.82,.50,clamp(pa,0.,1.)));
          // kałuże i mokry bruk: ciemniejsze, gładkie, odbijają niebo
          float wn=n3(vOP*.42+40.)*.62+n3(vOP*1.3+11.)*.38,wt=uWet*(1.-rk)*smoothstep(.40,.62,wn+pa*.12-.06),pd=uWet*(1.-rk)*smoothstep(.60,.66,wn+pa*.10-.05-(r-.6)*.10);tc*=1.-.42*wt-.18*pd;rg=mix(mix(max(rg,.62),.42,wt*.85),.07,pd);G*=1.-pd;sq=.16+.30*wt+.54*pd;}
        else{float L=0.,S=1.2,A=1.;
          if(kd<1.5){L=0.;S=1.1;}else if(kd<2.5){L=1.;S=.8;A=1.15;}else if(kd<3.5){L=3.;S=2.;}else if(kd<4.5){L=4.;S=2.2;}else if(kd<5.15){L=5.;S=5.;A=.3;}else if(kd<5.6){L=5.;S=2.7;A=.40;}else if(kd<6.2){L=6.;S=1.6;A=.5;}else if(kd<7.){L=7.;S=1.7;}else if(kd<7.9){L=11.;S=3.;}else if(kd<9.5){L=9.;S=2.6;}else if(kd<10.5){L=8.;S=.9;}else if(kd<11.5){L=10.;S=3.4;A=1.3;}else if(kd<12.5){L=12.;S=.55;}else{L=2.;S=.24;A=1.15;}
          tri(vOP*S,on,L);if(L!=6.)tc=mix(vec3(1.),tc,min(A,1.));G=tg*A;rg=clamp(vMat.x+(tr-(L==6.?.32:L==7.?.65:.72))*(L==6.?.9:.8),.07,1.);if(kd>5.15&&kd<5.6)rg=max(rg,.50);if(L==7.)mt*=1.-smoothstep(.55,.8,tr)*.9;tc*=mix(.78,1.16,big);
          if(kd>1.5&&kd<2.5)tc=mix(tc,tc*vec3(.72,.86,.55),smoothstep(.55,.85,big)*.55);}
        dH=vec2(dot(G,dFdx(vOP)),dot(G,dFdy(vOP)));
        ${MQ}
        diffuseColor.rgb*=tc;
        ${BLOOD}`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(rg,.16,bl);')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=mt*(1.-bl);')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+BUMP)
      
      .replace('#include <opaque_fragment>',`#ifdef GHOST
        {float gf=pow(1.-abs(dot(normalize(vViewPosition),normal)),1.25),gn=n3(vOP*vec3(5.,3.,5.)+vec3(0.,uGt*.5,0.))*.6+n3(vOP*14.+vec3(0.,uGt*.9,0.))*.4,em=step(1.,vMat.z);
        vec3 gc=mix(vec3(.05,.13,.17),vec3(.46,.80,.86),gf*(.55+.6*gn));
        outgoingLight=mix(gc*(.42+.42*gf)+uFlash*1.4+outgoingLight*.10,outgoingLight,em);diffuseColor.a=mix(opacity*clamp((.20+.85*gf)*(.30+1.1*gn),0.,1.)*1.25,1.,em);}
        #endif
        `+GUARD)
      .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nfloat fz=smoothstep(14.,46.,vViewPosition.z);if(!(kd>7.95&&kd<8.96))sq=mix(1.,.35,smoothstep(.45,.75,rg)*(1.-bl))*(1.-.85*fz);material.specularColor*=sqrt(sq);material.specularF90=sq;')
      .replace('#include <emissivemap_fragment>',`float rimv=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),4.)*(1.-smoothstep(16.,48.,vViewPosition.z));
        totalEmissiveRadiance+=diffuseColor.rgb*vMat.z*(kd>7.95&&kd<8.96?0.:1.)*(1.-bl)+uFlash+rimv*uRim*(diffuseColor.rgb*.5+.01)*(kd>4.5&&kd<5.5?1.3:.7);
        #ifdef MQ
        totalEmissiveRadiance+=uGl*qp*(1.-bl);
        #endif`);
  };
  return m;
}
/* ciało z własną teksturą UV: map = kolor, nm = normalna (RG) + chropowatość (B) */
export function bodyMat(map,nm,o={}){const{tint=0xffffff,ns=1,glow=0,cut=CUTM.v,...rest}=o;const m=new THREE.MeshStandardMaterial({map,color:tint,roughness:1,metalness:0,...rest}),u=m.userData.u={...flags(),nT:{value:nm},nS:{value:ns},uG:{value:glow}};if(cut)m.defines={...m.defines,CUT:cut};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvOP=position;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vOP;uniform sampler2D nT;uniform vec3 uFlash,uRim;uniform vec4 uCut;uniform float uCy;uniform float uBlood,nS,uG;float bl;vec3 nq;'+NOISE)
      .replace('#include <color_fragment>',CUTG+`#include <color_fragment>\nnq=texture2D(nT,vMapUv).rgb;${BLOOD}`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(clamp(nq.z,.12,1.),.16,bl);')
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\nvec2 q0=(nq.xy*2.-1.)*nS;vec2 dH=-vec2(dot(q0,dFdx(vMapUv)),dot(q0,dFdy(vMapUv)));
        {vec3 q1=dFdx(-vViewPosition),q2=dFdy(-vViewPosition);vec2 a=dFdx(vMapUv),b=dFdy(vMapUv);vec3 A=cross(q2,normal),B=cross(normal,q1);vec3 T=A*a.x+B*b.x,Q=A*a.y+B*b.y;float d=max(dot(T,T),dot(Q,Q));if(d>0.){float k=faceDirection/sqrt(d);normal=normalize(T*(q0.x*k)+Q*(q0.y*k)+normal*sqrt(max(1.-dot(q0,q0),.1)));}}`)
      .replace('#include <opaque_fragment>',GUARD)
      .replace('#include <emissivemap_fragment>','float rimv=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.5);totalEmissiveRadiance+=uFlash+rimv*uRim*(diffuseColor.rgb*.8+.01)+diffuseColor.rgb*uG;')};return m}
const texC=new Map(),TL=new THREE.TextureLoader();
export const tex=(u,srgb=true)=>{if(!texC.has(u))texC.set(u,TL.loadAsync(u).then(t=>{t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.anisotropy=8;texC.set(u+'!',t);return t}));return texC.get(u)};
export const texNow=u=>texC.get(u+'!');
const cache={};const C=(k,f)=>cache[k]||(cache[k]=f());
let seq=1;
const hash=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)};
export class B{
  constructor(org){this.g=[];this.pr=org?[]:null}
  // org: kształty miękkie trafiają do wspólnej bryły ciała (body.js)
  prim(t,c,s,p,r,m,o){const e=new THREE.Matrix4().compose(new THREE.Vector3(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...(r||[0,0,0]))),new THREE.Vector3(1,1,1));this.pr.push({t,c:col(c),s,mt:e,m:[m[0],m[1],m[2],m[3]||0],...o});return this}
  soft(m,z){return this.pr&&m&&(m[3]===3||(m[3]>=5&&m[3]<6)||m[3]===7||m[3]===4||m[3]===9)&&!m[2]&&z>.011}
  neg(s,p,r){return this.pr?this.prim('e',0,s,p,r,M.skin,{neg:1}):this}
  paint(c,s,p,m=M.wet,r){return this.pr?this.prim('e',c,s,p,r,m,{paint:1}):this}
  tap(c,r0,r1,len,p,r,m=M.skin){return this.pr?this.prim('c',c,[r1,r0,len],p,r,m):this.cyl(c,r0,r1,len,p,r,m)}
  // r0 w punkcie a, r1 w punkcie e
  bone(c,a,e,r0,r1,m=M.skin){const A=new THREE.Vector3(...a),E=new THREE.Vector3(...e),d=E.clone().sub(A),l=d.length(),q=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));return this.tap(c,r1,r0,l,A.add(E).multiplyScalar(.5).toArray(),[q.x,q.y,q.z],m)}
  put(geo,c,p=[0,0,0],r=[0,0,0],s=[1,1,1],m=M.cloth){
    const g=geo.index?geo.toNonIndexed():geo.clone();
    for(const k in g.attributes)if(k!=='position'&&k!=='normal')g.deleteAttribute(k);
    p=p||[0,0,0];r=r||[0,0,0];const n=g.attributes.position.count,k=col(c),ca=new Float32Array(n*3),ma=new Float32Array(n*4),lo=new Float32Array(n*3),P=g.attributes.position;
    const kd=m[3]??(m[1]>.4?6:0),id=seq++;
    if(B.mute&&!m[2]){const h={};k.getHSL(h);k.setHSL(h.h,h.s*B.mute[0],h.l*B.mute[1])}
    const v=kd===1||kd===2?.82+.36*hash(id):1;k.multiplyScalar(v);
    g.computeBoundingBox();const z=g.boundingBox.getSize(new THREE.Vector3()),e=[z.x*s[0],z.y*s[1],z.z*s[2]],ax=e[1]>=e[0]&&e[1]>=e[2]?[0,1,2]:e[0]>=e[2]?[1,0,2]:[0,2,1],o=[hash(id+.3)*9,hash(id+.6)*9,hash(id+.9)*9];
    for(let i=0;i<n;i++){ca[i*3]=k.r;ca[i*3+1]=k.g;ca[i*3+2]=k.b;ma[i*4]=m[0];ma[i*4+1]=m[1];ma[i*4+2]=m[2];ma[i*4+3]=kd;const q=[P.getX(i)*s[0],P.getY(i)*s[1],P.getZ(i)*s[2]];for(let j=0;j<3;j++)lo[i*3+j]=q[ax[j]]+o[j]}
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),new THREE.Vector3(...s)));
    g.setAttribute('color',new THREE.BufferAttribute(ca,3));g.setAttribute('aMat',new THREE.BufferAttribute(ma,4));g.setAttribute('aLoc',new THREE.BufferAttribute(lo,3));g.deleteAttribute('uv');
    this.g.push(g);return this;
  }
  add(src,s=[1,1,1],o=[0,0,0]){const mm=new THREE.Matrix4().compose(new THREE.Vector3(...o),new THREE.Quaternion(),new THREE.Vector3(...s));src.g.forEach(g=>{g.applyMatrix4(mm);this.g.push(g)});return this}
  // nieregularny kamień / belka
  rough(c,w,h,d,p,r,m,bev,amp){const n=4,q=Math.min(w,h,d)*bev,id=seq*.37,g=new THREE.BoxGeometry(1,1,1,n,n,n),P=g.attributes.position,N=g.attributes.normal,H=[w/2,h/2,d/2],lv=t=>t<-.4?-1:t<-.1?-2:t>.4?1:t>.1?2:0,v=new THREE.Vector3(),f=new THREE.Vector3();
    for(let i=0;i<P.count;i++){const a=[P.getX(i),P.getY(i),P.getZ(i)].map((t,j)=>{const l=lv(t);return l===0?0:Math.sign(l)*(Math.abs(l)===1?H[j]:H[j]-q)}),b=a.map((t,j)=>clamp(t,-(H[j]-q),H[j]-q));v.set(a[0]-b[0],a[1]-b[1],a[2]-b[2]);if(v.lengthSq()<1e-9)v.set(N.getX(i),N.getY(i),N.getZ(i));v.normalize();const z=(fbm(a[0]*4+id,a[1]*4+a[2]*5+id*2,2)-.42)*amp;f.set(b[0],b[1],b[2]).addScaledVector(v,q+z);P.setXYZ(i,f.x,f.y,f.z);N.setXYZ(i,v.x,v.y,v.z)}
    return this.put(g,c,p,r,[1,1,1],m)}
  // toczony profil [[r,y],...] z grubością; ridge = kant z przodu
  lathe(c,pts,z=1,p,r,m=M.metal,ridge=0,seg=30){const full=[...pts,...[...pts].reverse().map(a=>[Math.max(.001,a[0]-.009),a[1]])];const g=new THREE.LatheGeometry(full.map(a=>new THREE.Vector2(a[0],a[1])),seg),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),zz=P.getZ(i),l=Math.hypot(x,zz)||1;P.setZ(i,zz*z+(zz>0?ridge*Math.pow(zz/l,10)*l*4:0))}g.computeVertexNormals();return this.put(g,c,p,r,[1,1,1],m)}
  // płat tkaniny wokół bioder / peleryna
  skirt(c,rx,rz,h,flare,a0,a1,p,r,m=M.cloth,folds=7,rag=.04){const nx=26,ny=8,v=[],id=seq*1.3,f=(i,j,o)=>{const u=i/nx,t=j/ny,a=lerp(a0,a1,u),w=Math.sin(u*Math.PI*folds+id)*.016*t+Math.sin(u*Math.PI*folds*2.3+id*2)*.007*t,k=1+flare*t,hh=h*t*(1-rag*4*noise(u*9+id,3)*(t>.95?1:0));return[Math.sin(a)*(rx*k+w+o),-hh,Math.cos(a)*(rz*k+w+o)]};
    for(const[o,d]of[[.006,1],[-.006,0]])for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const A=f(i,j,o),D=f(i+1,j,o),E=f(i+1,j+1,o),F=f(i,j+1,o);d?v.push(...A,...F,...E,...A,...E,...D):v.push(...A,...E,...F,...A,...D,...E)}
    let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g=mergeVertices(g,1e-5);g.computeVertexNormals();return this.put(g,c,p,r,[1,1,1],m)}
  box(c,w,h,d,p,r,m,bev=.18){if(m&&(m[3]===2||(m[3]===1&&Math.min(w,h,d)>.09)))return this.rough(c,w,h,d,p,r,m,m[3]===2?.13:.1,m[3]===2?.075*Math.min(1,Math.min(w,h,d)*2.4):.02);const q=Math.min(w,h,d)*bev;const sg=B.lo?1:2;return this.put(C(`b${w},${h},${d},${bev},${sg}`,()=>new RoundedBoxGeometry(w,h,d,sg,q)),c,p,r,[1,1,1],m)}
  sph(c,s,p,r,m,seg=14){if(typeof s==='number')s=[s,s,s];if(this.soft(m,Math.min(...s)))return this.prim('e',c,s,p,r,m);return this.put(C('s'+seg,()=>new THREE.SphereGeometry(1,seg,Math.ceil(seg*.7))),c,p,r,s,m)}
  half(c,s,p,r,m,seg=16){if(typeof s==='number')s=[s,s,s];return this.put(C('h'+seg,()=>new THREE.SphereGeometry(1,seg,8,0,TAU,0,Math.PI*.55)),c,p,r,s,m)}
  cyl(c,a,b,h,p,r,m,seg=12){if(this.soft(m,b)&&((m[3]>=5&&m[3]<6)||m[3]===3||m[3]===7&&b>.03))return this.prim('c',c,[b,Math.max(a,.004),h],p,r,m);return this.put(C(`c${a},${b},${h},${seg}`,()=>new THREE.CylinderGeometry(a,b,h,seg)),c,p,r,[1,1,1],m)}
  cap(c,rad,len,p,r,m){if(this.soft(m,rad))return this.prim('c',c,[rad,rad,len],p,r,m);return this.put(C(`p${rad},${len}`,()=>new THREE.CapsuleGeometry(rad,len,5,11)),c,p,r,[1,1,1],m)}
  cone(c,rad,h,p,r,m,seg=9){return this.cyl(c,0.001,rad,h,p,r,m,seg)}
  tor(c,R,t,p,r,m,arc=TAU,s){return this.put(C(`t${R},${t},${arc}`,()=>new THREE.TorusGeometry(R,t,7,20,arc)),c,p,r,s||[1,1,1],m)}
  rock(c,s,p,r,m=M.stone,d=1){const g=rockGeo(d);return this.put(g,c,p,r,typeof s==='number'?[s,s,s]:s,m)}
  // ostrze: przekrój rombu wzdłuż +Z; prof=[[z,szer.góra,szer.dół,grubość]...]
  loft(c,prof,p,r,m=M.metal){
    const v=[];const ring=q=>[[q[3],0,q[0]],[0,q[1],q[0]],[-q[3],0,q[0]],[0,-q[2],q[0]]];
    for(let i=0;i<prof.length-1;i++){const a=ring(prof[i]),b=ring(prof[i+1]);for(let k=0;k<4;k++){const n=(k+1)%4;v.push(...a[k],...a[n],...b[n],...a[k],...b[n],...b[k])}}
    const a=ring(prof[0]);v.push(...a[0],...a[2],...a[1],...a[0],...a[3],...a[2]);const e=ring(prof[prof.length-1]);v.push(...e[0],...e[1],...e[2],...e[0],...e[2],...e[3]);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();return this.put(g,c,p,r,[1,1,1],m);
  }
  geo(){return this.g.length?mergeGeometries(this.g):null}
  mesh(mat,shadow=true){const g=this.geo();if(!g)return null;const m=new THREE.Mesh(g,mat||stdMat());m.castShadow=m.receiveShadow=shadow;return m}
}
export function rockGeo(d=1,seed=1){return C(`r${d},${seed}`,()=>{const g=new THREE.IcosahedronGeometry(1,d),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=.66+.42*fbm(x*1.7+seed*7+z,y*1.7+z*1.3+seed,3)+.22*Math.abs(fbm(x*3.1+z*2.7+seed,y*3.3-z*1.9,2)-.38)*2;p.setXYZ(i,x*n,y*n,z*n)}g.deleteAttribute('normal');g.deleteAttribute('uv');const w=mergeVertices(g,1e-4);w.computeVertexNormals();return w})}
export function canvasTex(w,h,f,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
const SCk=THREE.ShaderChunk;
SCk.fog_pars_vertex='#ifdef USE_FOG\nvarying float vFogDepth;varying vec2 vFogQ;\n#endif';
SCk.fog_vertex='#ifdef USE_FOG\nvFogDepth=-mvPosition.z;{vec3 fd=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;vFogQ=vec2(fd.y+cameraPosition.y,dot(fd/max(length(fd),.01),vec3(-.754,.413,-.511)));}\n#endif';
SCk.fog_pars_fragment='#ifdef USE_FOG\nuniform vec3 fogColor;varying float vFogDepth;varying vec2 vFogQ;uniform float fogNear,fogFar;\n#endif';
SCk.fog_fragment='#ifdef USE_FOG\n{float ff=smoothstep(fogNear,fogFar,vFogDepth);ff*=mix(.84,.97,exp(-max(vFogQ.x-3.,0.)*.045));vec3 fc=fogColor*(1.+vec3(1.5,.62,.22)*pow(max(vFogQ.y,0.),6.)*smoothstep(62.,120.,fogFar));gl_FragColor.rgb=mix(min(gl_FragColor.rgb,vec3(mix(40.,.9,smoothstep(.25,.85,ff)))),fc,ff);}\n#endif';
export {THREE};
