// 2126, 06:10: mist lying on the terraces, motes where the sun reaches, slow drips from what is left of the roof.
import {Fn,float,vec3,attribute,length,max,positionGeometry,pow,sin,smoothstep,uv} from 'three/tsl'
import {random} from '../kit.js'
import {sunAt} from '../engine/sun.js'
import {windDir} from '../engine/wind.js'
import {air,drips,eye,facing,fogBodies,quads,seeds,sun,toSun,wrap} from './tea-air-kit.js'
import {bridge,house} from './tea-plan.js'

export function later(ctx,env,cover){
  const R=random(291),r=(a,b)=>a+R()*(b-a),list=[],add=(n,f)=>{for(let i=0;i<n;i++)list.push({at:(i+R()*.6)/n,...f(i)})},side=()=>R()<.15?-1:1 // most go with the wind
  add(8,()=>({x:r(-8,8),y:r(3.45,3.75),z:r(16.5,21),w:r(4,6.5),h:r(.8,1.2),vx:side()*r(.05,.12),life:r(34,52),k:.3}))      // lane
  add(8,()=>({x:r(-6,8),y:r(6.65,6.95),z:r(-2.4,3.4),w:r(4,6),h:r(.8,1.2),vx:side()*r(.05,.12),life:r(34,52),k:.3}))      // forecourt
  add(5,()=>({x:r(-4,4),y:r(9.85,10.1),z:r(-15.5,-10.5),w:r(3.6,5.5),h:r(.7,1.1),vx:side()*.07,life:r(34,52),k:.28}))     // lookout
  add(5,()=>({x:r(-4,4),y:r(.3,.6),z:r(29,33.5),w:r(4,6),h:r(.9,1.4),vx:side()*.08,life:r(34,52),k:.34}))                 // foot
  add(6,()=>({x:r(-10,10),y:r(1.2,3.4),z:r(24,30),w:r(7,11),h:r(1.8,3),vx:side()*r(.08,.16),life:r(40,60),k:.36}))        // breathing up from the valley
  fogBodies(ctx,env,list,{seed:41,amb:1,ray:.42,near:[1.6,5],soft:.7,keep:()=>float(1)})
  motes(ctx,env,R)
  const sites=[],H=house
  for(let i=0;i<34;i++)sites.push([r(H.x0+.3,H.x1-.4),r(8.7,9.6),H.z0+.5+Math.floor(R()*8)*1.3+R()*.06,2.2+R()*8])
  for(let i=0;i<14;i++)sites.push([r(H.x0,H.x1),H.eaves-.05,H.z1+.3+R()*.05,2+R()*9])
  for(let i=0;i<16;i++)sites.push([r(-1.3,1.3),bridge.under-.17,11.2+Math.floor(R()*4)*1.05+R()*.08,1.4+R()*6,3.275])
  drips(ctx,env,cover,sites,22)
}

function motes(ctx,{time,pixel},R){
  const n=2200,m=air(),s=attribute('seed','vec4'),vL=vec3().toVarying('vTm'),vP=vec3().toVarying('vTmP'),B=vec3(12,6,12),half=B.mul(.5)
  m.positionNode=Fn(()=>{ // fixed in the world, wrapped around the walker
    const t=time.mul(s.w.mul(.5).add(.5)),drift=vec3(sin(t.mul(.21).add(s.x.mul(40))).mul(.5).add(t.mul(windDir[0]*.16)),sin(t.mul(.33).add(s.y.mul(40))).mul(.22),sin(t.mul(.17).add(s.z.mul(40))).mul(.6).add(t.mul(windDir[1]*.16)))
    const p=wrap(s.xyz.mul(B).add(drift).sub(eye).add(half),B).sub(half).add(eye),{d,right,up}=facing(p)
    const real=pow(s.w,6).mul(.003).add(.0011),w=max(real,d.mul(pixel).mul(.8)),glimmer=sin(time.mul(s.x.mul(1.6).add(.6)).add(s.y.mul(50))).mul(.3).add(.75)
    vP.assign(p);vL.assign(sun.mul(pow(toSun(p),7).mul(1.3).add(.05)).mul(glimmer).mul(smoothstep(5.8,3.4,d)).mul(smoothstep(.3,.9,d)).mul(real.div(w).pow(1.4)).mul(.6))
    return p.add(right.mul(positionGeometry.x).add(up.mul(positionGeometry.y)).mul(w).mul(2.2))
  })()
  m.colorNode=Fn(()=>vL.mul(sunAt(vP)).mul(smoothstep(1,0,length(uv().mul(2).sub(1))).pow(1.5)))()
  m.opacityNode=float(0);ctx.scene.add(quads(n,{seed:seeds(n,R)},m,9))
}
