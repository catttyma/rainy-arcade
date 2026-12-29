// 2026: black swell. The same waves as swell() in harbor-sea-form.js lift the surface; finer ones only tilt it.
import * as T from 'three/webgpu'
import {Fn,If,Loop,abs,cameraPosition,clamp,cos,dot,exp,float,length,max,mix,normalize,positionLocal,positionWorld,pow,reflect,sin,smoothstep,texture,uniform,uniformArray,vec2,vec3} from 'three/tsl'
import {glowAt,noiseA,noiseB,seconds} from '../engine/shared.js'
import {ringSlope} from '../engine/walker.js'
import {add,area,sheet,shore} from './harbor-sea-kit.js'
import {beamAngle,calm,waves} from './harbor-sea-form.js'
import {cover,moon,nightHaze,nightSky} from './harbor-air-sky.js'
import {stacks,rocks} from './harbor-sea-rocks.js'
import {lamps,tower} from './harbor-plan.js'

const eye=cameraPosition,n4=(t,q,l)=>texture(t,q).level(float(l))
const open=q=>smoothstep(calm[1],calm[2],length(vec2(q.x.sub(2).max(0),q.y.sub(8).max(0))).add(q.y.negate().sub(20).max(0))).mul(1-calm[0]).add(calm[0])
const phase=(q,w)=>q.x.mul(w.x).add(q.y.mul(w.z)).mul(w.k).sub(seconds.mul(w.w)).add(w.p)
const soft=c=>c.div(max(max(c.r,c.g),c.b).mul(1.1).add(1)) // bright streaks saturate instead of clipping
export function now(ctx){
  const map=shore(ctx,.06,(x,z)=>stacks.some(s=>Math.hypot((x-s.x)/s.r,(z-s.z)/s.r)<.93)),m=new T.MeshBasicNodeMaterial({fog:false})
  const beam=uniform(new T.Vector3(1,0,1)),lights=Array.from({length:10},()=>new T.Vector4(0,-50,0,0)),tint=Array.from({length:10},()=>new T.Vector4(1,.72,.42,0)),at=uniformArray(lights,'vec4'),hue=uniformArray(tint,'vec4')
  lamps.forEach(([x,y,z],i)=>lights[i].set(x,y,z,.8))
  ctx.update(t=>{
    const a=beamAngle(t);beam.value.set(Math.cos(a),Math.sin(a),ctx.shared.harbor?.lampOn??1)
    const own=ctx.shared.glints||[];for(let i=0;i<6;i++){const g=own[i],q=lights[lamps.length+i];if(!q)break;if(g){q.set(g.x,g.y,g.z,g.power??1);const c=g.color||[.9,1,.95];tint[lamps.length+i].set(c[0],c[1],c[2],0)}else q.w=0}
  })
  const flat=q=>smoothstep(190,95,length(q.sub(vec2(8,8)))) // far out the grid is too wide for waves: they live on in the light alone
  m.positionNode=Fn(()=>{const q=positionLocal.xz;let h=float(0);for(const w of waves){const f=phase(q,w);h=h.add(sin(f).sub(cos(f.mul(2)).mul(.2)).mul(w.a))}return vec3(q.x,h.mul(open(q)).mul(flat(q)),q.y)})()
  m.colorNode=Fn(()=>{
    const p=positionWorld.toVar(),q=p.xz,to=p.sub(eye),dist=length(to).toVar(),ray=to.div(dist).toVar(),k=open(q).toVar(),t=seconds
    const s=vec2(0).toVar();for(const w of waves){const f=phase(q,w).toVar();s.addAssign(vec2(w.x,w.z).mul(cos(f).add(sin(f.mul(2)).mul(.4)).mul(w.a*w.k)))}
    s.mulAssign(k.mul(smoothstep(420,120,dist)))
    // Wind sea on top of the swell, in patches. What becomes finer than a pixel turns into roughness instead.
    const gusty=n4(noiseA,q.div(83).add(vec2(t.mul(-.006),t.mul(-.004))),1).r.mul(.9).add(.45).toVar()
    const w1=n4(noiseB,q.div(26).add(vec2(t.mul(.012),t.mul(.009))),1.5).rg.sub(.5),w2=texture(noiseB,q.yx.div(9.3).sub(vec2(t.mul(.021),t.mul(.016)))).gr.sub(.5),w3=n4(noiseA,q.div(37).add(t.mul(.004)),1).rb.sub(.5)
    s.addAssign(w1.mul(.34).add(w3.mul(.16)).mul(smoothstep(260,60,dist)).mul(gusty));s.addAssign(w2.mul(.2).mul(smoothstep(60,8,dist)).mul(gusty))
    If(dist.lessThan(10),()=>{s.addAssign(ringSlope(q).mul(.4))})
    const n=normalize(vec3(s.x.negate(),1,s.y.negate())).toVar(),r=reflect(ray,n).toVar();r.y.assign(abs(r.y).add(.02))
    const rough=mix(float(.0035),float(.018),smoothstep(6,170,dist)).toVar() // variance of the slopes one pixel holds
    const c0=clamp(dot(n,ray.negate()),.02,1).toVar(),F=pow(c0.oneMinus(),5).mul(mix(float(.9),float(.62),smoothstep(10,160,dist))).add(.022).toVar()
    const col=vec3(.0011,.0030,.0040).add(nightSky(r,{disc:false,l:2}).mul(F)).toVar()
    // Lamps and moon stand in the water as long soft streaks: how much of the surface is tilted to throw them here.
    const lobe=(l,rough)=>{const h=normalize(l.sub(ray)),c=max(h.y,.05),d=h.xz.div(c).add(s),e=dot(d,d).div(rough);return exp(e.negate()).div(rough.mul(12.57).mul(c.mul(c).mul(c).mul(c)))}
    const veil=cover(moon,2).mul(-.72).add(1)
    col.addAssign(soft(vec3(.95,.97,1).mul(lobe(moon,rough.mul(1.5).add(.008))).mul(pow(clamp(dot(normalize(moon.sub(ray)),moon),0,1).oneMinus(),5).add(.03)).mul(.05).mul(veil).div(c0.mul(3).add(.25))))
    If(dist.lessThan(75),()=>{
      const sum=vec3(0).toVar();Loop(10,({i})=>{const l=at.element(i);If(l.w.greaterThan(.01),()=>{const v=l.xyz.sub(p),d=length(v);sum.addAssign(hue.element(i).rgb.mul(lobe(v.div(d),rough).mul(l.w).div(d.mul(d).add(3))))})})
      col.addAssign(soft(sum.mul(.55).mul(F.mul(1.4).add(.05))).mul(smoothstep(75,50,dist)))
    })
    const g=glowAt('now',p.add(vec3(0,.5,0))).toVar();col.addAssign(g.mul(vec3(.006,.012,.013)))
    // Foam. It swells and draws back with the swell itself; its lace drifts slowly and has no hard edge.
    const uv=q.sub(vec2(area.x0,area.z0)).div(vec2(area.x1-area.x0,area.z1-area.z0)),d=texture(map,uv).level(float(0)).r.mul(12).add(smoothstep(.46,.5,max(abs(uv.x.sub(.5)),abs(uv.y.sub(.5)))).mul(12)).toVar()
    const push=sin(phase(q,waves[0]).add(d.mul(.55))).mul(.5).add(.5),push2=sin(phase(q,waves[1]).add(d.mul(.8))).mul(.5).add(.5),wash=push.mul(.6).add(push2.mul(.4)).toVar(),rim=smoothstep(3.4,.1,d).mul(k.mul(1.2).add(.45)).min(1)
    const lace=n4(noiseA,q.div(6.1).add(vec2(t.mul(.0035),t.mul(-.0028)).add(s.mul(.05))),1.2).toVar(),fine=texture(noiseA,q.div(2.7).sub(vec2(t.mul(.005),t.mul(.004)))).b,web=float(1).sub(abs(lace.b.sub(.5)).mul(3.4)).max(0).mul(.62).add(fine.mul(.5)).toVar()
    const line=smoothstep(wash.mul(.75).add(.32),float(.02),d.add(web.mul(-.3).add(.16))),trail=smoothstep(.62,1.02,web.add(rim.mul(.42)).sub(wash.oneMinus().mul(.16))).mul(rim)
    // Out at sea a few crests turn white and fade again.
    const crest=smoothstep(.62,1,sin(phase(q,waves[1])).mul(.55).add(sin(phase(q,waves[2])).mul(.45))).mul(smoothstep(.64,.86,lace.r.mul(.6).add(gusty.mul(.35)))).mul(smoothstep(.45,.9,k)).mul(smoothstep(230,90,dist)).mul(.55)
    const foam=clamp(line.mul(.62).add(trail.mul(.42)).mul(smoothstep(.0,.3,d).mul(.85).add(.15)).add(crest),0,.8),white=vec3(.030,.038,.049).mul(veil.mul(.8).add(.4)).add(g.mul(.55))
    col.assign(mix(col,white,foam))
    // The beam brushes over the water: a broad, faint light that travels.
    const v=q.sub(vec2(tower.x,tower.z)),far=length(v),along=dot(v.div(max(far,.1)),beam.xy)
    col.addAssign(vec3(1,.9,.7).mul(pow(max(along,0),60)).mul(smoothstep(14,45,far)).mul(exp(far.div(-120))).mul(beam.z).mul(F.mul(.05).add(foam.mul(.03)).add(.0035)))
    return mix(col,nightHaze(ray),exp(dist.div(-1100)).oneMinus())
  })()
  add(ctx,sheet(8,8,372,150,.5),m,0,'sea');rocks(ctx)
}
