// OWNER: terrain agent. Stone steps, paving, dry walls, rock, earth, and what stands on the ground of the hill.
// tea-terrain-stone.js: stonework. tea-terrain-hill.js: shape of the hill; `height(x,z)` is the ground beside the floors.
import * as T from 'three/webgpu'
import {cameraViewMatrix,clamp,float,fract,mix,normalView,normalWorldGeometry,positionWorld,smoothstep,texture,vec2,vec3} from 'three/tsl'
import {noiseA,noiseB,openSky} from '../engine/shared.js'
import {drawText,label,paint} from '../kit.js'
import {Builder} from './buildings-mesh.js'
import {area,cat,stairs} from './tea-plan.js'
import {backing,boulder,dryWall,ground,hash,noise,pave,stone,upright} from './tea-terrain-stone.js'
import {flightOf,height,hill,rocks,walls,well} from './tea-terrain-hill.js'
export {height}

const ramp=(a,b,n,rough=.95,finish='concrete')=>Array.from({length:n},(_,i)=>paint(new T.Color(a).lerp(new T.Color(b),i/(n-1)).getHex(),rough,0,{finish}))
const set=(l,rough=.88)=>l.map(c=>paint(c,rough,0,{finish:'concrete'}))
// Ground of the hill. Earth, grass sward, moss and fallen leaves run into each other instead of meeting at the edges of faces.
function soil(later){
  const m=new T.MeshStandardNodeMaterial({metalness:0}),p=positionWorld,q=p.xz,up=normalWorldGeometry.y
  const a=texture(noiseA,q.mul(.043)).toVar(),b=texture(noiseA,vec2(q.x.mul(.8).sub(q.y.mul(.6)),q.x.mul(.6).add(q.y.mul(.8))).mul(.31)).toVar(),n=texture(noiseB,q.mul(.83)).toVar()
  const steep=smoothstep(.86,.6,up),green=smoothstep(.3,.62,a.r.mul(.62).add(b.b.mul(.42)).sub(steep.mul(.3))),moss=smoothstep(.55,.8,a.b.mul(.6).add(b.r.mul(.45)).add(n.b.sub(.5).mul(.2)))
  const earth=mix(vec3(.052,.036,.02),vec3(.115,.085,.05),b.r.mul(.7).add(n.b.mul(.3))),sward=mix(vec3(.03,.05,.012),vec3(.085,.115,.028),b.b.mul(.6).add(n.b.mul(.4)))
  let c=mix(mix(earth,sward,green.mul(.85)),mix(vec3(.028,.055,.014),vec3(.075,.105,.022),n.b),moss.mul(later?.55:.4))
  // Leaves lie in the hollows of the noise, each cell of the pebble channel one leaf.
  const lie=smoothstep(.56,.7,b.g.mul(.35).add(a.g.mul(.3)).add(b.r.mul(.4))).mul(smoothstep(.55,.35,n.a)).mul(steep.oneMinus());c=mix(c,mix(vec3(.13,.07,.028),vec3(.2,.14,.05),fract(b.a.mul(7))),lie.mul(later?.75:.45))
  c=c.mul(n.a.mul(.35).add(.78));const wet=later?float(0):openSky('now',p.add(vec3(0,.2,0)))
  m.colorNode=clamp(c.mul(later?1:1.25).mul(wet.mul(.3).oneMinus()),0,1);m.roughnessNode=later?float(.97):mix(float(.95),mix(float(.62),float(.3),smoothstep(.55,.7,a.r)),wet)
  m.normalNode=normalView.sub(cameraViewMatrix.mul(vec3(n.r.sub(.5),0,n.g.sub(.5)).toVec4(0)).xyz.mul(.9)).normalize();return m
}
const mixz=(a,b,t)=>a+(b-a)*t
const rest=()=>new Promise(r=>setTimeout(r))

export async function build(ctx){
  const {now,later}=ctx,t0=performance.now(),B=new Builder()
  const M={
    stone:set(later?[0x69665d,0x5e5c55,0x726d60,0x58574d,0x665f52,0x767267]:[0x77736a,0x6a6964,0x827b6c,0x5e5f5c,0x756a5a,0x8b8474]),
    pale:set(later?[0x757164,0x797567,0x68655a,0x71695b]:[0x8a8576,0x7d796c,0x938b78,0x746e62]),
    step:set(later?[0x6e6c64,0x65635b,0x767268,0x696356]:[0x87837a,0x7a7770,0x928c7e,0x6f6d68],.8),
    pave:set(later?[0x6b685f,0x615f57,0x737068,0x655f52,0x5b594d]:[0x7f7c73,0x737169,0x8a8578,0x68675f,0x7c7263],.8),
    rock:ramp(later?0x57534a:0x4c4b47,later?0x857d6c:0x7f796c,7),ochre:ramp(0x86684a,0xb8641c,8),
    earth:ramp(later?0x3f3a24:0x3d3729,later?0x3f5222:0x3f472b,9),scar:ramp(0x8a6a45,0xa98a5e,6),
    dark:paint(later?0x3a3426:0x24221d,1,0,{finish:'concrete'}),
    bed:paint(later?0x565233:0x45423a,.95,0,{finish:'concrete'}),
    iron:paint(later?0x7a4528:0x4b5550,.55,later?.2:.45,{finish:later?'rust':'plain'}),wood:paint(later?0x7d7360:0x5d4a37,.85,0,{finish:'wood'}),
    concrete:paint(later?0x9c9684:0x85837a,.9,0,{finish:'concrete'}),cable:paint(0x17181a,.7),enamel:paint(later?0x5c6a58:0x2d4a40,.35),inner:paint(0xe6dcc4,.5),
    bulb:paint(0xffb765,.4,0,{glow:9}),dead:paint(0x8d8a7c,.3)
  }
  M.soil=soil(later);const H=new Builder(),G=new T.Group();hill(H,M,later);H.flush(G);for(const o of [...G.children]){o.receiveShadow=o.castShadow=true;ctx.root.add(o)}await rest()
  walls(B,M,later);await rest()
  rocks(B,M,later);for(const [k,n] of [['one',1],['two',2],['three',3]])flightOf(B,M,stairs[k],n,later);await rest()
  floors(B,M,later);await rest()
  edges(B,M,ctx);furniture(B,M,ctx);drainageWell(B,M,later)
  const tris=B.flush(ctx.root);ctx.scene.userData.terrain={tris,ms:performance.now()-t0}
}

const DRAIN=[15.06,15.34] // strip of cover stones along the wall of the lane
function floors(B,M,later){
  const s=later?1:0,A=area
  pave(B,M.pave,M.bed,A.foot,{seed:1,size:.82,shift:s})
  pave(B,M.pave,M.bed,{...A.lane,z0:DRAIN[1]},{seed:2,kind:'course',size:.62,shift:s})
  pave(B,M.pave,M.bed,{...A.passage,z1:DRAIN[1]},{seed:3,kind:'course',size:.55,shift:s})
  pave(B,M.pave,M.bed,A.court,{seed:4,size:.78,shift:s})
  pave(B,M.pave,M.bed,A.top,{seed:5,size:.8,shift:s})
  // Washed-in earth closes the seam between the slabs and the foot of every wall; without it the dark void below shows through.
  const fill=({x0,x1,z0,z1,y},{back=.3,rise=.03,sides=true}={})=>{
    const n=Math.ceil((x1-x0)/.5),lip=y-.022,far=i=>y+rise*(.6+.8*hash(i,Math.round(z0*7),77)),X=i=>x0-.22+(x1-x0+.44)*i/n
    for(let i=0;i<n;i++)B.quad(M.bed,[X(i),lip,z0+.05],[X(i+1),lip,z0+.05],[X(i+1),far(i+1),z0-back],[X(i),far(i),z0-back])
    if(sides){const h=y+.025;B.quad(M.bed,[x1-.05,lip,z0],[x1-.05,lip,z1],[x1+.24,h,z1],[x1+.24,h,z0]);B.quad(M.bed,[x0+.05,lip,z1],[x0+.05,lip,z0],[x0-.24,h,z0],[x0-.24,h,z1])}
  }
  fill(A.foot);fill(A.court,{back:.5,rise:.05});fill(A.top,{back:.7,rise:.1});fill({...A.passage,z1:DRAIN[1]});for(const [x0,x1] of [[-8.8,-1.7],[1.7,8.8]])fill({x0,x1,z0:DRAIN[0],z1:DRAIN[1],y:3.2},{back:.25,sides:false})
  for(const [x0,x1,z,y] of [[-9.1,9.1,21.61,3.19],[-5.1,5.1,-9.39,9.59],[-5.1,5.1,34.02,-.01]])B.quad(M.stone[3],[x0,y-.5,z],[x1,y-.5,z],[x1,y,z],[x0,y,z]) // open edges of the floors
  // Covered drain of the lane: slotted stones, every few metres an iron grating.
  const F=ground(3.2)
  for(const [x0,x1] of [[-9,-1.5],[1.5,9]]){
    B.flat(M.dark,x0,DRAIN[0]-.06,x1,DRAIN[1],3.1);let x=x0,i=0
    while(x<x1-.05){
      const l=Math.min(x1-x,i%5===3?.5:.52+hash(i,x0,5)*.2),z=(DRAIN[0]+DRAIN[1])/2
      if(i%5===3){for(let k=0;k<9;k++)B.box(M.iron,x+.04+k*(l-.08)/8,3.185,z,.022,.022,.3);for(const e of [.05,-.05])B.box(M.iron,x+l/2,3.183,z+Math.sign(e)*.14,l,.024,.024)}
      else if(!later||hash(i,x0,6)>.16)stone(B,M.step[hash(i,x0,7)*M.step.length|0],F,[[x,-DRAIN[1]],[x+l,-DRAIN[1]],[x+l,-DRAIN[0]],[x,-DRAIN[0]]],{gap:.014,bev:.014,front:-.004-hash(i,1,8)*.008,deep:.1,swell:0,round:.04,ta:later?(hash(i,2,8)-.5)*.05:0})
      x+=l;i++
    }
  }
}

// Low stone parapet between two points, seen from both sides.
function parapet(B,M,x0,z0,x1,z1,y,h,seed,later,gaps=()=>false){
  const L=Math.hypot(x1-x0,z1-z0),nx=-(z1-z0)/L,nz=(x1-x0)/L,t=.17,top=a=>h+noise(a*.7,seed)*.03-(later?Math.max(0,noise(a*.5,seed,3)-.25)*h*1.1:0)
  for(const s of [1,-1]){
    const F=s>0?upright(x0+nx*t,z0+nz*t,x1+nx*t,z1+nz*t,y,.03):upright(x1-nx*t,z1-nz*t,x0-nx*t,z0-nz*t,y,.03),f=a=>top(s>0?a:L-a)
    backing(B,M.dark,F,L,f,()=>0);dryWall(B,M.stone,F,L,{seed:seed+(s>0?0:7),kind:'course',top:f,row:.3,cap:s>0?.12:.13,ends:'01',capDeep:s>0?.38:-.2,lost:later?.03:0,rough:.8})
  }
}
// Railing of iron pipe: posts, a thin top rail and lower rails.
function pipes(B,M,x0,z0,x1,z1,y,{top=1,rails=[.5],later,seed=1,step=1.6,r=.021,base=0}={}){
  const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/step)),nx=-(z1-z0)/L,nz=(x1-x0)/L,H=(i,k)=>hash(i,k,seed*17)
  const post=Array.from({length:n+1},(_,i)=>{const k=i/n,l=later?(H(i,1)-.5)*.22:(H(i,1)-.5)*.02,d=later?H(i,2)*.12:0;return{x:x0+(x1-x0)*k,z:z0+(z1-z0)*k,l,h:top-d,gone:later&&H(i,3)<.12}})
  const at=(p,h)=>[p.x+nx*p.l*h,y+h,p.z+nz*p.l*h]
  post.forEach((p,i)=>{
    if(!p.gone){B.rod(M.iron,p.x,y+base-.1,p.z,...at(p,p.h),r*1.15,7);B.box(M.concrete,p.x,y+base+.0,p.z,.12,.05,.12)}
    if(!i)return
    const q=post[i-1];for(const [k,h] of [[0,1],...rails.map((h,j)=>[j+1,h/top])]){
      if(later&&H(i,9+k)<(k?.4:.16)){if(H(i,14+k)<.6){const a=at(q,q.h*h);B.rod(M.iron,...a,a[0]+(p.x-q.x)*.7,y+base+.03,a[2]+(p.z-q.z)*.7+nz*.15,r*.9,6)}continue}
      const a=at(q,q.h*h),b=at(p,p.h*h),m=[(a[0]+b[0])/2,(a[1]+b[1])/2-(later?H(i,20+k)*.05:.004),(a[2]+b[2])/2];B.tube(M.iron,[a,m,b],7,k?r*.8:r)
    }
  })
}

function edges(B,M,ctx){
  const {later}=ctx,o={later}
  // Valley side of the lane: pipe rail on a low parapet in the east, plain pipe rail in the west.
  parapet(B,M,1.62,21.78,9.1,21.78,3.05,.52,101,later);pipes(B,M,1.7,21.72,9,21.72,3.2,{...o,seed:2,rails:[],top:1.02,base:.35,step:1.8})
  pipes(B,M,-9,21.6,-1.36,21.6,3.2,{...o,seed:3,rails:[.36,.68],top:1.03,step:1.52})
  // Ends of the lane.
  parapet(B,M,9.25,21.6,9.25,15.4,3.1,.62,103,later)
  if(!later)parapet(B,M,-9.22,15.4,-9.22,21.6,3.1,.6,104,later);else for(const [a,b] of [[19.2,21.5],[15.3,15.9]])parapet(B,M,-9.22,a,-9.22,b,3.05,.5,105,true)
  // Lookout: nothing but a thin rail towards the valley.
  for(const [a,b,s] of [[-5,-1.08,5],[1.36,5,6]])pipes(B,M,a,-9.46,b,-9.46,9.6,{...o,seed:s,rails:[.52],top:.99,r:.017,step:1.96})
  for(const s of [-1,1])parapet(B,M,s*5.2,-9.55,s*5.2,-16.9,9.5,.42,106+s,later)
  // Forecourt: parapet with a timber rail to the west, kerb to the east.
  parapet(B,M,-7.2,-2.9,-7.2,4.5,6.3,.55,108,later)
  for(let i=0;i<5;i++){const z=-2.7+i*1.75,t=later?(hash(i,1,60)-.5)*.3:0;if(later&&i===3)continue;B.rbox(M.wood,-7.2+t*.4,6.95,z,.09,.85,.09,t*.5,0,-t);if(i<4&&!(later&&i>1))B.rbox(M.wood,-7.2,7.33,z+.875,.07,.09,1.8,later?.03:0,0,0)}
  parapet(B,M,9.22,-2.9,9.22,4.4,6.3,.4,109,later)
  // Foot: parapets around the little square, with the path going on down between them.
  parapet(B,M,-5.2,34,-5.2,28.3,-.1,.46,110,later);parapet(B,M,5.2,34,5.2,28.3,-.1,.46,111,later)
  parapet(B,M,-5.2,34.2,-1.7,34.2,-.1,.5,112,later);parapet(B,M,1.7,34.2,5.2,34.2,-.1,.5,113,later)
  flightOf(B,{...M},{x0:-1.45,x1:1.45,z:40.45,y:-3.2},4,later)
}

const board=(w,h,draw,later)=>label(w,h,(c,W,H)=>{
  draw(c,W,H);if(!later)return
  for(let i=0;i<260;i++){c.fillStyle=`rgba(${96+hash(i,1)*50},${88+hash(i,2)*40},${62+hash(i,3)*30},${.25+hash(i,4)*.6})`;c.beginPath();c.ellipse(hash(i,5)*W,hash(i,6)*H,hash(i,7)**2*W*.13,hash(i,8)**2*H*.07,0,0,7);c.fill()}
},later?0:.22,later?.9:.6)

function furniture(B,M,ctx){
  const {now,later}=ctx
  // Lamp posts: a tarred pole, a bent pipe and an enamel shade. [x, z, foot, lamp height, arm x, arm z, power, tilt in 2126]
  const posts=[[-1.95,27.5,1,4.35,.95,.55,4.5,.1],[2.35,21.98,3,6.7,-1.0,-1.15,3.6,-.16],[-3.1,-6.2,8.5,11.35,1.15,.3,3.4,.12]]
  const heads=[]
  posts.forEach(([x,z,y,h,ax,az,power,tilt],i)=>{
    const t=later?tilt:.012,X=v=>x+(v-y)*t,Z=v=>z+(v-y)*t*.4,top=h+.95
    B.rod(M.wood,X(y-.4),y-.4,Z(y-.4),X(top),top,Z(top),.085,9,.062,true);B.rod(M.iron,X(h-.6),h-.6,Z(h-.6),X(h-.5),h-.5,Z(h-.5),.085,9)
    const a=[X(h),h+.05,Z(h)],e=[a[0]+ax,h+(later?-.15:0),a[2]+az];heads.push([X(top-.12),top-.12,Z(top-.12)])
    B.tube(M.iron,[[a[0],h-.25,a[2]],[a[0]+ax*.25,h+.2,a[2]+az*.25],[a[0]+ax*.7,h+.32,a[2]+az*.7],[e[0],e[1]+.24,e[2]],[e[0],e[1]+.14,e[2]]],7,.018)
    if(later&&i===1)return
    B.lathe(M.enamel,...e,[[.2,-.02],[.19,.02],[.09,.1],[.05,.16],[.001,.17]],16);B.surf(M.inner,16,2,(u,v)=>{const q=u*Math.PI*2,r=[.195,.09,.001][Math.round(v*2)];return[e[0]+Math.cos(q)*r,e[1]+[-.018,.085,.1][Math.round(v*2)],e[2]+Math.sin(q)*r]})
    B.ball(now?M.bulb:M.dead,e[0],e[1]-.005,e[2],.048,.062,.048,10,7)
    if(now)ctx.lamp(e[0],e[1]-.12,e[2],i===1?0xffb36c:0xffc088,power,{dir:[0,-1,0],range:15})
  })
  // Caged wall lamps along flight two, where no post reaches.
  for(const [x,y,z,power] of [[-1.1,7,5.05,1.2],[-1.08,6.1,9.75,1.9]]){B.box(M.iron,x-.1,y,z,.05,.16,.12);B.rod(M.iron,x-.1,y+.04,z,x+.02,y+.04,z,.014,6);B.ball(now?M.bulb:M.dead,x+.03,y-.02,z,.045,.055,.045,9,6);if(!later)for(let k=0;k<3;k++){const a=k*1.05;B.tube(M.iron,Array.from({length:7},(_,j)=>{const e=j/6*Math.PI;return[x+.03+Math.cos(a)*Math.sin(e)*.075,y-.03-Math.cos(e)*.09,z+Math.sin(a)*Math.sin(e)*.075]}),4,.004)}
    if(now)ctx.lamp(x+.25,y-.12,z,0xffc08a,power*.72,{range:9})}
  // Low lights of the tea rows beside flight three, and a caged bulb on the western wall of the forecourt: they lead up to the lookout.
  for(const [x,z,power,color] of [[2.75,-4.3,1.1,0xffb46a],[-2.55,-8.6,.45,0xffb46a],[6.9,-6.6,1.5,0xffc58c],[-7.6,-4.4,1.1,0xffa860]]){
    const y=height(x,z),t=later?(hash(x*10,z*10,3)-.5)*.5:0,X=x+t*1.05
    B.rod(M.wood,x,y-.3,z,X,y+1.05,z,.034,7,.028,true);B.lathe(M.enamel,X,y+1.03,z,[[.13,0],[.115,.025],[.04,.075],[.001,.1]],14);B.disc(M.inner,X,y+1.032,z,.11,12);B.ball(now?M.bulb:M.dead,X,y+.985,z,.03,.04,.03,8,6)
    if(now)ctx.lamp(X,y+.95,z,color,power,{range:9})
  }
  if(now){const x=1.95,y=7.28,z=-2.86;B.box(M.iron,x,y,z,.1,.14,.05);B.rod(M.iron,x,y+.03,z,x,y+.03,z+.1,.012,6);B.ball(M.bulb,x,y-.02,z+.1,.03,.042,.03,8,6);ctx.lamp(x,y-.1,z+.3,0xffbe80,.9,{range:7})}
  {const x=-5.55,y=7.95,z=4.44;B.box(M.iron,x,y,z+.02,.12,.17,.06);B.rod(M.iron,x,y+.04,z,x,y+.04,z-.13,.014,6);B.lathe(M.enamel,x,y+.045,z-.13,[[.12,-.01],[.1,.02],[.035,.06],[.001,.075]],14);B.ball(now?M.bulb:M.dead,x,y-.005,z-.13,.034,.046,.034,9,6);if(now)ctx.lamp(x,y-.1,z-.32,0xffb870,1.5,{range:9})}
  // Overhead line up the hill; in 2126 only the lower span still hangs, broken.
  const sag=(a,b,s,m=9)=>Array.from({length:m},(_,k)=>{k/=m-1;return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k-Math.sin(k*Math.PI)*s,a[2]+(b[2]-a[2])*k]})
  for(const [x,y,z] of heads){B.box(M.wood,x,y,z,.7,.07,.07);for(const s of [-1,1])B.rod(M.inner,x+s*.29,y+.03,z,x+s*.29,y+.13,z,.024,7)}
  for(const s of [-.29,.29]){
    const p=(h,d=0)=>[h[0]+s,h[1]+.12-d,h[2]]
    if(now){B.tube(M.cable,sag(p(heads[0]),p(heads[1]),.32),4,.009);B.tube(M.cable,sag([-10,.8+s,46],p(heads[0]),.5),4,.009);B.tube(M.cable,sag(p(heads[1]),[9.05,8.55+s*.3,14.2],.3),4,.009);B.tube(M.cable,sag([9.05,8.7+s*.3,4.8],p(heads[2]),.45,13),4,.009)}
    else B.tube(M.cable,[p(heads[0]),[heads[0][0]+s+.12,2.9,27.1],[heads[0][0]+s*1.4,1.15,26.9],[heads[0][0]-.8+s,1.12,26.5]],4,.009)
  }
  // Water pipe on brackets along flight one, climbing on the wall of the lane.
  const wx=-1.17;if(now||later){const p=[[wx,.35,28.12],[wx,.62,27.6]];for(let i=1;i<=6;i++)p.push([wx,.62+i*.5,27.6-i]);B.tube(M.iron,p,7,.019);for(let i=0;i<6;i++)if(!later||i%3)B.box(M.concrete,wx-.03,.62+i*.5+.1,27.4-i,.07,.05,.04)}
  B.tube(M.iron,[[-2.05,3.2,14.86],[-2.05,5.3,14.84],[-1.8,5.55,14.8],[-1.66,5.6,14.78]],7,.024);B.box(M.iron,-2.05,4.45,14.86,.16,.22,.09)
  for(const [x,y,z] of [[-7.6,4.2,14.88],[-3.6,4,14.88],[-8.3,6.9,14.55],[4.2,.45,27.9],[-3.4,1.5,25.85],[6,6.85,-3.1]]){if(later&&x<-7)continue;B.rod(M.concrete,x,y,z-.1,x,y-.02,z+.13,.05,9,.05,true);B.rod(M.dark,x,y-.02,z+.131,x,y-.021,z+.134,.036,9,.036,true)}

  // Stones that surface between the tea rows.
  for(let i=0;i<34;i++){const s=hash(i,1,130)<.5?-1:1,x=s*(2.3+hash(i,2,130)*8),z=i%2?mixz(-8.9,-3.7,hash(i,3,130)):mixz(22.3,27.2,hash(i,3,130)),r=.09+hash(i,4,130)**2.5*.38;boulder(B,M.rock,x,height(x,z)+r*.12,z,r,400+i,.6)}

  // Stone bench: two blocks and a long slab, top at y 3.6.
  {const x=cat.x,z=cat.z,F={...ground(3.6)},m=M.pale;for(const s of [-1,1])stone(B,m[1],F,[[x+s*.48-.13,-z-.17],[x+s*.48+.13,-z-.17],[x+s*.48+.13,-z+.17],[x+s*.48-.13,-z+.17]],{front:-.12,deep:.36,bev:.025,gap:.003})
    stone(B,m[0],F,[[x-.76,-z-.23],[x,-z-.245],[x+.74,-z-.22],[x+.77,-z+.2],[x-.74,-z+.22]],{front:0,deep:.13,bev:.03,gap:.002,swell:0,round:.03});ctx.obstacles.push([x-.76,z-.24,x+.77,z+.24,3.2,3.6])}

  // Bus stop at the foot: a round plate and a small timetable on one pole.
  {const x=3.05,z=28.16,t=later?-.2:0,at=(h,d=0)=>[x+h*t*.6+d,h,z+.03+Math.abs(t)*h*.1],tone=c=>later?'#8f8468':c
    B.rod(M.iron,x,0,z,...at(2.62),.026,8);B.lathe(M.concrete,x,-.01,z,[[.2,0],[.19,.07],[.03,.1]],12)
    const plate=board(384,384,(c,W,H)=>{c.fillStyle=tone('#d8d3c2');c.fillRect(0,0,W,H);c.fillStyle=later?'#6d6b52':'#2f5d55';c.fillRect(0,0,W,96);c.fillRect(0,H-70,W,70);drawText(c,'山線公車',W/2,50,58,'#ece7d6');drawText(c,'候雨坡',W/2,196,112,'#2b2f2d',{weight:800});drawText(c,'往 海口・山頂',W/2,H-35,40,'#ece7d6')},later)
    const [px,py,pz]=at(2.32).map((v,i)=>i===2?v+.04:v);B.rbox(M.iron,px,py,pz,.5,.5,.022,0,0,-t*.6);const q=(m,y,w,h)=>{const [a,b,c0]=at(y),c=c0+.04,k=-t*.6,C=Math.cos(k),S=Math.sin(k),P=(u,v)=>[a+u*C-v*S,b+u*S+v*C,c+.013+(m===plate?0:.012)];B.quad(m,P(-w/2,-h/2),P(w/2,-h/2),P(w/2,h/2),P(-w/2,h/2))}
    q(plate,2.32,.47,.47)
    const table=board(256,340,(c,W,H)=>{c.fillStyle=tone('#e4dfcf');c.fillRect(0,0,W,H);drawText(c,'時刻表',W/2,34,36,'#31403c');c.fillStyle='#6f7a72';for(let i=0;i<8;i++)c.fillRect(20,64+i*32,W-40,2);['06:20','07:10','08:40','10:30','13:15','16:05','18:30'].forEach((s,i)=>drawText(c,s,W*.3,81+i*32,24,'#3a3f3c',{weight:500}));['平日','平日','每日','每日','每日','每日','末班'].forEach((s,i)=>drawText(c,s,W*.72,81+i*32,22,'#3a3f3c',{weight:500}))},later)
    const [bx,by,bz]=at(1.45);B.rbox(M.iron,bx,by,bz+.052,.29,.38,.018,0,0,-t*.6);q(table,1.45,.26,.35);ctx.obstacles.push([x-.07,z-.1,x+.07,z+.07,0,2.6])}

  // Hand-painted boards that show the way to 候雨茶屋.
  const paintSign=(W,H,draw)=>board(W,H,(c)=>{const g=['#6b4d33','#644830','#70523a'];for(let i=0;i<3;i++){c.fillStyle=later?'#847963':g[i];c.fillRect(0,H*i/3,W,H/3+1)}for(let i=0;i<150;i++){c.fillStyle=`rgba(30,18,8,${hash(i,1)*.22})`;c.fillRect(hash(i,2)*W,hash(i,3)*H,hash(i,4)*W*.5,1.5)}draw(c,later?'#c9c0a4':'#efe6cd')},later)
  const brush={font:'"DFKai-SB","BiauKai","KaiTi","Microsoft JhengHei",serif',weight:700}
  const arrow=(c,x,y,s,dx,dy,col)=>{c.strokeStyle=col;c.lineWidth=s*.17;c.lineCap='round';c.beginPath();c.moveTo(x-dx*s,y-dy*s);c.lineTo(x+dx*s,y+dy*s);c.moveTo(x+dx*s*.2-dy*s*.55,y+dy*s*.2+dx*s*.55);c.lineTo(x+dx*s,y+dy*s);c.lineTo(x+dx*s*.2+dy*s*.55,y+dy*s*.2-dx*s*.55);c.stroke()}
  const big=paintSign(640,240,(c,k)=>{drawText(c,'候雨茶屋',272,98,112,k,brush);drawText(c,'沿石階上，穿過屋下即到',272,192,42,k,{...brush,weight:500});arrow(c,574,118,46,0,-1,k)})
  const small=paintSign(420,130,(c,k)=>{drawText(c,'茶屋由此上',180,66,64,k,brush);arrow(c,374,66,30,0,-1,k)})
  const plank=(m,x,y,z,w,h,ry,rz)=>{const C=Math.cos(ry),S=Math.sin(ry),c=Math.cos(rz),s=Math.sin(rz),P=(u,v)=>{const a=u*c-v*s,b=u*s+v*c;return[x+a*C+.021*S,y+b,z-a*S+.021*C]};B.rbox(M.wood,x,y,z,w+.03,h+.03,.034,0,ry,rz);B.quad(m,P(-w/2,-h/2),P(w/2,-h/2),P(w/2,h/2),P(-w/2,h/2))}
  {const x=-1.95,z=28.24,t=later?.13:0;for(const s of [-.42,.42])B.rod(M.wood,x+s,-.1,z-.05-(s+.42)*.12,x+s+t*.5,1.72-s*t,z-.05-(s+.42)*.12,.034,7,.03,true);plank(big,x+t*.4,1.36,z,1.12,.42,.12,later?-.13:.015);ctx.obstacles.push([x-.6,z-.14,x+.6,z+.06,0,1.7])}
  plank(small,-2.72,5.02,14.99,.84,.26,0,later?-.34:-.03)
}

// Concrete well ring that once drained the hillside: a lid in the wood above the lane in 2026, a leaning shaft without its upper rings after the slide.
function drainageWell(B,M,later){
  const {x,r,y}=well,z=well.z+(later?well.slid:0),e=new T.Euler(later?.07:.02,0,later?-.06:0),v=new T.Vector3(),top=y+.32,at=(a,q,h)=>{v.set(Math.cos(a)*q,h,Math.sin(a)*q).applyEuler(e);return[x+v.x,top+v.y,z+v.z]}
  const n=40,first=later?2:0,rings=later?7:1,gone=(a,i)=>later&&i===first&&Math.abs(Math.sin(a*.5+.35))<.2
  for(let i=first;i<rings;i++){
    const h1=-i*.92-(i?.012:0),h0=-(i+1)*.92+.012
    for(let k=0;k<n;k++){
      const a=k/n*Math.PI*2,b=(k+1)/n*Math.PI*2,c=(a+b)/2,cut=gone(c,i)?.3+hash(k,1,50)*.3:0,H=h1-cut,R=r-(i%2)*.012,I=r-.17,m=later?(hash(k>>2,i,51)<.35?M.pale[2]:M.concrete):M.concrete
      B.quad(m,at(b,R,h0),at(a,R,h0),at(a,R,H),at(b,R,H));B.quad(M.concrete,at(a,I,h0-.3),at(b,I,h0-.3),at(b,I,H),at(a,I,H));B.quad(M.pale[1],at(b,R,H),at(a,R,H),at(a,I,H),at(b,I,H))
      if(cut&&k%2)B.rod(M.iron,...at(c,r-.08,H-.05),...at(c+.03,r-.1+hash(k,3,50)*.1,H+.12+hash(k,2,50)*.2),.007,5)
    }
  }
  if(later){B.fan(M.dark,Array.from({length:n},(_,k)=>at(-k/n*Math.PI*2,r-.17,-3.2)));for(let k=0;k<5;k++){const h=-2-k*.24,a=2.5;B.tube(M.iron,[at(a-.1,r-.17,h),at(a-.1,r-.3,h),at(a+.1,r-.3,h),at(a+.1,r-.17,h)],5,.011)}}
  else{B.fan(M.iron,Array.from({length:n},(_,k)=>at(-k/n*Math.PI*2,r-.1,.012)));for(let k=0;k<11;k++){const u=-1.5+k*.3,w=Math.sqrt(Math.max(0,1.62**2-u*u));B.box(M.iron,x+u,top+.035,z,.04,.03,w*2)}}
}
