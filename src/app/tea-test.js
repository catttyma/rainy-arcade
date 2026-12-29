// Scripted checks for the mountain tea house, run by ?place=tea&uitest=1. Failures go to console.error (the shot log lists them).
import {bodyChecks} from './body-test.js'
import {createClimber} from './climber.js'
import {choose,createUse} from './use.js'
import {keys} from '../world/tea-props-kit.js'
import {place} from '../place.js'
import {physicsChecks} from '../world/things-test.js'
import {area,flight,gap,level,stairs} from '../world/tea-plan.js'
export function run({world,era,shared}){
  let passed=0;const failed=[],start=place.start,w=world(),later=era==='later'
  const check=(name,ok,detail='')=>{if(ok)passed++;else{failed.push(name);console.error(`uitest FAIL ${name} ${detail}`)}}
  const near=(a,b,e)=>Math.abs(a-b)<=e,at=m=>[m.x,m.y,m.z].map(v=>v.toFixed(2)).join(',')
  // Doors stand open for these checks; their boxes are put back afterwards.
  const doors=w.obstacles.filter(o=>o.length===6&&Object.values(shared.doors||{}).some(d=>d.box===o)),was=doors.map(o=>[...o]);for(const o of doors)o[0]=o[2]=1e4
  const on=(x,z,y)=>{const m=createClimber(world,start);m.place(x,z,y);return m}
  const go=(m,dt,seconds,x,z,pace=4,each)=>{for(let t=0;t<seconds;t+=dt){m.step(dt,x,z,pace,later);if(each?.(m))break}}
  // Every flight, up and down, from slow to fast screens.
  for(const [k,x,z0,z1,y0,y1] of [['one',0,28.6,21,0,3.2],['two',0,11.6,4,3.2,6.4],['three',0,-2.4,-10,6.4,9.6],['wooden',8.3,13,7.2,3.2,6.4]]){
    if(later&&k==='two')continue
    for(const fps of [5,14,60,240])for(const pace of [1.8,4]){
      const m=on(x,z0,y0+.05);let jump=0,last=m.floor;const s=Math.abs(z1-z0)/pace*2.4+1
      const see=()=>{jump=Math.max(jump,Math.abs(m.floor-last)/Math.max(1/fps,1/240));last=m.floor}
      go(m,1/fps,s,0,-1,pace,()=>{see();return m.z<z1+.4});check(`up ${k} ${fps}fps ${pace}`,near(m.y,y1,.02)&&m.z<z1+.8,at(m))
      m.place(x,z1+.3,y1+.05);m.vz=0;last=m.floor;go(m,1/fps,s,0,1,pace,()=>{see();return m.z>z0-.3});check(`down ${k} ${fps}fps ${pace}`,near(m.y,y0,.02)&&m.z>z0-.8,at(m))
      check(`smooth ${k} ${fps}fps ${pace}`,jump<4.5,jump.toFixed(2)+' m/s')
    }
  }
  {const a=on(0,13,3.3),b=on(0,12.6,6.5);check('passage and bridge room are separate',near(a.y,3.2,.01)&&near(b.y,6.4,.01),at(a)+' / '+at(b))
    go(a,1/60,1,0,1,1.8);go(b,1/60,1,1,0,1.8);check('they stay separate',a.y<3.3&&b.y>6.3,at(a)+' / '+at(b))}
  // Push against everything at a run, from many places: never off the ground, never through.
  let lost='',s=7;const rnd=()=>(s=s*16807%2147483647)/2147483647
  for(const a of Object.values(area))for(let i=0;i<14;i++){
    const m=on(a.x0+.4+rnd()*(a.x1-a.x0-.8),a.z0+.4+rnd()*(a.z1-a.z0-.8),a.y+.05),fps=[8,20,60][i%3]
    for(let k=0;k<5;k++){const t=rnd()*6.283;go(m,1/fps,1.6,Math.cos(t),Math.sin(t),4,()=>{const g=m.ground(m.x,m.z,m.y+.02);if(g===null||!Number.isFinite(m.x+m.z+m.y)||Math.abs(g-m.y)>.3)lost||=at(m)})}
  }
  check('never leaves the ground',!lost,lost)
  // Put into the air, into rock and below the hill: back on something solid at once.
  for(const [x,y,z] of [[0,3,40],[-8,6.4,10],[0,-9,0],[4,6.4,20]]){const m=createClimber(world,start);m.x=x;m.y=y;m.z=z;m.step(1/60,0,0,0,later);m.step(1/60,0,0,0,later);check(`rescued from ${x},${y},${z}`,m.free(m.x,m.z),at(m))}
  if(later){const m=on(0,(gap[0]+gap[1])/2,5);m.y=4.9;m.x=0;m.z=7.7;m.step(1/60,0,0,0,true);check('crossing over the washed-out steps',m.free(m.x,m.z)&&Math.abs(m.y-4.9)<1.4,at(m))}
  // Flood fill over all levels, there and back.
  const m=createClimber(world,start),step=.2,key=(i,j,y)=>i+','+j+','+Math.round(y/1.4),flood=(x,z,y)=>{
    const seen=new Map(),todo=[];const visit=(i,j,y)=>{const g=m.ground(i*step,j*step,y);if(g===null||g<y-.45||!m.free(i*step,j*step,y))return;const k=key(i,j,g);if(seen.has(k))return;seen.set(k,[i*step,j*step,g]);todo.push([i,j,g])}
    visit(Math.round(x/step),Math.round(z/step),y);while(todo.length){const [i,j,g]=todo.pop();visit(i+1,j,g);visit(i-1,j,g);visit(i,j+1,g);visit(i,j-1,g)}return[...seen.values()]}
  const spots={foot:[0,31,0],lane:[-6,18,3.2],laneEast:[6,18,3.2],passage:[0,14,3.2],charcoal:[4,12,3.2],teaRoom:[4,9,6.4],bridge:[-.6,12.2,6.4],court:[-4,1,6.4],top:[-1,-13,9.6]},reach=flood(start.x,start.z,start.y)
  for(const [k,[x,z,y]] of Object.entries(spots)){
    check(`reach ${k}`,reach.some(p=>Math.abs(p[0]-x)<.5&&Math.abs(p[1]-z)<.5&&Math.abs(p[2]-y)<.4))
    const back=flood(x,z,y+.05);check(`back from ${k}`,back.some(p=>Math.abs(p[0])<.6&&p[1]>31&&p[2]<.2),back.length+' cells')
  }
  // Choosing what to use.
  const wallBox=[[-1,0,-1,1,3,-.9]],it={id:'a',x:0,y:1.6,z:-1.8,act(){}}
  check('offers what is looked at',choose([0,1.6,0],[0,0,-1],{x:0,y:0,z:0},[it],[])===it);check('not behind the back',!choose([0,1.6,0],[0,0,1],{x:0,y:0,z:0},[it],[]))
  check('not through a wall',!choose([0,1.6,0],[0,0,-1],{x:0,y:0,z:0},[it],wallBox));check('not from afar',!choose([0,1.6,2],[0,0,-1],{x:0,y:0,z:2},[it],[]))
  doors.forEach((o,i)=>was[i].forEach((v,k)=>{o[k]=v}))
  feel(check,w,later,shared);bodyChecks(check)
  const told=physicsChecks(check,{world:()=>w,shared,era,later,walker:()=>createClimber(world,start),spots:{away:[0,33,0],open:[-3,.8,6.4],kick:['woodStool','basket','hat','log1','stone1','cup','tin'],wall:[-6.3,1,-1,0,6.4],gap:.65,
    inside:p=>w.floors.some(f=>p.x>f[0]-.3&&p.x<f[2]+.3&&p.z>f[1]-.3&&p.z<f[3]+.3&&p.y>Math.min(f[4],f[5])-.1),more:o=>more(o,w,later,shared)}})
  const summary=told+'\n'+(window.__feel?window.__feel+'\n':'')+`uitest ${passed} passed, ${failed.length} failed, ${w.obstacles.length} obstacles, ${w.floors.length} floors`
  console.log(summary);document.documentElement.dataset.uitest=summary;window.__uitest=summary
}
// A door that stands open lets things through; closed it does not.
function more({step,check,items,ph,lines},w,later,shared){
  if(later)return
  const d=shared.doors.front,b=items.find(b=>b.name==='log0'),r=b.h.rb,throwIt=()=>{r.setTranslation({x:3.7,y:6.6,z:3.9},true);r.setRotation({x:0,y:0,z:0,w:1},true);r.setAngvel({x:0,y:0,z:0},true);r.setLinvel({x:0,y:.5,z:4},true);for(let i=0;i<60;i++)step();return b.h.pos.z},o=d.box,shut=[...o]
  const a=throwIt();o[0]=o[2]=1e4;const c=throwIt();shut.forEach((v,i)=>{o[i]=v});step();lines.push(`door shut ${a.toFixed(2)} open ${c.toFixed(2)}`);check('physics: door colliders open',a<4.6&&c>4.75,a+' '+c)
}
// How things answer the hand: when each sound falls, that no press is lost, that nothing halts or jumps on the way.
function feel(check,w,later,shared){
  // The curve passes through a pose without stopping, and never overshoots.
  const rows=[[0,0],[1,1],[2,2.5],[3,3]],v=t=>(keys(rows,t+.01)[0]-keys(rows,t-.01)[0])/.02;check('hand does not halt at a pose',v(1)>.8&&v(2)>.4,v(1)+' '+v(2))
  let top=0;for(let t=0;t<3;t+=.01)top=Math.max(top,keys(rows,t)[0]);check('hand does not overshoot',top<=3.0001)
  // Early and late presses.
  let hits=0;const eye={position:{x:0,y:1.6,z:0},quaternion:{x:0,y:0,z:0,w:1}},one={id:'a',x:0,y:1.6,z:-1.8,label:'x',act(){hits++}},u=createUse({camera:eye,ui:{},mover:{x:0,y:0,z:0},world:()=>({uses:[one],solids:[]})})
  const back=()=>{eye.quaternion.y=1;eye.quaternion.w=0},front=()=>{eye.quaternion.y=0;eye.quaternion.w=1},tick=n=>{for(let i=0;i<n;i++)u.update(1/60,false)}
  back();tick(5);u.fire();tick(5);front();tick(2);check('a press just before counts',hits===1,hits);tick(30);back();tick(6);u.fire();check('a press just after counts',hits===2,hits);tick(30);u.fire();tick(30);front();tick(2);check('an old press is forgotten',hits===2,hits)
  if(later)return
  const was=shared.audio,mark=[];let time=0,T=0,D=1/60;shared.audio={use:(k,o={})=>mark.push([k+(o.part?'-'+o.part:''),T,o.force]),knock(){}}
  const get=id=>w.uses.find(i=>i.id===id),say=id=>{const l=get(id).label;return typeof l==='function'?l():l},go=(s,f)=>{for(let i=0;i<Math.round(s/D);i++){time+=D;T+=D;for(const g of w.updates)g(time,D);f?.()}},press=id=>{if(say(id))get(id).act()},clear=()=>{mark.length=0;T=0},times=k=>mark.filter(m=>m[0]===k).map(m=>+m[1].toFixed(2)),show=()=>mark.map(m=>m[0]+'@'+m[1].toFixed(2)).join(' ')
  const lines=[]
  for(const fps of [20,60,144]){D=1/fps
    clear();press('bell');go(3);const b=mark.filter(m=>m[0]==='bell');check(`bell ${fps}`,b.length>1&&b.length<6&&b[0][1]>.02&&b[0][1]<.13&&b[1][2]<b[0][2]*.7,show());if(fps===60)lines.push('bell '+b.map(m=>m[1].toFixed(2)+'x'+m[2].toFixed(2)).join(' '))
    const d=shared.doors.front;if(d.goal){press('door-front');go(2)}
    clear();press('door-front');let t1=0;go(1.5,()=>{if(d.open===1&&!t1)t1=T});check(`door ${fps}`,t1>.5&&t1<.9,t1);if(fps===60)lines.push('door '+t1.toFixed(2))
    press('door-front');go(.25);const mid=d.open;press('door-front');go(.1);const least=d.open;go(1);check(`door turns back ${fps}`,mid<1&&mid>.3&&least>mid-.25&&d.open===1,[mid,least,d.open]);press('door-front');go(2);check(`door shuts ${fps}`,d.open===0)
    // One tea with presses ahead of time, one with a pause after each step.
    clear();press('tea');go(1);press('tea');check(`second press is taken ${fps}`,say('tea')===null);go(6);press('tea');go(9);const p=times('pour');check(`tea in one go ${fps}`,p.length===4&&say('tea')==='溫壺'&&!times('kettle').length,show());if(fps===60)lines.push('one go '+show())
    clear();for(let k=0;k<3;k++){press('tea');go(5.4)}check(`tea step by step ${fps}`,times('pour').length===4&&times('kettle-set').length===2&&say('tea')==='溫壺',show());if(fps===60)lines.push('steps '+show())
    go(6);clear();for(let k=0;k<6;k++){press('cat');go(.8)}go(6);const r=times('purr');check(`one purr at a time ${fps}`,r.length>=1&&r.every((t,i)=>!i||t-r[i-1]>4.2),show())
  }
  clear();press('lantern0');check('match',times('match').length===1);go(2.2);check('lit lantern can be nudged',say('lantern0')==='輕推燈籠');for(let i=0;i<8;i++){press('lantern0');go(.2)}go(9);check('nudge is heard',times('paper').length===8)
  window.__feel='feel '+lines.join(' | ');shared.audio=was
}
