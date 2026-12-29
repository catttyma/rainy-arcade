// Shared by the tea house's water and air: soft edges against the scene, fog bodies, falling drips.
import * as T from 'three/webgpu'
import {Fn,float,vec2,vec3,vec4,attribute,cameraFar,cameraNear,cameraPosition,clamp,cross,dot,floor,fract,length,max,mix,normalize,perspectiveDepthToViewZ,positionGeometry,positionView,pow,screenUV,sin,smoothstep,step,texture,uniform,uv,viewportDepthTexture} from 'three/tsl'
import {random} from '../kit.js'
import {glowAt,noiseA,sunColor,sunDir} from '../engine/shared.js'
import {sunAt} from '../engine/sun.js'
import {gustAt,windDir} from '../engine/wind.js'
import {air,cover as mask,coverMap,quads,rnd,wrap} from './atmosphere-light.js'
import {bridge,house} from './tea-plan.js'
export {air,coverMap,mask,quads,rnd,wrap}

export const eye=cameraPosition
export const sun=vec3(...sunColor)
export const toSun=p=>max(dot(normalize(p.sub(eye)),sunDir),0)
export const seeds=(n,R)=>Float32Array.from({length:n*4},()=>R())
export const gone=show=>eye.sub(vec3(0,60,0)).mul(show.oneMinus()) // hidden particles collapse far below the walker

// Metres of free space behind this fragment. Read at the fragment's own pixel only, so rows can never swap.
const depth=viewportDepthTexture()
export const room=()=>positionView.z.sub(perspectiveDepthToViewZ(depth.sample(screenUV).r,cameraNear,cameraFar))
// 1 outdoors, falling to 0 a little before the walls of the house: fog does not pass through them.
const inBox=(p,a,b,m)=>{const q=max(a.sub(p),p.sub(b));return smoothstep(0,m,max(q.x,max(q.y,q.z)))}
export const outdoors=p=>inBox(p,vec3(house.x0,house.low,house.z0),vec3(house.x1,house.ridge-.7,house.z1),.35).mul(inBox(p,vec3(bridge.x0,bridge.under-3,bridge.z0),vec3(bridge.x1,bridge.ridge-.3,bridge.z1),.35))

// Shared clock and pixel size of a module.
export function clock(ctx){
  const time=uniform(0),pixel=uniform(.0015),size=new T.Vector2()
  ctx.update(t=>{time.value=t;ctx.renderer.getDrawingBufferSize(size);pixel.value=2*Math.tan(ctx.camera.fov*Math.PI/360)/Math.max(1,size.y)})
  return{time,pixel}
}
// Upright vectors of a quad that faces the eye.
export const facing=p=>{const v=p.sub(eye),d=length(v),right=normalize(vec3(v.z.negate(),0,v.x));return{v,d,right,up:cross(right,v.div(max(d,.01)))}}
// Light on airborne water: baked glow, plus shadowed sun in 2126.
export const airGlow=(era,p,amb=1,ray=.3)=>era==='now'?glowAt('now',p).mul(amb).add(vec3(.007,.009,.015)):glowAt('later',p).mul(amb).add(sun.mul(sunAt(p)).mul(pow(toSun(p),5).mul(1.1).add(.16)).mul(ray))

const broad=q=>texture(noiseA,q).level(float(2.2)) // nothing finer than a hand
// Fog of the night: light saturates in it (about a quarter next to a lamp), and it stays inside the baked volume, whose
// outer fallback colour would tint it. xyz colour, w: how much of the fog may stand here without hiding the lamp.
const lampFog=(p,amb)=>{const g=glowAt('now',clamp(p,vec3(-12,-.5,-18),vec3(12,15,36))).mul(amb).toVar(),l=dot(g,vec3(.3,.6,.1));const dim=smoothstep(.12,.02,l);return vec4(mix(g.div(l.mul(5).add(1)),vec3(.62,.8,1.1).mul(l).mul(.7),dim).add(vec3(.006,.009,.015)),float(1).div(l.mul(1.6).add(1)).mul(dim.mul(-.4).add(1)).mul(smoothstep(13.5,8.5,p.x.abs()).mul(.7).add(.3)))}
// Slow bodies of fog. Each is born thin, drifts, and thins out again before it is reborn elsewhere along its path.
// list: {x,y,z, w,h, vx,vz, life, k}; `thin` scales the density of all of them.
export function fogBodies(ctx,{time},list,{seed=5,thin=float(1),amb=1.5,ray=.3,near=[.9,3.6],keep=outdoors,soft=1.1,order=8}={}){
  const R=random(seed),n=list.length,site=new Float32Array(n*4),move=new Float32Array(n*4),extra=new Float32Array(n*4)
  list.forEach((f,i)=>{site.set([f.x,f.y,f.z,f.k??1],i*4);move.set([f.vx??0,f.vz??0,f.w,f.h],i*4);extra.set([f.at??R(),R(),1/(f.life??34),R()],i*4)})
  const s=attribute('site','vec4'),v=attribute('glide','vec4'),e=attribute('extra','vec4'),m=air({blending:T.NormalBlending})
  const vP=vec3().toVarying('vFogP'+seed),vK=vec4().toVarying('vFogK'+seed)
  m.positionNode=Fn(()=>{
    const t=time.mul(e.z).add(e.x),a=fract(t),turn=floor(t),far=a.sub(.5).div(e.z)
    const p=vec3(s.x.add(v.x.mul(far)),s.y.add(sin(time.mul(.13).add(e.y.mul(6))).mul(.12)),s.z.add(v.y.mul(far))),{d,right}=facing(p)
    const alive=pow(sin(a.mul(Math.PI)),1.3).mul(s.w).mul(smoothstep(60,38,d))
    const tilt=positionGeometry.y.mul(v.w).mul(gustAt(p)).mul(.7) // the wind leans the whole body, its foot drags behind
    const q=p.add(right.mul(positionGeometry.x).mul(v.z)).add(vec3(tilt.mul(windDir[0]),positionGeometry.y.mul(v.w),tilt.mul(windDir[1])))
    vP.assign(q);vK.assign(vec4(rnd(e.y,turn,.3),e.w,alive,time.mul(.011)));return q
  })()
  const night=ctx.now?lampFog(vP,amb).toVar():null
  m.colorNode=ctx.now?night.rgb:airGlow(ctx.era,vP,amb,ray)
  m.opacityNode=Fn(()=>{
    const q=uv().mul(2).sub(1),o=vK.xy.mul(5),r=length(q)
    const n1=broad(q.mul(vec2(.2,.11)).add(o).add(vec2(vK.w,vK.w.mul(-.4)))),n2=broad(q.mul(vec2(.33,.2)).add(o.yx).sub(vec2(vK.w.mul(.7),vK.w.mul(.5))).add(n1.r.mul(.12)))
    const body=ctx.now?pow(smoothstep(1,0,r),1.6).mul(1.25):smoothstep(1,.05,r),torn=smoothstep(ctx.now?.02:.22,ctx.now?1.1:.95,n1.r.mul(.75).add(n2.r.mul(.45)).sub(r.mul(.12)))
    const dist=length(vP.sub(eye))
    return body.mul(torn).mul(vK.z).mul(smoothstep(near[0],near[1],dist)).mul(smoothstep(0,soft,room())).mul(keep(vP)).mul(thin).mul(ctx.now?night.w:1)
  })()
  const o=quads(n,{site,glide:move,extra},m,order);ctx.scene.add(o);return o
}

// Drops gather under an edge, let go, fall and end in a soft splash. sites: [x,y,z,period, groundY|null]
export function drips(ctx,{time,pixel},cover,sites,seed=7){
  const R=random(seed),n=sites.length,later=ctx.later,site=new Float32Array(n*4),extra=new Float32Array(n*4)
  sites.forEach((p,i)=>{site.set(p.slice(0,4),i*4);extra.set([R(),R(),p[4]??-99,.8+R()*.5],i*4)})
  const s=attribute('site','vec4'),e=attribute('extra','vec4')
  const state=()=>{
    const t=time.div(s.w).add(e.x.mul(17)),sec=fract(t).mul(s.w),ground=mix(max(cover.at(s.x,s.z),-1),e.z,step(-50,e.z)),h=s.y.sub(ground)
    return{sec,ground,land:max(h,.01).div(4.905).sqrt(),ok:step(.35,h),turn:floor(t)}
  }
  const light=p=>later?glowAt('later',p).mul(.55):glowAt('now',p).mul(2.2).add(vec3(.02,.025,.038))
  {
    const m=air(),vL=vec3().toVarying('vTd'+seed),vP=vec3().toVarying('vTdP'+seed),vS=float().toVarying('vTdS'+seed)
    m.positionNode=Fn(()=>{
      const q=state(),falling=step(q.sec,q.land),grow=clamp(q.sec.sub(q.land).div(max(s.w.sub(q.land),.05)),0,1)
      const y=mix(s.y.sub(grow.mul(.012)),s.y.sub(q.sec.mul(q.sec).mul(4.905)),falling),p=vec3(s.x,y,s.z),{d,right}=facing(p)
      const real=float(.0032).mul(e.w).mul(mix(grow,float(1),falling)),w=max(real,d.mul(pixel).mul(1.2)),h=max(q.sec.mul(9.81).mul(falling).mul(.034).add(real.mul(2.6)),w.mul(1.3))
      const k=real.div(w).mul(smoothstep(24,14,d)).mul(smoothstep(.6,2.2,d)).mul(q.ok);vP.assign(p);vS.assign(k.mul(pow(toSun(p),4).mul(1.5).add(.08)));vL.assign(light(p).mul(k).mul(2.1))
      return p.add(right.mul(positionGeometry.x).mul(w).mul(2)).add(vec3(0,positionGeometry.y.mul(h),0)).mul(q.ok).add(gone(q.ok))
    })()
    m.colorNode=Fn(()=>{const r=length(uv().mul(2).sub(1)),c=later?vL.add(sun.mul(sunAt(vP)).mul(vS)):vL;return c.mul(smoothstep(1,.35,r))})()
    m.opacityNode=mask(m.colorNode);ctx.scene.add(quads(n,{site,extra},m,9))
  }
  {
    const m=air(),vL=vec3().toVarying('vTb'+seed),vA=float().toVarying('vTbA'+seed)
    m.positionNode=Fn(()=>{ // a flat widening ring on the stone
      const q=state(),a=q.sec.sub(q.land).div(.75),show=step(0,a).mul(step(a,1)).mul(q.ok),p=vec3(s.x,q.ground.add(.012),s.z),d=length(p.sub(eye)),graze=normalize(p.sub(eye)).y.abs().oneMinus().pow(2)
      vL.assign(light(p.add(vec3(0,.3,0))).mul(show).mul(smoothstep(11,6,d)).mul(graze.mul(.8).add(.25)).mul(.8));vA.assign(a)
      return p.add(vec3(positionGeometry.x,0,positionGeometry.y).mul(e.y.mul(.1).add(.16))).mul(show).add(gone(show))
    })()
    m.colorNode=Fn(()=>vL.mul(ring(uv(),clamp(vA,0,1))))();m.opacityNode=float(0);ctx.scene.add(quads(n,{site,extra},m,6))
  }
}
export const ring=(q,a)=>{const r=length(q.mul(2).sub(1)),w=a.mul(.8).add(.06);return smoothstep(.17,0,r.sub(w).abs()).add(smoothstep(.13,0,r.sub(w.mul(.5)).abs()).mul(.4)).mul(a.oneMinus().pow(1.5)).mul(smoothstep(0,.12,a))}
