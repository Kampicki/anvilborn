// Ikony broni robionych przez gracza: rysowane raz, z prawdziwej bryły, prostym cieniowaniem
import {THREE} from './util.js';import {itemMesh} from './models.js';
let S0,rt,cv,cx,mt;const N=176,C=new Map,RB={};
const mat=()=>new THREE.ShaderMaterial({side:2,vertexShader:'attribute vec4 aMat;attribute vec3 color;varying vec3 n,c,v,p;varying vec4 m;void main(){n=normalize(normalMatrix*normal);c=color;m=aMat;p=position;vec4 q=modelViewMatrix*vec4(position,1.);v=-normalize(q.xyz);gl_Position=projectionMatrix*q;}',
 fragmentShader:`varying vec3 n,c,v,p;varying vec4 m;float h(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}
 void main(){vec3 N=normalize(n);if(!gl_FrontFacing)N=-N;vec3 V=vec3(0.,0.,1.),K=normalize(vec3(.35,.65,.68)),F=normalize(vec3(-.75,.1,.5));vec3 R=reflect(-V,N);float r=clamp(m.x,.06,1.),k=1.-r;
 float d=max(dot(N,K),0.),d2=max(dot(N,F),0.),sky=.5+.5*N.y;
 float env=mix(.55,mix(.10,.95,smoothstep(-.35,.75,R.y)),k)+k*1.5*smoothstep(1.-.10-.5*r,1.,dot(R,K))+k*.7*smoothstep(.80-.4*r,1.,dot(R,F));
 vec3 a=c*(m.y>.5?1.15:1.);vec3 o=a*(.30*sky+.10+1.25*d+vec3(.22,.28,.40)*d2)*(1.-m.y)+a*env*vec3(1.55,1.52,1.5)*m.y+vec3(.10)*k*k*smoothstep(.9,1.,dot(R,K))*(1.-m.y);
 o+=a*m.z*.9;float rim=pow(1.-max(N.z,0.),3.);o+=vec3(.30,.27,.22)*rim*(.12+.4*m.y);o=o*(2.51*o*1.25+.03)/(o*1.25*(2.43*o*1.25+.59)+.14);gl_FragColor=vec4(pow(clamp(o,0.,1.),vec3(1./2.2)),1.);}`});
const ROT={bow:1},LONG=['spear','harp','halberd','staff'];
// kilka wersji tej samej broni w jednej skali, żeby różnice długości były widoczne
export function picSet(R,L,zm){const fr={zm,e:0,x0:1e9,y0:1e9,x1:-1e9,y1:-1e9};for(const i of L)liveIcon(R,i,{fr,m:1});return L.map(i=>liveIcon(R,i,{fr,n:352}))}
export function liveIcon(R,i,o_){const key=JSON.stringify([i.type,i.tier,i.q>=3?i.q:0,i.q>=3?i.aff:0,i.mk,i.s,i.d]);if(!o_&&C.has(key))return C.get(key);
  const N=o_?.n||176;S0??=new THREE.Scene();mt??=mat();if(!o_?.m)[rt,cv,cx]=RB[N]??=(()=>{const c=document.createElement('canvas');c.width=c.height=N;return[new THREE.WebGLRenderTarget(N,N,{samples:4}),c,c.getContext('2d')]})();
  const src=itemMesh(i),m=new THREE.Mesh(src.geometry,mt),g=new THREE.Group(),q=new THREE.Group(),t=i.type;src.material.dispose?.();
  if(t==='bow'){m.rotation.y=Math.PI/2;q.add(m);q.rotation.set(0,.35,.75)}else if(/^(helm|chest|hands|boots|cape)$/.test(t)){q.add(m);q.rotation.set(t==='hands'?1.3:.10,t==='cape'?Math.PI-.3:-.42,0)}else if(t==='shield'){q.add(m);q.rotation.set(.12,-.38,0)}else{m.rotation.set(-Math.PI/2,0,0);const q2=new THREE.Group();q2.add(m);q2.rotation.y=Math.PI/2+(t==='scythe'||t==='halberd'?.12:.35);q.add(q2);q.rotation.z=-.78}
  g.add(q);S0.add(g);g.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(g,true),c=b.getCenter(new THREE.Vector3()),z=b.getSize(new THREE.Vector3()),L=LONG.includes(t)&&!o_;let e=Math.max(z.x,z.y)*(L?.32:.55);if(o_){const f=o_.fr;if(o_.m){f.x0=Math.min(f.x0,b.min.x);f.y0=Math.min(f.y0,b.min.y);f.x1=Math.max(f.x1,b.max.x);f.y1=Math.max(f.y1,b.max.y);S0.remove(g);src.geometry.dispose();return}c.x=(f.x0+f.x1)/2;c.y=(f.y0+f.y1)/2;e=Math.max(f.x1-f.x0,f.y1-f.y0)*.53;if(f.zm){e*=f.zm;c.x=f.x0+e*.92;c.y=f.y0+e*.92}}if(L){c.x=b.max.x-e*.96;c.y=b.max.y-e*.96}
  const cam=new THREE.OrthographicCamera(-e,e,e,-e,.01,20);cam.position.set(c.x,c.y,c.z+6);cam.lookAt(c);
  const o=R.getRenderTarget(),oa=R.getClearAlpha(),oc=R.getClearColor(new THREE.Color),au=R.autoClear,su=R.shadowMap.needsUpdate;R.shadowMap.needsUpdate=false;R.autoClear=true;R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(S0,cam);const px=new Uint8Array(N*N*4);R.readRenderTargetPixels(rt,0,0,N,N,px);R.setRenderTarget(o);R.setClearColor(oc,oa);R.autoClear=au;R.shadowMap.needsUpdate=su;S0.remove(g);src.geometry.dispose();
  const im=cx.createImageData(N,N),D=im.data;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const s=((N-1-y)*N+x)*4,w=(y*N+x)*4,a=px[s+3];if(!a)continue;const f=255/a;D[w]=px[s]*f;D[w+1]=px[s+1]*f;D[w+2]=px[s+2]*f;D[w+3]=a}cx.putImageData(im,0,0);const u=cv.toDataURL();if(o_)return u;if(C.size>90)C.delete(C.keys().next().value);C.set(key,u);return u}
