// Wygląd zwykłych wrogów na dwóch nogach: chochliki, gobliny, kościeje, zbóje, rycerze, zarodniki, wilkołak i reszta
import {THREE,B,M,rng,TAU,clamp,lerp,smooth} from './util.js';
import {model} from './mesh.js';
import {dress,recolor,lite,tor,pauldron,pouch,knife,fangs,stuck,spike,horn,eye,limb,sheet,mixC,mulC,C3} from './stroje.js';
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
  recolor(r,'gear',key,(m,q,p)=>m[0]>2.9&&m[0]<3.1?p[2]<-.09&&p[1]>.30?0:mulC(c,1.0):undefined);recolor(r,'bones',st,(m,q,p)=>{const g=clamp(.72+.40*smooth(.0,.5,p[1]));return[q[0]*bone[0]*g*1.12,q[1]*bone[1]*g*1.12,q[2]*bone[2]*g*1.12]});lite(r,['bones','gear']);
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
    else{sheet(H,CLO[st],(x,q)=>{const a=(x-.5)*Math.PI*1.45+Math.PI,z=.140*Math.sin(.10+q*2.0);return[Math.sin(a)*z,J.hd[1]+.275-q*.35-.04*q*q,J.hd[2]+.020+Math.cos(a)*z*1.12+(q<.25?.02:0)]},22,8,M.cloth)}});return r}
