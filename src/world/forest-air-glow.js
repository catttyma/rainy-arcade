// Light in the air: fireflies, beams of moon and sun, low mist, motes.
import * as T from 'three/webgpu'
import {Fn,attribute,cross,exp,float,floor,fract,length,max,mix,normalize,positionGeometry,pow,sin,smoothstep,step,texture,uv,vec2,vec3,vec4} from 'three/tsl'
import {random} from '../kit.js'
import {glowAt,noiseA,sunVector} from '../engine/shared.js'
import {sunAt} from '../engine/sun.js'
import {gustAt,windDir} from '../engine/wind.js'
import {air,eye,facing,quads,rnd,room,seeds,sun,toSun,wrap} from './tea-air-kit.js'
import {brook,brookAt} from './forest-brook.js'
import {car,engine,giant,station} from './forest-plan.js'
import {height} from './forest-terrain-hill.js'
import {moonDir} from './forest-air-sky.js'

// --- fireflies: they pulse together, and the pulse runs through the wood as a slow wave ------------------------------------
export function fireflies(ctx,{time,pixel}){
  const R=random(2626),r=(a,b)=>a+R()*(b-a),site=[],n=760
  const free=(x,z)=>!(x>station.x0-.6&&x<station.x1+.6&&z>station.z0-.4&&z<station.z1+.6)&&!(x>car.x0-.5&&x<engine.x1+.5&&z>.5&&z<3.2)
  while(site.length<n*4){
    const q=R();let x,z,h
    if(q<.42){const k=r(3,brook.length-1),j=k|0,t=k-j,a=brook[j],b=brook[j+1];x=a[0]+(b[0]-a[0])*t+(R()+R()-1)*4.2;z=a[2]+(b[2]-a[2])*t+(R()+R()-1)*2.5;h=.25+R()*R()*2}
    else if(q<.66){const a=R()*6.283,d=1.9+R()*R()*6;x=giant.x+Math.cos(a)*d;z=giant.z+Math.sin(a)*d;h=.3+R()*R()*4.5}
    else if(q<.86){x=r(-15,15);z=r(-7,-1.8);h=.25+R()*1.5}
    else{x=r(-24,24);z=r(-26,28);h=.3+R()*2.4}
    if(!free(x,z))continue
    const y=Math.max(height(x,z),brookAt(x,z).d<.8?brookAt(x,z).y:-9)+h;site.push(x,y,z,R())
  }
  const s=attribute('site','vec4'),e=attribute('seed','vec4'),m=air(),vL=float().toVarying('vFly'),vS=float().toVarying('vFlyS')
  m.positionNode=Fn(()=>{
    const t=time.mul(e.w.mul(.4).add(.8)),k=e.x.mul(40),w=vec3(sin(t.mul(.31).add(k)).add(sin(t.mul(.73).add(e.y.mul(30))).mul(.45)),sin(t.mul(.43).add(e.z.mul(40))).mul(.42),sin(t.mul(.27).add(e.y.mul(50))).add(sin(t.mul(.61).add(k)).mul(.45))).mul(e.z.mul(.5).add(.25))
    const p0=s.xyz.add(w).toVar(),v=p0.sub(eye),d0=length(v),p=p0.add(v.div(max(d0,.05)).mul(smoothstep(1.1,.15,d0)).mul(.55)).toVar(),{d,right,up}=facing(p)
    // One breath takes three and a half seconds; every one in eight keeps its own time; each now and then leaves one out.
    const own=step(.875,s.w),beat=time.div(3.5).sub(length(s.xz.sub(vec2(giant.x,giant.z))).div(26)).add(e.y.mul(.10)).add(own.mul(e.x.mul(7))),turn=floor(beat),a=fract(beat)
    const pulse=smoothstep(0,.17,a).mul(smoothstep(.62,.2,a)),here=step(.24,rnd(e.z,turn.mul(.137),.7))
    // The choir swells and thins over half a minute, but never goes out.
    const choir=sin(time.mul(.19).add(s.x.mul(.07)).sub(s.z.mul(.05))).mul(.28).add(.72)
    const W=max(float(.115),d.mul(pixel).mul(4.2));vS.assign(float(.115).div(W));vL.assign(pulse.mul(here).mul(choir).mul(e.w.mul(.5).add(.6)).mul(smoothstep(52,30,d)).mul(smoothstep(.12,.5,d)))
    return p.add(right.mul(positionGeometry.x).add(up.mul(positionGeometry.y)).mul(W).mul(2).mul(step(.002,vL)))
  })()
  m.colorNode=Fn(()=>{const q=length(uv().mul(2).sub(1)),core=pow(smoothstep(.34,0,q),2).mul(1.5),halo=pow(smoothstep(1,0,q),2.6).mul(.10);return mix(vec3(.55,1,.16),vec3(.95,1,.5),core.min(1)).mul(core.add(halo)).mul(vL).mul(vS.mul(.45).add(.55))})()
  m.opacityNode=float(0);ctx.scene.add(quads(n,{site:new Float32Array(site.slice(0,n*4)),seed:seeds(n,R)},m,9))
}

// --- beams that fall between the crowns -------------------------------------------------------------------------------------
export function beams(ctx,{time}){
  const R=random(ctx.now?311:312),r=(a,b)=>a+R()*(b-a),D=ctx.now?moonDir:sunVector.toArray(),list=[]
  const at=ctx.now?[[-7,-12,1.1],[-4.5,-7.6,.9],[-9.5,-3.5,1.2],[-1.5,-14.8,1],[-12.5,4,1.3],[-6,-20,1.6],[3.8,-13,1],[8.5,-7.8,.9],[-3,-4,1],[10,-15.5,1.2],[-15,9.5,1.5],[-2,3,1.1]]
    :[[-9,-7.8,1.3],[-3,-8,1],[2.6,-7.7,1.2],[7.8,-8,1],[-1.4,-15.6,1.2],[4.6,-16,1.5],[10,-16,1.1],[-12,3.6,1.2],[-6,5,.9],[-14,9,1.6],[-4,12,1.2],[3,15,1.4],[13,3,1.2],[-15,0,1.4],[7,-12,1],[-8,-13,1.6],[15,-6,1.6],[0,-20,1.8]]
  for(const [x,z,w] of at)for(let i=0;i<2;i++)list.push([x+r(-1,1),height(x,z)-.4,z+r(-1,1),w*r(.45,1.1)])
  const n=list.length,site=new Float32Array(list.flat()),s=attribute('site','vec4'),e=attribute('seed','vec4'),m=air(),dir=vec3(...D),vP=vec3().toVarying('vBeam'),vK=float().toVarying('vBeamK'),H=17
  m.positionNode=Fn(()=>{const a=positionGeometry.y.add(.5),p=s.xyz.add(dir.mul(a.mul(H))).toVar(),v=p.sub(eye),side=normalize(cross(dir,v)),w=s.w.mul(a.mul(-.25).add(1.1));vP.assign(p)
    vK.assign(smoothstep(2.2,6,length(cross(dir,s.xyz.sub(eye)))).mul(sin(time.mul(e.w.mul(.05).add(.06)).add(e.x.mul(6.3))).mul(.32).add(.68)));return p.add(side.mul(positionGeometry.x).mul(w).mul(2))})()
  m.colorNode=Fn(()=>{const q=uv().x.mul(2).sub(1),h=uv().y,n1=texture(noiseA,vec2(vP.x.add(vP.z).mul(.07),vP.y.mul(.05).sub(time.mul(.006)))).level(float(2)).r,body=exp(q.mul(q).mul(-5.5)).sub(.004).max(0).mul(smoothstep(0,.12,h)).mul(smoothstep(1,.45,h)).mul(smoothstep(.2,.8,n1).mul(.8).add(.25)).mul(smoothstep(0,1.2,room()))
    return ctx.now?vec3(.0092,.0128,.0182).mul(body).mul(vK):vec3(.40,.29,.15).mul(body).mul(vK).mul(pow(toSun(vP),2).mul(.9).add(.28)).mul(sunAt(vP.add(vec3(0,.2,0))).mul(.55).add(.45))})()
  m.opacityNode=float(0);ctx.scene.add(quads(n,{site,seed:seeds(n,R)},m,7))
}

// --- mist: a few long bodies that lie on the ground, over the brook and the line ----------------------------------------------
export function mist(ctx,{time}){
  const R=random(51),r=(a,b)=>a+R()*(b-a),list=[],add=(k,f)=>{for(let i=0;i<k;i++)list.push([(i+R()*.6)/k,...f()])} // phase, x,y,z, w,h, strength, life
  add(7,()=>{const k=r(3,brook.length-1.2),j=k|0,a=brook[j],b=brook[j+1];return[a[0]+(b[0]-a[0])*(k-j)+r(-1,1),a[1]+.75,a[2]+(b[2]-a[2])*(k-j),r(3.4,5.4),r(.55,.9),.34,r(34,50)]})
  add(6,()=>[r(-17,17),.65,r(-1,2.6),r(4,7),r(.5,.8),.24,r(36,54)])
  add(6,()=>{const x=r(-14,14),z=r(-13,-3);return[x,height(x,z)+.8,z,r(4,7),r(.6,1.1),.24,r(36,54)]})
  add(6,()=>{const x=r(-26,26),z=r(-34,-20);return[x,height(x,z)+1.6,z,r(8,13),r(1.4,2.4),.4,r(44,64)]})
  add(5,()=>{const x=r(-22,22),z=r(18,34);return[x,height(x,z)+1.3,z,r(7,12),r(1,2),.36,r(44,64)]})
  const n=list.length,A=new Float32Array(n*4),B=new Float32Array(n*4);list.forEach((q,i)=>{A.set([q[1],q[2],q[3],q[0]],i*4);B.set([q[4],q[5],q[6],1/q[7]],i*4)})
  const s=attribute('site','vec4'),v=attribute('size','vec4'),m=air({blending:T.NormalBlending}),P=vec3().toVarying('vMi'),K=vec3().toVarying('vMiK')
  m.positionNode=Fn(()=>{const t=time.mul(v.w).add(s.w),a=fract(t),go=a.sub(.5).div(v.w).mul(.09),p=vec3(s.x.add(go.mul(windDir[0])),s.y,s.z.add(go.mul(windDir[1]))),{d,right}=facing(p)
    const q=p.add(right.mul(positionGeometry.x).mul(v.x).mul(2)).add(vec3(0,positionGeometry.y.mul(v.y).mul(2),0));P.assign(q);K.assign(vec3(rnd(s.w,floor(t),.3).mul(5),pow(sin(a.mul(Math.PI)),1.3).mul(v.z).mul(smoothstep(1.6,5,d)),time.mul(.009)));return q})()
  m.colorNode=ctx.now?glowAt('now',P).mul(1.5).add(vec3(.0085,.0125,.0195)):glowAt('later',P).mul(.95).add(sun.mul(sunAt(P)).mul(pow(toSun(P),5).mul(1.1).add(.16)).mul(.42))
  m.opacityNode=Fn(()=>{const q=uv().mul(2).sub(1),n1=texture(noiseA,q.mul(vec2(.2,.07)).add(K.x).add(vec2(K.z,0))).level(float(2.2)).r,n2=texture(noiseA,q.mul(vec2(.34,.13)).sub(K.x).add(vec2(K.z.mul(-.7),K.z.mul(.3)))).level(float(2.2)).r
    return pow(smoothstep(1,0,length(q)),1.4).mul(smoothstep(.2,1,n1.mul(.7).add(n2.mul(.5)))).mul(K.y).mul(smoothstep(0,.8,room()))})()
  ctx.scene.add(quads(n,{site:A,size:B},m,8))
}

// --- 2126: dust and pollen in the sun ------------------------------------------------------------------------------------------
export function motes(ctx,{time,pixel}){
  const n=1300,m=air(),s=attribute('seed','vec4'),vL=vec3().toVarying('vMo'),vP=vec3().toVarying('vMoP'),B=vec3(12,6,12),half=B.mul(.5),R=random(77)
  m.positionNode=Fn(()=>{const t=time.mul(s.w.mul(.5).add(.5)),drift=vec3(sin(t.mul(.21).add(s.x.mul(40))).mul(.5).add(t.mul(windDir[0]*.12)),sin(t.mul(.3).add(s.y.mul(40))).mul(.2),sin(t.mul(.17).add(s.z.mul(40))).mul(.5).add(t.mul(windDir[1]*.12)))
    const p=wrap(s.xyz.mul(B).add(drift).sub(eye).add(half),B).sub(half).add(eye),{d,right,up}=facing(p),real=pow(s.w,6).mul(.003).add(.0012),w=max(real,d.mul(pixel).mul(.9))
    vP.assign(p);vL.assign(sun.mul(pow(toSun(p),5).mul(1.1).add(.06)).mul(smoothstep(5.8,3.4,d)).mul(smoothstep(.3,.9,d)).mul(pow(real.div(w),1.4)).mul(.6));return p.add(right.mul(positionGeometry.x).add(up.mul(positionGeometry.y)).mul(w).mul(2.2))})()
  m.colorNode=Fn(()=>vL.mul(sunAt(vP)).mul(pow(smoothstep(1,0,length(uv().mul(2).sub(1))),1.5)))();m.opacityNode=float(0);ctx.scene.add(quads(n,{seed:seeds(n,R)},m,9))
}
