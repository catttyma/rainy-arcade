// Rigid bodies: one Rapier world per era. What the modules registered while building (floors, obstacles, solids) becomes its
// solid ground in `settle`; bodies asked for before that wait in a queue. It runs at a fixed 60 steps a second, whatever the
// screen does, and poses are blended between two steps.
//   ctx.physics.body({kind,at:[x,y,z],turn:[x,y,z,w]?,shapes:[shape],mass,friction?,bounce?,drag?,spinDrag?,area?,view?,asleep?}) -> handle
//     mass is shared out evenly unless the shapes carry their own (shape.mass).
//     shape: {box:[hx,hy,hz]} | {ball:r} | {can:[halfHeight,r]} | {cone:[halfHeight,r]} | {hull:Float32Array}, each with at?, turn?
//     handle: {rb, view, pos:Vector3, quat:Quaternion, moving}; rb is null until settle. area: m² that the wind pushes on, x drag.
//   ctx.physics.field(height,x0,z0,x1,z1,pitch)   ground that is not one of the registered floors
//   ctx.physics.force(f)                          f(dt,time) before every step: aerodynamics, buoyancy
//   ctx.physics.stuck                             0 free .. 1 the walker is held up by something wedged
//   ctx.physics.knock()                           {x,z} impulse (Ns) loose things gave the walker since the last call
//   ctx.physics.hit(f)                            f(handleA|null,handleB|null,impulse Ns) on every hard contact, after the step
import * as T from 'three/webgpu'
import RAPIER from '@dimforge/rapier3d-compat'
import {gust,windDir} from './wind.js'

export {RAPIER}
export const ready=RAPIER.init()
export const STEP=1/60
// Who touches whom. Leaves lie on the ground and meet the walker, but do not push each other: hundreds of them stay cheap.
export const layer={ground:1,walker:2,thing:4,leaf:8}
const groups=(own,meets)=>own<<16|meets
export const meets={ground:groups(1,12),walker:groups(2,12),thing:groups(4,7),leaf:groups(8,3)}
const {ColliderDesc:C,RigidBodyDesc:B}=RAPIER,AIR=1.2
const q0={x:0,y:0,z:0,w:1}
const shape=s=>{
  const c=s.box?C.cuboid(...s.box):s.ball?C.ball(s.ball):s.can?C.cylinder(...s.can):s.cone?C.cone(...s.cone):C.convexHull(s.hull)
  if(s.at)c.setTranslation(...s.at);if(s.turn)c.setRotation({x:s.turn[0],y:s.turn[1],z:s.turn[2],w:s.turn[3]});return c
}
export function createPhysics(place){
  const queue=[],fields=[],forces=[],hits=[],list=[],byCollider=new Map(),doors=[],dark=[]
  const blow={x:0,z:0},given={x:0,z:0}
  let w=null,events=null,feet=null,sole=null,spare=0,time=0,stuck=0
  const wall=(x0,y0,z0,x1,y1,z1,k=meets.ground)=>w.createCollider(C.cuboid((x1-x0)/2,(y1-y0)/2,(z1-z0)/2).setTranslation((x0+x1)/2,(y0+y1)/2,(z0+z1)/2).setCollisionGroups(k).setFriction(.7))
  function make(h){
    const o=h.o,d=B.dynamic().setTranslation(...o.at).setLinearDamping(o.drag??.05).setAngularDamping(o.spinDrag??.2).setCcdEnabled(!!o.fast)
    if(o.turn)d.setRotation({x:o.turn[0],y:o.turn[1],z:o.turn[2],w:o.turn[3]})
    h.rb=w.createRigidBody(d)
    for(const s of o.shapes){const c=w.createCollider(shape(s).setMass(s.mass??(o.mass??1)/o.shapes.length).setFriction(o.friction??.55).setRestitution(o.bounce??.15).setCollisionGroups(o.group??meets.thing),h.rb)
      if(o.group!==meets.leaf){c.setActiveEvents(RAPIER.ActiveEvents.CONTACT_FORCE_EVENTS);c.setContactForceEventThreshold((o.mass??1)*25)}byCollider.set(c.handle,h)}
    keep(h);h.p0.copy(h.pos);h.q0.copy(h.quat)
  }
  const P={x:0,y:0,z:0},Q={x:0,y:0,z:0,w:1},keep=h=>{const p=h.rb.translation(P),q=h.rb.rotation(Q);h.pos.set(p.x,p.y,p.z);h.quat.set(q.x,q.y,q.z,q.w)}
  const api={
    get world(){return w},get stuck(){return stuck},bodies:list,
    body(o){const h={o,kind:o.kind,rb:null,view:o.view||null,pos:new T.Vector3(...o.at),quat:new T.Quaternion(...(o.turn||[0,0,0,1])),p0:new T.Vector3(...o.at),q0:new T.Quaternion(...(o.turn||[0,0,0,1])),moving:true};list.push(h);w?make(h):queue.push(h);return h},
    field(...a){fields.push(a)},knock(){given.x=blow.x;given.z=blow.z;blow.x=blow.z=0;return given},force(f){forces.push(f)},hit(f){hits.push(f)},
    settle({floors,obstacles,solids}){
      w=new RAPIER.World({x:0,y:-9.81,z:0});w.timestep=STEP;events=new RAPIER.EventQueue(true)
      for(const [x0,z0,x1,z1,a,b] of floors){
        const rise=Math.abs(b-a);if(rise<.02){wall(x0,a-.3,z0,x1,a,z1);continue}
        // A flight: whole treads, as they are drawn.
        const n=Math.round(rise/(rise/(z1-z0)>.55?.2:.16)),d=(z1-z0)/n,lo=Math.min(a,b),up=b>a
        for(let i=0;i<n;i++){const k=up?i:n-1-i,y=lo+(i+1)*rise/n;wall(x0,y-.5,z0+k*d,x1,y,z0+(k+1)*d)}
      }
      if(!place.tea){wall(-60,-1,-70,60,0,70);for(const s of [-1,1])wall(s>0?4:-60,-.5,-46,s>0?60:-4,.15,46)}
      for(const s of solids)dark.push([s,wall(...s)])
      for(const o of obstacles){const tall=[o[4]??0,o[5]??2.6],c=wall(o[0],tall[0],o[1],Math.max(o[2],o[0]+.01),tall[1],Math.max(o[3],o[1]+.01));doors.push([o,o[0],c,null,(o[0]+o[2])/2,(o[1]+o[3])/2])}
      for(const [f,x0,z0,x1,z1,d] of fields){
        const nx=Math.round((x1-x0)/d),nz=Math.round((z1-z0)/d),P=new Float32Array((nx+1)*(nz+1)*3),I=new Uint32Array(nx*nz*6);let p=0,i=0
        for(let j=0;j<=nz;j++)for(let k=0;k<=nx;k++){const x=x0+k*d,z=z0+j*d;P[p++]=x;P[p++]=f(x,z);P[p++]=z}
        for(let j=0;j<nz;j++)for(let k=0;k<nx;k++){const a=j*(nx+1)+k,b=a+nx+1;I[i++]=a;I[i++]=b;I[i++]=a+1;I[i++]=a+1;I[i++]=b;I[i++]=b+1}
        w.createCollider(C.trimesh(P,I).setCollisionGroups(meets.ground).setFriction(.8))
      }
      // The walker weighs 65 kg and is driven at his own speed: a kick shares his momentum, a wedged thing stops him.
      // Upright sides: a round foot would press cans and bottles into the ground.
      feet=w.createRigidBody(B.dynamic().setTranslation(0,-50,0).lockRotations().enabledTranslations(true,false,true).setGravityScale(0))
      sole=w.createCollider(C.cylinder(.84,.25).setTranslation(0,.84,0).setMass(65).setCollisionGroups(meets.walker).setFriction(.3).setRestitution(0),feet)
      // Put to sleep by hand, a body sinks through what it lies on (Rapier 0.21). So those are let fall asleep by themselves here.
      const [rest,rise]=[true,false].map(k=>queue.filter(h=>!!h.o.asleep===k));queue.length=0;for(const h of rest)make(h)
      for(let i=0;i<90&&rest.some(h=>!h.rb.isSleeping());i++)w.step()
      for(const h of rest){keep(h);h.p0.copy(h.pos);h.q0.copy(h.quat);h.view?.position.copy(h.pos);h.view?.quaternion.copy(h.quat)}for(const h of rise)make(h)
    },
    update(t,dt,walker){
      if(!w||!(dt>0))return
      // Doors that slide away take their collider with them.
      for(const d of doors){const [o,x,c]=d,on=o[0]===x;if(c.isEnabled()===on)continue;c.setEnabled(on)
        // So does what stood there only to keep the light out.
        d[3]??=dark.filter(([s])=>s[0]>=x-.3&&s[3]<=x+(d[4]-x)*2+.3&&d[5]>s[2]-.1&&d[5]<s[5]+.1&&s[1]<(o[5]??2.6)&&s[4]>(o[4]??0));for(const [,k] of d[3])k.setEnabled(on)}
      spare=Math.min(spare+dt,STEP*5)
      const n=Math.floor(spare/STEP+1e-6);spare=Math.max(0,spare-n*STEP)
      const vx=walker?.vx||0,vz=walker?.vz||0
      if(walker&&n){const p=feet.translation(),y=walker.floor??walker.y??0,far=Math.hypot(p.x-walker.x,p.y-y,p.z-walker.z)>1.5;if(far||Math.abs(p.y-y)>1e-4)feet.setTranslation({x:far?walker.x:p.x,y,z:far?walker.z:p.z},true)}
      for(let i=0;i<n;i++){
        const late=spare+(n-1-i)*STEP;time=t-(n-1-i)*STEP
        if(walker){ // to where he was at the time of this step; held up, he leans on it with some 400 N
          const p=feet.translation(),v=feet.linvel(),x=(walker.x-vx*late-p.x)/STEP-v.x,z=(walker.z-vz*late-p.z)/STEP-v.z,d=Math.hypot(x,z),k=stuck>.5?Math.min(1,.1/d):1
          if(d>(vx||vz?1e-3:.06))feet.setLinvel({x:v.x+x*k,y:0,z:v.z+z*k},true)
        }
        for(const h of list)if(h.o.area&&!h.rb.isSleeping()){ // relative air flow
          const v=h.rb.linvel(),g=gust(time,h.pos.x,h.pos.z)*(api.wind??1.6),x=g*windDir[0]-v.x,z=g*windDir[1]-v.z,s=.5*AIR*h.o.area*Math.hypot(x,v.y,z)*STEP
          h.rb.applyImpulse({x:x*s,y:-v.y*s,z:z*s},false)}
        for(const f of forces)f(STEP,time)
        if(i===n-1)for(const h of list){h.moving=!h.rb.isSleeping();if(h.moving||!h.still){h.p0.copy(h.pos);h.q0.copy(h.quat)}}
        w.step(events)
        events.drainContactForceEvents(e=>{const a=byCollider.get(e.collider1())||null,b=byCollider.get(e.collider2())||null;
          if(e.collider1()===sole.handle||e.collider2()===sole.handle){const h=a||b,F=Math.hypot(e.totalForce().x,e.totalForce().z)*STEP,x=feet.translation().x-h.pos.x,z=feet.translation().z-h.pos.z,d=Math.hypot(x,z)||1;blow.x+=x/d*F;blow.z+=z/d*F}
          for(const f of hits)f(a,b,e.totalForceMagnitude()*STEP)})
        for(const h of list)if(!h.rb.isSleeping()){keep(h);if(h.pos.y<-40)h.rb.sleep()}
      }
      if(walker&&n){ // what was in the way takes its share of the step back
        const p=feet.translation(),x=walker.x-vx*spare-p.x,z=walker.z-vz*spare-p.z,lag=Math.hypot(x,z),want=Math.hypot(vx,vz)*n*STEP
        stuck=lag>.0005&&want>1e-5?Math.min(1,lag/want):0
        if(lag>.0005&&walker.free?.(walker.x-x,walker.z-z)){walker.x-=x;walker.z-=z;if(stuck>.5){const k=1-stuck;walker.vx*=k;walker.vz*=k;if(walker.ax!==undefined){walker.ax*=k;walker.az*=k}}}
      }
      const a=spare/STEP
      for(const h of list){if(!h.moving&&h.still)continue
        if(h.view){h.view.position.lerpVectors(h.p0,h.pos,a);h.view.quaternion.slerpQuaternions(h.q0,h.quat,a);if(!h.moving){h.view.position.copy(h.pos);h.view.quaternion.copy(h.quat)}}
        h.still=!h.moving}
    }
  }
  return api
}
