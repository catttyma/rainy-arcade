// Air of the valley: the night fog that opens over the port (2026) and the sea of clouds with its haze (2126).
// Everything is a smooth function of world position, evaluated from the engine's tiling noise at coarse mip levels: no sparkle.
import * as T from 'three/webgpu'
import {Fn,atan,cameraPosition,clamp,dot,exp,float,length,max,min,mix,normalize,positionWorld,pow,smoothstep,texture,vec2,vec3,vec4} from 'three/tsl'
import {clearing,noiseA,seconds,sunDir,sunVector} from '../engine/shared.js'
import {area,harbour} from './tea-plan.js'

const n4=(uv,l)=>texture(noiseA,uv).level(float(l))
export const eyeZ=(area.top.z0+area.top.z1)/2,eyeY=area.top.y+1.62
// The house hides whatever lies steeply below the lookout, so the port is set where it shows: same bearing, further out.
export const sea=-10.5
export const port=(()=>{const z=300,k=(z-eyeZ)/(harbour.z-eyeZ);return{x:harbour.x*k,y:sea,z}})()
const aim={az:Math.atan2(port.x,port.z-eyeZ),el:(port.y+2-eyeY)/Math.hypot(port.x,port.z-eyeZ)}

// 2026. Three curtains of fog round the hill, each with its own drift. Returns vec4(light added, transmittance).
export const veil=Fn(([p])=>{
  const d=p.sub(cameraPosition).toVar(),flat=max(length(d.xz),.01),az=atan(d.x,d.z).toVar(),el=d.y.div(flat).toVar()
  const off=vec2(az.sub(aim.az).div(.5),el.sub(aim.el).div(.13)).toVar(),r=length(off),sum=float(0).toVar(),tone=float(0).toVar(),free=float(0).toVar(),seam=smoothstep(2.2,Math.PI,az.abs()).mul(.5).toVar()
  for(const [R,s,v,A,top,soft] of[[62,.0042,.0011,1.0,30,34],[120,.0027,.0007,1.5,24,44],[230,.0017,.0004,1.5,20,60]]){
    const u=vec2(az.mul(R).add(cameraPosition.x.mul(.6)),cameraPosition.y.add(el.mul(R))),at=x=>n4(vec2(x.mul(s).add(seconds.mul(v)).add(R*.13),u.y.mul(s*2.1).add(seconds.mul(v*.25))),1).r
    // The strip closes behind the hill: both ends cross-fade there.
    const n=mix(at(u.x),at(u.x.sub(az.sign().mul(Math.PI*2*R))),seam).toVar()
    const open=smoothstep(0,.85,clearing.mul(2.1).sub(r.mul(.72)).sub(n.sub(.42).mul(clearing.oneMinus().mul(1.4).add(.5)))).toVar()
    sum.addAssign(smoothstep(top+soft,top-soft*.6,u.y.sub(n.sub(.5).mul(soft*1.3))).mul(n.mul(1.7).add(.25)).mul(A).mul(open.mul(.985).oneMinus()));tone.addAssign(n.div(3));free.addAssign(open.div(3))
  }
  const tr=exp(sum.negate()).toVar(),glow=exp(off.x.mul(off.x).mul(1.7).add(off.y.mul(off.y).mul(1.1)).negate())
  const c=mix(vec3(.0125,.0155,.0225),vec3(.036,.041,.054),smoothstep(.25,.8,tone)).add(vec3(.085,.046,.02).mul(glow).mul(tone.mul(.9).add(.15)).mul(free.mul(-.1).add(.75)))
  return vec4(c.mul(tr.oneMinus()),tr)
})

// 2126. Radiance of the horizon in a direction; the same formula as the engine's sky at y = 0.
export const horizon=Fn(([dir])=>{const mu=max(dot(normalize(dir),sunDir),0);return vec3(.98,1.02,.95).add(vec3(1.7,1.05,.42).mul(pow(mu,7)).mul(.55))})
// Haze over `far` (in units of the air's reach): blue first, then the colour of the horizon.
export const hazed=Fn(([c,p,far])=>{
  const h=horizon(p.sub(cameraPosition)),a=exp(far.negate()).oneMinus()
  return mix(c,h.mul(mix(vec3(.4,.6,.9),vec3(1),smoothstep(.5,1,a))),a)
})
// Height of the cloud sea. Quiet at the foot of the hill, piling up further out. `l`: mip level.
export const cloudTop=(q,l=2)=>{
  const t=seconds,far=smoothstep(60,300,length(q.sub(vec2(0,10))))
  const w=n4(q.div(610).add(vec2(t.mul(.0002),.31)),l+1).r.sub(.5)
  const a=n4(q.div(470).add(vec2(t.mul(.0005),w.mul(.10))),l).r,b=n4(vec2(q.x.mul(.94).add(q.y.mul(.34)),q.y.mul(.94).sub(q.x.mul(.34))).div(205).add(vec2(t.mul(.0009),w.mul(.16))),l).r,c=n4(vec2(q.x.mul(.8).sub(q.y.mul(.6)),q.y.mul(.8).add(q.x.mul(.6))).div(262).add(vec2(t.mul(.0006),w.mul(.1))),l).b
  const puff=b.sub(.5).mul(2),p2=c.sub(.5).mul(2)
  // sqrt(x²+e) is |x| with a soft crease: round heads, narrow hollows.
  const heads=puff.mul(puff).add(.012).sqrt(),small=p2.mul(p2).add(.02).sqrt()
  return mix(float(-12.4),float(1.4),far).add(a.sub(.5).mul(mix(float(9),float(18),far))).add(heads.mul(mix(float(4.4),float(8),far))).add(small.mul(mix(float(2.3),float(3.4),far)))
}
// Light on the cloud at q (xz) and height h: vec4(colour, sun reaching it).
export const cloudLight=(q,h,l=2)=>{
  const e=2.6,hx=cloudTop(q.add(vec2(e,0)),l),hz=cloudTop(q.add(vec2(0,e)),l),n=normalize(vec3(h.sub(hx),e*.8,h.sub(hz))),flat=new T.Vector2(sunVector.x,sunVector.z),rise=sunVector.y/flat.length();flat.normalize()
  const s=vec2(flat.x,flat.y);let shade=float(0)
  for(const L of[6,15,34])shade=max(shade,smoothstep(-.12,.42,cloudTop(q.add(s.mul(L)),l+1).sub(h.add(L*rise)).div(L*.34)))
  const sun=shade.oneMinus(),wrap=clamp(dot(n,sunDir).mul(.72).add(.38),0,1),hollow=smoothstep(-6,5,h.sub(mix(float(-8.5),float(5.8),smoothstep(60,300,length(q)))))
  const mu=max(dot(normalize(vec3(q.x,h,q.y).sub(cameraPosition)),sunDir),0),body=mix(vec3(.10,.19,.37),vec3(.31,.43,.63),hollow.mul(.55).add(n.y.mul(.45)))
  const lit=vec3(1.02,.76,.47).mul(wrap).mul(pow(mu,5).mul(.75).add(.8)).mul(mix(float(.7),float(1.1),hollow))
  return vec4(body.add(lit.mul(sun)),sun)
}
