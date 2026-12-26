// Wygląd zwykłych wrogów na dwóch nogach: chochliki, gobliny, kościeje, zbóje, rycerze, zarodniki, wilkołak i reszta
import {THREE,B,M,rng,TAU,clamp,lerp,smooth} from './util.js';
import {model} from './mesh.js';
import {dress,recolor,reshape,lite,tor,pauldron,pouch,knife,fangs,stuck,spike,horn,eye,limb,sheet,mixC,mulC,C3} from './stroje.js';
import {skullAt} from './kit.js';
import {grow} from './futro.js';
const ri=n=>Math.random()*n|0,tone=(r,a=.16,m)=>{const h=1-a/2+Math.random()*a,t=(Math.random()-.5)*a*.7;for(const q of new Set(r.skins.map(s=>s.material)))if(q!==r.mat&&q.map&&q!==r.fur?.material)q.color.multiply(new THREE.Color(h*(1+t),h,h*(1-t)))};
/* oczy w oczodołach głowy z rodziny ghula; współrzędne w pozie spoczynkowej */
const look=(k,ir,o={})=>{const u=k.J.hd[1]/1.11,b=k.on('hd');for(const s of[-1,1])eye(b,[s*.0305*u,k.J.hd[1]+.091*u,k.J.hd[2]+.123*u],(o.r||.0125)*u,ir,[s*.18,.02,1],{g:o.g??1.1,slit:o.slit??1,lid:o.lid??0x2a1c14,ang:o.ang??.34})};
// długie uszy
const ear=(k,s,c,l,o={})=>{const u=k.J.hd[1]/1.11,b=k.on('hd'),p=[s*.078*u,k.J.hd[1]+.098*u,k.J.hd[2]+.030*u],S=(f,w,z,cc)=>sheet(b,cc,(a,v)=>{const t=v,wd=(w*Math.sin(Math.min(1,.18+t*.95)*Math.PI)+.004)*u*(1-t*.25),x=t*l*u;return[p[0]+s*(x*.86+z),p[1]+x*(o.up??.42)-t*t*.045*u+(a-.5)*2*wd*.9,p[2]-x*.42-(1-Math.pow((a-.5)*2,2))*.016*u*f+(a-.5)*2*wd*.35]},5,8,[.6,0,0,5]);S(1,.040,0,c);S(.6,.026,.004*u,mixH(c,0x7a2a24,.45));if(o.ring)tor(b,0xb08a3a,.010*u,.0028*u,[p[0]+s*l*.55*u,p[1]+l*.12*u,p[2]-l*.22*u],[0,.5,0],M.metal)};
const mixH=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),t).getHex();
/* fryzury na łysej głowie: 0 irokez, 1 kucyk, 2 strąki po bokach */
const mane=(k,st,c)=>{const u=k.J.hd[1]/1.11,H=k.J.hd,R=k.R,c0=C3(c),at=(a,t)=>[Math.sin(a)*.099*Math.sin(t)*u,H[1]+(.100+.106*Math.cos(t))*u,H[2]+(.035+.108*Math.sin(t)*Math.cos(a))*u],nr=(a,t)=>[Math.sin(a)*Math.sin(t),Math.cos(t),Math.cos(a)*Math.sin(t)],add=(a,t,d,l,w,o)=>{const v=.8+R()*.5;k.hair('hd',at(a,t),nr(a,t),d,l*u,w*u,mulC(c0,.7*v),mulC(c0,1.9*v),o)};
  if(st===0)for(let i=0;i<46;i++){const f=i/45,t=lerp(-.75,1.5,f),a=t<0?0:Math.PI;add(a+(R()-.5)*.12,Math.abs(t),[(R()-.5)*.3,.2,-1],.13+.05*Math.sin(f*3)+R()*.03,.050,{k:1,lift:1.7,drop:.10,tw:1.57+(R()-.5)*.8})}
  if(st===1){for(let i=0;i<70;i++){const a=(R()-.5)*5+Math.PI,t=.3+R()*1.0;add(a,t,[-Math.sin(a)*.8,.6,-Math.cos(a)*.8-.4],.08,.05,{lift:.12,drop:0})}for(let i=0;i<26;i++){const a=R()*TAU;k.hair('hd',[Math.sin(a)*.014*u,H[1]+.205*u,H[2]+(-.02+Math.cos(a)*.014)*u],[Math.sin(a),.8,Math.cos(a)],[Math.sin(a)*.4,.2,-1],.17*u,.045*u,mulC(c0,.8),mulC(c0,2),{lift:.9,drop:1.2,sg:3})}k.on('hd').tor(0x7a5a2a,.020*u,.007*u,[0,H[1]+.215*u,H[2]-.02*u],[Math.PI/2,0,0],M.metal)}
  if(st===2)for(let i=0;i<110;i++){const a=Math.PI+(R()-.5)*4.4,t=.85+R()*.75;add(a,t,[Math.sin(a)*.3,-1,Math.cos(a)*.3],.12+R()*.10,.040,{lift:.25,drop:.8,sg:3})}};
/* ---------- chochlik i goblin ---------- */
export function impKit(r,v,o={}){const j=model('ghoul'),gob=o.gob,arch=o.arch,st=ri(4),key=['imp',gob?1:0,arch?1:0,v,st].join();const CL=gob?[0x5a2a1c,0x3a4a2a,0x4a3a5a,0x6a5a34]:[0x4e2a20,0x3c3a30,0x2e3444,0x5a4a2c],cl=C3(CL[st]);
  recolor(r,'gear',key,(m,c)=>m[3]>.9||m[0]<.1&&m[1]<.2?0:m[0]>2.9&&m[0]<3.1?mulC(cl,1.5):undefined);tone(r,.24);lite(r,['skin','gear']);
  dress(r,key,j,(k,J,u)=>{const R=k.R,b=k.on('t'),h=k.on('h'),L=gob?0x6a4526:0x5a3a24,e=gob?0x9aa860:0xb09a84;look(k,gob?0xffd21a:v===2?0x7adfff:0xff9a18,{r:.0135});
    for(const s of[-1,1])ear(k,s,gob?[0x55682e,0x4a6040,0x66602c][v]:[0x9a8c78,0xa07a64,0x7c8a9c][v],gob?.21:.14,{up:gob?.22:.50,ring:s>0||st===1});
    if(!o.helm){if(gob&&st===3)mane(k,0,0x1a1410);else mane(k,st%3,[0x1c1512,0x5a1e10,0x2a2420,0x6a5a44][st])}
    // pas z sakwami, nożem i trofeum
    k.belt(h,L,J.h[1]+.040*u,{w:.022,o:.016,e:0x2a180c});h.sph(0x9a7a3a,[.024*u,.028*u,.010*u],k.tors().at(0,J.h[1]+.040*u,.022*u),[0,0,0],M.rust,12);const T=k.tors();pouch(h,T.at(1.0,J.h[1]+.010*u,.040*u),1.0,u,0x6a4426);if(st!==2)knife(h,T.at(-1.15,J.h[1]+.05*u,.032*u),[-.12,-1,-.15],u);if(st%2)skullAt(h,T.at(2.2,J.h[1]-.01*u,.055*u),.36*u,2.2);else pouch(h,T.at(1.62,J.h[1]+.012*u,.034*u),1.6,.85*u,0x4e3018);
    // strzępiasta spódniczka ze skór
    for(let i=0;i<9;i++){const a=.55+i*.62;if(Math.abs(Math.sin(a))<.25)continue;const w=.055*u;sheet(h,[L,0x4a2f1c,0x6a5236][i%3],(x,q)=>{const p=T.at(a+(x-.5)*w*2/(.16*u),J.h[1]+.03*u-q*(.15+.05*((i*37)%5)/5)*u,(.018+.030*q)*u);p[1]-=(q>.95?Math.abs(Math.sin(x*9+i))*.03*u:0);return p},4,4,M.leather)}
    if(st===0||st===3||arch){fangs(k,b,J.hd[1]-.075*u,.055*u,st===3?9:7);if(st===3)skullAt(b,T.at(0,J.hd[1]-.165*u,.035*u),.26*u,0)}
    // naramienniki
    if(!arch||gob)pauldron(k,-1,{c:gob?0x6e6258:L,m:gob?M.rust:M.leather,s:.86,l:gob?3:2,sp:st===1||gob?3:0,t:0xa07a3c});if(st===2)pauldron(k,1,{c:0x4a3020,s:.80,l:2});if(st===1||st===3)k.pelt({c:gob?[0x4a3826,0x6a5238]:[0x3a322c,0x574a40],n:120,l:.10,w:.05,y:.105,h:.12});
    // owijki na przedramionach i łydkach, nakolannik
    k.wraps('sL','kL',.35,.80,5,[0x6b5b45,0x584a38,0x74644c],M.cloth,['sL']);k.wraps('sR','kR',st%2?.15:.45,.80,st%2?7:4,[0x6b5b45,0x584a38,0x74644c],M.cloth,['sR']);const kn=J.sR,kb=k.on('sR');kb.half(gob?0x6e6258:0x4a2f1c,[.046*u,.030*u,.050*u],[kn[0],kn[1]+.005*u,kn[2]+.030*u],[Math.PI/2-.1,0,0],gob?M.rust:M.leather,12);spike(kb,0xb8a884,[kn[0],kn[1]+.005*u,kn[2]+.055*u],[0,.1,1],.04*u,.010*u);
    // kolce kręgosłupa
    if(!gob)for(let i=0;i<7;i++){const y=lerp(J.hd[1]-.05*u,J.h[1]+.14*u,i/6),p=T.at(Math.PI,y,-.004*u);spike(b,mixH(e,0x3a2c24,.35),p,[0,.35,-1],.030*u,.011*u,[.6,0,0,5])}
    if(gob)for(const s of[-1,1])horn(k.on('hd'),0xd8c89c,[s*.024*u,J.hd[1]+.028*u,J.hd[2]+.142*u],[[s*.006*u,.012*u,.012*u],[s*.010*u,.034*u,.014*u]],.0070*u)});return r}
/* ---------- kościeje ---------- */
const CLO=[0x5a1f1c,0x26364c,0x3e4428,0x4a3a2c];
export function skelKit(r,v,o={}){const j=model('skel'),st=ri(4),arch=o.arch,key=['skel',arch?1:0,v,st].join(),c=C3(CLO[st]),E=v>1?0x5ac8ff:0xff6a1a,bone=[[1,.96,.88],[.86,.84,.76],[.98,.86,.70],[.80,.86,.78]][st];
  recolor(r,'gear',key,(m,q,p)=>m[0]>2.9&&m[0]<3.1?p[2]<-.09&&p[1]>.30?0:mulC(c,1.0):undefined);recolor(r,'bones',st,(m,q,p)=>{const g=clamp(.72+.40*smooth(.0,.5,p[1]));return[q[0]*bone[0]*g*1.12,q[1]*bone[1]*g*1.12,q[2]*bone[2]*g*1.12]});lite(r,['bones','gear']);{const H=j.J.hd,f=p=>[p[0]*1.10,H[1]+.12+(p[1]-H[1]-.12)*1.07,H[2]+.03+(p[2]-H[2]-.03)*1.12-.004];reshape(r,'helm0','k',f);reshape(r,'helm1','k',f)}
  dress(r,key,j,(k,J,u)=>{const R=k.R,b=k.on('t'),h=k.on('h'),T=k.tors(),H=k.on('hd');for(const s of[-1,1]){H.sph(0x0a0605,[.019,.018,.014],[s*.0305,J.hd[1]+.135,J.hd[2]+.060],[0,0,0],M.cloth,9);H.sph(E,.0095,[s*.0305,J.hd[1]+.135,J.hd[2]+.071],[0,0,0],[.4,0,4,0],8)}
    k.cape(CLO[st],{w:.215,l:st===1?.72:.95,rag:.16,trim:st===1?0x9a7a3a:mixH(CLO[st],0x000000,.45)});
    // zarzucona chusta, szpila i pas
    sheet(b,mixH(CLO[st],0x000000,.25),(x,q)=>{const a=(x-.5)*TAU*.98,p=T.at(a,J.aL[1]+(.050-.105*q)*u,(.010+.022*Math.sin(q*3)+.006*Math.sin(a*7+q*4))*u);p[1]-=.045*q*Math.exp(-a*a*1.5)*u;return p},26,5,M.cloth);b.sph(0xa8843c,[.026,.026,.012],T.at(.55,J.aL[1]+.012,.040),[0,.5,0],M.metal,12);b.tor(0xa8843c,.028,.004,T.at(.55,J.aL[1]+.012,.040),[0,.5,0],M.metal);
    k.belt(h,0x4a2c1a,J.h[1]+.035,{w:.026,o:.018,e:0x241408});h.box(0xa07c3c,.060,.052,.012,T.at(0,J.h[1]+.035,.030),[0,0,0],M.rust,.3);pouch(h,T.at(1.0,J.h[1]-.005,.045),1.0,1.1);if(st%2===0)knife(h,T.at(-1.1,J.h[1]+.02,.045),[-.1,-1,-.25],1.25);
    // warstwowa spódniczka z pasów skóry z nitami
    for(let i=0;i<8;i++){const a=-1.15+i*.33+(i>3?.0:0);sheet(h,i%2?0x4e3320:0x3c2616,(x,q)=>T.at(a+(x-.5)*.30,J.h[1]+.015-q*(.20+.02*(i%3)),.020+.050*q),3,4,M.leather);const p=T.at(a,J.h[1]-.170,.070);h.sph(0xa07c3c,.0085,p,[0,0,0],M.rust,6)}
    if(st===1||st===2)pauldron(k,1,{c:0x6a5a50,m:M.rust,s:.92,l:3,t:0x9a7a3c,sp:st===2?2:0});if(st===3)k.pelt({c:[0x5a4a3a,0x3c3026,0x74624c],n:150,l:.12,h:.06});if(st===2||arch)fangs(k,b,J.aL[1]+.005,.07,7);
    // mech i korzonki na kościach
    if(st===3||st===0)for(let i=0;i<26;i++){const a=R()*TAU,p=T.at(a,lerp(J.h[1]+.12,J.aL[1]-.02,R()),-.012);k.hair('t',p,[Math.sin(a),.1,Math.cos(a)],[0,-1,0],.07+R()*.09,.035,C3(0x2c3a1c),C3(0x7a8a44),{k:3,lift:.2,drop:.6})}
    if(st===0||st===2){stuck(b,T.at(2.5,J.aL[1]-.10,-.03),[.45,.25,-.85],1);if(st===2)stuck(b,T.at(-.5,J.aL[1]-.14,-.03),[-.35,.20,.90],1,0x3a4a6a)}
    k.wraps('sL','kL',.40,.80,4,[0x6b5b45,0x54463a],M.cloth,['sL']);k.wraps('fL','hL',.25,.75,4,[0x6b5b45,0x54463a],M.cloth,['fL']);
    if(!arch){if(v===0&&st%2===0){for(let i=0;i<30;i++){const f=i/29,z=lerp(.17,-.10,f);k.hair('hd',[0,J.hd[1]+.245-.10*Math.pow((f-.45)*2,2)*.5,J.hd[2]+z],[0,1,0],[0,.3,-1],.12+.03*Math.sin(f*3),.055,C3(CLO[st]),mulC(C3(CLO[st]),2.2),{k:1,lift:1.6,drop:.35,tw:1.57+(R()-.5)*.7})}}else if(v===0)for(const s of[-1,1])horn(H,0x9a8a68,[s*.105,J.hd[1]+.17,J.hd[2]+.03],[[s*.05,.01,0],[s*.095,.05,.01],[s*.11,.11,.03]],.022)}
    else if(v<2){sheet(H,CLO[st],(x,q)=>{const a=(x-.5)*Math.PI*1.45+Math.PI,z=.140*Math.sin(.10+q*2.0);return[Math.sin(a)*z,J.hd[1]+.275-q*.35-.04*q*q,J.hd[2]+.020+Math.cos(a)*z*1.12+(q<.25?.02:0)]},22,8,M.cloth)}});return r}

/* ---------- zarodnik i purchawiec ---------- */
const CAP=[[0x9a2a1c,0xe8d8b8,0xffb060],[0xb0702a,0x7a3a18,0xffd070],[0x4a5a9a,0xb8d0e8,0x70d8ff]],BCAP=[[0x7a9a3a,0xd0e080,0xb0ff50],[0xa0a03a,0xe8e090,0xf0ff50],[0x3a8a7a,0xa0e8d0,0x60ffd0]];
const cap=(b,p,R,h,c,w,gl,o={})=>{const P=o.n||[0,1,0],q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(...P).normalize()),T=v=>{const x=new THREE.Vector3(...v).applyQuaternion(q);return[p[0]+x.x,p[1]+x.y,p[2]+x.z]},sg=o.sg||20,rs=o.sd||1,wv=a=>1+.05*Math.sin(a*3+rs)+.03*Math.sin(a*7+rs*2);
  const prof=[[.02,1],[.30,.96],[.58,.80],[.80,.54],[.95,.22],[1,.02],[.97,-.10]];sheet(b,c,(u,v)=>{const a=u*TAU,f=v*(prof.length-1),i=Math.min(prof.length-2,f|0),t=f-i,r=lerp(prof[i][0],prof[i+1][0],t)*R*wv(a),y=lerp(prof[i][1],prof[i+1][1],t)*h;return T([Math.sin(-a)*r,y,Math.cos(-a)*r])},sg,o.nv||8,[.42,0,0,5]);
  // spód i blaszki pod kapeluszem
  if(o.gl!==0)sheet(b,mixH(w,0x3a2418,.35),(u,v)=>{const a=u*TAU,r=lerp(.10,.95,v)*R*wv(a);return T([Math.sin(a)*r,-.10*h-.05*R*(1-v),Math.cos(a)*r])},sg,2,[.8,0,0,5]);
  const G=o.gl??26;for(let i=0;i<G;i++){const a=i/G*TAU,k=R*.95*wv(a);sheet(b,w,(u,v)=>T([Math.sin(a)*lerp(R*.16,k,u),-.10*h-.05*R*(1-u)-v*.075*R*Math.sin(Math.min(1,.22+u*.8)*2.9),Math.cos(a)*lerp(R*.16,k,u)]),3,1,[.7,0,i%3?0:.25,5])}
  const Q=rng(rs*13+5);for(let i=0;i<(o.wt??14);i++){const a=Q()*TAU,t=.10+Q()*.78,y=Math.pow(1-t*t,.55),s=R*(.045+.05*Q());const g=i%4===0&&gl;b.sph(g?gl:w,[s,s*.6,s],T([Math.sin(a)*t*R*wv(a),y*h*1.0,Math.cos(a)*t*R*wv(a)]),[0,0,0],g?[.4,0,1.8,0]:[.7,0,0,5],7)}};
const stalk=(b,p,q,r,c)=>limb(b,c,p,q,r,r*.7,[.6,0,0,5],7);
export function shroomKit(r,v,bl){const j=model('zar'),st=ri(3),key=['shr',bl?1:0,v,st].join(),C=(bl?BCAP:CAP)[v],hue=[0,1,2][st];const cc=bl?C[0]:st===1?mixH(C[0],0xc89a4a,.45):st===2?mixH(C[0],0x3a1a2a,.35):C[0];
  recolor(r,'gear','shr'+st,(m,c)=>m[0]>2.9&&m[0]<3.1?C3([0x3a4424,0x4a3020,0x3a3040][st]):undefined);recolor(r,'grow',key,(m,c,p)=>m[0]>6.8&&m[0]<7.2||m[3]>.5?0:p[1]>j.J.hd[1]+.15?0:mulC(C3(cc),1.2*clamp(c[0]*2.2,.5,1.4)));tone(r,.2);lite(r,['skin','gear','grow']);
  if(bl)reshape(r,'skin','bl',(p,n)=>{const J=j.J,cy=lerp(J.h[1],J.aL[1],.42),d=Math.exp(-(((p[1]-cy)/.17)**2))*(Math.abs(p[0])<.24?1:0)*smooth(-.10,.10,p[2]+.02),q=.105*d,L=Math.hypot(p[0],p[2]+.02)||1;n[1]+=(p[1]-cy)*4.5*d;n[2]+=.6*d;return[p[0]+p[0]/L*q*.75,p[1]-.02*d,p[2]+(p[2]+.02)/L*q]});
  dress(r,key,j,(k,J,u)=>{const R=k.R,b=k.on('t'),h=k.on('h'),H=k.on('hd'),T=k.tors(),hy=J.hd[1],hz=J.hd[2]+.02;const E=C[2];
    // duży kapelusz z kryzą, pod nim żarzące się oczy
    if(!bl){cap(H,[0,hy+.232,hz-.02],[.30,.24,.27][st],[.17,.27,.13][st],cc,C[1],E,{sg:24,sd:v+st+1,n:[.05,1,.08],wt:18});cap(H,[.17,hy+.15,hz-.10],.095,.06,cc,C[1],E,{sg:12,gl:12,nv:5,n:[.5,1,-.3],wt:5});cap(H,[-.13,hy+.31,hz-.12],.07,.05,cc,C[1],0,{sg:10,gl:8,nv:5,n:[-.4,1,-.5],wt:4});sheet(H,mixH(C[1],0x000000,.15),(x,q)=>{const a=x*TAU;return[Math.sin(a)*(.105+.075*q+.012*Math.sin(a*9)*q),hy+.215-.055*q-.010*Math.cos(a*9)*q,hz+Math.cos(a)*(.115+.075*q)]},26,3,[.7,0,0,5])}
    else{for(let i=0;i<7;i++){const a=i*TAU/7+.3;cap(H,[Math.sin(a)*.085,hy+.19+.03*(i%2),hz+Math.cos(a)*.085-.02],.062,.055,cc,C[1],E,{sg:10,gl:0,nv:5,n:[Math.sin(a)*.7,1,Math.cos(a)*.7],wt:4,sd:i+1})}cap(H,[0,hy+.215,hz-.02],.12,.10,cc,C[1],E,{sg:16,gl:14,nv:6,wt:9})}
    for(const s of[-1,1]){H.sph(0x0a0806,[.026,.022,.016],[s*.036,hy+.125,hz+.088],[0,0,0],M.cloth,9);H.sph(E,[.0125,.0125,.008],[s*.036,hy+.125,hz+.100],[0,0,0],[.3,0,1.5,0],9)}
    // broda z grzybni
    for(let i=0;i<34;i++){const a=(R()-.5)*2.2,p=[Math.sin(a)*.082,hy+.050-R()*.03,hz+Math.cos(a)*.088];k.hair('hd',p,[Math.sin(a),0,Math.cos(a)],[0,-1,.1],.12+R()*.12,.040,C3(0x6a5c44),C3(0xc8b890),{lift:.15,drop:.6,k:1,sg:3})}
    // mech i huby na barkach, plecach i rękach
    const m0=C3(v===2?0x3a4a44:0x36461c),m1=C3(v===2?0x9ab8a8:0x93a84a);for(let i=0;i<170;i++){const a=R()*TAU,y=lerp(J.aL[1]+.05,J.h[1]+.16,Math.pow(R(),1.9)),p=T.at(a,y,-.002),x=Math.abs(p[0]);k.hair(x>.13&&y>J.aL[1]-.05?[...k.w(['t',.55],[p[0]>0?'aL':'aR',.45])]:'t',p,[Math.sin(a),.2,Math.cos(a)],[Math.sin(a)*.2,-1,0],.055+R()*.05,.055,mulC(m0,.7+R()*.6),mulC(m1,.7+R()*.6),{k:3,lift:.45,drop:.4})}
    for(let i=0;i<9;i++){const a=Math.PI+(i-4)*.36,y=J.aL[1]+.02-(i%3)*.10,p=T.at(a,y,-.01);cap(b,p,.050+.022*(i%3),.032,cc,C[1],i%2?E:0,{sg:9,gl:0,nv:4,n:[Math.sin(a),.75,Math.cos(a)],wt:3,sd:i+2})}
    for(const n of['aL','aR','fL','fR']){const s=n[1]==='L'?1:-1,q=k.on(n),nx=n[0]==='a'?'f'+n[1]:'h'+n[1];for(let i=0;i<3;i++){const c=k.mid(n,nx,.25+i*.25,[s*.035,.030,-.02+.02*i]);stalk(q,[c[0]-s*.02,c[1]-.03,c[2]],c,.008,C[1]);cap(q,c,.026+.010*(i%2),.022,cc,C[1],i===1?E:0,{sg:8,gl:0,nv:4,n:[s*.5,1,0],wt:2,sd:i+3})}}
    for(const s of['L','R']){k.wraps('s'+s,'k'+s,.30,.85,5,[0x5a4a30,0x46382a,0x6a5a3a],M.bark,['s'+s]);for(let i=0;i<40;i++){const up=i<22,A=up?'l'+s:'s'+s,E=up?'s'+s:'k'+s,t=up?.25+R()*.7:R()*.35,a=R()*TAU,c=k.mid(A,E,t),q=(up?.066:.050)*u*(up?1.12-.3*t:1);k.hair(A,[c[0]+Math.sin(a)*q,c[1],c[2]+Math.cos(a)*q],[Math.sin(a),0,Math.cos(a)],[0,-1,0],.06+R()*.05,.05,mulC(m0,.7+R()*.6),mulC(m1,.7+R()*.6),{k:3,lift:.4,drop:.4})}const c=k.mid('l'+s,'s'+s,.45,[s==='L'?.07:-.07,0,.02]);cap(k.on('l'+s),c,.040,.028,cc,C[1],E,{sg:9,gl:0,nv:4,n:[s==='L'?1:-1,.5,.3],wt:3});cap(k.on('l'+s),[c[0]-.004,c[1]-.055,c[2]+.012],.028,.020,cc,C[1],0,{sg:8,gl:0,nv:4,n:[s==='L'?1:-1,.4,.3],wt:2})}
    if(bl){// pęcherze zarodników na brzuchu
      for(let i=0;i<26;i++){const a=(R()-.5)*3.4,y=lerp(J.h[1]+.12,J.aL[1]-.06,R()),p=T.at(a,y,-.004),s=.016+R()*.026;b.sph(i%3?mixH(C[0],0xe0d890,.5):E,[s,s,s*.8],p,[0,a,0],i%3?[.25,0,0,5]:[.2,0,.55,0],9);if(i%3===0)tor(b,mixH(C[0],0x201808,.6),s*1.02,s*.18,p,[0,a,0],[.5,0,0,5])}}
    k.belt(h,0x4a3a24,J.h[1]+.06,{w:.018,o:.014,e:0x2a1c10});for(let i=0;i<5;i++){const a=.5+i*1.15,p=T.at(a,J.h[1]+.05,.035);limb(h,0x5a4a30,p,[p[0]*1.1,p[1]-.12-.03*(i%2),p[2]*1.12],.006,.003,M.bark,4)}});return r}
/* ---------- ludzie: zbój, rycerz, kultysta ---------- */
const HC=[0x5a2c20,0x34422c,0x2c3a4e,0x5a4a2c,0x3a2c3a];
export function manKit(r,kind,v){lite(r,n=>!['skin','eyes','lashes','brows','helm'].includes(n));const j=model('pl_orm'),st=ri(4),key=['man',kind,v,st].join(),D=HC[st];
  if(kind==='bandit')for(const p of['helm','chest'])recolor(r,p,key,(m,c)=>{const l=c[0]*.4+c[1]*.4+c[2]*.2,s=Math.max(...c)-Math.min(...c);return m[0]>2.9&&m[0]<3.1&&!(c[0]>c[1]*2.2)?mulC(C3(D),clamp(l*9.5,.35,2.3)):undefined});
  dress(r,key,j,(k,J,u)=>{const b=k.on('t'),h=k.on('h'),T=k.tors(),R=k.R;
    if(kind==='bandit'){if(st!==1)k.pelt({c:[[0x5a4634,0x3a2c20,0x8a7050],[0x4a4440,0x2c2826],[0x7a5a3a,0x4a3422,0xa8845a],[0x6a6460,0x3c3836,0x9a948c]][st],n:260,l:.12,h:.10,y:.085,w:.065});pauldron(k,-1,{c:0x5a3a22,s:1.12,l:3,sp:st===1?3:0,t:0x8a7048});if(st===1)pauldron(k,1,{c:0x6e6258,m:M.rust,s:1.10,l:3,t:0x8a7048});
      k.belt(b,0x4a2c18,a=>J.aL[1]-.13+.17*Math.sin(a+.25),{w:.024,o:.012,e:0x20120a,n:30});for(let i=0;i<4;i++){const a=-.55+i*.24,p=T.at(a,J.aL[1]-.13+.17*Math.sin(a+.25),.026);knife(b,p,[.10,-1,.05],.62,0x9a8c7c)}
      k.belt(h,0x5a3820,J.h[1]+.06,{w:.030,o:.016,e:0x22140a});h.box(0xa8843c,.075,.066,.014,T.at(0,J.h[1]+.06,.030),[0,0,0],M.rust,.3);pouch(h,T.at(.75,J.h[1]+.02,.045),.75,1.25);pouch(h,T.at(1.35,J.h[1]+.02,.045),1.35,1.0,0x3e2816);knife(h,T.at(-1.1,J.h[1]+.05,.045),[-.1,-1,-.3],1.5);{const p=T.at(2.3,J.h[1]+.02,.05);tor(h,0x9a8a60,.055,.014,p,[0,2.3,0],M.cloth);tor(h,0x8a7a54,.045,.013,[p[0],p[1]-.012,p[2]-.01],[0,2.3,.2],M.cloth)}if(st===2)skullAt(h,T.at(-2.2,J.h[1]+.0,.05),.42,-2.2);
      for(const s of['L','R']){const q=J['s'+s],g=k.on('s'+s);g.half(st%2?0x6e6258:0x4e321e,[.066,.040,.072],[q[0],q[1]+.01,q[2]+.050],[Math.PI/2-.1,0,0],st%2?M.rust:M.leather,12);tor(g,0x8a7048,.064,.007,[q[0],q[1]+.01,q[2]+.050],[0,0,0],M.rust)}
      k.cape(mixH(D,0x000000,.35),{w:.20,l:.55,rag:.14,z:.03})}
    if(kind==='knight'){const DC=[0x7a1a18,0x1f3560,0x4a4a20,0x4a1a4a][st];k.cape(DC,{w:.235,l:1,rag:.20,trim:0xa8843c,z:.05});for(const s of[-1,1])pauldron(k,s,{c:0x8a8e96,m:M.metal,tm:M.metal,t:0xb08c48,s:1.28,l:4,sp:s<0?3:0,sc:0x8a8e96,sm:M.metal});
      // wappenrok: przód i tył na biodrach, herb, łańcuch
      for(const z of[1,-1])sheet(h,DC,(x,q)=>{const a=(z>0?0:Math.PI)+(x-.5)*1.25,p=T.at(a,J.h[1]+.07-.02*q,.030+.04*q);p[1]-=q*.40+(q>.93?.05*Math.abs(Math.sin(x*17)):0);p[2]+=z*.02*Math.sin(x*12)*q;return p},10,8,M.cloth);
      k.belt(h,0x3a2416,J.h[1]+.075,{w:.026,o:.030,e:0xa8843c,em:M.metal});h.sph(0xc89a48,[.045,.045,.016],T.at(0,J.h[1]+.075,.050),[0,0,0],M.metal,14);for(let i=0;i<12;i++){const a=.7+i*.10,p=T.at(a,J.h[1]+.03-.05*Math.sin(i/11*Math.PI),.055);tor(h,0x9a948c,.014,.004,p,[0,a+(i%2)*1.5,0],M.metal)}
      // pióropusz i żar w szczelinach
      const H=k.on('hd'),hy=J.hd[1],hz=J.hd[2]+.02;for(let i=0;i<44;i++){const f=i/43,a=(R()-.5)*.3;k.hair('hd',[Math.sin(a)*.012,hy+.300-.05*f*f,hz-.02-.10*f],[a,1,-f],[a,.5,-1],.22+R()*.12,.060,mulC(C3(DC),.9),mulC(C3(DC),2.6),{lift:1.3-.5*f,drop:1.1,sg:4,tw:(R()-.5)*2.4})}limb(H,0xb08c48,[0,hy+.265,hz-.01],[0,hy+.33,hz-.03],.012,.008,M.metal,8);for(const s of[-1,1])H.sph(v>1?0x60d0ff:0xff5a20,[.012,.006,.006],[s*.034,hy+.128,hz+.118],[0,0,0],[.4,0,5,0],7);
      if(st===3||st===1)k.pelt({c:[0x3a3634,0x5a5450,0x8a847c],n:180,l:.13,h:.07,y:.085,sn:0})}
    if(kind==='cultist'){const GL=0xc070ff,go=0xb08a3c;k.belt(h,0x2a1a14,J.h[1]+.07,{w:.030,o:.020,e:go,em:M.metal});for(let i=0;i<4;i++){const a=-.7+i*.46;skullAt(h,T.at(a,J.h[1]+.015,.055),.34,a)}const p=T.at(1.6,J.h[1]-.02,.06);h.box(0x4a1a2a,.14,.17,.05,p,[0,1.6,.08],M.leather,.12);h.box(0xc8b890,.125,.155,.036,[p[0]+.006,p[1],p[2]],[0,1.6,.08],M.cloth,.1);h.box(go,.030,.05,.058,p,[0,1.6,.08],M.metal,.3);
      // kołnierz z kruczych piór i amulet
      for(let i=0;i<60;i++){const a=(i/60-.5)*5.4+Math.PI,q=T.at(a,J.aL[1]+.075-.03*(i%2),.012);k.hair('t',q,[Math.sin(a),.4,Math.cos(a)],[Math.sin(a)*.7,-.5,Math.cos(a)*.7],.17+.04*(i%3),.050,C3(0x0e0c16),C3(0x4a4468),{k:2,lift:.75,drop:.35,tw:(R()-.5)*.4})}let l=null;for(let i=0;i<=16;i++){const a=-1.1+i*.1375,q=T.at(a,J.aL[1]+.03-.13*Math.cos(a*1.35),.020);if(l)limb(b,go,l,q,.005,.005,M.metal,4);l=q}const am=T.at(0,J.aL[1]-.125,.030);tor(b,go,.034,.007,am,[0,0,0],M.metal);b.put(new THREE.OctahedronGeometry(.022),GL,am,[0,0,0],[1,1.3,.7],[.1,0,2.2,0]);
      pauldron(k,-1,{c:0x2c2434,m:M.leather,t:go,tm:M.metal,s:1.1,l:2});pauldron(k,1,{c:0x2c2434,m:M.leather,t:go,tm:M.metal,s:1.1,l:2})}});return r}
