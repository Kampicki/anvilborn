// Ryby pod lodem: prawdziwe bryły pływające w wodzie. Rysują się osobno do małego obrazu, a materiał lodu pokazuje go przez całą swoją grubość
import {THREE,rng,rnd,TAU,clamp,lerp,smooth,damp,TX,MQT} from './util.js';
import {AUR,ICEFN} from './stepka.js';
/* obrys: [u od nosa, pół szerokości, grzbiet, brzuch]; u=1 to nasada ogona */
const SP={
 golec:{L:1.22,P:[[0,.004,.004,-.006],[.05,.026,.024,-.026],[.14,.046,.054,-.054],[.30,.062,.088,-.092],[.46,.062,.094,-.104],[.64,.048,.074,-.080],[.82,.026,.044,-.044],[.94,.014,.030,-.030],[1,.011,.031,-.031]],
  d:[[.40,.60,.092,-.055,1]],an:[.70,.82,.075,-.05],ad:.80,tail:[.125,.13,.45],pec:.125,pel:.085},
 okon:{L:.92,P:[[0,.004,.000,-.010],[.05,.030,.030,-.036],[.15,.056,.078,-.076],[.30,.074,.138,-.112],[.44,.074,.146,-.122],[.62,.054,.104,-.098],[.80,.030,.056,-.054],[.93,.016,.036,-.036],[1,.012,.037,-.037]],
  d:[[.28,.53,.120,-.02,2],[.58,.74,.095,-.05,1]],an:[.66,.80,.085,-.05],tail:[.115,.14,.30],pec:.115,pel:.105},
 szczupak:{L:1.75,P:[[0,.012,.004,-.006],[.07,.021,.012,-.016],[.16,.028,.026,-.030],[.26,.037,.043,-.045],[.42,.043,.052,-.054],[.60,.042,.052,-.053],[.76,.034,.044,-.044],[.90,.016,.024,-.024],[1,.011,.022,-.022]],
  d:[[.71,.85,.080,-.05,1]],an:[.73,.86,.070,-.05],tail:[.095,.095,.42],pec:.070,pel:.058},
 stynka:{L:.38,P:[[0,.004,.002,-.006],[.08,.022,.024,-.028],[.22,.034,.050,-.060],[.42,.038,.060,-.076],[.66,.028,.044,-.052],[.86,.014,.026,-.026],[1,.010,.022,-.022]],
  d:[[.42,.55,.070,-.04,1]],an:[.66,.80,.045,-.03],tail:[.12,.11,.55],pec:.07,pel:.05}};
const KIND={golec:0,okon:1,szczupak:2,stynka:3},X0=.47,XL=.84;
const pf=(P,u)=>{let i=0;while(i<P.length-2&&u>P[i+1][0])i++;const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)],t=clamp((u-b[0])/(c[0]-b[0])),h=c[0]-b[0];return[1,2,3].map(k=>{const m0=i?(c[k]-a[k])/(c[0]-a[0])*h:(c[k]-b[k]),m1=d!==c?(d[k]-b[k])/(d[0]-b[0])*h:(c[k]-b[k]),q=t*t,w=q*t;return(2*w-3*q+1)*b[k]+(w-2*q+t)*m0+(3*q-2*w)*c[k]+(w-q)*m1})};
/* aF: x rodzaj (0 ciało, 1 płetwa, 2 oko), y odległość od nasady, z w poprzek promieni, w wymach płetwy */
function fishGeo(s){const P=[],F=[],I=[],G=[],small=s.L<.5,NU=small?16:46,NV=small?10:28;
  const grid=(nu,nv,f)=>{const o=P.length/3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const[p,q]=f(i/nu,j/nv);P.push(...p);F.push(...q)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=o+j*(nu+1)+i;I.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}return o};
  grid(NU,NV,(i,j)=>{const u=Math.pow(i,1.25),a=j*TAU,[w,t,b]=pf(s.P,u),c=Math.cos(a),q=Math.sin(a);return[[X0-u*XL,c>0?t*Math.pow(c,.92):-b*-Math.pow(-c,.92),w*Math.sign(q)*Math.pow(Math.abs(q),.90)],[0,u,c,0]]});
  const at=(u,k)=>pf(s.P,u)[k],fin=(n,m,f)=>grid(n,m,(i,j)=>{const[p,w=0]=f(i,j);return[p,[1,i,j,w]]});
  const N=small?3:7,Mv=small?4:14;
  // grzbietowe: kolczasta ma postrzępiony brzeg
  for(const[a,b,h,lean,k]of s.d)fin(N,Mv,(i,j)=>{const u=lerp(a,b,j),sh=k===2?Math.pow(Math.sin(Math.PI*Math.pow(j*.94+.04,.62)),.8)*(1-.13*Math.abs(Math.sin(j*Math.PI*7))):Math.pow(1-j*.72,.8)*smooth(-.02,.10,j);return[[X0-u*XL+lean*i*(1+j*.4),at(u,1)*.93+h*sh*i,.004*Math.sin(i*3+j*5)*i]]});
  if(s.ad)fin(3,5,(i,j)=>{const u=s.ad+j*.045;return[[X0-u*XL-.030*i,at(u,1)*.9+.034*i*(1-j*.5),0]]});
  {const[a,b,h,lean]=s.an;fin(N,Mv,(i,j)=>{const u=lerp(a,b,j);return[[X0-u*XL+lean*i*(1+j*.3),at(u,2)*.93-h*Math.pow(1-j*.75,.8)*smooth(-.02,.10,j)*i,0]]})}
  {const[len,h,fk]=s.tail;fin(small?4:9,small?8:22,(i,j)=>{const v=j*2-1,av=Math.abs(v),e=len*(1-fk*Math.pow(1-av,1.4))*(1-.10*Math.pow(av,8));return[[X0-XL+.012-e*i,.030*v*(1-i)+h*v*Math.pow(i,.80)*(1-.04*av),.004*Math.sin(v*9)*i]]})}
  for(const e of[-1,1]){const pair=(u,y,len,dn,out,w)=>fin(N,small?3:9,(i,j)=>{const v=j-.5,a=dn+v*.62,l=len*(1-.42*Math.pow(Math.abs(v+.18)*1.6,2));return[[X0-u*XL-.012*v-Math.cos(a)*l*i,y-.022*v-Math.sin(a)*l*i*.62,e*(at(u,0)*.90+out*l*i)],w*e]});pair(.235,at(.235,2)*.45,s.pec,.34,.62,1);pair(.50,at(.50,2)*.90,s.pel,.55,.34,.5)}
  {const g=new THREE.SphereGeometry(1,small?8:16,small?6:12),A=g.attributes.position,u=s===SP.szczupak?.155:.095,w=at(u,0),r=s===SP.szczupak?.0125:s===SP.okon?.021:small?.017:.0165;for(const e of[-1,1]){const o=P.length/3;for(let i=0;i<A.count;i++){const x=A.getX(i),y=A.getY(i),z=A.getZ(i);P.push(X0-u*XL+x*r,at(u,1)*.36+y*r,e*(w*.82)+z*r*.62);F.push(2,z*e,Math.hypot(x,y),0)}for(let i=0;i<g.index.count;i++)I.push(o+g.index.getX(i))}g.dispose()}
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aF',new THREE.Float32BufferAttribute(F,4));g.setIndex(I);g.computeVertexNormals();
  // zszycie normalnych na grzbiecie
  {const n=g.attributes.normal,m=NU+1;for(let i=0;i<m;i++){const a=i,b=NV*m+i,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l)}}
  return g}
const VS=`attribute vec4 aF,iA,iB,iC;varying vec3 vO,vN,vW;varying vec4 vF;varying float vS;
void main(){vO=position;vF=aF;vS=iC.y;vec3 p=position,n=normal;float ph=iB.y,am=iB.w;
 // płetwy piersiowe i brzuszne wiosłują
 if(aF.w!=0.){float f=sin(ph*.45+iC.y*9.)*.45*aF.y*abs(aF.w);p.z+=sign(aF.w)*f*.05;p.y+=f*.05;}
 // fala idzie od głowy do ogona i rośnie
 float s=.36-p.x,e=s*s,k=6.2,A=am*(.012+.135*e),z=A*sin(ph-s*k)+iB.z*(s-.36)*(s-.36)*sign(s-.36)*.9,dz=-(am*.27*s*sin(ph-s*k)-A*k*cos(ph-s*k)+iB.z*1.8*abs(s-.36));
 if(aF.x>.5&&aF.x<1.5&&p.x<-.33)z+=am*.05*sin(ph-s*k-1.1)*aF.y;
 p.z+=z;float a=atan(dz),ca=cos(a),sa=sin(a);n=vec3(n.x*ca-n.z*sa,n.y,n.x*sa+n.z*ca);
 float r=iC.x,cr=cos(r),sr=sin(r);p.yz=vec2(p.y*cr-p.z*sr,p.y*sr+p.z*cr);n.yz=vec2(n.y*cr-n.z*sr,n.y*sr+n.z*cr);
 float q=iC.z,cq=cos(q),sq=sin(q);p.xy=vec2(p.x*cq-p.y*sq,p.x*sq+p.y*cq);n.xy=vec2(n.x*cq-n.y*sq,n.x*sq+n.y*cq);
 float y=iA.w,cy=cos(y),sy=sin(y);p.xz=vec2(p.x*cy+p.z*sy,-p.x*sy+p.z*cy);n.xz=vec2(n.x*cy+n.z*sy,-n.x*sy+n.z*cy);
 vec3 w=p*iB.x+iA.xyz;w.y=min(w.y,-.02);vN=n;vW=w;
 gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const FS=`varying vec3 vO,vN,vW;varying vec4 vF;varying float vS;uniform float uK,uE;uniform vec3 uWt;
${AUR}
${ICEFN}
void main(){
 vec3 V=normalize(cameraPosition-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;float u=vF.y,h=vF.z;vec3 c;float gl=0.,al=1.;
 vec3 bk,sd1,be,fc;if(uK<.5){bk=vec3(.030,.100,.120);sd1=vec3(1.05,.20,.030);be=vec3(1.,.13,.012);fc=vec3(1.,.15,.02);}else if(uK<1.5){bk=vec3(.050,.072,.026);sd1=vec3(.62,.44,.10);be=vec3(.95,.85,.50);fc=vec3(1.,.10,.015);}else if(uK<2.5){bk=vec3(.050,.066,.030);sd1=vec3(.30,.29,.10);be=vec3(.85,.85,.55);fc=vec3(.80,.30,.05);}else{bk=vec3(.035,.13,.17);sd1=vec3(.85,1.,1.05);be=vec3(.95,1.,1.);fc=vec3(.35,.50,.52);}
 bk*=.8+.5*vS;
 if(vF.x<.5){// ciało
  float hh=h+.10*sin(u*7.+vS*5.)*.5;c=mix(be,sd1,smoothstep(-.72,-.18,hh));c=mix(c,bk*1.35,smoothstep(uK<.5?.42:uK>2.5?.45:.30,uK<.5?.90:.88,hh));
  float n1=a3(vec3(vO.xy*6.+vS*7.,vS*3.)),n2=a3(vec3(vO.xy*19.,vS*5.));c*=.80+.42*n2;
  if(uK<.5){vec2 g=vec2(vO.x*27.,h*5.2+vS*9.),i=floor(g),f=fract(g)-.5;vec2 o=(vec2(h21(i),h21(i+5.))-.5)*.5;float r=length((f-o)*vec2(1.,.9));c=mix(c,vec3(1.,.62,.36),smoothstep(.27,.17,r)*step(.40,h21(i+2.))*smoothstep(-.55,-.25,h)*smoothstep(.97,.80,h)*step(.20,u)*.9);}
  else if(uK<1.5){float b=smoothstep(.15,.65,sin(vO.x*37.+n1*2.6-1.+(1.-h)*.8));c=mix(c,vec3(.016,.034,.014),b*smoothstep(-.55,-.05,h)*step(.24,u)*.88);}
  else if(uK<2.5){vec2 g=vec2(vO.x*30.+floor(h*4.)*.5,h*4.),i=floor(g),f=fract(g)-.5;float r=length(f*vec2(.62,1.));c=mix(c,vec3(.62,.62,.26),smoothstep(.36,.22,r+.18*(n2-.5))*smoothstep(.95,.70,h)*smoothstep(-.80,-.5,h)*step(.20,u)*.85);}
  // łuska: rzędy na zakładkę
  float SX=uK>2.5?38.:uK>1.5?96.:uK>.5?62.:86.;vec2 q=vec2(vO.x*SX,acos(clamp(h,-1.,1.))*SX*.115);q.y+=mod(floor(q.x),2.)*.5;vec2 id=floor(q),f=fract(q)-vec2(.10,.5);float sd2=length(f*vec2(.85,1.15)),fw=smoothstep(.9,.25,fwidth(q.x)),on=smoothstep(.20,.24,u)*fw,edge=smoothstep(.42,.60,sd2);
  c*=1.-(uK>1.5&&uK<2.5?.16:.34)*edge*on;gl=(1.-edge)*(uK>1.5&&uK<2.5?.35:uK>2.5?1.8:1.)*(.45+.9*h21(id+vS*30.))*on+.35*(1.-on);N=normalize(N+(.30*(f.x)*normalize(cross(N,vec3(0.,1.,0.))+1e-4)+vec3(0.,f.y*.22,0.))*on);
  // skrzela, pysk, linia boczna
  float gx=u-(uK>1.5&&uK<2.5?.245:.205)+.045*(h*h);c*=1.-.72*smoothstep(.011,.001,abs(gx))*smoothstep(-.95,-.6,h)*smoothstep(.75,.45,h);c*=1.-.22*smoothstep(.0,-.05,gx)*smoothstep(-.06,-.03,gx);
  c*=1.-.65*smoothstep(.05,.0,abs(h+.12+u*1.6))*smoothstep(uK>1.5&&uK<2.5?.12:.075,.05,u);c=mix(c,c*1.7+.03,smoothstep(.035,.0,abs(h-.16+.10*sin(u*4.)))*step(.22,u)*.45);
  c+=sd1*.25*smoothstep(.0,-.05,gx)*smoothstep(.5,-.2,h);
 }else if(vF.x<1.5){// płetwy: promienie i błona
  float ry=sin(h*3.14159*(uK>2.5?9.:17.)),rr=smoothstep(-.2,.9,ry);c=mix(fc*.55,fc*1.25,rr);c=mix(c*.7+sd1*.12,c,smoothstep(0.,.35,u));if(uK<.5){float ed=smoothstep(.10,.02,h)*step(vF.w*vF.w,2.);c=mix(c,vec3(1.,.95,.86),ed*(vF.w!=0.?1.:.4));}if(uK>.5&&uK<1.5&&vO.y>.10&&vF.w==0.&&vO.x>-.02)c=mix(vec3(.10,.13,.07),vec3(.26,.28,.13),rr);if(uK>1.5&&uK<2.5)c*=.55+.75*smoothstep(.35,.65,a3(vec3(vO.xy*24.,2.)));
  al=mix(.98,.50,smoothstep(.35,1.,u)*(1.-rr*.7));gl=.25*rr;
 }else{float z=vF.y,r=vF.z;c=uK>1.5&&uK<2.5?vec3(1.,.72,.16):uK>2.5?vec3(.85,.90,.88):vec3(1.,.60,.16);c*=.55+.6*smoothstep(.95,.6,r);c=mix(c,vec3(.004),smoothstep(.60,.52,r));if(z<0.)c=vec3(.01);gl=.4;c+=vec3(1.4)*smoothstep(.20,.10,length(N.xy-vec2(.25,.55)));}
 // światło spod tafli: miękkie z góry, plamy załamanego światła, błysk łuski
 vec3 L=normalize(vec3(.30,1.,.22)),Hf=normalize(L+V);float wr=clamp(dot(N,L)*.62+.38,0.,1.),nv=clamp(dot(N,V),0.,1.);
 float k1=a3(vec3(vW.xz*1.5+t*.05,t*.10)),k2=a3(vec3(vW.xz*1.7-t*.04,t*.12+4.)),cs=pow(1.-abs(k1-k2)*1.6,9.);
 vec3 o=c*(vec3(.10,.24,.28)*(.55+.45*N.y)+vec3(1.,.98,.92)*wr*(.62+1.15*cs*max(N.y,0.)));
 vec3 ir=.62+.38*cos(6.283*(vec3(0.,.33,.62)+nv*1.4+vO.x*1.2));float sp=pow(max(dot(N,Hf),0.),26.);o+=gl*ir*vec3(.75,1.,1.)*(sp*1.5+.14*pow(1.-nv,3.));
 // głębia i lód nad rybą
 float dp=-vW.y,ds=dp/max(V.y,.25),fg=1.-exp(-ds*.30);o=mix(o*exp(-ds*vec3(.20,.09,.07)),uWt*(1.-.25*dp),fg);
 o*=uE;float A=al*smoothstep(38.,26.,length(cameraPosition-vW));gl_FragColor=vec4(clamp(o,0.,20.)*A,A);}`;
/* R: {c:[x,z], r:[rx,rz], follow: czy trzymają się gracza}; n: ile których */
export function fishes(L,ice,o){const RG=rng(o.sd||31),U=ice.material.userData.ice,grp=new THREE.Scene,all=[],[cx,cz]=o.c,[rx,rz]=o.r;
  for(const k in o.n){const s=SP[k],n=o.n[k],g=fishGeo(s),mk=a=>{const b=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(a,b);return b},A=mk('iA'),Bq=mk('iB'),C=mk('iC');g.instanceCount=n;
    const m=new THREE.Mesh(g,new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:{tZ:U.tZ,t:U.t,uK:{value:KIND[k]},uE:{value:o.e||1},uWt:{value:new THREE.Color(...(o.wt||[.010,.105,.130]))}},side:2,transparent:true,premultipliedAlpha:true,depthWrite:true}));m.frustumCulled=false;m.renderOrder=1.2;m.castShadow=m.receiveShadow=false;grp.add(m);
    const S={k,s,n,A,Bq,C,sm:k==='stynka',f:[]};for(let i=0;i<n;i++){const a=RG()*TAU,q=Math.sqrt(RG())*.8;S.f.push({x:cx+(o.off&&Math.abs(Math.cos(a)*rx*q)<o.off?(Math.cos(a)<0?-1:1)*(o.off+2):Math.cos(a)*rx*q),z:cz+Math.sin(a)*rz*q,y:-(S.sm?.50+RG()*.4:.52+RG()*.55),ya:RG()*TAU,v:.3,w:0,ph:RG()*9,sd:RG(),sz:s.L*(.82+RG()*.36),tx:0,tz:0,tt:0,bo:0,ro:0,pi:0,bk:RG()<.5?-1:1})}
    if(S.sm)S.hd={x:cx+(o.off?o.off+2:0),z:cz,a:RG()*TAU,tt:0,tx:cx,tz:cz};all.push(S)}
  const inR=(p,k=1)=>{const d=Math.hypot((p.tx-cx)/rx,(p.tz-cz)/rz);if(d>k){p.tx=cx+(p.tx-cx)/d*k;p.tz=cz+(p.tz-cz)/d*k}},goal=(p,P,near)=>{const a=rnd(TAU);if(o.follow&&P){const r=rnd(1.5,near);p.tx=P.x+Math.cos(a)*r;p.tz=P.z+Math.sin(a)*r-1}else{const q=Math.sqrt(Math.random());p.tx=cx+Math.cos(a)*rx*q;p.tz=cz+Math.sin(a)*rz*q}if(o.off&&Math.abs(p.tx-cx)<o.off)p.tx=cx+(p.tx<(P?P.x:cx)?-1:1)*rnd(o.off+.6,o.off+7);inR(p,.96)};
  let ox=0,oz=0;const up=(t,dt,P)=>{dt=Math.min(dt,.05);const sp=P&&dt>0?Math.hypot(P.x-ox,P.z-oz)/dt:0;if(P){ox=P.x;oz=P.z}
    for(const S of all){if(S.hd){const h=S.hd;h.tt-=dt;if(h.tt<0||Math.hypot(h.tx-h.x,h.tz-h.z)<.8){goal(h,P,9);h.tt=rnd(6,11)}const a=Math.atan2(h.tz-h.z,h.tx-h.x);h.a+=Math.atan2(Math.sin(a-h.a),Math.cos(a-h.a))*Math.min(1,dt*1.1);h.x+=Math.cos(h.a)*.62*dt;h.z+=Math.sin(h.a)*.62*dt}
      S.f.forEach((f,i)=>{f.tt-=dt;const dP=P?Math.hypot(f.x-P.x,f.z-P.z):99;
        // spłoszona krokami: zryw w bok od gracza
        if(dP<1.15&&sp>1.2&&f.bo<=0){f.bo=1;const a=Math.atan2(f.z-P.z,f.x-P.x)+rnd(-.6,.6);f.tx=f.x+Math.cos(a)*4;f.tz=f.z+Math.sin(a)*4;inR(f,.98);f.tt=2.2}
        else if(S.sm){const h=S.hd;if(f.bo<=0){const a=i*2.4+t*.10,r=.28+.95*Math.sqrt((i+.5)/S.n);f.tx=h.x+Math.cos(h.a)*.9+Math.cos(a)*r*1.35;f.tz=h.z+Math.sin(h.a)*.9+Math.sin(a)*r}}
        else if(f.tt<0||Math.hypot(f.tx-f.x,f.tz-f.z)<.7){goal(f,P,10);f.tt=rnd(5,12);if(S.k==='szczupak'&&Math.random()<.35)f.rest=rnd(1.5,4)}
        f.bo=Math.max(0,f.bo-dt*.8);f.rest=Math.max(0,(f.rest||0)-dt);const dx=f.tx-f.x,dz=f.tz-f.z,d=Math.hypot(dx,dz),wa=Math.atan2(dz,dx)+(S.sm?0:.35*Math.sin(t*.6+f.sd*40)),da=Math.atan2(Math.sin(wa-f.ya),Math.cos(wa-f.ya)),tr=(S.sm?4.2:1.25)*(1+f.bo*3.5);
        const w=clamp(da*1.7,-tr,tr);f.w=damp(f.w,w,5,dt);f.ya+=f.w*dt;const v0=S.sm?clamp(.35+d*.75,.3,1.6):(S.k==='szczupak'?.42:.50)+.22*Math.sin(t*.37+f.sd*30);f.v=damp(f.v,f.rest>0?.05:v0*(1+f.bo*4.5),f.bo>.3?9:1.6,dt);f.x+=Math.cos(f.ya)*f.v*dt;f.z+=Math.sin(f.ya)*f.v*dt;
        f.ph+=dt*(2.2+f.v*(S.sm?16:9.5)/Math.pow(f.sz/.6,.4));const yy=f.y+(S.sm?.07:.14)*Math.sin(t*.31+f.sd*50);
        // lekko na boku, żeby błysnąć burtą
        f.ro=damp(f.ro,f.bk*(S.sm?.80:.86)*(.75+.35*Math.sin(t*.23+f.sd*20))+f.w*.30,2.2,dt);
        S.A.setXYZW(i,f.x,yy,f.z,-f.ya);S.Bq.setXYZW(i,f.sz,f.ph,clamp(f.w*.42,-.8,.8),clamp(.35+f.v*.75,.35,1.5));S.C.setXYZW(i,f.ro,f.sd,.10*Math.cos(t*.31+f.sd*50),0)});S.A.needsUpdate=S.Bq.needsUpdate=S.C.needsUpdate=true}};
  /* obraz ryb w połowie rozdzielczości, tuż przed narysowaniem lodu */
  let rt=null;const cc=new THREE.Color,sz=new THREE.Vector2;ice.onBeforeRender=(R,sc,cam)=>{if(!cam.isPerspectiveCamera||cam.isArrayCamera)return;const T=R.getRenderTarget();if(T)sz.set(T.width,T.height);else R.getDrawingBufferSize(sz);const w=Math.max(8,sz.x>>1),h=Math.max(8,sz.y>>1);
    if(!rt){rt=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,depthBuffer:true});U.tF.value=rt.texture}else if(rt.width!==w||rt.height!==h)rt.setSize(w,h);
    const e=cam.projectionMatrix.elements;U.uFR.value.set(sz.x,sz.y,e[0]*.5,e[5]*.5);const f=R.getActiveCubeFace(),l=R.getActiveMipmapLevel(),ac=R.autoClear,sh=R.shadowMap.needsUpdate,ca=R.getClearAlpha();R.getClearColor(cc);R.shadowMap.needsUpdate=false;R.autoClear=true;R.setClearColor(0,0);R.setRenderTarget(rt);R.render(grp,cam);R.setClearColor(cc,ca);R.autoClear=ac;R.shadowMap.needsUpdate=sh;R.setRenderTarget(T,f,l)};
  up(0,.001,null);L.upd.push(up);L.fish=all;return grp}
