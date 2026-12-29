// OWNER: forest-built. The waiting room of 霧杉驛, name boards, lamps, bell, signal, ticket hatch, wish tags; loose things of the place.
// forest-station-room.js: the building. forest-station-uses.js: everything that moves or is used. forest-things.js: loose things.
import {Frame,mats} from './forest-station-mats.js'
import {room} from './forest-station-room.js'
import {uses} from './forest-station-uses.js'
import {loose} from './forest-things.js'
import {glow} from './forest-station-glow.js'
export async function build(ctx){
  const t0=performance.now(),M=mats(ctx),K=new Frame(41);glow(ctx)
  room(K,M,ctx);await new Promise(r=>setTimeout(r));uses(K,M,ctx);loose(ctx)
  ctx.scene.userData.forestStation={tris:K.flush(ctx.root),ms:performance.now()-t0}
}
