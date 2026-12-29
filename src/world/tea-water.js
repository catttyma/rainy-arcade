// Running water of the tea house. 2026: gutters and films over wet stone. 2126: the waterfall and the stream it feeds.
import {clock} from './tea-air-kit.js'
import {ripple} from '../engine/walker.js'

export async function build(ctx){
  const env=clock(ctx),{shared,later}=ctx
  const parts=later?await import('./tea-water-later.js'):await import('./tea-water-now.js'),wet=parts.water(ctx,env)
  // Footfalls. The rings belong to the surface: the stream in 2126, puddles and films under the open sky in 2026.
  const steps=[];(shared.onStep??={})[ctx.era]=e=>steps.push(e);let last=0
  ctx.update((time,dt)=>{
    const p=shared.walker;if(!p){steps.length=0;return}
    for(const e of steps.splice(0)){const k=e.surface==='stream'?1:e.surface==='stone'?wet(e.x,e.z,p.y):0;if(k>.05)ripple(e.x,e.z,time,Math.min(1.2,.34+e.speed*.24)*k)}
    // Legs standing in the current or pushing through it keep a small wave going.
    if(later&&p.speed>.25&&time-last>.42){const k=p.surface==='stream'?1:wet(p.x,p.z,p.y);if(k>.3){last=time;ripple(p.x+p.vx*.1,p.z+p.vz*.1,time,Math.min(.5,.12+p.speed*.14)*k)}}
    if(time<last)last=time
  })
}
