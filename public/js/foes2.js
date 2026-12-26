// Mieszkańcy Zamarzniętego Morza: tabela. Bryły, pozy i ataki siedzą w morze1-3.js i wczytują się dopiero przed wyprawą na północ
import {KIND} from './enemies.js';
import {loadModel} from './mesh.js';
import {tex} from './util.js';
import {needMonsters} from './models.js';
const Z={},mk=n=>(...a)=>{if(!Z[n])throw new Error('Morze nie jest wczytane');return Z[n](...a)},T=n=>[tex(`tex/${n}_c.webp`),tex(`tex/${n}_n.webp`,false)];
let NF;export const foesReady=()=>!!Z.ok;
export const needFoes=()=>NF||(NF=Promise.all([import('./morze1.js'),import('./morze2.js'),import('./morze3.js'),needMonsters(),...['sea_minog','sea_morsun','sea_lod','pl_iga'].map(loadModel),...['sea_minog','sea_morsun','sk_iga'].flatMap(T),tex('tex/eye_ice.webp')]).then(([a,b,c])=>{Object.assign(Z,a,b,c,{ok:1})}).catch(e=>{NF=null;throw e}));
const hk=n=>(...a)=>Z[n]?.(...a);
export const SEA={
  minog:{n:'Minóg',mk:mk('buildMinog'),pose:mk('minogPose'),cor:hk('minogCor'),hp:45,dmg:14,spd:4.9,r:.42,poise:16,quad:1,hy:.45,sp:3,near:3.6,low:1,slc:0xff8a90,drop:[['oil',.35],['fang',.4],['hide',.3],['rag',.3],['ore',.3]],atk:[{fx:'mzLatch',rg:6.6,mn:1.9,tl:mk('tlLeap'),w:.52,f:.40,ds:5.8},{fx:'mzSnap',rg:1.9,tl:mk('tlSnap'),w:.36,f:.14,rc:1.35}],snd:'drown'},
  morsun:{n:'Morsun',mk:mk('buildMorsun'),pose:mk('morsunPose'),cor:hk('morsunCor'),hp:480,dmg:38,spd:3.1,r:1.3,poise:140,quad:1,hy:1.35,sp:20,elite:1,near:4.4,slc:0xd8f0ff,drop:[['fang',1],['fang',1],['seal',1],['seal',.7],['oil',1],['oil',1],['oil',.6],['ore2',1],['ore2',.7],['ore',1],['bone',1],['shard',.6]],atk:[{fx:'mzTusk',rg:15,mn:4.2,tl:mk('tlTusk'),big:1},{fx:'mzSlam',rg:3.6,tl:mk('tlSlam'),big:1},{fx:'mzSweep',rg:2.7,tl:mk('tlSweep'),big:1}],snd:'bull'}
};
Object.assign(KIND,SEA);
// jeszcze bez własnych modeli: pod nową nazwą chodzi stary potwór
const N={wielo:['bandit','Wielorybnik'],pustel:['spider','Pustelnik'],syrena:['zjawa','Syrena'],balwan:['golem','Bałwan'],wydrzyk:['bat','Wydrzyk'],latarnik:['troll','Latarnik']};
for(const k in N)if(!KIND[k])KIND[k]={...KIND[N[k][0]],n:N[k][1]};
