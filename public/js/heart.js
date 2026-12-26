// Serce Lewiatana: sala Marzanny (zaślepka)
import {makeThrone} from './crypt.js';
import {dressTomb} from './halls.js';
export const needHeart=async()=>{};
export const makeHeart=(R,G)=>{const l=makeThrone(R);dressTomb(l,l.scene);return l};
