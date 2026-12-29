// Loose things of the harbour, real bodies one can kick, and the glass float one may leave on the reef (deed harbor.float).
import * as T from 'three/webgpu'
import {ball,box,mesh,paint,rod,tube} from '../kit.js'
import {deeds} from '../deeds.js'
import {TAU,lathe,proto} from './props_lib.js'
import {hash} from './tea-terrain-stone.js'
import {clamp,ease,fuse,holder,part} from './tea-props-kit.js'
import {things} from './things.js'
import {addKinds,drum,hull,ring} from './things-shapes.js'

// Many-sided ball: rolls well and still finds rest.
const round=(r,mass,y=0)=>hull([-.92,-.6,0,.6,.92].flatMap((h,i)=>ring(Math.sqrt(1-h*h)*r,h*r+y,[7,11,14,11,7][i])),mass)
const cage=(g,m,r,y=0)=>{for(let i=0;i<3;i++)mesh(g,new T.TorusGeometry(r*1.012,r*.032,5,34),m,0,y,0,0,i*Math.PI/3,0);for(const h of [-.5,0,.5])mesh(g,new T.TorusGeometry(r*Math.sqrt(1-h*h)*1.012,r*.03,5,30),m,0,y+h*r,0,Math.PI/2);ball(g,m,0,y+r*1.02,0,r*.13,r*.1)}
const glassBall=(c,l,r)=>later=>({geo:proto(g=>{mesh(g,new T.SphereGeometry(r,30,20),paint(later?l:c,later?.28:.07));cage(g,paint(later?0x8d8570:0x9c8455,.95),r)}),shapes:[round(r*1.02,.9)],mass:r*9,friction:.45,bounce:.22,area:r*r*3,sound:'glass',r:r+.02,spinDrag:.7})
const buoy=(a,b)=>later=>{const x=paint(later?0xa8917c:a,.7),y=paint(later?0xb5ad98:b,.75),k=paint(later?0x6f6a5a:0x23282a,.8);return{geo:proto(g=>{mesh(g,lathe([[0,-.24],[.07,-.235],[.115,-.19],[.13,-.09],[.13,.02]],20),x);mesh(g,lathe([[.13,.02],[.13,.09],[.115,.19],[.07,.235],[0,.24]],20),y);mesh(g,new T.TorusGeometry(.13,.007,5,26),k,0,.02,0,Math.PI/2);rod(g,k,0,-.33,0,0,.33,0,.016,8);mesh(g,new T.TorusGeometry(.035,.009,5,14),k,0,.36,0)}),shapes:[hull([...ring(.07,-.235),...ring(.13,-.09),...ring(.13,.09),...ring(.07,.235)],1.1),drum(.018,-.38,.39,.1)],mass:1.2,friction:.5,bounce:.3,area:.06,sound:'crate',r:.3,spinDrag:.6}}
const fishCrate=(c,l)=>later=>{const m=paint(later?l:c,later?.92:.5),d=paint(later?new T.Color(l).multiplyScalar(.7).getHex():new T.Color(c).multiplyScalar(.62).getHex(),.6);return{geo:proto(g=>{box(g,d,0,.012,0,.54,.02,.34);for(const s of [-1,1]){for(const h of [.055,.125,.195])box(g,m,0,h,s*.178,.58,.05,.014);for(const h of [.055,.125,.195])box(g,m,s*.283,h,0,.014,.05,.36);box(g,m,0,.232,s*.184,.61,.022,.03);box(g,m,s*.292,.232,0,.03,.022,.38);for(let i=0;i<5;i++)box(g,d,-.24+i*.12,.12,s*.17,.02,.22,.014)}}),shapes:[{box:[.29,.012,.185],at:[0,.012,0],mass:.6},...[-1,1].flatMap(s=>[{box:[.3,.115,.014],at:[0,.13,s*.182],mass:.35},{box:[.014,.115,.17],at:[s*.29,.13,0],mass:.25}])],mass:1.8,friction:.42,bounce:.16,area:.1,sound:'crate',r:.34}}
addKinds({
  harborFloatGreen:glassBall(0x2f7d63,0x8fa897,.14),harborFloatBlue:glassBall(0x2c6a8c,0x8ea4a8,.11),harborFloatAmber:glassBall(0xa87a2c,0xa89a78,.125),
  harborBuoy:buoy(0xd2541f,0xe8dfc8),harborBuoyRed:buoy(0xa52b24,0x23282a),harborCrate:fishCrate(0x2b6c93,0x8b9a9b),harborCrateRed:fishCrate(0xa8442e,0xa58674),
  harborBucket:later=>{const m=paint(later?0x7a4a2e:0x8b9698,later?.9:.4,later?.2:.7,later?{finish:'rust'}:{});return{geo:proto(g=>{mesh(g,lathe([[0,.012],[.1,.01],[.103,0],[.108,.004],[.142,.25],[.148,.252],[.148,.262],[.138,.26],[.1,.018],[0,.018]],26),m);tube(g,m,[[-.145,.24,0],[-.13,.33,.03],[0,.37,.05],[.13,.33,.03],[.145,.24,0]],.004,18,5)}),shapes:[drum(.104,0,.012,.35),...Array.from({length:10},(_,i)=>{const a=(i-.5)/10*TAU,b=(i+.5)/10*TAU;return hull([a,b].flatMap(q=>[[.106,0],[.144,.26]].flatMap(([r,y])=>[[Math.cos(q)*r,y,Math.sin(q)*r],[Math.cos(q)*(r-.01),y,Math.sin(q)*(r-.01)]])),.07)})],mass:1.05,friction:.45,bounce:.2,area:.06,sound:'can',r:.16}}
})
const Q=1.6,D=4,E=.4,R=6.4,L=Math.PI/2
export const items=later=>later?[
  {kind:'harborFloatGreen',x:-8.1,z:10.1,y:Q},{kind:'harborFloatBlue',x:11.2,z:14.0,y:Q},{kind:'harborBuoy',x:-13.3,z:19.6,y:Q,turn:[L,.7,0]},{kind:'harborBuoyRed',x:6.5,z:2.6,y:E,turn:[L,2.1,0]},{kind:'harborCrate',x:-4.6,z:21.6,y:Q,turn:[0,.5,0]},{kind:'harborCrateRed',x:4.4,z:4.6,y:E,turn:[0,2,0]},{kind:'harborBucket',x:-9.1,z:1.4,y:D,turn:[L,1.2,0]},
  {kind:'drift0',x:8.6,z:1.9,y:E,turn:[0,.6,0]},{kind:'drift1',x:4.9,z:5.7,y:E,turn:[0,2.4,0]},{kind:'plank0',x:-3.9,z:10.2,y:Q,turn:[0,.4,0]},{kind:'plank1',x:-8.4,z:-4.4+1.2,y:D,turn:[0,1.1,0]},{kind:'stone0',x:-9.0,z:20.6,y:Q},{kind:'stone2',x:-8.6,z:20.9,y:Q,turn:[0,2,0]},{kind:'stone1',x:7.2,z:-1.0+1.2,y:E},{kind:'pebble1',x:-6.2,z:-12.4,y:R},{kind:'stone3',x:-7.6,z:-13.2,y:R},{kind:'tin',x:-13.2,z:14.3,y:Q,turn:[L,.4,0]}
]:[
  {kind:'harborCrate',x:-4.7,z:21.5,y:Q,turn:[0,.12,0]},{kind:'harborCrateRed',x:-4.68,z:21.52,y:Q+.243,turn:[0,.2,0]},{kind:'harborCrate',x:-5.5,z:21.75,y:Q,turn:[0,1.45,0]},{kind:'harborCrate',x:-11.4,z:13.6,y:Q,turn:[0,.7,0]},
  {kind:'harborFloatGreen',x:-6.7,z:9.75,y:Q},{kind:'harborFloatBlue',x:-6.35,z:9.95,y:Q,turn:[0,1,0]},{kind:'harborFloatAmber',x:-7.05,z:10.05,y:Q,turn:[0,2,0]},{kind:'harborBuoy',x:-13.8,z:19.5,y:Q,turn:[L,.6,0]},{kind:'harborBuoyRed',x:-13.4,z:19.95,y:Q,turn:[L,2.2,0]},{kind:'harborBuoy',x:8.1,z:14.2,y:Q,turn:[L,1.3,0]},
  {kind:'harborBucket',x:11.5,z:12.95,y:Q},{kind:'harborBucket',x:-9.0,z:1.6,y:D},{kind:'woodStool',x:-14.9,z:15.35,y:Q},{kind:'basket',x:-7.7,z:.1,y:D,turn:[0,1,0]},{kind:'harborFloatBlue',x:-8.0,z:.45,y:D},{kind:'harborBuoyRed',x:-6.0,z:-12.6,y:R,turn:[L,.4,0]},{kind:'stone2',x:5.9,z:3.2,y:E+.03}
]
export async function build(ctx){
  things(ctx,items(ctx.later),{lost:(p,b)=>!b.h.moving&&!ctx.floors.some(f=>p.x>f[0]&&p.x<f[2]&&p.z>f[1]&&p.z<f[3]&&p.y>Math.min(f[4],f[5])-.3&&p.y<Math.max(f[4],f[5])+1.3)})
  leave(ctx)
}
// A hollow stone at the edge of the pool (its rock: boulders in harbor-terrain-rock.js). Whoever sets a float there in 2026 finds it a hundred years later.
export const nook={x:7.75,y:.78,z:4.95}
function leave(ctx){
  const {now,later,scene,shared}=ctx,{x,y,z}=nook
  ctx.obstacles.push([x-.3,z-.3,x+.3,z+.3,.3,.85])
  const g=holder(ctx,x,y+.1,z),m=part(ctx,fuse(o=>{mesh(o,new T.SphereGeometry(.13,32,22),paint(later?0x5f9f8c:0x2f8f74,.06,0,{glow:.12}));cage(o,paint(later?0x8d8570:0x9c8455,.95),.13);if(later)for(let i=0;i<16;i++){const a=i*2.4,h=-.4-hash(i,1,8)*.5;ball(o,paint(0xb9b19c,.95),Math.cos(a)*.13*Math.sqrt(1-h*h),h*.13,Math.sin(a)*.13*Math.sqrt(1-h*h),.017,.012)}}),g)
  m.userData.lit=1;g.visible=deeds.has('harbor.float');let t=9,v=0,a=0
  if(later)deeds.on(k=>{if(k==='harbor.float')g.visible=true})
  ctx.use({id:'float',x,y:y+.08,z,r:.36,reach:2.5,label:()=>now?(deeds.has('harbor.float')?'摸摸玻璃浮球':'放一顆玻璃浮球'):(deeds.has('harbor.float')?'摸摸玻璃浮球':null),act(){
    if(deeds.has('harbor.float')){v+=1.1;shared.audio?.knock?.('glass',.35,x,z);return}if(later)return
    deeds.set('harbor.float');g.visible=true;t=0;shared.audio?.use('float',{x,y,z,on:true})}})
  ctx.update((time,dt)=>{
    if(!g.visible)return
    if(t<1.3){t+=dt;const k=ease(clamp(t/1.15)),w=shared.walker,dx=w?w.x-x:0,dz=w?w.z-z:1,d=Math.hypot(dx,dz)||1;g.position.set(x+dx/d*.5*(1-k),y+.1+.42*(1-k)*(1-k*.3),z+dz/d*.5*(1-k));if(t>1&&!v)v=.5}
    else g.position.set(x,y+.1,z)
    v+=(-26*a-1.7*v)*dt;a+=v*dt;g.rotation.z=a*.5;g.rotation.x=a*.32;void scene
  })
}
