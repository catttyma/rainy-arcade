// 2026, 21:40: fine drizzle that leans with the gusts, soft splashes, dripping eaves, fog in slow bodies, light in the fog.
import * as T from 'three/webgpu'
import {Fn,float,vec2,vec3,vec4,attribute,clamp,cross,dot,exp,floor,fract,length,max,mix,normalize,positionGeometry,pow,sin,smoothstep,step,texture,uniform,uv} from 'three/tsl'
import {random} from '../kit.js'
import {clearing,glowAt,noiseA} from '../engine/shared.js'
import {air,drips,eye,facing,fogBodies,gone,mask,quads,ring,rnd,room,seeds,wrap} from './tea-air-kit.js'
import {bridge,house,litLanterns,table,windows} from './tea-plan.js'
import {gust,windDir} from '../engine/wind.js'

const night=vec3(.012,.015,.024)
export function now(ctx,env,cover){
  drizzle(ctx,env,cover);splashes(ctx,env,cover);eaves(ctx,env,cover);fog(ctx,env);breath(ctx,env);halos(ctx,env)
}

function drizzle(ctx,{time,pixel},cover){
  const R=random(271),drift=uniform(new T.Vector3()),wind=uniform(new T.Vector3())
  ctx.update((t,dt)=>{ // gusts: the whole field leans, and is carried by as much as it leans
    const w=wind.value;const k=gust(t,0,8);w.set(.2+windDir[0]*k*.75,0,.06+windDir[1]*k*.75);drift.value.addScaledVector(w,dt)
  })
  const layer=(count,B,near0,near1,speed,len,width,gain)=>{
    const m=air(),s=attribute('seed','vec4'),box=vec3(...B),vL=vec3().toVarying('vDz'+count)
    m.positionNode=Fn(()=>{
      const v=s.w.mul(.35).add(.82).mul(speed),q=s.xyz.mul(box).add(drift).sub(vec3(0,time.mul(v),0)),half=box.mul(.5)
      const p=wrap(q.sub(eye).add(half),box).sub(half).add(eye).toVar(),up=normalize(vec3(wind.x.negate(),v,wind.z.negate()))
      const to=p.sub(eye),d=length(to),c=cross(up,to.div(max(d,.01))),side=c.div(max(length(c),.05))
      const w=max(float(width),d.mul(pixel).mul(1.1)),tall=float(len).mul(s.w.mul(.6).add(.7)),e=to.abs().div(half)
      const edge=smoothstep(1,.7,max(e.x,e.z)).mul(smoothstep(1,.75,e.y)),open=step(cover.at(p.x,p.z).add(tall.mul(.5)),p.y)
      const veil=smoothstep(.3,.75,texture(noiseA,p.xz.mul(.035).add(drift.xz.mul(.03))).level(float(2)).r).mul(1.1).add(.35)
      const a=edge.mul(open).mul(smoothstep(near0,near1,d)).mul(float(width).div(w)).mul(gain).mul(veil)
      vL.assign(glowAt('now',p).mul(2.1).add(night).mul(a));const show=step(.0001,a)
      return p.add(side.mul(positionGeometry.x).mul(w).mul(2)).add(up.mul(positionGeometry.y).mul(tall)).mul(show).add(gone(show))
    })()
    m.colorNode=Fn(()=>{const a=uv().x.mul(2).sub(1),b=uv().y.mul(2).sub(1);return vL.mul(a.mul(a).oneMinus().max(0)).mul(b.mul(b).oneMinus().max(0))})()
    m.opacityNode=mask(m.colorNode);ctx.scene.add(quads(count,{seed:seeds(count,R)},m,9))
  }
  layer(6500,[11,7,11],.8,2.6,2.9,.12,.0009,.6)
  layer(17000,[38,14,38],3,8,3.5,.22,.0018,.8)
}

// Tiny soft rings and flares where drops meet stone around the walker; none on slopes, none under a roof.
function splashes(ctx,{time,pixel},cover){
  const R=random(272),L=13,s=attribute('seed','vec4')
  const place=rate=>{
    const t=time.mul(rate).mul(s.w.mul(.4).add(.8)).add(s.x.mul(9)),turn=floor(t),r=vec2(rnd(s.y,turn.mul(.173),.11),rnd(s.z,turn.mul(.091),.53))
    const q=wrap(r.mul(L).sub(eye.xz).add(L/2),vec2(L)).sub(L/2).add(eye.xz),y=cover.at(q.x,q.y)
    const level=step(cover.at(q.x.add(.06),q.y.add(.05)).sub(y).abs().add(cover.at(q.x.sub(.06),q.y.sub(.05)).sub(y).abs()),.02),p=vec3(q.x,y,q.y),d=length(p.sub(eye))
    return{p,d,a:fract(t),big:rnd(s.x,turn.mul(.37),.9),show:level.mul(step(eye.y.sub(y).sub(1.6).abs(),2.4)).mul(smoothstep(L*.5,L*.28,d))}
  }
  {
    const m=air(),vL=vec3().toVarying('vTs'),vA=float().toVarying('vTsA')
    m.positionNode=Fn(()=>{ // soft flare, a finger high at most
      const q=place(2.1),real=q.big.mul(q.big).mul(.028).add(.012),h=max(real,q.d.mul(pixel).mul(2.4)),{right}=facing(q.p),a=q.a.mul(2.2),show=step(a,1).mul(q.show)
      vL.assign(glowAt('now',q.p.add(vec3(0,.3,0))).mul(2.4).add(night).mul(show).mul(real.div(h)));vA.assign(a)
      return q.p.add(right.mul(positionGeometry.x).mul(h).mul(1.5)).add(vec3(0,positionGeometry.y.add(.5).mul(h),0)).mul(show).add(gone(show))
    })()
    m.colorNode=Fn(()=>{const x=uv().x.mul(2).sub(1),y=uv().y,a=clamp(vA,0,1),rise=sin(a.mul(3.14)).mul(.55).add(.12);return vL.mul(exp(x.div(a.mul(.4).add(.2)).pow(2).negate())).mul(smoothstep(rise,rise.mul(.2),y)).mul(a.oneMinus()).mul(1.3)})()
    m.opacityNode=mask(m.colorNode);ctx.scene.add(quads(800,{seed:seeds(800,R)},m,6))
  }
  {
    const m=air(),vL=vec3().toVarying('vTr'),vA=float().toVarying('vTrA')
    m.positionNode=Fn(()=>{
      const q=place(1.5),graze=normalize(q.p.sub(eye)).y.abs().oneMinus().pow(2),show=step(.01,q.show)
      vL.assign(glowAt('now',q.p.add(vec3(0,.4,0))).mul(.75).add(night.mul(.5)).mul(q.show).mul(graze.mul(.8).add(.2)).mul(smoothstep(6.5,3.5,q.d)));vA.assign(q.a)
      return q.p.add(vec3(positionGeometry.x.mul(q.big.mul(.09).add(.06)),.008,positionGeometry.y.mul(q.big.mul(.09).add(.06)))).mul(show).add(gone(show))
    })()
    m.colorNode=Fn(()=>vL.mul(ring(uv(),vA)))();m.opacityNode=float(0);ctx.scene.add(quads(700,{seed:seeds(700,R)},m,6))
  }
}

function eaves(ctx,env,cover){
  const R=random(273),list=[],H=house,E=H.eaves
  const line=(n,x0,x1,z,y)=>{for(let i=0;i<n;i++)list.push([x0+(x1-x0)*((i+R())/n),y,z+(R()-.5)*.03,.7+R()*R()*5])}
  line(46,H.x0,H.x1+.2,H.z1+.38,E-.03);line(34,H.x0,H.x1+.2,H.z0-.38,E-.03);line(16,bridge.x0-.15,bridge.x1,bridge.z1+.4,E-.03)
  // Under the passage: seepage from the beams.
  for(let i=0;i<14;i++)list.push([-1.3+R()*2.6,bridge.under-.17,11.2+Math.floor(R()*4)*1.05+R()*.08,1.6+R()*7,3.205])
  drips(ctx,env,cover,list,21)
}

function fog(ctx,env){
  const R=random(274),list=[],r=(a,b)=>a+R()*(b-a),add=(n,f)=>{for(let i=0;i<n;i++)list.push({at:(i+R()*.6)/n,...f(i)})}
  const side=()=>R()<.15?-1:1 // most go with the wind
  add(9,()=>({x:r(-6,6),y:r(3.7,5.3),z:r(16.4,20.6),w:r(4,6.5),h:r(1.5,2.4),vx:side()*r(.12,.24),vz:r(-.05,.04),life:r(26,40),k:.4}))       // lane
  add(6,()=>({x:r(-7,7),y:r(3.6,6.4),z:r(23,29),w:r(6,9),h:r(2.4,4),vx:side()*r(.15,.3),vz:-.08,life:r(30,46),k:.42}))                        // rising from the valley
  add(4,()=>({x:r(-.3,.3),y:r(1.6,3.2),z:r(23,27),w:r(2.6,3.6),h:r(1.4,2),vz:-r(.1,.17),life:r(22,30),k:.34}))                                 // flight one
  add(4,()=>({x:r(-3.5,3.5),y:r(.7,1.6),z:r(29.5,33),w:r(4,6),h:r(1.4,2),vx:side()*.14,life:r(26,36),k:.36}))
  add(4,()=>({x:r(-.2,.2),y:r(5,7.2),z:r(5.5,9.5),w:r(2.2,3),h:r(1.5,2.2),vz:-r(.06,.12),life:r(22,30),k:.32}))                                // flight two
  add(8,()=>({x:r(-5,7),y:r(6.8,8.4),z:r(-2,3),w:r(4,6),h:r(1.4,2.3),vx:side()*r(.1,.2),vz:r(-.05,.05),life:r(26,40),k:.38}))                  // forecourt
  add(5,()=>({x:r(-3,3),y:r(8,11.4),z:r(-15,-5),w:r(4,6),h:r(1.6,2.6),vx:side()*.14,vz:-.05,life:r(28,40),k:.36}))                             // flight three, lookout
  add(6,()=>({x:r(-8,10),y:r(10.6,12.2),z:r(5,17),w:r(7,11),h:r(1.8,3),vx:side()*r(.2,.35),life:r(34,50),k:.4}))                              // over the roof
  for(const f of list){f.w*=1.4;f.h*=1.45}
  fogBodies(ctx,env,list,{seed:31,thin:clearing.mul(.8).oneMinus().mul(1.3),amb:1.75})
}

// With the big window open, cool fog pours over the sill, sinks and dissolves over the tea table.
function breath(ctx,{time}){
  const W=windows.big,open=uniform(0),front=uniform(0),n=22,R=random(275)
  const mesh=(()=>{
    const s=attribute('seed','vec4'),m=air({blending:T.NormalBlending}),vP=vec3().toVarying('vBrP'),vK=vec3().toVarying('vBrK')
    m.positionNode=Fn(()=>{
      const t=time.mul(.085).mul(s.w.mul(.3).add(.85)).add(s.x),a=fract(t),r=rnd(s.y,floor(t),.2),b=smoothstep(.1,.75,a)
      const p=vec3(r.sub(.5).mul(mix(float(1.3),float(1.7),a)).add(sin(a.mul(4).add(s.z.mul(6))).mul(.1)),mix(float(W.y0+.52),float(table.y+table.top+.34),b).add(s.z.sub(.5).mul(.24)),mix(float(W.z+.75),float(table.z-.75),a)),{d,right}=facing(p)
      const w=a.mul(.8).add(.75),q=p.add(right.mul(positionGeometry.x).mul(w)).add(vec3(0,positionGeometry.y.mul(w).mul(.62),0))
      vP.assign(q);vK.assign(vec3(r.add(s.y),a,smoothstep(0,.2,a).mul(smoothstep(1,.5,a)).mul(smoothstep(front.sub(.02),front.sub(.3),a)).mul(smoothstep(.35,1.1,d))));return q
    })()
    m.colorNode=glowAt('now',vP).mul(1.25).add(night)
    m.opacityNode=Fn(()=>{
      const q=uv().mul(2).sub(1),n1=texture(noiseA,q.mul(.13).add(vK.x.mul(3)).add(vec2(0,vK.y.mul(.16)))).level(float(2)).r,n2=texture(noiseA,q.yx.mul(.24).add(vK.x.mul(7)).sub(vec2(vK.y.mul(.2),0))).level(float(2)).r
      // Only what fits through the opening gets in.
      const gate=smoothstep(.05,-.25,vP.z.sub(W.z)),fit=smoothstep(W.x1+.02,W.x1-.18,vP.x.abs()).mul(smoothstep(W.y0-.02,W.y0+.1,vP.y)).mul(smoothstep(W.y1+.02,W.y1-.15,vP.y)),inside=max(smoothstep(.1,.8,float(W.z).sub(vP.z)),fit)
      return smoothstep(1,.1,length(q)).mul(smoothstep(.2,.85,n1.mul(.75).add(n2.mul(.45)))).mul(vK.z).mul(mix(float(1),inside,gate)).mul(smoothstep(0,.35,room())).mul(open).mul(.5)
    })()
    const o=quads(n,{seed:seeds(n,R)},m,8);ctx.scene.add(o);return o
  })()
  ctx.update((t,dt)=>{
    const g=ctx.shared.windowOpen||0;open.value+=(g-open.value)*(1-Math.exp(-dt*(g>open.value?2.5:.8)))
    front.value=g>.3?Math.min(1.35,front.value+dt*.13):open.value<.02?0:front.value;mesh.visible=open.value>.01
  })
}

// Light held by the fog: a soft body of light leaning out of the big window, faint rings of breath around the lit lanterns.
function halos(ctx,{time}){
  const W=windows.big,list=[]
  for(let i=0;i<7;i++){const k=i/6;list.push([0,7.75-k*1.5,W.z+.35+k*3.4,.95+k*1.5,1,.62,.31,.16*(1-k)**1.5+.012])}
  for(const [x,y,z] of litLanterns)list.push([x,y,z,.95,1,.6,.28,.085])
  const n=list.length,site=new Float32Array(n*4),tint=new Float32Array(n*4);list.forEach((a,i)=>{site.set(a.slice(0,4),i*4);tint.set(a.slice(4),i*4)})
  const s=attribute('site','vec4'),c=attribute('tint','vec4'),m=air(),vP=vec3().toVarying('vHaP'),front=max(step(.05,s.x.abs()),smoothstep(W.z+.3,W.z+2,eye.z)) // the window glows outwards only
 ,vL=vec3().toVarying('vHaL')
  m.positionNode=Fn(()=>{const {d,right,up}=facing(s.xyz);vL.assign(c.rgb.mul(c.w).mul(smoothstep(.8,3.2,d)).mul(front));const q=s.xyz.add(right.mul(positionGeometry.x).add(up.mul(positionGeometry.y)).mul(s.w).mul(2));vP.assign(q);return q})()
  m.colorNode=Fn(()=>{
    const r=length(uv().mul(2).sub(1)),n1=texture(noiseA,vP.xy.mul(.09).add(vec2(vP.z.mul(.05).add(time.mul(.006)),time.mul(-.004)))).level(float(2)).r
    return vL.mul(pow(clamp(r.oneMinus(),0,1),2.2)).mul(n1.mul(1.3).add(.35)).mul(smoothstep(0,.6,room())).mul(clearing.mul(.5).oneMinus())
  })()
  m.opacityNode=float(0);ctx.scene.add(quads(n,{site,tint},m,7))
}
