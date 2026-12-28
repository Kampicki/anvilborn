import {isMetal} from './data.js';
// Decyzje kowala podczas pracy: co wybierzesz, to zobaczysz na broni i poczujesz w walce
const BLD=['sword','great','dagger','rapier','saber','spear','cleaver','kord','harp'],BLUNT=['mace','hammer','wyrm','kotw'],ROD=['wand','staff'];
const fam=t=>BLD.includes(t)?'b':t==='bow'?'l':t==='pist'?'p':ROD.includes(t)?'r':'g';
const FORM={dl:{b:['Długa','Długa i smukła. Trzyma wroga z daleka.'],g:['Długi trzonek','Zostawiasz długie drzewce. Sięgasz dalej.'],l:['Długie ramiona','Wyższy łuk, mocniejszy naciąg.'],p:['Długa lufa','Kula leci prosto i mocno.'],r:['Długa','Sięga wyżej i lepiej zbiera moc.'],e:{reach:.10,spd:-.03}},
 sz:{b:['Szeroka','Szeroka i ciężka. Każdy cios czuć mocniej.'],g:['Ciężka głowica','Cały ciężar idzie w głowicę.'],l:['Grube ramiona','Trudniej naciągnąć, ale bije jak taran.'],p:['Szeroka lufa','Więcej prochu, mocniejszy kopniak.'],r:['Wielki kryształ','Więcej mocy na końcu.'],e:{dmg:.09,poise:.15,spd:-.05}},
 le:{b:['Lekka','Krótsza i zwinna. Prawie nie męczy ręki.'],g:['Lekka głowica','Mniejsza głowica, szybszy zamach.'],l:['Krótkie ramiona','Poręczny, szybko strzela.'],p:['Krótka lufa','Szybciej się ją nabija.'],r:['Smukła','Lekka w dłoni.'],e:{spd:.08,sta:-.12,reach:-.06}}};
const QUEN={wod:['Woda','Stygnie gwałtownie. Jasna, twarda stal z błękitnym nalotem.',{dmg:.07,poise:-.05}],olj:['Olej','Stygnie powoli. Ciemna, sprężysta stal.',{sta:-.12,poise:.10}],krw:['Krew bestii','Stal pije krew i robi się czerwona.',{bleed:.16},{fang:1}]};
const EDGE={brz:['Brzytwa','Polerujesz krawędź na lustro.',{crit:.09}],zab:['Zęby','Wcinasz ząbki wzdłuż ostrza.',{bleed:.22,dmg:-.03}],sur:['Surowa','Zostawiasz ślady młota. Tępa, ale ciężko bije.',{poise:.22,dmg:.02}]};
const HEAD={kol:['Kolce','Nabijasz głowicę kolcami.',{bleed:.20}],ryf:['Obręcze','Wzmacniasz obuch pierścieniami.',{poise:.20}],gla:['Gładki obuch','Szlifujesz na gładko, nic nie zahacza.',{spd:.05,crit:.04}]};
const FIT={ryc:['Rycerska','Prosty jelec i tarczka na końcu rękojeści.',{sta:-.10}],skr:['Skrzydlata','Pióra na jelcu i przy głowicy.',{crit:.05,spd:.02}],kos:['Kościana','Jelec z żeber i czaszka na końcu.',{bleed:.10,dmg:.02},{bone:2}],zak:['Zaklęta','Kryształy, które świecą w ciemności.',{dmg:.05},{shard:1}],prz:['Pleciona','Skręcany jelec, czerwony sznur i frędzle.',{spd:.05},{rag:1}]};
const TAB={form:FORM,quen:QUEN,edge:{...EDGE,...HEAD},fit:FIT};
export const NAMEK={form:'Kształt',quen:'Hartowanie',edge:'Wykończenie',fit:'Oprawa'};
export const optOf=(k,id,t)=>{const o=TAB[k][id];if(!o)return null;return k==='form'?{id,n:o[fam(t)][0],d:o[fam(t)][1],e:o.e}:{id,n:o[0],d:o[1],e:o[2],c:o[3]}};
export const optsFor=(k,t,seed=0)=>{let L=k==='form'?['dl','sz','le']:k==='quen'?['wod','olj','krw']:k==='edge'?BLUNT.includes(t)?['kol','ryf','gla']:['brz','zab','sur']:null;if(!L){L=Object.keys(FIT);const r=[];let s=seed;while(r.length<3){s=(s*16807+11)%2147483647;const q=L.splice(s%L.length,1)[0];r.push(q)}if(!r.some(q=>!FIT[q][3]))r[2]='ryc';L=r}return L.map(id=>optOf(k,id,t))};
// znaki zamiast liczb: rysunek cechy i jedna do trzech strzałek
const GP={dmg:'M4 20l3-3m-2-1l3 3M7 17L18 6l2-2-1 4L9 18z',reach:'M3 12h17m-4-4l4 4-4 4M3 8v8',spd:'M13 2L5 14h6l-1 8 8-12h-6z',poise:'M12 3l8 3v5c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6zM13 4l-3 6 4 3-3 7',sta:'M12 21C5 16 3 12 3 8.5 3 5.5 5 4 7.5 4 9.5 4 11 5 12 7c1-2 2.5-3 4.5-3C19 4 21 5.5 21 8.5 21 12 19 16 12 21z',crit:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 8a4 4 0 100 8 4 4 0 000-8zM12 1v5M12 18v5M1 12h5M18 12h5',bleed:'M12 3c4 6 6 8.5 6 12a6 6 0 01-12 0c0-3.5 2-6 6-12z'};
const GN={dmg:'Obrażenia',reach:'Zasięg',spd:'Szybkość',poise:'Siła uderzenia',sta:'Wytrzymałość ręki',crit:'Krytyczne ciosy',bleed:'Krwawienie'};
export const gly=(e,min=.02)=>{const L=Object.entries(e).map(([k,v])=>[k,k==='sta'?-v:v]).filter(([,v])=>Math.abs(v)>=min).sort((a,b)=>b[1]-a[1]);return L.length?`<div class="gly">${L.map(([k,v])=>{const a=Math.abs(v),n=a<.07?1:a<.15?2:3,t=`${GN[k]} ${v>0?'+':'−'}${Math.round(a*100)}%`;return`<span class="${v>0?'gu':'gd'}" title="${t}" aria-label="${t}"><svg viewBox="0 0 24 24"><path d="${GP[k]}"/></svg><i>${'<u></u>'.repeat(n)}</i></span>`}).join('')}</div>`:''};
// hartowanie i wykończenie dobiera sam kowal: każda sztuka wychodzi trochę inna
export const autoMk=it=>{const k=it.mk,t=it.type;if(!k||!(isMetal(it.tier)&&MEL.includes(t)))return;const R=n=>{k.r=((k.r||k.sd||1)*16807+11)%2147483647;return k.r%n};k.quen??=['wod','olj','krw'][R(3)];k.edge??=(BLUNT.includes(t)?['kol','ryf','gla']:['brz','zab','sur'])[R(3)];delete k.r};
const LAB={dmg:'obrażeń',reach:'zasięgu',spd:'szybkości',poise:'łamania postawy',sta:'zużycia kondycji',crit:'szansy na krytyka',bleed:'szansy na krwawienie'};
export const effText=e=>Object.entries(e).map(([k,v])=>`${v>0?'+':'−'}${Math.round(Math.abs(v)*100)}% ${LAB[k]}`).join(', ');
// bursztynowa żyła: jedna cecha na zawsze, mniej więcej +10%
export const ZYLA={kiel:{dmg:.10},iskra:{crit:.10},pioro:{spd:.10},luska:{poise:.10,sta:-.10}};
// suma decyzji i jakości etapów
export const wmod=i=>{const m={dmg:0,reach:0,spd:0,poise:0,sta:0,crit:0,bleed:0},k=i.mk;if(!k)return m;for(const q in TAB)if(k[q]){const e=optOf(q,k[q],i.type)?.e;for(const a in e)m[a]+=e[a]}const am=ZYLA[k.am];if(am)for(const a in am)m[a]+=am[a];const v=k.v;if(v){m.dmg+=(v[0]-2)*.02;if(k.quen)m.sta-=(v[1]-2)*.025;if(k.edge)m.crit+=(v[2]-1)*.012}return m};
const WQ=['krzywo','nierówno','porządnie','równo','bezbłędnie'];
export const mkLines=i=>{const k=i.mk;if(!k)return[];const v=k.v||[2,2,2],w={form:v[0],quen:v[1],edge:v[2]};return Object.keys(NAMEK).filter(q=>k[q]).map(q=>[NAMEK[q],optOf(q,k[q],i.type).n,w[q]===undefined?'':WQ[w[q]]])};
const MEL=['sword','great','dagger','rapier','saber','axe','gaxe','halberd','scythe','spear','cleaver','mace','hammer','wyrm','kord','harp','kotw'];
// wplata wybory w kolejność pracy
export const withPicks=(q,it)=>{const t=it.type,metal=isMetal(it.tier)&&MEL.includes(t),L=[...q];if(metal&&!L.includes('quench')){const g=L.findIndex(x=>/^grind/.test(x));L.splice(g<0?L.length:g,0,'quench')}
  const f=L.findIndex(x=>/^(hammer|draw|charge|pour|bend|carve)/.test(x));L.splice(f<0?0:f,0,'p_form');L.push('p_fit');return L};
