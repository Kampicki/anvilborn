// Krainy: jedno miejsce, które mówi grze, jak zbudować mapę, czego potrzebuje i kto czeka na końcu
import {makeValley} from './valley.js';
import {makeHighland} from './highland.js';
import {makeCrypt} from './crypt.js';
import {makeFrost,needFrost,dressFrost} from './frost.js';
import {makeHeart,needHeart} from './heart.js';
import {Marz} from './marz.js';
import {needBeasts} from './beasts.js';import {needFoes,needSky,needWar} from './foes2.js';import {makeNiebo} from './niebo.js';import {makeBitwa} from './bitwa.js';import {makeFlag} from './flagowy.js';import {makeTron} from './tron.js';import {needWciel} from './wciel.js';
export const LANDS=[
 {make:makeValley,mus:['valley','swamp'],ld:'Coś się rusza we mgle…'},
 {make:makeHighland,mus:['highland','slope'],ld:'Strażnicy zasnęli…',need:needBeasts},
 {make:makeCrypt,mus:['crypt','crypt2'],ld:'Świece zapalają się same…'},
 // len = kiedy oddać sterowanie po ujęciu, nt = kiedy pokazać imię, mus = muzyka walki
 {make:makeFrost,mus:['frost','frost2'],ld:'Lód trzeszczy pod stopami…',need:()=>Promise.all([needFrost(),needFoes()]),dress:dressFrost,
  boss:{room:makeHeart,mk:G=>new Marz(G),need:needHeart,mus:'boss4',len:6.8,nt:4.4,n:'Marzanna',s:'Pani Lodu'}},
 {make:makeNiebo,mus:['niebo','niebo2'],ld:'Dzwony biją gdzieś nad chmurami…',need:needSky,
  boss:{room:makeTron,mk:G=>mkBog(G),need:()=>needSky().then(()=>Promise.all([import('./bog.js'),import('./final.js'),needWciel(window.G)])).then(m=>{BG=m[0];FI=m[1]}),film:(G,b,Q)=>FI.intro(G,G.kit,b,Q),mus:'bog',len:6.8,nt:4.2,n:'Pan Światła',s:'Tak każe się nazywać'}},
 {make:makeBitwa,mus:['bitwa','bitwa2'],ld:'Działa już grzmią…',need:needWar,
  boss:{room:makeFlag,mk:G=>new AD.Adm(G),need:()=>needWar().then(()=>import('./admir.js')).then(m=>{AD=m}),mus:'adm',len:6.6,nt:4.0,n:'Admirał Topielców',s:'Nie przyjął rozkazu, żeby umrzeć'}}];let AD;
let BG,FI;export const mkBog=G=>new BG.Bog(G);
