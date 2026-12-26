// Mieszkańcy Zamarzniętego Morza: tabela. Bryły, pozy i ataki siedzą w morze1-3.js i wczytują się dopiero przed wyprawą na północ
import {KIND} from './enemies.js';
import {loadModel} from './mesh.js';
import {tex} from './util.js';
import {needMonsters} from './models.js';
const Z={},mk=n=>(...a)=>{if(!Z[n])throw new Error('Morze nie jest wczytane');return Z[n](...a)},T=n=>[tex(`tex/${n}_c.webp`),tex(`tex/${n}_n.webp`,false)];
let NF;export const foesReady=()=>!!Z.ok;
export const needFoes=()=>NF||(NF=Promise.all([import('./morze1.js'),import('./morze2.js'),import('./morze3.js'),needMonsters(),...['sea_minog','sea_morsun','sea_lod','sea_iga','pl_iga'].map(loadModel),...['sea_minog','sea_morsun','sk_iga'].flatMap(T),tex('tex/eye_ice.webp')]).then(([a,b,c])=>{Object.assign(Z,a,b,c,{ok:1})}).catch(e=>{NF=null;throw e}));
const hk=n=>(...a)=>Z[n]?.(...a);
export const SEA={
  minog:{n:'Minóg',mk:mk('buildMinog'),pose:mk('minogPose'),cor:hk('minogCor'),hp:45,dmg:14,spd:4.9,r:.42,poise:16,quad:1,hy:.45,sp:3,near:3.6,low:1,slc:0xff8a90,drop:[['oil',.35],['fang',.4],['hide',.3],['rag',.3],['ore',.3]],atk:[{fx:'mzLatch',rg:6.6,mn:1.9,tl:mk('tlLeap'),w:.52,f:.40,ds:5.8},{fx:'mzSnap',rg:1.9,tl:mk('tlSnap'),w:.36,f:.14,rc:1.35}],snd:'drown'},
  morsun:{n:'Morsun',mk:mk('buildMorsun'),pose:mk('morsunPose'),cor:hk('morsunCor'),hp:480,dmg:38,spd:3.1,r:1.3,poise:140,quad:1,hy:1.35,sp:20,elite:1,near:4.4,slc:0xd8f0ff,drop:[['fang',1],['fang',1],['seal',1],['seal',.7],['oil',1],['oil',1],['oil',.6],['ore2',1],['ore2',.7],['ore',1],['bone',1],['shard',.6]],atk:[{fx:'mzTusk',rg:15,mn:4.2,tl:mk('tlTusk'),big:1},{fx:'mzSlam',rg:3.6,tl:mk('tlSlam'),big:1},{fx:'mzSweep',rg:2.7,tl:mk('tlSweep'),big:1}],snd:'bull'},
  wielo:{n:'Wielorybnik',mk:mk('buildWielo'),pose:mk('wielPose'),cor:hk('wielCor'),hp:150,dmg:26,spd:3.0,r:.46,poise:52,quad:1,hy:1.35,sp:8,near:6.2,slc:0xffe0b0,drop:[['oil',.8],['oil',.4],['seal',.5],['rag',.8],['wood',.6],['ore',1],['ore2',.4]],atk:[{fx:'wHarp',rg:14.5,mn:4,tl:mk('tlHarp')},{fx:'wStab',rg:2.7,tl:mk('tlStab')},{fx:'wSweep',rg:2.5,tl:mk('tlSwp')}],snd:'taunt'},
  balwan:{n:'Bałwan',mk:mk('buildBalwan'),pose:mk('balPose'),cor:hk('balCor'),onHurt:hk('balHurt'),hp:210,dmg:28,spd:2.5,r:.72,poise:78,quad:1,hy:1.35,sp:9,near:3.4,big:1,slc:0xe8f4ff,drop:[['coal',1],['coal',.8],['wood',1],['wood',.5],['shard',.7],['rag',.6],['ore',.8]],atk:[{fx:'bHead',rg:12.5,mn:3.4,tl:mk('tlHead'),big:1},{fx:'bSlam',rg:5,mn:1.4,tl:mk('tlBSlam'),big:1},{fx:'bSwat',rg:2.1,tl:mk('tlSwat')}],snd:'stone'},
  pustel:{n:'Pustelnik',mk:mk('buildPustel'),pose:mk('pusPose'),cor:hk('pusCor'),onHurt:hk('pusHurt'),hp:130,dmg:22,spd:3.2,r:.78,poise:62,quad:1,hy:.85,sp:8,near:4.4,big:1,low:1,slc:0xffe8c8,drop:[['fscale',.35],['bone',.8],['shard',.8],['shard',.4],['meat',.6],['ore',1],['ore2',.4]],atk:[{fx:'pSpin',rg:11.5,mn:3,tl:mk('tlSpin'),big:1},{fx:'pSnap',rg:1.9,tl:mk('tlSnap2')},{fx:'pPound',rg:2.6,tl:mk('tlPound'),big:1}],snd:'hiss2'},
  syrena:{n:'Syrena',mk:mk('buildSyrena'),pose:mk('syrPose'),cor:hk('syrCor'),onHurt:hk('syrHurt'),hp:140,dmg:24,spd:3.3,r:.5,poise:44,quad:1,hy:1.35,sp:9,ranged:1,near:7.5,slc:0x7af0e0,drop:[['fscale',1],['fscale',.5],['shard',1],['shard',.4],['rag',.4],['ore2',.4]],atk:[{fx:'sSong',rg:12,mn:3,tl:mk('tlSong'),big:1},{fx:'sOrbs',rg:12,mn:2.5,tl:mk('tlOrbs')},{fx:'sTail',rg:2.6,tl:mk('tlTail'),big:1}],snd:'wail'},
  wydrzyk:{n:'Wydrzyk',mk:mk('buildWydrzyk'),pose:mk('birdPose'),cor:hk('birdCor'),onDie:hk('birdDie'),hp:26,dmg:9,spd:5.0,r:.36,poise:8,quad:1,hov:1,hy:1.45,sp:2,near:4.6,slc:0xffe8c0,drop:[['feather',.75],['feather',.3],['meat',.25],['rag',.25],['ore',.3]],atk:[{fx:'oDive',rg:8.6,mn:2,tl:mk('tlDive')},{fx:'oPeck',rg:1.5,tl:mk('tlPeck')}],snd:'harpy'}
};
Object.assign(KIND,SEA);
// kto nie ma jeszcze własnej bryły, pożycza starą
const OLD={latarnik:['troll','Latarnik']};
for(const k in OLD)if(!KIND[k])KIND[k]={...KIND[OLD[k][0]],n:OLD[k][1]};
