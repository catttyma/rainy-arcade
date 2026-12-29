// Rain, splashes, drips, steam and ground mist (now); morning mist, dust, midges and slow drips (later).
import * as T from 'three/webgpu'
import {Fn,float,vec2,vec3,vec4,attribute,cameraPosition,clamp,cos,cross,dot,exp,floor,fract,length,max,min,mix,normalize,positionGeometry,pow,sin,smoothstep,step,uniform,uv,varying} from 'three/tsl'
import {random} from '../kit.js'
import {airLight,airNoise,air,cover as mask,coverMap,quads,rnd,wrap} from './atmosphere-light.js'
import {later} from './atmosphere-later.js'
import {gust,gustAt,windDir} from '../engine/wind.js'

const seeds=(n,R)=>Float32Array.from({length:n*4},()=>R())
const eye=cameraPosition

export async function build(ctx){
  if(new URLSearchParams(location.search).has('audiocheck'))await(await import('./atmosphere-audiocheck.js')).post()
  const time=uniform(0),pixel=uniform(.0015),size=new T.Vector2()
  const env={time,pixel,noise:airNoise(),steamPoints:[[3,1.3,8]]}
  try{const m=await import('./props.js');if(m.steamPoints?.length)env.steamPoints=m.steamPoints}catch{}
  ctx.update(t=>{
    time.value=t;ctx.renderer.getDrawingBufferSize(size)
    pixel.value=2*Math.tan(ctx.camera.fov*Math.PI/360)/Math.max(1,size.y)
  })
  if(ctx.later)return later(ctx,env)

  // Without the shops there are no lamps; stand-ins keep `only=atmosphere` meaningful.
  const lamps=ctx.lamps.length>8?ctx.lamps:[[5,3,4,0xffb060,3],[-5,3,-4,0xff5a90,3],[4.4,4.6,-14,0x50d8ff,3],[-4.6,5,12,0xffc070,3],[-4.5,6,-26,0xff4060,3],[5,3,-32,0xffd9a0,3],[3,2,8,0xffc080,1.4],[5.5,3.2,17,0xeaf4ff,2]]
    .map(([x,y,z,c,p])=>({pos:[x,y,z],color:new T.Color(c),power:p}))
  const light=ctx.airLight=env.light=airLight(lamps),cover=coverMap(ctx)
  ctx.update(()=>{cover.render();const x=ctx.shared.trainX;light.train.value.set(x??0,50,x===null?0:.07,0)})
  rain(ctx,env,cover);splashes(ctx,env,cover);drips(ctx,env,cover);trickles(ctx,env);steam(ctx,env);groundMist(ctx,env)
}

const night=vec3(.020,.026,.042) // sky glow

function rain(ctx,{time,pixel,light},cover){
  const R=random(71),lean=uniform(new T.Vector2())
  // Gusts lean the whole field, and the fall line leans with it.
  ctx.update(t=>{const p=ctx.camera.position,g=gust(t,p.x,p.z);lean.value.set(.018+.055*windDir[0]*g,.05+.07*windDir[1]*g)})
  const layer=(count,L,H,near0,near1,speed,len,width,gain)=>{
    const m=air(),s=attribute('seed','vec4')
    const life=time.mul(s.w.mul(.22).add(.89).mul(speed/H)).add(s.x.mul(7)),turn=floor(life)
    const pos=Fn(()=>{
      const y=fract(life).oneMinus().mul(H),r=vec2(rnd(s.y,turn.mul(.137),.31),rnd(s.z,turn.mul(.219),.77))
      const z=wrap(r.y.mul(L).sub(eye.z).add(L/2),float(L)).sub(L/2).add(eye.z)
      const ends=step(46,z.abs()),x=r.x.mul(2).sub(1).mul(mix(3.93,13,ends))
      const gx=lean.x,gz=lean.y
      const p=vec3(x.add(y.sub(2).mul(gx)),y,z.add(y.sub(2).mul(gz))),fall=normalize(vec3(gx,1,gz))
      const v=p.sub(eye),d=length(v),view=v.div(max(d,.01))
      const c=cross(fall,view),side=c.div(max(length(c),.02))
      const real=float(width).add(max(0,float(1.4).sub(d)).mul(.0035)),w=max(real,d.mul(pixel).mul(1.15))
      const tall=float(len).mul(s.w.mul(.5).add(.75))
      const open=step(cover.at(p.x,p.z).add(.02),y.sub(tall.mul(.5))).mul(step(p.x.abs(),mix(3.97,14,ends)))
      const edge=smoothstep(L*.5,L*.36,z.sub(eye.z).abs()).mul(smoothstep(H,H*.8,y))
      const a=open.mul(edge).mul(smoothstep(near0,near1,d)).mul(real.div(w)).mul(gain).mul(exp(d.mul(-.022)))
      vLight.assign(light.drop(p).add(night).mul(a).mul(s.y.mul(s.y).mul(1.5).add(.4)))
      return p.add(side.mul(positionGeometry.x).mul(w).mul(2)).add(fall.mul(positionGeometry.y).mul(tall)).mul(step(.0001,a)).add(eye.sub(vec3(0,50,0)).mul(step(a,.0001)))
    })
    const vLight=vec3().toVarying('vRain'+count)
    m.positionNode=pos()
    m.colorNode=Fn(()=>{
      const u=uv(),a=u.x.mul(2).sub(1),b=u.y
      return vLight.mul(a.mul(a).oneMinus().max(0).pow(1.6)).mul(smoothstep(0,.35,b)).mul(smoothstep(1,.55,b))
    })()
    m.opacityNode=mask(m.colorNode);ctx.scene.add(quads(count,{seed:seeds(count,R)},m))
  }
  layer(7500,16,8,.35,1.3,8.2,.34,.0016,2.3)
  layer(26000,64,17,4,8,9.2,.5,.0026,2.1)
}

// One small burst: a soft low flare of water and beads thrown on arcs; seen for a fifth of a second.
const crown=Fn(([q,a,k])=>{
  const x=q.x.mul(2).sub(1),y=q.y,up=sin(a.mul(3.14)).mul(.34).add(.03),w=a.pow(.6).mul(.42).add(.07)
  const lobe=sin(x.mul(11).add(k.mul(31))).mul(.22).add(sin(x.mul(23).add(k.mul(17))).mul(.12)).add(.78)
  const body=exp(x.div(w).pow(2).negate()).mul(smoothstep(up.mul(lobe).mul(1.5),0,y)).mul(x.abs().div(w).mul(.7).add(.25))
  let beads=float(0)
  for(let i=0;i<5;i++){
    const r=rnd(k,float(i),.7),e=rnd(k,float(i),3.1),vx=r.mul(2).sub(1).mul(.9),vy=e.mul(1.9).add(1.3)
    const d=length(vec2(x,y).sub(vec2(vx.mul(a),vy.mul(a).sub(a.mul(a).mul(2.6))))),s=e.mul(.035).add(.035)
    beads=beads.add(smoothstep(s,s.mul(.2),d))
  }
  return body.mul(.75).add(beads.mul(.9)).mul(a.oneMinus()).mul(smoothstep(0,.05,y))
})
const billboard=(p,w,h)=>{ // upright quad standing on p
  const v=p.sub(eye),flat=normalize(vec3(v.z.negate(),0,v.x))
  const upright=normalize(mix(vec3(0,1,0),cross(flat,normalize(v)),.45))
  return p.add(flat.mul(positionGeometry.x).mul(w)).add(upright.mul(positionGeometry.y.add(.5)).mul(h))
}
const ring=Fn(([q,a])=>{
  const r=length(q.mul(2).sub(1)),w=a.mul(.86).add(.06)
  return smoothstep(.13,.0,r.sub(w).abs()).add(smoothstep(.1,0,r.sub(w.mul(.55)).abs()).mul(.5)).mul(a.oneMinus().pow(1.5))
})

function splashes(ctx,{time,pixel,light},cover){
  const R=random(72),L=30,n=3600
  const place=(s,rate)=>{
    const t=time.mul(rate).mul(s.w.mul(.4).add(.8)).add(s.x.mul(9)),turn=floor(t)
    const r=vec2(rnd(s.y,turn.mul(.173),.11),rnd(s.z,turn.mul(.091),.53))
    const z=wrap(r.y.mul(L).sub(eye.z).add(L/2),float(L)).sub(L/2).add(eye.z),x=r.x.mul(2).sub(1).mul(mix(3.9,9,step(46,z.abs())))
    return{x,z,y:cover.at(x,z),a:fract(t),big:rnd(s.x,turn.mul(.37),.9)}
  }
  { // crowns
    const m=air(),s=attribute('seed','vec4'),vL=vec3().toVarying('vCrown'),vA=vec2().toVarying('vCrownA')
    m.positionNode=Fn(()=>{
      const q=place(s,2.3),a=q.a.mul(2.1),p=vec3(q.x,max(q.y,0),q.z),d=length(p.sub(eye))
      const show=step(a,1).mul(step(q.y,6)).mul(smoothstep(L*.5,L*.34,q.z.sub(eye.z).abs()))
      const h=max(q.big.mul(q.big).mul(.055).add(.022),d.mul(pixel).mul(2.2)),real=q.big.mul(q.big).mul(.055).add(.022)
      vL.assign(light.drop(p.add(vec3(0,.25,0))).add(night).mul(show).mul(real.div(h)).mul(3));vA.assign(vec2(a,s.y.add(q.big)))
      return billboard(p,h.mul(1.5),h).mul(show).add(eye.sub(vec3(0,50,0)).mul(show.oneMinus()))
    })()
    m.colorNode=vL.mul(crown(uv(),clamp(vA.x,0,1),vA.y));m.opacityNode=mask(m.colorNode)
    ctx.scene.add(quads(n,{seed:seeds(n,R)},m,6))
  }
  { // rings on the water film
    const m=air(),s=attribute('seed','vec4'),vL=vec3().toVarying('vRing'),vA=float().toVarying('vRingA')
    m.positionNode=Fn(()=>{
      const q=place(s,1.7),p=vec3(q.x,q.y.add(.006),q.z),d=length(p.sub(eye)),show=step(q.y,.1).mul(smoothstep(11,6,d)),w=q.big.mul(.1).add(.05)
      const v=normalize(p.sub(eye)),graze=v.y.abs().oneMinus().pow(3).mul(.8).add(.2)
      vL.assign(light.colour(p.add(vec3(0,.4,0))).mul(.5).add(night.mul(.8)).mul(show).mul(graze));vA.assign(q.a)
      return p.add(vec3(positionGeometry.x,0,positionGeometry.y).mul(w).mul(2)).mul(step(.001,show)).add(eye.sub(vec3(0,50,0)).mul(step(show,.001)))
    })()
    m.colorNode=vL.mul(ring(uv(),vA));m.opacityNode=float(0);ctx.scene.add(quads(1500,{seed:seeds(1500,R)},m,4))
  }
}

// Heavy drops gather under the facade edge, let go, fall 3.5 m and burst on the road.
function drips(ctx,{time,pixel,light},cover){
  const R=random(73),n=420,site=new Float32Array(n*4),extra=new Float32Array(n*4),leaks=[]
  for(let i=0;i<22;i++)leaks.push([R()<.5?-1:1,R()*88-44,.42+R()*.5])
  for(let i=0;i<n;i++){
    const l=i<190?leaks[i%22]:[R()<.5?-1:1,R()*90-45,1.1+R()*2.6]
    site.set([l[0]*(3.985-R()*.02),3.49,l[1]+(R()-.5)*(i<190?.05:0),l[2]],i*4);extra.set([R(),R(),R(),.8+R()*.5],i*4)
  }
  const s=attribute('site','vec4'),e=attribute('extra','vec4')
  const state=()=>{
    const t=time.div(s.w.add(.9)).add(e.x.mul(17)),T0=s.w.add(.9),sec=fract(t).mul(T0),ground=max(cover.at(s.x,s.z).min(3),0)
    const land=s.y.sub(ground).div(4.905).sqrt()
    return{sec,ground,land,T0,turn:floor(t)}
  }
  {
    const m=air(),vL=vec3().toVarying('vDrip')
    m.positionNode=Fn(()=>{
      const q=state(),falling=step(q.sec,q.land),grow=clamp(q.sec.sub(q.land).div(max(q.T0.sub(q.land),.05)),0,1)
      const y=mix(s.y.sub(grow.mul(.012)),s.y.sub(q.sec.mul(q.sec).mul(4.905)),falling),speed=q.sec.mul(9.81).mul(falling)
      const p=vec3(s.x,y,s.z),v=p.sub(eye),d=length(v),side=normalize(vec3(v.z.negate(),0,v.x))
      const real=float(.0034).mul(e.w).mul(mix(grow,float(1),falling)),w=max(real,d.mul(pixel).mul(1.1)),h=max(speed.mul(.017).add(real.mul(2.6)),w.mul(1.2))
      vL.assign(light.drop(p.sub(vec3(s.x.sign().mul(.25),0,0))).add(night).mul(real.div(w)).mul(smoothstep(46,30,d)).mul(6))
      return p.add(side.mul(positionGeometry.x).mul(w).mul(2)).add(vec3(0,positionGeometry.y.mul(h),0))
    })()
    m.colorNode=Fn(()=>{ // a bead: bright rim, clear heart, hot spot
      const q=uv().mul(2).sub(1),r=length(q),spot=smoothstep(.5,0,length(q.sub(vec2(-.2,.45))))
      return vL.mul(smoothstep(1,.75,r).mul(r.mul(r).mul(.75).add(.3)).add(spot.mul(1.3)))
    })()
    m.opacityNode=mask(m.colorNode);ctx.scene.add(quads(n,{site,extra},m,6))
  }
  {
    const m=air(),vL=vec3().toVarying('vBurst'),vA=vec2().toVarying('vBurstA')
    m.positionNode=Fn(()=>{
      const q=state(),a=q.sec.sub(q.land).div(.3),show=step(0,a).mul(step(a,1)),p=vec3(s.x.sub(s.x.sign().mul(.02)),q.ground,s.z),d=length(p.sub(eye))
      const real=e.y.mul(.05).add(.085),h=max(real,d.mul(pixel).mul(2.5))
      vL.assign(light.drop(p.add(vec3(s.x.sign().mul(-.2),.2,0))).add(night).mul(show).mul(real.div(h)).mul(5));vA.assign(vec2(a,e.z.mul(9).add(q.turn)))
      return billboard(p,h.mul(1.7),h).mul(show).add(eye.sub(vec3(0,50,0)).mul(show.oneMinus()))
    })()
    m.colorNode=vL.mul(crown(uv(),clamp(vA.x,0,1),vA.y));m.opacityNode=mask(m.colorNode);ctx.scene.add(quads(n,{site,extra},m,6))
  }
}

// Facade downpipes end above the arcade: a rope of water that breaks up as it falls and sheets off the road.
const drains=[[1,-39.84],[-1,-29.84],[1,-19.84],[-1,-9.84],[1,.16],[-1,10.16],[1,20.16],[-1,30.16],[1,35.16]].map(([s,z])=>[s*3.93,3.5,z])
function trickles(ctx,{time,pixel,light}){
  const R=random(74),each=44,n=drains.length*each,site=new Float32Array(n*4),extra=new Float32Array(n*4)
  drains.forEach((p,i)=>{for(let k=0;k<each;k++){const o=(i*each+k)*4;site.set([...p,-Math.sign(p[0])],o);extra.set([(k+R()*.8)/each,R(),R(),R()],o)}})
  const s=attribute('site','vec4'),e=attribute('extra','vec4'),m=air(),vL=vec3().toVarying('vTrickle')
  m.positionNode=Fn(()=>{
    const land=s.y.div(4.905).sqrt(),cycle=land.add(.3),t=fract(time.div(cycle).add(e.x)).mul(cycle),drop=min(t,land),run=max(t.sub(land),0),fall=step(run,.0001)
    const spread=e.yz.sub(.5).mul(drop.mul(.07).add(.012)),blown=gustAt(s.xyz).mul(.07).mul(drop)
    const p=vec3(s.x.add(s.w.mul(run.mul(e.z.mul(1.1).add(.1)).add(.02))).add(spread.x),s.y.sub(drop.mul(drop).mul(4.905)).add(.008).add(run.mul(e.w).mul(float(.3).sub(run)).mul(3)),s.z.add(spread.y).add(blown).add(e.y.sub(.5).mul(run).mul(1.6)))
    const v=p.sub(eye),d=length(v),side=normalize(vec3(v.z.negate(),0,v.x))
    const real=mix(float(.006),float(.0065).sub(drop.mul(.003)),fall),w=max(real,d.mul(pixel)),h=mix(w,drop.mul(9.81).mul(.02).add(.03),fall)
    vL.assign(light.drop(p.add(vec3(s.w.mul(.3),.2,0))).add(night).mul(smoothstep(38,24,d)).mul(real.div(w)).mul(mix(run.mul(-3.3).add(1).max(0).mul(2),float(2.4),fall)))
    return p.add(side.mul(positionGeometry.x).mul(w).mul(2)).add(vec3(0,positionGeometry.y.mul(h),0))
  })()
  m.colorNode=Fn(()=>{const r=length(uv().mul(2).sub(1));return vL.mul(smoothstep(1,.3,r))})()
  m.opacityNode=mask(m.colorNode);ctx.scene.add(quads(n,{site,extra},m,6))
}

function steam(ctx,{time,light,noise,steamPoints}){
  const R=random(75),list=steamPoints.map(p=>({x:p[0],y:p[1],z:p[2],k:p[3]??1,rate:.34,n:16}))
  for(const z of [-29.1,-28.6,20.9,21.4])list.push({x:7.85,y:1.32,z,k:.85,rate:.3,n:16}) // the two noodle shops
  for(const p of list)p.roof=p.y<.1?9:p.x>7?3.3:2.12 // under the awning or the arcade ceiling
  const n=list.reduce((a,p)=>a+p.n,0),top=new Float32Array(n),site=new Float32Array(n*4),extra=new Float32Array(n*4);let o=0
  for(const p of list)for(let i=0;i<p.n;i++,o+=4){site.set([p.x+(R()-.5)*.12*p.k,p.y,p.z+(R()-.5)*.12*p.k,p.k],o);extra.set([(i+R()*.7)/p.n,R(),R(),p.rate],o);top[o/4]=p.roof}
  const s=attribute('site','vec4'),e=attribute('extra','vec4'),m=air({blending:T.NormalBlending})
  const vL=vec3().toVarying('vSteam'),vA=vec4().toVarying('vSteamA'),vY=vec2().toVarying('vSteamY')
  m.positionNode=Fn(()=>{
    const t=time.mul(e.w).add(e.x),a=fract(t),turn=floor(t),k=s.w,r=rnd(e.y,turn,.4),drift=gustAt(s.xyz).mul(.42).add(.1).mul(a.mul(a))
    const rise=a.pow(.8).mul(1.55).mul(k),curl=sin(a.mul(5).add(time.mul(.7)).add(e.z.mul(2))).mul(.12).mul(a)
    const p=vec3(s.x.add(curl).add(drift.mul(windDir[0])).add(r.sub(.5).mul(.16).mul(a)),s.y.add(rise),s.z.add(drift.mul(windDir[1])).add(sin(a.mul(4).add(r.mul(6))).mul(.09).mul(a)))
    const v=normalize(p.sub(eye)),right=normalize(vec3(v.z.negate(),0,v.x)),up=cross(right,v),ang=r.mul(6.28).add(a.mul(e.z.sub(.5)).mul(2.2)),c=cos(ang),q=sin(ang)
    const w=float(.13).add(a.mul(.62)).mul(k),g=positionGeometry.xy,x=g.x.mul(c).sub(g.y.mul(q)),y=g.x.mul(q).add(g.y.mul(c))
    vL.assign(light.colour(p).mul(1.5).add(light.drop(p).mul(.7)).add(night.mul(1.5)))
    vA.assign(vec4(a,r,e.y,smoothstep(.0,.08,a).mul(smoothstep(.45,1.5,length(p.sub(eye))))))
    const q2=p.add(right.mul(x).mul(w)).add(up.mul(y).mul(w).mul(1.2));vY.assign(vec2(q2.y.sub(s.y),attribute('top','float').sub(q2.y)));return q2
  })()
  const density=Fn(()=>{
    const q=uv().sub(.5),r=length(q).mul(2),o=vec2(vA.y,vA.z)
    const n1=noise(q.mul(.42).add(o).add(vec2(0,time.mul(-.05)))),n2=noise(q.mul(1.1).add(o.yx).add(n1.xy.mul(.22)))
    const body=smoothstep(1,.1,r),d=n1.r.mul(.6).add(n2.g.mul(.55)).sub(vA.x.mul(.42)).sub(r.mul(.32))
    return smoothstep(.1,.62,d).mul(body).mul(vA.x.oneMinus().pow(1.3)).mul(vA.w).mul(.78)
      // Soft where it leaves the pot and where it meets the roof above.
      .mul(smoothstep(-.12,.16,vY.x)).mul(smoothstep(0,.42,vY.y))
  })
  m.colorNode=vL.mul(noise(uv().mul(.7).add(vA.yz)).g.mul(.7).add(.65));m.opacityNode=density()
  ctx.scene.add(quads(n,{site,extra,top},m,8))
}

// Thin breath above the warm wet road, coloured by whatever sign is nearest.
function groundMist(ctx,{time,light,noise}){
  const R=random(76),n=54,site=new Float32Array(n*4)
  for(let i=0;i<n;i++)site.set([(R()*2-1)*2.7,.12+R()*.5,-48+i*1.95+R(),R()],i*4)
  const s=attribute('site','vec4'),m=air(),vP=vec3().toVarying('vMistP'),vK=float().toVarying('vMistK')
  m.positionNode=Fn(()=>{
    const p=vec3(s.x.add(sin(time.mul(.06).add(s.w.mul(6))).mul(.7)),s.y,s.z),v=p.sub(eye),d=length(v),right=normalize(vec3(v.z.negate(),0,v.x))
    vK.assign(smoothstep(2.2,7,d).mul(smoothstep(75,40,d)))
    const q=p.add(right.mul(positionGeometry.x).mul(4.4)).add(vec3(0,positionGeometry.y.mul(1.7).add(.35),0));vP.assign(q);return q
  })()
  m.colorNode=Fn(()=>{
    const q=uv().mul(2).sub(1),o=vec2(s.w.toVarying('vMistS'),vP.z.mul(.02)),a=noise(vec2(vP.x.mul(.09).add(time.mul(.008)),vP.y.mul(.2).sub(time.mul(.012))).add(o)).r
    const body=smoothstep(1,.1,length(q)).mul(smoothstep(0,.35,vP.y)).mul(smoothstep(4.1,2.9,vP.x.abs())).mul(smoothstep(.3,.8,a))
    return light.colour(vP).add(night.mul(2)).mul(body).mul(vK).mul(.042)
  })()
  m.opacityNode=float(0);ctx.scene.add(quads(n,{site},m,7))
}
