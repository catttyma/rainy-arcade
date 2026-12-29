// Air of the tea house. 2026: mountain drizzle, drips, drifting fog, breath through the big window. 2126: morning mist, motes, drips. Both: leaves on the wind.
import {clock,coverMap} from './tea-air-kit.js'
import {leaves} from './tea-leaves.js'

export async function build(ctx){
  const env=clock(ctx),cover=coverMap(ctx);ctx.update(()=>cover.render())
  if(ctx.now){
    if(!ctx.lamps.length){const {litLanterns}=await import('./tea-plan.js') // captures of single modules
      for(const [x,y,z] of litLanterns)ctx.lamp(x,y,z,0xffb060,.8);ctx.lamp(0,7.8,14,0xffb468,2.5,{size:[2,1.4]})}
    (await import('./tea-air-now.js')).now(ctx,env,cover)
  }else(await import('./tea-air-later.js')).later(ctx,env,cover)
  leaves(ctx)
}
