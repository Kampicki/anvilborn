// Zbroje: do starych brył z data/pl_* dokłada z data/ax_* nowe części oraz dane zdobień (odległość od brzegu, wnęki) i daje im materiał z okuciami, splotem i starciem
import {THREE,stdMat,MQT} from './util.js';
const AX={},b64=s=>{const b=atob(s),n=b.length,a=new Uint8Array(n);for(let i=0;i<n;i++)a[i]=b.charCodeAt(i);return a};
/* wzory pochodne: ta sama bryła wyjściowa, własne dodatki i barwy */
export const ALIAS={10:'3',11:'4',12:'8',adm:'ryc'};
const RX=/^pl_(bram|orm|iga|sza|sage)_(\w+)$/;
export const baseOf=n=>{const m=n.match(RX);return m&&ALIAS[m[2]]?`pl_${m[1]}_${ALIAS[m[2]]}`:n};
// płaszczyzny bajtów z różnicami -> liczby, układ wierzchołek po wierzchołku
function rd(S,n,k,by,T){const a=new T(n*k),b=S.b;let o=S.o;for(let c=0;c<k;c++){let v=0;const q=o+c*n,L=n*k;for(let i=0;i<n;i++){let z=b[q+i]|b[q+i+L]<<8;if(by>2)z|=b[q+i+2*L]<<16;v+=z&1?-(z+1>>1):z>>1;a[i*k+c]=v}}S.o+=n*k*by;return a}
function open(b){const hl=new DataView(b.buffer).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(b.subarray(4,4+hl))),S={b,o:4+hl};h.by={};for(const m of h.M){const n=m.n0+m.nx;m.E=rd(S,n,2,3,Uint16Array);m.S=rd(S,n,4,2,Uint8Array);m.K=b.subarray(S.o,S.o+=Math.ceil(m.n0/8));if(m.nx){m.N=rd(S,m.nx,3,2,Int8Array);m.J=rd(S,m.nx,4,2,Uint8Array);m.W=rd(S,m.nx,4,2,Uint8Array);m.C=rd(S,m.nx,3,2,Uint8Array);m.A=rd(S,m.nx,4,2,Uint8Array);m.T=rd(S,m.nt,3,3,Uint32Array);m.L=rd(S,m.nl,3,3,Uint32Array);m.P={};const p=m.P[h.b[0]]=rd(S,m.nx,3,3,Int32Array);for(const c of h.b.slice(1)){const q=m.P[c]=rd(S,m.nx,3,3,Int32Array);for(let i=0;i<q.length;i++)q[i]+=p[i]}}h.by[m.mat]=m}return h}
export function loadExtra(n){const m=n.match(RX);if(!m)return null;const k=m[2]==='adm'?'ryc':m[2];return Promise.all([loadOrn(),AX[k]??=fetch(`data/ax_${k}.json`).then(r=>{if(!r.ok)throw new Error('Brak modelu ax_'+k);return r.json()}).then(j=>new Response(new Blob([b64(j.z)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()).then(b=>open(new Uint8Array(b))).catch(e=>{delete AX[k];throw e})]).then(r=>r[1])}
const cat=(a,b,T)=>{const r=new T(a.length+b.length);r.set(a);r.set(b,a.length);return r};
/** dokłada do wczytanego modelu ciała c dane z pliku ax_ */
export function dress(j,x,n){const[,c,k]=n.match(RX),gl=k==='8'||k==='12'?.5:1,BA=THREE.BufferAttribute;for(const m of j.M){const e=x.by[m.mat],g=m.g;if(!e||e.n0!==m.n)continue;const a=g.attributes,I=g.index.array,l=g.userData.lod,i0=l?l[0]:I.length,dead=i=>e.K[i>>3]>>(i&7)&1,nt=e.nt||0,nl=e.nl||0,n2=e.n0+e.nx;
    const f=I.subarray(0,i0),lo=l?I.subarray(l[0],l[0]+l[1]):f,X=n2<65536?Uint16Array:Uint32Array,ix=new X(f.length+lo.length+(nt+nl)*3);let o=0;const old=q=>{for(let i=0;i<q.length;i+=3)if(!dead(q[i])){ix[o]=q[i];ix[o+1]=q[i+1];ix[o+2]=q[i+2];o+=3}},nw=q=>{if(q)for(let i=0;i<q.length;i++)ix[o++]=q[i]+e.n0};
    old(f);nw(e.T);const n1=o;old(lo);nw(e.L);
    if(e.nx){const p=new Float32Array(e.nx*3),q=e.P[c]||e.P.bram;for(let i=0;i<p.length;i++)p[i]=q[i]*x.s+x.o[i%3];const N=new Float32Array(p.length);for(let i=0;i<N.length;i+=3){const d=1/(Math.hypot(e.N[i],e.N[i+1],e.N[i+2])||1);N[i]=e.N[i]*d;N[i+1]=e.N[i+1]*d;N[i+2]=e.N[i+2]*d}
      const A=new Float32Array(e.nx*4);for(let i=0;i<A.length;i+=4){A[i]=e.A[i]/255;A[i+1]=e.A[i+1]/255;A[i+2]=e.A[i+2]/255*8*gl;A[i+3]=e.A[i+3]/255*16}
      const P=new BA(cat(a.position.array,p,Float32Array),3);for(let i=0,q=ix[0]*3;i<e.n0;i++)if(dead(i))for(let c=0;c<3;c++)P.array[i*3+c]=P.array[q+c];g.setAttribute('position',P);g.setAttribute('aLoc',P.clone());g.setAttribute('normal',new BA(cat(a.normal.array,N,Float32Array),3));g.setAttribute('aMat',new BA(cat(a.aMat.array,A,Float32Array),4));g.setAttribute('color',new BA(cat(a.color.array,e.C,Uint8Array),3,true));g.setAttribute('skinIndex',new BA(cat(a.skinIndex.array,e.J,Uint8Array),4));g.setAttribute('skinWeight',new BA(cat(a.skinWeight.array,e.W,Uint8Array),4,true))}
    g.setAttribute('aE',new BA(e.E,2,true));g.setAttribute('aS',new BA(e.S,4,true));g.setIndex(new BA(ix.slice(0,o),1));g.setDrawRange(0,n1);g.userData.lod=[n1,o-n1];m.n=n2;REC[k]?.(g,e.n0)}
  return j}
// barwy wzorów pochodnych: [blacha, ciemna blacha, okucie, płótno, światło]
const RCL={10:[[.36,.60,.70],[.09,.19,.27],[.72,.93,1],[.05,.17,.24],[.45,.8,1]],11:[[.46,.27,.11],[.15,.075,.032],[.86,.50,.13],[.022,.105,.085],[1,.45,.07]],12:[[.5,.44,.33],[.022,.06,.085],[.70,.40,.09],[.50,.44,.33],[1,.52,.12]]};
const recol=(k,o)=>(g,n0)=>{const C=g.attributes.color,A=g.attributes.aMat,R=RCL[k],c=new Float32Array(C.count*3);for(let i=0;i<C.count;i++){let r=C.getX(i),G=C.getY(i),b=C.getZ(i);if(i<n0){const m=Math.max(r,G,b),K=Math.round(A.getW(i)*10)/10;let q=null,f=1;if(A.getZ(i)>.05){q=R[4];A.setZ(i,A.getZ(i)*(k===12?.35:.5))}else if(K>5.9&&K<7){const t=o===3?(b/r>1.7?2:m>.45?0:1):m>.07?0:1;q=R[t]}else if(K>2.9&&K<3.1){if(o===8&&r>b)q=null;else{q=m<.045&&o===8?R[1]:R[3];f=m<.045&&o===8?.5+m*12:.85}}if(q){r=q[0]*f;G=q[1]*f;b=q[2]*f}}else if(k===11&&Math.abs(A.getW(i)-3)<.1&&r>b*1.3){const f=Math.max(r,G,b)/.30;r=R[3][0]*f;G=R[3][1]*f;b=R[3][2]*f}c[i*3]=Math.min(1,r);c[i*3+1]=Math.min(1,G);c[i*3+2]=Math.min(1,b)}g.setAttribute('color',new THREE.BufferAttribute(c,3))};
const REC={10:recol(10,3),11:recol(11,4),12:recol(12,8)};
/* ---------- zdobienia: tex/orn1.webp, warstwy jedna pod drugą; RG = nachylenie, B = wgłębienie / inkrustacja ---------- */
const ORN={value:null};let OP;
const loadOrn=()=>OP??=new Promise((r,j)=>{const i=new Image;i.onload=()=>{const N=256,L=i.height/N,c=document.createElement('canvas');c.width=N;c.height=i.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);const t=new THREE.DataArrayTexture(new Uint8Array(x.getImageData(0,0,N,i.height).data),N,N,L);t.format=THREE.RGBAFormat;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;ORN.value=t;r()};i.onerror=()=>{OP=null;j(new Error('Brak pliku orn1'))};i.src='tex/orn1.webp'});
const PARS=`
uniform highp sampler2DArray tO;uniform vec3 uTr,uAG;uniform float uAT;varying vec2 vE;varying float vAo;varying vec3 vS;float amb=0.;
vec3 orn(vec2 u,vec4 g,float L){vec3 q=textureGrad(tO,vec3(u,L),g.xy,g.zw).xyz;return vec3((q.xy-.5)*3.,q.z);}
// wzór pola z trzech stron; zwraca wgłębienie, nachylenie dopisuje do dH
float fld(float T,float L,float k,vec3 an){vec3 w=pow(an,vec3(8.)),x=dFdx(vOP),y=dFdy(vOP);w/=w.x+w.y+w.z;float r=0.;
  if(w.x>.04){vec3 q=orn(vOP.zy/T,vec4(x.zy,y.zy)/T,L);dH+=(q.x*vec2(x.z,y.z)+q.y*vec2(x.y,y.y))*k*w.x;r+=q.z*w.x;}else r+=.5*w.x;
  if(w.y>.04){vec3 q=orn(vOP.xz/T,vec4(x.xz,y.xz)/T,L);dH+=(q.x*vec2(x.x,y.x)+q.y*vec2(x.z,y.z))*k*w.y;r+=q.z*w.y;}else r+=.5*w.y;
  if(w.z>.04){vec3 q=orn(vOP.xy/T,vec4(x.xy,y.xy)/T,L);dH+=(q.x*vec2(x.x,y.x)+q.y*vec2(x.y,y.y))*k*w.z;r+=q.z*w.z;}else r+=.5*w.z;return r;}
`;
const MAIN=`{
  float bo=floor(vS.x+.5),wd=vS.y*.0001,fd=floor(vS.z+.5);vec2 E=vE*6.5535,Ex=dFdx(E),Ey=dFdy(E);bool mtl=vK>5.9&&vK<7.,rst=vK>6.2&&vK<7.,lea=vK>3.9&&vK<5.4,clo=vK>2.9&&vK<3.1;float far=1.-smoothstep(9.,18.,vViewPosition.z),ao=1.-vAo;ao=ao*ao*(3.-2.*ao);
  float d=E.x,nz=n3(vOP*46.)*.6+n3(vOP*130.+7.)*.4,n1=n3(vOP*9.+31.),dirt=0.;vec3 an=abs(on);
  if(fd>.5&&fd<30.&&(d>wd+.004||bo<.5)){float T=fd<13.5?.12:fd<14.5?.10:fd<15.5?.08:fd<17.5?.04:fd<18.5?.14:fd<19.5?.16:.10,c=fld(T,fd,mix(.35,1.,far),an);float w=fd>12.5&&fd<13.5?smoothstep(.50,.60,c):0.;c=min(c*2.,1.);tc*=mix(1.,c,fd>12.5&&fd<13.5?.35:.8);rg+=(1.-c)*.2;tc=mix(tc,vec3(1.2),w*.45);rg=mix(rg,rg*.7,w);}
  // pas zdobień przy brzegu blachy, skóry i płótna
  float o0=mtl?.0045:.0015,in0=(d-o0)/max(wd,.004);
  if(bo>.5&&in0>0.&&in0<1.){float W=max(wd,.004),L=length(vec2(Ex.y,Ey.y));vec3 q=orn(vec2(E.y/(W*4.),in0),vec4(Ex.y/(W*4.),Ex.x/W,Ey.y/(W*4.),Ey.x/W),bo);float pf=(1.-smoothstep(.25,.9,length(vec2(Ex.x,Ey.x))/W))*(1.-smoothstep(.5,1.6,L/W));dH+=(q.x*vec2(Ex.y,Ey.y)+q.y*vec2(Ex.x,Ey.x))*min(1.,W/.009)*pf;
    float c=mix(.85,min(q.z*2.,1.),pf),w=smoothstep(.58,.80,q.z)*pf;w=max(w,(1.-pf)*.30*step(bo,7.));tc*=c;
    if(mtl){diffuseColor.rgb=mix(diffuseColor.rgb,uTr,w);tc=mix(tc,vec3(1.05),w*.8);rg=mix(rg,.27,w*.7);mt=mix(mt,.95,w);}
    else if(lea){diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.33,.20),w);rg=mix(rg,.9,w);}
    else if(bo>10.5||bo<7.5){diffuseColor.rgb=mix(diffuseColor.rgb,uTr*.9,w);tc=mix(tc,vec3(1.),w);mt=mix(mt,.7,w);rg=mix(rg,.45,w);}
    else diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.5+.03,w);
    if(bo<7.5&&mtl){float rim=smoothstep(.93,1.,in0)*pf;tc*=1.-.45*rim;}}
  // zużycie: starte krawędzie, brud w zagłębieniach, błoto od ziemi
  if(mtl){float ew=1.-smoothstep(.0008,.0040+.005*n1,d+(nz-.5)*.0028);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.35+(rst?.10:.05),ew*.65*ao);rg=mix(rg,.22,ew*(rst?.35:.6));if(rst)mt=mix(mt,.9,ew);dirt=clamp((1.-ao)*(.55+.9*nz)*1.15,0.,1.);tc*=mix(vec3(1.),vec3(.40,.33,.27),dirt*.85);rg=min(1.,rg+.38*dirt);
    float sc=smoothstep(.78,.86,n3(vOP*vec3(16.,150.,16.)+4.))*smoothstep(.45,.7,n1)*far;tc*=1.+.35*sc;rg+=.10*sc;tc*=mix(vec3(1.),vec3(1.07,.97,.86),smoothstep(.45,.85,n3(vOP*5.+60.))*.6);}
  else if(lea){float ew=1.-smoothstep(.001,.006,d+(nz-.5)*.003),wn=smoothstep(.55,.8,n1*.6+nz*.4)*ao;tc=mix(tc,tc*1.35,wn*.5);tc*=1.+.35*ew;rg+=.12*wn-.06*ew;dirt=1.-ao;tc*=mix(vec3(1.),vec3(.42,.36,.32),dirt*.9);}
  else if(clo){dirt=1.-ao;tc*=mix(vec3(1.),vec3(.40,.36,.38),dirt*.95);tc*=mix(vec3(.88),vec3(1.12,1.09,1.04),smoothstep(.35,.75,n3(vOP*vec3(5.,2.,5.)+13.)));tc*=1.+.3*(1.-smoothstep(0.,.005,d+(nz-.5)*.004))*far;}
  else if(vMat.z<.05)tc*=mix(vec3(1.),vec3(.42,.38,.36),(1.-ao)*.9);
  float mud=smoothstep(.55,.02,vOP.y+(n3(vOP*7.+3.)-.5)*.5)*smoothstep(.3,.8,nz*.5+n1*.5)*(clo?.55:.34);if(vMat.z<.05){diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085,.060,.040),mud);mt*=1.-mud*.8;rg=mix(rg,.92,mud);}
  TIER
}
diffuseColor.rgb*=tc;`;
// lodostal: szron w zagłębieniach, szkliste fasety, światło w środku; bursztynostal: żyły płynnego bursztynu
const PQ='vec2 p=an.z>=an.x&&an.z>=an.y?vOP.xy:an.x>an.y?vOP.zy:vOP.xz;vec2 px=dFdx(p),py=dFdy(p);';
const TT={10:`if(mtl){${PQ}vec3 q=orn(p/.14,vec4(px,py)/.14,18.);float fs=smoothstep(.25,.6,n3(vOP*6.+90.));dH+=(q.x*vec2(px.x,py.x)+q.y*vec2(px.y,py.y))*(.35+.65*fs)*.38;float ln=smoothstep(.6,.95,q.z)*far,fr=smoothstep(.40,.72,(1.-ao)*.9+nz*.42+n1*.30+(1.-smoothstep(0.,.02,d))*.22-.10);diffuseColor.rgb=mix(diffuseColor.rgb*mix(vec3(.75,.95,1.1),vec3(1.1),fs),vec3(.80,.93,1.),fr*.85);tc=mix(tc,vec3(.92+.2*nz),fr*.85);mt=mix(mt,.0,fr*.9);rg=mix(max(.10,rg*.55),.78,fr);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.75,.95,1.),ln*.5);amb=(ln*.10+pow(1.-fr,2.)*.035*(.5+n1))*ao;}`,
 11:`if(mtl){${PQ}vec3 q=orn(p/.21,vec4(px,py)/.21,19.);float v=smoothstep(.55,.95,q.z),v2=smoothstep(.50,.62,q.z);dH+=(q.x*vec2(px.x,py.x)+q.y*vec2(px.y,py.y))*1.2;tc*=1.-.7*v2*(1.-v);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.42,.05),v);tc=mix(tc,vec3(1.),v);mt=mix(mt,0.,v);rg=mix(rg,.12,v);
  // bursztyn wlany w środek blachy, stal zostaje przy brzegach
  float hs=n3(vOP*vec3(13.,6.,13.)+17.),hw=n3(vOP*vec3(15.,9.,15.)+hs*3.),am=smoothstep(.43,.49,hs*.72+hw*.20+.16*smoothstep(0.,.05,d-wd))*(d>wd+.007||bo<.5?1.:0.)*(1.-v2*.55);vec3 hc=mix(vec3(.17,.030,.004),vec3(.80,.27,.022),smoothstep(.25,.62,hw));hc=mix(hc,vec3(1.,.62,.16),smoothstep(.60,.82,hw)*.75);
  diffuseColor.rgb=mix(diffuseColor.rgb,hc,am);tc=mix(tc,max(tc,vec3(.78)),am);mt=mix(mt,.05,am);rg=mix(rg,.10,am);dH*=1.-.55*am;amb=max(v*(.55+.45*sin(uAT*.9+n1*9.))*.5,am*(.03+.10*hw));}`};
/** materiał części zbroi; t = stop, tr = barwa okuć */
export function armMat({t=0,tr=0xb89048,...r}={}){const m=stdMat({side:2,...r}),u=m.userData.u,f=m.onBeforeCompile;Object.assign(u,{tO:ORN,uTr:{value:new THREE.Color(tr)},uAT:MQT,uAG:{value:new THREE.Color(t===11?0xff8a1c:0x7fdcff)}});
  m.onBeforeCompile=(s,R)=>{f(s,R);Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aE;attribute vec4 aS;varying vec2 vE;varying float vAo;varying vec3 vS;').replace('#include <begin_vertex>','#include <begin_vertex>\nvE=aE;vAo=aS.x;vS=aS.yzw*255.;');
    const F=s.fragmentShader,i=F.indexOf('#include <',F.indexOf('vec2 dH;'));s.fragmentShader=(F.slice(0,i)+PARS+F.slice(i)).replace('diffuseColor.rgb*=tc;',()=>MAIN.replace('TIER',TT[t]||'')).replace('totalEmissiveRadiance+=diffuseColor','totalEmissiveRadiance+=uAG*amb*(1.-bl)+diffuseColor')};
  m.customProgramCacheKey=()=>'arm'+(TT[t]?t:'');return m}
// nogawki schowane pod cholewą i nakolannikiem, żeby nie wystawały przez blachę
export function tuck(g,y){const p=g.attributes.position.clone(),n=g.attributes.normal;for(let i=0;i<p.count;i++){const k=Math.min(1,Math.max(0,(y+.13-p.getY(i))/.08))*.013;if(k)p.setXYZ(i,p.getX(i)-n.getX(i)*k,p.getY(i),p.getZ(i)-n.getZ(i)*k)}g.setAttribute('position',p);return g}
