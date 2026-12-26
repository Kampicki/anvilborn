// Domy: stara kuźnia w grodzie i kuźnia w kadłubie okrętu. Ten sam układ drzwi, więc przejście na podwórze działa tak samo
import {makeForge,PLAN} from './forge.js';
import {makeGrod} from './grod.js';
import {PLOT} from './hamlet.js';
import {S} from './data.js';
// północ ładuje się dopiero, gdy ktoś tam jedzie albo tam zapisał grę
let H=null,P=null;const need=async()=>{if(!H)[H,P]=await Promise.all([import('./hull.js'),import('./pier.js')])};
export const HUBS=[
 {n:'Gród',s:'',make:makeForge,yard:makeGrod,PLAN,PLOT,
  // sanie stoją w starym grodzie dopiero po podróży na północ
  syncYard:(G,l)=>{if(S.north>1&&!l.sn&&l.sled){l.sn=1;need().then(()=>P.sledAt(l)).catch(()=>{l.sn=0})}}},
 {n:'Kuźnia pod Stępką',s:'Zamarznięte Morze',need,make:R=>H.makeHull(R),yard:(R,o)=>P.makePier(R,o),sync:(...a)=>H.syncHull(...a),syncYard:(...a)=>P.syncPier(...a),get PLAN(){return H?.HPLAN},get PLOT(){return P.HPLOT},get RP(){return H?.HRP}}];
