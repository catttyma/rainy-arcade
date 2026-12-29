// OWNER: house agent. 候雨茶屋 in both eras: stone charcoal room, timber tea room, bridge room, felt roof, doors, neighbours.
import {Kit,grain,palette,blot} from './tea-house-mesh.js'
import {shell} from './tea-house-shell.js'
import {roof} from './tea-house-roof.js'
import {rooms} from './tea-house-rooms.js'
import {doors} from './tea-house-doors.js'
import {neighbours} from './tea-house-far.js'

export async function build(ctx){
  const t0=performance.now(),{later}=ctx,K=new Kit(615),M=palette(ctx);if(later)M.clean=grain('#8a5e39',4,{wear:1.2,nails:22})
  shell(K,ctx,M);roof(K,ctx,M);const r=rooms(K,ctx,M);await new Promise(r=>setTimeout(r));doors(K,ctx,M,r);neighbours(K,ctx,M);occlude(ctx)
  const tris=K.flush(ctx.root);ctx.scene.userData.house={tris,ms:performance.now()-t0}
}
// Light stops at walls and floors, passes doors and windows. Roofs are in tea-house-roof.js. Cells are .25 m.
function occlude(ctx){
  const {now}=ctx,s=(x0,y0,z0,x1,y1,z1)=>ctx.solid((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0),top=now?9:7.25
  // ground storey
  s(1.5,3,14.75,9,5,15);s(1.5,5,14.75,4.75,6.25,15);s(6,5,14.75,9,6.25,15);s(4.75,5.5,14.75,6,6.25,15)
  s(1.5,3,8,1.75,6.25,12.25);s(1.5,3,13.5,1.75,6.25,15);s(1.5,5.25,12.25,1.75,6.25,13.5);s(8.75,3,4.6,9,6.25,15)
  // floors, open above the stair
  s(1.5,6,4.6,7.6,6.25,15);s(7.6,6,4.6,9,6.25,8);s(7.6,6,12,9,6.25,15);s(-1.5,6,11,1.5,6.25,15)
  // upper walls; below the sills only in 2126
  const X=(z,x0,x1,h)=>{const e=[x0,...h.flat(),x1];s(x0,6.25,z,x1,7,z+.25);if(top>8)s(x0,8.5,z,x1,9,z+.25);if(top>7)for(let i=0;i<e.length;i+=2)if(e[i+1]>e[i])s(e[i],7,z,e[i+1],Math.min(top,8.5),z+.25)}
  X(14.75,-1.5,9,[[-1,1],[2.25,4.25],[5,7]]);if(now){s(1.5,6.25,4.5,3,9,4.75);s(4.5,6.25,4.5,9,9,4.75);s(3,6.25,4.5,4.5,7,4.75);s(3,8.5,4.5,4.5,9,4.75)}else{s(1.5,6.25,4.5,3,top,4.75);s(4.5,6.25,4.5,9,top,4.75)}
  s(1.5,6.25,4.6,1.75,top,11);s(8.75,6.25,4.6,9,top,15);s(-1.5,6.25,11,1.5,top,11.25);s(-1.5,6.25,11,-1.25,top,15);if(now){s(1.5,8.75,11,1.75,9.5,15);s(1.5,9,6.5,1.75,9.75,13);s(8.75,9,6.5,9,9.75,13)}
}
