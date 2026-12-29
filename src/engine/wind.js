// One wind for everything that sways: plants, cloth, lanterns, rain, steam. Gusts travel across the place, so neighbours
// answer one after another instead of nodding in step. Same formula for shaders and for JavaScript.
import {seconds} from './shared.js'
import {float,sin,vec2} from 'three/tsl'
// Strength about 0..1 at a point (x, z), at time t. Mostly calm, with a gust passing every ten seconds or so.
export const gust=(t,x,z)=>{const a=t*.55-x*.11-z*.07,b=t*.23+x*.03-z*.05,g=Math.sin(a)*.5+Math.sin(b*1.7+1.3)*.5;return .22+.78*Math.max(0,g)**2+.06*Math.sin(t*2.1-x*.9-z*.6)}
// TSL twin of gust. p: world position (vec3 or its x and z as vec2 with `flat`).
export const gustAt=p=>{const t=seconds,x=p.x,z=p.z,a=t.mul(.55).sub(x.mul(.11)).sub(z.mul(.07)),b=t.mul(.23).add(x.mul(.03)).sub(z.mul(.05)),g=sin(a).mul(.5).add(sin(b.mul(1.7).add(1.3)).mul(.5)).max(0);return float(.22).add(g.mul(g).mul(.78)).add(sin(t.mul(2.1).sub(x.mul(.9)).sub(z.mul(.6))).mul(.06))}
export const windDir=[.86,.51]                       // it blows this way (x, z)
export const windAt=p=>vec2(...windDir).mul(gustAt(p)) // vec2 along x and z, length = strength
