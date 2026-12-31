// OWNER: forest-station. Iron, brass and enamel of the waiting room and platform, modelled in Blender (tools/blender/forest-station-iron.py).
// One gzipped file holds every piece as streams of differences. put(root,name,paints,x,y,z,ry) sets a still piece for the baker,
// add(g,name,paints) puts one into a part of the rig (without the shade of its hollows, which the rig does not know).
import * as T from 'three/webgpu'
const answer=await fetch(new URL('../../models/forest-station.bin',import.meta.url));if(!answer.ok)throw Error('model forest-station '+answer.status)
const B=await new Response(answer.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),D=new DataView(B),U=new Uint8Array(B),count=D.getUint32(4,true),pieces=[]
let at=8,V=0,I=0
for(let i=0;i<count;i++,at+=56){const n=D.getUint32(at+24,true),t=D.getUint32(at+28,true);pieces.push({name:String.fromCharCode(...U.subarray(at,at+24)).replace(/\0+$/,''),n,t,v0:V,i0:I,box:new Float32Array(B.slice(at+32,at+56))});V+=n;I+=t*3}
const wide=len=>{const lo=at,hi=at+len;at+=len*2;return i=>U[lo+i]|U[hi+i]<<8},slim=len=>{const lo=at;at+=len;return i=>U[lo+i]}
const P=[0,1,2].map(()=>wide(V)),N=[0,1,2,3].map(()=>slim(V)),X=wide(I),made=new Map()
for(const p of pieces){
  const {n,t,v0,i0,box}=p,pos=new Float32Array(n*3),nor=new Float32Array(n*3),dim=new Float32Array(n),idx=new Uint16Array(t*3)
  P.forEach((f,k)=>{let a=0;for(let i=0;i<n;i++){a=a+f(v0+i)&65535;pos[i*3+k]=box[k]+a/4095*box[k+3]}})
  N.forEach((f,k)=>{let a=0;for(let i=0;i<n;i++){a=a+f(v0+i)&255;if(k<3)nor[i*3+k]=(a<<24>>24)/127;else dim[i]=a/255}})
  let a=0;for(let i=0;i<t*3;i++)idx[i]=a=a+X(i0+i)&65535
  const g=new T.BufferGeometry(),set=(k,v,m)=>g.setAttribute(k,new T.BufferAttribute(v,m));set('position',pos,3);set('normal',nor,3);set('uv',new Float32Array(n*2),2);set('shade',dim,1);g.setIndex(new T.BufferAttribute(idx,1));made.set(p.name,g)
}
const each=(name,paints,f)=>{for(const k in paints)f(made.get(name+'-'+k),paints[k])}
export const put=(root,name,paints,x,y,z,ry=0,rz=0)=>each(name,paints,(g,m)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(0,ry,rz);root.add(o)})
const bare=new Map(),still=g=>{if(!bare.has(g)){const c=g.clone();c.deleteAttribute('shade');bare.set(g,c)}return bare.get(g)}
export const add=(group,name,paints)=>each(name,paints,(g,m)=>group.add(new T.Mesh(still(g),m)))
