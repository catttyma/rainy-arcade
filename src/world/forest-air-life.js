// Animals. 2026: moths at the platform lamp. 2126: squirrels, small birds, butterflies, dragonflies over the brook.
import * as T from 'three/webgpu'
import {attribute} from 'three/tsl'
import {random} from '../kit.js'
import {dragonflies,flight} from './dragonfly.js'
import {car,deck,giant,lamps,platform,station} from './forest-plan.js'
import {height} from './forest-terrain-hill.js'
import {Mesher,lerp,noise,smooth,white} from './nature-parts.js'

const P=new T.Vector3(),Q=new T.Quaternion(),S=new T.Vector3(),E=new T.Euler(0,0,0,'YXZ'),M=new T.Matrix4()
const pose=(m,i,x,y,z,yaw,pitch,roll,s,sx=s)=>{P.set(x,y,z);E.set(pitch,yaw,roll);S.set(sx,s,s);m.setMatrixAt(i,M.compose(P,Q.setFromEuler(E),S))}
function herd(ctx,geo,mat,n,colors){const m=new T.InstancedMesh(geo,mat,n),c=new Float32Array(n*3).fill(1);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.castShadow=false;m.receiveShadow=true;m.frustumCulled=false;m.userData.noReflect=true
  if(colors)for(let i=0;i<n;i++)c.set(colors(i),i*3);m.instanceColor=new T.InstancedBufferAttribute(c,3);for(let i=0;i<n;i++)pose(m,i,0,-50,0,0,0,0,0);ctx.scene.add(m);return m}
const solid={flute:0,solid:true},flat=c=>()=>[...c,0]
const poly=l=>{const m=new Mesher();for(const [p,c] of l){const b=m.count;for(const q of p)m.v(q[0],q[2]||0,q[1],0,1,0,...white,...c,0);for(let i=1;i<p.length-1;i++)m.i.push(b,b+i,b+i+1)}return m.geometry()}
const insect=()=>poly([[[[0,-.004],[.018,-.030],[.040,-.034],[.044,-.016],[.030,0],[.036,.020],[.020,.032],[0,.012]],[1,1,1]]])
// Wing along +X, leading edge to -Z, one unit long.
const wing=()=>poly([[[[0,-.16],[.45,-.24],[1,-.02],[.72,.12],[.4,.2],[0,.2]],[.16,.17,.10]]])
function bird(){ // facing -Z, feet at the origin, 13 cm: olive back, pale belly, dark cap, white ring round the eye
  const m=new Mesher(),c=(t,w,x,y)=>y>.098?[.20,.21,.08,0]:y>.062?[.23,.26,.09,0]:[.60,.57,.42,0]
  m.tube([[0,.036,.115,.005],[0,.044,.065,.010],[0,.050,.036,.024],[0,.062,.004,.036],[0,.080,-.020,.034],[0,.099,-.032,.024],[0,.114,-.036,.020],[0,.128,-.031,.005]],8,c,solid)
  m.tube([[0,.107,-.052,.005],[0,.104,-.070,.001]],4,flat([.05,.05,.05]),solid)
  for(const s of[-1,1]){m.tube([[s*.010,.042,0,.003],[s*.011,0,-.003,.0022]],3,flat([.10,.08,.06]),solid);m.tube([[s*.022,.082,-.012,.009],[s*.030,.064,.028,.010],[s*.012,.048,.088,.002]],5,flat([.15,.17,.06]),solid);m.tube([[s*.016,.113,-.046,.0055],[s*.0195,.113,-.047,.004]],6,flat([.9,.88,.8]),solid);m.tube([[s*.0185,.113,-.047,.0034],[s*.022,.113,-.048,.0015]],5,flat([.01,.01,.01]),solid)}
  return m.geometry()}
function squirrel(){ // red-bellied, 22 cm without the tail, sitting low, facing -Z
  const m=new Mesher(),c=(t,w,x,y)=>y<.045?[.34,.13,.05,0]:[.125,.105,.062,0],dark=flat([.11,.092,.055])
  m.tube([[0,.05,.105,.012],[0,.055,.085,.036],[0,.062,.04,.050],[0,.066,-.02,.044],[0,.080,-.065,.034],[0,.098,-.092,.028],[0,.104,-.118,.026],[0,.098,-.142,.014],[0,.094,-.152,.004]],10,c,solid)
  for(const s of[-1,1]){m.tube([[s*.016,.122,-.100,.010],[s*.021,.140,-.097,.002]],5,dark,solid);m.tube([[s*.024,.108,-.124,.0045],[s*.028,.109,-.125,.001]],5,flat([.01,.01,.01]),solid)
    m.tube([[s*.034,.055,.060,.026],[s*.042,.022,.050,.014],[s*.040,.004,.020,.007]],6,dark,solid);m.tube([[s*.026,.058,-.045,.014],[s*.030,.022,-.060,.008],[s*.027,.003,-.078,.005]],5,dark,solid)}
  return m.geometry()}
function tail(){const m=new Mesher();m.tube([[0,0,0,.010],[0,.012,.04,.024],[0,.035,.085,.030],[0,.07,.125,.032],[0,.11,.15,.027],[0,.145,.158,.010]],8,(t,w)=>[lerp(.13,.20,t),lerp(.105,.165,t),lerp(.06,.10,t),0],{flute:.05,solid:true});return m.geometry()}

export function life(ctx){
  const r=random(515),R=(a,b)=>a+(b-a)*r(),{shared}=ctx,mat=new T.MeshStandardNodeMaterial({roughness:.8,side:T.DoubleSide});mat.colorNode=attribute('tint','vec4').rgb
  if(ctx.now){
    const [lx,ly,lz]=lamps[1],n=4,w=herd(ctx,insect(),mat,n*2,()=>[.5,.44,.34]),ph=Array.from({length:n},()=>R(0,40))
    ctx.update(t=>{for(let i=0;i<n;i++){const q=t*.5+ph[i],d=.34+.14*Math.sin(q*.7+i),a=q*1.7+1.3*Math.sin(q*.9),y=ly+.05+.2*Math.sin(q*1.3+i*2),f=.3+.7*Math.abs(Math.sin(t*8+i));for(const s of[-1,1])pose(w,i*2+(s+1)/2,lx+Math.cos(a)*d,y,lz+Math.sin(a)*d,-a,0,s*f,.7,s*.7)}w.instanceMatrix.needsUpdate=true})
    return
  }
  // --- squirrels: dash, stop, look, flick the tail; off when somebody comes near
  const rail=(deck.y??4.8)+1.07,ways=[[[-2.6,rail,-14.35],[.4,rail,-14.35],[2.6,rail,-14.35],[5.6,rail,-14.35],[4.2,rail,-14.35],[-1.2,rail,-14.35]],[[car.x0+.6,car.roof+.12,1.8],[-2.6,car.roof+.12,1.75],[.2,car.roof+.12,1.9],[2.5,car.roof+.12,1.8],[-1.2,car.roof+.12,1.7]]]
  const sq=ways.map((w,i)=>({w,a:0,b:0,k:1,wait:2+i*2.3,yaw:1.57})),hull=herd(ctx,squirrel(),mat,2),fan=herd(ctx,tail(),mat,2)
  // --- birds
  const eaves=station.eaves+.12,seats=[[-4.6,rail,-14.35],[8.6,rail,-14.35],[11.4,rail,-14.35],[-11,3.47,-6.45],[-4,3.47,-6.45],[3,3.47,-6.45],[9,3.47,-6.45]],birds=[0,1,2,3].map(i=>({at:i*2%7,to:i*2%7,k:1,wait:R(2,8),yaw:0})),sit=herd(ctx,bird(),mat,4),flap=herd(ctx,wing(),mat,8)
  const glades=[[-6,1,12],[3.5,.9,14.5],[-11,1.6,7.7],[6,5.7,-15.6],[-3,3.3,-7.6],[1,1.6,8.8]],bf=herd(ctx,insect(),mat,12,i=>[[.93,.90,.76],[.10,.32,.62],[.95,.55,.08],[.93,.90,.76],[.10,.32,.62],[.95,.80,.25]][i>>1])
  const spots=[[-13.4,.2,8.6],[-11.2,.1,13],[-15.4,.3,5.4]],flies=dragonflies(ctx,[[.10,.30,.62],[.75,.07,.03],[.10,.42,.30]])
  const shy=(w,a,d)=>w&&Math.hypot(w.x-a[0],w.z-a[2])<d&&Math.abs(w.y+1.5-a[1])<2.6
  ctx.update((t,dt)=>{
    const w=shared.walker
    sq.forEach((q,i)=>{const a=q.w[q.a],b=q.w[q.b]
      if(q.k>=1){q.a=q.b;q.wait-=dt;if(q.wait<0||shy(w,q.w[q.a],2.6)){let to=(q.a+1+((t*7|0)%(q.w.length-1)))%q.w.length;if(w){let far=-1;if(shy(w,q.w[q.a],2.6))q.w.forEach((p,j)=>{const d=Math.hypot(w.x-p[0],w.z-p[2]);if(j!==q.a&&d>far){far=d;to=j}})}q.b=to;q.k=0;q.wait=3+((t*13+i*5)%6)}}
      const c=q.w[q.a],e=q.w[q.b],l=Math.abs(e[0]-c[0]);let x=c[0],y=c[1],z=c[2],pitch=0,up=.05*Math.max(0,Math.sin(t*.9+i*3))
      if(q.k<1){q.k=Math.min(1,q.k+dt*2.1/Math.max(.6,l));const u=smooth(0,1,q.k)*.35+q.k*.65,n=Math.max(1,Math.round(l/.42)),h=(u*n)%1;x=lerp(c[0],e[0],u);z=lerp(c[2],e[2],u);y=c[1]+.075*Math.sin(h*Math.PI);pitch=.34*Math.cos(h*Math.PI);up=-.5;const to=e[0]>c[0]?-1.57:1.57,d=((to-q.yaw+9.4248)%6.2832)-3.1416;q.yaw+=d*Math.min(1,dt*12)}
      else pitch=.22*smooth(.2,.9,Math.sin(t*.5+i*2))
      pose(hull,i,x,y,z,q.yaw,pitch,0,1);const s=Math.sin(q.yaw),k=Math.cos(q.yaw);pose(fan,i,x+s*.095,y+.05-pitch*.09,z+k*.095,q.yaw,-up+pitch+.14*Math.sin(t*7)*smooth(.75,1,Math.sin(t*.8+i*2)),0,1.1)})
    hull.instanceMatrix.needsUpdate=fan.instanceMatrix.needsUpdate=true
    birds.forEach((b,i)=>{const near=shy(w,seats[b.at],2.8)
      if(b.k>=1){b.at=b.to;b.wait-=dt;if(near||b.wait<0){const free=seats.map((_,j)=>j).filter(j=>!birds.some(q=>q.to===j)&&!shy(w,seats[j],3));if(free.length){b.to=free[(t*7+i*3|0)%free.length];b.k=0}b.wait=4+((t*13+i*5)%8)}}
      const a=seats[b.at],c=seats[b.to]
      if(b.k<1){const l=Math.hypot(c[0]-a[0],c[2]-a[2]);b.k=Math.min(1,b.k+dt*4.2/Math.max(3,l));const e=smooth(0,1,b.k),x=lerp(a[0],c[0],e),z=lerp(a[2],c[2],e)+Math.sin(e*Math.PI)*.8,y=lerp(a[1],c[1],e)+Math.sin(e*Math.PI)*(.5+l*.08);b.yaw=Math.atan2(a[0]-c[0],a[2]-c[2]);pose(sit,i,x,y,z,b.yaw,-.4*Math.cos(e*Math.PI),0,1);for(const s of[-1,1])pose(flap,i*2+(s+1)/2,x,y+.08,z,b.yaw,0,s*.9*Math.sin(t*30+i),.11,s*.11)}
      else{pose(sit,i,c[0],c[1]+.01*Math.max(0,Math.sin(t*2.3+i*2))**8,c[2],b.yaw+.8*Math.sin(Math.floor(t*.4+i*.37)*2.1+i)*smooth(0,.12,(t*.4+i*.37)%1),.14*smooth(.8,1,Math.sin(t*.7+i*2)),0,1);for(let k=0;k<2;k++)pose(flap,i*2+k,0,-50,0,0,0,0,0)}})
    sit.instanceMatrix.needsUpdate=flap.instanceMatrix.needsUpdate=true
    for(let i=0;i<6;i++){const c=glades[i],q=t*.3+i*7,x=c[0]+1.1*Math.sin(q)+.35*Math.sin(q*3.1),z=c[2]+.6*Math.cos(q*.8)+.25*Math.sin(q*2.7),y=c[1]+.25*Math.sin(q*1.7)+.06*Math.sin(t*4.1+i),yaw=Math.atan2(-Math.cos(q),.6*Math.sin(q*.8)),f=.35+.85*Math.abs(Math.sin(t*4.6+i*2));for(const s of[-1,1])pose(bf,i*2+(s+1)/2,x,y,z,yaw,0,s*f,1.05,s*1.05)}
    bf.instanceMatrix.needsUpdate=true
    for(let i=0;i<3;i++){const f=flight(noise,i,t,spots[i],[1.4,.4,1.4],2.4+i*.2);flies.set(i,f.x,f.y,f.z,f.yaw,f.pitch,f.roll,t,1.2,f.effort)}flies.flush()
  })
}
