// Air of the harbour: sky, moon and torn clouds, the far coast, the beam of the lighthouse, birds.
import {sky} from './harbor-air-dome.js'
import {hills} from './harbor-air-coast.js'
import {beam} from './harbor-air-beam.js'
import {birds} from './harbor-air-birds.js'
export async function build(ctx){sky(ctx);hills(ctx);beam(ctx);birds(ctx)}
