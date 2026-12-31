// OWNER: roofs. Figures modelled in Blender for the roofs (tools/blender/roofs-*.py) and the ways to set them up. A figure is painted in
// its own colours (pigeons, sack, vegetables) or carries the number of a paint per vertex, which gets its material here:
//   put(root,name,{0:paint,1:paint},x,y,z,{ry,s})   still things, baked with the houses
//   piece(name,{0:paint,...})                       one geometry for part(): things that are carried or turned
//   loose(name,{0:paint,...})                       [[geometry,material],...] for the kinds of things.js
import * as T from 'three/webgpu'
import {label,random} from '../kit.js'
import {loadCarved} from './carve-load.js'
export const models=await loadCarved(('pigeon pigeon-fly pigeon-wing sack drinker trough nest tyre bucket chair stool foam bed brick pot-a pot-b pot-c basket tank valve meter gas cooler dish vent drum table thermos radio glass peanuts can truss truss-far squash').split(' ').map(k=>'roofs-'+k))
export const model=name=>models['roofs-'+name]
const cut=new Map()
// One geometry per paint number.
export function split(name){
  if(cut.has(name))return cut.get(name)
  const g=model(name),c=g.attributes.tint.array,I=g.index.array,out={},id=i=>Math.round(Math.sqrt(c[i*3])*255/8),to=new Int32Array(c.length/3).fill(-1)
  const lists={};for(let i=0;i<I.length;i+=3)(lists[id(I[i])]??=[]).push(I[i],I[i+1],I[i+2])
  for(const k in lists){
    const from=[],idx=lists[k].map(i=>to[i]<0?(from.push(i),to[i]=from.length-1):to[i]),q=new T.BufferGeometry(),take=(a,s)=>{const o=new Float32Array(from.length*s);from.forEach((i,j)=>{for(let e=0;e<s;e++)o[j*s+e]=a[i*s+e]});return new T.BufferAttribute(o,s)}
    q.setAttribute('position',take(g.attributes.position.array,3));q.setAttribute('normal',take(g.attributes.normal.array,3));q.setAttribute('uv',new T.BufferAttribute(new Float32Array(from.length*2),2))
    const s=take(g.attributes.shade.array,1);from.forEach((i,j)=>{s.array[j]*=Math.sqrt(c[i*3+1])*255/128});q.setAttribute('shade',s);q.setIndex(new T.BufferAttribute(new Uint32Array(idx),1));out[k]=q
  }
  cut.set(name,out);return out
}
const seat=(m,x,y,z,{ry=0,rx=0,rz=0,s=1}={})=>{m.position.set(x,y,z);m.rotation.set(rx,ry,rz,'YXZ');Array.isArray(s)?m.scale.set(...s):m.scale.setScalar(s);return m}
export function put(root,name,paints,x,y,z,o){const p=split(name);for(const k in p){const m=paints[k]??paints[0];if(m)root.add(seat(new T.Mesh(p[k],m),x,y,z,o))}}
// One paint of a figure with a picture laid round it once: u runs along the front, over the corners and to the middle of each end.
export function wrapped(name,id,hx,hz,h){const g=split(name)[id].clone(),p=g.attributes.position.array,u=g.attributes.uv.array;for(let i=0;i<u.length/2;i++){const x=p[i*3],z=Math.abs(p[i*3+2]);u[i*2]=.5+Math.sign(x)*(Math.abs(x)+Math.max(0,hz-z))/(hx+hz)*.495;u[i*2+1]=Math.min(.995,Math.max(.005,p[i*3+1]/h))}g.deleteAttribute('shade');return g}
export const stand=(root,g,m,x,y,z,o)=>root.add(seat(new T.Mesh(g,m),x,y,z,o))
// A figure in its own colours; `m` gives roughness and finish.
export function coloured(root,name,m,x,y,z,o){root.add(seat(new T.Mesh(model(name),m),x,y,z,o))}
function join(list){ // [geometry,colour,pbr] -> one geometry
  let n=0,m=0;for(const [g] of list){n+=g.attributes.position.count;m+=g.index.count}
  const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2),C=new Float32Array(n*3),R=new Float32Array(n*3),I=new Uint32Array(m);let v=0,w=0
  for(const [g,c,r] of list){const a=g.attributes,l=a.position.count,s=a.shade.array,t=c?null:a.tint.array;P.set(a.position.array,v*3);N.set(a.normal.array,v*3);for(let i=0;i<l;i++){for(let e=0;e<3;e++){C[(v+i)*3+e]=(c?c[e]:t[i*3+e])*s[i];R[(v+i)*3+e]=r[e]}}for(const i of g.index.array)I[w++]=i+v;v+=l}
  const q=new T.BufferGeometry();for(const [k,a,s] of [['position',P,3],['normal',N,3],['uv',U,2],['color',C,3],['pbr',R,3]])q.setAttribute(k,new T.BufferAttribute(a,s));q.setIndex(new T.BufferAttribute(I,1));return q
}
export function piece(name,paints){const p=split(name);return join(Object.keys(p).filter(k=>paints[k]??paints[0]).map(k=>{const m=paints[k]??paints[0];return[p[k],[m.color.r,m.color.g,m.color.b],[m.roughness,m.metalness,m.userData.glow||0]]}))}
// Loose things know colours and pictures only: the shade of hollows becomes a picture, a ramp from black to white.
let ramp;const shaded=new Map()
function ramped(m){
  if(!ramp){ramp=document.createElement('canvas');ramp.width=128;ramp.height=4;const g=ramp.getContext('2d');for(let i=0;i<128;i++){const v=(i+.5)/128,s=Math.round(255*(v<.0031308?v*12.92:1.055*v**(1/2.4)-.055));g.fillStyle=`rgb(${s},${s},${s})`;g.fillRect(i,0,1,4)}}
  if(!shaded.has(m)){const q=new T.MeshStandardMaterial({color:m.color,roughness:m.roughness,metalness:m.metalness});q.userData={...m.userData,kind:'label',canvas:ramp};shaded.set(m,q)}return shaded.get(m)
}
export function loose(name,paints){return Object.entries(split(name)).filter(([k])=>paints[k]??paints[0]).map(([k,g])=>{const q=g.clone(),s=g.attributes.shade.array,u=new Float32Array(s.length*2);for(let i=0;i<s.length;i++){u[i*2]=Math.min(.99,s[i]*.8);u[i*2+1]=.5}q.setAttribute('uv',new T.BufferAttribute(u,2));q.deleteAttribute('shade');return[q,ramped(paints[k]??paints[0])]})}

// White polystyrene: faint beads, a few dents and scuffs, splashed earth at the foot. The touch of light it gives itself is that of
// foam, and keeps the rain streaks of the houses off it.
export function styro(n,ground='#d9dad5'){
  const q=random(60+n),m=label(1024,300,(c,w,h)=>{c.fillStyle=ground;c.fillRect(0,0,w,h);for(let i=0;i<5200;i++){const v=q();c.fillStyle=v<.5?`rgba(120,122,118,${.05+q()*.09})`:`rgba(255,255,252,${.08+q()*.16})`;c.beginPath();c.arc(q()*w,q()*h,1.6+q()*2.2,0,7);c.fill()}
    for(const [v,k] of [[.235,.22],[.765,.0]])if(k){const g=c.createLinearGradient(0,h*v,0,h*(v+.07));g.addColorStop(0,`rgba(70,72,72,${k})`);g.addColorStop(1,'rgba(70,72,72,0)');c.fillStyle=g;c.fillRect(0,h*v,w,h*.07)}
    for(let i=0;i<9;i++){const x=q()*w,y=h*(.32+q()*.55),a=5+q()*13,b=3+q()*7;c.save();c.translate(x,y);c.rotate(q()*3);c.fillStyle='rgba(78,80,80,.30)';c.beginPath();c.ellipse(0,0,a,b,0,0,7);c.fill();c.fillStyle='rgba(255,255,252,.5)';c.beginPath();c.ellipse(1,2.4,a*.86,b*.72,0,0,7);c.fill();c.restore()}
    const g=c.createLinearGradient(0,h,0,h*.70);g.addColorStop(0,'rgba(84,66,46,.42)');g.addColorStop(.35,'rgba(96,80,60,.16)');g.addColorStop(1,'rgba(96,80,60,0)');c.fillStyle=g;c.fillRect(0,h*.7,w,h*.3)
    for(let i=0;i<120;i++){c.fillStyle=`rgba(74,56,38,${.10+q()*.22})`;c.beginPath();c.arc(q()*w,h*(1-.24*q()**2.2),1.2+q()*3.4,0,7);c.fill()}},.055,.9);return m
}
