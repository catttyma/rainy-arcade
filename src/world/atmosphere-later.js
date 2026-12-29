// 2126, early morning: wisps over the water, dust and midges in the sun, slow drips with rings.
import * as T from 'three/webgpu'
import {Fn,float,vec2,vec3,vec4,attribute,cameraPosition,clamp,cos,cross,dot,floor,fract,length,max,mix,normalize,positionGeometry,pow,sin,smoothstep,step,uv} from 'three/tsl'
import {random} from '../kit.js'
import {glowAt,sunDir,sunColor} from '../engine/shared.js'
import {sunAt} from '../engine/sun.js'
import {air,quads,rnd,wrap} from './atmosphere-light.js'

const eye=cameraPosition,water=.22,sun=vec3(...sunColor)
const seeds=(n,R)=>Float32Array.from({length:n*4},()=>R())
const hidden=p=>eye.sub(vec3(0,60,0)).mul(p.oneMinus())
const toSun=p=>max(dot(normalize(p.sub(eye)),sunDir),0)

export function later(ctx,{time,pixel,noise}){
  const R=random(91)
  { // Motes: fixed in the world, wrapped around the walker, visible only where the sun reaches them.
    const n=2600,m=air(),s=attribute('seed','vec4'),vL=vec3().toVarying('vMote'),vP=vec3().toVarying('vMoteP'),B=[13,5,15]
    m.positionNode=Fn(()=>{
      const t=time.mul(s.w.mul(.5).add(.5)),drift=vec3(sin(t.mul(.21).add(s.x.mul(40))).mul(.5).add(t.mul(.035)),sin(t.mul(.33).add(s.y.mul(40))).mul(.22),sin(t.mul(.17).add(s.z.mul(40))).mul(.6))
      const q=s.xyz.mul(vec3(...B)).add(drift),p=vec3(wrap(q.x.sub(eye.x).add(B[0]/2),float(B[0])).sub(B[0]/2).add(eye.x),wrap(q.y,float(B[1])).add(.3),wrap(q.z.sub(eye.z).add(B[2]/2),float(B[2])).sub(B[2]/2).add(eye.z))
      const v=p.sub(eye),d=length(v),right=normalize(vec3(v.z.negate(),0,v.x)),up=cross(right,v.div(d))
      const real=s.w.pow(6).mul(.0035).add(.0011),w=max(real,d.mul(pixel).mul(.8)),mu=toSun(p),twinkle=sin(time.mul(s.x.mul(3).add(1.2)).add(s.y.mul(50))).mul(.35).add(.75)
      const phase=pow(mu,8).mul(1.5).add(.045)
      vP.assign(p);vL.assign(sun.mul(phase).mul(twinkle).mul(smoothstep(7,3.5,d)).mul(smoothstep(.25,.8,d)).mul(real.div(w).pow(1.4)).mul(.65))
      return p.add(right.mul(positionGeometry.x).add(up.mul(positionGeometry.y)).mul(w).mul(2.2))
    })()
    m.colorNode=Fn(()=>{const r=length(uv().mul(2).sub(1));return vL.mul(sunAt(vP)).mul(smoothstep(1,0,r).pow(1.5))})()
    m.opacityNode=float(0);ctx.scene.add(quads(n,{seed:seeds(n,R)},m,8))
  }
  { // Midges: loose dancing columns over the water.
    const n=260,site=new Float32Array(n*4),spots=[[1.4,1.7,11],[-2.1,1.9,1],[2.4,2,-9],[-.8,1.6,-20],[.6,2.1,28]]
    for(let i=0;i<n;i++){const p=spots[i%5];site.set([p[0],p[1],p[2],R()],i*4)}
    const m=air(),c=attribute('site','vec4'),s=attribute('seed','vec4'),vL=vec3().toVarying('vMidge'),vP=vec3().toVarying('vMidgeP')
    m.positionNode=Fn(()=>{
      const t=time.mul(s.w.mul(.8).add(.9)).add(s.x.mul(60)),r=c.w.mul(.32).add(.07)
      const p=c.xyz.add(vec3(sin(t.mul(2.3)).add(sin(t.mul(5.1).add(s.y.mul(9))).mul(.5)).mul(r),sin(t.mul(1.7).add(s.z.mul(9))).mul(.42).add(s.y.sub(.5).mul(.8)).add(sin(t.mul(7.3)).mul(.05)),cos(t.mul(1.9).add(s.z.mul(5))).add(sin(t.mul(4.3)).mul(.4)).mul(r))).add(vec3(sin(time.mul(.13)).mul(.5),0,cos(time.mul(.11)).mul(.6)))
      const v=p.sub(eye),d=length(v),right=normalize(vec3(v.z.negate(),0,v.x)),up=cross(right,v.div(d)),real=float(.0024),w=max(real,d.mul(pixel).mul(.8))
      vP.assign(p);vL.assign(sun.mul(pow(toSun(p),4).mul(.8).add(.05)).mul(real.div(w)).mul(smoothstep(24,10,d)))
      return p.add(right.mul(positionGeometry.x).mul(1.5).add(up.mul(positionGeometry.y)).mul(w).mul(2))
    })()
    m.colorNode=Fn(()=>vL.mul(sunAt(vP).add(.06)).mul(smoothstep(1,.2,length(uv().mul(2).sub(1)))))()
    m.opacityNode=float(0);ctx.scene.add(quads(n,{site,seed:seeds(n,R)},m,8))
  }
  { // Wisps: torn sheets of vapour sliding along the flooded street.
    const n=46,site=new Float32Array(n*4);for(let i=0;i<n;i++)site.set([(R()*2-1)*2.6,.25+R()*.22,-49+i*2.2+R(),R()],i*4)
    const m=air({blending:T.NormalBlending}),s=attribute('site','vec4'),vP=vec3().toVarying('vWispP'),vK=vec2().toVarying('vWispK')
    m.positionNode=Fn(()=>{
      const p=vec3(s.x.add(sin(time.mul(.035).add(s.w.mul(6))).mul(1)),s.y,s.z.add(sin(time.mul(.021).add(s.w.mul(9))).mul(1.2))),v=p.sub(eye),d=length(v),right=normalize(vec3(v.z.negate(),0,v.x))
      vK.assign(vec2(smoothstep(3,9,d).mul(smoothstep(80,45,d)),s.w))
      const q=p.add(right.mul(positionGeometry.x).mul(s.w.mul(3).add(5))).add(vec3(0,positionGeometry.y.add(.38).mul(s.w.mul(.7).add(.75)),0));vP.assign(q);return q
    })()
    m.colorNode=glowAt('later',vP).mul(.95).add(sun.mul(sunAt(vP)).mul(pow(toSun(vP),5).mul(.2).add(.05)))
    m.opacityNode=Fn(()=>{
      const q=uv().mul(2).sub(1),o=vK.y.mul(7),n1=noise(vec2(vP.x.add(vP.z.mul(.6)).mul(.1).add(time.mul(.006)).add(o),vP.y.mul(.42).sub(time.mul(.006)))).r,n2=noise(vec2(vP.x.sub(vP.z.mul(.4)).mul(.27).sub(time.mul(.009)),vP.y.mul(1.1).add(o))).g
      return smoothstep(1,.15,length(q)).mul(smoothstep(water,water+.22,vP.y)).mul(smoothstep(4.2,2.7,vP.x.abs())).mul(smoothstep(.38,.85,n1.mul(.7).add(n2.mul(.4)))).mul(vK.x).mul(.42)
    })()
    ctx.scene.add(quads(n,{site},m,7))
  }
  // Drips from the arcade edge and the viaduct, each closing with rings on the water.
  const n=90,site=new Float32Array(n*4),extra=seeds(n,R)
  for(let i=0;i<n;i++){const l=R()<.5?-1:1,under=i%6===0;site.set([under?R()*7-3.5:l*(3.97-R()*.03),under?7.4:3.48,under?-50+R()*4:R()*88-44,3+R()*9],i*4)}
  const s=attribute('site','vec4'),e=attribute('extra','vec4')
  const state=()=>{const t=time.div(s.w).add(e.x.mul(17));return{sec:fract(t).mul(s.w),land:s.y.sub(water).div(4.905).sqrt(),turn:floor(t)}}
  {
    const m=air(),vL=vec3().toVarying('vFallL'),vS=vec3().toVarying('vFallS'),vP=vec3().toVarying('vFallP')
    m.positionNode=Fn(()=>{
      const q=state(),fall=step(q.sec,q.land),p=vec3(s.x,s.y.sub(q.sec.mul(q.sec).mul(4.905)),s.z),v=p.sub(eye),d=length(v),right=normalize(vec3(v.z.negate(),0,v.x)),real=float(.004),w=max(real,d.mul(pixel))
      const k=real.div(w).mul(fall).mul(smoothstep(30,18,d));vP.assign(p);vL.assign(glowAt('later',p).mul(.9).mul(k));vS.assign(sun.mul(pow(toSun(p),4).mul(1.6).add(.1)).mul(k))
      return p.add(right.mul(positionGeometry.x).mul(w).mul(2)).add(vec3(0,positionGeometry.y.mul(q.sec.mul(.17).add(.012)),0)).mul(fall).add(hidden(fall))
    })()
    m.colorNode=Fn(()=>vL.add(vS.mul(sunAt(vP))).mul(smoothstep(1,.5,length(uv().mul(2).sub(1)))))();m.opacityNode=float(0);ctx.scene.add(quads(n,{site,extra},m,6))
  }
  {
    const m=air(),vL=vec3().toVarying('vWaveL'),vA=float().toVarying('vWaveA')
    m.positionNode=Fn(()=>{
      const q=state(),a=q.sec.sub(q.land).div(2.6),show=step(0,a).mul(step(a,1)),p=vec3(s.x,water+.004,s.z),d=length(p.sub(eye)),graze=normalize(p.sub(eye)).y.abs().oneMinus().pow(2)
      vL.assign(glowAt('later',p.add(vec3(0,.4,0))).mul(graze.mul(.35).add(.06)).mul(show).mul(smoothstep(20,12,d)));vA.assign(a)
      return p.add(vec3(positionGeometry.x,0,positionGeometry.y).mul(1.5)).mul(show).add(hidden(show))
    })()
    m.colorNode=Fn(()=>{ // a packet of three rings
      const r=length(uv().mul(2).sub(1)),a=clamp(vA,0,1),f=a.mul(.92),k=smoothstep(f,f.sub(.03),r).mul(smoothstep(f.sub(.3).max(0),f,r)),w=sin(r.sub(f).mul(62)).mul(.5).add(.5).pow(3)
      return vL.mul(k).mul(w).mul(a.oneMinus().pow(1.6))
    })();m.opacityNode=float(0);ctx.scene.add(quads(n,{site,extra},m,5))
  }
}
