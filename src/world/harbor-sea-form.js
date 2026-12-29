// Shape of the sea at the harbour, in plain numbers: shared by the water shader, the boats, the seabed and the beam of the lighthouse.
import {pools,quay,sea} from './harbor-plan.js'
export {pools}
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
// [direction x, direction z, wave number, height in metres, phase]. They come in from the open sea; deep water: speed follows from length.
const G=9.81
export const waves=[[-.72,-.69,2*Math.PI/33,.40,0],[-.93,-.36,2*Math.PI/21,.23,1.9],[-.35,-.94,2*Math.PI/12.5,.12,4.1],[-.86,.5,2*Math.PI/7.1,.05,2.6]].map(([x,z,k,a,p])=>({x,z,k,a,p,w:Math.sqrt(G*k)*.82}))
// 0.2 behind the pier and at the rocks, 1 out at sea.
export const calm=[.2,16,95]
export const shelter=(x,z)=>calm[0]+(1-calm[0])*smooth(calm[1],calm[2],Math.hypot(Math.max(x-2,0),Math.max(z-8,0))+Math.max(-20-z,0))
// Height of the water at (x, z) and time t in 2026, metres above y 0. About +-.16 at the moorings.
export const swell=(x,z,t)=>{let h=0;for(const w of waves){const q=w.k*(x*w.x+z*w.z)-w.w*t+w.p;h+=w.a*(Math.sin(q)-.2*Math.cos(2*q))}return sea.now+h*shelter(x,z)}
// Direction the beam points, radians: (cos a, sin a) along (x, z). One turn in twelve seconds.
export const beamAngle=t=>t*Math.PI/6
// Seabed, dry in 2126: sand from the foot of quay and reef, falling slowly to the water's edge some 55 m out.
export const bed=(x,z)=>{
  const d=Math.hypot(Math.max(x-14,0),Math.max(z-23,-26-z,0)),n=Math.sin(x*.21+z*.13)*.5+Math.sin(z*.31-x*.09+1.3)*.3+Math.sin(x*.47+z*.39+4)*.2
  return -.5-.6*smooth(0,34,d)-.95*smooth(24,95,d)+n*(.09+.09*smooth(4,40,d))
}
