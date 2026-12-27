// Potok obrazu: scena, cienie w zakamarkach i kontaktowe, smugi światła w powietrzu, końcowa obróbka kolorów
import {THREE,TX} from './util.js';
import {Pass,FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {S} from './data.js';
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const BAY='float bay(vec2 p){vec2 q=floor(mod(p,4.));vec2 a=mod(q,2.),b=floor(q*.5);float x=a.x+a.y-2.*a.x*a.y,y=b.x+b.y-2.*b.x*b.y;return(x*8.+a.y*4.+y*2.+b.y+.5)/16.;}';
const VP='uniform sampler2D dT;uniform mat4 iP;vec3 vp(vec2 c){ivec2 fs=textureSize(dT,0);ivec2 s=clamp(ivec2(floor(c*vec2(fs)-.02)),ivec2(0),fs-1);vec4 q=iP*vec4((vec2(s)+.5)/vec2(fs)*2.-1.,texelFetch(dT,s,0).r*2.-1.,1.);return q.xyz/q.w;}';
const mat=(uniforms,fragmentShader)=>new THREE.ShaderMaterial({uniforms,vertexShader:VS,fragmentShader,depthTest:false,depthWrite:false}),U=v=>({value:v});
const M4=()=>new THREE.Matrix4,HF={type:THREE.HalfFloatType};
export class ScenePass extends Pass{constructor(cam){super();this.needsSwap=false;this.scene=null;this.cam=cam;this.lv=null;this.rt=new THREE.WebGLRenderTarget(4,4,{...HF,samples:+S.opt.aa,depthTexture:new THREE.DepthTexture(4,4)});this.rt.depthTexture.type=THREE.UnsignedIntType;
    const nr={...HF,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:false};this.ao=new THREE.WebGLRenderTarget(4,4,nr);this.vo=new THREE.WebGLRenderTarget(4,4,nr);
    // r: zakamarki, g: głębia, b: cień kontaktowy
    this.m1=mat({dT:U(null),iP:U(M4()),Pm:U(M4()),rs:U(new THREE.Vector2),ld:U(new THREE.Vector3),cs:U(0)},`varying vec2 u;uniform mat4 Pm;uniform vec2 rs;uniform vec3 ld;uniform float cs;${VP}${BAY}
      void main(){vec3 p=vp(u);if(p.z<-75.){gl_FragColor=vec4(1.,75.,1.,1.);return;}vec2 e=1./rs;vec3 r=vp(u+vec2(e.x,0.))-p,l=p-vp(u-vec2(e.x,0.)),t=vp(u+vec2(0.,e.y))-p,b=p-vp(u-vec2(0.,e.y));bvec4 ed=bvec4(u.x<e.x,u.x>1.-e.x,u.y<e.y,u.y>1.-e.y);vec3 n=normalize(cross(ed.x||!ed.y&&abs(r.z)<abs(l.z)?r:l,ed.z||!ed.w&&abs(t.z)<abs(b.z)?t:b)+vec3(0.,0.,1e-9));
      float B0=bay(gl_FragCoord.xy),a=B0*6.2831,o=0.;
      // dwa zasięgi: ciasne szczeliny i duże, miękkie wnęki
      for(int k=0;k<2;k++){float R=k==0?.34:1.55,sr=min(R*Pm[1][1]*.5/-p.z,k==0?.08:.22),q0=0.;for(int i=0;i<7;i++){float f=(float(i)+.3+B0*.6)/7.,an=a+float(i)*2.39996;vec2 d=vec2(cos(an),sin(an))*sr*f*vec2(rs.y/rs.x,1.);vec2 su=u+d;if(su.x<0.||su.x>1.||su.y<0.||su.y>1.)continue;vec3 q=vp(su)-p;float L=length(q);q0+=max(0.,dot(q,n)/(L+.001)-.08-.0016*-p.z)*smoothstep(R*1.4,R*.3,L);}o+=q0/7.*(k==0?1.25:1.7);}
      float s=1.;if(cs>0.&&p.z>-34.&&dot(n,ld)>.02){float ln=.10+.018*-p.z,m=0.;for(int i=0;i<9;i++){float f=(float(i)+.25+B0)/9.;vec3 q=p+n*(.012+.0012*-p.z)+ld*ln*f*3.2;vec4 c=Pm*vec4(q,1.);vec2 w=c.xy/c.w*.5+.5;if(w.x<0.||w.x>1.||w.y<0.||w.y>1.)break;float dz=vp(w).z-q.z;if(dz>.012+.0010*-p.z&&dz<.30+.02*-p.z){m=1.-f*.55;break;}}s=1.-m*smoothstep(34.,18.,-p.z);}
      gl_FragColor=vec4(clamp(1.-o,0.,1.),-p.z,s,1.);}`);
    // światło w powietrzu: marsz wzdłuż promienia i pytanie mapy cieni, czy słońce tu dociera
    this.m3=mat({dT:U(null),iP:U(M4()),iV:U(M4()),cp:U(new THREE.Vector3),sm:U(null),sM:U(M4()),hs:U(0),sp:U(0),lp:U(new THREE.Vector3),lc:U(new THREE.Color),dn:U(.01),hb:U(0),hf:U(.1),g:U(.6),mx:U(60),t:U(0),tZ:TX.tZ,am:U(.2),bb:U(new THREE.Vector4(-1e4,-1e4,1e4,1e4))},`precision highp sampler3D;varying vec2 u;uniform mat4 iV,sM;uniform sampler2D sm;uniform sampler3D tZ;uniform vec3 cp,lp,lc;uniform vec4 bb;uniform float hs,sp,dn,hb,hf,g,mx,t,am;${VP}${BAY}
      #include <packing>
      void main(){vec3 v=vp(u),w=(iV*vec4(v,0.)).xyz;float D=length(w);vec3 rd=w/D;float L=min(D,mx),B0=bay(gl_FragCoord.xy),T=1.,s=0.,x0=0.;vec3 tl=sp>.5?normalize(lp-cp-rd*min(L*.5,12.)):normalize(lp);
      for(int i=0;i<ST;i++){float f=(float(i)+B0)/float(ST);f=f*(.35+.65*f);float x1=L*f;float dt=x1-x0;x0=x1;vec3 q=cp+rd*x1;float a=1.;if(hs>.5){vec4 c=sM*vec4(q,1.);c.xyz/=c.w;if(c.x>0.&&c.x<1.&&c.y>0.&&c.y<1.&&c.z<1.&&c.z>0.)a=step(c.z-.0025,unpackRGBAToDepth(textureLod(sm,c.xy,0.)));else a=sp>.5?0.:1.;if(sp>.5){vec2 e=c.xy*2.-1.;a*=smoothstep(1.,.35,length(e));}}
        if(q.x<bb.x||q.x>bb.z||q.z<bb.y||q.z>bb.w)continue;
        float n=textureLod(tZ,q*.012+vec3(t*.004,-t*.002,t*.003),0.).r*.65+textureLod(tZ,q*.041-vec3(t*.008,t*.003,0.),0.).r*.35;float d=dn*exp(-max(q.y-hb,0.)*hf)*(.35+1.3*smoothstep(.25,.75,n))*dt;s+=(a*(1.-am)+am)*d*T;T*=exp(-d*.55);}
      float c=dot(rd,tl),ph=(1.-g*g)/pow(1.+g*g-2.*g*c,1.5);gl_FragColor=vec4(lc*s*(.30+.62*ph),T);}`);this.m3.defines={ST:14};
    this.m2=mat({c:U(null),a:U(null),v:U(null),rs:U(new THREE.Vector2),k:U(1),vk:U(1),ck:U(.5)},`varying vec2 u;uniform sampler2D c,a,v;uniform vec2 rs;uniform float k,vk,ck;void main(){vec4 x=texture2D(c,u);if(!(x.r<1e4)||!(x.g<1e4)||!(x.b<1e4))x=vec4(0.,0.,0.,1.);
      if(k+vk>0.){vec2 e=1./rs,p0=floor(u*rs-.5);vec2 fr=u*rs-.5-p0;float d=1e9;d=texture2D(a,u).g;vec2 s=vec2(0.);vec4 V=vec4(0.);float w=0.;for(int i=-1;i<3;i++)for(int j=-1;j<3;j++){vec2 uv=(p0+vec2(i,j)+.5)*e;vec3 q=texture2D(a,uv).rgb;float m=exp(-abs(q.g-d)*7./(1.+d*.12))+1e-4;s+=q.rb*m;V+=texture2D(v,uv)*m;w+=m;}s/=w;V/=w;
      float br=max(x.r,max(x.g,x.b)),kp=smoothstep(1.4,3.4,br);float o=mix(s.x,1.,max(smoothstep(30.,72.,d),kp));o=mix(1.,o,k);float ct=mix(1.,mix(ck,1.,s.y),k*(1.-kp));
      // wnęki ciemnieją w stronę koloru, nie w czerń
      vec3 al=clamp(x.rgb/(br+.02),0.,1.);vec3 mo=max(vec3(o),((al*.55+.05)*o-.02)*o+o*o);x.rgb*=mo*ct;x.rgb=x.rgb*mix(1.,V.a,vk)+V.rgb*vk;}gl_FragColor=x;}`);
    // wygładzenie smug przed powiększeniem
    this.m4=mat({v:U(null),a:U(null),rs:U(new THREE.Vector2)},`varying vec2 u;uniform sampler2D v,a;uniform vec2 rs;void main(){vec2 e=1./rs;float d=texture2D(a,u).g;vec4 V=vec4(0.);float w=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec2 o=u+(vec2(i,j)-1.5+.01)*e;float m=exp(-abs(texture2D(a,o).g-d)*5./(1.+d*.12))+1e-4;V+=texture2D(v,o)*m;w+=m;}gl_FragColor=V/w;}`);this.vb=new THREE.WebGLRenderTarget(4,4,nr);
    this.bb0=new THREE.Vector4(-1e4,-1e4,1e4,1e4);this.q=new FullScreenQuad();this.v3=new THREE.Vector3;this.t=0;this.wp=new THREE.Vector3}
  setSize(w,h){const a=Math.max(1,w>>1),b=Math.max(1,h>>1);this.rt.setSize(w,h);this.ao.setSize(a,b);this.vo.setSize(a,b);this.vb.setSize(a,b);this.m4.uniforms.rs.value.set(a,b);this.m1.uniforms.rs.value.set(a,b);this.m2.uniforms.rs.value.set(a,b)}
  blit(r,m,to){this.q.material=m;r.setRenderTarget(to);this.q.render(r)}
  render(r,wb,rb){const T=this.rt;T.scissorTest=false;r.setRenderTarget(T);r.clear();if(this.sx){/* pod panelem nic nie widać, więc nic tam nie rysujemy */T.scissor.set(0,0,Math.ceil(T.width*this.sx),T.height);T.scissorTest=true;r.setRenderTarget(T)}r.render(this.scene,this.cam);const c=this.cam,L=this.lv,V=L?.vol,ao=+S.opt.ao,vq=V?Math.min(+S.opt.ray||0,(this.cut||0)>1?0:this.cut?1:2):0,sun=L?.sun,u2=this.m2.uniforms;
    if(ao||vq){const u=this.m1.uniforms;u.dT.value=this.rt.depthTexture;u.iP.value.copy(c.projectionMatrixInverse);u.Pm.value.copy(c.projectionMatrix);u.cs.value=sun&&ao?1:0;if(sun){this.v3.copy(sun.position);this.v3.sub(sun.target.position).normalize().transformDirection(c.matrixWorldInverse);u.ld.value.copy(this.v3)}this.blit(r,this.m1,this.ao)}
    if(vq){const u=this.m3.uniforms,n=vq>1?20:12;if(this.m3.defines.ST!==n){this.m3.defines.ST=n;this.m3.needsUpdate=true}u.dT.value=this.rt.depthTexture;u.iP.value.copy(c.projectionMatrixInverse);u.iV.value.copy(c.matrixWorld);u.cp.value.setFromMatrixPosition(c.matrixWorld);const sh=sun.castShadow&&sun.shadow.map;u.hs.value=sh?1:0;u.sm.value=sh?sun.shadow.map.texture:null;u.sM.value.copy(sun.shadow.matrix);u.sp.value=sun.isSpotLight?1:0;u.lp.value.copy(sun.position);if(!sun.isSpotLight)u.lp.value.sub(sun.target.position);
      u.lc.value.copy(sun.color).multiplyScalar(V.i*(V.f?V.f():1)*(L.vk??1));u.dn.value=V.d;u.hb.value=typeof V.y==='function'?V.y():V.y||0;u.hf.value=V.h;u.g.value=V.g;u.mx.value=V.m;u.am.value=V.a||0;u.t.value=this.t;V.bb?u.bb.value.set(...V.bb):u.bb.value.copy(this.bb0);this.blit(r,this.m3,this.vo);const w=this.m4.uniforms;w.v.value=this.vo.texture;w.a.value=this.ao.texture;this.blit(r,this.m4,this.vb)}
    u2.c.value=this.rt.texture;u2.a.value=this.ao.texture;u2.v.value=this.vb.texture;u2.k.value=ao?1:0;u2.vk.value=vq?this.vf??1:0;u2.ck.value=L?.ck??.45;this.blit(r,this.m2,rb)}}
export const FIN={uniforms:{tDiffuse:U(null),px:U(new THREE.Vector2(1,1)),sh:U(0),t:U(0),lo:U(0),ex:U(1),sat:U(1),fl:U(0),ct:U(1),lt:U(new THREE.Color(1,1,1)),ht:U(new THREE.Color(1,1,1)),vg:U(1)},vertexShader:VS,fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform float t,lo,ex,sat,fl,sh,ct,vg;uniform vec2 px;uniform vec3 lt,ht;
  // krzywa filmowa: miękkie światła, zachowany kolor ognia
  vec3 rrt(vec3 v){return(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);}
  vec3 film(vec3 x){x=vec3(dot(x,vec3(.59719,.35458,.04823)),dot(x,vec3(.07600,.90834,.01566)),dot(x,vec3(.02840,.13383,.83777)));x=rrt(x);return clamp(vec3(dot(x,vec3(1.60475,-.53108,-.07367)),dot(x,vec3(-.10208,1.10813,-.00605)),dot(x,vec3(-.00327,-.07276,1.07602))),0.,1.);}
  // przy mniejszym obrazie 3D gładkie powiększanie (Catmull-Rom) zamiast kwadratów
  vec3 T(vec2 p){vec3 c=max(texture2D(tDiffuse,p).rgb,0.);return c/(1.+max(c.r,max(c.g,c.b)));}
  vec3 iT(vec3 c){return c/(1.-min(max(c.r,max(c.g,c.b)),.985));}
  vec3 cr(vec2 v){vec2 s=v/px,tc=floor(s-.5)+.5,f=s-tc;vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),q=w1+w2,m=(tc+w2/q)*px,a=(tc-1.)*px,b=(tc+2.)*px;vec4 k=vec4(q.x*w0.y,w0.x*q.y,w3.x*q.y,q.x*w3.y);float n=q.x*q.y;vec3 c=T(vec2(m.x,a.y))*k.x+T(vec2(a.x,m.y))*k.y+T(m)*n+T(vec2(b.x,m.y))*k.z+T(vec2(m.x,b.y))*k.w;return iT(clamp(c/(k.x+k.y+k.z+k.w+n),0.,.985));}
  // wyostrzenie dopasowane do kontrastu: bez jasnych obwódek
  vec3 cas(vec2 v){vec3 c=T(v),a=T(v+vec2(px.x,0.)),b=T(v-vec2(px.x,0.)),d=T(v+vec2(0.,px.y)),e=T(v-vec2(0.,px.y));vec3 mn=min(c,min(min(a,b),min(d,e))),mx=max(c,max(max(a,b),max(d,e)));vec3 w=-sqrt(clamp(min(mn,1.-mx)/max(mx,vec3(1e-4)),0.,1.))*.125;return iT(clamp((c+(a+b+d+e)*w)/(1.+4.*w),0.,.985));}
  void main(){vec2 c=u-.5;float r=dot(c,c);vec3 x=sh>0.?cr(u):cas(u);if(lo>.02){vec2 o=c*r*lo*.02;x.r=texture2D(tDiffuse,u-o).r;x.b=texture2D(tDiffuse,u+o).b;}x*=1.-r*(.95*vg+lo*.8);x*=ex;x=mix(film(x),clamp((x*.62*(2.51*x*.62+.03))/(x*.62*(2.43*x*.62+.59)+.14),0.,1.),.55);
  float l=dot(x,vec3(.2126,.7152,.0722));float s0=sat*(1.-lo*.45)*mix(.80,1.,smoothstep(0.,.26,l));x=mix(vec3(l),x,s0);x=max(x,0.);x=pow(x/.18,vec3(ct))*.18;x=min(x,1.);x*=mix(lt,ht,smoothstep(.02,.42,l));
  x=mix(x,vec3(.5,.02,.03),lo*r*.9);x=mix(x,vec3(1.),fl);
  x=mix(x*12.92,1.055*pow(max(x,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,x));x+=(fract(sin(dot(u+t,vec2(12.98,78.2)))*43758.5)-.5)/170.;gl_FragColor=vec4(x,1.);}`};
