// The 2126 flood: a transparent sheet at y .22 that refracts the opaque frame behind it.
import * as T from 'three/webgpu'
import {Fn,If,abs,cameraFar,cameraNear,cameraPosition,clamp,cos,dot,exp,float,floor,fract,length,max,min,mix,normalize,perspectiveDepthToViewZ,positionView,positionWorld,pow,reflect,screenUV,sin,smoothstep,texture,uniformArray,vec2,vec3,vec4,viewportDepthTexture,viewportSharedTexture,Loop,cameraViewMatrix} from 'three/tsl'
import {glowAt,noiseA,noiseB,openSky,seconds,skyColor,sunColor,sunDir,waterLevel} from './shared.js'
import {mirrorUV,planar} from './material.js'
import {sunAt} from './sun.js'
import {bowSlope,ringSlope} from './walker.js'
const ring=(d,age,speed,freq)=>{const r=length(d),u=r.sub(age.mul(speed)),w=exp(abs(u).mul(-7)).mul(cos(u.mul(freq))).mul(smoothstep(0,.12,age)).mul(smoothstep(3.4,.5,age));return d.div(max(r,.03)).mul(w)}
const waves=(p,far)=>{
  const t=seconds,a=texture(noiseB,p.mul(.052).add(vec2(t.mul(.006),t.mul(-.009)))).rg.sub(.5),b=texture(noiseB,p.yx.mul(.021).sub(vec2(t.mul(.0042),t.mul(.0031)))).gr.sub(.5),c=texture(noiseA,p.mul(.16).add(t.mul(.013))).rb.sub(.5)
  const s=a.mul(.05).add(b.mul(.09)).add(c.mul(.02)).mul(far).toVar()
  const g=p.mul(.38),cell=floor(g),h=texture(noiseA,cell.add(.5).div(512)).level(float(0)),age=fract(t.mul(.16).add(h.a)).mul(6),o=cell.add(.3).add(vec2(h.r,h.a).mul(.4)).div(.38)
  s.addAssign(ring(p.sub(o),age,float(.36),float(46)).mul(.05).mul(far))
  return s
}
export const caustics=p=>{const t=seconds,f=(u,k)=>{const n=texture(noiseA,u).level(float(1)).b;return pow(abs(n.sub(.5)).mul(5).oneMinus().max(0),k)}
  // two nets; where their lines cross the light knots
  const a=f(p.mul(.19).add(vec2(t.mul(.011),t.mul(-.007))),float(3)).toVar(),b=f(p.yx.mul(.27).sub(vec2(t.mul(.009),t.mul(.012))),float(3)).toVar();return a.add(b).mul(.6).add(a.mul(b).mul(1.8))}
export function createWater(scene){
  const m=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:true,fog:false}),frame=viewportSharedTexture(),depth=viewportDepthTexture()
  m.colorNode=Fn(()=>{
    const p=positionWorld,eye=cameraPosition,to=p.sub(eye),dist=length(to),ray=to.div(dist).toVar(),far=smoothstep(45,6,dist).mul(.9).add(.1)
    const stir=ringSlope(p.xz).mul(.62).toVar();stir.addAssign(bowSlope(p.xz).mul(1.9))
    const s=waves(p.xz,far).add(stir).toVar(),n=normalize(vec3(s.x.negate(),1,s.y.negate())).toVar()
    const vz=positionView.z,behind=uv=>perspectiveDepthToViewZ(depth.sample(uv).r,cameraNear,cameraFar)
    const vs=cameraViewMatrix.mul(vec4(s.x,0,s.y,0)).xy,bend=vec2(vs.x,vs.y.negate()).mul(.42).div(max(dist,1.2)).mul(smoothstep(0,.12,abs(behind(screenUV)).sub(abs(vz))))
    const uv0=clamp(screenUV.add(bend),vec2(.001),vec2(.999)),z1=behind(uv0),ok=z1.lessThan(vz),st=ok.select(uv0,screenUV).toVar(),zb=behind(st)
    const bottom=eye.add(to.mul(zb.div(vz))).toVar(),deep=clamp(waterLevel-.0005-0,0,1).sub(bottom.y).max(0).toVar(),path=min(length(bottom.sub(p)),deep.mul(2.2).add(.02))
    const sun=sunAt(p.add(vec3(.16,.02,.05))).add(sunAt(p.add(vec3(-.16,.02,-.05)))).add(sunAt(p.add(vec3(.05,.02,-.4)))).add(sunAt(p.add(vec3(-.05,.02,.4)))).mul(.25).toVar(),bedSun=sunAt(bottom.add(vec3(0,.03,0)))
    // Most of the street lies in shade: light nets and glitter are looked up only where the sun arrives.
    const net=float(0).toVar(),reach=bedSun.mul(smoothstep(.01,.12,deep)).toVar();If(reach.greaterThan(.004),()=>{net.assign(caustics(bottom.xz.add(sunDir.xz.mul(deep))).mul(reach).mul(.9))})
    const bed=frame.sample(st).rgb.mul(net.add(.8))
    const light=glowAt('later',p.add(vec3(0,.4,0))),trans=exp(vec3(1.9,1.05,1.7).mul(path).negate()),murk=vec3(.055,.085,.045).mul(light.mul(1.7).add(vec3(1,.85,.5).mul(sun).mul(.42)))
    // Seen from above water hardly reflects, so crests raised by the walker also catch the sky and stirred silt clouds the wake.
    const crest=clamp(dot(stir,normalize(vec2(sunDir.x,sunDir.z))).negate(),-.3,.5),silt=smoothstep(.02,.35,length(stir))
    const body=bed.mul(trans).add(murk.mul(trans.oneMinus()).mul(2.2)).mul(crest.mul(1.7).add(1)).add(light.mul(silt).mul(.09)).toVar()
    const r=reflect(ray,n).toVar();r.y.assign(abs(r.y))
    const mir=mirrorUV('later',p).add(vec2(vs.x,vs.y).mul(vec2(.55,.8)).mul(min(1,float(5).div(dist)).mul(.7).add(.3))),refl=planar.later.sample(clamp(mir,vec2(.002),vec2(.998))).level(smoothstep(4,40,dist).mul(1.2)).rgb
    const cosv=clamp(dot(n,ray.negate()),0,1),F=pow(cosv.oneMinus(),5).mul(.94).add(.024)
    // Broken glitter: facets of a finer ripple flash where they mirror the sun, never a uniform sheet.
    const glint=float(0).toVar();If(sun.greaterThan(.004),()=>{const fine=texture(noiseB,p.xz.mul(.9).add(vec2(seconds.mul(.05),seconds.mul(-.037)))).rg.sub(.5).add(texture(noiseB,p.zx.mul(.37).sub(seconds.mul(.029))).gr.sub(.5)),facet=normalize(n.add(vec3(fine.x,0,fine.y).mul(.3))),sr=reflect(ray,facet)
      glint.assign(pow(max(dot(sr,sunDir),0),520).mul(9).mul(smoothstep(60,20,dist).mul(.7).add(.3)).mul(sun))})
    const out=mix(body,refl,F).add(vec3(sunColor[0],sunColor[1],sunColor[2]).mul(glint).mul(F.add(.02)))
    const edge=smoothstep(.05,.0,deep).mul(smoothstep(-.02,.006,deep)),rim=edge.mul(texture(noiseA,p.xz.mul(1.3).add(seconds.mul(.02))).b).mul(.12)
    return vec4(mix(frame.sample(screenUV).rgb.mul(.72),out.add(light.mul(rim)),smoothstep(0,.022,deep)),1)
  })()
  const w=new T.Mesh(new T.PlaneGeometry(110,190).rotateX(-Math.PI/2),m);w.position.y=waterLevel;w.renderOrder=-100;w.userData={water:true};w.frustumCulled=false
  scene.add(w);return w
}
