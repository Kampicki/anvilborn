export const TIERS=[
 {n:'Złom',ad:'ze złomu',c:0x7a6a5e,c2:0x453831,trim:0x6a4a38,m:[.66,.7,0],mt:[.8,.4,0],mul:1},
 {n:'Brąz',ad:'z brązu',c:0x9a6a3a,c2:0x5a3a20,trim:0xc49a56,m:[.34,.92,0],mt:[.55,.5,0],mul:1.45},
 {n:'Stal',ad:'ze stali',c:0x9a9ea4,c2:0x4e5157,trim:0xa8894e,m:[.28,.96,0],mt:[.32,.9,0],mul:2.05},
 {n:'Srebro',ad:'ze srebra',c:0xc9ced8,c2:0x6d7486,trim:0x8fa6cf,m:[.2,.97,0],mt:[.35,.3,.25],mul:2.9},
 {n:'Żarostal',ad:'z żarostali',c:0x5a5254,c2:0x2e2829,trim:0xff5a14,m:[.3,.9,0],mt:[.4,0,2.2],mul:4},
 // materiały warsztatowe: bez ognia i kowadła. sta = kondycja za każdą część, mag = siła magii
 {n:'Szmaty',ad:'ze szmat',c:0x8a7658,c2:0x51432f,trim:0x7a3326,m:[.95,0,0],mt:[.95,0,0],mul:.5,soft:1,sta:4},
 {n:'Skóra',ad:'ze skóry',c:0x7a4e2c,c2:0x3a2415,trim:0x8a6a3a,m:[.6,0,0],mt:[.4,.8,0],mul:.85,soft:1,sta:2},
 {n:'Pikowane płótno',ad:'pikowane',c:0x8d8a78,c2:0x4d2622,trim:0xa08a52,m:[.95,0,0],mt:[.4,.8,0],mul:1.5,soft:1,sta:6},
 {n:'Runiczne płótno',ad:'runiczne',c:0x4a5a94,c2:0x171b30,trim:0x8fb4ff,m:[.95,0,0],mt:[.3,0,2],mul:2.5,soft:1,sta:8,mag:.06},
 {n:'Drewno',ad:'z drewna',c:0x7d5a3a,c2:0x4a3322,trim:0x6b5b45,m:[.85,0,0],mt:[.9,0,0],mul:.8,soft:1},
 // akt drugi: metale z Zamarzniętego Morza dostają numery od 10, bo stare zapisy trzymają numer materiału
 {n:'Lodostal',ad:'z lodostali',c:0x9fd4e2,c2:0x3f6f86,trim:0xd8f6ff,m:[.16,.92,0],mt:[.25,.4,.5],mul:5.4},
 {n:'Bursztynostal',ad:'z bursztynostali',c:0xc07a28,c2:0x4a2e18,trim:0xffc258,m:[.26,.94,0],mt:[.2,.1,1.6],mul:7.2},
 {n:'Żaglowe płótno',ad:'żaglowe',c:0xc9bfa6,c2:0x274a5c,trim:0xe0a040,m:[.92,0,0],mt:[.4,.7,0],mul:3.5,soft:1,sta:10,mag:.09}];
// metale po kolei, od najsłabszego; rk = miejsce metalu w tej kolejce
export const METALS=[0,1,2,3,4,10,11],isMetal=t=>METALS.includes(t),rk=t=>METALS.indexOf(t),mtl=r=>METALS[Math.max(0,Math.min(METALS.length-1,r|0))];
// najlepszy metal, jaki daje kraina
export const topRk=m=>m>2?6:4;
// ile kruszcu idzie na sztabkę; bursztyn trzeba wlać w gotową lodostal
const PERB={2:4,3:4,4:5,10:6,11:5};export const smeltC=t=>({['ore'+t]:PERB[t]||3,...(t===11?{ing10:1}:{}),coal:1});
// następnego metalu Alaryk uczy dopiero, gdy wykujesz trzy rzeczy z poprzedniego
export const FKN=3,fkLeft=f=>f<2?0:Math.max(0,FKN-(S.fk?.[mtl(f-1)]||0));
export const ORD=[9,5,6,7,8,12,0,1,2,3,4,10,11];
export const MATS={
 ore0:{n:'Złom',tier:0,d:'Zardzewiałe resztki. Topi się w byle piecu.'},ore1:{n:'Ruda miedzi',tier:1,d:'Czerwonawe żyły w szarym kamieniu.'},ore2:{n:'Ruda żelaza',tier:2,d:'Ciężka i uczciwa.'},ore3:{n:'Ruda srebra',tier:3,d:'Zimna nawet przy ogniu.'},ore4:{n:'Żarokruszec',tier:4,d:'Tli się od środka.'},ore10:{n:'Zimnoruda',tier:10,d:'Parzy mrozem przez rękawice.'},ore11:{n:'Bursztyn',tier:11,d:'Ciepły, choć leżał pod lodem.'},
 ing0:{n:'Sztabka złomu',tier:0},ing1:{n:'Sztabka brązu',tier:1},ing2:{n:'Sztabka stali',tier:2},ing3:{n:'Sztabka srebra',tier:3},ing4:{n:'Sztabka żarostali',tier:4},ing10:{n:'Sztabka lodostali',tier:10},ing11:{n:'Sztabka bursztynostali',tier:11},
 coal:{n:'Węgiel',d:'Bez niego nic nie stopisz.'},hide:{n:'Skóra',d:'Paski, rękojeści, podszewki.'},bone:{n:'Kość',d:'Okładziny i nity.'},fang:{n:'Kieł',d:'Z dzików. Do lepszych rzeczy.'},heart:{n:'Serce bestii',d:'Wciąż bije. Mają je tylko najwięksi.'},scale:{n:'Żużlowa stal',d:'Z paleniska Morgrana. Nigdy do końca nie stygnie.'},
 wood:{n:'Drewno',d:'Z powalonych pni w dolinie.'},rag:{n:'Szmaty',d:'Chochliki noszą ich całe tobołki.'},shard:{n:'Odłamek mocy',d:'Nuci, kiedy trzymasz go przy uchu.'},feed:{n:'Pasza',d:'Zwierzęta rosną na niej w siłę.'},
 seal:{n:'Focza skóra',d:'Nie przepuszcza wody ani mrozu.'},oil:{n:'Tran',d:'Pali się jasno nawet na lodzie.'},feather:{n:'Pióro wydrzyka',d:'Lekkie jak wiatr nad krą.'},fscale:{n:'Łuska syreny',d:'Twarda i zimna, mieni się jak zorza.'},iheart:{n:'Serce Lodu',d:'Bije raz na minutę.'},
 dubl:{n:'Dublony',d:'Topielcy z Morza Bitew trzymają je w kieszeniach do dziś.'},proch:{n:'Beczułka prochu',d:'Sucha, choć leżała na dnie. Mają ją prochowcy i działowi.'},krak:{n:'Oko krakena',d:'Zostaje po bitwie z Admirałem. Nadal mruga.'}};
/* runy bojowe: do dwóch w jednej broni (od stali w górę), wkuwane na kowadle, dają się wyjąć */
export const RUNES={
 rn_fire:{n:'Runa Żaru',c:0xff6a1a,d:'Mocny cios puszcza po ziemi falę ognia.',dr:'Każdy pocisk podpala.'},rn_storm:{n:'Runa Burzy',c:0x7ab4ff,d:'Co czwarte trafienie ściąga piorun, który przeskakuje na trzech wrogów.'},
 rn_frost:{n:'Runa Mrozu',c:0x9ae4ff,d:'Trafienia spowalniają, a trzecie z rzędu zamraża. Bossów tylko spowalnia.'},rn_blood:{n:'Runa Krwi',c:0xff2a2a,d:'Zabicie oddaje 2% życia, a dobicie 5%.'},
 rn_ghost:{n:'Runa Cienia',c:0xb48aff,d:'Cios zadany tuż po uniku bije o połowę mocniej.'},rn_quake:{n:'Runa Wstrząsu',c:0xd8a860,d:'Mocny cios rozchodzi się po ziemi i przewraca wrogów dookoła.'}};
for(const k in RUNES)MATS[k]={n:RUNES[k].n,d:RUNES[k].d,rune:1};
export const slots=i=>TYPES[i.type].dmg?rk(i.tier)>=2?2:1:0;
/* trofea na ścianie kuźni */
export const TROPHY=[{k:'hog',n:'Głowa Grumhoga',need:'bossKills',b:'+15 życia'},{k:'king',n:'Głowa Asteriona',need:'bossM',b:'+6% obrażeń',s:1.35},{k:'kowal',n:'Hełm Morgrana',need:'boss2',b:'+20 pancerza',s:1.45},{k:'lich',n:'Czaszka Welmira',need:'boss3',b:'+15% obrażeń od dobić i +10 kondycji',s:.9},{k:'marz',n:'Maska Marzanny',need:'boss4',b:'+25 życia i +8% siły magii',s:1},{k:'bog',n:'Maska Czarnoboga',need:'boss5',b:'+10% obrażeń i +30 życia',s:1},{k:'adm',n:'Kapelusz Admirała',need:'boss6',b:'+25 pancerza i +10 kondycji',s:1}];
export const SLOTS={weapon:'Broń',shield:'Tarcza',helm:'Hełm',chest:'Zbroja',hands:'Rękawice',boots:'Buty',cape:'Płaszcz'};
// czas ciosu, zasięg, obuch (łamanie postawy), koszt kondycji
export const TYPES={
 tool:{slot:'weapon',n:'Młotek kowalski',dmg:8,spd:1.05,reach:1.75,poise:10,sta:11,hid:1},
 sword:{slot:'weapon',n:'Miecz',dmg:13,spd:1.1,reach:2.15,poise:12,sta:12,learn:1,cost:{ing:3,hide:1},d:'Szybki i równy. Dobry na początek.'},
 mace:{slot:'weapon',n:'Buława',dmg:15,spd:1,reach:1.95,poise:22,sta:13,cost:{ing:4,wood:1,hide:1},d:'Prosta i twarda. Dobrze łamie postawę.'},
 dagger:{slot:'weapon',n:'Sztylet',dmg:8.5,spd:1.6,reach:1.7,poise:6,sta:7,crit:.2,learn:1,cost:{ing:2,hide:1},d:'Najszybszy. Co piąty cios trafia krytycznie.'},
 axe:{slot:'weapon',n:'Topór',dmg:16,spd:.94,reach:2,poise:18,sta:15,bleed:.35,learn:1,cost:{ing:3,hide:1,wood:1},d:'Rozcina głęboko, wróg krwawi.'},
 spear:{slot:'weapon',n:'Włócznia',dmg:14,spd:1.02,reach:2.95,poise:13,sta:13,learn:1,cost:{ing:2,wood:4,hide:1},d:'Kłuje z daleka, zanim wróg podejdzie.'},
 hammer:{slot:'weapon',n:'Młot bojowy',dmg:21,spd:.76,reach:2.15,poise:38,sta:20,two:1,learn:1,cost:{ing:5,hide:2},d:'Wolny. Łamie postawę jak nic innego.'},
 great:{slot:'weapon',n:'Dwuręczniak',dmg:22,spd:.8,reach:2.75,poise:26,sta:19,two:1,learn:1,cost:{ing:6,hide:2,bone:2},d:'Szeroki zamach, kosi całe grupy.'},
 halberd:{slot:'weapon',n:'Halabarda',dmg:21,spd:.8,reach:3.2,poise:28,sta:19,two:1,learn:1,cost:{ing:4,wood:5,hide:2},d:'Pchnięcie, zamach i cios z góry. Trzyma wszystkich na dystans.'},
 saber:{slot:'weapon',n:'Szabla',dmg:14.5,spd:1.18,reach:2.15,poise:11,sta:10,bleed:.28,crit:.12,learn:1,cost:{ing:3,hide:1},d:'Lekka i zakrzywiona. Tnie szybko, a wróg krwawi.'},
 rapier:{slot:'weapon',n:'Rapier',dmg:13.5,spd:1.28,reach:2.6,poise:8,sta:8,crit:.24,learn:1,cost:{ing:3,hide:1},d:'Same pchnięcia. Z daleka, szybko i prosto w szparę zbroi.'},
 gaxe:{slot:'weapon',n:'Topór dwuręczny',dmg:27,spd:.80,reach:2.6,poise:36,sta:20,two:1,bleed:.4,learn:1,cost:{ing:6,wood:4},d:'Dwa ostrza i ciężar. Jedno trafienie zmienia plany wroga.'},
 scythe:{slot:'weapon',n:'Kosa',dmg:19,spd:.88,reach:2.75,poise:15,sta:16,two:1,bleed:.5,learn:1,cost:{ing:4,wood:4,bone:2},d:'Tnie bardzo szeroko, a rany nie chcą się zamknąć.'},
 bow:{slot:'weapon',n:'Łuk',dmg:23,spd:1,reach:1.6,poise:12,sta:11,two:1,rng:'bow',learn:1,cost:{ing:1,wood:6,hide:2},d:'Przytrzymaj, naciągnij, puść. Pełny naciąg bije najmocniej.'},
 wand:{slot:'weapon',n:'Różdżka',dmg:12,spd:1.15,reach:1.6,poise:8,sta:9,rng:'wand',learn:1,cost:{ing:1,shard:3,bone:1},d:'Szybkie pociski, które same skręcają do celu.'},
 staff:{slot:'weapon',n:'Kostur',dmg:26,spd:.8,reach:1.8,poise:24,sta:20,two:1,rng:'staff',learn:1,cost:{ing:2,wood:4,shard:4},d:'Kula ognia, która wybucha i rani wszystkich dookoła.'},
 cleaver:{slot:'weapon',n:'Tasak Wieprza',dmg:27,spd:.84,reach:2.45,poise:32,sta:18,bleed:.6,two:1,cost:{ing:6,fang:6,heart:1},need:'boss',d:'Przekuty z tasaka bossa. Rzeźnicze krwawienie.'},
 wyrm:{slot:'weapon',n:'Młot Morgrana',dmg:26,spd:.94,reach:2.65,poise:27,sta:17,two:1,burn:1,cost:{ing:6,scale:4,fang:5,heart:1},need:'dragon',d:'Młot ostatniego kowala, przekuty na twoją miarę. Każde trafienie podpala.'},
 kord:{slot:'weapon',n:'Kordelas',dmg:15.5,spd:1.14,reach:2.1,poise:16,sta:11,bleed:.2,crit:.1,learn:1,cost:{ing:3,hide:1,dubl:3},d:'Broń abordażowa z koszem na dłoń. Mocny cios to doskok i dwa cięcia naraz.'},
 harp:{slot:'weapon',n:'Harpun',dmg:16,spd:1,reach:2.95,poise:17,sta:13,bleed:.25,learn:1,cost:{ing:3,wood:4,rag:3,dubl:3},d:'Mocnym ciosem rzucasz go na linie. Trafiony wróg przylatuje do ciebie.'},
 pist:{slot:'weapon',n:'Pistolet skałkowy',dmg:37,spd:1,reach:1.6,poise:26,sta:15,rng:'gun',learn:1,cost:{ing:2,wood:2,proch:5,dubl:4},d:'Huk, dym i jedna kula. Mocny strzał sypie śrutem z bliska. Potem trzeba nabić.'},
 kotw:{slot:'weapon',n:'Kotwica Admirała',dmg:31,spd:.82,reach:2.75,poise:42,sta:19,two:1,cost:{ing:7,dubl:8,krak:1,heart:1},need:'adm',d:'Mocny cios wypuszcza falę morza, która przewraca wszystko po drodze.'},
 shield:{slot:'shield',n:'Tarcza',def:5,learn:1,cost:{ing:3,hide:1},d:'Blok zatrzymuje prawie wszystko, dopóki masz kondycję.'},
 helm:{slot:'helm',n:'Hełm',def:7,cost:{ing:2,hide:1},d:'Głowa się jeszcze przyda.'},
 chest:{slot:'chest',n:'Zbroja',def:14,cost:{ing:5,hide:2},d:'Najwięcej ochrony. Zakrywa fartuch.'},
 hands:{slot:'hands',n:'Rękawice',def:4,cost:{ing:2,hide:1},d:'Pewniejszy chwyt.'},
 boots:{slot:'boots',n:'Buty',def:5,cost:{ing:2,hide:1},d:'Okute, na błoto.'},
 cape:{slot:'cape',n:'Płaszcz',def:4,cost:{rag:4},softOnly:1,d:'Grzeje, zasłania plecy i ładnie faluje.'}};
// co powstaje na warsztacie: typ -> tworzywo -> koszt
export const SOFT={12:{helm:{rag:8,seal:2,shard:2},chest:{rag:15,seal:4,shard:5},hands:{rag:6,seal:1,shard:1},boots:{rag:6,seal:2,shard:2},cape:{rag:10,seal:2,shard:3}},9:{mace:{wood:3},sword:{wood:4,rag:1},dagger:{wood:2,rag:1},spear:{wood:5,rag:1},shield:{wood:5,hide:1},bow:{wood:7,hide:1,rag:2},wand:{wood:2,bone:1,shard:2},staff:{wood:5,rag:2,shard:3}},
 5:{helm:{rag:3},chest:{rag:6},hands:{rag:2},boots:{rag:2},cape:{rag:4}},6:{helm:{hide:2,rag:1},chest:{hide:5,rag:2},hands:{hide:2,rag:1},boots:{hide:3,rag:1},cape:{hide:4,rag:2}},
 7:{helm:{rag:6,hide:1},chest:{rag:12,hide:3},hands:{rag:4,hide:1},boots:{rag:5,hide:1},cape:{rag:9,hide:1}},8:{helm:{rag:7,shard:2},chest:{rag:13,shard:5},hands:{rag:5,shard:1},boots:{rag:5,shard:2},cape:{rag:9,shard:3}}};
const NAME={12:{helm:'Żaglowy kaptur',chest:'Żaglowa szata',hands:'Żaglowe rękawice',boots:'Żaglowe trzewiki',cape:'Żaglowa peleryna'},9:{mace:'Pałka',sword:'Drewniany miecz',dagger:'Drewniany kolec',spear:'Zaostrzony kij',shield:'Drewniana tarcza',bow:'Łuk z gałęzi',wand:'Różdżka z gałęzi',staff:'Kostur wędrowca'},
 5:{helm:'Szmaciany kaptur',chest:'Szmaciany kaftan',hands:'Owijki na dłonie',boots:'Onuce',cape:'Łachman'},6:{helm:'Skórzana czapka',chest:'Skórzany kubrak',hands:'Skórzane rękawice',boots:'Skórzane buty',cape:'Futrzana opończa'},
 7:{helm:'Pikowany kapalin',chest:'Przeszywanica',hands:'Pikowane rękawice',boots:'Pikowane nogawice',cape:'Wełniany płaszcz'},8:{helm:'Runiczny kaptur',chest:'Runiczna szata',hands:'Runiczne owijki',boots:'Runiczne onuce',cape:'Runiczna peleryna'}};
/* rozbudowa kuźni: s = iskry, c = materiał */
export const ROOMS={
 hearth:{n:'Palenisko i kowadło',d:'Rozpalisz piec i zaczniesz kuć metal. Od tego zaczyna się prawdziwa kuźnia.',c:{wood:8,ore0:6,coal:3},s:10},
 sage:{n:'Izba uczonego',d:'Zamieszka tu Alaryk. Nauczy cię lepszych materiałów, nowych ruchów i nowych broni.',c:{wood:10,rag:8},s:20},
 yard:{n:'Sala ćwiczeń',d:'Kukły, strzelnica i sparingi: zawalczysz tu z każdym stworem, którego już pokonałeś, bez utraty łupu.',c:{wood:12,rag:6},s:25},
 loom:{n:'Pracownia krawiecka',d:'Krosno i manekiny. Uszyjesz tu pikowane ubrania, a każde ubranie wychodzi lepszej jakości.',c:{wood:14,hide:6,ore1:4},s:70},
 rune:{n:'Komnata run',d:'Krąg, w którym za odłamki mocy nadasz rzeczom właściwości.',c:{wood:10,ore2:5,shard:6},s:140},
 // hub 1: Kuźnia pod Stępką
 kociol:{hub:1,n:'Kocioł Bursztynu',d:'Topisz tu bursztyn i wlewasz go w rowek na ostrzu. Broń świeci i dostaje jedną cechę na zawsze.',c:{wood:20,ing4:2,oil:3},s:160},
 zagl:{hub:1,n:'Żaglownia',d:'Szyjesz tu ubrania z żaglowego płótna i każde wychodzi lepszej jakości.',c:{wood:24,rag:20,seal:3},s:220},
 galion:{hub:1,n:'Galion',d:'Drewniana syrena z dziobu. Wyrzeźbisz w niej nowe runy: Przypływu, Soli i Zorzy.',c:{wood:16,shard:12,ing10:2},s:320}};
/* budynki w grodzie: l = kolejne poziomy */
export const OUT={
 stable:{n:'Stajnia',d:'Dom dla oswojonych zwierząt. Bez niej utrzymasz tylko jedno.',l:[{d:'Miejsce dla 3 zwierząt',c:{wood:12,hide:4},s:25},{d:'Miejsce dla 5 zwierząt, są o 25% silniejsze',c:{wood:20,ing1:4,hide:8},s:90},{d:'Miejsce dla 8 zwierząt, są o 50% silniejsze',c:{wood:30,ing2:6,shard:4},s:220}]},
 pen:{n:'Zagroda',d:'Kury i świnie. Po każdej wyprawie czeka tu pasza.',l:[{d:'2 pasze po każdej wyprawie i pierwsza kura',c:{wood:8,rag:4},s:15},{d:'4 pasze po każdej wyprawie',c:{wood:16,hide:4},s:60},{d:'7 pasz po każdej wyprawie',c:{wood:24,ing2:3},s:150}]},
 herb:{n:'Ogród zielarki',d:'Z tych ziół robi się nalewkę.',l:[{d:'+1 łyk nalewki',c:{wood:8,bone:3,rag:4},s:35},{d:'+2 łyki nalewki',c:{wood:18,shard:4,ing1:3},s:130}]},
 watch:{n:'Strażnica',d:'Zwiadowca wypatruje okolicę, zanim ruszysz.',l:[{d:'Pierwsza kraina każdej mapy jest od razu odkryta',c:{wood:16,ore1:3},s:45},{d:'Wszystkie miejsca na mapie są od razu widoczne',c:{wood:28,ing2:4,coal:6},s:160}]},
 pal:{n:'Częstokół',d:'Mocniejsze wały ściągają osadników, a ci płacą za ochronę.',l:[{d:'+10% iskier z każdej wyprawy',c:{wood:20,ore0:6},s:30},{d:'+20% iskier i wieże przy bramie',c:{wood:34,ing1:6},s:110},{d:'+30% iskier, kamienny fundament i cztery wieże',c:{wood:48,ing2:8,coal:8},s:260}]},
 // hub 1: wraki wyciągane z lodu kołowrotem
 lat:{hub:1,n:'Latarnia',d:'Jej światło widać z daleka, a z góry widać całe morze.',l:[{d:'Pierwsza strefa morza jest od razu odkryta',c:{wood:20,oil:3},s:60},{d:'Widać od razu wszystkie przeręble',c:{wood:30,ing4:2,oil:5},s:180},{d:'Wszystkie miejsca na morzu są od razu widoczne',c:{wood:40,ing10:3,oil:8},s:420}]},
 wedz:{hub:1,n:'Wędzarnia',d:'Ryby spod lodu. Przed wyprawą zjesz coś ciepłego.',l:[{d:'+15 życia na każdą wyprawę',c:{wood:18,seal:2},s:60},{d:'+30 życia i +10 kondycji na każdą wyprawę',c:{wood:28,seal:4,coal:8},s:180},{d:'+45 życia i +20 kondycji na każdą wyprawę',c:{wood:38,ing10:3,seal:6},s:420}]},
 foki:{hub:1,n:'Zagroda fok',d:'Foki lubią ciebie, a cień pod lodem lubi ryby, które im przynosisz.',l:[{d:'Sanie z przynętą są lżejsze o jedną czwartą',c:{wood:18,feed:6},s:60},{d:'Sanie są lżejsze o połowę',c:{wood:26,feed:12,oil:3},s:180},{d:'Cień ugryzie bossa o jeden raz więcej',c:{wood:36,feed:18,oil:6},s:420}]},
 przyst:{hub:1,n:'Przystań',d:'Tu cumuje bojer, żaglówka na płozach.',l:[{d:'Bojer czeka na początku każdej wyprawy na morze',c:{wood:24,rag:12},s:60},{d:'Bojer pływa o 25% szybciej',c:{wood:32,rag:18,ing4:2},s:180},{d:'Kuty dziób: bojer rani o połowę mocniej',c:{wood:40,ing10:4},s:420}]}};
export const outN=k=>S.out?.[k]||0;
// którego bossa trzeba pokonać, żeby odblokować broń
export const BOSSES=['Grumhoga','Asteriona','Morgrana','Welmira','Marzannę','Czarnoboga','Admirała'];export const bossN=n=>[S.bossKills,S.bossM,S.boss2,S.boss3,S.boss4,S.boss5,S.boss6][n-1]||0,bossOk=n=>!n||bossN(n)>0;
/* fachy: co kowal umie od początku. Reszty uczy Alaryk, część dopiero po bossach */
export const PATHS={
 war:{n:'Płatnerz',set:'ryc',s:'Miecze, topory i kute zbroje',d:'Stajesz blisko i przyjmujesz ciosy na blachę.',k:['sword','axe','plate'],w:'sword',p:'Zbroje chronią o 12% lepiej',m:{wood:6,rag:9,hide:2,ore0:2},l:['shield','saber','spear','great']},
 bow:{n:'Łuczarz',set:'trp',s:'Łuki, sztylety i skórzane zbroje',d:'Bijesz z daleka, a w zwarciu ratuje cię sztylet i lekki krok.',k:['bow','dagger','leather'],w:'bow',p:'Strzały biją o 12% mocniej, uniki są o 15% tańsze',m:{wood:8,rag:7,hide:5},l:['spear','cloth','sword','shield']},
 mag:{n:'Zaklinacz',set:'gwi',s:'Różdżki i szaty z runicznego płótna',d:'Pociski same szukają celu, za to szata nie zatrzyma topora.',k:['wand','cloth','runic'],w:'wand',p:'+12% siły magii i +10 kondycji',m:{wood:6,rag:11,bone:2,shard:3},l:['staff','leather','dagger','shield']}};
const OLDK=['sword','axe','dagger','spear','shield','plate','leather','cloth'];
/* wzory zbroi: fam m = blacha, s = skóra i płótno; b = po którym bossie; cl: 1 zakryta twarz, 2 bez brody; sh = kolor koszuli */
export const DYES=[{n:'Czerwień',c:0x7a1a16,e:0x3a1512},{n:'Granat',c:0x22305c,e:0x141a30},{n:'Zieleń',c:0x35472a,e:0x1c2618},{n:'Czerń',c:0x24242a,e:0x141316},{n:'Ochra',c:0x8a6226,e:0x3e2a16},{n:'Fiolet',c:0x46285a,e:0x20142e},{n:'Kość',c:0xa89a7c,e:0x5a4e3c},{n:'Rdza',c:0x74391c,e:0x34201a},{n:'Turkus',c:0x1f5254,e:0x122a2e},{n:'Popiół',c:0x5a5854,e:0x2c2a2a}];
export const SETS={
 ryc:{n:'Rycerz Popiołu',fam:'m',d:0,cl:1,ch:1,sh:0x8a8c92,o:'war',s:40,b3:'+10% pancerza',e:{def:.10}},
 byk:{n:'Zbroja Asteriona',fam:'m',d:0,sh:0x6a4a30,b:2,b3:'+20 życia',e:{hp:20}},
 mor:{n:'Zbroja Morgrana',fam:'m',d:7,cl:1,sh:0x2a1c14,b:3,b3:'+6% obrażeń',e:{dmg:.06}},
 wel:{n:'Zbroja Welmira',fam:'m',d:3,cl:1,sh:0x1c1a1c,b:4,b3:'+18 kondycji',e:{sta:18}},
 trp:{n:'Strój Tropiciela',fam:'s',d:2,cl:2,sh:0x2a3020,o:'bow',s:35,b3:'+4% szybkości',e:{spd:.04}},
 dzk:{n:'Skóra Dzika',fam:'s',d:7,sh:0x4a3020,b:1,b3:'+15 życia',e:{hp:15}},
 kru:{n:'Strój Kruka',fam:'s',d:3,cl:1,sh:0x17110e,s:55,b3:'+6% obrażeń',e:{dmg:.06}},
 adm:{n:'Mundur Admirała',fam:'m',d:1,sh:0x8a8c92,ch:1,b:7,b3:'+6% obrażeń i +12 kondycji',e:{dmg:.06,sta:12}},
 gwi:{n:'Szata Gwiazd',fam:'s',d:1,sh:0x14142a,o:'mag',s:50,b3:'+10% siły magii',e:{mag:.10}}};
const SNM={"ryc": ["Hełm rycerski", "Zbroja rycerska", "Rękawice rycerskie", "Nagolenice rycerskie", "Płaszcz rycerski"], "byk": ["Rogaty hełm", "Zbroja Asteriona", "Karwasze Asteriona", "Nagolenice Asteriona", "Płaszcz Asteriona"], "mor": ["Przyłbica Morgrana", "Zbroja Morgrana", "Rękawice Morgrana", "Buty Morgrana", "Płaszcz Morgrana"], "wel": ["Korona Welmira", "Żebra Welmira", "Szpony Welmira", "Nagolenice Welmira", "Całun Welmira"], "trp": ["Kaptur tropiciela", "Kurtka tropiciela", "Karwasze tropiciela", "Buty tropiciela", "Płaszcz tropiciela"], "dzk": ["Czaszka dzika", "Kubrak z kłami", "Kościane karwasze", "Futrzane buty", "Dzicza skóra"], "kru": ["Maska Kruka", "Strój Kruka", "Szpony Kruka", "Buty Kruka", "Skrzydła Kruka"], "adm": ["Kapelusz Admirała", "Płaszcz oficerski", "Rękawice Admirała", "Nagolenice Admirała", "Peleryna Admirała"], "gwi": ["Kapelusz gwiazd", "Szata gwiazd", "Rękawiczki gwiazd", "Trzewiki gwiazd", "Peleryna gwiazd"]};
export const SHS={zw:'Zwykła',okr:'Okrągła',mig:'Migdałowa',wie:'Pawęż',ste:'Koło sterowe'};const ARM=['helm','chest','hands','boots','cape'];export const isArm=t=>ARM.includes(t);
export const setOk=k=>{const s=SETS[k];return s.b?bossOk(s.b):!!S.know['w_'+k]};
// które wzory pasują do rodzaju i materiału
export const patt=(type,tier)=>type==='shield'?Object.keys(SHS).map(k=>[k,SHS[k],k!=='ste'||S.boss4>0,k==='ste'?'po pokonaniu Marzanny':'']):isArm(type)?[['','Zwykły',1,''],...Object.keys(SETS).filter(k=>type==='cape'||(SETS[k].fam==='m')===isMetal(tier)).filter(()=>tier!==5||type==='cape').map(k=>[k,SETS[k].n,setOk(k),SETS[k].b?`po pokonaniu ${['Grumhoga','Asteriona','Morgrana','Welmira','Marzanny','Czarnoboga','Admirała'][SETS[k].b-1]}`:'uczy Alaryk'])]:[];
export const costS=(type,tier,s)=>{const c={...cost(type,tier)};if(s&&s!=='zw'){c.rag=(c.rag||0)+2;if(s==='adm'||s==='ste')c.dubl=(c.dubl||0)+2;else if(SETS[s]?.b)c.bone=(c.bone||0)+2}return c};
// mistrzowskie rzeczy dostają imię; gracz może je zmienić
const N1=['Cichy','Ostatni','Zimny','Wierny','Popielny','Krwawy','Stary','Ślepy','Złoty','Nocny','Szary','Głodny'],N2=['Świt','Dąb','Kruk','Wilk','Żar','Grom','Mróz','Cień','Szept','Kieł','Płomień','Strażnik'];
export const mkName=i=>{if(i.q>=4&&!i.nm&&i.type!=='tool')i.nm=`${N1[Math.random()*N1.length|0]} ${N2[Math.random()*N2.length|0]}`;return i};
export const setCount=()=>{const o={};for(const s of ARM){const i=eq(s);if(i?.s&&SETS[i.s])o[i.s]=(o[i.s]||0)+1}return o};
export const lesB=k=>k==='staff'&&S.path==='mag'?1:LESSONS[k]?.b;
// zbroje mają osobną naukę: blacha, skóra, pikowane i runiczne płótno
export const armK=t=>isMetal(t)?'plate':t===12?'sail':[0,'leather','cloth','runic'][t-5]||'';
export const canMake=(k,t)=>canType(k)&&(!TYPES[k].def||k==='shield'||!armK(t)||!!S.know[armK(t)]);
/* nauki u Alaryka */
export const LESSONS={
 m1:{g:'mat',n:'Brąz',d:'Miedź z cyną. Pierwszy metal, który nie wstydzi się walki.',s:30,c:{ore1:3},f:1},
 m2:{g:'mat',n:'Stal',d:'Żelazo, węgiel i cierpliwość.',s:80,c:{ore2:3},f:2},
 m3:{g:'mat',n:'Srebro',d:'Topi się chętnie, twardnieje tylko z odpowiednim słowem.',s:170,c:{ore3:3},f:3},
 m4:{g:'mat',n:'Żarostal',d:'Kruszec, który pamięta ogień.',s:340,c:{ore4:3},f:4},
 m5:{g:'mat',b:4,n:'Lodostal',d:'Kruszec z dna morza. Kuje się go szybko, zanim zamarznie z powrotem.',s:520,c:{ore10:3},f:5},
 m6:{g:'mat',b:4,n:'Bursztynostal',d:'Stal, w której płynie stopiony bursztyn.',s:800,c:{ore11:3},f:6},
 plate:{g:'arm',n:'Zbroje z metalu',d:'Hełmy, napierśniki, rękawice i buty z blachy.',s:30,c:{ore0:4},i:0,room:'hearth'},
 leather:{g:'arm',n:'Zbroje ze skóry',d:'Lekkie i ciche. Każda część dodaje kondycji.',s:18,c:{hide:3},i:6},
 cloth:{g:'arm',n:'Pikowane płótno',d:'Przeszywanice i kapaliny. Szyje się je w pracowni krawieckiej.',s:25,c:{rag:5},i:7},
 w_ryc:{g:'arm',w:'ryc',i:2,n:'Wzór: Rycerz Popiołu',d:'Hełm garnczkowy z kitą, tabard ze słońcem i długi płaszcz. Kujesz go z dowolnego metalu.',s:40,c:{rag:4}},
 w_trp:{g:'arm',w:'trp',i:6,n:'Wzór: Tropiciel',d:'Głęboki kaptur, chusta, kołczan i dziesiątki pasków.',s:35,c:{hide:4}},
 w_gwi:{g:'arm',w:'gwi',i:8,n:'Wzór: Szata Gwiazd',d:'Kapelusz z gwiazdą na czubku i szata z wyszytym gwiazdozbiorem.',s:50,c:{rag:6}},
 w_kru:{g:'arm',w:'kru',i:7,n:'Wzór: Kruk',d:'Maska z dziobem i płaszcz z kilkuset piór.',s:55,c:{hide:4,bone:4}},
 runic:{g:'arm',i:8,n:'Tkanie run',d:'Runiczne ubrania. Wzmacniają różdżki i kostury.',s:120,c:{shard:4},room:'loom'},
 sail:{g:'arm',b:4,i:12,n:'Żaglowe płótno',d:'Płótno, które przetrwało sztormy. Najlepsze szaty i kaptury.',s:300,c:{seal:3},room:'loom'},
 sword:{g:'wpn',n:'Miecze',d:'Szybkie i równe. Podstawa rzemiosła.',s:14},
 axe:{g:'wpn',n:'Topory',d:'Rozcinają głęboko, wróg krwawi.',s:16},
 dagger:{g:'wpn',n:'Sztylety',d:'Najszybsze ostrza. Często trafiają krytycznie.',s:12},
 shield:{g:'wpn',n:'Tarcze',d:'Blok zatrzymuje prawie wszystko, dopóki masz kondycję.',s:15,c:{wood:4}},
 spear:{g:'wpn',b:1,n:'Włócznie',d:'Kłują z daleka, zanim wróg podejdzie.',s:22},
 hammer:{g:'wpn',n:'Młoty bojowe',d:'Ciężkie, wolne, łamią każdą postawę.',s:18},
 great:{g:'wpn',b:1,n:'Miecze dwuręczne',d:'Szerokie cięcia na całe grupy.',s:25},
 bow:{g:'wpn',b:1,n:'Łuki',d:'Strzelasz z daleka. Strzał nie musisz liczyć.',s:28,c:{wood:4}},
 saber:{g:'wpn',n:'Szable',d:'Szybkie cięcia i krwawienie w jednej ręce.',s:24,c:{hide:2}},
 rapier:{g:'wpn',b:1,n:'Rapiery',d:'Szybkie pchnięcia z dużym zasięgiem. Często trafiają krytycznie.',s:30},
 gaxe:{g:'wpn',b:2,n:'Topory dwuręczne',d:'Najcięższe ciosy, jakie da się zadać ostrzem.',s:38},
 halberd:{g:'wpn',b:2,n:'Halabardy',d:'Najdłuższy zasięg wręcz.',s:35},
 scythe:{g:'wpn',b:2,n:'Kosy',d:'Bardzo szerokie cięcia i krwawienie.',s:40},
 wand:{g:'wpn',b:3,n:'Różdżki',d:'Szybkie pociski, które same szukają celu.',s:45,c:{shard:3}},
 staff:{g:'wpn',b:3,n:'Kostury',d:'Kule ognia z wybuchem.',s:80,c:{shard:5}},
 kord:{g:'wpn',b:5,n:'Kordelasy',d:'Broń abordażowa z łupu Morza Bitew. Doskok i dwa cięcia naraz.',s:420,c:{dubl:4}},
 harp:{g:'wpn',b:5,n:'Harpuny',d:'Rzut na linie, który ściąga wroga pod nogi.',s:480,c:{dubl:5}},
 pist:{g:'wpn',b:5,n:'Pistolety skałkowe',d:'Jeden strzał, huk i kłąb dymu. Z bliska sypie śrutem.',s:600,c:{proch:4,dubl:4}},
 bash:{g:'mv',n:'Uderzenie tarczą',d:'Trzymaj blok i naciśnij F. Odrzuca i ogłusza.',s:20},
 ripo:{g:'mv',n:'Riposta',d:'Po udanej paradzie następny cios trafia krytycznie i dwa razy mocniej.',s:30},
 whirl:{g:'mv',n:'Młyniec',d:'Naciśnij C. Obrót, który tnie wszystkich dookoła.',s:35},
 leap:{g:'mv',n:'Skok z uderzeniem',d:'F w biegu. Skaczesz i uderzasz w ziemię.',s:45},
 fin:{g:'mv',n:'Czwarty cios',d:'Kombo wydłuża się o mocne pchnięcie na koniec.',s:50}};
export const QUAL=[{n:'Partacka',m:.82,c:'#8a8074'},{n:'Zwykła',m:1,c:'#cfc5ae'},{n:'Dobra',m:1.12,c:'#8fae74'},{n:'Świetna',m:1.25,c:'#6fa3c9'},{n:'Mistrzowska',m:1.42,c:'#d9a441'}];
export const AFFIX={
 leech:{n:'Pijawka',d:'3% zadanych obrażeń wraca jako życie, najwyżej 2% życia na sekundę',w:1},burn:{n:'Żar',d:'Trafienia podpalają',w:1},swift:{n:'Lekkość',d:'+8% szybkości ataku',w:1},crush:{n:'Ciężar',d:'+40% łamania postawy',w:1},
 vigor:{n:'Hart',d:'+12 życia'},wind:{n:'Oddech',d:'+12 kondycji'},thorn:{n:'Kolce',d:'Wróg, który cię trafi, dostaje obrażenia'}};
export const CHARS={
 me:{get n(){return S.look?.name||'Bezimienny'},get t(){return PATHS[S.path]?.n||'Kowal'},d:'Twoja postać. Wygląd zmienisz tu, kiedy chcesz.',p:'Iskra: rzemiosło daje +6% jakości',hp:100,sta:100,dmg:1,spd:1,cost:0,get look(){return S.look}},
 bram:{n:'Bram',t:'Kowal',d:'Wykuł tysiąc podków i ani jednego miecza. Do dziś.',p:'Iskra: rzemiosło daje +6% jakości',hp:100,sta:100,dmg:1,spd:1,cost:0,look:{hair:0x54341f,ht:'short04',brow:'eyebrow001',eye:'brown',shirt:0x6d6458,pants:0x35302c}},
 iga:{n:'Iga',t:'Łowczyni',d:'Zna każdą ścieżkę w dolinie i każdą rzecz, która na nich czeka.',p:'Lekki krok: +12% szybkości, uniki o 30% tańsze',hp:82,sta:125,dmg:.95,spd:1.12,cost:180,look:{hair:0x241612,ht:'ponytail01',brow:'eyebrow010',eye:'green',shirt:0x454c3c,pants:0x3a2e24}},
 orm:{n:'Ormund',t:'Zbrojny',d:'Przegrał z Wieprzem raz. Został mu po tym jeden wąs.',p:'Mur: +45 życia, blok kosztuje o 40% mniej',hp:145,sta:92,dmg:1,spd:.94,cost:320,boss:1,look:{hair:0x7a7670,brow:'eyebrow001',eye:'ice',shirt:0x4e2420,pants:0x2a2624}},
 sza:{n:'Szara',t:'Popielniczka',d:'Wyszła z pieca, kiedy nikt nie patrzył.',p:'Popiół: każde trafienie ma 25% szans podpalić',hp:90,sta:105,dmg:1.08,spd:1.03,cost:500,cyc:1,look:{hair:0x6e6a68,ht:'long01',brow:'eyebrow010',eye:'ice',shirt:0x2a2628,pants:0x1c1a1c,glow:.25}}};
export const UPS={
 hp:{n:'Twarda skóra',d:'+10 życia',max:8,c:15,g:1.5},sta:{n:'Miechy w płucach',d:'+8 kondycji',max:6,c:15,g:1.5},dmg:{n:'Ciężka ręka',d:'+5% obrażeń',max:8,c:20,g:1.55},
 flask:{n:'Bukłak',d:'+1 łyk nalewki na wyprawę',max:4,c:40,g:2},heal:{n:'Mocniejsza nalewka',d:'+12 leczenia na łyk',max:4,c:30,g:1.7},
 furnace:{n:'Lepszy piec',d:'',max:6,c:35,g:2.1,hid:1},anvil:{n:'Równe kowadło',d:'Szersze pola i więcej czasu na celny cios',max:5,c:30,g:1.7},bellow:{n:'Nowy miech',d:'Szersza strefa temperatury',max:4,c:20,g:1.6},
 pack:{n:'Juki',d:'Po śmierci o 12% więcej łupu wraca do grodu',max:4,c:25,g:1.7},luck:{n:'Nos do kruszcu',d:'+12% łupu z wrogów i żył',max:5,c:30,g:1.65}};
export const upCost=(k,l)=>Math.round(UPS[k].c*Math.pow(UPS[k].g,l));
const KEY='anvilborn-save-1';
// numer wersji gry: tylko ten sam numer gra razem w drużynie
export const PROTO=10;
// zestawy grafiki; każdą rzecz można też ustawić osobno (wtedy q = 'own')
export const GFX={low:{res:85,aa:2,sh:1,ao:0,ray:0,bl:.8,gr:1,far:1,fog:1,tx:0},med:{res:100,aa:2,sh:2,ao:1,ray:1,bl:1,gr:2,far:2,fog:1,tx:1},high:{res:100,aa:4,sh:3,ao:1,ray:2,bl:1,gr:3,far:3,fog:1,tx:1}};
const OPT=()=>({q:'med',...GFX.med,dyn:1,cap:0,br:1,fov:58,shk:1,blood:1,fps:0,wth:1,cross:1,arc:1,num:1,hpb:1,tips:1,mk:1,tele:1,hud:1,inv:0,vol:.7,mus:.5,sens:1});
// krainy i poziomy trudności, wybierane na mapie przy wrotach
// droga na północ: 1 = otwarta. Kto pokonał Welmira, dostaje koronę przy wczytaniu; 0 zamyka ją graczom, którzy jeszcze nie ruszyli
export const NORTH=1,seaOn=()=>!!NORTH||S.north>0;
export const DIFF=[{n:'Łatwy',hp:.8,dmg:.7,loot:1},{n:'Średni',hp:1.05,dmg:1,loot:1.25},{n:'Trudny',hp:1.4,dmg:1.4,loot:1.5}];
// każda kraina ma własną drabinkę: boss na łatwym otwiera średni, na średnim trudny, a na trudnym kolejne kręgi
export const dfMax=m=>m===4?2:Math.min(2,(S.df??=[0,0,0,0,0,0])[m]||0),lootK=(d=S.diff,c=S.cycle)=>DIFF[d].loot+(d===2?.4*c:0),bonus=(d,c=0)=>Math.round((lootK(d,c)-1)*100);
export const fixDiff=m=>{S.diff=m===4?2:Math.max(0,Math.min(S.diff|0,dfMax(m)));S.cycle=S.diff===2?Math.max(0,Math.min(S.cycle|0,S.maxCycle,6)):0};
export const MAPS=[{n:'Dolina Grumhoga',t:'Popielna Dolina',d:'Szeroka, mroczna dolina od bram grodu po mury Rzeźni.',boss:'Grumhog, Pan Rzeźni',in:'Wejdź do Rzeźni',go:'Rzeźnia',z:['Popielna Dolina','Krwawy Las','Mroczne Moczary'],w:'Dolina',
  st:[['Brama grodu','Cała dolina, najwięcej łupu'],['Palenisko w Popielnej Dolinie','Blisko grodu'],['Palenisko w Krwawym Lesie','Pomijasz pierwszą krainę'],['Palenisko pod Rzeźnią','Blisko drzwi bossa']],e:['Chochliki, zbóje, dziki','Kościeje, pająki, kultyści','Trolle i upadli rycerze']},
 {n:'Szare Wyżyny',t:'Obóz jeńców',d:'Uciekasz z klatki w obozie minotaurów i idziesz na mroźną przełęcz, do kuźni, w której dawno zgasł ogień.',boss:'Asterion, Król Marmurowego Kręgu, a po nim Morgran, Ostatni Kowal',in:'Wejdź do Martwej Kuźni',go:'Martwa Kuźnia',z:['Szare Wrzosowiska','Rdzawy Bór','Mroźna Przełęcz'],w:'Wyżyna',
  st:[['Klatka w obozie','Ucieczka od początku, najwięcej łupu'],['Palenisko na wrzosowiskach','Zaraz za obozem'],['Palenisko w Rdzawym Borze','Niedaleko kręgu Asteriona'],['Palenisko na przełęczy','Blisko Martwej Kuźni']],e:['Gobliny, gluty, niedźwiedzie','Minotaury, młode smoki i ich król','Golemy z żużlu']},
 {n:'Katakumby',t:'Krypta Strażników',d:'Pod Martwą Kuźnią ciągną się groby starszych królów. Komnaty układają się za każdym razem inaczej, a w podłodze czekają kolce.',boss:'Welmir, Król bez Grobu',in:'Wejdź do Sali bez Grobu',go:'Sala bez Grobu',z:['Krypta Strażników','Kostnica','Zatopione Grobowce'],w:'Krypta',lk:'Pokonaj Morgrana, a znajdziesz zejście',
  st:[['Zejście do krypty','Całe katakumby, najwięcej łupu'],['Palenisko w Krypcie','Druga komnata'],['Palenisko w Kostnicy','Pomijasz pierwszą krainę'],['Palenisko w Grobowcach','Blisko sali Welmira']],e:['Kościeje, pająki, upadli rycerze','Zjawy i Grabarze','Zjawy, rycerze, kultyści']},
 {n:'Zamarznięte Morze',t:'Brzeg Wraków',d:'Lód aż po horyzont, pod nim cień, a nad głową zorza. Gdzieś dalej bije zamarznięte serce.',boss:'Marzanna, Pani Lodu',in:'Wejdź do Serca Lewiatana',go:'Serce Lewiatana',z:['Brzeg Wraków','Las Masztów','Paszcza Lewiatana'],w:'Lód',lk:'Pokonaj Welmira, a jego korona wskaże drogę na północ',
  st:[['Molo pod Stępką','Całe morze, najwięcej łupu'],['Palenisko na Brzegu Wraków','Blisko mola'],['Palenisko w Lesie Masztów','Pomijasz pierwszą krainę'],['Palenisko w Paszczy','Blisko serca']],e:['Minogi, wielorybnicy, wydrzyki','Syreny, pustelniki, bałwany','Morsuny i latarnicy']},
 {n:'Niebo',t:'Schody Świtu',d:'Nad zimą, gdzie kończy się kra, stoi biały labirynt dawnych bogów. Drogę zamykają trzy dzwony, a na tronie siedzi ktoś, kto nie powinien.',boss:'Czarnobóg, który ukradł słońce',in:'Wejdź na Tron Nieba',go:'Tron Nieba',z:['Schody Świtu','Wiszące Ogrody','Przedsionek Pustki'],w:'Niebo',lk:'Pokonaj Admirała Topielców, a światło otworzy drogę w górę',
  st:[['Słup światła','Cały labirynt, najwięcej łupu'],['Palenisko na Schodach Świtu','Blisko wejścia'],['Palenisko w Wiszących Ogrodach','Pomijasz pierwszą krainę'],['Palenisko w Przedsionku Pustki','Blisko tronu']],e:['Złote maski i marmurowi kustosze','Upadli serafini i ofanimowie','Wszyscy naraz']},
 {n:'Morze Bitew',t:'Przednia Straż',d:'Lód puścił i odsłonił wojnę, której nikt nie skończył. Dwie floty tłuką się do dziś. Między okrętami leżą kładki, a gdzie ich brak, stoją działa. Wejdź do lufy.',boss:'Admirał Topielców i to, co trzyma pod stępką',in:'Wystrzel się na okręt flagowy',go:'Okręt flagowy',z:['Przednia Straż','Płonąca Linia','Okręty Topielców'],w:'Morze',lk:'Pokonaj Marzannę, a lód puści',
  st:[['Szalupa','Cała bitwa, najwięcej łupu'],['Palenisko w Przedniej Straży','Na bocznym okręcie'],['Palenisko w Płonącej Linii','Pomijasz pierwszą flotę'],['Palenisko u Topielców','Blisko okrętu flagowego']],e:['Korsarze i prochowcy','Działowi i macki krakena','Kapitanowie i cała załoga dna']}];
// kolejność na stole i w wyprawie: Morze Bitew leży przed Niebem
export const MORD=[0,1,2,3,5,4];
MAPS[1].lk='Pokonaj Grumhoga, a droga się otworzy';export const mapOk=m=>!m||(m===4?S.boss6>0:m===5?S.boss4>0:m===3?S.north>1:(m===1?S.bossKills:S.boss2)>0);
// korona już zdobyta: podpowiada następny krok zamiast znowu odsyłać do Welmira
export const lockT=m=>m===3&&S.north===1?'Masz Zimną Koronę. Idź do kuźni i połóż ją w ogniu, a wskaże drogę na północ':MAPS[m].lk;
export const fireSet=m=>((S.bf??=[[],[],[],[],[],[]])[m]??=[]);export const wpOk=(m,i)=>!i||fireSet(m).includes(i);
const fresh=()=>({v:1,path:'',look:null,intro:0,fk:{},mats:{wood:7,rag:7,hide:2},sparks:0,items:[{id:1,type:'tool',tier:0,q:1,plus:0}],eq:{weapon:1},nid:2,char:'bram',chars:['bram'],ups:{},rooms:{},know:{},cycle:0,maxCycle:0,bossKills:0,bossM:0,boss2:0,boss3:0,boss4:0,boss5:0,boss6:0,fin:0,mv:[1],north:0,hub:0,sv:2,lb:null,tro:{},bf:[[],[],[],[],[],[]],out:{},pets:[],pet:0,seen:{},map:0,diff:0,df:[0,0,0,0,0,0],runs:0,deaths:0,kills:0,step:0,opt:OPT()});
export const S=fresh();
export function load(){try{const j=JSON.parse(localStorage.getItem(KEY));if(j&&j.v===1){if(!j.sv)try{localStorage.setItem(KEY+'-kopia',JSON.stringify(j))}catch{}const f=fresh();Object.assign(S,f,j);if(!j.path&&!j.intro&&(j.runs||j.items?.length>1||j.rooms?.hearth)){S.path='old';S.intro=9}if(!j.mv)S.mv=[0,1,2,3].map(m=>mapOk(m)?1:0);/* Niebo zamyka się do czasu pokonania Admirała, potem wyłoni się na stole od nowa */if(!(S.boss6>0)){if(S.mv[4])S.mv[4]=0;if(S.map===4)S.map=S.boss4>0?5:0}if(!j.fk){S.fk={};for(const i of j.items||[])if(i.type!=='tool'&&isMetal(i.tier))S.fk[i.tier]=(S.fk[i.tier]||0)+1}S.opt={...f.opt,...GFX[j.opt?.q]||{},...j.opt};delete S.opt.tr;if(j.bossM===undefined&&j.boss2)S.bossM=1;if(!Array.isArray(j.df))S.df=[j.bossKills,j.boss2,j.boss3].map(n=>Math.min(2,n|0));if(!j.bf){S.bf=[[],[]];for(const m of[0,1]){const w=j['wp'+(m||'')]||0;if(w)S.bf[m].push(1,2);if(w>1)S.bf[m].push(3)}}if(!j.rooms){S.rooms={hearth:1};S.know={hammer:1,great:1};S.mats={wood:6,rag:6,...S.mats}}if(S.path==='old')for(const k of[...OLDK,'w_ryc','w_trp','w_gwi'])S.know[k]=1;else if(S.path&&PATHS[S.path])S.know['w_'+PATHS[S.path].set]=1;if(NORTH&&!S.north&&S.boss3>0)S.north=1;S.sv=2;for(const i of S.items)mkName(i);return true}}catch{}return false}
// na wspólnej wyprawie mapa, krąg i poziom są cudze: do zapisu idą własne
export const hold={v:null};
export function save(){try{localStorage.setItem(KEY,JSON.stringify(hold.v?{...S,...hold.v}:S))}catch{}}
export const KEYS=KEY;
export function wipe(){const o=S.opt;Object.assign(S,fresh());S.opt=o;save()}
export const setPath=p=>{S.path=p;S.know['w_'+PATHS[p].set]=1;for(const k of PATHS[p].k)S.know[k]=1;S.mats={...PATHS[p].m}};
export const item=id=>S.items.find(i=>i.id===id);
// tarcza schodzi na bok, gdy broń zajmuje obie ręce
export const twoH=()=>{const w=S.eq.weapon&&item(S.eq.weapon);return!!(w&&TYPES[w.type].two)};
export const eq=s=>S.eq[s]&&!(s==='shield'&&twoH())?item(S.eq[s]):null;
export const up=k=>S.ups[k]||0;
export const knows=k=>!!S.know[k];
export const canType=k=>{const t=TYPES[k];return!t.hid&&(!t.need||({dragon:S.boss2,marz:S.boss4,adm:S.boss6||0}[t.need]??S.bossKills))&&(!t.learn||S.know[k])};
import {wmod} from './robota.js';
export const itemPow=i=>{const t=TYPES[i.type];return (t.dmg||t.def)*(i.mk?1+wmod(i).dmg:1)*TIERS[i.tier].mul*QUAL[i.q].m*(1+.09*i.plus)};
const base0=i=>i.type==='tool'?TYPES.tool.n:i.s&&i.s!=='zw'&&(SETS[i.s]||SHS[i.s])?(i.type==='shield'?`${i.s==='wie'||i.s==='ste'?SHS[i.s]:SHS[i.s]+' tarcza'} ${TIERS[i.tier].ad}`:`${SNM[i.s][ARM.indexOf(i.type)]} ${isMetal(i.tier)?TIERS[i.tier].ad:i.type==='cape'?'':'('+TIERS[i.tier].n.toLowerCase()+')'}`.trim())+(i.plus?' +'+i.plus:''):(NAME[i.tier]?.[i.type]||`${TYPES[i.type].n} ${['cleaver','wyrm','kotw'].includes(i.type)?'':TIERS[i.tier].ad}`)+(i.plus?' +'+i.plus:'');
const FEMN=['mace','spear','halberd','saber','scythe','wand','kotw'];
export const baseName=base0,itemName=i=>{let b=base0(i);if(i.mk?.form){const f=FEMN.includes(i.type)&&!(i.type==='spear'&&i.tier===9);b=({dl:f?'Długa ':'Długi ',sz:f?'Ciężka ':'Ciężki ',le:f?'Lekka ':'Lekki '})[i.mk.form]+b[0].toLowerCase()+b.slice(1)}return i.nm?`„${i.nm}”, ${b[0].toLowerCase()+b.slice(1)}`:b};
export function stats(){
  const c=CHARS[S.char],r={mag:1,hp:c.hp+up('hp')*10,sta:c.sta+up('sta')*8,def:0,aff:{},spd:c.spd};
  for(const s in SLOTS){const i=eq(s);if(!i)continue;if(s!=='weapon'){r.def+=itemPow(i);const T=TIERS[i.tier];if(T.sta)r.sta+=T.sta;if(T.mag)r.mag+=T.mag}if(i.aff)r.aff[i.aff]=(r.aff[i.aff]||0)+1}
  const tr=S.tro||{};if(tr.hog)r.hp+=15;if(tr.kowal)r.def+=20;if(tr.lich)r.sta+=10;if(tr.marz){r.hp+=25;r.mag+=.08}if(tr.bog)r.hp+=30;if(tr.adm){r.def+=25;r.sta+=10}
  if(S.path==='war')r.def*=1.12;if(S.path==='mag'){r.mag+=.12;r.sta+=10}
  let sdm=1;const sc=setCount();r.set=sc;for(const k in sc)if(sc[k]>=3){const e=SETS[k].e;if(e.def)r.def*=1+e.def;if(e.hp)r.hp+=e.hp;if(e.sta)r.sta+=e.sta;if(e.mag)r.mag+=e.mag;if(e.spd)r.spd*=1+e.spd;if(e.dmg)sdm+=e.dmg}
  r.hp+=(r.aff.vigor||0)*12;r.sta+=(r.aff.wind||0)*12;
  const w=eq('weapon')||S.items[0];r.w=w;r.wt=TYPES[w.type];if(w.mk){const m=wmod(w),t=r.wt;r.wt={...t,spd:t.spd*(1+m.spd),reach:t.reach*(1+m.reach),poise:t.poise*(1+m.poise),sta:t.sta*Math.max(.6,1+m.sta),crit:(t.crit||0)+m.crit,bleed:(t.bleed||0)+m.bleed}}r.dmg=itemPow(w)*c.dmg*(1+.05*up('dmg'))*sdm*(tr.king?1.06:1)*(tr.bog?1.10:1)*(r.wt.rng&&r.wt.rng!=='bow'&&r.wt.rng!=='gun'?r.mag:1)*(S.path==='bow'&&r.wt.rng==='bow'?1.12:1);r.aspd=r.wt.spd*(r.aff.swift?1.08:1)*(S.char==='iga'?1.04:1);
  r.poise=r.wt.poise*(r.aff.crush?1.4:1);return r}
export const cost=(type,tier)=>{if(TIERS[tier].soft)return{...SOFT[tier][type]};const o={};for(const[k,v]of Object.entries(TYPES[type].cost))o[k==='ing'?'ing'+tier:k]=v;const R=rk(tier);if(R>=2&&!o.fang)o.fang=Math.min(3,R-1);if(R>4)o.ing4=(o.ing4||0)+R-4;return o};
export const has=o=>Object.entries(o).every(([k,v])=>(S.mats[k]||0)>=v);
export const pay=o=>{for(const k in o)S.mats[k]-=o[k]};
export const give=(k,n)=>{S.mats[k]=(S.mats[k]||0)+n};
