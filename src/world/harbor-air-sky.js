// Night sky over the harbour: a moon, low clouds torn open by the wind. One formula for the dome, the water and the haze.
import {Fn,cameraPosition,clamp,dot,exp,float,length,max,mix,normalize,pow,smoothstep,texture,vec2,vec3} from 'three/tsl'
import {noiseA,seconds} from '../engine/shared.js'
export const moonAt=[.717,.358,-.598]                 // towards the moon, unit length
export const moon=vec3(...moonAt)
export const moonLight=vec3(.62,.78,1.0)
const n4=(q,l)=>texture(noiseA,q).level(float(l))
// Share of the sky covered, 0..1, in direction d. Clouds drift with the wind, a hand's width in ten seconds.
const field=(d,l)=>{const v=d.xz.div(max(d.y,0).add(.17)),w=seconds.mul(.0011),a=n4(v.mul(vec2(.043,.05)).add(vec2(w,w.mul(.6)).add(.13)),l),b=n4(v.mul(.121).add(vec2(w.mul(1.9),w.mul(1.1)).add(.57)),l+.5);return a.r.mul(.70).add(b.b.mul(.30))}
export const cover=(d,l=1)=>smoothstep(.45,.67,field(normalize(d),l))
const clear=d=>{const up=max(d.y,0);return mix(vec3(.0125,.0175,.027),vec3(.0030,.0049,.0112),exp(up.mul(-3.4)).oneMinus())}
// disc: also the moon itself; water leaves it out and mirrors it as broken light.
export const nightSky=(dir,{disc=true,l=1}={})=>Fn(()=>{
  const d=normalize(dir).toVar(),mu=clamp(dot(d,moon),0,1).toVar(),n=field(d,l).toVar(),c=smoothstep(.45,.67,n).toVar(),low=smoothstep(.0,.16,d.y)
  const wide=pow(mu,5).mul(.7).add(pow(mu,26).mul(1.5)).toVar(),sky=clear(d).add(moonLight.mul(wide).mul(.012)).toVar()
  // Lit from the side of the moon; thin edges shine through.
  const toward=field(normalize(d.add(moon.mul(.07))),l+.5),side=clamp(n.sub(toward).mul(4.2).add(.42),.06,1.15),rim=c.mul(c.oneMinus()).mul(4)
  const body=mix(vec3(.0062,.0078,.0115),vec3(.033,.041,.054),side).mul(wide.mul(1.1).add(.5)).add(moonLight.mul(rim).mul(pow(mu,9).mul(.05).add(pow(mu,90).mul(.18)).add(.0035)))
  sky.assign(mix(sky,body,c.mul(low.mul(.35).add(.6))))
  if(disc){
    const face=n4(vec2(d.x.add(d.z),d.y).mul(17),1).r.mul(.5).add(.72),open=c.mul(-.93).add(1)
    sky.addAssign(vec3(1,.965,.87).mul(smoothstep(.999893,.999925,mu)).mul(face).mul(2.6).mul(open))
    sky.addAssign(moonLight.mul(pow(mu,900).mul(.17).add(pow(mu,130).mul(.045))).mul(c.mul(-.55).add(1)))
  }
  return sky
})()
// Colour the air takes on towards the horizon in a direction.
export const nightHaze=dir=>{const d=normalize(vec3(dir.x,0,dir.z)),mu=max(dot(d,normalize(vec3(moonAt[0],0,moonAt[2]))),0);return vec3(.0110,.0155,.0235).add(moonLight.mul(pow(mu,4)).mul(.011))}
export const farAway=(c,p,reach)=>{const to=p.sub(cameraPosition),a=exp(length(to).div(-reach)).oneMinus();return mix(c,nightHaze(to),a)}
