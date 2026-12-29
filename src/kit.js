// Shared modelling kit. Every static opaque mesh is merged into a few draws by engine/bake.js.
import * as T from 'three/webgpu'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// World contract (metres). Street runs along Z; the viaduct end is -Z, the temple end +Z.
export const street={road:4,shop:7.5,curb:.15,ceiling:3.5,lot:5,z0:-45,z1:45}
export const bounds={x:7.15,z0:-46,z1:46}
export const start={x:1.6,z:20,yaw:.06,pitch:.02}

// Procedural finishes, evaluated in world space by engine/material.js. Order is the shader id.
export const finishes=['plain','concrete','mosaic','asphalt','corrugated','wood','terrazzo','brick','plaster','rust','rooftile','stone']

const paints=new Map(),shapes=new Map(),up=new T.Vector3(0,1,0),v=new T.Vector3()
const shape=(k,f)=>{if(!shapes.has(k))shapes.set(k,f());return shapes.get(k)}

// Opaque paint. `glow` is emitted radiance relative to colour (0 none, 1 dim, 4 lamp, 10 tube).
export function paint(color,rough=.65,metal=0,{glow=0,finish='plain'}={}){
  const c=new T.Color(color),k=[c.getHex(),rough,metal,glow,finish].join('/')
  if(!paints.has(k)){
    if(!finishes.includes(finish))throw Error('unknown finish '+finish)
    const m=new T.MeshStandardMaterial({color:c,roughness:rough,metalness:metal})
    m.userData={kind:'paint',glow,finish:finishes.indexOf(finish)};paints.set(k,m)
  }
  return paints.get(k)
}
// Canvas artwork, packed into a shared atlas. Mesh UVs must stay in 0..1. `glow` lights it from behind.
export function label(w,h,draw,glow=0,rough=.55){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
  const m=new T.MeshStandardMaterial({roughness:rough});m.userData={kind:'label',canvas:c,glow};return m
}
// Clear glass (transparent, never casts shadows).
const panes=new Map()
export function glass(color=0xbfd6d8,opacity=.16){
  const k=color+'/'+opacity
  if(!panes.has(k)){const m=new T.MeshStandardMaterial({color,roughness:.06,transparent:true,opacity,depthWrite:false});m.userData={kind:'glass'};panes.set(k,m)}
  return panes.get(k)
}

export function mesh(p,geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);p.add(m);return m}
export function group(p,x=0,y=0,z=0,ry=0){const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g);return g}
// Centre position, full size.
export function box(p,mat,x,y,z,w,h,d,rx=0,ry=0,rz=0){const m=mesh(p,shape('b',()=>new T.BoxGeometry()),mat,x,y,z,rx,ry,rz);m.scale.set(w,h,d);return m}
export function slab(p,mat,x,y,z,w,h,d,r=.02,rx=0,ry=0,rz=0){return mesh(p,shape(['s',w,h,d,r].join(),()=>new RoundedBoxGeometry(w,h,d,2,r)),mat,x,y,z,rx,ry,rz)}
export function rod(p,mat,x1,y1,z1,x2,y2,z2,r,n=8){
  const m=mesh(p,shape('r'+n,()=>new T.CylinderGeometry(1,1,1,n)),mat,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2)
  v.set(x2-x1,y2-y1,z2-z1);m.scale.set(r,v.length(),r);m.quaternion.setFromUnitVectors(up,v.normalize());return m
}
export function ball(p,mat,x,y,z,rx,ry=rx,rz=rx){const m=mesh(p,shape('o',()=>new T.SphereGeometry(1,16,10)),mat,x,y,z);m.scale.set(rx,ry,rz);return m}
// Upright picture facing +Z before rotation.
export function sheet(p,mat,x,y,z,w,h,rx=0,ry=0,rz=0){const m=mesh(p,shape('p',()=>new T.PlaneGeometry()),mat,x,y,z,rx,ry,rz);m.scale.set(w,h,1);return m}
// Tube through points [[x,y,z],...], e.g. cables and pipes.
export function tube(p,mat,pts,r,seg=16,n=6){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),seg,r,n),mat)}
export function random(seed){return()=>{seed=seed+0x6d2b79f5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function drawText(c,s,x,y,size,color='#fff',{weight=700,font='"Microsoft JhengHei","PingFang TC",sans-serif',align='center',max}={}){c.font=`${weight} ${size}px ${font}`;c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y,max)}
// One character per row, the usual form of a projecting shop sign.
export function drawVertical(c,s,x,y0,y1,size,color,o){const a=[...s],d=(y1-y0)/a.length;a.forEach((q,i)=>drawText(c,q,x,y0+d*(i+.5),size,color,o))}
