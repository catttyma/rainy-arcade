// Two forms of one plant: real twigs and single leaves near the eye, the light form further away.
// Every plant changes at its own distance, over a metre or two: while the leaves of the near form come out patch by patch, the
// same patches of the far form go. How far that has got follows only from the distance to the eye, inside the shader, so nothing
// runs by a clock, nothing pops, and no plant is ever missing or there twice.
// The far form alone gives shadows and mirror images: the sun's camera is far from everything, and that of the mirror lies below
// the ground, so in both every plant is in its far form. Hence no shadow ever changes with the walker.
import * as T from 'three/webgpu'
import {attribute,cameraPosition,clamp,float,length,positionGeometry,select,sin,varying,vec4} from 'three/tsl'
import {place} from '../place.js'
import {scatter,tally} from './nature-parts.js'

const hash=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)},mixed=(a,b,t)=>a+(b-a)*t
export const BAND=.24 // width of the change, as a part of its distance
const made=new WeakMap()
// `root` per plant: its foot, and the distance at which it changes; negative for the near form, 0 for a plant with one form only.
function fade(mat){
  let m=made.get(mat);if(m)return m
  m=mat.clone();m.setupLightingModel=mat.setupLightingModel;m.userData=mat.userData
  const root=attribute('root','vec4'),at=root.w.abs(),d=length(cameraPosition.sub(root.xyz)),mirror=cameraPosition.y.lessThan(0)
  const p=select(at.lessThan(.01).or(mirror),float(0),clamp(at.sub(d).div(at.max(.01).mul(BAND)).add(.5),0,1)),near=root.w.lessThan(0)
  const gone=near.select(p.lessThanEqual(0),p.greaterThanEqual(1)),k=varying(p),side=varying(near.select(float(1),float(-1)))
  // Patches of some ten centimetres, fixed to the plant.
  const q=varying(positionGeometry),n=sin(q.x.mul(13.1).add(q.y.mul(7.3))).add(sin(q.y.mul(12.7).sub(q.z.mul(8.9)).add(1.3))).add(sin(q.z.mul(14.3).add(q.x.mul(6.1)).add(4))).div(6).add(.5)
  const c=mat.colorNode
  m.colorNode=vec4(c.rgb,c.a.mul(k.mul(1.04).sub(.02).sub(n).mul(side).greaterThan(0).select(float(1),float(0))))
  m.positionNode=gone.select(root.xyz,mat.positionNode)
  made.set(mat,m);return m
}
// Largest number of plants that can be near at once, looked up from where one can stand.
const eyes=place.eyes||[1.2,1.9]
function most(items,reach){
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,top=0;const X=place.wide??7.2;for(const {m} of items){const e=m.elements;x0=Math.min(x0,e[12]);x1=Math.max(x1,e[12]);z0=Math.min(z0,e[14]);z1=Math.max(z1,e[14])}
  x0=Math.max(-X,x0);x1=Math.min(X,x1);if(x1<x0)x1=x0=Math.sign(x0)*X
  const S=3,nx=Math.ceil((x1-x0)/S)+1,nz=Math.ceil((z1-z0)/S)+1,ny=eyes.length,n=new Uint16Array(nx*ny*nz),r=reach+2,c=Math.ceil(r/S)
  for(const {m} of items){const e=m.elements,i=Math.round((e[12]-x0)/S),j=Math.round((e[14]-z0)/S)
    for(let a=Math.max(0,i-c);a<=Math.min(nx-1,i+c);a++)for(let b=Math.max(0,j-c);b<=Math.min(nz-1,j+c);b++){const h=r*r-(x0+a*S-e[12])**2-(z0+b*S-e[14])**2;if(h<0)continue
      for(let y=0;y<ny;y++)if((eyes[y]-e[13])**2<h){const v=++n[(b*ny+y)*nx+a];if(v>top)top=v}}}
  return Math.min(items.length,Math.ceil(top*1.1)+4)
}
// Where the small plants change; short for those that stand in crowds.
export const turn=kind=>({mat:[3.5,5],fern:[4.5,7],grass:[4,6.5],daisy:[4,6],shrub:[5,7.5],crown:[7,10],trail:[5,7.5],drape:[5,7],liana:[4.5,7],nest:[5,8]})[kind]||[5.5,8.5]
// Hanging plants are drawn longer or shorter than wide; two steps of it keep their leaves in shape and the draws few.
export const stretch=(nearStretch,kind,m)=>{const h=nearStretch(kind,m);return h===1?1:h<1?.65:1.6}
// entries: near may also be a function that chooses the form for one item; weak: how much closer weak GPUs change.
// {near?,far,mat,plain?: material of the far form, high?: those without a near form are out of reach,items:[{m,c,a?}],reach?:[from,to] where far plants thin out,swap?:[from,to],cast,reflect,name,pad}
export function lod(ctx,entries){
  // stage.weak is not known before the lights are made, which is after the plants.
  const gpu=ctx.renderer.backend.device.adapterInfo||{},weak=/intel/i.test(gpu.vendor||'')&&!/xe-?hpg|arc|xe2/i.test(gpu.architecture||''),thin=[],sets=new Map(),cam=ctx.camera
  entries.forEach((e,s)=>{
    if(!e.items.length)return
    const k=weak?e.weak||.7:1,form=e.items.map(typeof e.near==='function'?e.near:()=>e.near)
    // Where a near form takes over, the far one does without veins and wax: they are too small to see by then.
    const n=e.items.length,mat=fade(e.mat),far=scatter(ctx.scene,e.far,e.plain&&(e.high||form.every(Boolean))?fade(e.plain):mat,e.items,{cast:e.cast,reflect:e.reflect,name:e.name}),root=new Float32Array(n*4),swap=e.swap||[7,11]
    e.items.forEach((q,i)=>{const o=q.m.elements;root[i*4]=o[12];root[i*4+1]=o[13];root[i*4+2]=o[14];root[i*4+3]=form[i]?mixed(swap[0],swap[1],hash(o[12]*3.1+o[14]*1.7+i*.37))*k:0})
    const reach=e.reach&&Float32Array.from({length:n},(_,i)=>{const h=hash(i*1.37+s*9.1),r=mixed(e.reach[0],e.reach[1],h*h);if(form[i])root[i*4+3]=Math.min(root[i*4+3],Math.max(2,(r-3)/(1+BAND/2)));return r}) // full grown before it changes
    const at=new T.InstancedBufferAttribute(root,4);far.geometry.setAttribute('root',at);far.boundingSphere.radius+=e.pad||0
    if(reach){
      const away=far.geometry.attributes.away,part=e.items[0].a?away:null
      for(const a of[far.instanceMatrix,far.instanceColor,at,part])a?.setUsage(T.DynamicDrawUsage)
      thin.push({m:far,n,reach,at,part,all:far.instanceMatrix.array.slice(),col:far.instanceColor.array.slice(),roots:root.slice(),aways:part?.array.slice()})
    }
    form.forEach((geo,i)=>{
      if(!geo)return
      let g=sets.get(geo);if(!g)sets.set(geo,g={geo,mat,items:[],roots:[],max:0,name:e.name})
      g.items.push(e.items[i]);g.roots.push(root[i*4],root[i*4+1],root[i*4+2],root[i*4+3]);g.max=Math.max(g.max,root[i*4+3]*(1+BAND/2))
    })
  })
  const near=[...sets.values()].map(g=>{
    const cap=most(g.items,g.max),m=scatter(ctx.scene,g.geo,g.mat,g.items.slice(0,cap),{cast:false,reflect:false,name:g.name+' near'}),n=g.items.length
    const all=new Float32Array(n*16),col=new Float32Array(n*3),aways=g.items[0].a?new Float32Array(n*3):null,roots=new Float32Array(g.roots);let size=0
    g.items.forEach((q,i)=>{all.set(q.m.elements,i*16);col.set(q.c||[1,1,1],i*3);aways?.set(q.a,i*3);const e=q.m.elements;size=Math.max(size,Math.hypot(e[0],e[1],e[2]),Math.hypot(e[4],e[5],e[6]))})
    g.geo.computeBoundingSphere();const s=g.geo.boundingSphere,at=new T.InstancedBufferAttribute(new Float32Array(cap*4),4);m.geometry.setAttribute('root',at)
    const part=aways?m.geometry.attributes.away:null;for(const a of[m.instanceMatrix,m.instanceColor,at,part])a?.setUsage(T.DynamicDrawUsage)
    m.frustumCulled=false;m.count=0;m.visible=false
    return{m,n,cap,all,col,aways,roots,at,part,size:(s.center.length()+s.radius)*size+.3}
  })
  if(tally)console.warn('lod '+ctx.era+' '+near.map(g=>`${g.m.name} ${g.cap}/${g.n}x${g.m.geometry.index.count/3|0}`).join(', '))
  let px=1e9,py=1e9,pz=1e9,tx=1e9,tz=1e9,ox=0,oy=0,oz=0,lens=0
  ctx.update(()=>{
    const {x,y,z}=cam.position
    if(Math.hypot(x-tx,z-tz)>=.7){
      tx=x;tz=z
      for(const {m,n,all,col,roots,aways,reach,at,part} of thin){
        const a=m.instanceMatrix.array,c=m.instanceColor.array,r4=at.array;let k=0
        for(let i=0;i<n;i++){const o=i*16,d=Math.hypot(all[o+12]-x,all[o+14]-z),r=reach[i];if(d>r)continue
          const s=Math.min(1,(r-d)/3+.05),q=k*16;for(let j=0;j<16;j++)a[q+j]=j<12?all[o+j]*s:all[o+j]
          for(let j=0;j<3;j++){c[k*3+j]=col[i*3+j];if(part)part.array[k*3+j]=aways[i*3+j]}for(let j=0;j<4;j++)r4[k*4+j]=roots[i*4+j];k++}
        m.count=k;m.visible=k>0;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=at.needsUpdate=true;if(part)part.needsUpdate=true
      }
    }
    // Near forms: those in reach and in view, chosen again after a third of a metre or a turn of a few degrees.
    const Q=cam.quaternion,fx=-2*(Q.x*Q.z+Q.w*Q.y),fy=-2*(Q.y*Q.z-Q.w*Q.x),fz=2*(Q.x*Q.x+Q.y*Q.y)-1,t=Math.tan(cam.fov*Math.PI/360),wide=Math.min(1.4,Math.atan(Math.hypot(t,t*cam.aspect))+.14)
    if((x-px)**2+(y-py)**2+(z-pz)**2<.1&&fx*ox+fy*oy+fz*oz>.9975&&wide===lens)return
    px=x;py=y;pz=z;ox=fx;oy=fy;oz=fz;lens=wide;const tan=Math.tan(wide),sec=1/Math.cos(wide)
    for(const {m,n,cap,all,col,aways,roots,at,part,size} of near){
      const a=m.instanceMatrix.array,c=m.instanceColor.array,r4=at.array;let k=0
      for(let i=0;i<n&&k<cap;i++){
        const w=roots[i*4+3],dx=roots[i*4]-x,dy=roots[i*4+1]-y,dz=roots[i*4+2]-z,d2=dx*dx+dy*dy+dz*dz,r=w*(1+BAND/2)+.4;if(d2>r*r)continue
        const l=dx*fx+dy*fy+dz*fz;if(Math.sqrt(Math.max(0,d2-l*l))>l*tan+size*sec)continue
        for(let j=0;j<16;j++)a[k*16+j]=all[i*16+j]
        for(let j=0;j<3;j++){c[k*3+j]=col[i*3+j];r4[k*4+j]=roots[i*4+j];if(part)part.array[k*3+j]=aways[i*3+j]}r4[k*4+3]=-w;k++}
      m.count=k;m.visible=k>0;if(k){m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=at.needsUpdate=true;if(part)part.needsUpdate=true}
    }
  })
}
