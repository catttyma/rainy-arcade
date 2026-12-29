// Tide pools in the reef: a clear sheet of water in each hollow, light nets on the bottom, small fish that dart away from the walker.
import * as T from 'three/webgpu'
import {Fn,abs,attribute,cameraPosition,clamp,dot,exp,float,length,max,mix,normalize,positionWorld,pow,reflect,smoothstep,texture,vec2,vec3,vec4} from 'three/tsl'
import {glowAt,noiseA,noiseB,reflectionAt,seconds,sunDir} from '../engine/shared.js'
import {sunAt} from '../engine/sun.js'
import {caustics} from '../engine/water.js'
import {ringSlope} from '../engine/walker.js'
import {random} from '../kit.js'
import {pools} from './harbor-plan.js'
import {moon,nightSky} from './harbor-air-sky.js'
import {Mesher,tau} from './nature-parts.js'
import {hazed} from './tea-vista-air.js'
export const LEVEL=.33
export function build(ctx){
  for(const [x,z,a,b] of pools)ctx.obstacles.push([x-a*.8,z-b*.62,x+a*.8,z+b*.62,.3,1],[x-a*.5,z-b*.85,x+a*.5,z+b*.85,.3,1])
  const p=[],info=[],idx=[],n=36,rows=5
  for(const [x,z,a,b] of pools){const o=p.length/3;for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){const t=i/n*tau,r=j/rows*1.3;p.push(x+Math.cos(t)*a*r,LEVEL,z+Math.sin(t)*b*r);info.push(r);if(i<n&&j<rows){const q=o+j*(n+1)+i;idx.push(q,q+1,q+n+1,q+1,q+n+2,q+n+1)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('rim',new T.Float32BufferAttribute(info,1));g.setIndex(idx)
  const m=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,fog:false,side:T.DoubleSide,premultipliedAlpha:false}),{era,now}=ctx
  const out=Fn(()=>{
    const q=positionWorld,t=seconds,to=q.sub(cameraPosition),dist=length(to),ray=to.div(dist),r0=attribute('rim','float'),deep=smoothstep(1.12,.45,r0).mul(.38).add(.01)
    const a=texture(noiseB,q.xz.mul(.13).add(vec2(t.mul(.011),t.mul(-.008)))).rg.sub(.5),b=texture(noiseB,q.zx.mul(.05).sub(t.mul(.006))).gr.sub(.5),s=a.mul(.05).add(b.mul(.07)).add(ringSlope(q.xz).mul(.25))
    const n=normalize(vec3(s.x.negate(),1,s.y.negate())),r=reflect(ray,n).toVar();r.y.assign(abs(r.y).add(.01))
    const c0=clamp(dot(n,ray.negate()),.03,1),F=pow(c0.oneMinus(),5).mul(.95).add(.025),path=deep.div(c0.max(.3)),lose=exp(path.mul(now?-3.4:-1.35)).oneMinus()
    const g=glowAt(era,q.add(vec3(0,.4,0)))
    let col,body
    if(now){const h=normalize(moon.sub(ray)),e=h.xz.div(h.y.max(.05)).add(s);col=nightSky(r,{disc:false,l:1.5}).add(vec3(.95,.97,1).mul(exp(dot(e,e).div(-.0016))).mul(1.1));body=vec3(.10,.16,.15).mul(g)}
    else{const shine=sunAt(q.add(vec3(0,.05,0)));col=reflectionAt('later',q,r,float(.08)).add(vec3(14,10,5.8).mul(pow(max(dot(r,sunDir),0),700)).mul(shine).mul(2));body=vec3(.10,.22,.19).mul(g.mul(1.3).add(vec3(1,.8,.5).mul(shine).mul(.8))).add(vec3(1,.92,.7).mul(caustics(q.xz.mul(1.6).sub(ray.xz.mul(path)))).mul(shine).mul(.34).mul(smoothstep(.05,.25,deep)))}
    const alpha=F.add(F.oneMinus().mul(lose)).toVar(),c=col.mul(F).add(body.mul(lose).mul(F.oneMinus())).div(alpha.max(.01))
    return vec4(c,alpha.mul(smoothstep(1.28,1.05,r0)))
  })().toVar()
  m.colorNode=out.rgb;m.opacityNode=out.a
  const o=new T.Mesh(g,m);o.renderOrder=3;o.castShadow=o.receiveShadow=false;o.matrixAutoUpdate=false;o.userData.noReflect=true;o.name='tide pools';ctx.scene.add(o)
  fish(ctx)
}
// --- fish: one draw. Each keeps to its pool, wanders in short dashes and rests between them. ---
function body(){ // nose at -Z, one unit long
  const m=new Mesher(),bar=z=>Math.sin(z*17)>.35?.42:1
  m.tube([[0,0,-.5,.012],[0,.004,-.42,.06],[0,.01,-.26,.125],[0,.012,-.05,.145],[0,.008,.14,.10],[0,0,.27,.042],[0,0,.33,.03]],8,(t,w,x,y,z)=>{const k=bar(z)*(y>.05?.7:y<-.06?1.3:1);return[k,k,k*(y<-.03?1.2:.9),0]},{flute:0,solid:true})
  for(let i=0;i<m.p.length;i+=3)m.p[i]*=.55
  const fin=(...q)=>{const o=m.count;for(const v of q)m.v(...v,1,0,0,.99,.99,.8,.8,.75,0);m.i.push(o,o+1,o+2,o,o+2,o+3)}
  fin([0,0,.30],[0,.13,.50],[0,.02,.43],[0,-.12,.50]);fin([0,.13,-.2],[0,.23,-.02],[0,.2,.14],[0,.09,.18]);return m.geometry()
}
function fish(ctx){
  const R=random(404),r=(a,b)=>a+(b-a)*R(),list=[];pools.forEach((p,k)=>{for(let i=0;i<[11,8,6][k];i++)list.push({p,a:r(0,tau),q:r(.15,.6),s:r(.085,.15),y:r(.06,.2),w:r(.10,.2)*(R()<.5?-1:1),h:r(0,20),f:0})})
  const m=new T.MeshStandardNodeMaterial({roughness:.45,side:T.DoubleSide});m.colorNode=attribute('tint','vec4').rgb
  const o=new T.InstancedMesh(body(),m,list.length),col=new Float32Array(list.length*3),tones=[[.30,.17,.03],[.05,.10,.17],[.22,.20,.12],[.10,.08,.04]];list.forEach((f,i)=>col.set(tones[i*7%4].map(v=>v*(ctx.now?.5:1)),i*3))
  o.instanceColor=new T.InstancedBufferAttribute(col,3);o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.castShadow=ctx.later;o.receiveShadow=true;o.frustumCulled=false;o.userData.noReflect=true;o.name='pool fish';ctx.scene.add(o)
  const M=new T.Matrix4(),P=new T.Vector3(),S=new T.Vector3(),Q=new T.Quaternion(),E=new T.Euler(0,0,0,'YXZ'),cam=ctx.camera.position
  ctx.update((t,dt)=>{
    if(cam.x<-6||cam.y>6)return
    const w=ctx.shared.walker
    list.forEach((f,i)=>{
      const near=w?Math.max(0,1-Math.hypot(w.x-f.p[0],w.z-f.p[1])/2.9)*Math.min(1,w.speed):0;f.f+=((near>.05?1:0)-f.f)*(1-Math.exp(-dt*(near>.05?5:.6)))
      const dash=t*f.w+.9*Math.sin(t*f.w*2.1+f.h)*.6+f.f*.9*Math.sign(f.w),a=f.a+dash,k=f.q*(1+.25*Math.sin(t*.21+f.h))+f.f*.12,x=f.p[0]+Math.cos(a)*f.p[2]*k,z=f.p[1]+Math.sin(a*1.0)*f.p[3]*k,d=Math.sign(f.w*(1+1.13*Math.cos(t*f.w*2.1+f.h)))||1
      P.set(x,f.y+.02*Math.sin(t*.5+f.h),z);E.set(0,Math.atan2(d*Math.sin(a)*f.p[2],-d*Math.cos(a)*f.p[3])+.16*Math.sin(t*7+f.h)*(.4+f.f),0);Q.setFromEuler(E);S.setScalar(f.s);o.setMatrixAt(i,M.compose(P,Q,S))
    });o.instanceMatrix.needsUpdate=true
  })
}
