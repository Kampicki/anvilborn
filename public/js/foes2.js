// Mieszkańcy Zamarzniętego Morza (zaślepki na starych potworach)
import {KIND} from './enemies.js';
const N={minog:['hound','Minóg'],wielo:['bandit','Wielorybnik'],pustel:['spider','Pustelnik'],syrena:['zjawa','Syrena'],balwan:['golem','Bałwan'],wydrzyk:['bat','Wydrzyk'],morsun:['kolos','Morsun'],latarnik:['troll','Latarnik']};
for(const k in N)if(!KIND[k])KIND[k]={...KIND[N[k][0]],n:N[k][1]};
