// Air over the old town: the night sky with clouds lit from below (2026) and the haze that swallows what is far away, in both eras.
// Smooth functions of direction and distance, read from coarse levels of the engine's noise: nothing in them can sparkle.
import {Fn,cameraPosition,dot,exp,float,length,max,mix,normalize,pow,smoothstep,texture,vec2,vec3} from 'three/tsl'
import {noiseA,seconds,sunDir} from '../engine/shared.js'
export const n4=(uv,l)=>texture(noiseA,uv).level(float(l))
export const eye=cameraPosition
// The bright quarters of the city lie behind the sign and a little to the right of it.
const heart=vec2(.35,-.94)
const glow=(d,up)=>exp(up.mul(-5.5)).mul(dot(d.xz,heart).mul(.5).add(.5).pow(2).mul(.8).add(.42))
export const nightSky=Fn(([dir])=>{
  const d=normalize(dir).toVar(),up=max(d.y,0).toVar(),v=d.xz.div(up.add(.2)),t=seconds
  const bend=n4(v.mul(.021).add(.4),2).r.sub(.5),a=n4(v.mul(vec2(.047,.062)).add(vec2(t.mul(.0009),bend.mul(.2))),1.5).r,b=n4(v.mul(vec2(.13,.17)).add(vec2(t.mul(.0014),bend.mul(.3))),2).b
  const body=a.mul(.7).add(b.mul(.3)),cloud=smoothstep(.36,.68,body),thick=smoothstep(.5,.78,body),near=glow(d,up)
  const clear=mix(vec3(.0095,.0145,.032),vec3(.024,.026,.042),exp(up.mul(-3)))
  const under=mix(vec3(.030,.030,.043),vec3(.115,.068,.050),near.mul(1.15).clamp(0,1)).mul(thick.mul(.55).add(.62))
  return mix(clear,under,cloud.mul(.9)).add(vec3(.115,.060,.036).mul(near).mul(exp(up.mul(-9))))
})
// Colour that distance takes on at night, and how much of it: xyz and the share in the caller's hands.
export const nightAir=d=>{const n=normalize(d);return vec3(.088,.052,.041).mul(glow(n,max(n.y,0)).mul(.95).add(.12))}
export const dawnSky=dir=>{const mu=max(dot(normalize(dir),sunDir),0);return vec3(.98,1.02,.95).add(vec3(1.7,1.05,.42).mul(pow(mu,7)).mul(.55))}
// Haze in front of p; k scales its reach.
export const hazed=(era,c,p,k=1)=>Fn(()=>{
  const v=p.sub(eye).toVar(),l=length(v)
  if(era==='now'){const low=smoothstep(6,-13,p.y).mul(.35).add(.8),a=exp(l.sub(14).max(0).mul(low).div(-175*k)).oneMinus();return mix(c,nightAir(v),a)}
  const low=smoothstep(14,-12,p.y).mul(.9).add(.75),a=exp(l.sub(16).max(0).mul(low).div(-190*k)).oneMinus(),h=dawnSky(v)
  return mix(c,h.mul(mix(vec3(.46,.66,.90),vec3(1),smoothstep(.45,1,a))),a)
})()
