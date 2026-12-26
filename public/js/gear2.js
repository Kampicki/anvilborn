// Style metali i głownie; całe bronie składa gear4.js, tarcze gear3.js. Chwyt w (0,0,0), głowica wzdłuż +Z, ostrze jednosieczne w stronę -Y
import {rng,lerp,clamp,smooth,noise} from './util.js';
import {cat,flow,grid,rib,rootV,glyphs,lc} from './gkit.js';
const S5=[.62,.58,0,6.4];export const ST={
 0:{c:0x6c5a4e,c2:0x3e322c,t:0x54423a,e:1.75,me:S5,tr:S5,wood:0x4a3524,lea:0x5a4c3c,wrap:'rag',cloth:0x5a3a2a},
 1:{c:0x9a6a3a,c2:0x573a20,t:0xc49a56,e:1.75,me:[.34,.95,0,6],tr:[.27,1,0,6],wood:0x57351f,lea:0x4c2c19,wrap:'lea',gem:0xff9030,cloth:0x7a2a18},
 2:{c:0x9a9ea4,c2:0x4a4d54,t:0xa8894e,e:1.55,me:[.27,.96,0,6],tr:[.29,1,0,6],wood:0x3e291a,lea:0x2c1c13,wrap:'cross',gem:0x7a1420,cloth:0x24345e},
 3:{c:0xbcc4d2,c2:0x5a6684,t:0x8fa6cf,e:1.35,me:[.21,.97,0,6],tr:[.24,1,0,6],wood:0x2e2636,lea:0x1c2648,wrap:'wire',gem:0x5aa0ff,cloth:0x8fa6cf},
 4:{c:0x4a4346,c2:0x262122,t:0x5e4036,e:2.6,me:[.36,.9,0,6],tr:[.42,.9,0,6],wood:0x1c1514,lea:0x4a120e,wrap:'cross',strap:0x7a1c14,gem:0xff5210,cloth:0x5a1612,hot:0xff4a0c},
 10:{c:0x9ccbdc,c2:0x3a6580,t:0xd4f0fa,e:1.5,me:[.13,.62,.05,0],tr:[.2,.85,.06,0],wood:0x26343f,lea:0x1c3644,wrap:'cross',strap:0x7fb0c0,gem:0x7ae0ff,cloth:0x9fd4e2,hot:0x7ae0ff},
 11:{c:0x94703f,c2:0x46301f,t:0xe0a23a,e:1.7,me:[.30,.94,0,6],tr:[.24,1,.05,6],wood:0x2c1a12,lea:0x43210f,wrap:'wire',gem:0xf08c14,cloth:0xc87a20,hot:0xff9a12},
 9:{c:0x86623e,c2:0x4a3322,t:0x8f6d46,e:1.3,me:[.80,0,0,1],tr:[.82,0,0,1],wood:0x6a4e34,lea:0x7a6a50,wrap:'rag',gem:0x9fb8a8,cloth:0x6b5b45}};
export const styleOf=t=>ST[t]||ST[0];
// bursztynostal: krawędź odlana z bursztynu na stalowym rdzeniu. q 0 przy rdzeniu, 1 na ostrzu
const AM=[0x3c1203,0x8e3405,0xd86c06,0xf59a1c,0xffd070].map(lc);
const resin=(q,p,j)=>{const w=.5+.5*Math.sin(p[2]*31+Math.sin(p[1]*60+p[2]*12)*1.8),n=noise(p[2]*38+j*.3,p[1]*52),k=clamp(q*.72+w*.22+(n-.5)*.34)*4,a=Math.min(3,k|0),f=k-a;return[[0,1,2].map(c=>lerp(AM[a][c],AM[a+1][c],f)),.07,.03+.17*q+.10*w,.05]};
// stalowe pazury trzymające bursztyn; sg strony, po których są
const claws=(b,sf,n,o)=>{const S=ST[11];for(const s of[1,-1]){rib(b,(x,y)=>sf(x,y,s),[[o.u0,o.v0??0],[lerp(o.u0,o.u1,.35),(o.v0??0)+.05],[lerp(o.u0,o.u1,.7),(o.v0??0)-.05],[o.u1,o.v0??0]],q=>o.w*.55*(1-.6*q),{side:s,plain:1,c:S.t,m:S.tr});for(let i=0;i<n;i++)for(const g of o.sg){const u=lerp(o.u0+.03,o.u1-.05,(i+(g>0?.5:0))/n),l=(o.u1-o.u0)/n;rib(b,(x,y)=>sf(x,y,s),[[u,g*o.r],[u+l*.22,g*lerp(o.r,o.R,.45)],[u+l*.62,g*o.R]],q=>o.w*(1.25-1.05*q),{side:s,plain:1,c:S.c,m:S.me,h:.0009})}}};
let O=null;// decyzje kowala: ząbki, brzytwa, surowa krawędź, szczerby
export const setOpts=o=>{O=o};
/* ---------- głownie ---------- */
// wiersz: [t, góra, dół, grubość, zbrocze(+)/żebro(-)], szerokości względne
const BP={0:[[0,1,1,1,.25],[.30,.95,1,1,.25],[.55,.96,.93,.95,.2],[.80,.80,.90,.85,.1],[.93,.34,.74,.7,0],[1,.02,.30,.3,0]],
 1:[[0,.90,.90,1.1,-.6],[.15,.74,.74,1.05,-.6],[.42,.98,.98,.98,-.5],[.66,1.22,1.22,.86,-.45],[.84,.86,.86,.7,-.25],[1,.02,.02,.12,0]],
 2:[[0,1,1,1,.95],[.60,.88,.88,.88,.95],[.68,.85,.85,.88,.05],[.90,.56,.56,.66,0],[1,.02,.02,.12,0]],
 3:[[0,.64,.64,1.05,.5],[.045,1.04,1.04,1.02,.9],[.30,.80,.80,.92,.9],[.60,.86,.86,.86,.9],[.68,.84,.84,.82,.05],[.92,.44,.44,.62,0],[1,.02,.02,.12,0]],
 4:[[0,.86,.86,1.1,.8],[.12,1.02,1.02,1.05,.8],[.75,.80,.80,.85,.6],[.90,.56,.56,.7,0],[1,.02,.02,.12,0]],
 9:[[0,1,1,1.3,.3],[.5,.94,.94,1.25,.3],[.78,.90,.90,1.15,0],[.92,.58,.58,.9,0],[1,.05,.05,.3,0]],
 10:[[0,.74,.74,1.15,0],[.07,1.16,1.02,1.15,0],[.20,.84,.94,1.05,0],[.36,1.06,.88,1.0,0],[.53,.82,1.0,.95,0],[.69,.98,.80,.86,0],[.84,.62,.70,.7,0],[1,.02,.02,.1,0]],
 11:[[0,.70,.70,1.1,.35],[.09,1.10,.92,1.08,.5],[.32,.80,1.04,1.0,.5],[.58,1.08,.80,.92,.45],[.80,.74,.84,.76,.1],[1,.02,.02,.12,0]]};
const YS=[1,.80,.38,.28,.13,0,-.13,-.28,-.38,-.80,-1];
export function bladeT(b,t,z0,L,w,th,o={}){const S=ST[t],P0=o.prof||BP[t],ice=t===10&&!o.prof,opt=o.dull?null:O,ser=opt?.ser,n=ice?P0.length-1:ser?Math.round(L/.0125):o.n||(t===11?44:t===0||opt?.rough||opt?.nick||t===4?46:26),T=ice?P0:flow(P0,n),R=rng((opt?.seed||7)*3+t),G=rng(t+3),teeth=o.teeth??(t===4?Math.max(3,Math.round(L/.105)):0),cy=o.cy||(()=>0),m=o.m||S.me,c=o.c||S.c,jag=t===0||opt?.rough?1:0;
  const saw=(u,k)=>{if(!teeth||u<.10||u>.88)return 1;const f=(u*teeth+k)%1;return lerp(.76,1.36,Math.pow(f,1.6))*(f>.90?lerp(1,.72,(f-.90)/.10):1)};
  const rows=T.map((q,i)=>{const[u,a,d,h,f]=q,z=z0+L*u,big=u>.04&&u<.985;let up=a*w*saw(u,0),dn=d*w*saw(u,.5),e1=0,e2=0;if(jag&&big){if(R()<.34)e1=R()*w*.16;if(R()<.34)e2=R()*w*.16}if(opt?.nick&&big){if(R()<.10)e1=w*.30;if(R()<.10)e2=w*.30}if(ser&&big&&i%2){e1+=w*.17;e2+=w*.17}const X=y=>{const v=Math.abs(y),H=th*h,bev=v>.8?lerp(.40,.035,(v-.8)/.2):0;if(v>.8)return H*bev;if(f<0)return H*(v<.13?lerp(1.35,1.30,v/.13):v<.28?lerp(1.30,.74,(v-.13)/.15):lerp(.74,.40,(v-.28)/.52));const dia=lerp(1,.40,v/.8),fu=v<.38?(v<.28?.50+.22*Math.pow(v/.28,2):lerp(.72,1,(v-.28)/.10)):lerp(1,.40,(v-.38)/.42);return H*lerp(dia,fu,Math.max(0,f))};
    const c0=cy(u),pt=(y,s)=>{const W=y>0?up:dn,ed=Math.abs(y)===1?(y>0?e1:e2):Math.abs(y)>.7?(y>0?e1:e2)*.4:0,Y=y*W-Math.sign(y)*ed;return[s*X(y),c0+Y,z]};const r=YS.map(y=>pt(y,1));for(let k=YS.length-1;k>=0;k--)r.push(pt(YS[k],-1));return r});
  if(ice)rows.forEach((r,i)=>{if(!i||i===rows.length-1)return;const j=(G()-.5)*L*.05,k=(G()-.5)*w*.34;for(const q of[5,16]){r[q][2]+=j;r[q][1]+=k}for(const q of[0,1,20,21])r[q][2]+=(G()-.5)*L*.02;for(const q of[9,10,11,12])r[q][2]+=(G()-.5)*L*.02});
  const K=rows[0].length;b.as(o.k||'bl',()=>{
    if(ice){// lodowe fasety: tylko pięć punktów na stronę
      const sel=[0,1,5,9,10,11,12,16,20,21],RR=rows.map(r=>sel.map(j=>r[j]));grid(b,RR,c,m,{loop:1,flat:1,col:(i,j,p)=>{const u=i/(RR.length-1),e=[0,3.5,4.5,8.5].some(x=>Math.abs(j-x)<1);const core=j===2||j===7;return[lerp(.52,1.45,((i*5+j*3)%7)/6)*(core?.8:e?1.75:1),null,core?.16:.04+.08*u]}})}
    else grid(b,rows,c,m,{loop:1,cr:.86,col:(i,j,p)=>{const y=Math.abs(YS[j<11?j:21-j]),u=i/(rows.length-1),f=T[i][4],nz=noise(p[2]*46+j,p[1]*90)*.34+.83,soot=smooth(.0,.13,u)*.35+.65;let k=y>.9?S.e:y>.7?lerp(1.12,1,0):y<.3&&f>.2?.66:1;if(t===4&&y<.7)k*=.80;if(t===11&&!o.c){const bd=.38+.30*Math.pow(1-smooth(.04,.16,u),2);if(y>=bd)return resin(y>.9?1:y>.7?.62:.16,p,j);k*=.62}return[k*nz*(y>.7?1:soot),y>.9?Math.max(.12,m[0]-.12):m[0]+.10*(1-nz)]}})});
  if(opt?.brz)for(const e of[1,-1])b.as(o.k||'bl',()=>grid(b,rows.filter((r,i)=>T[i][0]>.05).map(r=>{const p=r[e>0?0:10],q=r[e>0?21:11],a=e>0?1:-1;return[[.0016,p[1]-a*w*.20,p[2]],[0.0004,p[1]+a*.0016,p[2]],[-.0016,q[1]-a*w*.20,q[2]]].map(([x,y,z])=>[x*1.9*Math.max(.2,Math.min(1,Math.abs(p[1]-cy(0))/w)),y,z])}),0xf2f6fa,[.07,1,.04,0],{cr:.2,face:[0,e,0]}));
  // powierzchnia: u wzdłuż, v w poprzek
  const sf=(u,v,s=1)=>{const f=clamp(u)*(rows.length-1),i=Math.min(rows.length-2,f|0),k=f-i;let a=0;const y=clamp(v,-1,1);while(a<YS.length-2&&y<YS[a+1])a++;const g=(y-YS[a])/(YS[a+1]-YS[a]),P=(r,q)=>r[s>0?q:21-q],A=rows[i],E=rows[i+1],q=[0,0,0];for(let c=0;c<3;c++)q[c]=lerp(lerp(P(A,a)[c],P(A,a+1)[c],g),lerp(P(E,a)[c],P(E,a+1)[c],g),k);return q};
  const uz=z=>{const x=(z-z0)/L;if(!ice)return x;return x};b.sf=sf;b.one=0;b.len=[z0,L,w];return{sf,uz,rows}}
// zdobienie głowni typowe dla metalu
export function bladeFx(b,t,sf,L,w,o={}){const S=ST[t],a=o.a??.10,e=o.e??.66;b.as(o.k||'bl',()=>{
  if(t===3)glyphs(b,sf,a+.03,e-.04,Math.max(3,Math.round(L*(e-a)/.040)),.010/L*.9,.24,{w:.00085*(o.s||1),c:0x7ab4ff,gl:2.0});
  if(t===2&&!o.no){for(const s of[1,-1])for(const v of[.52,-.52])rib(b,(x,y)=>sf(x,y,s),[[.02,v],[.10,v],[.17,v*.92]],r=>.0009*(1-r*.6),{side:s,plain:1,c:0xb08c48,m:[.3,1,0,6]})}
  if(t===4)rootV(b,sf,{u:[.02,o.e4??.88],k:Math.max(5,Math.round(L*11)),a:.16,zig:1,w:.0031*(o.s||1),c:S.hot,gl:2.1,br:1,bv:.55,sd:9});
  if(t===10)for(const s of[1,-1])rib(b,(x,y)=>sf(x,y,s),[[.03,0],[.3,.05],[.6,-.04],[.9,0]],r=>.0014*(1-r*.7)*(o.s||1),{side:s,c:0x9aeaff,gl:1.5,dk:0x5fa6bd,fade:1});
  if(t===11)claws(b,sf,Math.max(3,Math.round(L*8)),{u0:.03,u1:.86,w:.0030*(o.s||1),v0:b.one?.34:0,sg:b.one?[-1]:[1,-1],r:b.one?-.12:.30,R:b.one?.74:.84})})}
/* jednosieczna, zakrzywiona: y0(u) środek, w(u) półszerokość, grzbiet na +Y */
export function curvB(b,t,z0,L,y0,w,th,o={}){const S=ST[t],opt=O,n=t===10?9:opt?.ser||t===0||t===4||t===11||opt?.nick?50:30,R=rng((opt?.seed||3)*5+t),V=[[1,.62],[.86,.92],[.62,.92],[.50,.70],[.30,.70],[.18,.90],[-.55,.42],[-1,.03]],zf=o.z||(u=>z0+L*u),fu=o.fu??1,rows=[],G=rng(t+8);
  for(let i=0;i<=n;i++){const u=i/n,W=w(u),h=th*(1.1-.55*u)*(u>.97?.5:1);let e=0,bk=0;if(u>.04&&u<.97){if((t===0||opt?.rough)&&R()<.35)e+=R()*W*.3;if(opt?.nick&&R()<.1)e+=W*.5;if(opt?.ser&&i%2)e+=W*.32;if(t===4){const f=(u*8)%1;bk=u<.72?W*(f<.5?.0:.75*Math.pow((f-.5)/.5,1.3)):0;if(i%4===0&&u<.7)e+=W*.12}if(t===10){bk=W*.55*G()*(u<.85?1:0);e=-W*.16*G()}}
    const nx=o.nrm?o.nrm(u):[0,1],pt=(v,x,s)=>{const y=v*W+(v===1?bk:v===-1?e:0);return[s*x*h*(t===10?1.25:1),y0(u)+y*nx[1],zf(u)+y*nx[0]]};const X=(v,x)=>fu&&u<.74?x:v<.9&&v>.1?.92-.0*v:x;const r=V.map(([v,x])=>pt(v,X(v,x),1));for(let k=V.length-1;k>=0;k--)r.push(pt(V[k][0],X(...V[k]),-1));rows.push(r)}
  b.as(o.k||'bl',()=>{if(t===10){const sel=[0,2,6,7,8,9,13,15];grid(b,rows.map(r=>sel.map(j=>r[j])),S.c,S.me,{loop:1,flat:1,cap:o.cap,col:(i,j)=>[lerp(.55,1.45,((i*5+j*3)%7)/6)*(j===3||j===4?1.6:1),null,.05+.12*i/n]})}
    else grid(b,rows,o.c||S.c,S.me,{loop:1,cr:.86,cap:o.cap,col:(i,j,p)=>{const v=V[j<8?j:15-j][0],u=i/n,z=noise(p[2]*46+j,p[1]*70)*.34+.83;if(t===11&&!o.c&&v<.25&&u>.05)return resin(v===-1?1:v<-.5?.66:.12,p,j);return[(v===-1?S.e:v<-.5?1.15:fu&&v>.25&&v<.55&&u<.74?.68:v===1?1.12:1)*z*(v<-.5?1:.65+.35*smooth(0,.12,u)),v===-1?Math.max(.12,S.me[0]-.12):undefined]}})});
  if(opt?.brz)b.as(o.k||'bl',()=>{for(const s of[1,-1])grid(b,rows.map(r=>{const e=r[s>0?7:8],a=r[s>0?6:9];return[[lerp(e[0],a[0],.42)+s*.0003,lerp(e[1],a[1],.42),lerp(e[2],a[2],.42)],[0,e[1]-(a[1]-e[1])*.05,e[2]-(a[2]-e[2])*.05]]}),0xf2f6fa,[.07,1,.04,0],{cr:.2,face:[s,0,0]})});
  const sf=(u,v,s=1)=>{const f=clamp(u)*n,i=Math.min(n-1,f|0),k=f-i,y=clamp(v,-1,1);let a=0;while(a<V.length-2&&y<V[a+1][0])a++;const g=(y-V[a][0])/(V[a+1][0]-V[a][0]),P=(r,q)=>r[s>0?q:15-q],q=[0,0,0];for(let c=0;c<3;c++)q[c]=lerp(lerp(P(rows[i],a)[c],P(rows[i],a+1)[c],g),lerp(P(rows[i+1],a)[c],P(rows[i+1],a+1)[c],g),k);return q};b.sf=sf;b.one=1;return{sf,rows}}
/* ---------- głowice: płat od obucha po krawędź. T i D to górny i dolny brzeg [[z,y],...] (y rośnie ku ostrzu), E wybrzuszenie krawędzi ---------- */
const LP=(P,t)=>{const f=clamp(t)*(P.length-1),i=Math.min(P.length-2,f|0),k=f-i;return[lerp(P[i][0],P[i+1][0],k),lerp(P[i][1],P[i+1][1],k)]};
export function wing(b,t,zc,o){const S=ST[t],sg=o.dir??-1,k=o.s??1,T=cat(o.T,14),D=cat(o.D,14),opt=o.dull?null:O,ice=t===10,jag=o.jag??(t===0?.055:0),R=rng((opt?.seed||3)*7+t),ns=ice?6:opt?.ser||jag||opt?.nick||o.teeth?30:18,Ss=ice?[0,.16,.36,.52,.68,.86,1]:[0,.045,...Array.from({length:ns-3},(_,i)=>lerp(.10,.90,i/(ns-4))),.955,1],ts=ice?[0,.34,.62,.80,1]:[0,.12,.26,.42,.58,.70,.78,.80,1],h0=o.h0??.017,h1=o.h1??.0072,E=o.E??.02,tb=.80,ej=Ss.map((s,i)=>{let e=0;if(s>.03&&s<.97){if((jag||opt?.rough)&&R()<.45)e-=R()*(jag||.035);if(opt?.nick&&R()<.12)e-=.05;if(opt?.ser&&i%2)e-=.045;if(o.teeth){const f=(s*o.teeth)%1;e+=.10*Math.pow(1-f,1.4)-.035}}return e});
  const P=(u,s,i)=>{const a=LP(T,u),d=LP(D,u),bl=E*4*s*(1-s)*Math.pow(u,2.2),j=i===undefined?0:ej[i]*Math.pow(u,6)*(o.w||.16);return[lerp(a[0],d[0],s),lerp(a[1],d[1],s)+bl+j]},H=(u,s)=>{const q=u<tb?lerp(h0,h1,Math.pow(u/tb,.62)):lerp(h1,.0004,(u-tb)/(1-tb)),e=Math.min(s,1-s);return q*(e<.045?lerp(.42,1,e/.045):1)*(o.hol&&u<tb?1-.28*Math.sin(Math.PI*clamp(u/tb))*smooth(0,.25,e):1)};
  const rows=ts.map((u,iu)=>{const r=[],g=(s,i,e)=>{const[z,y]=P(u,s,i);let h=H(u,s);if(ice&&iu&&iu<4)h*=.72+.62*(((i*5+iu*3)%7)/6);return[e*h,sg*y*k,zc+z*k]};Ss.forEach((s,i)=>r.push(g(s,i,1)));for(let i=Ss.length-1;i>=0;i--)r.push(g(Ss[i],i,-1));return r});const K=Ss.length;
  b.as(o.k||'hd',()=>{if(ice)grid(b,rows,S.c,S.me,{loop:1,flat:1,col:(i,j)=>[lerp(.55,1.45,((i*5+j*3)%7)/6)*(i===4?1.6:1),null,.04+.05*i]});
    else grid(b,rows,o.c||S.c,o.m||S.me,{loop:1,cr:.88,cap:[1,0],col:(i,j,p)=>{const u=ts[i],s=Ss[j<K?j:2*K-1-j],e=Math.min(s,1-s),z=noise(p[2]*40+3,p[1]*44)*.42+.78;if(t===11&&!o.c&&!o.m&&u>.40+.10*Math.sin(s*17))return resin(u===1?1:clamp((u-.36)*1.25),p,j);return[(u===1?S.e:u===.80?1.35:u===.78?.95:e<.03?1.25:1)*z*(.62+.38*smooth(0,.4,u)),u>=.80?Math.max(.12,S.me[0]-.10):S.me[0]+.12*(1-z)]}})});
  if(opt?.brz&&!ice)b.as(o.k||'hd',()=>{for(const s of[1,-1])grid(b,Ss.map((x,i)=>[.90,1.012].map(u=>{const[z,y]=P(u,x,i);return[s*(u>1?0:H(.90,.5)+.0003),sg*y*k,zc+z*k]})),0xf2f6fa,[.07,1,.04,0],{cr:.2,face:[s,0,0]})});
  const sf=(u,v,s=1)=>{const e=(v+1)/2,[z,y]=P(clamp(u),clamp(e));return[s*H(clamp(u),clamp(e)),sg*y*k,zc+z*k]};if(!o.dull)b.sf=sf;return sf}
// zdobienia płata
export function wingFx(b,t,sf,o={}){const S=ST[t],k=o.sc||1;b.as('hd',()=>{const both=(p,w,q)=>{for(const s of[1,-1])rib(b,(x,y)=>sf(x,y,s),p,w,{side:s,...q})};
  if(t===1)for(const v of[.62,-.62])both([[.10,v*.7],[.35,v*.62],[.62,v*.80]],.0014*k,{plain:1,c:S.t,m:S.tr});
  if(t===1)both([[.74,-.86],[.74,-.4],[.74,0],[.74,.4],[.74,.86]],.0012*k,{plain:1,c:S.t,m:S.tr});
  if(t===2){both([[.72,-.84],[.72,-.4],[.72,0],[.72,.4],[.72,.84]],.0011*k,{plain:1,c:S.t,m:S.tr});both([[.22,.3],[.42,.52],[.58,.10],[.42,-.45],[.22,-.25]],.0011*k,{plain:1,c:S.t,m:S.tr})}
  if(t===3){both([[.18,.0],[.40,.42],[.62,.60],[.66,.30],[.48,.18]],q=>.0016*k*(1-.6*q),{plain:1,c:S.t,m:S.tr});both([[.18,-.0],[.40,-.42],[.62,-.60],[.66,-.30],[.48,-.18]],q=>.0016*k*(1-.6*q),{plain:1,c:S.t,m:S.tr});glyphs(b,(u,v,s)=>sf(.52+v*.10,u,s),-.12,.12,2,.07,.55,{w:.0011*k,sd:o.sd||7})}
  if(t===4)for(const v of o.fan||[-.55,0,.55])rootV(b,(u,x,s)=>sf(u,v*(.35+u)+x,s),{u:[.06,.90],k:5,a:.10,zig:1,w:.0026*k,c:S.hot,gl:2.1,br:o.br??0,bv:.3,sd:6+v*9|0});
  if(t===10)both([[.10,0],[.45,.12],[.86,-.05]],q=>.0020*k*(1-.6*q),{c:0x9aeaff,gl:1.4,dk:0x5fa6bd,fade:1});
  if(t===11)for(const v of[-.78,-.40,0,.40,.78])both([[.10,v*.45],[.34,v*.66],[.56,v*.92],[.76+.08*Math.cos(v*3),v*1.02]],q=>.0042*k*(1.15-1.0*q),{plain:1,c:S.c,m:S.me,h:.0010})})}
