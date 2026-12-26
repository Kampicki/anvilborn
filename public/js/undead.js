// Zjawa i Grabarz: mieszkańcy katakumb
import {THREE,B,M,rng,lerp} from './util.js';
import {assemble,buildTroll,buildSkel,stick} from './models.js';
import {limb} from './world.js';import {lite} from './stroje.js';
import {blk,sheet,skullAt} from './kit.js';
/* zjawa: przezroczysty kościotrup w całunie, dłonie jak szpony */
export function buildGhost(v=0){const r=lite(assemble('skel',(j,add)=>{for(const m of j.M)if(!m.mat.startsWith('helm'))add(m)},{ghost:1}),['bones','gear']),own=(b,to,p)=>{const m=new THREE.Mesh(b.geo(),r.mat);if(p)m.position.set(...p);r.j[to].add(m);r.own.push(m.geometry);return m},C=[0x9ab8c4,0x9ac4b4,0x8ab4d0][v]??0x9ab8c4;
  {const b=new B();sheet(b,C,(u,q)=>{const a=(u-.5)*Math.PI*2,w=Math.sin(a*7+1)*.02*q,R=lerp(.20,.36,q)+w;return[Math.sin(a)*R,.16-q*(1.02+.16*Math.sin(a*5)),Math.cos(a)*R*.8]},30,9,M.cloth);own(b,'h')}
  {const b=new B();sheet(b,C,(u,q)=>{const a=(u-.5)*Math.PI*1.55+Math.PI,R=lerp(.10,.26,Math.pow(q,.6));return[Math.sin(a)*R*1.1,.50-q*.44+.02*Math.sin(a*6),Math.cos(a)*R*.85]},24,6,M.cloth);own(b,'t')}
  {const b=new B();sheet(b,C,(u,q)=>{const a=(u-.5)*Math.PI*1.5+Math.PI,R=.150*Math.sin(.02+q*2.0);return[Math.sin(a)*R,.275-q*.36-.05*q*q,Math.cos(a)*R+.004]},20,7,M.cloth);for(const s of[-1,1])b.sph(0x9af0ff,.012,[s*.0305,.135,.074],[0,0,0],[.4,0,3.2,0],8);own(b,'hd')}
  for(const e of['L','R']){const b=new B();sheet(b,C,(u,q)=>{const a=(u-.5)*Math.PI*2,R=lerp(.05,.12,q);return[Math.sin(a)*R,.02-q*.30-(q>.8?.10*Math.max(0,Math.cos(a)):0),Math.cos(a)*R]},14,5,M.cloth);own(b,'f'+e)}
  for(const s of['R','L']){const b=new B();for(let i=0;i<4;i++)limb(b,0xc8dcd8,[(i-1.5)*.018,0,.02],[(i-1.5)*.034,-.02,.20],.009,.001,M.bone,5);stick(r,s,b)}
  r.gm=r.mats;for(const m of r.mats){m.transparent=true;m.opacity=.55;m.depthWrite=false;m.color.setRGB(.30,.48,.58)}for(const m of r.skins)m.renderOrder=4;r.root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.renderOrder=4}});r.tip=[.02,.22];r.blood=0;r.cuts=[];return r}
/* grabarz: blady olbrzym w kapturze, macha nagrobkiem na drągu */
export function buildGrab(v=0){const r=buildTroll(2,{grab:1});for(const m of r.j.hR.children.slice())if(m.isMesh&&!m.isSkinnedMesh){m.removeFromParent()}for(const m of new Set(r.skins.map(q=>q.material)))if(m!==r.mat&&m!==r.fur?.material)m.color?.multiply(new THREE.Color(1.15,1.08,1.0));
  const b=new B(),S=0x74706a;limb(b,0x3e2e22,[0,.02,-.30],[.02,-.01,.62],.045,.05,M.wood,8);limb(b,0x3e2e22,[.02,-.01,.62],[0,0,1.25],.05,.055,M.wood,8);for(const z of[.52,.70])b.tor(0x4a423c,.066,.018,[0,0,z],[0,0,0],M.rust);blk(b,S,.17,.62,.78,[0,0,1.05],[0,0,0],M.stone,.05,.03);b.put(new THREE.CylinderGeometry(.31,.31,.17,20,1,false,0,Math.PI),S,[0,0,1.42],[0,0,Math.PI/2],[1,1,1],M.stone);for(const e of[-1,1]){blk(b,0x2a2826,.012,.05,.40,[e*.088,0,1.16],[0,0,0],M.stone,.1,.004);blk(b,0x2a2826,.012,.24,.05,[e*.088,0,1.26],[0,0,0],M.stone,.1,.004)}for(let i=0;i<3;i++)b.tor(0x4a423c,.20,.016,[0,0,.80+i*.13],[0,0,0],M.rust,Math.PI*2,[.62,1.65,1]);stick(r,'R',b);
  const own=(q,to,p)=>{const m=new THREE.Mesh(q.geo(),r.mat);m.castShadow=true;if(p)m.position.set(...p);r.j[to].add(m);r.own.push(m.geometry)};
  {const q=new B();for(let i=0;i<9;i++){const a=(i-4)*.36;skullAt(q,[Math.sin(a)*.30,.34-.10*Math.cos(a)-(1-Math.abs(a)/1.5)*.12,.16+Math.cos(a)*.16],.78,a)}own(q,'t')}
  {const q=new B(),c=0x3a3026;sheet(q,c,(u,k)=>{const a=(u-.5)*Math.PI*1.62+Math.PI,R=.235*Math.sin(.28+k*1.75)+.02;return[Math.sin(a)*R,.335-k*.36,Math.cos(a)*R*1.05-.01]},24,8,M.cloth);own(q,'hd')}
  {const q=new B(),c=0x33291f;sheet(q,c,(u,k)=>{const a=(u-.5)*Math.PI*1.25+Math.PI,R=lerp(.30,.52,k)+.02*Math.sin(a*9)*k;return[Math.sin(a)*R,.42-k*1.05-(k>.85?.12*Math.sin(a*11):0),Math.cos(a)*R*.72]},26,8,M.cloth);own(q,'t')}
  r.tip=[.7,1.5];return r}
