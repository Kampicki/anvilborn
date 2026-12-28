// Broń zależna od roboty: długości i opcje ostrzy; bryłę zmienia gear5.js
// głownie: początek, głowice: środek
const BL={sword:.10,great:.13,dagger:.07,rapier:.085,saber:.085,cleaver:.20,kord:.08},HD={axe:[.62,.07],hammer:[.80,.085],mace:[.63,.072],gaxe:[.84,.05],halberd:[1.06,.05],scythe:[1.07,.03],wyrm:[1.06,.10],spear:[1.13,.02],harp:[1.13,.02],kotw:[1.07,.10],pist:[.3,.05]};
const LF={dl:[1.15,.84,.95],sz:[.95,1.32,1.12],le:[.86,.94,.88]};
export const bladeK=i=>LF[i.mk?.form]||[1,1,1];
export const lenK=i=>{const f=i.mk?.form;if(!f)return 1;return BL[i.type]?1+(LF[f][0]-1)*.92:{dl:1.12,sz:1,le:.95}[f]};
export const bowK=i=>({dl:1.13,sz:1,le:.88})[i.mk?.form]||1;
/* opcje dla ostrzy rysowanych w gear2.js */
export const bladeOpts=(type,mk)=>mk?{ser:mk.edge==='zab',brz:mk.edge==='brz',rough:mk.edge==='sur'||mk.v?.[0]<1,nick:mk.v&&mk.v[2]<1&&mk.edge?1:0,seed:mk.sd||1}:null;
