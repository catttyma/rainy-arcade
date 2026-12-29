// 2026: rain water on its way down. Gutters beside the flights and along the lane, films over some steps and wall faces.
import {Fn,abs,cameraPosition,clamp,dot,float,length,normalWorldGeometry,normalize,positionWorld,pow,reflect,smoothstep,vec2,vec3} from 'three/tsl'
import {random} from '../kit.js'
import {glowAt,reflectionAt} from '../engine/shared.js'
import {air} from './tea-air-kit.js'
import {Ribbons,flowAt,flowNoise,infoAt,relief} from './tea-water-kit.js'
import {area,house,stairs} from './tea-plan.js'

export function water(ctx,{time}){
  const B=new Ribbons(),R=random(341),ways=Object.values(stairs)
  const ground=relief(ctx.root,{a0:-9,a1:9,b0:-9.6,b1:28.2,floor:-1,cell:.05,limit:(x,z)=>{const s=ways.find(s=>z<=s.z&&z>s.z-6.4);return s?s.y+(s.z-z)*.5+(x>s.x1?-.06:.19):area.lane.y+.06}})
  // A ribbon laid over whatever is there. at(q) -> [a, b] along the path; put(a, b, c) -> world point; c: height of the surface.
  const drape=(n,half,at,height,put,speed,force,fallback)=>{
    const rows=[];let tau=R()*5,last=null,was=null
    for(let j=0;j<=n;j++){
      const row=[],[a,b,da,db]=at(j/n);let mid=0
      for(let i=0;i<=6;i++){const t=i/3-1,w=half*(1+.25*Math.sin(j*.35+i*.2)),A=a+da*t*w,C=b+db*t*w,h=height(A,C)??fallback(A,C),p=put(A,C,h);if(i===3)mid=p;row.push({p,a:t*w,x:Math.min(1,(1-Math.abs(t))*1.8),y:force*Math.min(1,j/n*8,(1-j/n)*8)})}
      if(last)tau+=Math.hypot(mid[0]-last[0],mid[1]-last[1],mid[2]-last[2])/speed;last=mid
      for(const q of row)q.tau=tau;rows.push(row)
    }
    B.add(rows,()=>[R.k??0,0,0,0]);R.k=(R.k??0)+1.37
  }
  for(const k of ['one','two','three']){
    const s=stairs[k],line=(x,z)=>s.y+(s.z-z)*.5,flat=(x,z,y)=>[x,y+.014,z]
    drape(150,.11,q=>[s.x1+.165,s.z-6.35*(1-q),1,0],ground,flat,1.1,1.1,(x,z)=>line(x,z)-.18)      // the gutter
    const w=s.x1-s.x0
    for(const [u,half,from,to] of k==='one'?[[.2,.14,.1,1],[.78,.1,.45,1]]:k==='two'?[[.14,.12,0,.8],[.66,.08,.3,1]]:[[.3,.1,.2,1]])                                      // over the steps
      drape(200,half,q=>{const z=s.z-6.35*(1-(from+(to-from)*q));return[s.x0+w*u+Math.sin(z*1.3)*.08,z,1,0]},ground,(x,z,y)=>[x,y+.009,z],.9,.7,(x,z)=>s.y+Math.ceil((s.z-z)/.32)*.16)
  }
  const L=area.lane
  for(const [a,b] of [[-1.7,-8.9],[1.8,8.9]])drape(110,.15,q=>[a+(b-a)*q,15.52+Math.sin(q*9)*.05,0,1],ground,(x,z,y)=>[x,y+.007,z],.45,.45,()=>L.y)
  // Faces: the great wall of the lane, and the rock beside flight two.
  const wall=relief(ctx.root,{a0:-9,a1:-1.5,b0:3.1,b1:8.7,limit:15.4,floor:14,cell:.05,turn:(x,y,z)=>[x,y,z]}),rock=relief(ctx.root,{a0:4.6,a1:11,b0:3,b1:8.7,limit:-.9,floor:-2.2,cell:.05,turn:(x,y,z)=>[z,y,x]})
  for(const [x,half,top] of [[-2.7,.16,8.3],[-3.5,.09,5.6],[-5.9,.2,8.3],[-7.4,.12,6.2]])drape(80,half,q=>[x+Math.sin(q*7+x)*.09,top+(3.22-top)*q,1,0],wall,(a,b,c)=>[a,b,c+.012],1.2,.75,()=>14.9)
  for(const [z,half,top] of [[7.4,.26,8.3],[8.5,.13,8.2],[9.9,.12,6.8]])drape(80,half,q=>[z+Math.sin(q*6+z)*.1,top+(3.3+(11-z)*.5-top)*q,-1,0],rock,(a,b,c)=>[c+.012,b,a],1.2,.75,()=>-1.4)

  const m=air(),f=flowAt(),k=infoAt()
  m.colorNode=Fn(()=>{
    const p=positionWorld,to=p.sub(cameraPosition),d=length(to),ray=to.div(d),t=f.y.sub(time),u=f.x.add(k.x)
    const a=flowNoise(vec2(u.mul(1.15),t.div(2.7))),b=flowNoise(vec2(u.mul(.8).add(.4),t.div(3.5)))
    const w=vec2(a.r.sub(.5).add(b.b.sub(.5)),a.g.add(b.a).sub(1)),up=normalWorldGeometry,across=normalize(vec3(up.y.add(abs(up.x)),up.x.negate(),up.z.negate().mul(.5)))
    const n=normalize(up.add(across.mul(w.x.mul(.5))).add(vec3(0,.12,.3).mul(w.y))),r=reflect(ray,n),F=pow(clamp(dot(n,ray.negate()),0,1).oneMinus(),4).mul(.75).add(.09)
    const strand=smoothstep(.42,.9,a.r.mul(.6).add(b.g.mul(.5))),edge=smoothstep(0,.8,f.z.add(b.b.sub(.5).mul(.5)))
    return reflectionAt('now',p,r,float(.16)).mul(F).mul(strand.mul(.9).add(.35)).add(glowAt('now',p.add(up.mul(.15))).mul(strand).mul(.13)).mul(edge).mul(f.w).mul(smoothstep(22,12,d))
  })()
  m.opacityNode=float(0);const o=B.mesh(m,2);ctx.scene.add(o)
  const inside=(x,z)=>x>-1.6&&x<house.x1&&z>4.7&&z<15.1&&!(x<1.5&&z<11)
  return(x,z,y)=>inside(x,z)?0:.62
}
