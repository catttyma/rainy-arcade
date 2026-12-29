// What the walker does to the world, shared by the shaders of water, wet ground and plants.
import * as T from 'three/webgpu'
import {If,Loop,abs,clamp,cos,dot,exp,float,length,max,min,renderGroup,sin,smoothstep,uniform,uniformArray,vec2,vec3} from 'three/tsl'
import {seconds} from './shared.js'

const RINGS=12,list=Array.from({length:RINGS},()=>new T.Vector4(0,0,-99,0)),rings=uniformArray(list,'vec4')
const body=uniform(new T.Vector4(0,0,0,0)).setGroup(renderGroup)    // x, z, velocity x, z
const wading=uniform(0).setGroup(renderGroup)
const brush=uniform(new T.Vector4(0,-999,0,0)).setGroup(renderGroup) // lagging x, z, strength: plants spring back behind the walker
let next=0
// A disturbance of the water surface: x, z, time, strength 0..1.
export function ripple(x,z,time,strength){list[next=(next+1)%RINGS].set(x,z,time,Math.min(1,strength))}
export function moveWalker(p,dt){
  if(!(dt>0))return
  // Water answers slowly: the wake neither flips nor pulses when the walker turns, stops or bumps into something.
  const v=body.value,e=1-Math.exp(-dt*5);v.set(p.x,p.z,v.z+(p.vx-v.z)*e,v.w+(p.vz-v.w)*e);wading.value=p.wade
  const b=brush.value,k=1-Math.exp(-dt*9)
  if(Math.hypot(p.x-b.x,p.z-b.y)>4){b.x=p.x;b.y=p.z}
  b.x+=(p.x-b.x)*k;b.y+=(p.z-b.y)*k;b.z+=(1-b.z)*k
}
// Slope of expanding rings at ground position p (vec2).
export const ringSlope=p=>{
  const s=vec2(0).toVar()
  Loop(RINGS,({i})=>{const w=rings.element(i),k=seconds.sub(w.z);If(k.greaterThan(0).and(k.lessThan(3.4)),()=>{
    const d=p.sub(w.xy),r=length(d),u=r.sub(k.mul(.62)),e=exp(abs(u).mul(-7)).mul(cos(u.mul(27))).mul(smoothstep(0,.1,k)).mul(smoothstep(3.4,.4,k))
    s.addAssign(d.div(max(r,.03)).mul(e).mul(w.w))})})
  return s
}
// Bow wave and the two arms trailing behind legs that push through standing water.
export const bowSlope=p=>{
  const v=body.zw,speed=length(v),n=v.div(max(speed,.01)),d=p.sub(body.xy),r=length(d),ahead=dot(d,n),side=dot(d,vec2(n.y.negate(),n.x)),behind=max(ahead.negate(),0)
  const arm=abs(side).sub(behind.mul(.36).add(.2)),trail=exp(arm.div(.13).pow(2).negate()).mul(exp(behind.mul(-.62))).mul(smoothstep(.25,-.15,ahead)).mul(arm.mul(9)).mul(side.sign())
  const push=exp(abs(r.sub(.34)).mul(-8)).mul(smoothstep(-.1,.3,ahead))
  return vec2(n.y.negate(),n.x).mul(trail.mul(.55)).sub(d.div(max(r,.05)).mul(push.mul(.5))).mul(min(speed.mul(.42),1.1)).mul(wading)
}
// Displacement of foliage touched by the walker. w: flexibility in metres. Things afloat at the surface drift aside.
export const partLeaves=(p,w)=>{
  const d=p.xz.sub(brush.xy),r=length(d),near=clamp(float(1).sub(r.div(1.05)),0,1).toVar(),touch=near.mul(near).mul(brush.z)
  const afloat=smoothstep(.29,.25,p.y).mul(wading),low=smoothstep(2.3,1.7,p.y)
  // Touched leaves do not only give way, they shake while the walker passes.
  const k=touch.mul(sin(seconds.mul(13).add(p.x.mul(9)).add(p.z.mul(7)).add(p.y.mul(5))).mul(.3).mul(min(length(body.zw),1)).mul(afloat.oneMinus()).add(1)).toVar()
  const reach=max(min(w.mul(9),.48).mul(low),afloat.mul(.24)),n=d.div(max(r,.06))
  const bob=sin(r.mul(10).sub(seconds.mul(6))).mul(.014).mul(afloat).mul(near).mul(min(length(body.zw),1))
  return vec3(n.x.mul(k).mul(reach),bob.sub(k.mul(reach).mul(afloat.oneMinus()).mul(.45)),n.y.mul(k).mul(reach))
}
