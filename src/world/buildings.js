// OWNER: buildings agent. The architectural shell of 榕蔭街 in both eras.
import {paint,glass} from '../kit.js'
import {Builder} from './buildings-mesh.js'
import {later as ruin} from './buildings-ruin.js'
import {buildStreet} from './buildings-street.js'
import {buildHouses,topOf} from './buildings-houses.js'
import {buildViaduct} from './buildings-viaduct.js'
import {buildTemple} from './buildings-temple.js'
import {thin} from './thin.js'

export async function build(ctx){
  const t0=performance.now(),{later}=ctx,B=new Builder(),f=c=>ruin.fade(later,c);ruin.setup(later)
  const M={
    concrete:paint(f(0x8d8b84),.9,0,{finish:'concrete'}),plaster:paint(f(0xa29c8c),.9,0,{finish:'plaster'}),brick:paint(f(0x8a4c3a),.9,0,{finish:'brick'}),chunk:paint(later?0x807c6e:0x8a877e,.95,0,{finish:'concrete'}),
    rebar:paint(0x7a4128,.9,.3,{finish:'rust'}),glass:glass(0xa9c0c4,.14),leaf:[0x3f6a35,0x56803c,0x2f5a3a].map(c=>paint(c,.7)),
  }
  buildStreet(B,ctx,M);await new Promise(r=>setTimeout(r))
  await buildHouses(B,ctx,M)
  buildViaduct(B,ctx,M);await new Promise(r=>setTimeout(r))
  buildTemple(B,ctx,M)
  const tris=B.flush(ctx.root)
  ctx.scene.userData.buildings={tris,ms:performance.now()-t0}
  thin(ctx)
  // Light occluders: arcade ceilings, rear walls and stepped upper masses.
  for(const s of [-1,1]){
    ctx.solid(s*7.3,3.62,0,6.4,.24,90);ctx.solid(s*10.7,1.8,0,.3,3.4,90)
    for(let i=0;i<18;i+=3){const h=Math.min(topOf(s,i),topOf(s,i+1),topOf(s,i+2));ctx.solid(s*8.4,(3.74+h)/2,-37.5+i*5,6,h-3.74,15)}
  }
}
