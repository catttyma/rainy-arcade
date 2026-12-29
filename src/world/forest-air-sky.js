// Sky over the clearing. 2026: a cold clear night, a moon two days past full, stars. 2126: the engine's morning. Both: ridges behind ridges.
import * as T from 'three/webgpu'
import {Fn,attribute,cameraPosition,clamp,dot,exp,float,length,max,mix,normalize,positionGeometry,positionWorld,pow,smoothstep,texture,uv,vec2,vec3} from 'three/tsl'
import {noiseA,seconds,sunDir} from '../engine/shared.js'
import {random} from '../kit.js'
import {air,facing,quads} from './tea-air-kit.js'
import {lerp,noise,smooth} from './nature-parts.js'

const az=-.2,el=.43 // seen from the yard, over the gap that forest-nature.js keeps open
export const moonDir=[Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el)]
const n4=(q,l)=>texture(noiseA,q).level(float(l)),far=o=>{o.castShadow=o.receiveShadow=false;o.frustumCulled=false;o.matrixAutoUpdate=false;o.userData.noReflect=false;return o}
const night=d=>{ // radiance of the night sky in a direction
  const up=max(d.y,0),mu=max(dot(d,vec3(...moonDir)),0),q=d.xz.div(max(d.y.add(.18),.08))
  const thin=smoothstep(.42,.8,n4(vec2(q.x.mul(.05).add(seconds.mul(.0006)),q.y.mul(.11)),2).r.mul(.65).add(n4(q.mul(.13).add(seconds.mul(.0009)),2).b.mul(.35))).mul(smoothstep(.05,.3,d.y))
  const base=mix(vec3(.018,.026,.043),vec3(.0042,.0075,.0185),smoothstep(0,.55,up)),way=exp(pow(dot(d,normalize(vec3(.75,.35,.56))),2).mul(-26)).mul(n4(q.mul(.09),1).r.mul(.8).add(.35))
  return base.add(vec3(.0075,.0085,.0125).mul(way).mul(smoothstep(.1,.4,d.y))).add(vec3(.030,.038,.052).mul(thin).mul(pow(mu,4).mul(1.7).add(.22))).add(vec3(.10,.13,.17).mul(pow(mu,260)).mul(.9)).add(vec3(.026,.033,.047).mul(pow(mu,26)))}
export function sky(ctx,env){
  if(ctx.now){
    const g=new T.SphereGeometry(376,64,32,0,Math.PI*2,0,Math.PI*.6),m=new T.MeshBasicNodeMaterial({side:T.BackSide,depthWrite:false}),L=vec3(...moonDir)
    m.colorNode=Fn(()=>{
      const d=normalize(positionWorld.sub(cameraPosition)).toVar(),c=night(d).toVar(),X=normalize(vec3(L.z.negate(),0,L.x)),Y=vec3(moonDir[1]*moonDir[0]*-1,1-moonDir[1]**2,moonDir[1]*moonDir[2]*-1).normalize(),p=vec2(dot(d,X),dot(d,Y)).div(.0165).toVar(),r=length(p)
      // Seas and rays of the moon, darker towards one limb.
      const seas=smoothstep(.36,.66,n4(p.mul(.16).add(vec2(.31,.62)),1).r.mul(.7).add(n4(p.mul(.37).add(.2),1).b.mul(.3))),face=mix(vec3(1.0,.97,.88),vec3(.46,.49,.52),seas.mul(.72)).mul(smoothstep(1.35,-.2,p.x.mul(.8).add(p.y.mul(-.35))).mul(.75).add(.25))
      c.assign(mix(c,face.mul(1.25),smoothstep(1.03,.95,r).mul(step0(dot(d,L)))));return c})()
    const o=far(new T.Mesh(g,m));o.renderOrder=-10;ctx.scene.add(o);stars(ctx,env)
  }
  ridges(ctx)
}
const step0=x=>smoothstep(0,.1,x)
// Steady points, never thinner than a pixel and a half: they do not twinkle.
function stars(ctx,{pixel}){
  const r=random(61),n=620,site=new Float32Array(n*4),M=new T.Vector3(...moonDir),v=new T.Vector3()
  for(let i=0;i<n;i++){do{const a=r()*6.283,y=.12+.88*r();v.set(Math.cos(a)*Math.sqrt(1-y*y),y,Math.sin(a)*Math.sqrt(1-y*y))}while(v.dot(M)>.985);site.set([v.x,v.y,v.z,Math.min(1,.05+r()**9*1.1+r()*.06)],i*4)}
  const s=attribute('site','vec4'),m=air(),k=float().toVarying('vStar')
  m.positionNode=Fn(()=>{const p=cameraPosition.add(s.xyz.mul(362)),{right,up}=facing(p),w=pixel.mul(362).mul(s.w.mul(1.6).add(1.5));k.assign(s.w);return p.add(right.mul(positionGeometry.x).add(up.mul(positionGeometry.y)).mul(w).mul(2))})()
  m.colorNode=Fn(()=>mix(vec3(.75,.85,1),vec3(1,.93,.8),smoothstep(.2,.9,k)).mul(k).mul(.42).mul(pow(smoothstep(1,0,length(uv().mul(2).sub(1))),1.6)))();m.opacityNode=float(0)
  const o=quads(n,{site},m,-9);ctx.scene.add(o)
}
// Wooded crests round the horizon, nearer ones with the points of single trees. The valley opens to the south.
function ridges(ctx){
  const p=[],fa=[],idx=[],rows=[[118,.9,3,3],[170,1.7,13,8],[235,2.6,29,14],[310,3.6,48,21]]
  rows.forEach(([R,f,h,s],k)=>{const n=k<2?900:420,o=p.length/3
    for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,south=Math.max(0,Math.cos(a)),w=(i%n)/n*24
      const big=noise(Math.sin(a)*3.1+s,Math.cos(a)*3.1+s*2)*.62+noise(Math.sin(a)*8+s,Math.cos(a)*8)*.28+noise(Math.sin(a)*19,Math.cos(a)*19+s)*.12,tree=k<3?Math.abs((w*[30,24,16][k])%1-.5)*[3.4,2.6,1.5][k]*(.5+noise(w*17,s)):0
      const y=-20+(h+24)*(.35+.9*big)*(1-.42*smooth(.55,1,south))+(k?0:Math.max(0,-Math.cos(a))*16)+tree
      for(const Y of[y,-40]){p.push(Math.sin(a)*R,Y,Math.cos(a)*R);fa.push(f)}
      if(i){const b=o+i*2;idx.push(b-2,b-1,b,b,b-1,b+1)}}})
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('far',new T.Float32BufferAttribute(fa,1));g.setIndex(idx)
  const m=new T.MeshBasicNodeMaterial({side:T.DoubleSide}),f=attribute('far','float')
  m.colorNode=Fn(()=>{const P=positionWorld,d=normalize(P.sub(cameraPosition)).toVar(),low=smoothstep(26,-14,P.y)
    if(ctx.now){const mu=max(dot(d,vec3(...moonDir)),0),haze=vec3(.0125,.0175,.028).add(vec3(.012,.015,.021).mul(pow(mu,6)));return mix(vec3(.0022,.0036,.0052),haze,clamp(f.mul(.21).add(low.mul(.34)),0,.94))}
    const mu=max(dot(d,sunDir),0),hor=vec3(.98,1.02,.95).add(vec3(1.7,1.05,.42).mul(pow(mu,7)).mul(.55)),a=exp(f.mul(-.46).sub(low.mul(1.15))).oneMinus()
    return mix(mix(vec3(.05,.085,.06),vec3(.075,.10,.045),n4(P.xz.add(P.y).div(40),1).b),hor.mul(mix(vec3(.42,.6,.86),vec3(1),smoothstep(.45,.98,a))),a)})()
  ctx.scene.add(far(new T.Mesh(g,m)))
}
