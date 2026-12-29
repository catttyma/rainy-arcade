// OWNER: roofs-living. What moves in the air: the pigeons of the loft, seeds and low haze of the morning.
// 2026 they sleep; one walks out when the hatch opens, and if the flag then goes up a few fly one round. 2126 the flock circles over the
// loft; the flag brings it lower, others peck about on the roof and flutter up when somebody comes close.
import {Fn,float,fract,length,mix,positionGeometry,sin,smoothstep,uv,vec3,vec4,attribute,floor,max} from 'three/tsl'
import {random} from '../kit.js'
import {gustAt,windDir} from '../engine/wind.js'
import {glowAt} from '../engine/shared.js'
import {loft} from './roofs-plan.js'
import {air,airGlow,clock,eye,facing,fogBodies,quads} from './tea-air-kit.js'
import {clip,lerp,smooth,tau} from './nature-parts.js'
import {pigeons} from './roofs-air-birds.js'

const step=(a,b,d)=>a+Math.max(-d,Math.min(d,b-a)),PI=Math.PI
export async function build(ctx){ctx.now?night(ctx):(morning(ctx),drift(ctx))}

// Wing beat: strong strokes with short glides between them. The hand lags behind the arm and folds on the way up.
const beat=(t,k,p,glide)=>{const f=t*tau*k+p,s=Math.sin(f);return[lerp(.20,.10+.72*s,glide),lerp(.06,-.12+.62*Math.sin(f-1.15),glide),lerp(.15,.30+.45*Math.max(0,Math.cos(f)),glide)]}
// Short flight between two places: up, over, down with raised body.
function hop(birds,i,a,b,k,t){
  const e=smooth(0,1,k),d=Math.hypot(b[0]-a[0],b[2]-a[2]),h=Math.sin(k*PI)*Math.min(1.1,.18+d*.22),yaw=Math.atan2(a[0]-b[0],a[2]-b[2]),w=beat(t,6.2,i*2,1)
  birds.fly.set(i,lerp(a[0],b[0],e),lerp(a[1],b[1],e)+h+.10,lerp(a[2],b[2],e),yaw,.25+.55*smooth(.6,1,k),0,...w)
}
// Loose ring over the loft; q runs along it.
const O=[(loft.x0+loft.x1)/2,0,(loft.z0+loft.z1)/2]
const ring=(b,q,rad,high)=>{const a=q+b.a,r=rad+b.r+.8*Math.sin(q*.7+b.p);return[O[0]-1+Math.cos(a)*r,high+b.h+.55*Math.sin(a*2+b.p*.3)+.35*Math.sin(q*1.3+b.p),O[2]+Math.sin(a)*r*.86]}
function soar(birds,i,b,q,rad,high,t,near=null){
  const p=ring(b,q,rad,high),n=ring(b,q+.02,rad,high);let yaw=Math.atan2(p[0]-n[0],p[2]-n[2]),y=p[1]
  const c=clip(Math.atan2(n[1]-p[1],Math.hypot(n[0]-p[0],n[2]-p[2])),-.4,.4),w=beat(t,b.w,b.p*5,smooth(-.5,.1,Math.sin(t*.8+b.p*2)+c*2))
  if(near){const [x,Y,z,k]=near;p[0]=lerp(x,p[0],k);y=lerp(Y,y,k);p[2]=lerp(z,p[2],k)}
  birds.fly.set(i,p[0],y,p[2],yaw,c,-.34,...w)
}
const crew=(n,r)=>Array.from({length:n},()=>({a:(r()-.5)*1.25,r:(r()-.5)*3.4,h:(r()-.5)*1.5,p:r()*9,w:3.5+r()*.6}))
// Small life of a standing bird: head turns in quick little moves and rests between them.
const look=(t,i)=>{const s=t*.42+i*1.37,n=Math.floor(s),v=k=>Math.sin(k*12.9+i*4.1)*1.15;return lerp(v(n-1),v(n),smooth(0,.09,s-n))}

function night(ctx){
  const r=random(77),{shared}=ctx,F=5,beds=[[7.6,1.35,4],[8.35,1.35,4],[8.75,1.35,4],[10.3,1.35,4],[7.9,1.9,4],[9.3,1.9,4],[9.7,1.9,4],[11.15,1.6,5],[11.15,1.6,5.45]],birds=pigeons(ctx,{stand:beds.length,fly:F+1}),flock=crew(F,r)
  const W=2,gate=[9.4,1.21,7.36],end=[9.55,1.21,7.82];let out=0,round=99,was=0
  ctx.update((t,dt)=>{
    const open=shared.loftOpen??0,flag=shared.flag??0,go=open>.9||round<16
    if(flag>.5&&was<=.5&&open>.9)round=0;was=flag;round+=dt
    out=step(out,go?1:0,dt/7)                                     // .0-.2 flutter to the hatch, then on foot to the edge of the board
    beds.forEach((p,i)=>{
      const yaw=i<7?PI:PI/2,awake=smooth(.1,.9,open)
      if(i<F&&i!==W&&round<16){const u=round-i*.35,k=smooth(0,2.6,u)*smooth(15.6,12.6,round);if(k>0){birds.stand.hide(i);const from=round<8?gate:[...gate];soar(birds,i,flock[i],.55*round+1.2,8.5,6.6,t,[...from,k]);return}}
      if(i<F&&i!==W)birds.fly.hide(i)
      if(i===W){
        if(out>0&&out<.2){birds.stand.hide(i);hop(birds,F,p,gate,out/.2,t);return}
        birds.fly.hide(F)
        if(out>=.2){const k=smooth(.24,.8,out),walk=out>.24&&out<.8,g=t*2.6,f=g-Math.floor(g);birds.stand.set(i,lerp(gate[0],end[0],k),gate[1],lerp(gate[2],end[2],k),PI+(go?0:PI)*(walk?1:0)+(walk?0:.25*Math.sin(t*.3)),0,walk?.05*Math.sin(g*PI):0,walk?lerp(1,-.6,f<.8?f/.8:0)+(f>=.8?-.6+1.6*(f-.8)/.2-1:0):0,walk?0:look(t,i),0);return}
      }
      const stir=Math.max(awake*.75,i%4===1?smooth(.93,1,Math.sin(t*.21+i*2)):0)
      birds.stand.set(i,p[0],p[1],p[2],yaw+Math.sin(i*7)*.25,-.10*(1-stir),0,0,look(t,i)*stir*.8,1-stir)
    })
    birds.stand.flush();birds.fly.flush()
  })
}
function morning(ctx){
  const r=random(78),{shared}=ctx,N=24,flock=crew(N,r),y=.27
  // Standing birds: home, refuge on the ridge, kind (0 only looks about, 1 pecks).
  const sit=[[[7.4,3.87,5.4],0],[[8.5,3.87,5.4],0],[[8.75,3.87,5.4],0],[[10.9,3.87,5.4],0],[[8.9,1.21,7.7],0],[[10.4,1.21,7.75],0],[[7.1,y,10.6],1],[[8.0,y,9.4],1],[[6.2,y,9.0],1],[[7.7,y,11.3],1]].map(([home,pecks],i)=>({home,pecks,refuge:[9.3+i*.27,3.87,5.4],k:0,to:0,rest:0,yaw:r()*tau,x:home[0],z:home[2]}))
  const birds=pigeons(ctx,{stand:sit.length,fly:N+sit.length});let q=0,low=0
  ctx.update((t,dt)=>{
    const w=shared.walker;low=step(low,shared.flag??0,dt/5);const e=smooth(0,1,low);q+=dt*lerp(.46,.60,e)
    for(let i=0;i<N;i++)soar(birds,i,flock[i],q+(i%3?0:PI*.18),lerp(11.5,8.2,e),lerp(10.6,6.9,e),t)
    sit.forEach((b,i)=>{
      const near=w&&Math.abs(w.y-b.home[1])<2&&Math.hypot(w.x-b.x,w.z-b.z)<(b.pecks?2.3:1.5);if(near&&b.home[1]<3){b.to=1;b.rest=9}
      b.rest-=dt;if(b.rest<0&&w&&Math.hypot(w.x-b.home[0],w.z-b.home[2])>3.2)b.to=0
      const old=b.k;b.k=step(b.k,b.to,dt/1.5);const from=[b.x,b.home[1],b.z]
      if(b.k>0&&b.k<1){birds.stand.hide(i);b.to>=b.k&&b.to?hop(birds,N+i,from,b.refuge,b.k,t):hop(birds,N+i,b.refuge,from,1-b.k,t);return}
      if(old!==b.k)birds.fly.hide(N+i);else birds.fly.hide(N+i)
      if(b.k>=1){birds.stand.set(i,...b.refuge,PI+Math.sin(i*5)*.5,0,0,0,look(t,i),0);return}
      let bob=0,tilt=0,turn=look(t,i)
      if(b.pecks){ // a few steps, some pecks, a look round
        const c=t*.16+i*.37,n=Math.floor(c),u=c-n;if(u<.3){const d=dt*.17;b.goal??=0;if(b.n!==n){b.n=n;const back=Math.atan2(b.x-b.home[0],b.z-b.home[2]);b.goal=back+Math.sin(n*7.3+i)*1.2}
          const a=Math.atan2(Math.sin(b.goal-b.yaw),Math.cos(b.goal-b.yaw));b.yaw+=clip(a,-3*dt,3*dt);b.x-=Math.sin(b.yaw)*d;b.z-=Math.cos(b.yaw)*d;const g=t*2.7,f=g-Math.floor(g);bob=f<.75?lerp(1,-.8,f/.75):lerp(-.8,1,(f-.75)/.25);turn=0}
        else if(u<.72){const g=(u-.3)/.42*3,f=g-Math.floor(g),d=smooth(.1,.3,f)*smooth(.62,.42,f);bob=1+d*.78;tilt=-.42*d;turn=0}
      }
      birds.stand.set(i,b.x,b.home[1],b.z,b.pecks?b.yaw:PI+Math.sin(i*5)*.6,tilt,0,bob,turn,0)
    })
    birds.stand.flush();birds.fly.flush()
  })
}
// Seeds of the meadow, a hand apart from each other at the least and never smaller than a pixel and a half; haze between the houses.
function drift(ctx){
  const {time,pixel}=clock(ctx),R=random(31),n=70,s=new Float32Array(n*4);for(let i=0;i<n*4;i++)s[i]=R()
  const a=attribute('seed','vec4'),m=air(),K=float().toVarying('vSeedK'),C=vec3().toVarying('vSeedC')
  m.positionNode=Fn(()=>{
    const life=time.mul(.024).add(a.w).toVar(),u=fract(life),o=floor(life),x=fract(a.x.add(o.mul(.37))).mul(34).sub(17),z=fract(a.y.add(o.mul(.61))).mul(44).sub(22)
    const go=u.sub(.5).mul(15),p=vec3(x.add(go.mul(windDir[0])).add(sin(time.mul(.5).add(a.z.mul(9))).mul(.4)),a.z.mul(5.5).add(.7).add(u.mul(1.6)).add(sin(time.mul(.37).add(a.x.mul(20))).mul(.35)),z.add(go.mul(windDir[1])).add(sin(time.mul(.43).add(a.y.mul(9))).mul(.4))).toVar()
    p.y.addAssign(gustAt(p).mul(.25));const {d,right,up}=facing(p),real=float(.014),w=max(real,d.mul(pixel).mul(1.6));K.assign(real.div(w).mul(smoothstep(0,.12,u)).mul(smoothstep(1,.88,u)).mul(smoothstep(.7,1.8,d)).mul(smoothstep(30,18,d)));C.assign(p)
    return p.add(right.mul(positionGeometry.x).mul(w).mul(2)).add(up.mul(positionGeometry.y).mul(w).mul(2))
  })()
  m.colorNode=Fn(()=>{const r=length(uv().mul(2).sub(1));return airGlow('later',C,.9,.5).mul(smoothstep(1,.2,r)).mul(K).mul(.8)})();m.opacityNode=float(0);ctx.scene.add(quads(n,{seed:s},m,9))
  fogBodies(ctx,{time},[[-14,-7.5,-10],[2,-7,-9.6],[13,-7,-6],[15,-8,10],[-4,-8,-24],[14,-8,-24]].map(([x,y,z],i)=>({x,y,z,w:15,h:5,vx:.10,vz:.03,life:50+i*7,k:.5})),{seed:9,amb:1.2,ray:.35,keep:()=>float(1),near:[4,9]})
}
