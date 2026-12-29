// The land beyond the harbour: hills behind the village, a long headland to the north, the coast to the south. A few lights in 2026.
import * as T from 'three/webgpu'
import {Fn,attribute,cameraPosition,clamp,dot,float,length,max,mix,normalWorldGeometry,normalize,positionGeometry,positionWorld,smoothstep,texture,uniform,uv,vec3} from 'three/tsl'
import {random} from '../kit.js'
import {noiseA,sunDir} from '../engine/shared.js'
import {add} from './harbor-sea-kit.js'
import {farAway,moon,moonLight} from './harbor-air-sky.js'
import {noise,smooth} from './nature-parts.js'
import {hazed} from './tea-vista-air.js'
import {air,quads} from './atmosphere-light.js'
import {land} from './harbor-terrain-rock.js'
const eye=cameraPosition,mixn=(a,b,k)=>a+(b-a)*k
const shoreX=z=>-17+(z<0?96*smooth(70,190,-z)-150*smooth(215,330,-z)-9*smooth(30,60,-z)*(1-smooth(60,100,-z)):-46*smooth(36,100,z)+72*smooth(120,250,z)-90*smooth(262,340,z))+(noise(z*.06,3)-.5)*16*smooth(45,80,Math.abs(z))
// Height of the land west and beyond; near the village it follows what the rock module says, and slips below it east of x -20.
export const far=(x,z)=>{
  const e=shoreX(z)-x,r=noise(x*.013+4,z*.013)*.62+noise(x*.031,z*.031+7)*.26+noise(x*.08,z*.08)*.12
  const h=e<0?Math.max(-6,-2.6+e*.25):-2.6+11*smooth(0,9,e)+smooth(6,170,e)*(26+74*r)+(noise(x*.05+9,z*.05)-.5)*9*smooth(4,30,e)
  const own=smooth(-66,-34,x)*smooth(-46,-30,z)*(1-smooth(30,42,z))*(1-smooth(-18,-15,x));if(own<=0)return h
  return mixn(h,land(Math.min(x,-10),z)-.12-1.6*smooth(-20.4,-19.6,x)*(z>-26&&z<27?1:0),own)
}
export function hills(ctx){
  const nx=132,nz=190,X=i=>{const t=i/nx;return i<64?92-i*1.75:-20-(Math.sinh((i-64)/(nx-64)*3.4)/Math.sinh(3.4))*330},Z=j=>{const t=j/nz*2-1;return(t*.3+t*t*t*.7)*350},p=[],idx=[]
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=X(i),z=Z(j);p.push(x,far(x,z),z)}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;if(Math.max(p[a*3+1],p[a*3+4],p[(a+nx+1)*3+1],p[(a+nx+2)*3+1])<-2.4||p[a*3]<21&&p[a*3+3]>-19.8&&p[a*3+2]>-31&&p[a*3+2]<27)continue;idx.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();if(g.attributes.normal.getY(30)<0){const n=g.attributes.normal;for(let i=0;i<n.array.length;i++)n.array[i]*=-1}
  const m=new T.MeshBasicNodeMaterial({fog:false,side:T.DoubleSide}),q=positionWorld,n=normalize(normalWorldGeometry),a=texture(noiseA,q.xz.div(67)).level(float(1.2)),b=texture(noiseA,q.xz.div(17)),c4=texture(noiseA,q.xz.div(4.3)).b,t=a.r.mul(.5).add(b.b.mul(.35)).add(c4.mul(.15)),steep=smoothstep(.86,.6,n.y)
  m.colorNode=Fn(()=>{
    const d=length(q.sub(eye)),foot=smoothstep(3.4,.6,q.y.add(b.r.sub(.5).mul(2)))
    if(ctx.now){const c=mix(mix(vec3(.030,.040,.030),vec3(.062,.070,.044),smoothstep(.35,.65,t)),vec3(.075,.07,.062),max(steep,foot));return farAway(c.mul(vec3(.020,.026,.040).mul(n.y.mul(.5).add(.5)).mul(2.6).add(moonLight.mul(max(dot(n,moon),0)).mul(.085))),q,900)}
    const c=mix(mix(vec3(.030,.052,.018),vec3(.125,.135,.045),smoothstep(.36,.66,t)),mix(vec3(.105,.115,.05),vec3(.22,.185,.13),foot),max(steep.mul(.62),foot)),sun=clamp(dot(n,sunDir).mul(.85).add(.15),0,1)
    return hazed(c.mul(vec3(1.5,2.0,2.5).mul(n.y.mul(.3).add(.45)).add(vec3(14,10,5.8).mul(sun).mul(.27))),q,d.div(1300))
  })()
  add(ctx,g,m,0,'hills');if(ctx.now)lights(ctx)
}
function lights(ctx){
  const R=random(52),list=[],put=(x,z,up,s,c)=>list.push([x,Math.max(far(x,z),0)+up,z,s,...c]),warm=[1,.62,.30],cool=[.85,.95,1]
  for(let i=0;i<11;i++){const z=-150-R()*70;put(shoreX(z)-3-R()*26,z,2.2,.5+R()*.6,R()<.8?warm:cool)}
  for(let i=0;i<9;i++){const z=175+R()*75;put(shoreX(z)-4-R()*22,z,2.2,.5+R()*.5,R()<.8?warm:cool)}
  put(shoreX(-196)-1,-196,6,1.1,[1,.3,.2])
  const n=list.length,site=new Float32Array(n*4),hue=new Float32Array(n*4);list.forEach((l,i)=>{site.set(l.slice(0,4),i*4);hue.set([...l.slice(4),0],i*4)})
  const m=air(),s=attribute('site','vec4'),px=uniform(.0015),size=new T.Vector2();ctx.update(()=>{ctx.renderer.getDrawingBufferSize(size);px.value=2*Math.tan(ctx.camera.fov*Math.PI/360)/Math.max(1,size.y)})
  m.positionNode=Fn(()=>{const v=s.xyz.sub(eye),d=length(v),r=normalize(vec3(v.z.negate(),0,v.x)),w=max(d.mul(px).mul(7),float(1.6));return s.xyz.add(r.mul(positionGeometry.x).mul(w)).add(vec3(0,positionGeometry.y.mul(w),0))})()
  m.colorNode=Fn(()=>{const r=length(uv().mul(2).sub(1));return attribute('hue','vec4').rgb.mul(s.w).mul(smoothstep(.42,0,r).mul(.36).add(smoothstep(1,0,r).pow(3).mul(.10)))})();m.opacityNode=float(0)
  const o=quads(n,{site,hue},m,6);o.name='far lights';ctx.scene.add(o)
}
