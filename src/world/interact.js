// Things the walker can touch: everything loose is a body in ctx.physics; footsteps only move the water surface.
import {ripple} from '../engine/walker.js'
import {waterLevel} from '../engine/shared.js'
import {things} from './things.js'
import {water} from './things-water.js'
import {kind} from './things-shapes.js'
import {street} from './things-street.js'

// Moves what would start inside a wall, a tree or another thing just clear of it; drops what finds no room. Side of the kerb kept.
function clear(list,boxes){
  const done=[]
  return list.filter(s=>{
    if(s.exact||s.drift){done.push({at:[s.x,s.z,kind(s.kind,false).r*.8]});return true}
    // What lies is centred away from its foot.
    const long=s.turn?.[0]>1?{stool:.22,blueStool:.22,cone:.35}[s.kind]||0:0,ox=Math.sin(s.turn?.[1]||0)*long,oz=Math.cos(s.turn?.[1]||0)*long,r=(long?long+.05:kind(s.kind,false).r*.92)+.01;s.x+=ox;s.z+=oz
    const road=Math.abs(s.x)<4,x0=s.x,z0=s.z,all=[...boxes,...done.map(({at:[x,z,q]})=>[x-q,z-q,x+q,z+q])]
    for(let k=0;k<24;k++){
      let hit=false
      for(const b of all){
        const nx=Math.min(b[2],Math.max(b[0],s.x)),nz=Math.min(b[3],Math.max(b[1],s.z)),dx=s.x-nx,dz=s.z-nz,d=Math.hypot(dx,dz);if(d>=r-1e-6)continue
        hit=true;if(d>1e-6){s.x=nx+dx/d*r;s.z=nz+dz/d*r}
        else{const [a,x,z]=[[s.x-b[0],b[0]-r,s.z],[b[2]-s.x,b[2]+r,s.z],[s.z-b[1],s.x,b[1]-r],[b[3]-s.z,s.x,b[3]+r]].sort((p,q)=>p[0]-q[0])[0];s.x=x;s.z=z}
      }
      if(road&&Math.abs(s.x)>4-r){s.x=Math.sign(s.x)*(4-r);hit=true}else if(!road&&Math.abs(s.x)<4+r){s.x=Math.sign(s.x)*(4+r);hit=true}
      if(!hit){if(Math.hypot(s.x-x0,s.z-z0)>1.6)return false;done.push({at:[s.x,s.z,r*.85]});s.x-=ox;s.z-=oz;return true}
    }
    return false
  })
}
export async function build(ctx){
  const {shared,later}=ctx,set=things(ctx,clear([...ctx.loose,...street(later)],ctx.obstacles),{lost:p=>Math.abs(p.x)>7.45||Math.abs(p.z)>46.5})
  if(later)water(ctx,set.items,waterLevel)
  const steps=[];(shared.onStep??={})[ctx.era]=e=>steps.push(e)
  ctx.update(time=>{
    for(const e of steps.splice(0)){
      const v=Math.min(1.3,.3+e.speed*.24)
      if(e.surface==='water')ripple(e.x,e.z,time,v)
      else if(e.surface==='wet')ripple(e.x,e.z,time,v*.75)
    }
  })
}
