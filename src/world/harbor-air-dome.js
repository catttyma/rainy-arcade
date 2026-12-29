// The dome: the moonlit sky of 2026 with a few stars; in both years the sea beyond the far plane, below the horizon.
import * as T from 'three/webgpu'
import {Fn,attribute,cameraPosition,dot,float,length,max,mix,normalize,positionGeometry,positionWorld,pow,smoothstep,uniform,uv,vec3} from 'three/tsl'
import {random} from '../kit.js'
import {sunDir} from '../engine/shared.js'
import {add} from './harbor-sea-kit.js'
import {cover,moon,nightHaze,nightSky} from './harbor-air-sky.js'
import {horizon} from './tea-vista-air.js'
import {quads} from './atmosphere-light.js'
const eye=cameraPosition
export function sky(ctx){
  const m=new T.MeshBasicNodeMaterial({side:T.BackSide,depthWrite:false,fog:false,transparent:ctx.later}),d=normalize(positionWorld.sub(eye))
  if(ctx.now){
    ctx.lamp(70,38,-56,0x8fb0ea,300,{range:260,size:[4,4]}) // moonlight, baked like a lamp far away: soft shadows for nothing
    ctx.lamp(25,24,3,0x86a8e6,95,{range:46,size:[7,7]}) // bright clouds over the sea: the cliff keeps the low moon off the reef
    m.colorNode=Fn(()=>{const v=d.toVar();return mix(nightSky(v),nightHaze(v),smoothstep(.022,-.004,v.y))})()
  }else{
    m.colorNode=Fn(()=>{const v=d.toVar(),h=horizon(v),mu=max(dot(v,sunDir),0);return mix(h.mul(vec3(.34,.50,.62)),h.mul(vec3(1.25,1.12,.95)),pow(mu,18).mul(.8)).mul(.5).add(h.mul(vec3(.86,.93,1)).mul(.5))})()
    m.opacityNode=smoothstep(.003,-.0008,d.y)
  }
  const o=add(ctx,new T.SphereGeometry(380,48,24),m,-20,'sky');o.userData.noReflect=ctx.later
  if(ctx.now)stars(ctx)
}
// Few, soft and steady: each covers more than a pixel, none twinkles.
function stars(ctx){
  const R=random(77),n=420,seed=new Float32Array(n*4),pixel=uniform(.0015),size=new T.Vector2();for(let i=0;i<n;i++){const a=R()*6.283,y=.05+.95*R(),c=Math.sqrt(1-y*y);seed.set([Math.cos(a)*c,y,Math.sin(a)*c,Math.pow(R(),4)],i*4)}
  ctx.update(()=>{ctx.renderer.getDrawingBufferSize(size);pixel.value=2*Math.tan(ctx.camera.fov*Math.PI/360)/Math.max(1,size.y)})
  const m=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,side:T.DoubleSide}),s=attribute('seed','vec4'),k=float().toVarying('vStar')
  m.positionNode=Fn(()=>{const v=s.xyz,right=normalize(vec3(v.z.negate(),0,v.x)),up=vec3(v.y.mul(right.z).negate(),v.x.mul(right.z).sub(v.z.mul(right.x)),v.y.mul(right.x)),w=max(pixel.mul(3.6),float(.0034))
    k.assign(cover(v,1).oneMinus().mul(s.w.mul(.9).add(.1)).mul(smoothstep(.04,.3,v.y)).mul(smoothstep(.985,.93,dot(v,moon))))
    return eye.add(v.add(right.mul(positionGeometry.x).add(up.mul(positionGeometry.y)).mul(w)).mul(370))})()
  m.colorNode=vec3(.75,.85,1).mul(k).mul(smoothstep(1,0,length(uv().mul(2).sub(1)))).mul(.17)
  const q=quads(n,{seed},m,-19);ctx.scene.add(q)
}
