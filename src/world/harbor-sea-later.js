// 2126: the coast has risen. Rippled sand where the harbour was, still wet in the hollows; the water's edge far out.
import * as T from 'three/webgpu'
import {Fn,abs,attribute,cameraPosition,clamp,dot,exp,float,length,max,mix,normalWorldGeometry,normalize,output,positionWorld,pow,reflect,sin,smoothstep,texture,transformNormalToView,vec2,vec3,vec4} from 'three/tsl'
import {noiseA,noiseB,seconds,sunDir} from '../engine/shared.js'
import {add,area,sheet,shore} from './harbor-sea-kit.js'
import {bed} from './harbor-sea-form.js'
import {sea} from './harbor-plan.js'
import {rocks,stacks} from './harbor-sea-rocks.js'
import {hazed,horizon} from './tea-vista-air.js'
const eye=cameraPosition,n4=(t,q,l)=>texture(t,q).level(float(l))
export function later(ctx){sand(ctx);water(ctx);rocks(ctx)}
function sand(ctx){
  const map=shore(ctx,.0,(x,z)=>stacks.some(s=>Math.hypot(x-s.x,z-s.z)<s.r*.95)),m=new T.MeshStandardNodeMaterial(),p=positionWorld,q=p.xz,dist=length(p.sub(eye)),g=sheet(8,12,170,170,.45,bed)
  g.computeVertexNormals()
  const uv=q.sub(vec2(area.x0,area.z0)).div(vec2(area.x1-area.x0,area.z1-area.z0)),foot=texture(map,uv).level(float(0)).r.mul(12).add(smoothstep(.46,.5,max(abs(uv.x.sub(.5)),abs(uv.y.sub(.5)))).mul(12)).toVar()
  const big=n4(noiseA,q.div(41),1).toVar(),mid=texture(noiseA,q.div(9.7)).toVar(),grain=texture(noiseB,q.div(1.35)).toVar()
  // Water stays in the hollows and round the feet of rocks and walls; towards the sea everything shines.
  const out=smoothstep(20,60,length(q.sub(vec2(14,20)))).mul(.38),h=p.y.add(big.r.sub(.5).mul(.34)).add(out),near=smoothstep(sea.later+.7,sea.later+.1,p.y)
  const pool=clamp(smoothstep(-.42,-.72,h.add(mid.b.sub(.5).mul(.07))).mul(.95).add(near),0,1).toVar(),damp=clamp(smoothstep(-.18,-.75,h).mul(.6).add(smoothstep(1.3,.1,foot.add(mid.r.sub(.5).mul(1.4))).mul(.35)).add(near),0,1).toVar()
  // Ripple marks lie across the last current; they wander and fade out in patches.
  const bend=n4(noiseA,q.div(13),1).rb.sub(.5).mul(5.5),along=q.x.mul(.62).add(q.y.mul(.78)).mul(19).add(bend.x.mul(3)).add(bend.y.mul(2)).toVar(),mark=smoothstep(.34,.62,mid.r).mul(smoothstep(26,7,dist)).mul(pool.oneMinus())
  const slope=vec2(.62,.78).mul(sin(along.add(1.57))).mul(.26).mul(mark).add(grain.rg.sub(.5).mul(.55).mul(smoothstep(18,4,dist)).mul(pool.oneMinus()))
  const pebbles=smoothstep(.50,.75,grain.a).mul(smoothstep(2.6,.3,foot.add(mid.r.mul(2)))).mul(smoothstep(20,8,dist)).mul(pool.oneMinus())
  const dry=mix(vec3(.40,.325,.225),vec3(.56,.475,.35),mid.b.mul(.5).add(big.b.mul(.35)).add(grain.b.mul(.2))).mul(sin(along).mul(mark).mul(.06).add(1)),silt=mix(vec3(.20,.165,.115),vec3(.13,.13,.085),smoothstep(.45,.75,big.b))
  m.colorNode=mix(mix(dry,mix(vec3(.42,.40,.36),vec3(.62,.58,.5),mid.a),pebbles.mul(.6)),silt,damp.mul(.82)).mul(foot.mul(.9).clamp(0,1).mul(.3).add(.7))
  m.roughnessNode=mix(mix(float(.95),float(.45),damp),float(.07),pool)
  m.normalNode=transformNormalToView(normalize(mix(normalWorldGeometry.add(vec3(slope.x,0,slope.y)),vec3(0,1,0).add(vec3(mid.r.sub(.5),0,mid.b.sub(.5)).mul(.012)),pool)))
  m.outputNode=Fn(()=>vec4(hazed(output.rgb,p,dist.div(900)),output.a))()
  add(ctx,g,m,0,'sand').receiveShadow=true
}
function water(ctx){
  const g=sheet(8,12,372,150,1.2),P=g.attributes.position,deep=new Float32Array(P.count);for(let i=0;i<P.count;i++)deep[i]=Math.abs(P.getX(i)-8)<168&&Math.abs(P.getZ(i)-12)<168?Math.min(9,sea.later-bed(P.getX(i),P.getZ(i))):9
  g.setAttribute('deep',new T.BufferAttribute(deep,1));g.translate(0,sea.later,0)
  const m=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,fog:false}),h=attribute('deep','float'),parts=Fn(()=>{
    const p=positionWorld,q=p.xz,t=seconds,to=p.sub(eye),dist=length(to),ray=to.div(dist),fade=smoothstep(330,40,dist)
    const a=n4(noiseB,q.div(31).add(vec2(t.mul(.007),t.mul(.005))),2).rg.sub(.5),b=n4(noiseB,q.yx.div(12).sub(vec2(t.mul(.012),t.mul(.009))),1.5).gr.sub(.5),s=a.mul(.3).add(b.mul(.16).mul(smoothstep(150,50,dist))).mul(fade.mul(.8).add(.2)),n=normalize(vec3(s.x,1,s.y)),r=reflect(ray,n).toVar();r.y.assign(abs(r.y).add(.02))
    const F=pow(clamp(dot(n,ray.negate()),0,1).oneMinus(),5).mul(.72).add(.02),rough=mix(float(.006),float(.02),smoothstep(40,250,dist)),v=normalize(sunDir.sub(ray)),e=v.xz.div(max(v.y,.05)).add(s),glint=exp(dot(e,e).div(rough).negate())
    const up=horizon(r),mirror=mix(up,mix(vec3(.30,.52,.78),up,.25),smoothstep(.02,.5,r.y)),wide=n4(noiseA,q.div(120).add(t.mul(.0015)),1).r
    const body=mix(mix(vec3(.30,.46,.40),vec3(.075,.24,.27),smoothstep(.1,1.6,h)),vec3(.028,.105,.165),smoothstep(1,7,h)).mul(wide.mul(.35).add(.85))
    // Low waves run up the sand one after another; their white edge is broad and slow.
    const wob=n4(noiseA,q.div(27).add(vec2(t.mul(.002),0)),1.5).r,run=sin(h.mul(8.5).add(t.mul(.55)).add(wob.mul(7))),edge=smoothstep(.55,1,run).mul(smoothstep(1.25,.25,h)).add(smoothstep(.16,.02,h.add(run.mul(.05)))).mul(wob.mul(.8).add(.35)).clamp(0,1)
    const c=mix(body.mul(F.oneMinus()).add(mirror.mul(F)),vec3(1.15,1.08,.95),edge.mul(.72)).add(vec3(3.4,2.5,1.5).mul(glint).mul(F.mul(1.2).add(.08)))
    return vec4(hazed(c,p,dist.div(760)),smoothstep(-.02,.42,h.add(run.mul(.05))).mul(.94).max(edge.mul(smoothstep(-.05,.05,h))))
  })().toVar()
  m.colorNode=parts.rgb;m.opacityNode=parts.a;add(ctx,g,m,-5,'sea')
}
