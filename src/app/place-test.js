// Scripted checks for the places added after the tea house, run by ?place=…&uitest=1: walking, reach, use, bodies.
import {createClimber} from './climber.js'
import {bodyChecks} from './body-test.js'
import {place} from '../place.js'
export async function run({world,era,shared}){
  const {plan}=await import(`../world/${place.id}-plan.js`),w=world(),later=era==='later',start=place.start,failed=[];let passed=0
  const check=(name,ok,detail='')=>{if(ok)passed++;else{failed.push(name);console.error(`uitest FAIL ${name} ${detail}`)}}
  const doors=w.obstacles.filter(o=>Object.values(shared.doors||{}).some(d=>d.box===o)),was=doors.map(o=>[...o]);for(const o of doors)o[0]=o[2]=1e4
  const at=m=>[m.x,m.y,m.z].map(v=>v.toFixed(2)).join(','),m=createClimber(world,start)
  m.place(start.x,start.z,start.y+.05);check('stands at the start',m.free(m.x,m.z),at(m))
  // Flood fill over all levels, moving the way the walker does.
  const S=.2,seen=new Map(),key=(i,j,y)=>i+','+j+','+Math.round(y/.5),todo=[[Math.round(start.x/S),Math.round(start.z/S),m.y]];seen.set(key(...todo[0]),todo[0])
  while(todo.length&&seen.size<90000){const [i,j,y]=todo.pop();for(const [a,b] of[[1,0],[-1,0],[0,1],[0,-1]]){const x=(i+a)*S,z=(j+b)*S;if(!m.free(x,z,y))continue;const g=m.ground(x,z,y);if(g===null||g<y-.45)continue;const n=[i+a,j+b,g],k=key(...n);if(!seen.has(k)){seen.set(k,n);todo.push(n)}}}
  const all=[...seen.values()],near=(x,z,y,r=.75)=>all.some(q=>Math.hypot(q[0]*S-x,q[1]*S-z)<r&&Math.abs(q[2]-y)<.5)
  for(const [x,z,y] of plan.spots)check(`reaches ${x},${z},${y}`,near(x,z,y))
  // From every spot one also gets back: the same steps downwards.
  {const back=new Set(),t=[all.find(q=>Math.hypot(q[0]*S-plan.spots.at(-1)[0],q[1]*S-plan.spots.at(-1)[1])<.8&&Math.abs(q[2]-plan.spots.at(-1)[2])<.5)].filter(Boolean);for(const q of t)back.add(key(...q))
    while(t.length&&back.size<90000){const [i,j,y]=t.pop();for(const [a,b] of[[1,0],[-1,0],[0,1],[0,-1]]){const x=(i+a)*S,z=(j+b)*S;if(!m.free(x,z,y))continue;const g=m.ground(x,z,y);if(g===null||g<y-.45)continue;const k=key(i+a,j+b,g);if(!back.has(k)){back.add(k);t.push([i+a,j+b,g])}}}
    check('and back again',back.has(key(Math.round(start.x/S),Math.round(start.z/S),start.y)),back.size)}
  // Flights at several frame rates.
  for(const [x0,x1,a,b,ya,yb] of typeof plan.stairs==='function'?plan.stairs(!later):plan.stairs)for(const fps of[14,60])for(const pace of[1.8,4]){
    const n=createClimber(world,start),d=Math.sign(b-a);n.place((x0+x1)/2,a+d*.05,ya+.1);let top=n.y;for(let t=0;t<Math.abs(b-a)/pace*2.6+.6;t+=1/fps){n.step(1/fps,0,d,pace,later);top=Math.max(top,n.y);if(Math.abs(n.y-yb)<.03)break}
    check(`climbs ${a}>${b} ${fps}fps ${pace}`,Math.abs(top-yb)<.06,at(n))}
  // Running against everything: never off the ground.
  let lost='',s=7;const rnd=()=>(s=s*16807%2147483647)/2147483647
  for(const [x,z,y] of plan.spots)for(let k=0;k<5;k++){const n=createClimber(world,start);n.place(x,z,y+.1);const t=rnd()*6.283;for(let q=0;q<90;q++){n.step([1/20,1/60][k&1],Math.cos(t),Math.sin(t),4,later);const g=n.ground(n.x,n.z,n.y+.02);if(g===null||!Number.isFinite(n.x+n.y+n.z)||Math.abs(g-n.y)>.3)lost||=at(n)}}
  check('never leaves the ground',!lost,lost)
  // Everything usable is within reach of somewhere one can stand, and survives being used.
  for(const u of w.uses){
    if(u.zone){const [x0,z0,x1,z1]=u.zone;check(`use ${u.id} in reach`,all.some(q=>q[0]*S>x0&&q[0]*S<x1&&q[1]*S>z0&&q[1]*S<z1));continue}
    check(`use ${u.id} in reach`,all.some(q=>Math.hypot(q[0]*S-u.x,q[2]+1.5-u.y,q[1]*S-u.z)<(u.reach||2)+(u.r||.3)))
    let err='';try{u.label?.call?.(u);u.act();u.act()}catch(e){err=e.message}check(`use ${u.id} works twice`,!err,err)
  }
  // Loose things: they rest where they were put, on something.
  const bodies=w.physics.bodies.filter(b=>b.rb&&b.kind);for(let i=0;i<240;i++)w.physics.update(1000+i/60,1/60,null)
  for(const b of bodies)check(`${b.kind} stays in the world`,b.pos.y>(plan.base??-1)-3&&Number.isFinite(b.pos.x),b.pos.y.toFixed(2))
  bodyChecks(check)
  doors.forEach((o,i)=>o.splice(0,o.length,...was[i]))
  document.documentElement.dataset.uitest=`uitest ${passed} passed, ${failed.length} failed, ${w.obstacles.length} obstacles, ${w.floors.length} floors, ${w.uses.length} uses, ${bodies.length} bodies`
}
