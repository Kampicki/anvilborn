// Krainy: jedno miejsce, które mówi grze, jak zbudować mapę, czego potrzebuje i kto czeka na końcu
import {makeValley} from './valley.js';
import {makeHighland} from './highland.js';
import {makeCrypt} from './crypt.js';
import {makeFrost,needFrost,dressFrost} from './frost.js';
import {makeHeart,needHeart} from './heart.js';
import {Marz} from './marz.js';
import {needBeasts} from './beasts.js';import {needFoes} from './foes2.js';
export const LANDS=[
 {make:makeValley,mus:['valley','swamp'],ld:'Coś się rusza we mgle…'},
 {make:makeHighland,mus:['highland','slope'],ld:'Strażnicy zasnęli…',need:needBeasts},
 {make:makeCrypt,mus:['crypt','crypt2'],ld:'Świece zapalają się same…'},
 // len = kiedy oddać sterowanie po ujęciu, nt = kiedy pokazać imię, mus = muzyka walki
 {make:makeFrost,mus:['frost','frost2'],ld:'Lód trzeszczy pod stopami…',need:()=>Promise.all([needFrost(),needFoes()]),dress:dressFrost,
  boss:{room:makeHeart,mk:G=>new Marz(G),need:needHeart,mus:'boss4',len:6.8,nt:4.4,n:'Marzanna',s:'Pani Lodu'}}];
