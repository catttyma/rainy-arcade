// OWNER: forest-built. The ground of the firefly halt in plain numbers, without any mesh.
//   height(x,z): what one would stand on, floors, steps and deck included    soil(x,z): the bare earth, also under platform and deck
//   growth(now): spots where forest-living may put ferns, moss, grass, seedlings: [x,y,z,kind,scale]
import {brookAt} from './forest-brook.js'
import {car,deck,engine,platform,sapling,station,steps,track,trail,yard} from './forest-plan.js'
import {noise,smooth} from './tea-terrain-stone.js'

const mix=(a,b,k)=>a+(b-a)*k,inside=(r,x,z,m=0)=>x>=r.x0-m&&x<=r.x1+m&&z>=r.z0-m&&z<=r.z1+m
const run=([x0,x1,a,b,ya,yb],x,z,m=0)=>x>=x0-m&&x<=x1+m&&z<=Math.max(a,b)&&z>=Math.min(a,b)?ya+(yb-ya)*(z-a)/(b-a):null
export const wallTop=x=>1.12+noise(x*.35,2.2,5)*.16                       // dry wall north of the line
export const ledge=x=>3.45+noise(x*.4,7.7,6)*.35+smooth(-3,-6,x)*.7        // rock face behind the trail
export const edge={wall:-1.86,rock:-9.86} // the ground rises just behind the stones
// From the line up into the wood.
function north(x,z){
  const wide=smooth(16.5,21.5,Math.abs(x)),steps_=1-wide,slope=wide?2.4*smooth(-1.4,-7,z)+2.2*smooth(-8,-15,z)+smooth(-18.4,-22,z)*2.6+Math.max(0,-20-z)*.42:0
  return steps_?mix(terrace(x,z),slope,wide):slope
}
function terrace(x,z){
  if(z>edge.wall)return 0
  if(z>edge.rock){const t=wallTop(x);return mix(t,2.38,smooth(-1.9,-5.6,z)*.9+smooth(-5,-6.5,z)*.1)}
  const up=4.35+smooth(-3,-5.5,x)*1.5*smooth(-9.5,-13,z)+smooth(13.1,15.5,x)*1.4*smooth(-12.5,-15.5,z)
  if(z>-18.4)return mix(ledge(x),up,smooth(-9.9,-13.6,z))
  return up+smooth(-18.4,-22,z)*2.6+Math.max(0,-20-z)*.42
}
export function soil(x,z){
  const a=Math.abs(x);let h
  if(inside(platform,x,z,-.05))return .3+noise(x*.8,z*.8,3)*.06
  const line=smooth(19,26,a)*smooth(.9,2.4,Math.abs(z-1.8))               // the cutting beyond the ends of the walk
  if(z<=3){
    h=north(x,z)+line*1.1
    if(z<edge.wall)h+=smooth(12,14.6,a)*1.15*smooth(-1.7,-3.4,z)*smooth(-13,-9.6,z)
  }else{
    // South of the line: bank beside the platform, yard, wood on both sides.
    h=smooth(3,4.5,z)*smooth(14,15.5,a)*.35+line*1.1
    if(z>7){const side=smooth(9.3,13.5,x)*1.25+smooth(9.4,12,-x)*.25;h=side
      if(z<8.42&&a<14)h=Math.max(h,mix(.78,.34,smooth(7.05,8.35,z)))}
    h-=smooth(19,30,z)*1.1
  }
  // The great shape of the valley, and what a wood does to its floor.
  h+=smooth(20,46,a)*(z<3?5:7)+Math.max(0,a-30)*.16
  const out=Math.max(smooth(2.2,5.5,Math.abs(z-.7)),smooth(19,25,a)),wild=inside(yard,x,z,.3)||inside(trail,x,z,.2)?0:out
  h+=noise(x*.9,z*.9,2)*.05*(.3+wild*.7)+wild*(noise(x*.28,z*.28,3)*.16*smooth(9,14,Math.max(a,Math.abs(z)*.8))+noise(x*.09,z*.09,6)*1.5*smooth(15,34,a+Math.max(0,z-12)))
  h-=.07*smooth(1.35,.95,Math.abs(z-1.8))
  for(const [k,c] of [['trail',.3],['deck',.34]]){const s=run(steps[k],x,z,.14);if(s!==null)h=Math.min(h,s-c)}
  // The brook has cut its own bed.
  const b=brookAt(x,z);if(b.d<9){
    const bank=b.y-.3+Math.max(0,b.d-.5)*(.42+.22*smooth(0,2,h-b.y))+smooth(.5,3.4,b.d)*.12,w=smooth(9,5,b.d);h=mix(h,Math.min(h,bank),w)
  }
  return h
}
export function height(x,z){
  const s=run(steps.yard,x,z)??run(steps.track,x,z)??run(steps.trail,x,z)??run(steps.deck,x,z);if(s!==null)return s
  if(inside(deck,x,z))return 4.8
  if(inside(platform,x,z))return .9
  if(inside(station,x,z))return .9
  if(inside(track,x,z)&&brookAt(x,z).d<1.4)return 0
  return soil(x,z)
}
export const underRoof=(x,z)=>inside(station,x,z,.7)

// 2126: where the wood has settled on what people built.
export function growth(now){
  if(now)return[[-13.2,.02,7.6,'fern',.8],[-11.4,.45,7.7,'fern',.7],[3,.5,7.8,'fern',.7]]
  const o=[],R=(i,k)=>{const s=Math.sin(i*91.7+k*47.3)*43758.5453;return s-Math.floor(s)}
  for(let i=0;i<16;i++)o.push([mix(car.x0+.2,car.x1-.2,R(i,1)),car.roof+.02,mix(car.z0+.2,car.z1-.2,R(i,2)),i%3?'moss':'fern',.35+R(i,3)*.4])
  for(let i=0;i<6;i++)o.push([mix(engine.x0+1.9,engine.x1-.6,R(i,4)),2.4,1.8+(R(i,5)-.5)*.3,i%2?'moss':'fern',.3+R(i,6)*.25])
  for(let i=0;i<22;i++){const x=mix(-18.5,18.5,R(i,7));if(x>car.x0-.4&&x<engine.x1+.4)continue;o.push([x,.02,1.8+(R(i,8)-.5)*1.3,i%4===0?'fern':i%4===1?'grass':'seedling',.35+R(i,9)*.5])}
  for(let i=0;i<14;i++){const x=mix(-13.5,3.5,R(i,10)),z=3.4+R(i,11)*3.3;if(Math.hypot(x-sapling.x,z-sapling.z)<1.1)continue;o.push([x,.9,z,i%2?'moss':'fern',.3+R(i,12)*.35])}
  for(let i=0;i<9;i++)o.push([mix(8.6,11.4,R(i,13)),3.75+R(i,14)*.7,mix(7.6,11,R(i,15)),i%2?'moss':'fern',.4+R(i,16)*.3])
  return o
}
