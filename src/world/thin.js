// Leaves out what is smaller than a pixel. The merged static meshes hold a hundred thousand separate little pieces (screws,
// letters, bottles, tile edges); sorted by size, a far sector simply draws a shorter part of its index list.
// Nothing pops: a piece goes only when its whole diameter is about one pixel, and no draw call is added.
import * as T from 'three/webgpu'
import {Surface} from '../engine/material.js'

const LEVELS=28,R0=.002,STEP=1.35,radii=Array.from({length:LEVELS},(_,i)=>R0*STEP**i),k=1/Math.log(STEP)
const level=r=>r<=R0?0:Math.min(LEVELS-1,Math.floor(Math.log(r/R0)*k)+1) // radii[level] >= r, except in the last one, which always stays

// Could anybody on the street, or their mirror image below it, ever look at the front of this triangle?
const EYE=[7.4,-2.3,2.4,46.6]
const seen=(P,a,b,c)=>{
  const x=P[a],y=P[a+1],z=P[a+2],ux=P[b]-x,uy=P[b+1]-y,uz=P[b+2]-z,vx=P[c]-x,vy=P[c+1]-y,vz=P[c+2]-z,nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx
  return Math.abs(nx)*EYE[0]+Math.abs(nz)*EYE[3]+ny*(ny>0?EYE[2]:EYE[1])-nx*x-ny*y-nz*z>0
}
function sort(g){
  const I=g.index.array.slice(),P=g.attributes.position.array,start=[],lv=[]
  let hi=-1,x0=0,y0=0,z0=0,x1=0,y1=0,z1=0,n=0
  // Size of a piece: half its length, or less if it is a thin strip.
  const close=()=>{const a=x1-x0,b=y1-y0,c=z1-z0,m=a+b+c-Math.max(a,b,c)-Math.min(a,b,c);lv.push(level(Math.min(Math.hypot(a,b,c)/2,m*1.5)))}
  // Pieces were written one after the other, so a triangle that shares nothing with the numbers seen so far starts the next one.
  for(let i=0;i<I.length;i+=3){
    const a=I[i],b=I[i+1],c=I[i+2],next=a>hi&&b>hi&&c>hi
    if(next){if(start.length)close();start.push(n);x0=y0=z0=1e9;x1=y1=z1=-1e9}
    for(let j=0;j<3;j++){const q=I[i+j],o=q*3,x=P[o],y=P[o+1],z=P[o+2];if(q>hi)hi=q
      if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z}
    if(seen(P,a*3,b*3,c*3)){I[n++]=a;I[n++]=b;I[n++]=c}
  }
  close();start.push(n)
  const size=new Uint32Array(LEVELS);for(let i=0;i<lv.length;i++)size[lv[i]]+=start[i+1]-start[i]
  // Largest first; keep[l] = length of the list without the levels below l.
  const at=new Uint32Array(LEVELS),keep=new Uint32Array(LEVELS+1);let sum=0;for(let l=LEVELS-1;l>=0;l--){at[l]=sum;sum+=size[l];keep[l]=sum}
  const out=new Uint32Array(n);for(let i=0;i<lv.length;i++){const s=start[i],e=start[i+1],l=lv[i];out.set(I.subarray(s,e),at[l]);at[l]+=e-s}
  g.setIndex(new T.BufferAttribute(out,1))
  return keep
}
export function thin(ctx){
  let list=null,last=1e9
  ctx.update(()=>{
    const cam=ctx.camera,z=cam.position.z
    if(!list){
      const t=performance.now();list=[]
      ctx.root.traverse(o=>{if(o.isMesh&&o.material instanceof Surface&&o.geometry.index?.count>900){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;list.push({g:o.geometry,z0:b.min.z,z1:b.max.z,keep:sort(o.geometry)})}})
      if(location.search.includes('natdebug'))console.warn('thin '+(performance.now()-t|0)+'ms '+[0,15,30,45,60].map(d=>d+'m '+(list.reduce((a,m)=>a+m.keep[cut(d)],0)/3e3|0)+'k').join(', '))
    }
    if(Math.abs(z-last)<.5)return;last=z
    for(const m of list)m.g.setDrawRange(0,m.keep[cut(Math.max(0,m.z0-z,z-m.z1))])
  })
  // Half the size of 1.3 pixels at the resolution of a weak GPU.
  const cut=d=>{const r=d*.65*2*Math.tan(ctx.camera.fov*Math.PI/360)/(Math.max(600,innerHeight)*.625);let l=0;while(l<LEVELS-1&&radii[l]<r)l++;return l}
}
