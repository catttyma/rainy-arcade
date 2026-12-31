// Figures modelled in Blender for the tea house (tools/blender/tea-*.py) and the ways to set them up, after roofs-carved.js. A figure is
// painted in its own colours (the cat), in none (rocks), or carries the number of a paint per vertex, which gets its material here:
//   put(root,name,{0:paint,1:paint},x,y,z,{ry,rx,rz,s})   still things, baked with the house
//   piece(name,{0:paint,...})                             one geometry like fuse() of tea-props-kit.js, for part()
//   loose(name,{0:paint,...})                             [[geometry,material],...] for the kinds of things-shapes.js
//   stamp(B,name,paint,[x,y,z],[sx,sy,sz],ry,rx)          a rock written into a Builder
import * as T from 'three/webgpu'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {loadCarved} from './carve-load.js'
const models=await loadCarved(['cat-body','cat-head','cat-eye','cat-nose','cat-lid0','cat-lid1','cat-lid2','bellcore','belltext','bellrelief','clapper','bellhalf','bellbeam','kettle','pot','potlid','cup','tallcup','caddy','stove','sidepot','jar0','jar1','jar2','jar3','planter0','planter1','crock',
  'stool','lowstool','bench','coalbasket','flatbasket','flatbasket-ears','flatbasket-bow','sieve','cushion','pad','leaves','coal0','coal1','coal2','stonebench','rock0','rock1','rock2','rock3','pebble0','pebble1','pebble2','pebble3'].map(k=>'tea-'+k))
// Figures that repeat a part are put together here instead of being stored whole: [name, turn about y, scale, height].
function join(name,parts){
  const list=parts.map(([k,ry=0,[a,b,c]=[1,1,1],up=0])=>{const g=models['tea-'+k].clone();g.applyMatrix4(new T.Matrix4().makeRotationY(ry).multiply(new T.Matrix4().makeScale(a,b,c)).setPosition(0,up,0));return g})
  models['tea-'+name]=mergeGeometries(list)
}
const round=(k,n)=>Array.from({length:n},(_,i)=>[k,i/n*Math.PI*2])
join('bell',[['bellcore'],['belltext'],...round('bellrelief',4)]);join('bellframe',[['bellbeam'],...round('bellhalf',2)]);join('leaves',round('leaves',2))
join('hangbasket',[['flatbasket',0,[.93,1,.93]],['flatbasket-bow',0,[.93,1,.93]]]);join('basket',[['coalbasket',0,[.75,1,.75]],['flatbasket-ears',0,[.857,1,.857],.16]]);join('flatbasket',[['flatbasket'],['flatbasket-ears']])
export const model=name=>{const g=models['tea-'+name];if(!g)throw Error('no carved '+name);return g}
const cut=new Map()
// In 2126 moss starts where engine/bake.js finds the rim of a patch: at corners with fewer than four triangles. A carved stone has no rims,
// so corners that `where(x,y,z,shade)` picks are doubled, three triangles to each; the shape stays the same.
// level: a top that is flat enough to lie in one grain; without it every ripple turns the paint by 90 degrees.
export function mossy(name,where,level=false){
  const key='tea-'+name+'/moss';if(models[key])return name+'/moss'
  const g=model(name),A=g.attributes,I=Array.from(g.index.array),P=A.position.array,Q=A.normal.array,from=[],side=[],open=new Map(),count=[]
  // A top and a side never share a corner: the paint turns its grain at normal.y .62, and inside a triangle that shows as a dotted line.
  for(let k=0;k<I.length;k+=3){
    const [a,b,c]=[I[k]*3,I[k+1]*3,I[k+2]*3],x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],u=P[c]-P[a],v=P[c+1]-P[a+1],w=P[c+2]-P[a+2],nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u,f=ny/(Math.hypot(nx,ny,nz)||1),t=f>.62?1:f<-.62?2:0
    for(let e=0;e<3;e++){const i=I[k+e],id=i*3+t;let j=open.get(id);if(j===undefined||count[j]===3&&where(P[i*3],P[i*3+1],P[i*3+2],A.shade.array[i])){j=from.length;from.push(i);side.push(t);count.push(0);open.set(id,j)}count[j]++;I[k+e]=j}
  }
  const q=new T.BufferGeometry();for(const k in A){const s=A[k].itemSize,o=new Float32Array(from.length*s);from.forEach((i,j)=>{for(let e=0;e<s;e++)o[j*s+e]=A[k].array[i*s+e]});q.setAttribute(k,new T.BufferAttribute(o,s))}
  const N=q.attributes.normal.array;side.forEach((t,j)=>{const y=Q[from[j]*3+1],h=t===1?Math.max(y,.68):t===2?Math.min(y,-.68):Math.max(-.5,Math.min(.5,y));if(h===y)return
    const l=Math.hypot(N[j*3],N[j*3+2])||1e-6,m=Math.sqrt(1-h*h)/l;N[j*3]*=m;N[j*3+1]=h;N[j*3+2]*=m})
  q.setIndex(new T.BufferAttribute(new Uint32Array(I),1));if(level)side.forEach((t,j)=>{if(t!==1)return;const l=Math.hypot(N[j*3+1],N[j*3+2]);N[j*3]=0;N[j*3+1]/=l;N[j*3+2]/=l});models[key]=q;return name+'/moss'
}
// One geometry per paint number.
export function split(name){
  if(cut.has(name))return cut.get(name)
  const g=model(name),out={},c=g.attributes.tint?.array;if(!c){out[0]=g;cut.set(name,out);return out}
  const I=g.index.array,id=i=>Math.round(Math.sqrt(c[i*3])*255/8),to=new Int32Array(c.length/3).fill(-1),lists={}
  for(let i=0;i<I.length;i+=3)(lists[id(I[i])]??=[]).push(I[i],I[i+1],I[i+2])
  for(const k in lists){
    const from=[],idx=lists[k].map(i=>to[i]<0?(from.push(i),to[i]=from.length-1):to[i]),q=new T.BufferGeometry(),take=(a,s)=>{const o=new Float32Array(from.length*s);from.forEach((i,j)=>{for(let e=0;e<s;e++)o[j*s+e]=a[i*s+e]});return new T.BufferAttribute(o,s)}
    q.setAttribute('position',take(g.attributes.position.array,3));q.setAttribute('normal',take(g.attributes.normal.array,3));q.setAttribute('uv',new T.BufferAttribute(new Float32Array(from.length*2),2))
    const s=take(g.attributes.shade.array,1);from.forEach((i,j)=>{s.array[j]*=Math.sqrt(c[i*3+1])*255/128});q.setAttribute('shade',s);q.setIndex(new T.BufferAttribute(new Uint32Array(idx),1));out[k]=q
  }
  cut.set(name,out);return out
}
export function put(root,name,paints,x=0,y=0,z=0,{ry=0,rx=0,rz=0,s=1}={}){
  const p=split(name);for(const k in p){const m=paints[k]??paints[0];if(!m)continue
    const o=new T.Mesh(p[k],m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz,'YXZ');Array.isArray(s)?o.scale.set(...s):o.scale.setScalar(s);root.add(o)}
}
// tint: the figure's own colours times the paint's (white paint leaves them as they are); without it the cat takes the paint alone.
export function piece(name,paints,tint=false){
  const list=tint||name.startsWith('cat-')?[[model(name),paints[0]]]:Object.entries(split(name)).map(([k,g])=>[g,paints[k]??paints[0]]);let n=0,m=0;for(const [g] of list){n+=g.attributes.position.count;m+=g.index.count}
  const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),R=new Float32Array(n*4),I=new Uint32Array(m);let v=0,w=0
  for(const [g,q] of list){const a=g.attributes,l=a.position.count,s=a.shade.array,t=tint?a.tint.array:null,c=[q.color.r,q.color.g,q.color.b];P.set(a.position.array,v*3);N.set(a.normal.array,v*3)
    for(let i=0;i<l;i++){for(let e=0;e<3;e++)C[(v+i)*3+e]=c[e]*(t?t[i*3+e]:1)*s[i];R.set([q.roughness,q.metalness,q.userData.glow||0,0],(v+i)*4)}for(const i of g.index.array)I[w++]=i+v;v+=l}
  const o=new T.BufferGeometry();for(const [k,a,s] of [['position',P,3],['normal',N,3],['uv',new Float32Array(n*2),2],['color',C,3],['pbr',R,4]])o.setAttribute(k,new T.BufferAttribute(a,s));o.setIndex(new T.BufferAttribute(I,1));return o
}
// Loose things know colours and pictures only: the shade of hollows becomes a picture, a ramp from black to white.
let ramp;const shaded=new Map()
function ramped(m){
  if(!ramp){ramp=document.createElement('canvas');ramp.width=128;ramp.height=4;const g=ramp.getContext('2d');for(let i=0;i<128;i++){const v=(i+.5)/128,s=Math.round(255*(v<.0031308?v*12.92:1.055*v**(1/2.4)-.055));g.fillStyle=`rgb(${s},${s},${s})`;g.fillRect(i,0,1,4)}}
  if(!shaded.has(m)){const q=new T.MeshStandardMaterial({color:m.color,roughness:m.roughness,metalness:m.metalness});q.userData={...m.userData,kind:'label',canvas:ramp};shaded.set(m,q)}return shaded.get(m)
}
export const loose=(name,paints)=>Object.entries(split(name)).map(([k,g])=>{const q=g.clone(),s=g.attributes.shade.array,u=new Float32Array(s.length*2);for(let i=0;i<s.length;i++){u[i*2]=Math.min(.99,s[i]);u[i*2+1]=.5}q.setAttribute('uv',new T.BufferAttribute(u,2));q.deleteAttribute('shade');return[q,ramped(paints[k]??paints[0])]})
export function stamp(B,name,m,[x,y,z],[a,b,c],ry=0,rx=0){ // B.mossy: moss in the hollows and round the foot
  const g=model(B.mossy?mossy(name,(x,y,z,s)=>y<-.2||s<.9):name),P=g.attributes.position.array,N=g.attributes.normal.array,I=g.index.array,n=P.length/3,q=B.at(m,z),C=Math.cos(ry),S=Math.sin(ry),D=Math.cos(rx),E=Math.sin(rx),o=q.n;q.room(n,I.length)
  const turn=(x,y,z)=>{const v=y*D-z*E,w=y*E+z*D;return[x*C+w*S,v,w*C-x*S]}
  for(let i=0;i<n;i++){const p=turn(P[i*3]*a,P[i*3+1]*b,P[i*3+2]*c),k=turn(N[i*3]/a,N[i*3+1]/b,N[i*3+2]/c),l=Math.hypot(...k)||1;q.v(x+p[0],y+p[1],z+p[2],k[0]/l,k[1]/l,k[2]/l,0,0)}
  for(let i=0;i<I.length;i+=3)q.f(o+I[i],o+I[i+1],o+I[i+2])
}
