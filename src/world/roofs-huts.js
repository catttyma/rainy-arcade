// OWNER: roofs-built. The five roofs: decks and parapets (-decks), stairwell, iron shed, water towers, aerials and what stands
// about (-sheds), the big neon sign seen from behind (-sign). Paints and helpers: -kit.
import {Kit,palette,facade} from './roofs-huts-kit.js'
import {decks} from './roofs-huts-decks.js'
import {sheds} from './roofs-huts-sheds.js'
import {sign} from './roofs-huts-sign.js'
export async function build(ctx){
  const t0=performance.now(),K=new Kit(77),M=palette(ctx),P=facade(K,ctx,M),wait=()=>new Promise(r=>setTimeout(r))
  decks(K,ctx,M,P);await wait();sheds(K,ctx,M,P);await wait();sign(K,ctx,M)
  const tris=K.flush(ctx.root);ctx.scene.userData.huts={tris,ms:performance.now()-t0}
}
