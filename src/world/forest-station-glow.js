// OWNER: forest-built. Light that changes while one looks (2026): platform lantern, signal lamp, fire door of the engine, one cheap light for all.
// Everything that always burns is baked with ctx.lamp instead. sources[i].set(x,y,z,power) .color(hex)
import * as T from 'three/webgpu'
import {Fn,If,cameraWorldMatrix,dot,normalView,normalWorld,positionViewDirection,positionWorld,renderGroup,roughness,uniform,vec3} from 'three/tsl'
import {car} from './forest-plan.js'
const N=3,at=Array.from({length:N},()=>uniform(new T.Vector4()).setGroup(renderGroup)),tint=Array.from({length:N},()=>uniform(new T.Vector4(1,1,1,8)).setGroup(renderGroup)) // tint.w: reach in metres
export const sources=at.map((u,i)=>({set(x,y,z,w){u.value.set(x,y,z,w);return this},get power(){return u.value.w},set power(v){u.value.w=v},color(hex,reach=8){const c=new T.Color(hex);tint[i].value.set(c.r,c.g,c.b,reach);return this}}))
const near=(p,n,gloss)=>Fn(()=>{
  const sum=vec3(0).toVar(),q=vec3(p).toVar(),d=vec3(n).toVar()
  // The walls of the carriage keep the lantern out.
  const out=q.x.greaterThan(car.x0+.12).and(q.x.lessThan(car.x1-.12)).and(q.z.greaterThan(car.z0+.12)).and(q.z.lessThan(car.z1-.12)).and(q.y.lessThan(3.3)).not()
  at.forEach((l,i)=>{const mine=i===2?q.x.greaterThan(3.6).and(q.x.lessThan(5.6)).and(q.z.lessThan(4.6)):out
    If(l.w.greaterThan(.001).and(mine),()=>{
      const v=l.xyz.sub(q).toVar(),d2=dot(v,v).toVar(),R=tint[i].w,w=d2.div(R.mul(R)).oneMinus().clamp(0,1),c=dot(v,d).max(0).div(d2.sqrt())
      sum.addAssign(tint[i].rgb.mul((gloss?c.pow(gloss).mul(gloss.add(1)).div(Math.PI*2):c).mul(l.w).mul(w).mul(w).div(d2.add(.04))))
    })})
  return sum
})()
class HaltLight extends T.Light{constructor(){super(0xffffff,1);this.isHaltLight=true}}
class HaltLightNode extends T.AnalyticLightNode{
  static get type(){return'HaltLightNode'}
  setup(b){const c=b.context,p=positionWorld,r=positionViewDirection.negate().reflect(normalView).transformDirection(cameraWorldMatrix);c.irradiance.addAssign(near(p,normalWorld));c.radiance.addAssign(near(p,r,roughness.pow(4).add(.004).reciprocal().mul(2).clamp(2,220)))}
}
HaltLight.registerNode(HaltLightNode)
export const glow=ctx=>{if(ctx.now)ctx.scene.add(new HaltLight())}
