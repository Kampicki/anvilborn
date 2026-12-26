// Przerywnik po Welmirze i podróż na północ
import {up,give,save,MATS} from './data.js';
export function installFilm(G,{S}){
  // łup z wyprawy przerwanej zamknięciem karty: spokojna chwila oddaje całość, walka tyle co po śmierci
  G.lostBag=()=>{const b=S.lb;S.lb=null;if(!b)return;const k=b.f?Math.min(1,.4+.12*up('pack')):1,sp=Math.round((b.s||0)*k);let n=0;for(const q in b.m||{})if(MATS[q]){const v=Math.round(b.m[q]*k);if(v){give(q,v);n+=v}}S.sparks+=sp;save();if(n||sp)setTimeout(()=>G.ui.note(`Odzyskany łup z przerwanej wyprawy: ${n} szt. i ${sp} iskier`),1600)};
  G.crownDrop=()=>{};
  G.film=()=>{S.north=2;G.sleigh(1)}}
