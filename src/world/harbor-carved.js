// Fittings modelled in Blender (tools/blender/harbor-gear.py, harbor-tetra.py): loads them and dresses them for one-draw moving things.
import * as T from 'three/webgpu'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {loadCarved} from './carve-load.js'
import {hash} from './tea-terrain-stone.js'
const gear=await loadCarved(['bollard','turns','coil0','coil1','tyre','bell','hauler','hatch','cabin0','cabin1','inside1','gull','glide','wing'].map(n=>'harbor-'+n))
export const carved=n=>gear['harbor-'+n]
// A static piece: baked with the rest, its hollows darkened by the shade it carries.
export function stand(root,name,mat,x,y,z,yaw=0,{rx=0,rz=0,s=1}={}){const o=new T.Mesh(carved(name),mat);o.position.set(x,y,z);o.rotation.set(rx,yaw,rz,'YXZ');o.scale.setScalar(s);root.add(o);return o}
export const coil=(root,mat,x,y,z,i,R=.25)=>stand(root,i%3===1?'coil1':'coil0',mat,x,y,z,hash(i,3,61)*6.28,{s:Math.min(1.08,R/.25)})
// The same as fuse() makes: colour and (roughness, metalness, glow, kind) at every vertex. tone(colour) may fade what is painted.
const c=new T.Color()
export function dressed(name,{color=0xffffff,rough=.6,metal=0,glow=0,kind=0,tone,at}={}){
  const g=carved(name),n=g.attributes.position.count,o=new T.BufferGeometry(),t=g.attributes.tint?.array,s=g.attributes.shade.array,q=new Float32Array(n*3),p=new Float32Array(n*4)
  for(let i=0;i<n;i++){if(t)c.setRGB(t[i*3],t[i*3+1],t[i*3+2]);else c.set(color);tone?.(c);const k=s[i];q[i*3]=c.r*k;q[i*3+1]=c.g*k;q[i*3+2]=c.b*k;p.set([rough,metal,glow,kind],i*4)}
  for(const k of ['position','normal','uv'])o.setAttribute(k,g.attributes[k].clone());o.setAttribute('color',new T.BufferAttribute(q,3));o.setAttribute('pbr',new T.BufferAttribute(p,4));o.setIndex(g.index);return at?o.applyMatrix4(at):o
}
export const join=l=>mergeGeometries(l)
