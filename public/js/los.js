// Los wyprawy: kto rządzi okolicą, jak wygląda kraina i kto stoi w którym obozie. Każda wyprawa losuje od nowa
import {S} from './data.js';
import {rnd,TAU} from './util.js';
const P=(p,...k)=>Math.random()<p?k:[],F=(k,n)=>Array(Math.max(0,n)).fill(k),I=(a,b)=>a+(Math.random()*(b-a+1)|0),one=(...a)=>a[Math.random()*a.length|0];
/* ---------- wieści: co dziś grasuje. w = mnożniki wagi rodzin i potworów ---------- */
export const TH=[[
 {k:'cisza',n:'Zwykła noc',d:'Każdy pilnuje swojego.',w:{}},
 {k:'wilki',n:'Noc wilków',d:'Watahy zeszły z gór.',ic:['wolf','dire','wwolf'],w:{wolf:6,dire:6,wwolf:6}},
 {k:'umarli',n:'Marsz umarłych',d:'Ktoś budzi kości.',ic:['necro','halab','kolos'],w:{skel:3,halab:5,necro:6,hound:6,kolos:5,skarch:2}},
 {k:'zaraza',n:'Czarna zaraza',d:'Nie wdychaj głęboko.',ic:['shroom','bloat','spider'],w:{shroom:6,bloat:6,spider:4}},
 {k:'woda',n:'Wezbrane wody',d:'Omijaj brzegi stawów.',ic:['drown'],w:{drown:8},pond:3},
 {k:'las',n:'Gniew lasu',d:'Drzewa patrzą.',ic:['leszy','boar','spider'],w:{leszy:8,boar:4,spider:2,wolf:2}},
 {k:'zboje',n:'Zbójecki szlak',d:'Na drodze stoją ludzie bez pana.',ic:['bandit','cultist','knight'],w:{bandit:7,cult:3,knight:3}},
 {k:'noc',n:'Czarne skrzydła',d:'Patrz w górę.',ic:['strzyga','bat'],w:{strz:7,bat:7}}],[
 {k:'cisza',n:'Spokój na wyżynach',d:'Każdy pilnuje swojego.',w:{}},
 {k:'wilki',n:'Zew watahy',d:'Wycie niesie się po przełęczy.',ic:['wolf','dire','wwolf'],w:{wolf:6,dire:6,wwolf:6}},
 {k:'gob',n:'Goblińska wojna',d:'Gobliny wylazły z nor.',ic:['gob','gobarch'],w:{gob:7,gobarch:3}},
 {k:'glut',n:'Śluzowy przypływ',d:'Trawa się lepi.',ic:['slime','slimeb'],w:{slime:7,slimeb:4}},
 {k:'smok',n:'Smocze gody',d:'Smoki pilnują gniazd.',ic:['drake'],w:{drake:6}},
 {k:'harp',n:'Krzyk harpii',d:'Patrz w górę.',ic:['harpia'],w:{harp:8}},
 {k:'rogi',n:'Pochód rogów',d:'Minotaury szukają zbiegów.',ic:['mino','gob'],w:{mino:5,gob:2}},
 {k:'umarli',n:'Zmarznięci zmarli',d:'Śnieg oddaje swoich.',ic:['halab','necro','kolos'],w:{skel:6,necro:6,kolos:6,halab:4}}],[
 {k:'cisza',n:'Cisza grobów',d:'Na razie nikt nie wstał.',w:{}},
 {k:'zjawy',n:'Zawodzenie',d:'Ściany płaczą.',ic:['zjawa'],w:{zjawa:6}},
 {k:'psy',n:'Królewska psiarnia',d:'Słychać pazury na kamieniu.',ic:['hound'],w:{hound:8}},
 {k:'gusla',n:'Bractwo guślarzy',d:'Świece palą się na zielono.',ic:['necro','cultist'],w:{necro:7,cult:4}},
 {k:'straz',n:'Straż królów',d:'Wartownicy nie zeszli z posterunku.',ic:['halab','knight','kolos'],w:{halab:6,knight:5,kolos:5}},
 {k:'roj',n:'Rój',d:'Coś się rusza pod sklepieniem.',ic:['bat','spider'],w:{bat:8,spider:6}}],[
 {k:'cisza',n:'Martwa cisza',d:'Słychać tylko, jak pracuje lód.',w:{}},
 {k:'flota',n:'Czarna flota',d:'Topielcy wrócili po swoje.',ic:['wielo','kotw'],w:{wielo:7,lat:4,kot:6}},
 {k:'tarlo',n:'Tarło minogów',d:'Nie stój przy przeręblu.',ic:['minog'],w:{minog:8}},
 {k:'piesn',n:'Pieśń syren',d:'Zatkaj uszy woskiem.',ic:['syrena'],w:{syr:8}},
 {k:'zorza',n:'Wielka zorza',d:'Bursztyn świeci przez lód.',ic:['meduz','morsun'],w:{med:7,bal:3,mor:4},zorza:1},
 {k:'kraby',n:'Czerwony przypływ',d:'Coś drapie od spodu.',ic:['krab','pustel'],w:{krab:8,pus:5}}],[
 {k:'',n:'',d:'',w:{}},
 {k:'maski',n:'Święto masek',d:'Każda się uśmiecha.',ic:['maska'],w:{mas:6}},
 {k:'warta',n:'Warta z marmuru',d:'Posągi zeszły z cokołów.',ic:['kustosz'],w:{kus:6}},
 {k:'chor',n:'Chór upadłych',d:'Śpiewają, zanim uderzą.',ic:['seraf'],w:{ser:6}},
 {k:'oczy',n:'Tysiąc oczu',d:'Koła się toczą.',ic:['ofan','maska'],w:{ofa:7,mas:2}}],[
 {k:'',n:'',d:'',w:{}},
 {k:'abordaz',n:'Abordaż',d:'Haki już lecą.',ic:['korsarz'],w:{kor:6}},
 {k:'proch',n:'Prochownia',d:'Wszędzie coś syczy.',ic:['prochow'],w:{pro:7}},
 {k:'salwa',n:'Wielka salwa',d:'Działowi nie śpią od stu lat.',ic:['dzialon'],w:{dzi:6}},
 {k:'macki',n:'Coś pod stępką',d:'Pokłady pękają od spodu.',ic:['macka'],w:{mac:7}}]];
/* ---------- krajobrazy: mnożniki barw ziemi, liści, kory, mgły i słońca ---------- */
const N1=[1,1,1];
export const VR=[[
 {n:'Popielna jesień',gr:N1,lf:N1,bk:N1,fg:N1,sn:N1,hm:N1,dr:'leaf',c:0x8a7a4a},
 {n:'Pierwszy śnieg',snow:.92,gr:[.86,.92,1.04],lf:[.70,.78,.86],bk:[.82,.85,.92],fg:[1.12,1.26,1.46],sn:[.96,1.02,1.12],hm:[1.02,1.10,1.22],grass:.45,dens:.9,dr:'snow',c:0xb8c2d0},
 {n:'Mokra zieleń',gr:[.74,1.10,.70],lf:[.58,1.16,.62],lfz:[[.58,1.16,.62],[.26,1.9,1.9],[.58,1.16,.62]],bk:[.80,.86,.74],fg:[.84,1.04,.94],sn:[.96,1.03,.92],hm:[.94,1.06,.98],grass:1.15,tall:1.3,dens:1.25,leafy:.8,c:0x5a7a3c},
 {n:'Pogorzelisko',gr:[.44,.39,.37],lf:[.36,.27,.24],bk:[.34,.31,.30],fg:[1.06,.93,.86],sn:[1.03,.93,.84],hm:[1.02,.97,.94],grass:.22,dens:.85,leafy:-.85,dr:'ember',c:0x4a3228},
 {n:'Czerwone wrzosy',gr:[1.06,.84,.90],lf:[1.42,.62,.42],bk:[.95,.86,.86],fg:[1.0,.96,1.04],sn:[1.02,.98,.97],hm:[1.02,.97,1.02],grass:1,tall:1.1,leafy:.55,dr:'leaf',c:0x8a4a3a}],[
 {n:'Szare wrzosowiska',gr:N1,lf:N1,bk:N1,fg:N1,sn:N1,hm:N1,c:0x6a6a58},
 {n:'Głęboka zima',snow:1.0,gr:[.88,.94,1.04],lf:[.66,.76,.86],bk:[.84,.87,.94],fg:[1.14,1.24,1.38],sn:[.97,1.02,1.10],hm:[1.02,1.08,1.18],grass:.40,flow:0,dr:'snow',c:0xc0cad6},
 {n:'Złota jesień',gr:[1.02,1.06,.70],lf:[1.40,1.45,.46],bk:[1,.95,.88],fg:[1.04,1.04,.92],sn:[1.04,1.02,.90],hm:[1.0,1.02,.98],dr:'leaf',c:0xb08a3a},
 {n:'Zielone hale',gr:[.70,1.08,.70],lf:[.52,1.04,.52],lfz:[[.52,1.04,.52],[.24,1.5,1.7],[.6,1.0,.7]],bk:[.86,.9,.8],fg:[.90,1.03,1.02],sn:[1.0,1.03,.95],hm:[.96,1.05,1.0],grass:1.15,tall:1.25,flow:1.8,c:0x5c7c44},
 {n:'Popiół z gór',gr:[.60,.56,.56],lf:[.55,.42,.38],bk:[.42,.39,.38],fg:[1.12,.90,.80],sn:[1.05,.88,.78],hm:[1.02,.95,.92],grass:.5,flow:.2,dr:'ash',c:0x5a504c}],[
 {n:'Stare kamienie',w:N1,c:0x8c8274},
 {n:'Zielona pleśń',w:[.80,1.04,.72],fc:0x9ae050,lc:0xc8dc9a,fg:[.85,1.25,.8],c:0x6c7a50},
 {n:'Zamarznięte krypty',w:[.86,1.02,1.20],fc:0x48c8e8,lc:0x9cd4e8,fg:[.8,1.15,1.6],c:0x8aa2b4},
 {n:'Krwawe krypty',w:[1.16,.76,.70],fc:0xff4a26,lc:0xff8a6a,fg:[1.5,.75,.7],c:0x8a4a40},
 {n:'Złote grobowce',w:[1.22,1.06,.74],fc:0xffb040,lc:0xffcf8a,fg:[1.3,1.1,.75],c:0xb0924e}],[
 {n:'Różowy świt',c:0xe8a898},{n:'Zielona noc',c:0x5cc8a0},{n:'Mleczna mgła',c:0xb8c8d0},{n:'Sztorm',c:0x5a6a80},{n:'Odwilż',c:0x8ac0b8}],[{n:'Złoty dzień',c:0xf0d090}],[{n:'Dym i słońce',c:0xe8a060}]];
export const HOUR=[['Rdzawy zmierzch','Różany świt','Krwawy wieczór','Księżycowa noc','Złote popołudnie'],['Srebrny poranek','Mroźny świt','Fioletowy zmierzch','Noc pod szczytem'],['Pod ziemią'],['Niskie słońce','Zorza','Głęboka noc'],['Wieczny dzień'],['Godzina salw']];
/* ---------- losowanie następnej wyprawy: widać je przy wrotach, zużywa się przy wyjściu ---------- */
export const rollRun=m=>{const old=S.nx?.[m],ne=(n,o)=>{let q=Math.random()*n|0;if(q===o&&n>1)q=(q+1+(Math.random()*(n-1)|0))%n;return q},T=TH[m];let th=S.runs<1?0:Math.random()<.14?0:1+ne(T.length-1,(old?.th??0)-1);return{sd:1+(Math.random()*1e6|0),th,vr:S.runs<1?0:ne(VR[m].length,old?.vr??0),mo:Math.random()*HOUR[m].length|0}};
export const nextRun=m=>(S.nx??=[])[m]??=rollRun(m);
/* ---------- obozy: [rodzina, waga, wygląd miejsca, skład(n)] ---------- */
const A='skarch',C=[[
 [['imp',3,'imp',n=>[...F('imp',I(2,3)),...P(.45,'imparch')]],['bandit',2.2,'bandit',()=>['bandit',...P(.6,'bandit'),A]],['boar',1.6,'boar',()=>F('boar',I(2,3))],['wolf',2,'boar',()=>F('wolf',I(2,3))],['bat',1.2,'spider1',()=>F('bat',I(3,4))],['drown',.7,'shroom',()=>['drown',...P(.5,'drown')]]],
 [['skel',3,'skel',()=>[...F('skel',I(2,3)),A,...P(.4,'hound')]],['shroom',2,'shroom',()=>[...F('shroom',I(1,3)),...F('bloat',I(1,2)),...P(.5,'imp')]],['mix',2,'mix1',()=>['skel','skel',...F('imp',I(1,2)),'imparch',...P(.5,'boar')]],['bandit',2.2,'bandit1',()=>[...F('bandit',I(3,4)),A,...P(.6,A)]],['spider',2,'spider1',()=>F('spider',I(3,5))],['cult',1.6,'cult',()=>['cultist','skel','skel',A]],['boar',1.2,'boar',()=>[...F('boar',I(2,4)),...P(.4,'leszy')]],
  ['wolf',2.2,'boar',()=>F('wolf',I(3,5))],['hound',1.6,'skel',()=>[...F('hound',I(3,4)),...P(.4,'skel')]],['strz',1.7,'troll',()=>['strzyga',...F('bat',I(1,3))]],['halab',1.7,'skel',()=>['halab','skel',A,...P(.5,'halab')]],['necro',1.4,'cult',()=>['necro','skel',...P(.6,'hound')]],['drown',1.3,'shroom',()=>F('drown',I(2,4))]],
 [['skel',2,'skel2',()=>[...F('skel',I(2,3)),A,A,...P(.5,'halab')]],['shroom',2,'shroom2',()=>[...F('shroom',2),...F('bloat',I(2,3)),...P(.5,'drown')]],['mix',2,'mix2',()=>['skel','skel','shroom','imp','imparch','bloat']],['cult',1.7,'cult2',()=>['cultist','cultist','skel','skel',A]],['spider',1.8,'spider2',()=>F('spider',I(4,6))],['knight',2,'knight',()=>['knight','knight',A,...P(.5,'cultist')]],
  ['necro',2,'cult2',()=>['necro','halab','skel',...P(.5,A)]],['strz',2,'troll2',()=>['strzyga','strzyga',...P(.5,'bat','bat')]],['drown',2,'shroom2',()=>F('drown',I(3,5))],['hound',1.6,'skel2',()=>[...F('hound',I(4,5)),...P(.5,'halab')]],['wwolf',1.3,'boar',()=>['wwolf',...F('wolf',I(1,2))]],['halab',1.6,'skel2',()=>['halab','halab',A,'skel']]]],[
 [['slime',2.4,'slime',()=>F('slime',I(2,4))],['bear',1.8,'bear',()=>['bear']],['gob',2.6,'gob',()=>[...F('gob',I(2,3)),'gobarch']],['wolf',2,'bear',()=>F('wolf',I(2,3))],['harp',1.1,'drake',()=>['harpia']]],
 [['slime',2,'slime1',()=>[...P(.7,'slimeb'),...F('slime',I(2,4)),...P(.4,'gobarch')]],['gob',2.4,'gob1',()=>[...F('gob',I(3,4)),'gobarch','gobarch']],['bear',1.6,'bear1',()=>['bear','bear']],['drake',1.5,'drake',()=>['drake']],['wolf',2,'bear1',()=>F('wolf',I(3,5))],['harp',2,'drake',()=>[...F('harpia',I(1,2)),...P(.4,'harpia')]],['wwolf',1.2,'bear1',()=>['wwolf',...P(.5,'wolf')]],['skel',1.4,'mino',()=>['halab','skel','skel',A]],['necro',1.2,'mino',()=>['necro','halab',...P(.5,'hound','hound')]]],
 [['slime',1.6,'slime2',()=>['slimeb',...F('slime',I(2,3))]],['drake',1.8,'drake2',()=>['drake',...P(.7,'drake')]],['mino',1.7,'mino2',()=>['mino',...P(.6,'drake')]],['harp',1.8,'drake2',()=>F('harpia',I(2,3))],['wolf',1.6,'bear1',()=>['dire',...F('wolf',I(1,3))]],['wwolf',1.4,'bear1',()=>['wwolf',...P(.4,'wwolf')]],['skel',1.6,'golem',()=>['halab','halab',A,A,'skel']],['necro',1.6,'golem',()=>['necro','halab','hound','hound']]]],[
 [['skel',2.6,'',()=>['skel','skel',...P(.6,'skel'),A]],['spider',2,'',()=>F('spider',I(3,5))],['hound',1.8,'',()=>F('hound',I(3,4))],['bat',1.6,'',()=>F('bat',I(4,6))],['halab',1.6,'',()=>['halab','skel',A]]],
 [['grab',1.8,'',()=>['grab','skel','skel']],['zjawa',2,'',()=>['zjawa','zjawa',...P(.6,'skel'),A]],['necro',2,'',()=>['necro','halab','skel']],['kolos',1.2,'',()=>['kolos',A]],['hound',1.6,'',()=>[...F('hound',I(3,4)),'zjawa']],['spider',1.2,'',()=>F('spider',I(4,6))],['cult',1.4,'',()=>['cultist','cultist','skel','skel']],['knight',1.6,'',()=>['knight','halab',A]],['bat',1.2,'',()=>[...F('bat',I(4,5)),...P(.5,'strzyga')]]],
 [['zjawa',2,'',()=>['zjawa','zjawa',one('zjawa','knight')]],['knight',2,'',()=>['knight','cultist','skel',A]],['grab',1.4,'',()=>['grab','knight',...P(.5,'zjawa')]],['kolos',1.6,'',()=>['kolos','halab',...P(.5,'zjawa')]],['necro',2,'',()=>['necro','halab','halab',...P(.4,'necro')]],['strz',1.2,'',()=>['strzyga','strzyga']],['halab',1.4,'',()=>['halab','halab','knight',A]],['hound',1.2,'',()=>[...F('hound',I(4,6))]]]]];
// najsilniejszy obóz krainy
const EL=[[null,[['troll',3,'troll',()=>['troll',...P(.6,'imp','imp')]],['leszy',2.4,'shroom',()=>['leszy',...P(.6,'boar')]],['dire',2.2,'boar',()=>['dire','wolf']],['kolos',1.4,'skel',()=>['kolos']],['wwolf',1.4,'troll',()=>['wwolf']]],[['troll',2,'troll2',()=>['troll','imp','imp','imparch']],['leszy',2.2,'shroom2',()=>['leszy',...F('spider',2)]],['kolos',2.2,'skel2',()=>['kolos',A,A]],['dire',1.8,'troll2',()=>['dire','wolf','wolf']],['knight',1.2,'knight',()=>['knight','knight','necro']]]],
 [null,[['mino',3,'mino',()=>['mino','gob','gob',...P(.5,'gobarch')]],['leszy',2,'slime1',()=>['leszy',...P(.5,'bear')]],['dire',2,'bear1',()=>['dire','wolf']]],[['golem',3,'golem',()=>['golem','slime','slime']],['kolos',2,'golem',()=>['kolos',A,A]],['mino',1.4,'mino2',()=>['mino','drake']],['leszy',1.2,'slime2',()=>['leszy','harpia']]]]];
const draw=(L,w,R)=>{let s=0;const q=L.map(a=>{const v=a[1]*(w[a[0]]??1);s+=v;return v});let r=R()*s;for(let i=0;i<q.length;i++)if((r-=q[i])<=0)return i;return q.length-1};
C[3]=[[['minog',2.6,'',()=>F('minog',I(2,4))],['wielo',2,'',()=>['wielo',...P(.5,'minog')]],['wyd',1.4,'',()=>F('wydrzyk',I(2,3))],['bal',1.4,'',()=>['balwan',...P(.4,'minog')]],['pus',1.2,'',()=>['pustel']],['med',1.8,'',()=>['meduz',...P(.5,'minog','minog')]],['krab',1.6,'',()=>['krab',...P(.4,'wydrzyk')]]],
 [['syr',2.2,'',()=>['syrena',...P(.6,'minog','minog')]],['wielo',2,'',()=>['wielo','wielo',...P(.5,'wydrzyk')]],['pus',1.8,'',()=>['pustel',...P(.6,'pustel')]],['bal',1.8,'',()=>['balwan','balwan']],['minog',1.6,'',()=>F('minog',I(3,5))],['wyd',1.2,'',()=>F('wydrzyk',I(3,4))],['med',2.2,'',()=>['meduz','meduz',...P(.4,'syrena')]],['krab',2.2,'',()=>['krab',...P(.6,'krab'),...P(.4,'minog')]]],
 [['syr',1.8,'',()=>['syrena','syrena',...P(.4,'wielo')]],['wielo',2,'',()=>['wielo','wielo','pustel']],['bal',1.6,'',()=>['balwan','balwan','syrena']],['minog',1.4,'',()=>F('minog',I(4,6))],['pus',1.6,'',()=>['pustel','pustel','wydrzyk']],['med',2,'',()=>['meduz','meduz','minog','minog',...P(.4,'meduz')]],['krab',2,'',()=>['krab','krab',...P(.5,'wielo')]]]];
EL[3]=[null,[['mor',3,'',()=>['morsun',...P(.6,'minog','minog')]],['lat',2.2,'',()=>['latarnik',...P(.5,'wielo')]],['kot',2.8,'',()=>['kotw',...P(.6,'minog','minog')]]],[['lat',2.6,'',()=>['latarnik','syrena']],['mor',2.4,'',()=>['morsun','meduz']],['kot',2.6,'',()=>['kotw',one('krab','wielo')]]]];
C[4]=[[['mas',2.4,'',()=>F('maska',I(3,4))],['kus',2.2,'',()=>['kustosz',...P(.6,'maska')]],['ser',1.6,'',()=>['seraf','maska']],['kus2',1.6,'',()=>['kustosz','maska','maska']]],
 [['kus',2,'',()=>['kustosz','kustosz']],['ser',2.2,'',()=>['seraf','kustosz']],['mas',1.6,'',()=>['seraf',...F('maska',3)]],['ofa',1.6,'',()=>['ofan']],['ser2',1.4,'',()=>['seraf','seraf']]],
 [['kus',2,'',()=>['kustosz','kustosz','seraf']],['ser',2,'',()=>['seraf','seraf','maska','maska']],['ofa',2,'',()=>['ofan','kustosz']],['mas',1.4,'',()=>[...F('maska',4),'kustosz']],['ofa2',1.2,'',()=>['ofan','seraf']]]];
EL[4]=[null,[['ofa',3,'',()=>['ofan','maska','maska']],['kus',1,'',()=>['kustosz','kustosz','seraf']]],[['ofa',3,'',()=>['ofan','ofan']],['ser',1.4,'',()=>['seraf','seraf','ofan']]]];
C[5]=[[['kor',2.6,'',()=>F('korsarz',I(3,4))],['pro',1.8,'',()=>['korsarz','korsarz',...F('prochow',2)]],['dzi',1.8,'',()=>['dzialon','korsarz',...P(.5,'korsarz')]],['mac',1.5,'',()=>['macka','korsarz',...P(.5,'korsarz')]]],
 [['kor',2,'',()=>[...F('korsarz',3),'dzialon']],['pro',2,'',()=>[...F('prochow',3),'korsarz']],['dzi',2,'',()=>['dzialon','dzialon','korsarz']],['mac',2,'',()=>['macka','macka','korsarz']],['syr',1,'',()=>['syrena','korsarz','korsarz']]],
 [['kor',2,'',()=>[...F('korsarz',4),'dzialon']],['pro',1.8,'',()=>[...F('prochow',3),'dzialon']],['dzi',2,'',()=>['dzialon','dzialon','korsarz','korsarz']],['mac',2.2,'',()=>['macka','macka','dzialon']],['mor',1.2,'',()=>['morsun','korsarz','korsarz']]]];
EL[5]=[null,[['mac',2,'',()=>['macka','macka','macka']],['kot',1.6,'',()=>['kotw','korsarz','korsarz']]],[['kot',2,'',()=>['kotw','dzialon','korsarz']],['mac',2,'',()=>['macka','macka','macka','dzialon']]]];
export const theme=(m,r)=>TH[m][r?.th||0]||TH[m][0];
// n różnych obozów dla krainy; el = na którym miejscu stoi najsilniejszy
export const plan=(m,z,n,R,run,el=-1)=>{const w=theme(m,run).w,L=[...C[m][z]],o=[];for(let i=0;i<n;i++){const e=(Array.isArray(el)?el.includes(i):i===el)&&EL[m]?.[z],q=e?e[draw(e,w,R)]:null;if(q){o.push({fk:q[0],kind:q[2],n:3,mk:q[3]});continue}if(!L.length)L.push(...C[m][z]);const c=L.splice(draw(L,w,R),1)[0];o.push({fk:c[0],kind:c[2],n:3+(R()*3|0),mk:c[3]})}return o};
/* ---------- patrole i samotnicy ---------- */
const RO=[[[['imp',3,()=>['imp',...P(.6,'imp')]],['bandit',1.5,()=>['bandit']],['boar',1.5,()=>['boar']],['wolf',1.6,()=>['wolf',...P(.5,'wolf')]],['bat',1.4,()=>['bat','bat']],['spider',1,()=>['spider']]],
 [['skel',2.4,()=>['skel',one('skel',A)]],['spider',1.6,()=>['spider','spider']],['bandit',1.6,()=>['bandit',A]],['bloat',1.4,()=>['bloat','bloat']],['wolf',2,()=>F('wolf',I(2,3))],['bat',1.6,()=>F('bat',I(3,4))],['hound',1.6,()=>['hound','hound']],['halab',1.2,()=>['halab']],['strz',1,()=>['strzyga']],['drown',.8,()=>['drown','drown']],['dire',.3,()=>['dire']]],
 [['skel',1.6,()=>['skel',A]],['knight',1.6,()=>['knight']],['bloat',1.4,()=>['bloat','bloat']],['spider',1.4,()=>F('spider',3)],['cult',1.2,()=>['cultist','skel']],['strz',1.5,()=>['strzyga']],['drown',1.6,()=>['drown','drown']],['hound',1.6,()=>F('hound',3)],['halab',1.5,()=>['halab',A]],['wwolf',.9,()=>['wwolf']],['necro',.8,()=>['necro']],['kolos',.3,()=>['kolos']]]],
 [[['slime',2,()=>['slime',...P(.5,'slime')]],['gob',2.4,()=>['gob',one('gob','gobarch')]],['bear',1,()=>['bear']],['wolf',1.8,()=>['wolf','wolf']],['harp',.8,()=>['harpia']]],
 [['bear',1.4,()=>['bear']],['slime',1.6,()=>F('slime',3)],['gob',1.8,()=>['gob','gob','gobarch']],['drake',1,()=>['drake']],['wolf',2,()=>F('wolf',I(2,4))],['harp',1.7,()=>['harpia',...P(.4,'harpia')]],['wwolf',1,()=>['wwolf']],['slimeb',.8,()=>['slimeb']],['skel',1.1,()=>['halab',A]]],
 [['drake',1.8,()=>['drake']],['slimeb',1.2,()=>['slimeb']],['mino',1,()=>['mino']],['harp',1.6,()=>['harpia','harpia']],['dire',1.2,()=>['dire']],['wwolf',1.3,()=>['wwolf']],['skel',1.4,()=>['halab','skel',A]],['necro',1,()=>['necro','hound']],['kolos',.7,()=>['kolos']]]],
 [[['skel',2,()=>['skel',...P(.5,'skel')]],['spider',1.5,()=>['spider','spider']],['bat',1.8,()=>F('bat',3)],['hound',1.7,()=>['hound','hound']]],
 [['zjawa',2,()=>['zjawa']],['skel',1.5,()=>['skel',A]],['hound',1.8,()=>F('hound',3)],['halab',1.4,()=>['halab']],['necro',.8,()=>['necro']]],
 [['zjawa',2,()=>['zjawa','zjawa']],['knight',1.5,()=>['knight']],['halab',1.5,()=>['halab',A]],['cult',1.2,()=>['cultist']],['strz',1,()=>['strzyga']],['necro',1,()=>['necro']]]]];
RO[3]=[[['minog',2.4,()=>['minog','minog']],['wyd',2,()=>['wydrzyk',...P(.5,'wydrzyk')]],['wielo',1.4,()=>['wielo']],['bal',1.2,()=>['balwan']],['med',1.2,()=>['meduz']]],
 [['minog',1.6,()=>F('minog',I(2,4))],['syr',1.6,()=>['syrena']],['wielo',1.8,()=>['wielo','minog']],['pus',1.4,()=>['pustel']],['bal',1.4,()=>['balwan']],['wyd',1,()=>F('wydrzyk',3)],['med',1.4,()=>['meduz','minog']],['krab',1.3,()=>['krab']]],
 [['syr',1.8,()=>['syrena','minog']],['wielo',1.8,()=>['wielo','wielo']],['pus',1.4,()=>['pustel']],['bal',1.4,()=>['balwan','balwan']],['mor',.6,()=>['morsun']],['lat',.6,()=>['latarnik']],['kot',.6,()=>['kotw']],['krab',1.5,()=>['krab']],['med',1.5,()=>['meduz','meduz']]]];
RO[4]=[[['mas',2,()=>['maska','maska']],['kus',1,()=>['kustosz']]],[['mas',1.6,()=>F('maska',3)],['kus',1.4,()=>['kustosz','maska']],['ser',1.4,()=>['seraf']]],[['kus',1.6,()=>['kustosz','maska','maska']],['ser',1.6,()=>['seraf','maska']],['ofa',.8,()=>['ofan']]]];
RO[5]=[[['kor',2,()=>['korsarz','korsarz']],['pro',1.4,()=>['prochow']]],[['kor',2,()=>['korsarz','korsarz']],['pro',1.4,()=>['prochow','prochow']],['dzi',1,()=>['dzialon']]],[['kor',2,()=>['korsarz','korsarz','korsarz']],['pro',1.4,()=>['prochow','prochow']],['dzi',1.2,()=>['dzialon','korsarz']]]];
export const roamer=(m,z,run)=>{const L=RO[m][z];return L[draw(L,theme(m,run).w,Math.random)][2]()};
// czasem ktoś w obozie jest nie na swoim miejscu
const SW=[[['imp','wolf','bat'],['skel','hound','bat','spider','imp','bandit'],['skel','halab','hound','spider','drown','bloat']],[['gob','slime','wolf'],['gob','slime','wolf','gobarch'],['gob','slime','wolf','halab']],[['skel','hound','bat'],['skel','hound','zjawa','bat'],['zjawa','halab','hound','skel']],[['minog','wydrzyk'],['minog','wydrzyk','balwan'],['minog','meduz','pustel']],[['maska'],['maska','maska','seraf'],['maska','seraf','kustosz']],[['korsarz','prochow'],['korsarz','prochow','dzialon'],['korsarz','dzialon','prochow']]];
const LOW=new Set(['imp','skel','spider','slime','gob','wolf','hound','bat','bloat','boar','bandit','drown',A,'imparch','gobarch','minog','wydrzyk','maska','korsarz']);
export const crew=(m,c)=>{const L=c.mk?c.mk():{cv0:()=>one(['skel',A],['hound','hound'],['bat','bat','bat']),cv1:()=>one(['zjawa','skel'],['halab','skel'],['hound','hound','skel']),cv2:()=>one(['knight','zjawa'],['necro','skel'],['halab','halab'])}[c.kind]?.()||['skel','skel'];if(S.runs>1)for(let i=0;i<L.length;i++)if(i&&LOW.has(L[i])&&Math.random()<.20)L[i]=one(...SW[m][c.zone]);if(S.runs>3&&L.length<6&&Math.random()<.25)L.push(one(...SW[m][c.zone]));if(m===3&&S.diff&&!c.mk&&L.length<6&&Math.random()<[0,.5,.8][S.diff])L.push(one(...SW[3][c.zone]));if(m===4&&L.length<5&&Math.random()<[.35,.6,.9][S.diff])L.push(one(...SW[4][c.zone]));if(m===5&&L.length<5&&Math.random()<[.2,.5,.8][S.diff])L.push(one(...SW[5][c.zone]));return L};
/* ---------- zasadzki: czekają pod ziemią, w wodzie albo pod sklepieniem ---------- */
export const ambushes=(m,l,run)=>{const o=[],w=theme(m,run).w,ok=S.runs>1;
  if(m===0&&S.runs>0)for(const p of l.ponds)if(p.r>4.5&&Math.random()<(w.drown?.9:.42)){const z=l.pathAt(p.x,p.z)[1],zn=z<.35?0:z<.68?1:2;o.push({x:p.x,z:p.z,r:p.r+2.6,zn,wt:p.r,k:F('drown',zn?I(1,w.drown?4:2):1)})}
  if(!ok)return o;const n=m===2?I(2,4):I(3,6)+(w.skel?2:0);for(let i=0;i<n;i++){const u=.30+Math.random()*.60,zn=u<.35?0:u<.68?1:2,p=l.pt(Math.round(u*150));if(l.camps.some(c=>Math.hypot(c.x-p.x,c.z-p.z)<(m===2?10:15))||(l.fires2||[]).some(f=>f&&Math.hypot(f.x-p.x,f.z-p.z)<(m===2?9:15))||o.some(a=>Math.hypot(a.x-p.x,a.z-p.z)<16))continue;
    o.push({x:p.x+rnd(-1.5,1.5),z:p.z+rnd(-1.5,1.5),r:5.2,zn,k:m===5?F('korsarz',I(2,3)):m===4?F('maska',I(2,4)):m===3?F('minog',I(2,4)):m===1?F(one('skel','hound'),I(2,3)):one(F('skel',I(2,3)),F('hound',I(2,4)),[...F('skel',I(1,2)),A])})}return o};
export const spots=(a,P)=>{const w=a.wt?Math.atan2(P.x-a.x,P.z-a.z):rnd(TAU);return a.k.map((k,i)=>{const n=a.k.length,q=a.wt?w+(i-(n-1)/2)*.42:w+i/n*TAU,r=a.wt?a.wt*.80:2.4+rnd(1);return a.wt?{k,x:a.x+Math.sin(q)*r,z:a.z+Math.cos(q)*r}:{k,x:P.x+Math.sin(q)*r,z:P.z+Math.cos(q)*r}})};
// strażnicy kręgów pieczęci
export const guards=(m,z,run)=>{const w=theme(m,run).w,T=[[[['bandit','bandit',A],['wolf','wolf','wolf'],['imp','imp','skel']],[['knight','skel','skel',A],['strzyga','bat','bat'],['necro','halab'],['dire','wolf']],[['troll','cultist','knight'],['kolos','halab',A],['leszy','wwolf'],['necro','necro','halab']]],
 [[['gob','gob','gobarch','bear'],['wolf','wolf','wolf','wolf'],['harpia','gob','gob']],[['mino','slime','slime'],['wwolf','wolf','wolf'],['harpia','harpia','drake'],['leszy','gob']],[['golem','drake'],['kolos','halab','halab'],['mino','wwolf'],['dire','harpia','harpia']]],
 [[['skel','skel',A,'zjawa'],['hound','hound','hound','hound'],['halab','halab',A]],[['grab','zjawa','zjawa'],['necro','halab','hound','hound'],['kolos',A,A]],[['grab','knight','zjawa','zjawa'],['kolos','necro','halab'],['strzyga','strzyga','knight']]],
 [[['minog','minog','minog','wydrzyk'],['wielo','minog','minog'],['balwan','wydrzyk','wydrzyk'],['krab','minog','minog']],[['syrena','wielo','minog'],['pustel','pustel','minog'],['morsun','minog'],['kotw','minog','minog'],['meduz','meduz','krab']],[['latarnik','syrena'],['morsun','balwan','balwan'],['syrena','syrena','wielo'],['kotw','krab'],['meduz','meduz','meduz','syrena']]],
 [[['kustosz','maska','maska','maska'],['seraf','kustosz']],[['kustosz','kustosz','seraf'],['ofan','maska','maska']],[['ofan','kustosz','seraf'],['kustosz','kustosz','seraf','seraf']]],
 [[['korsarz','korsarz','dzialon']],[['dzialon','korsarz','korsarz','prochow']],[['dzialon','dzialon','korsarz','korsarz']]]][m][z];return[...one(...T)]};

/* ---------- obrazki: portrety potworów i widoki krain ---------- */
const PK='imp bandit boar wolf bat drown skel shroom bloat spider cultist skarch hound halab necro strzyga troll knight leszy dire kolos wwolf gob slime slimeb bear drake harpia mino golem king zjawa grab mimic hog kowal lich'.split(' '),PA={imparch:'imp',gobarch:'gob',piglet:'boar'};
const PK6='korsarz dzialon prochow macka kapitan adm'.split(' ');const PK3='maska kustosz seraf ofan stroz bog'.split(' ');const PK2='minog wielo pustel syrena balwan wydrzyk morsun latarnik marz meduz krab kotw wegorz wrak zabn'.split(' ');export const face=(k,o='',t='')=>{const n6=PK6.indexOf(k);if(n6>=0)return`<i class="fc ${o}" role="img" aria-label="${t}" title="${t}" style="background-image:url(tex/port6.webp);background-size:600% 100%;background-position:${n6*20}% 0"></i>`;const n3=PK3.indexOf(k);if(n3>=0)return`<i class="fc ${o}" role="img" aria-label="${t}" title="${t}" style="background-image:url(tex/port5.webp);background-size:600% 100%;background-position:${n3*20}% 0"></i>`;const n=PK2.indexOf(k);if(n>=0)return`<i class="fc ${o}" role="img" aria-label="${t}" title="${t}" style="background-image:url(tex/port4.webp);background-size:1500% 100%;background-position:${n*100/14}% 0"></i>`;const i=PK.indexOf(PA[k]||k);return i<0?'':`<i class="fc ${o}" role="img" aria-label="${t}" title="${t}" style="background-position:${i%10*100/9}% ${(i/10|0)*100/3}%"></i>`};
export const view=(m,v)=>m===5?`background-image:url(tex/bitwa.webp);background-size:cover;background-position:50% 45%`:m===4?`background-image:url(tex/niebo.webp);background-size:cover;background-position:50% 40%`:m===3?`background-image:url(tex/maps4.webp);background-size:500% 100%;background-position:${v*25}% 0`:`background-image:url(tex/maps.webp);background-size:500% 300%;background-position:${v*25}% ${m*50}%`;
// mieszkańcy krain w kolejności od wejścia do bossa
export const WHO=[['imp','bandit','boar','wolf','bat','skel','skarch','hound','shroom','bloat','spider','drown','cultist','halab','necro','strzyga','knight','troll','leszy','dire','kolos','wwolf','mimic'],['gob','slime','bear','wolf','harpia','slimeb','drake','wwolf','halab','skel','necro','mino','leszy','dire','kolos','golem','mimic'],['skel','skarch','spider','hound','bat','halab','zjawa','necro','cultist','knight','grab','strzyga','kolos','mimic'],['minog','wydrzyk','wielo','balwan','pustel','meduz','krab','syrena','morsun','latarnik','kotw','wegorz','wrak','zabn','mimic'],['maska','kustosz','seraf','ofan','stroz','mimic'],['korsarz','prochow','dzialon','macka','kapitan','syrena','kotw','morsun','mimic']];
export const BOS=[[['hog','Grumhog',()=>S.bossKills]],[['king','Asterion',()=>S.bossM],['kowal','Morgran',()=>S.boss2]],[['lich','Welmir',()=>S.boss3]],[['marz','Marzanna',()=>S.boss4]],[['bog','Czarnobóg',()=>S.boss5]],[['adm','Admirał',()=>S.boss6]]];
