// Scripted checks for the walker, run by ?uitest=1. Failures go to console.error (the shot log lists them).
import {bodyChecks} from './body-test.js'
import {bounds,start,street} from '../kit.js'
import {createGovernor,STEPS} from './quality.js'
import {createHaptics,createPad,shape} from './gamepad.js'
import {ahead} from './use.js'
import {physicsChecks} from '../world/things-test.js'

export async function run({createMover,gait,nod,world}){
  let passed=0;const failed=[]
  const check=(name,ok,detail='')=>{if(ok)passed++;else{failed.push(name);console.error(`uitest FAIL ${name} ${detail}`)}}
  const near=(a,b,e)=>Math.abs(a-b)<=e
  const go=(m,dt,seconds,x,z,pace=gait.run,later=false,each)=>{for(let t=0;t<seconds;t+=dt){m.step(dt,x,z,pace,later);each?.(m)}}
  const put=(list,x,z)=>{const m=createMover(()=>list);m.place(x,z);return m}

  for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,-.7]]){
    const m=put([],0,0);let out=false
    go(m,1/20,30,x,z,gait.run,false,()=>{out||=Math.abs(m.x)>bounds.x+.001||m.z<bounds.z0-.001||m.z>bounds.z1+.001})
    check(`bounds ${x},${z}`,!out&&(x===0||near(Math.abs(m.x),bounds.x,.01)),`${m.x},${m.z}`)
  }
  // A 4 cm wall, down to one frame per second and at several times running speed.
  const wall=[[-8,-.02,8,.02]]
  for(const fps of [1,3,5,14,60,240])for(const pace of [gait.run,12]){
    const m=put(wall,0,3);go(m,1/fps,6,.3,-1,pace)
    check(`no tunnelling ${fps}fps ${pace}m/s`,m.z>=.02+gait.radius-.003,m.z)
  }
  {const m=put([[-1,-5,0,5]],.25,3);go(m,1/60,2,-.7,-.7,gait.walk);check('slides along a wall',m.z<1.2&&near(m.x,.25,.01),`${m.x},${m.z}`)}
  {const m=put([[0,-5,1,5],[1,-6,6,-5]],3,-3);go(m,1/15,6,-.7,-.7);check('settles in a corner',m.free(m.x,m.z)&&near(m.x,1.25,.02)&&near(m.z,-4.75,.02),`${m.x},${m.z}`)}
  {const m=put([[-2,-1,-.2,1],[.2,-1,2,1]],0,3);go(m,1/30,4,0,-1);check('no squeezing through a .4 m gap',m.z>1&&m.free(m.x,m.z),`${m.x},${m.z}`)}
  {const m=put([[-2,-1,-.3,1],[.3,-1,2,1]],0,3);go(m,1/30,4,0,-1);check('passes a .6 m gap',m.z<-2,m.z)}
  {const m=put([],3,0);go(m,1/60,1,0,0);const low=m.floor;let last=m.floor,jump=0
    go(m,1/60,2,1,0,gait.walk,false,()=>{jump=Math.max(jump,Math.abs(m.floor-last));last=m.floor})
    check('kerb height',near(low,0,.001)&&near(m.floor,street.curb,.002),`${low} -> ${m.floor}`);check('kerb is smooth',jump<.035,jump)}
  const speed=(x,later)=>{const m=put([],x,30);go(m,1/60,5,0,-1,gait.walk,later);return m.speed}
  {const dry=speed(0,false),road=speed(0,true),arcade=speed(6,true)
    check('walking speed',near(dry,gait.walk,.02),dry);check('wading speed on the road',near(road,gait.walk*gait.wadeRoad,.03),road)
    check('wading speed in the arcade',near(arcade,gait.walk*gait.wadeArcade,.03)&&arcade>road&&arcade<dry,arcade)}
  // The crossing drops a tree on the walker, then a cluster, then one against the edge.
  for(const [name,list,x,z] of [['one box',[[-1,-1,1,1]],.2,.1],['cluster',[[-1,-1,1,1],[1,-2,2,2],[-2,.9,1.4,2]],.5,.5],['at the edge',[[5,-2,8,2]],7,0]]){
    let now=[];const m=createMover(()=>now);m.place(x,z);m.step(1/60,0,0,0,true);now=list;m.step(1/60,0,0,0,true)
    check(`stuck recovery ${name}`,m.free(m.x,m.z)&&near(m.x+m.jumpX,x,1e-6)&&near(m.z+m.jumpZ,z,1e-6),`${m.x},${m.z}`)
    const x1=m.x,z1=m.z;go(m,1/60,1,-1,-.2);go(m,1/60,1,1,-.4);check(`walks on after ${name}`,Math.hypot(m.x-x1,m.z-z1)>.2,`${m.x},${m.z}`)}
  {const m=put([],0,0);m.step(0,1,0,4,false);check('zero dt is harmless',m.x===0&&Number.isFinite(m.speed),m.speed)}

  // The real street of the era on screen: can one get from the start to every part of it?
  const list=world(),m=createMover(()=>list),step=.2,nx=Math.floor(bounds.x*2/step),nz=Math.floor((bounds.z1-bounds.z0)/step)
  const at=(i,j)=>[-bounds.x+i*step,bounds.z0+j*step],seen=new Uint8Array((nx+1)*(nz+1)),todo=[]
  const visit=(i,j)=>{const k=i+j*(nx+1);if(i<0||j<0||i>nx||j>nz||seen[k]||!m.free(...at(i,j)))return;seen[k]=1;todo.push([i,j])}
  check('world: start is free',m.free(start.x,start.z))
  visit(Math.round((start.x+bounds.x)/step),Math.round((start.z-bounds.z0)/step))
  while(todo.length){const [i,j]=todo.pop();visit(i+1,j);visit(i-1,j);visit(i,j+1);visit(i,j-1)}
  const reach=(x0,x1,z)=>{const j=Math.round((z-bounds.z0)/step);for(let i=0;i<=nx;i++){const x=at(i,j)[0];if(x>=x0&&x<=x1&&seen[i+j*(nx+1)])return true}return false}
  for(const [name,a,b] of [['road',-4,4],['west arcade',-7.2,-4.3],['east arcade',4.3,7.2]]){
    const cut=[];for(let z=-45;z<=45;z++)if(!reach(a,b,z))cut.push(z)
    check(`world: ${name} is reachable`,!cut.length,`blocked at z ${cut.join(' ')}`)
  }
  feel({check,near,go,put,gait,nod});bodyChecks(check)
  // The bodies of the era on screen exist once the page has started.
  while(!window.__street)await new Promise(r=>setTimeout(r,30))
  const {worlds,shared,actions}=window.__street,later=actions.later,era=later?'later':'now',w=worlds[era]
  const told=physicsChecks(check,{world:()=>w,shared,era,later,walker:()=>createMover(()=>w.obstacles),spots:{away:[0,43],kick:['stool','cone','crate','can','bottle','carton','stone1','tin'],wall:[5.5,-20.2,1,0,.15],gap:2.3,
    inside:p=>Math.abs(p.x)<7.6&&Math.abs(p.z)<46.6&&p.y>-.05}})
  const summary=told+`\nuitest ${passed} passed, ${failed.length} failed, ${list.length} obstacles`
  console.log(summary);document.documentElement.dataset.uitest=summary
}
// Movement, stick, haptics, focus and automatic resolution.
function feel({check,near,go,put,gait,nod}){
  // Starting and stopping: quick, without a jerk, without overshoot, the same on slow and fast screens.
  const run=fps=>{const m=put([],0,20),dt=1/fps;let top=0;go(m,dt,.1,0,-1,gait.walk);const early=m.speed;go(m,dt,.9,0,-1,gait.walk,false,()=>{top=Math.max(top,m.speed)});const z=m.z;go(m,dt,1,0,0);return{early,top,slip:z-m.z,end:m.speed}}
  const r=[20,60,144].map(run)
  check('starts at once',r.every(q=>q.early>gait.walk*.3),JSON.stringify(r));check('no overshoot',r.every(q=>q.top<=gait.walk+.001));check('stops within 25 cm',r.every(q=>q.slip<.25&&q.end===0),JSON.stringify(r));check('same at every frame rate',near(r[1].slip,r[2].slip,.02)&&near(r[0].slip,r[2].slip,.08),JSON.stringify(r))
  // Soft end of the view.
  let t=0;for(let i=0;i<400;i++)t=nod(t,.02);check('pitch ends softly',t>1.3&&t<=1.4&&near(nod(1,.02),1.02,1e-9)&&nod(1.35,.02)<1.37,t);check('pitch returns freely',near(nod(t,-.02),t-.02,1e-9));check('pitch survives a wild throw',Math.abs(nod(0,9))<=1.4&&Math.abs(nod(0,-9))<=1.4)
  // Stick and buttons.
  check('stick dead zone',shape(.1,.08)[0]===0&&shape(.15,0)[0]<.02&&near(Math.hypot(...shape(.8,.6)),1,1e-6)&&shape(.5,0)[0]<.4,shape(.15,0)[0])
  const b=n=>Array.from({length:17},(_,i)=>({pressed:n.includes(i),value:+n.includes(i)})),fake={id:'pad',connected:true,timestamp:1,axes:[0,0,0,0],buttons:b([]),vibrationActuator:{n:0,playEffect(){this.n++;return Promise.resolve()}}},seen=[],pad=createPad(k=>seen.push(k),()=>[null,fake])
  pad.update();check('plugging in is silent',!seen.length&&!pad.active);fake.buttons=b([0]);pad.update();pad.update();check('one press, one use',seen.filter(k=>k==='use').length===1,seen.join())
  fake.buttons=b([10]);fake.axes=[0,-1,0,0];pad.update();fake.buttons=b([]);pad.update();const held=pad.run;fake.axes=[0,0,0,0];pad.update();check('stick click keeps running until let go',held&&!pad.run&&pad.y===0)
  fake.id='054c';pad.update();check('letters follow the pad',pad.letters[0]==='✕')
  let kind='pad',rest=false,ms=0;const calm={get matches(){return rest}},pulse=createHaptics({input:()=>kind,pad,calm,phone:v=>{ms=v}}),act=fake.vibrationActuator
  pulse('use');const one=act.n;kind='touch';pulse('door');rest=true;pulse('door');kind='pad';pulse('bell');check('haptics on the device in use only',one===1&&act.n===1&&ms>0&&ms<40,ms);kind='key';rest=false;check('no pulse at the keyboard',pulse('use')===false)
  // Focus distance.
  const w={solids:[[-1,0,-6,1,3,-5]],obstacles:[[2,-4,3,-3]],floors:[]};check('focus on a wall, a thing, the ground, the distance',near(ahead([0,1.6,0],[0,0,-1],0,w),5,1e-6)&&near(ahead([2.5,1,0],[0,0,-1],0,w),3,1e-6)&&near(ahead([0,1.6,0],[0,-1,0],0,w),1.6,1e-6)&&ahead([0,1.6,0],[0,0,1],0,w)===60)
  // Minutes on several machines. `base` is the time of a full-size frame; a 60 Hz screen never shows less than 16.7 ms.
  let seed=3;const rnd=()=>(seed=seed*16807%2147483647)/2147483647
  const play=(base,{fixed=.3,seconds=600,start={},hitch=0,later}={})=>{const g=createGovernor(start),log=[];for(let t=0;t<seconds;){let ms=Math.max(16.7,base*(later?.(t)??1)*(fixed+(1-fixed)*g.level**2)*(.94+.12*rnd()));if(hitch&&rnd()<hitch)ms+=60+rnd()*200;t+=ms/1000;const l=g.frame(ms,rnd()<.5);if(l)log.push([Math.round(t),l])}return{g,log,s:log.map(x=>x.join(':')).join(' ')}}
  const fast=play(9);check('fast machine stays sharp',!fast.log.length,fast.s);const hit=play(12,{hitch:.03});check('hitches are ignored',!hit.log.length,hit.s)
  const mid=play(30);check('middling machine steps down and settles',mid.log.length>0&&mid.log.length<=5&&mid.log[0][0]<12,mid.s);const slow=play(54);check('slow machine reaches the bottom in two steps',slow.log.length===2&&slow.g.level===.5,slow.s)
  const cpu=play(34,{fixed:1});check('does not blur in vain',cpu.g.level===1&&cpu.log.length<=2,cpu.s)
  const spell=play(14,{seconds:1200,later:t=>t>60&&t<100?2.6:1});check('recovers slowly from a spell of load',spell.log[0]?.[1]<1&&spell.log.at(-1)[1]===1&&spell.log.at(-1)[0]>130&&spell.log.length<=6,spell.s)
  const edge=play(24.5,{seconds:1800});check('no swinging at the limit',edge.log.length<=6,edge.s);const kept=play(30,{start:{level:.75,slow:[.875,1]},seconds:240});check('starts where it ended',!kept.log.length,kept.s)
  const g=createGovernor();for(let i=0;i<2000;i++){g.ignore();if(g.frame(90,true))break}check('loading and crossings do not count',g.level===1&&STEPS.includes(g.level))
}
