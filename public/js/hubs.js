// Domy: stara kuźnia w grodzie i kuźnia w kadłubie okrętu. Ten sam układ drzwi, więc przejście na podwórze działa tak samo
import {makeForge,PLAN} from './forge.js';
import {makeGrod} from './grod.js';
import {PLOT} from './hamlet.js';
import {makeHull,syncHull,HPLAN,HRP} from './hull.js';
import {makePier,syncPier,HPLOT} from './pier.js';
export const HUBS=[
 {n:'Gród',s:'',make:makeForge,yard:makeGrod,PLAN,PLOT},
 {n:'Kuźnia pod Stępką',s:'Zamarznięte Morze',make:makeHull,yard:makePier,sync:syncHull,syncYard:syncPier,PLAN:HPLAN,PLOT:HPLOT,RP:HRP}];
