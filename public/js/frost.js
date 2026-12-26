// Zamarznięte Morze (zaślepka: na razie wyżyny pod inną nazwą)
import {makeHighland} from './highland.js';
export const needFrost=async()=>{};
export function makeFrost(R,sd,out){const l=makeHighland(R,sd,out);l.name='frost';l.look='highland';l.mus=['highland','slope'];l.king=null;l.poi=l.poi.filter(p=>p.t!=='king');return l}
export const dressFrost=()=>{};
