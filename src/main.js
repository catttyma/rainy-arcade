import * as T from 'three/webgpu'
import {box,paint,street} from './kit.js'
import {bake} from './engine/bake.js'
import {createMaterials} from './engine/material.js'
import {illuminate} from './engine/light.js'
import {createPost} from './engine/post.js'
import {createUI} from './app/ui.js'
import {createPlayer} from './app/player.js'
import {createAudio} from './app/audio.js'
import {moveWalker} from './engine/walker.js'
import {createPhysics,ready as solidReady} from './engine/physics.js'
import {createUse} from './app/use.js'
import {createHaptics} from './app/gamepad.js'
import {stage} from './engine/light.js'
import {place as here,goTo} from './place.js'

const q=new URLSearchParams(location.search),shot=q.get('shot'),errors=[]
addEventListener('error',e=>errors.push(e.message+' @'+e.filename+':'+e.lineno))
addEventListener('unhandledrejection',e=>errors.push(String(e.reason?.stack||e.reason)))
for(const k of ['error','warn']){const f=console[k];console[k]=(...a)=>{errors.push(k+': '+a.map(x=>x?.stack||String(x)).join(' ').slice(0,1500));f(...a)}}
const pause=()=>new Promise(r=>setTimeout(r))
const names=here.modules
const only=q.get('only')?.split(',')
const report=async s=>{if(shot)await fetch('/__log/'+shot,{method:'POST',body:s})}

const weakGPU=r=>{const i=r.backend.device.adapterInfo||{};return/intel/i.test(i.vendor||'')&&!/xe-?hpg|arc|xe2/i.test(i.architecture||'')}
// Making the sound blocks for a second or two in all. Done behind the title, held silent, it no longer stutters the first steps.
function early(a){
  let held=false,off=false // off: what the player asked for, also while the sound is held
  return{...a,toggleMute(){off=!off;if(!held)a.toggleMute();return off},prepare(){held=true;if(!off)a.toggleMute();a.start()},start(){if(held){held=false;if(!off)a.toggleMute()}a.start()}}
}
async function boot(){
  const canvas=document.getElementById('view'),ui=createUI(),t0=performance.now()
  window.__ui=ui
  // Everything travels at once: the parts of the place load while the graphics card starts.
  const loading=Promise.all(names.map(async n=>[n,!only||only.includes(n)?(await import(`./world/${n}.js`)).build:null]));loading.catch(()=>{})
  const extra=here.tea?Promise.all([import(`./world/${here.ground}.js`),import(`./app/${here.sound}.js`),import('./app/climber.js')]):Promise.resolve([]);extra.catch(()=>{})
  const renderer=new T.WebGPURenderer({canvas,powerPreference:'high-performance',antialias:false})
  await renderer.init()
  if(!renderer.backend.isWebGPUBackend)throw Error('這個瀏覽器不支援 WebGPU，請改用新版 Chrome 或 Edge。')
  let lost=false;renderer.onDeviceLost=()=>{lost=true;ui.fail(Error('GPU 連線中斷，請重新整理頁面。'))}
  const camera=new T.PerspectiveCamera(62,innerWidth/innerHeight,.05,400),worlds={}
  const shared={time:0,age:0,trainX:null}
  const list=await loading,[ground,sound,climb]=await extra;await solidReady;window.__loaded=true;const t1=performance.now()
  let step=0;const timings=[];let mark=performance.now();const lap=k=>{const n=performance.now();timings.push(k+' '+(n-mark|0));mark=n}
  // A capture of one year needs only that world; crossings (age=) and both=1 build the pair.
  const eras=(only||shot)&&q.get('year')&&!q.get('age')&&!q.get('both')?[q.get('year')==='2126'?'later':'now']:['now','later']
  for(const era of ['now','later']){
    const scene=new T.Scene(),root=new T.Group(),w=worlds[era]={scene,root,lamps:[],solids:[],obstacles:[],floors:[],uses:[],updates:[],physics:createPhysics(here)}
    scene.add(root)
    if(!eras.includes(era))continue
    const ctx={era,now:era==='now',later:era==='later',scene,root,shared,renderer,camera,lamps:w.lamps,solids:w.solids,obstacles:w.obstacles,physics:w.physics,
      lamp:(x,y,z,color,power=1,o={})=>w.lamps.push({pos:[x,y,z],color:new T.Color(color),power,...o}),
      solid:(x,y,z,sx,sy,sz)=>w.solids.push([x-sx/2,y-sy/2,z-sz/2,x+sx/2,y+sy/2,z+sz/2]),
      block:(x,z,sx,sz)=>w.obstacles.push([x-sx/2,z-sz/2,x+sx/2,z+sz/2]),
      // Heights, for places that have them. Walls stop the walker and the light; floors run from ya at z0 to yb at z1.
      floors:w.floors,uses:w.uses,use:o=>w.uses.push(o),
      floor:(x0,z0,x1,z1,ya,yb=ya,surface='stone')=>w.floors.push([x0,z0,x1,z1,ya,yb,surface]),
      wall:(x0,y0,z0,x1,y1,z1)=>{w.solids.push([x0,y0,z0,x1,y1,z1]);w.obstacles.push([x0,z0,x1,z1,y0,y1])},
      update:f=>w.updates.push(f),loose:[]}
    if(only&&!here.tea&&!only.includes('buildings')){const c=paint(0x6b6b6b,.8);box(root,c,0,-.05,0,8,.1,100);for(const s of[-1,1])box(root,c,s*5.75,.075,0,3.5,.15,100)}
    for(const [n,build] of list){const m0=performance.now();if(build)await build(ctx);timings.push(era[0]+':'+n+' '+(performance.now()-m0|0));ui.progress(5+(++step)*5,n);await pause()}
    if(here.tea)await ground.exits(ctx)
    else ctx.use({id:'climb',zone:[-4,43.4,4,46.1,0],label:ui.text('climb'),act:()=>shared.leave('tea')})
    mark=performance.now();w.physics.settle(w);lap(era[0]+':physics')
    const materials=createMaterials(era)
    await bake(root,materials);lap(era[0]+':bake');await pause()
    await illuminate({era,scene,lamps:w.lamps,solids:w.solids,renderer,camera,materials,root});lap(era[0]+':light');await pause()
  }
  const audio=early(createAudio(sound&&Object.values(sound).find(v=>/Scape$/.test(v?.name))))
  const post=createPost({renderer,camera,now:worlds.now.scene,later:worlds.later.scene,shared,sun:worlds.later.scene.userData.sun})
  let later=q.get('year')==='2126',age=later?1:0
  const actions={travel(){if(age===0||age===1){later=!later;audio.travel(later);pulse('crossing')}},get later(){return later},quality:shot&&+q.get('quality')||1,fixed:!!shot,weak:stage.weak??weakGPU(renderer)}
  const world=()=>worlds[age<.5?'now':'later'],climber=here.tea?climb.createClimber(world,here.start):null
  let use=null
  shared.leave=id=>{ui.leave?.();setTimeout(()=>goTo(id,later),650)}
  const player=createPlayer({canvas,camera,get obstacles(){return world().obstacles},climber,knock:()=>world().physics.knock(),jolted:k=>pulse('bump',k),use:()=>use?.fire(),ui,audio,actions,footfall:e=>shared.onStep?.[later?'later':'now']?.(e)})
  const pulse=createHaptics({input:()=>ui.device,pad:player.pad})
  shared.walker=player.mover;shared.audio={...audio,use(kind,o){audio.use(kind,o);if(kind==='bell')pulse('bell',o.force)}}
  use=createUse({camera,ui,mover:player.mover,world});ui.onUse=()=>use.fire();ui.onUsed=()=>pulse('use');player.ahead=use.ahead
  // Doors and the window are felt when they reach their end.
  const rests={};const landed=()=>{for(const k in shared.doors){const p=shared.doors[k],at=p.open===p.goal?p.goal:-1;if(at>=0&&rests[k]===-1)pulse('door');rests[k]=at}}
  if(climber&&q.get('uitest')==='1')import(here.id==='tea'?'./app/tea-test.js':'./app/place-test.js').then(t=>t.run({world,shared,era:later?'later':'now'})).catch(e=>console.error('uitest failed to run',e))
  // New sizes wait for the next frame: resizing after a frame was drawn would show an empty one.
  let stale=false
  function layout(){
    stale=false;const w=innerWidth,h=innerHeight;camera.aspect=w/h;camera.fov=w<h?78:62;camera.updateProjectionMatrix()
    const auto=Math.min(devicePixelRatio,1.5,Math.sqrt(2.6e6/(w*h)));post.resize(w,h,auto*actions.quality)
  }
  actions.layout=()=>{stale=true};layout();addEventListener('resize',actions.layout)
  ui.progress(80,'shaders');mark=performance.now();await post.prepare();lap('prepare')
  function tick(dt){
    if(stale)layout()
    shared.time+=dt;shared.dt=dt
    if(age!==(later?1:0))age=Math.min(1,Math.max(0,age+(later?dt:-dt)/3.4))
    shared.age=age;player.update(dt,shared.time,later?'later':'now');moveWalker(player.mover,dt)
    if(cam)place()
    use.update(dt,age>0&&age<1||!player.started&&!shot)
    if(age<1)worlds.now.physics.update(shared.time,dt,player.mover)
    if(age>0)worlds.later.physics.update(shared.time,dt,player.mover)
    if(age<1)for(const f of worlds.now.updates)f(shared.time,dt)
    if(age>0)for(const f of worlds.later.updates)f(shared.time,dt)
    landed();audio.update(dt,{age,x:camera.position.x,y:camera.position.y,shared,z:camera.position.z,yaw:camera.rotation.y,trainX:shared.trainX})
    post.render({age,time:shared.time,dt,speed:player.speed||0})
  }
  // Fixed camera for captures: cam=x,y,z,yawDegrees,pitchDegrees
  const cam=q.get('cam')?.split(',').map(Number)
  const turn=+q.get('turn')||0;let turned=0 // degrees per frame, for captures
  const place=()=>{camera.position.set(cam[0],cam[1],cam[2]);camera.rotation.set((cam[4]||0)*Math.PI/180,((cam[3]||0)+(turned+=turn))*Math.PI/180,0,'YXZ')}
  window.__street={renderer,camera,worlds,player,actions,shared,tick,use}
  if(shot){
    const boot=performance.now()-t0
    if(q.get('time'))shared.time=+q.get('time')
    if(q.get('age')){age=+q.get('age');later=age>=.5}
    const lock=q.get('age')?age:null
    if(lock!==null&&lock>0&&lock<1)later=lock>=.5
    const each=[];let calls=0,tris=0,t=performance.now(),n=+q.get('frames')||40
    // use=door-front,window: uses these things first, one second apart.
    for(const id of (q.get('use')||'').split(',').filter(Boolean)){if(!use.run(id))console.error('nothing to use called '+id);for(let i=0;i<60;i++)tick(1/60)}
    // walk=x,z,seconds,run,yawDegrees,y: walks towards -Z before the picture is taken.
    const walk=q.get('walk')?.split(',').map(Number)
    if(walk){
      document.body.classList.add('ready');player.mover.place(walk[0],walk[1],walk[5]);player.face((walk[4]||0)*Math.PI/180);n=Math.round(walk[2]*60)
      for(const code of ['KeyW',...(walk[3]?['ShiftLeft']:[])])dispatchEvent(new KeyboardEvent('keydown',{code}))
    }
    for(let i=0;i<n;i++){if(lock!==null)age=lock;each.push(performance.now());tick(1/60);calls=renderer.info.render.drawCalls;tris=renderer.info.render.triangles
      await renderer.backend.device.queue.onSubmittedWorkDone()}
    const late_=each.slice(n>>1).map((v,i,l)=>i?v-l[i-1]:0).slice(1).sort((a,b)=>a-b),mid=late_[late_.length>>1]||0 // median of the second half: the first frames still carry the load
    const ms=(performance.now()-t)/n
    // strip=GAP: six pictures of the lower half, GAP frames apart, stacked in two columns.
    const gap=+q.get('strip');let strip
    if(gap){
      strip=document.createElement('canvas');strip.width=canvas.width;strip.height=canvas.height*3/4;const g=strip.getContext('2d'),w=strip.width/2,h=strip.height/3
      for(let i=0;i<6;i++){for(let k=0;k<gap;k++)tick(1/60);g.drawImage(canvas,0,canvas.height*.5,canvas.width,canvas.height*.5,(i%2)*w,(i>>1)*h,w,h)}
    }
    // flicker=N: watches N consecutive frames (320 px wide, so film grain averages out). Per zone: mean change per frame, and
    // `back`, how much of it the next frame undoes: near -1 the picture jumps to and fro, above 0 it moves smoothly.
    const fl=+q.get('flicker');let flick='',heat
    if(fl){
      const W=320,H=180,g=document.createElement('canvas').getContext('2d',{willReadFrequently:true});g.canvas.width=W;g.canvas.height=H;g.imageSmoothingQuality='high'
      const f=[];for(let i=0;i<fl;i++){tick(1/60);g.drawImage(canvas,0,0,W,H);f.push(g.getImageData(0,0,W,H).data)}
      heat=g.createImageData(W,H);const zone=(y0,y1,x0=0,x1=W)=>{let m=0,c=0,d=0,n=0;for(let y=y0;y<y1;y++)for(let p=(y*W+x0)*4;p<(y*W+x1)*4;p+=4){let h=0,e=0;for(let i=0;i+2<fl;i++){const a=f[i+1][p+1]-f[i][p+1],b=f[i+2][p+1]-f[i+1][p+1];m+=Math.abs(a);c+=a*b;d+=(a*a+b*b)/2;h-=Math.min(0,a*b);n++}
        heat.data[p]=heat.data[p+1]=Math.min(255,Math.sqrt(h/(fl-2))*12);heat.data[p+2]=f[0][p+1]*.5;heat.data[p+3]=255}return(m/n).toFixed(2)+' back '+(c/d).toFixed(2)}
      flick='\nflicker top '+zone(0,80)+'   ground '+zone(80,H)+'   feet '+zone(135,H,110,210)
      g.putImageData(heat,0,0);heat=g.canvas
    }
    const c=document.createElement('canvas');c.width=canvas.width;c.height=canvas.height
    tick(1/60);c.getContext('2d').drawImage(heat||strip||canvas,0,0,c.width,c.height)
    const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.88))
    await fetch('/__shot/'+shot,{method:'POST',body:blob})
    const info=renderer.backend.device.adapterInfo||{}
    await report(`boot ${boot|0}ms  frame ${ms.toFixed(1)}ms  median ${mid.toFixed(1)}ms  draws ${calls}  tris ${tris}  gpu ${info.vendor} ${info.architecture}\nbefore ${t1-t0|0}  ${timings.join('  ')}\n`+(errors.length?[...new Set(errors)].slice(0,12).join('\n'):'no errors')+flick+(window.__uitest||document.documentElement.dataset.uitest?'\n'+document.documentElement.dataset.uitest:'')+(walk?'\nwalker '+player.mover.x.toFixed(2)+','+player.mover.z.toFixed(2)+' y '+player.mover.floor.toFixed(2)+'  '+(shared.bodies||[]).filter(b=>b.tilt||Math.hypot(b.x-b.x0,b.z-b.z0)>.02).map(b=>`${b.kind} moved ${Math.hypot(b.x-b.x0,b.z-b.z0).toFixed(2)}m tilt ${(b.tilt*57.3).toFixed(0)}`).join('; '):''))
    return
  }
  ui.progress(100);ui.ready();window.__arrived?.();setTimeout(()=>{if(!player.started)audio.prepare()},400)
  let prev=performance.now()
  const frame=n=>{const dt=Math.min(.07,Math.max(0,(n-prev)/1000));prev=n;if(!document.hidden&&!lost){tick(dt);ui.frame({dt,renderer,player,shared,later})}requestAnimationFrame(frame)}
  requestAnimationFrame(frame)
}
boot().catch(async e=>{console.error(e);window.__ui?.fail(e);if(!window.__retrying)await report('BOOT FAILED '+(e?.stack||e)+'\n'+errors.join('\n'))})
