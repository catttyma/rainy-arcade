// OWNER: app agent. First-person walker: input, collision, gait and camera.
import {bounds,start as streetStart,street} from '../kit.js'
import {place} from '../place.js'
import {createPad} from './gamepad.js'

export const gait={radius:.25,eye:1.62,crouchEye:.98,walk:1.8,run:4,crouch:.48,wadeRoad:.6,wadeArcade:.8}
const {hypot,sin,cos,PI,abs,min,max,exp,floor,ceil}=Math
const clamp=(v,a,b)=>v<a?a:v>b?b:v
const damp=(a,b,k,dt)=>b+(a-b)*exp(-k*dt)
const ramp=(v,a,b)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)}
const EPS=1e-4,SUB=.08
// Speed follows the wish in two short stages: a step gathers over a few frames and settles without a jerk, about as fast as before.
// `rate` is that of the slower stage; exact for any frame time.
export function drive(m,dt,x,z,rate){
  const a=1-exp(-dt*rate*2.6),b=1-exp(-dt*rate*1.45)
  m.ax+=(x-m.ax)*a;m.az+=(z-m.az)*a;m.vx+=(m.ax-m.vx)*b;m.vz+=(m.az-m.vz)*b
  if(!x&&!z&&hypot(m.vx,m.vz)<.01)m.vx=m.vz=m.ax=m.az=0
}
// Critically damped spring: no kink where a slope begins or ends, no overshoot. exact for any frame time.
export function settle(m,key,rate,to,w,dt){const d=m[key]-to,t=(m[rate]+w*d)*dt,e=exp(-w*dt);m[rate]=(m[rate]-w*t)*e;m[key]=to+(d+t)*e}
// Looking up or down gets heavier towards the end instead of hitting a wall; the way back is always light.
const TOP=1.4,SOFT=.32
export const nod=(t,d)=>clamp(t+d*(t*d>0?clamp((TOP-abs(t))/SOFT,0,1)**.7:1),-TOP,TOP)

// Position and speed only, no DOM, so that ui-test.js can drive it.
export function createMover(getObstacles,area=bounds){
  const r=gait.radius
  const m={x:streetStart.x,z:streetStart.z,vx:0,vz:0,ax:0,az:0,speed:0,floor:0,wade:0,moved:0,jumpX:0,jumpZ:0}
  const inArea=(x,z)=>abs(x)<=area.x+EPS&&z>=area.z0-EPS&&z<=area.z1+EPS
  // How far the body overlaps the worst obstacle; 0 when free.
  function overlap(x,z){
    let worst=0
    for(const o of getObstacles()){
      if(x<=o[0]-r||x>=o[2]+r||z<=o[1]-r||z>=o[3]+r)continue
      const d=r-hypot(x-clamp(x,o[0],o[2]),z-clamp(z,o[1],o[3]))
      if(d>worst)worst=d
    }
    return worst
  }
  const free=(x,z)=>inArea(x,z)&&overlap(x,z)<.002
  // Slide out of everything touched. Several passes settle inside corners.
  function resolve(){
    for(let pass=0;pass<6;pass++){
      let hit=false
      m.x=clamp(m.x,-area.x,area.x);m.z=clamp(m.z,area.z0,area.z1)
      for(const o of getObstacles()){
        if(m.x<=o[0]-r||m.x>=o[2]+r||m.z<=o[1]-r||m.z>=o[3]+r)continue
        const dx=m.x-clamp(m.x,o[0],o[2]),dz=m.z-clamp(m.z,o[1],o[3]),d=hypot(dx,dz)
        if(d>=r-EPS||d===0)continue
        const k=r/d-1;m.x+=dx*k;m.z+=dz*k;hit=true
      }
      if(!hit)break
    }
    return free(m.x,m.z)
  }
  // The street changed around the walker, so go to the nearest free spot.
  function rescue(){
    for(let d=.05;d<14;d+=d<1.5?.05:.2){
      const n=max(12,ceil(d*14))
      for(let i=0;i<n;i++){
        const a=i/n*2*PI,x=m.x+cos(a)*d,z=m.z+sin(a)*d
        if(free(x,z)){m.x=x;m.z=z;m.vx=m.vz=0;return true}
      }
    }
    return false
  }
  m.free=free
  m.place=(x,z)=>{m.x=x;m.z=z;m.vx=m.vz=m.ax=m.az=m.speed=m.jumpX=m.jumpZ=0}
  // wx, wz: wanted direction, length 0..1. pace: metres per second at length 1.
  m.step=(dt,wx,wz,pace,later)=>{
    m.moved=0
    if(!(dt>0))return
    if(!free(m.x,m.z)){const x=m.x,z=m.z;if(!resolve()){m.x=x;m.z=z;rescue()}m.jumpX+=x-m.x;m.jumpZ+=z-m.z}
    m.wade=damp(m.wade,later?1:0,1.6,dt)
    const shore=ramp(abs(m.x),street.road-.15,street.road+.1)
    pace*=1-m.wade*(1-(gait.wadeRoad+(gait.wadeArcade-gait.wadeRoad)*shore))
    const moving=wx||wz,k=moving?9-5.8*m.wade:12-8.5*m.wade // water has to be pushed aside
    drive(m,dt,wx*pace,wz*pace,k)
    const n=max(1,ceil(hypot(m.vx,m.vz)*dt/SUB)),sx=m.vx*dt/n,sz=m.vz*dt/n,x0=m.x,z0=m.z
    if(sx||sz)for(let i=0;i<n;i++){
      const x=m.x,z=m.z;m.x+=sx;m.z+=sz
      // A gap narrower than the body: stay at the last free position.
      if(!resolve()){m.x=x;m.z=z;break}
      m.moved+=hypot(m.x-x,m.z-z)
    }
    // Do not keep pushing speed into a wall.
    m.vx=(m.x-x0)/dt;m.vz=(m.z-z0)/dt
    m.speed=hypot(m.vx,m.vz)
    m.floor=damp(m.floor,street.curb*ramp(abs(m.x),street.road-.12,street.road+.06),16,dt)
  }
  return m
}

const moveKeys={KeyW:1,KeyA:1,KeyS:1,KeyD:1,ArrowUp:1,ArrowDown:1,ArrowLeft:1,ArrowRight:1,ShiftLeft:1,ShiftRight:1,KeyC:1}

export function createPlayer(opts){
  const {canvas,camera,ui,audio,actions}=opts
  const query=new URLSearchParams(location.search),still=query.has('shot')
  const calm=matchMedia('(prefers-reduced-motion: reduce)')
  // The list belongs to the era on screen, so read it afresh every time.
  const mover=opts.climber||createMover(()=>opts.obstacles),{start,spawn}=place
  const keys=new Set()
  let aim=spawn.yaw,tilt=spawn.pitch,yaw=aim,pitch=tilt
  let crouchHeld=false,crouchOn=false,crouch=0
  let zoomWheel=1,zoomHeld=false,zoom=1,pinch=null
  let dip=0,dipRate=0,lastFloor=0
  let phase=0,weight=0,offX=0,offZ=0,idle=still?0:1,clock=0
  let look=null,stick=null,stickX=0,stickY=0,stickRun=false
  let press=null,direct=true
  // Where the browser refuses to hold the mouse, the view follows the bare pointer, and goes on turning while it rests at a side.
  let follow=false,seenX=null,seenY=0,edge=0,held=false
  const pad=createPad(k=>{
    if(!active())return
    if(k==='input'){if(!player.started)begin();ui.input?.('pad',pad);return}
    if(ui.pad?.(k))return                     // photo mode has its own meaning for the buttons
    if(k==='use')opts.use?.();else if(k==='crouch')toggleCrouch()
  })
  const player={x:spawn.x,z:spawn.z,speed:0,started:false,mover,update,restart,begin,face:a=>{aim=yaw=a},toggleCrouch,release,pad,resume(){if(player.started)hold()}}

  function begin(){
    audio.start()
    if(player.started)return
    player.started=true;aim=yaw;tilt=pitch;hold()
    ui.started?.()
  }
  // Asked for with every click and with the first key. Until it is granted the pointer is followed as it is.
  function hold(){
    if(locked()||matchMedia('(pointer:coarse)').matches)return
    follow=true
    try{canvas.requestPointerLock?.()?.catch?.(()=>{})}catch{}
  }
  function loose(){seenX=null;edge=0}
  function release(){loose();keys.clear();look=stick=pinch=null;stickX=stickY=0;stickRun=false;crouchHeld=zoomHeld=false;ui.stick?.(null)}
  function restart(){
    mover.place(start.x,start.z,start.y);aim=yaw=start.yaw;tilt=pitch=start.pitch
    offX=offZ=phase=weight=0;zoomWheel=1;if(crouchOn)toggleCrouch()
    ui.cut?.()
  }
  function toggleCrouch(){crouchOn=!crouchOn;ui.crouched?.(crouchOn)}
  function turn(dx,dy,gain=.0021){
    const g=gain/zoom
    aim-=clamp(dx,-320,320)*g;tilt=nod(tilt,-clamp(dy,-320,320)*g)
  }
  const locked=()=>document.pointerLockElement===canvas
  const active=()=>document.body.classList.contains('ready')

  canvas.addEventListener('pointerdown',e=>{
    if(!active())return
    // A short tap or click without dragging uses what one looks at; the very first one only begins.
    press=player.started&&e.button===0?{id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp}:null
    begin();canvas.focus({preventScroll:true})
    if(e.pointerType==='touch'){
      if(!stick&&e.clientX<innerWidth*.45&&e.clientY>innerHeight*.35){stick={id:e.pointerId,x:e.clientX,y:e.clientY};ui.stick?.(e.clientX,e.clientY,0,0)}
      else if(!look)look={id:e.pointerId,x:e.clientX,y:e.clientY,touch:true}
      else if(!pinch&&look.touch){pinch={id:e.pointerId,x:e.clientX,y:e.clientY,from:zoomWheel,span:max(40,hypot(e.clientX-look.x,e.clientY-look.y))};press=null}
      else return
    }else{
      if(e.button===2)zoomHeld=true
      if(e.button!==0||locked())return
      hold();return
    }
    try{canvas.setPointerCapture(e.pointerId)}catch{}
  })
  canvas.addEventListener('pointermove',e=>{
    if(locked()){if(e.pointerType!=='touch'){direct=true;turn(e.movementX,e.movementY)}return}
    if(e.pointerType==='mouse'){
      if(!follow||!player.started)return
      if(seenX!==null){direct=true;turn(e.clientX-seenX,e.clientY-seenY,.0032)}
      seenX=e.clientX;seenY=e.clientY
      const w=canvas.clientWidth||innerWidth,band=min(150,w*.14),x=e.clientX
      edge=x<band?-(1-x/band):x>w-band?1-(w-x)/band:0
      return
    }
    if(stick?.id===e.pointerId){
      const dx=e.clientX-stick.x,dy=e.clientY-stick.y,d=hypot(dx,dy),R=48,t=clamp((d-5)/(R-5),0,1)**1.25
      stickX=d?dx/d*t:0;stickY=d?-dy/d*t:0;stickRun=d>R*1.45
      const s=d>R?R/d:1;ui.stick?.(stick.x,stick.y,dx*s,dy*s,stickRun)
    }else if(pinch&&(pinch.id===e.pointerId||look?.id===e.pointerId)){
      // A second finger on the view: the two pull it closer.
      const p=pinch.id===e.pointerId?pinch:look;p.x=e.clientX;p.y=e.clientY
      zoomWheel=clamp(pinch.from*hypot(pinch.x-look.x,pinch.y-look.y)/pinch.span,1,3)
    }else if(look?.id===e.pointerId){
      direct=!look.touch;turn(e.clientX-look.x,e.clientY-look.y,look.touch?.0042:.0032);look.x=e.clientX;look.y=e.clientY
    }
  })
  canvas.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')loose()})
  const end=e=>{
    if(e.type==='pointerup'&&press?.id===e.pointerId&&e.timeStamp-press.t<260&&hypot(e.clientX-press.x,e.clientY-press.y)<7&&stick?.id!==e.pointerId)opts.use?.()
    if(press?.id===e.pointerId)press=null
    if(e.type==='pointerup'&&e.button===2)zoomHeld=false
    if(stick?.id===e.pointerId){stick=null;stickX=stickY=0;stickRun=false;ui.stick?.(null)}
    if(pinch&&(pinch.id===e.pointerId||look?.id===e.pointerId)){
      if(pinch.id!==e.pointerId)look={id:pinch.id,x:pinch.x,y:pinch.y,touch:true};pinch=null;return     // the finger that stays goes on looking
    }
    if(look?.id===e.pointerId)look=null
  }
  for(const t of ['pointerup','pointercancel'])canvas.addEventListener(t,end)
  // Pressing a second button while one is down arrives as a move, not a pointerdown.
  canvas.addEventListener('mousedown',e=>{if(e.button===2&&active())zoomHeld=true})
  addEventListener('mouseup',e=>{if(e.button===2)zoomHeld=false})
  canvas.addEventListener('contextmenu',e=>e.preventDefault())
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();if(!active())return
    zoomWheel=clamp(zoomWheel*exp(-clamp(e.deltaY*(e.deltaMode?30:1),-200,200)*.0014),1,3)
  },{passive:false})
  document.addEventListener('pointerlockchange',()=>{look=null;loose();if(!locked()){zoomHeld=false;if(held)follow=false}held=locked() // a refused lock reports a change too
    ui.locked?.(locked())})

  addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||!active()||e.target.closest?.('select,input,textarea'))return
    if(e.code==='Escape'){follow=false;loose();return}         // lets go of the view, so that the buttons can be reached; a click takes it up again
    if(e.code==='KeyR'&&!e.repeat){begin();restart();return}
    if(e.code==='KeyE'&&!e.repeat){if(player.started)opts.use?.();else begin();return}
    if(!moveKeys[e.code])return
    e.preventDefault()
    // Auto-repeat counts too: a key still held when focus returns starts working again.
    if(e.code==='KeyC')crouchHeld=true;else keys.add(e.code)
    begin()
  })
  addEventListener('keyup',e=>{if(e.code==='KeyC')crouchHeld=false;else keys.delete(e.code)})
  // A key released in another window never reports it, so do not walk on without the user.
  addEventListener('blur',release)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)release()})

  const down=(a,b)=>keys.has(a)||keys.has(b)?1:0
  function update(dt,time,era){
    clock+=dt
    const quiet=calm.matches,later=era==='later'
    pad.update()
    let side=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+stickX+pad.x,ahead=down('KeyW','ArrowUp')-down('KeyS','ArrowDown')+stickY+pad.y
    const len=hypot(side,ahead);if(len>1){side/=len;ahead/=len}
    if(pad.lookX||pad.lookY){direct=false;aim-=pad.lookX*2.7*dt/zoom;tilt=nod(tilt,-pad.lookY*1.8*dt/zoom)}
    if(edge&&follow&&!locked())aim-=clamp(edge,-1,1)*abs(edge)*2.2*dt/zoom
    // The mouse moves the view at once; only fingers and sticks are smoothed a little.
    if(direct){yaw=aim;pitch=tilt}else{yaw=damp(yaw,aim,45,dt);pitch=damp(pitch,tilt,45,dt)}
    crouch=damp(crouch,crouchHeld||crouchOn?1:0,9,dt)
    const run=(down('ShiftLeft','ShiftRight')||stickRun||pad.run)&&crouch<.5
    const s=sin(yaw),c=cos(yaw)
    mover.step(dt,side*c-ahead*s,-ahead*c-side*s,(run?gait.run:gait.walk)*(1-crouch*(1-gait.crouch)),later)
    player.x=mover.x;player.z=mover.z;player.speed=mover.speed
    // Footfalls come from the distance really covered, so walking into a wall is silent.
    const fast=ramp(mover.speed,gait.walk*.9,gait.run*.95),steps=abs(mover.grade||0)>.3
    // On stairs the feet meet whole treads: two at a walk, three at a run.
    const stride=steps?.32*(fast>.5?3:2):(.74+.46*fast)*(1-.3*crouch)*(1-.14*mover.wade),was=floor(phase)
    phase+=mover.moved/stride
    if(floor(phase)!==was){
      const surface=mover.surface??(mover.wade>.5?'water':abs(mover.x)>street.road+.2?'dry':'wet'),o=floor(phase)%2?.11:-.11
      audio.step(surface,mover.speed);opts.footfall?.({surface,speed:mover.speed,x:mover.x+o*c+mover.vx*.12,z:mover.z-o*s+mover.vz*.12})
    }
    // Knees give a little when stepping down from the kerb.
    dipRate+=(min(0,mover.floor-lastFloor)*(quiet||opts.climber?0:4.5))-dt*(dip*130+dipRate*15);dip+=dipRate*dt;lastFloor=mover.floor;if(abs(dip)>.06)dip=.06*Math.sign(dip)
    weight=damp(weight,quiet?0:min(1,mover.speed/gait.walk),8,dt)
    const amp=weight*(.016+.016*fast),bob=-amp*cos(2*PI*(phase-.1)),sway=weight*.009*sin(PI*phase)
    // Ease the view after a rescue instead of jumping.
    offX=damp(offX+mover.jumpX,0,quiet?60:5,dt);offZ=damp(offZ+mover.jumpZ,0,quiet?60:5,dt);mover.jumpX=mover.jumpZ=0
    // Slow drift behind the title until the first click.
    idle=still||quiet?0:player.started?damp(idle,0,2.4,dt):1
    if(idle<.0005)idle=0
    let ix=0,iy=0,iz=0
    if(idle){
      ix=idle*-.55*sin(clock*.09);iy=idle*.05*sin(clock*.13);iz=idle*-1.5*(1-cos(clock*.05))
      if(!player.started){yaw=spawn.yaw+.075*sin(clock*.075);pitch=spawn.pitch+.022*sin(clock*.11+.6)}
    }
    zoom=damp(zoom,max(zoomWheel,zoomHeld?2.1:1,1+1.1*pad.zoom),9,dt)
    if(abs(zoom-camera.zoom)>.0005){camera.zoom=zoom;camera.updateProjectionMatrix()}
    camera.position.set(mover.x+offX+sway*c+ix,mover.floor+gait.eye+(gait.crouchEye-gait.eye)*crouch+bob+dip+iy,mover.z+offZ-sway*s+iz)
    camera.rotation.set(pitch,yaw,sway*-.12,'YXZ')
    if(mover.moved)ui.walked?.(mover.moved)
  }

  mover.place(spawn.x,spawn.z,spawn.y)
  camera.position.set(spawn.x,(spawn.y||0)+gait.eye,spawn.z);camera.rotation.order='YXZ';camera.rotation.set(spawn.pitch,spawn.yaw,0)
  ui.bind?.({canvas,player,audio,actions})
  if(query.get('uitest')==='1'&&!opts.climber)import('./ui-test.js').then(t=>t.run({createMover,gait,nod,world:()=>opts.obstacles})).catch(e=>console.error('uitest failed to run',e))
  return player
}
