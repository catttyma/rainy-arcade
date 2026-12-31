// The things of the street modelled in Blender (tools/blender/street-*.py, packed by street-pack.py into one file). A model has
// several parts, each with its own material; its vertices carry the shade of hollows and two masks.
//   part('street-cat-head',{0:fur,1:eye}) -> [[geometry,material],...]   a prototype for stamp(), like proto() of props_lib.js
//   pick(name,id,paint,a?,b?) -> [geometry,material]   one part; the masks mix the colours a and b over the paint's own
import * as T from 'three/webgpu'
const models=await (async()=>{
  const r=await fetch(new URL('../../models/street-things.bin',import.meta.url));if(!r.ok)throw Error('street models '+r.status)
  const b=await new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer(),k=new DataView(b).getUint32(0,true),out=new Map(),u=new Uint8Array(b);let at=4+k
  for(const [name,n,t,...box] of JSON.parse(new TextDecoder().decode(u.subarray(4,at)))){out.set(name,{at,n,t,box});at+=n*13+t*6}
  return{u,out}
})()
// name -> Map(part number -> geometry with position, normal, uv (the masks), shade)
export function split(name){
  const m=models.out.get(name);if(!m)throw Error('no carved '+name)
  const {n,t,box}=m,u=models.u,P=new Uint16Array(n*3),B=new Uint8Array(n*7),I=new Uint16Array(t*3);let o=m.at
  for(let c=0;c<3;c++)for(let i=0,v=0;i<n;i++){const q=c*n+i,z=u[o+q]|u[o+n*3+q]<<8;v+=z>>>1^-(z&1);P[i*3+c]=v}
  o+=n*6;for(let c=0;c<7;c++)for(let i=0,v=0;i<n;i++)B[i*7+c]=v=v+u[o+c*n+i]
  o+=n*7;for(let i=0,h=0;i<t*3;i++){const v=h-(u[o+i]|u[o+t*3+i]<<8);I[i]=v;if(v===h)h++}
  const bins=new Map(),to=new Int32Array(n).fill(-1);for(let i=0;i<I.length;i++){const v=I[i],k=B[v*7+4];let b=bins.get(k);if(!b)bins.set(k,b={v:[],i:[]});if(to[v]<0){to[v]=b.v.length;b.v.push(v)}b.i.push(to[v])}
  const out=new Map();for(const [k,{v,i}] of bins){const c=v.length,g=new T.BufferGeometry(),p=new Float32Array(c*3),q=new Float32Array(c*3),s=new Float32Array(c),w=new Float32Array(c*2)
    v.forEach((a,j)=>{for(let x=0;x<3;x++){p[j*3+x]=box[x]+P[a*3+x]/65535*box[x+3];q[j*3+x]=(B[a*7+x]<<24>>24)/127}s[j]=B[a*7+3]/255;w[j*2]=B[a*7+5]/255;w[j*2+1]=B[a*7+6]/255})
    g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(q,3));g.setAttribute('uv',new T.BufferAttribute(w,2));g.setAttribute('shade',new T.BufferAttribute(s,1));g.setIndex(i);out.set(k,g)}
  return out
}
const cut=new Map(),parts=name=>{if(!cut.has(name))cut.set(name,split(name));return cut.get(name)}
const x=new T.Color(),y=new T.Color(),z=new T.Color()
// Colours of a part from its masks, written as the `tint` that engine/bake.js understands.
function tinted(g,of,a,b){
  const o=g.clone(),u=g.attributes.uv,n=u.count,t=new Float32Array(n*3);y.set(a);if(b!==undefined)z.set(b)
  for(let i=0;i<n;i++){x.copy(of).lerp(y,u.getX(i));if(b!==undefined)x.lerp(z,u.getY(i));x.toArray(t,i*3)}
  o.setAttribute('tint',new T.BufferAttribute(t,3));return o
}
const picked=new Map()
export function pick(name,id,of,a,b){
  const k=[name,id,of.uuid,a,b].join();if(!picked.has(k)){const g=parts(name).get(id);if(!g)throw Error(name+' has no part '+id);picked.set(k,[a===undefined?g:tinted(g,of.color,a,b),of])}
  return picked.get(k)
}
// mats: part number -> material, or [paint,a,b] for masks, or null to leave it out.
export function part(name,mats){
  const out=[];for(const k of parts(name).keys()){const m=mats[k];if(m===null)continue;if(!m)throw Error(name+' has a part '+k);out.push(Array.isArray(m)?pick(name,k,...m):pick(name,k,m))}return out
}
export const put=(g,[geo,m],x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>{const q=new T.Mesh(geo,m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);if(s!==1)q.scale.setScalar(s);g.add(q);return q}
