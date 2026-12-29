// 2126: water comes over the western rock, fans out over flight two and runs through the passage and along the lane.
import * as T from 'three/webgpu'
import {Fn,If,abs,acos,attribute,cameraPosition,clamp,cross,dot,exp,float,floor,fract,length,max,min,mix,normalWorldGeometry,normalize,positionGeometry,positionWorld,pow,reflect,screenUV,sin,smoothstep,step,texture,uv,vec2,vec3,vec4,viewportSharedTexture,cameraViewMatrix} from 'three/tsl'
import {random} from '../kit.js'
import {glowAt,noiseA,noiseB,reflectionAt,seconds,sunDir} from '../engine/shared.js'
import {sunAt} from '../engine/sun.js'
import {bowSlope,ringSlope} from '../engine/walker.js'
import {air,eye,facing,fogBodies,quads,rnd,room,sun,toSun} from './tea-air-kit.js'
import {Ribbons,flowAt,flowNoise,infoAt,relief} from './tea-water-kit.js'
import {fall,gap,stairs} from './tea-plan.js'

const G=9.8,smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},lerp=(a,b,t)=>a+(b-a)*t
export function water(ctx,env){
  const ground=relief(ctx.root,{a0:-13,a1:2,b0:5.6,b1:19.6,limit:5.2,floor:-4})
  const land=(x,z)=>ground(x,z)??fall.yLand-(z-fall.z)*.5
  curtain(ctx,env,land);spray(ctx,env,land);cling(ctx,env);return stream(ctx,env,ground)
}
// White water in the light of the place.
const lit=(p,n,k=1)=>glowAt('later',p).mul(1.45).add(sun.mul(sunAt(p)).mul(max(dot(n,sunDir),0).mul(.6).add(.4)).mul(.125*k))

// Where water that leaves the lip at u, thrown `out` metres, is after a share k of its way out.
const fan=(u,out,k=1)=>{const th=lerp(-.75,.98,u);return[fall.x-.06+Math.cos(th)*out*k*1.12,fall.z+(u-.5)*fall.width*.74+Math.sin(th)*out*k*.82]}
function curtain(ctx,{time},land){
  const F=fall,B=new Ribbons(),v0=.55
  // u 0 (uphill edge) .. 1 (edge towards the passage). The sheet leaves the lip nearly straight and opens like a fan.
  const sheet=(seed,reach,u0,u1,rate,thick,nu=36)=>{
    const rows=[],ends=[]
    for(let i=0;i<=nu;i++){
      const u=lerp(u0,u1,i/nu),out=reach+Math.sin(u*9+seed)*.07+Math.sin(u*21+seed*3)*.03,[x,z]=fan(u,out),drop=F.yTop-land(x,z)-.02
      ends.push([u,out,(-v0+Math.sqrt(v0*v0+2*G*drop))/G])
    }
    for(let i=1;i<nu;i++)ends[i][2]=(ends[i-1][2]+ends[i][2]+ends[i+1][2])/3 // boulders do not tear the hem
    for(let j=0;j<=40;j++){
      const h=j/40
      rows.push(ends.map(([u,out,end],i)=>{const tau=end*h**.75,[x,z]=fan(u,out,tau/end),q=i/nu;return{p:[x,F.yTop-v0*tau-G*tau*tau/2,z],a:u*2.7+seed*3.1,tau:tau*rate,x:h,y:Math.min(q,1-q)*2*(u1-u0)}}))
    }
    B.add(rows,()=>[thick,seed,rate,0])
  }
  sheet(1,.6,.06,.92,.9,.7);sheet(2,1.08,.02,.98,.96,.85);sheet(3,1.46,0,1,1,.72)
  sheet(4,1.62,.6,.78,1.05,.45,8);sheet(5,1.3,.92,1.06,1.03,.5,8)
  const m=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,fog:false}),f=flowAt(),k=infoAt()
  const strands=Fn(()=>{
    const t=f.y.sub(time.mul(k.z)),a=flowNoise(vec2(f.x.mul(.42),t.div(2.6))),b=flowNoise(vec2(f.x.mul(.71).add(.37),t.div(3.3).add(k.y.mul(.31))))
    return vec4(a.r.mul(.55).add(b.b.mul(.45)),a.g.mul(.6).add(b.a.mul(.4)),0,0)
  })
  m.colorNode=Fn(()=>{const s=strands(),p=positionWorld;return lit(p,normalize(vec3(.45,.2,.87))).mul(s.x.mul(1.7).add(.08)).mul(vec3(.93,.98,1))})()
  m.opacityNode=Fn(()=>{
    const s=strands(),h=f.z,whole=smoothstep(.55,.05,h).mul(.22),edge=smoothstep(0,.3,f.w.add(s.y.sub(.5).mul(.22)))
    return smoothstep(.36,.82,s.x.mul(.72).add(s.y.mul(.42)).add(whole)).mul(edge).mul(smoothstep(0,.06,h)).mul(smoothstep(1,.9,h)).mul(k.x).mul(mix(float(.9),float(1.1),h)).mul(smoothstep(.4,1.8,length(positionWorld.sub(eye))))
  })()
  ctx.scene.add(B.mesh(m,3))
  // Occlusion and anti-aliasing work from depth and would draw the joints of the rock over the water. A still, unseen sheet
  // just in front of the rock, drawn after everything transparent, gives them a smooth ground instead.
  const D=new Ribbons(),rows=[] // its sides curve back into the rock, so it has no edge of its own
  for(let j=0;j<=16;j++){const y=lerp(9,4.2,j/16);rows.push(Array.from({length:21},(_,i)=>{const q=i/20;return{p:[-1.95+.8*Math.sin(q*Math.PI)**.6*(.55+.45*smooth(0,.35,j/16)),y,F.z+(q-.5)*2.9+.15],a:0,tau:0}}))}
  D.add(rows)
  const still=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:true,side:T.DoubleSide,fog:false});still.colorWrite=false
  ctx.scene.add(D.mesh(still,20))
}

// Where it lands: water thrown up in soft heaps, a breath of vapour that takes the sun, and in it a trace of a rainbow.
function spray(ctx,env,land){
  const {time}=env,F=fall,R=random(331),n=70,site=new Float32Array(n*4),extra=new Float32Array(n*4)
  for(let i=0;i<n;i++){const [x,z]=fan(R(),.4+Math.sqrt(R())*1.2);site.set([x,land(x,z)+.04,z,.2+R()*.32],i*4);extra.set([R(),R(),R(),1/(.8+R()*.7)],i*4)}
  {
    const s=attribute('site','vec4'),e=attribute('extra','vec4'),m=air({blending:T.NormalBlending}),vP=vec3().toVarying('vSpP'),vK=vec3().toVarying('vSpK')
    m.positionNode=Fn(()=>{
      const t=time.mul(e.w).add(e.x),a=fract(t),r=rnd(e.y,floor(t),.6),rise=a.mul(e.z.mul(.7).add(1.3)).sub(a.mul(a).mul(1.15)).mul(s.w)
      const p=s.xyz.add(vec3(r.sub(.35).mul(a).mul(.5),rise,rnd(e.z,floor(t),.2).sub(.3).mul(a).mul(.55))),{right,up,d}=facing(p),w=s.w.mul(a.mul(.9).add(.75))
      const q=p.add(right.mul(positionGeometry.x).mul(w).mul(1.5)).add(up.mul(positionGeometry.y).mul(w));vP.assign(q);vK.assign(vec3(r.add(e.y),a,sin(a.mul(Math.PI)).mul(smoothstep(.3,1.2,d))));return q
    })()
    m.colorNode=lit(vP,vec3(0,.6,.8))
    m.opacityNode=Fn(()=>{const q=uv().mul(2).sub(1),c=texture(noiseA,q.mul(.12).add(vec2(vK.x,vK.x.mul(1.7))).sub(vec2(0,vK.y.mul(.07)))).level(float(2)).r;return smoothstep(1,.1,length(q)).mul(smoothstep(.2,.8,c)).mul(vK.z).mul(smoothstep(0,.18,room())).mul(.62)})()
    ctx.scene.add(quads(n,{site,extra},m,4))
  }
  const list=[],r=(a,b)=>a+R()*(b-a)
  for(let i=0;i<7;i++)list.push({at:i/7,x:r(-.7,.3),y:r(5.2,6.3),z:r(7.4,9.2),w:r(1.8,2.8),h:r(1.3,2),vx:r(-.02,.05),vz:r(.04,.12),life:r(11,17),k:.42})
  for(let i=0;i<3;i++)list.push({at:i/3,x:r(-.4,.4),y:r(3.8,4.4),z:r(10,12.5),w:r(1.9,2.4),h:r(.9,1.3),vz:r(.05,.1),life:r(14,20),k:.26})
  fogBodies(ctx,env,list,{seed:51,amb:1.05,ray:.7,near:[1,3.2],soft:.5,keep:()=>float(1),order:7})
  { // Rainbow: 42 degrees around the shadow of one's own head, only where vapour is in the sun.
    const m=air(),vP=vec3().toVarying('vBow'),c=[-.35,6.4,8.4]
    m.positionNode=Fn(()=>{const {right,up}=facing(vec3(...c)),q=vec3(...c).add(right.mul(positionGeometry.x).add(up.mul(positionGeometry.y)).mul(3.8));vP.assign(q);return q})()
    m.colorNode=Fn(()=>{
      const v=normalize(vP.sub(eye)),deg=acos(clamp(dot(v,sunDir.negate()),-1,1)).mul(57.296),band=vec3(43.3,41.6,40),q=deg.sub(band).div(1.25),far=smoothstep(2,5,length(vP.sub(eye)))
      const cloud=texture(noiseA,vec2(vP.x.add(vP.z),vP.y).mul(.08).add(vec2(0,time.mul(-.012)))).level(float(2)).r
      return exp(q.mul(q).negate()).mul(sun).mul(vec3(1,.95,1.2)).mul(sunAt(vP)).mul(smoothstep(1,.35,length(uv().mul(2).sub(1)))).mul(cloud).mul(smoothstep(0,.6,room())).mul(far).mul(.028)
    })()
    m.opacityNode=float(0);ctx.scene.add(quads(1,{seed:new Float32Array(4)},m,8))
  }
}

// The rock beside and behind the fall stays wet: darker, with thin runs of water that catch the light.
function cling(ctx,{time}){
  const F=fall,wall=relief(ctx.root,{a0:5.6,a1:9.8,b0:3.8,b1:9.4,limit:-.9,floor:-2.2,cell:.05,turn:(x,y,z)=>[z,y,x]}),B=new Ribbons(),rows=[]
  for(let j=0;j<=44;j++){const y=lerp(8.95,4.1,j/44),tau=j/44*2.6,row=[];for(let i=0;i<=30;i++){const q=i/30,z=lerp(F.z+1.75,F.z-1.75,q);let x=-9;for(const [a,b] of [[0,0],[.06,0],[-.06,0],[0,.06],[0,-.06]])x=Math.max(x,wall(z+a,y+b)??-1.6);row.push({p:[x+.022,y,z],a:z,tau,x:smooth(0,.3,Math.min(q,1-q)*2),y:smooth(0,.08,Math.min(j/44,1-j/44)*2)})}rows.push(row)}
  B.add(rows)
  const m=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,fog:false,side:T.DoubleSide}),f=flowAt()
  const run=Fn(()=>{const t=f.y.sub(time.mul(.5)),a=flowNoise(vec2(f.x.mul(.37),t.div(3.1)));return smoothstep(.45,.85,a.r.mul(.6).add(a.g.mul(.5)))})().toVar()
  m.colorNode=mix(vec3(.05,.022,.008).mul(glowAt('later',positionWorld)),lit(positionWorld,vec3(.7,.3,.6)),run.mul(.3))
  m.opacityNode=f.z.mul(f.w).mul(smoothstep(.15,.6,texture(noiseA,vec2(positionWorld.z.mul(.31),positionWorld.y.mul(.05))).level(float(2)).r.add(f.z.sub(.5).mul(.6)))).mul(run.mul(.12).add(.42))
  ctx.scene.add(B.mesh(m,2))
}

// --- the stream ---------------------------------------------------------------------------------------------------
const S2=stairs.two,PATH=[[-.1,6.75,1.05],[-.08,7.9,1.08],[-.05,gap[1],1.06],[0,11,1.04],[-.15,13,1.05],[-.5,15.1,1.08],[-1.75,16.15,1.2],[-3.6,16.55,1.25],[-6.2,16.85,1.15],[-9,17.15,.95],[-9.6,17.2,.85],[-10.6,17.4,.7],[-11.8,17.75,.55]]
function centre(){
  const c=new T.CatmullRomCurve3(PATH.map(([x,z,w])=>new T.Vector3(x,w,z)),false,'centripetal'),out=[],N=400;let s=0,q=null
  for(let i=0;i<=N;i++){const p=c.getPoint(i/N);if(q)s+=Math.hypot(p.x-q.x,p.z-q.z);out.push([s,p.x,p.z,p.y]);q=p}
  return out
}
function stream(ctx,{time},ground){
  const line=centre(),total=line.at(-1)[0],at=s=>{let i=1;while(i<line.length-1&&line[i][0]<s)i++;const a=line[i-1],b=line[i],t=(s-a[0])/(b[0]-a[0]||1);return a.map((v,k)=>lerp(v,b[k],t))}
  const sOfZ=z=>line.find(p=>p[2]>=z)[0],R=random(77),lane=3.2
  // Stations along the path: evenly spaced, except on the steps, where each one gets a flat and a small fall.
  const st=[],a=sOfZ(gap[1]),b=sOfZ(11),sEnd=line.find(p=>p[1]<-9)[0]
  const middle=(x,z,w)=>{const v=[];for(let i=-3;i<=3;i++){const g=ground(x+i*w*.2,z);if(g!==null)v.push(g)}v.sort((p,q)=>p-q);return v.length?v[v.length>>1]:null}
  for(let s=0;s<a;s+=.09){const p=at(s),plan=lerp(5.05,S2.y+(S2.z-gap[1])*.5,smooth(6.75,gap[1],p[2])*.4+(p[2]-6.75)/(gap[1]-6.75)*.6);st.push({s,y:Math.min((middle(p[1],p[2],p[3])??plan)+.05,plan+.25),v:.8,foam:lerp(1,.3,smooth(0,.8,s/a))})}
  for(let i=1;i<st.length;i++)st[i].y=Math.min(st[i].y,st[i-1].y-.004)
  for(let i=5;i>=0;i--){ // nosing of the step whose top is y
    const z=S2.z-i*.32,y=S2.y+(i+1)*.16+.028;if(z-.3<gap[1]-.05&&i>5)continue
    for(const [dz,dy,v,foam] of [[-.25,.004,.8,.3],[-.16,0,.8,.14],[-.05,0,.9,.1],[.005,-.012,1.1,.14],[.035,-.06,1.4,.24],[.05,-.145,1.6,.34]])st.push({s:sOfZ(z)+dz,y:y+dy,v,foam})
  }
  for(let s=b+.09;s<total;s+=.085){
    const p=at(s),over=p[1]<-9.04,g=over?middle(p[1],p[2],p[3]):null,plan=lerp(3.27,3.24,smooth(b,sEnd,s)) // past the edge of the lane it drops onto the slope
    st.push({s,y:over?Math.min(st.at(-1).y-.004,g===null?3.2-(-9-p[1])*.9:g+.04):plan,v:over?1.1:lerp(.75,.42,smooth(b,b+1.6,s)),foam:over?.5:.22*Math.exp(-(s-b)*1.6)+.04+.1*smooth(sEnd-.5,sEnd,s)})
  }
  st.sort((p,q)=>p.s-q.s)
  const rows=[],nu=26;let tau=0,prev=null
  const wob=(s,k)=>Math.sin(s*1.7+k)*.5+Math.sin(s*3.9+k*2.3)*.3+Math.sin(s*8.1+k*5)*.2
  for(const q of st){
    const p=at(q.s),n=at(Math.min(total,q.s+.05)),m=at(Math.max(0,q.s-.05)),dx=n[1]-m[1],dz=n[2]-m[2],l=Math.hypot(dx,dz),X=dx/l,Z=dz/l
    if(prev)tau+=Math.hypot(q.s-prev.s,q.y-prev.y)/q.v
    prev=q;const row=[],open=smooth(b+3.6,b+4.6,q.s) // the banks wander only where no wall holds them
    for(let i=0;i<=nu;i++){
      const t=i/nu*2-1,w=p[3]*(1+wob(q.s,t<0?0:4)*.14*open),x=p[1]+Z*t*w,z=p[2]-X*t*w,g=ground(x,z),y=q.y
      const deep=g===null?(q.s>b?y-lane:.04):y-g,bank=1-Math.abs(t)
      row.push({p:[x,y,z],a:t*w,tau,x:Math.max(-.02,Math.min(.16,deep)),y:Math.min(1,q.foam+smooth(.03,-.005,deep)*.35),bank:smooth(0,open?.34:.16,bank)*(1-smooth(total-.8,total-.05,q.s)),X,Z,calm:smooth(b+.1,b+1.5,q.s)*(1-smooth(sEnd-.05,sEnd+.15,q.s))})
    }
    rows.push(row)
  }
  const B=new Ribbons();B.add(rows,q=>[q.X,q.Z,q.bank,q.calm])
  const m=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,fog:false}),frame=viewportSharedTexture(),f=flowAt(),k=infoAt()
  const body=Fn(()=>{
    const p=positionWorld,to=p.sub(cameraPosition),dist=length(to),ray=to.div(dist).toVar(),near=smoothstep(26,4,dist).mul(.85).add(.15),t=f.y.sub(time)
    // Waves travel with the water, in the frame of the current.
    const q=vec2(f.x,t.mul(.42)),n1=texture(noiseB,q.mul(.062)).rg.sub(.5),n2=texture(noiseB,q.yx.mul(.034).add(vec2(time.mul(.008),.4))).gr.sub(.5),c=flowNoise(vec2(f.x.mul(.31),t.div(4.2))).rg.sub(.5)
    const w=n1.mul(.14).add(n2.mul(.22)).add(c.mul(vec2(.17,.06))).mul(near),dir=normalize(k.xy),s=vec2(dir.x.mul(w.y).add(dir.y.mul(w.x)),dir.y.mul(w.y).sub(dir.x.mul(w.x))).toVar()
    const stir=vec2(0).toVar();If(dist.lessThan(9),()=>{stir.assign(ringSlope(p.xz).mul(.6).add(bowSlope(p.xz).mul(4.6)).mul(smoothstep(9,6,dist)))});s.addAssign(stir)
    const up=normalWorldGeometry,n=normalize(up.add(vec3(s.x.negate(),0,s.y.negate()))).toVar(),deep=max(f.z,0).toVar()
    // The bed is the finished picture itself, bent sideways a little; no depth is read.
    const vs=cameraViewMatrix.mul(vec4(s.x,0,s.y,0)).xy,bend=vec2(vs.x,vs.y.negate()).mul(deep.add(.02)).mul(2.6).div(max(dist,1.2)).mul(k.z),bed=frame.sample(clamp(screenUV.add(bend),vec2(.002),vec2(.998))).rgb.mul(mix(float(1),float(.6),smoothstep(0,.35,k.z)))
    const lightUp=glowAt('later',p.add(vec3(0,.35,0))),shine=sunAt(p.add(vec3(0,.04,0))),net=texture(noiseA,q.mul(.23)).level(float(1.5)).b,web=pow(abs(net.sub(.5)).mul(4.5).oneMinus().max(0),3)
    const slope=max(up.y,.25),path=deep.div(slope).add(.012),trans=exp(vec3(6.2,2.6,4.4).mul(path).negate())
    const crest=clamp(dot(stir,normalize(vec2(sunDir.x,sunDir.z))).negate(),-.3,.5)
    const under=bed.mul(trans).mul(web.mul(shine).mul(smoothstep(.01,.06,deep)).mul(.5).add(1)).add(vec3(.04,.085,.05).mul(lightUp.mul(1.6)).mul(trans.oneMinus())).mul(crest.mul(1.8).add(1)).add(lightUp.mul(smoothstep(.03,.4,length(stir))).mul(.06))
    const r=reflect(ray,n).toVar();r.y.assign(abs(r.y));const sky=reflectionAt('later',p,r,float(.1)).toVar()
    // Under the house the mirrored ray mostly ends at the dark ceiling, not in the sky.
    const lid=p.z.add(r.z.mul(float(6.05).sub(p.y).div(max(r.y,.03)))),roofed=smoothstep(10.9,11.1,p.z).mul(smoothstep(15.1,14.9,p.z)),dim=smoothstep(10.2,11.9,lid).mul(smoothstep(15.8,14.1,lid)).mul(roofed)
    sky.assign(mix(sky,glowAt('later',vec3(p.x,5.6,clamp(lid,11.2,14.8))).mul(vec3(.2,.15,.1)),dim.mul(.92)))
    // Looking uphill, low rays end on the shaded steps and rocks.
    const bank=smoothstep(.85,.45,r.y.div(max(r.z.negate(),.08))).mul(smoothstep(.02,.3,r.z.negate())).mul(smoothstep(15.6,14.2,p.z)).mul(smoothstep(7.6,8.4,p.z))
    sky.assign(mix(sky,glowAt('later',vec3(.3,5.4,8.4)).mul(vec3(.42,.4,.33)),bank.mul(.85)))
    // The bright fall stands in the dark passage floor: where the mirrored ray meets it, analytically.
    const go=float(8.6).sub(p.z).div(min(r.z,-.05)),hit=p.add(r.mul(go)),white=smoothstep(-1.5,-1.1,hit.x).mul(smoothstep(.15,-.35,hit.x)).mul(smoothstep(3.4,4.6,hit.y)).mul(smoothstep(9.2,7.4,hit.y)).mul(step(9.2,p.z)).mul(smoothstep(-.05,-.3,r.z))
    sky.assign(mix(sky,glowAt('later',vec3(-.6,6.5,8.8)).mul(.9).add(sun.mul(sunAt(vec3(-.6,6.8,8.8))).mul(.1)),white.mul(.75)))
    // Seen from a standing height the lane mirrors trees and mist more than the open blue.
    sky.assign(mix(sky,vec3(dot(sky,vec3(.3,.55,.15))).mul(vec3(.93,1,.92)),.62))
    const thin=smoothstep(.95,.5,up.y)
    const F=pow(clamp(dot(n,ray.negate()),0,1).oneMinus(),5).mul(.92).add(.028).mul(mix(float(1),flowNoise(vec2(f.x.mul(.6),t.div(3.4))).r.mul(1.1),thin))
    const sr=max(dot(r,sunDir),0),glint=pow(sr,90).mul(.5).add(pow(sr,16).mul(.04)).mul(shine).mul(near)
    const out=mix(under,sky,F).add(sun.mul(glint).mul(F.add(.05))).toVar()
    const fa=flowNoise(vec2(f.x.mul(.52).add(s.x.mul(.1)),t.div(2.9))),fb=flowNoise(vec2(f.x.mul(.83).add(.3),t.div(3.7))),swirl=texture(noiseA,vec2(f.x.mul(1.1),t.mul(.4)).mul(.21).add(s.mul(.05))).level(float(1.6)).b,line=pow(abs(swirl.sub(.5)).mul(5.5).oneMinus().max(0),2.5).mul(smoothstep(.35,.75,fa.g)).mul(1.05),lace=mix(fa.r.mul(.5).add(fb.b.mul(.3)).add(fa.a.mul(.3)),line,k.w)
    const foam=smoothstep(float(.8).sub(f.w.mul(.55)),float(1.36).sub(f.w.mul(.5)),lace).mul(.85).toVar()
    out.assign(mix(out,lit(p,vec3(0,1,0),1).mul(.85),foam))
    return vec4(out,smoothstep(0,.6,k.z).mul(smoothstep(-.012,.012,f.z)))
  })().toVar()
  m.colorNode=body.rgb;m.opacityNode=body.a
  const o=B.mesh(m,-50);ctx.scene.add(o)
  // 0..1: is this spot of ground in the stream (for footfalls on the lane).
  return(x,z,y)=>{if(Math.abs(y-lane)>1.6)return 0;let best=9;for(const q of line)if(q[2]>9){const d=Math.hypot(q[1]-x,q[2]-z)/q[3];if(d<best)best=d}return smooth(1,.8,best)}
}
