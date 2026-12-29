// OWNER: forest-living. Air of the firefly halt: sky, moon and ridges, mist, the brook, fireflies (2026), beams, motes and animals (2126).
import {clock} from './tea-air-kit.js'
import {sky} from './forest-air-sky.js'
import {beams,fireflies,mist,motes} from './forest-air-glow.js'
import {water} from './forest-air-brook.js'
import {life} from './forest-air-life.js'
export async function build(ctx){
  const env=clock(ctx);sky(ctx,env);water(ctx);mist(ctx,env);beams(ctx,env);if(ctx.now)fireflies(ctx,env);else motes(ctx,env);life(ctx)
}
