// OWNER: lead. What one walks on and bumps into, doors and window as things to use, and the terrain's light occluders.
// Draws nothing unless ?grey=1. The visible hill is tea-terrain.js, the visible house tea-house.js.
import {box,paint} from '../kit.js'
import {deeds} from '../deeds.js'
import {goTo} from '../place.js'
import {area,bridge,doors,flight,gap,house,stairs,windows} from './tea-plan.js'

export async function build(ctx){
  const {now,later,shared}=ctx,grey=new URLSearchParams(location.search).has('grey')
  const c=[0x8a8a86,0x6f7378,0x9a7c58,0x5d6a55].map(k=>paint(k,.85))
  const draw=(m,x0,y0,z0,x1,y1,z1)=>{if(grey)box(ctx.root,c[m],(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0)}
  const floor=(a,s)=>ctx.floor(a.x0,a.z0,a.x1,a.z1,a.y,a.y,s)
  const rock=(x0,y0,z0,x1,y1,z1,m=3)=>{ctx.wall(x0,y0,z0,x1,y1,z1);draw(m,x0,y0,z0,x1,y1,z1)}
  const under=(x0,y0,z0,x1,y1,z1,m=1)=>{ctx.solid((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0);draw(m,x0,y0,z0,x1,y1,z1)}
  const rail=(x0,z0,x1,z1,y)=>{ctx.obstacles.push([x0,z0,x1,z1,y,y+1.05]);draw(2,x0,y+.95,z0,x1,y+1.05,z1)}

  // --- floors ---
  if(later)for(const [x0,z0,x1,z1] of [[-1,15,.5,15.75],[-2.7,15.3,-.5,16.4],[-5.6,15.9,-2.6,17],[-9,16.4,-5.5,17.7]])ctx.floor(x0,z0,x1,z1,area.lane.y,area.lane.y,'stream') // first of equal heights wins
  floor(area.foot,'stone');floor(area.lane,'stone');floor(area.passage,later?'stream':'stone');floor(area.court,'stone');floor(area.top,'stone')
  for(const k of ['one','two','three']){
    const s=stairs[k],top=s.z-6.4,h=z=>s.y+(s.z-z)*.5
    if(later&&k==='two'){ctx.floor(s.x0,top,s.x1,gap[0],h(top),h(gap[0]),'stone');ctx.floor(s.x0,gap[1],s.x1,s.z,h(gap[1]),s.y,'stream')}
    else ctx.floor(s.x0,top,s.x1,s.z,s.y+3.2,s.y,'stone')
    for(let i=0;i<20;i++){const z1=s.z-i*.32,y=s.y+(i+1)*.16;if(later&&k==='two'&&z1>gap[0]&&z1-.32<gap[1])continue;draw(0,s.x0,y-.5,z1-.32,s.x1,y,z1)}
    for(let i=0;i<5;i++){const y=s.y+i*.64;ctx.solid(0,y/2,s.z-i*1.28-.64,s.x1-s.x0,Math.max(.3,y),1.28)}
  }
  const H=house,F=flight
  if(true){
    ctx.floor(H.x0,H.z0,7.6,H.z1-.1,H.floor,H.floor,'wood');ctx.floor(7.6,H.z0,H.x1-.1,F.zHigh,H.floor,H.floor,'wood');ctx.floor(7.6,12,H.x1-.1,H.z1-.1,H.floor,H.floor,'wood')
    ctx.floor(bridge.x0+.1,bridge.z0+.1,H.x0,bridge.z1-.1,H.floor,H.floor,'wood')
    ctx.floor(H.x0,H.lowBack,7.6,H.z1-.1,H.low,H.low,'earth');ctx.floor(7.6,F.zLow,H.x1-.1,H.z1-.1,H.low,H.low,'earth')
    ctx.floor(F.x0,F.zHigh,F.x1,F.zLow,F.high,F.low,'wood')
    for(let i=0;i<16;i++)draw(2,F.x0,3.2+(i+1)*.2-.06,F.zLow-(i+1)*.281,F.x1,3.2+(i+1)*.2,F.zLow-i*.281)
  }
  // --- the hill ---
  under(-14,-1,28,14,-.02,38);under(-14,-1,15,14,3.18,21.6);under(-14,-1,-3,14,6.38,4.6);under(-14,-1,-17,14,9.58,-9.4);under(-1.5,-1,11,9,3.18,15);under(1.5,-1,4.6,9,3.18,11)
  for(const s of [-1,1]){
    const side=(a,b)=>s>0?[a,b]:[-b,-a],[p,q]=side(1.2,14),[u,w]=side(1,14)
    rock(p,-1,26,q,1.05,28);rock(p,-1,23.8,q,2.1,26);rock(p,-1,21.6,q,3.08,23.8)                    // beside flight one
    rock(u,-1,-5.2,w,7.5,-3);rock(u,-1,-7.4,w,8.6,-5.2);rock(u,-1,-9.4,w,9.5,-7.4)                    // beside flight three
    rail(...side(1.2,9).slice(0,1),21.5,side(1.2,9)[1],21.6,3.2);rail(side(1,5)[0],-9.5,side(1,5)[1],-9.4,9.6)
  }
  rock(-14,-1,4.6,-1.5,8.6,15);rock(-1.5,-1,4.6,-1.2,7.3,11);ctx.obstacles.push([1.2,4.6,1.5,11,3,7.3]) // left of flight two; drain on the right
  rock(-14,-1,-20,14,13,-17);rail(-7.1,-3,-7,4.6,6.4)
  // --- the house: only what stops the walker. Occluders of walls and roof belong to tea-house.js ---
  const wall=(x0,y0,z0,x1,y1,z1)=>{ctx.obstacles.push([x0,z0,x1,z1,y0,y1]);if(grey)ctx.solid((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0);draw(2,x0,y0,z0,x1,y1,z1)}
  const D=doors,W=windows.big
  wall(H.x0,3.2,14.9,H.x1,6.1,15);wall(H.x1-.1,3.2,H.z0,H.x1,9,H.z1)
  wall(H.x0,6.1,14.9,2.2,9,15);wall(4.2,6.1,14.9,5,9,15);wall(7,6.1,14.9,9,9,15);wall(2.2,6.1,14.9,4.2,7.1,15);wall(5,6.1,14.9,7,7.1,15)
  wall(H.x0,6.4,4.6,D.front.x0,9,4.7);wall(D.front.x1,6.4,4.6,H.x1,9,4.7)
  wall(1.5,3.2,8,1.6,6.1,D.coal.z0);wall(1.5,3.2,D.coal.z1,1.6,6.1,15);wall(1.5,6.4,4.6,1.6,9,11)
  wall(1.5,3.2,7.9,9,6.1,8);wall(-1.5,6.1,11,-1.4,9,15);wall(-1.5,6.1,11,1.5,9,11.1)
  wall(-1.5,6.1,14.9,W.x0,9,15);wall(W.x1,6.1,14.9,1.5,9,15);wall(W.x0,6.1,14.9,W.x1,W.y0,15)
  rail(7.55,8,7.6,12,6.4);rail(7.55,12,9,12.05,6.4);wall(7.6,3.2,8,7.7,5.2,12.45)
  if(grey){under(1.5,6.1,4.6,7.6,6.35,15,2);under(7.6,6.1,4.6,9,6.35,8,2);under(7.6,6.1,12,9,6.35,15,2);under(-1.5,6.1,11,1.5,6.35,15,2)
    if(now)for(let i=0;i<5;i++){const k=i*1.04;under(1.2,9+i*.3,4.6+k,9.3,9.3+i*.3,15-k,1)}
    if(now)under(-1.7,9,10.8,1.5,9.5,15.2,1)}

  // --- doors and the big window (2026). `open` runs 0..1 and is what tea-house.js draws; in 2126 the leaves are gone ---
  const parts=shared.doors??={front:{open:0,goal:0},coal:{open:0,goal:0},window:{open:deeds.has('window')?1:0,goal:deeds.has('window')?1:0}}
  if(!now)return
  const walker=()=>shared.walker
  // Heavy wood in a groove: gathers way, slows down before the stop. It may be turned back at any moment.
  const slide=(p,dt,V,pull)=>{
    const left=Math.abs(p.goal-p.open),dir=Math.sign(p.goal-p.open);if(!left){p.v=0;return}
    p.v=(p.v||0)+(dir*Math.min(V,7*left+.25)-(p.v||0))*Math.min(1,dt*pull);const next=p.open+p.v*dt
    p.open=dir*(p.goal-next)<=0?p.goal:Math.max(0,Math.min(1,next))
  }
  for(const k of ['front','coal']){
    const d=D[k],p=parts[k],shut=d.axis==='x'?[d.x0,d.z,d.x1,d.z+.1,d.y0,d.y1]:[d.x,d.z0,d.x+.1,d.z1,d.y0,d.y1],o=shut.slice()
    ctx.obstacles.push(o);p.box=o
    const inWay=()=>{const w=walker();return!!w&&Math.abs(w.y-d.y0)<1.5&&w.x>shut[0]-.4&&w.x<shut[2]+.4&&w.z>shut[1]-.4&&w.z<shut[3]+.4}
    const x=d.axis==='x'?(d.x0+d.x1)/2:d.x+.05,z=d.axis==='x'?d.z+.05:(d.z0+d.z1)/2
    ctx.use({id:'door-'+k,x,y:d.y0+1.15,z,r:.6,reach:2.2,label:()=>p.goal?inWay()?null:'關門':'拉開門',act(){
      if(p.goal&&inWay())return // never on somebody
      p.goal=p.goal?0:1;shared.audio?.use('door',{x,y:d.y0+1,z,on:!!p.goal})
    }})
    ctx.update((t,dt)=>{
      if(!p.goal&&p.open>.5&&inWay())p.goal=1 // somebody stepped in while it was closing
      slide(p,dt,1.8,13)
      // Slides sideways; the way is clear once most of it is open.
      if(p.open>.55)o[0]=o[2]=1e4;else{o[0]=shut[0];o[2]=shut[2]}
    })
  }
  const p=parts.window
  ctx.use({id:'window',x:0,y:7.75,z:14.95,r:1.15,reach:2.4,label:()=>p.goal?'關上窗':'推開窗',act(){
    p.goal=p.goal?0:1;if(p.goal)deeds.set('window');shared.audio?.use('window',{x:0,y:7.7,z:15,on:!!p.goal})
  }})
  ctx.update((t,dt)=>{slide(p,dt,1.1,8);shared.windowOpen=p.open})
}
// The way back to the street, in both eras.
export function exits(ctx){ctx.use({id:'leave',zone:[-3,32.6,3,34,0],label:'回老街',act:()=>ctx.shared.leave?.('street')})}
