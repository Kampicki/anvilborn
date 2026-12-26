// Makieta Zamarzniętego Morza na stole z mapą
import {B,M,stdMat} from './util.js';
export const PT3=[[0,6.9],[1.8,4.4],[-1.8,1.8],[1.7,-.8],[-1.4,-3.3],[0,-5.6]];
export const iceBoard={h:()=>.12,build(A,g){const b=new B();b.box(0x9fd4dc,10.2,1.5,16.2,[0,-.74,0],[0,0,0],[.12,.1,0,0]);const m=stdMat();A.mats[3].push(m);g.add(b.mesh(m))}};
