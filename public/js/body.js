import {THREE} from './util.js';
// odcięcie: wierzchołki należą odtąd w całości do jednej ze stron
export function cutBody(rig,name){for(const m of rig.skins)cut(m,rig.j,name)}
function cut(mesh,J,name){const ids=new Set();J[name].traverse(o=>{const i=mesh.userData.names.findIndex(n=>J[n]===o);if(i>=0)ids.add(i)});let g=mesh.geometry;
  if(!mesh.userData.own){const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,k==='skinWeight'?new THREE.BufferAttribute(Float32Array.from(g.attributes[k].array,x=>x/(g.attributes[k].normalized?255:1)),4):g.attributes[k]);{const l=g.userData.lod;q.setIndex(l?new THREE.BufferAttribute(g.index.array.slice(0,l[0]),1):g.index.clone())}g=mesh.geometry=q;mesh.userData.own=true;mesh.frustumCulled=false}
  const I=g.attributes.skinIndex.array,W=g.attributes.skinWeight.array,n=W.length/4,side=new Uint8Array(n);for(let i=0;i<n;i++){let s=0;for(let q=0;q<4;q++)if(W[i*4+q]>0&&ids.has(I[i*4+q]))s+=W[i*4+q];const on=s>.5;side[i]=on;const t=on?s:1-s;for(let q=0;q<4;q++)W[i*4+q]=t>0&&ids.has(I[i*4+q])===on?W[i*4+q]/t:0}
  const a=g.index.array,o=[];for(let i=0;i<a.length;i+=3)if(side[a[i]]===side[a[i+1]]&&side[a[i]]===side[a[i+2]])o.push(a[i],a[i+1],a[i+2]);g.setIndex(o);g.attributes.skinWeight.needsUpdate=true}
