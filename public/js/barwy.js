// Barwy krain: każda pora ma własne niebo, mgłę, kierunek światła i poświatę, a każda strefa dokłada swój odcień.
// Jedno miejsce, w którym widać, czym Dolina (rdza, złoto, karmazyn) różni się od Wyżyn (fiolet, błękit, srebro)
import {THREE,col,lerp} from './util.js';
import {skyEnv} from './world.js';
const H=(n,dir,top,mid,fog,sun,glow,hem,o)=>({n,dir,top,mid,fog,sun,glow,hem,...o});
// g = łuna nad celem podróży (twierdza albo szczyt), ds = tarcza na niebie [promień, jasność], st = gwiazdy
export const HRS=[[
 H('Rdzawy zmierzch',[-.74,.27,-.46],0x1c2250,0x6c4c60,0x80646a,0xffb468,0xff7c34,0x7e90d0,{g:[1.5,.42,.10],ds:[.055,2.4],si:7.4,hi:1.05,d:1.08,ex:1.24,rim:[.42,.24,.13]}),
 H('Różany świt',[.76,.30,-.38],0x2c4e8c,0x7c8cb4,0xa0909c,0xffcea6,0xff9c86,0x94b0e4,{g:[.7,.30,.16],ds:[.045,2.2],si:6.6,hi:1.0,d:.98,ex:1.22,rim:[.30,.24,.26]}),
 H('Krwawy wieczór',[-.36,.20,-.86],0x180c30,0x5a2440,0x70404a,0xff8c50,0xff4a20,0x7c80c8,{g:[2.0,.30,.06],ds:[.075,2.2],si:7.0,hi:1.25,d:1.08,ex:1.28,rim:[.60,.20,.12]}),
 H('Księżycowa noc',[.50,.56,-.50],0x0a1638,0x1e3e70,0x2a486e,0xa6c8ff,0x4a7cd8,0x7ea4ee,{g:[1.0,.26,.06],ds:[.050,1.5],mn:1,st:1,si:6.4,hi:1.7,d:1.05,ex:1.42,rim:[.42,.72,1.35]}),
 H('Złote popołudnie',[-.60,.56,.30],0x2c6cac,0x80a8c0,0xaaa28e,0xffe0a0,0xffc060,0xa0c0ec,{g:[.5,.24,.10],ds:[.035,2.4],si:7.8,hi:.95,d:1.18,ex:1.14,rim:[.30,.24,.16]})],[
 H('Srebrny poranek',[.62,.48,-.50],0x2a54a8,0x8aa0dc,0x949cd0,0xf2eeff,0xd8d4ff,0x9cb0f0,{g:[.55,.30,.45],ds:[.034,2.2],si:7.4,hi:.95,d:1.10,ex:1.16,rim:[.30,.32,.52]}),
 H('Mroźny świt',[.84,.27,-.42],0x2a3084,0x8c74c0,0xbc8cb8,0xffc8d4,0xff94c0,0x98a4f0,{g:[.9,.34,.30],ds:[.050,2.2],si:6.8,hi:1.0,d:1.0,ex:1.18,rim:[.46,.30,.52]}),
 H('Fioletowy zmierzch',[-.76,.27,-.48],0x18145a,0x5c3c98,0x70489a,0xffa862,0xff7c48,0x8084e8,{g:[1.5,.46,.12],ds:[.060,2.2],st:.35,si:7.4,hi:1.2,d:1.06,ex:1.26,rim:[.56,.30,.50]}),
 H('Noc pod szczytem',[-.52,.55,-.52],0x0a0e44,0x2c2e86,0x363e92,0xbcd0ff,0x7c84f4,0x8c9cf8,{g:[1.3,.40,.10],ds:[.070,1.5],mn:1,st:1,si:6.6,hi:1.75,d:1.05,ex:1.40,rim:[.55,.75,1.45]})]];
// odcień strefy: [mgła, siła, niebo, siła, słońce, siła, kopuła, siła, jasność]
const ZN=[[null,[0x7a3a4c,.55,0x6a2c4a,.36,0xffa888,.22,0x9a88c0,.25,.92],[0x3a7a72,.60,0x2c5c70,.50,0xe4f8c8,.34,0x74c8c4,.40,.86]],
 [null,[0xa86a78,.34,0x7a5a90,.25,0xffc890,.36,0xa090c8,.25,.96],[0x7cc0ec,.55,0x5a94d8,.40,0xe4f4ff,.55,0x94ccff,.45,1.04]]];
const lum=c=>c.r*.25+c.g*.6+c.b*.15+1e-4,pull=(c,t,w,k=1)=>{const q=col(t);return c.lerp(q.multiplyScalar(lum(c)/lum(q)),w).multiplyScalar(k)},mul=(c,k)=>c.setRGB(c.r*k[0],c.g*k[1],c.b*k[2]),soft=(k,a)=>k.map(x=>1+(x-1)*a);
export const LOOKS=[{bl:.24,sat:1.0,ct:1.06,lt:[.90,.97,1.12],ht:[1.05,1.0,.93],wet:.8},{bl:.24,sat:1.04,ct:1.06,lt:[.93,.95,1.14],ht:[1.0,1.0,1.02],wet:.7}];
/* ustawia niebo i zwraca barwy trzech stref; P trzyma je poziom, więc porę można zmienić bez budowania mapy */
export function paint(P,{R,s,L,SU,map,mo,VA,sky}){const Q=HRS[map][mo%HRS[map].length],Z=ZN[map];
  P.Q=Q;P.d=Q.d;P.FC=[];P.MD=[];P.SC=[];P.SK=[];P.HC=[];
  for(let z=0;z<3;z++){const o=Z[z],f=col(Q.fog),m=col(Q.mid),c=col(Q.sun),g=col(Q.glow),h=col(Q.hem);if(o){pull(f,o[0],o[1],o[8]);pull(m,o[2],o[3],o[8]);pull(c,o[4],o[5]);pull(g,o[4],o[5]);pull(h,o[6],o[7])}
    mul(f,soft(VA.fg,.55));mul(m,soft(VA.fg,.35));mul(c,soft(VA.sn,.7));mul(h,soft(VA.hm,.7));P.FC.push(f);P.MD.push(m);P.SC.push(c);P.SK.push(g);P.HC.push(h)}
  SU.sun.value.fromArray(Q.dir).normalize();SU.top.value.copy(mul(col(Q.top),soft(VA.fg,.25)));SU.hor.value.copy(P.FC[0]);SU.mid.value.copy(P.MD[0]);SU.sc.value.copy(P.SK[0]);
  (SU.gc??={value:new THREE.Vector3()}).value.fromArray(Q.g);(SU.ds??={value:new THREE.Vector3()}).value.set(Q.ds[0],Q.ds[1],Q.mn||0);(SU.st??={value:0}).value=Q.st||0;(SU.gw??={value:0});
  L.mood=Q.n;L.night=Q.mn||0;s.environment?.dispose?.();s.environment=skyEnv(R,sky,col(map?0x34343c:0x342c22));
  L.look={...LOOKS[map],rim:Q.rim,ex:Q.ex*(VA.snow?.90:1)};return P}
