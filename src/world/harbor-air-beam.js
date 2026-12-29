// The beam of the lighthouse in the haze: a soft shaft whose brightness is worked out per pixel from how the line of sight
// crosses it, so it has no edge and no grain. Turns once in twelve seconds; a second, fainter one looks the other way.
import * as T from 'three/webgpu'
import {Fn,attribute,cameraPosition,clamp,cross,dot,exp,float,length,max,min,normalize,positionGeometry,positionWorld,pow,smoothstep,texture,uniform,uv,vec3} from 'three/tsl'
import {noiseA,seconds} from '../engine/shared.js'
import {tower} from './harbor-plan.js'
import {beamAngle} from './harbor-sea-form.js'
import {air,quads} from './atmosphere-light.js'
const LONG=190,eye=cameraPosition
export function beam(ctx){
  const L=vec3(tower.x,tower.lamp,tower.z),dir=uniform(new T.Vector3(1,0,0)),power=uniform(0),sh=ctx.shared,warm=vec3(1,.90,.70),width=s=>s.mul(.034).add(.5)
  let level=ctx.now?1:0
  ctx.update((t,dt)=>{
    const a=beamAngle(t);dir.value.set(Math.cos(a),-.012,Math.sin(a)).normalize()
    const goal=(ctx.now?(sh.harbor?.lampOn??1):0)+(sh.beamBoost||0)*(ctx.now?.8:.55);level+=(goal-level)*(1-Math.exp(-dt*1.2));power.value=level
  })
  const m=air(),k=attribute('seed','vec4'),B=dir.mul(k.x) // k.x: 1 or -1, k.y: strength
  m.positionNode=Fn(()=>{ // a ribbon along the shaft, turned to the eye
    const s=pow(uv().x,1.6).mul(LONG),c=L.add(B.mul(s)),side=normalize(cross(B,c.sub(eye)))
    return c.add(side.mul(positionGeometry.y).mul(width(s).mul(5)))
  })()
  m.colorNode=Fn(()=>{
    const p=positionWorld,ray=normalize(p.sub(eye)),w0=eye.sub(L),b=dot(ray,B),d=dot(ray,w0),e=dot(B,w0),den=float(1).sub(b.mul(b)).max(.004)
    const s=clamp(e.sub(b.mul(d)).div(den),0,LONG),q=L.add(B.mul(s)),far=length(cross(q.sub(eye),ray)),w=width(s),slant=den.sqrt().max(.16)
    const haze=texture(noiseA,q.xz.div(58).add(seconds.mul(.004))).level(float(2)).r.mul(.7).add(.65)
    const v=exp(far.mul(far).div(w.mul(w)).negate()).div(w.mul(slant)).mul(exp(s.div(-95))).mul(smoothstep(0,1.6,s)).mul(smoothstep(LONG,LONG*.55,s)).mul(haze)
    return warm.mul(min(v.mul(.034),.2)).mul(k.y).mul(power).mul(smoothstep(.5,.36,positionGeometry.y.abs()))
  })()
  m.opacityNode=float(0)
  const g=quads(2,{seed:new Float32Array([1,1,0,0,-1,.4,0,0])},m,12),plane=new T.PlaneGeometry(1,1,28,1);g.geometry.index=plane.index;for(const a of['position','uv','normal'])g.geometry.setAttribute(a,plane.attributes[a]);g.name='beam';ctx.scene.add(g)
  // Glare round the lamp, stronger while it looks this way.
  const h=air()
  h.positionNode=Fn(()=>{const v=normalize(eye.sub(L)),r=normalize(vec3(v.z,0,v.x.negate())),u=cross(v,r);return L.add(v.mul(2.6)).add(r.mul(positionGeometry.x).add(u.mul(positionGeometry.y)).mul(15))})()
  h.colorNode=Fn(()=>{const a=dot(normalize(eye.sub(L)),dir),r=length(uv().mul(2).sub(1)),glow=pow(max(a,0),36).add(pow(max(a.negate(),0),36).mul(.4)),core=exp(r.mul(r).mul(-60)),halo=exp(r.mul(-4.2)).mul(smoothstep(1,.5,r));return warm.mul(core.mul(glow.mul(2.2).add(.32)).add(halo.mul(glow.mul(.34).add(.028)))).mul(power)})()
  h.opacityNode=float(0);const o=quads(1,{seed:new Float32Array(4)},h,13);o.name='glare';ctx.scene.add(o)
}
