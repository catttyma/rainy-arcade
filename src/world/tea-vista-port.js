// The fishing port far below, 2026: lamps, dark houses, boats, a breakwater with its light, and their shimmer on the sea.
import * as T from 'three/webgpu'
import {Fn,attribute,cameraPosition,cos,cross,exp,float,length,normalize,positionGeometry,positionWorld,sin,smoothstep,texture,uv,vec2,vec3} from 'three/tsl'
import {noiseA,seconds} from '../engine/shared.js'
import {random} from '../kit.js'
import {air,quads} from './atmosphere-light.js'
import {coast} from './tea-vista-land.js'
import {port,sea,veil} from './tea-vista-air.js'

const shore=x=>{let z=262;while(z<340&&coast(x,z)<sea+.4)z+=1;return z}
export function buildPort(ctx){
  const r=random(612),R=(a,b)=>a+(b-a)*r(),lamps=[],boxes=[],warm=[1,.52,.2],amber=[1,.66,.34],white=[.86,.95,1],green=[.5,1,.72],red=[1,.16,.08]
  const lamp=(x,y,z,c,power,size=1.15,bob=0)=>lamps.push({x,y,z,c,power,size,bob})
  // Along the quay: evenly spaced street lamps; the town climbs the slope behind in loose clusters.
  const quay=[];for(let x=port.x-46;x<port.x+38;x+=5.6)quay.push([x,Math.min(shore(x),314)])
  quay.forEach(([x,z],i)=>{if(i%7!==5)lamp(x+R(-.6,.6),sea+2.1,z-1,i%5===2?white:warm,R(.8,1.15),1.2);boxes.push([x,sea-1,z+1.5,6,2.1,4])})
  const nests=[[-22,8,13],[4,5,18],[24,9,9],[-38,14,6],[9,22,9]]
  for(const [dx,dz,n] of nests)for(let i=0;i<n;i++){const x=port.x+dx+R(-9,9),z=shore(x)+dz*.5+R(1,12),y=Math.max(coast(x,z),sea+.6),h=R(1.8,3.6)
    boxes.push([x,y-1,z,R(2.4,4.4),h+1,R(2.4,4)]);if(r()<.72)lamp(x+R(-1,1),y+R(.8,h),z-2.4,r()<.6?amber:r()<.6?warm:white,R(.12,.55),R(.55,.9))}
  // Ice works and fish market: the cool white patch of the port.
  for(let i=0;i<6;i++)lamp(port.x-6+i*3.1,sea+3.6,port.z+2-Math.abs(i-2.5)*.3,white,R(.9,1.3),1.35)
  boxes.push([port.x+2,sea-1,port.z+6,20,5.4,6])
  // Boats: two at the quay with deck lamps, one coming in, two squid boats far out.
  const boats=[[port.x-15,port.z-9,1,.5],[port.x+16,port.z-13,1,-.4],[port.x+31,port.z-52,1.15,1.1],[port.x-62,port.z+30,1.2,.2],[port.x+66,port.z+34,1.2,2.2]]
  boats.forEach(([x,z,s,a],i)=>{const far=i>2;boxes.push([x,sea-.3,z,5.4*s,1.3*s,1.8*s,a],[x-1.2*Math.cos(a)*s,sea+.9*s,z+1.2*Math.sin(a)*s,1.6*s,1.5*s,1.4*s,a])
    if(far)for(let k=-1;k<2;k++)lamp(x+k*1.7,sea+2.6,z,[.72,1,.86],2.1,1.5,1+i);else{lamp(x,sea+3.1*s,z,i===2?amber:white,i===2?1.3:.8,1.2,1+i);lamp(x+2.3*Math.cos(a),sea+1.6*s,z-2.3*Math.sin(a),i%2?red:green,.4,.8,1+i)}})
  // Breakwater and its light.
  const tip=[port.x+36,port.z-27],root=[port.x+44,port.z+6]
  for(let i=0;i<=12;i++){const t=i/12;boxes.push([root[0]+(tip[0]-root[0])*t-6*Math.sin(t*3.1),sea-1,root[1]+(tip[1]-root[1])*t,3.4,2,3.6])}
  boxes.push([tip[0],sea,tip[1],1.5,6,1.5]);lamp(tip[0],sea+6.6,tip[1],[1,.42,.16],.55,1)

  // Dark houses and hulls in one mesh; lamps nearby wash their feet with light.
  const g=new T.BoxGeometry(),P=[],N=[],I=[],m=new T.Matrix4(),v=new T.Vector3()
  for(const [x,y,z,w,h,d,a=0] of boxes){const o=P.length/3;m.compose(new T.Vector3(x,y+h/2,z),new T.Quaternion().setFromEuler(new T.Euler(0,a,0)),new T.Vector3(w,h,d));for(let i=0;i<24;i++){v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(m);P.push(v.x,v.y,v.z);v.fromBufferAttribute(g.attributes.normal,i);N.push(v.x,v.y,v.z)}for(const i of g.index.array)I.push(o+i)}
  const town=new T.BufferGeometry();town.setAttribute('position',new T.Float32BufferAttribute(P,3));town.setAttribute('normal',new T.Float32BufferAttribute(N,3));town.setIndex(I)
  const tm=new T.MeshBasicNodeMaterial();tm.colorNode=Fn(()=>{const f=veil(positionWorld),up=positionWorld.y.sub(sea),n=texture(noiseA,positionWorld.xy.mul(.031)).level(float(2)).r
    return vec3(.34,.18,.08).mul(exp(up.mul(-.42))).mul(smoothstep(.35,.75,n)).add(vec3(.004,.005,.008)).mul(f.a).add(f.rgb)})()
  const houses=new T.Mesh(town,tm);houses.userData.noReflect=true;houses.matrixAutoUpdate=false;ctx.scene.add(houses)

  const n=lamps.length,site=new Float32Array(n*4),tint=new Float32Array(n*4);lamps.forEach((l,i)=>{site.set([l.x,l.y,l.z,l.size],i*4);tint.set([...l.c.map(c=>c*l.power),l.bob],i*4)})
  const S=attribute('site','vec4'),C=attribute('tint','vec4'),ride=()=>vec3(sin(seconds.mul(.5).add(C.w.mul(2))).mul(.25),sin(seconds.mul(.8).add(C.w.mul(3))).mul(.16),0).mul(smoothstep(0,1,C.w))
  { // Lamps: soft discs, never smaller than a few pixels.
    const m=air(),L=vec3().toVarying('vPortLamp')
    m.positionNode=Fn(()=>{const p=S.xyz.add(ride()).toVar(),d=p.sub(cameraPosition),right=normalize(vec3(d.z.negate(),0,d.x)),up=normalize(cross(right,d)),f=veil(p)
      L.assign(C.rgb.mul(f.a).mul(sin(seconds.mul(.7).add(S.x.mul(3))).mul(.06).add(1)))
      return p.add(right.mul(positionGeometry.x).add(up.mul(positionGeometry.y)).mul(S.w).mul(6))})()
    m.colorNode=Fn(()=>{const q=length(uv().sub(.5).mul(2)),e=smoothstep(1,.0,q);return L.mul(exp(q.mul(q).mul(-15)).mul(5.5).add(exp(q.mul(-4.5)).mul(.5)).mul(e))})();m.opacityNode=float(0)
    ctx.scene.add(quads(n,{site,tint},m,6))
  }
  { // Shimmer: long smears on the water, drawn towards the lookout and broken by a slow swell.
    const m=air(),L=vec3().toVarying('vPortSea'),W=vec2().toVarying('vPortSeaP')
    m.positionNode=Fn(()=>{const p=vec3(S.x.add(ride().x),sea+.12,S.z),d=normalize(vec3(cameraPosition.x.sub(p.x),0,cameraPosition.z.sub(p.z))),side=vec3(d.z,0,d.x.negate()),len=S.y.sub(sea).mul(9).add(22),k=positionGeometry.y.add(.5)
      const q=p.add(d.mul(k.mul(len))).add(side.mul(positionGeometry.x).mul(S.w).mul(k.mul(1.5).add(1.5))).toVar(),f=veil(q);L.assign(C.rgb.mul(f.a));W.assign(q.xz);return q})()
    m.colorNode=Fn(()=>{const u=uv(),swell=texture(noiseA,vec2(W.x.mul(.021).add(seconds.mul(.004)),W.y.mul(.052).add(seconds.mul(.010)))).level(float(1)).b
      return L.mul(smoothstep(1,.1,u.x.sub(.5).abs().mul(2))).mul(smoothstep(1,.0,u.y).pow(1.4)).mul(smoothstep(0,.05,u.y)).mul(smoothstep(.36,.62,swell).mul(.85).add(.15)).mul(2.6)})();m.opacityNode=float(0)
    ctx.scene.add(quads(n,{site,tint},m,5))
  }
  { // The turning light: two soft fans of light on the fog and a lamp that swells as it faces the hill.
    const m=air(),head=vec3(tip[0],sea+6.6,tip[1]),A=vec2().toVarying('vBeam'),V=vec3().toVarying('vBeamP'),turn=()=>seconds.mul(.42)
    m.positionNode=Fn(()=>{const s=attribute('seed','vec4').x,a=turn().add(s.mul(Math.PI)),d=vec3(sin(a),.015,cos(a)),k=positionGeometry.y.add(.5),p=head.add(d.mul(k.mul(95))),see=normalize(p.sub(cameraPosition)),side=normalize(cross(d,see))
      A.assign(vec2(uv().x.mul(2).sub(1),k));const q=p.add(side.mul(positionGeometry.x).mul(k.mul(9).add(.9))).toVar();V.assign(q);return q})()
    m.colorNode=Fn(()=>{const f=veil(V);return vec3(1,.9,.68).mul(exp(A.x.mul(A.x).mul(-4)).sub(.018).max(0)).mul(exp(A.y.mul(-3.4))).mul(smoothstep(1,.6,A.y)).mul(.3).mul(f.a)})();m.opacityNode=float(0)
    ctx.scene.add(quads(2,{seed:new Float32Array([0,0,0,0,1,0,0,0])},m,7))
    const w=air(),G=float().toVarying('vFlash')
    w.positionNode=Fn(()=>{const d=head.sub(cameraPosition),right=normalize(vec3(d.z.negate(),0,d.x)),up=normalize(cross(right,d)),face=cos(turn().sub(d.x.atan(d.z))).abs();G.assign(face.pow(40).mul(2.6).add(.22).mul(veil(head).a));return head.add(right.mul(positionGeometry.x).add(up.mul(positionGeometry.y)).mul(15))})()
    w.colorNode=Fn(()=>{const q=length(uv().sub(.5).mul(2));return vec3(1,.88,.62).mul(exp(q.mul(q).mul(-150)).mul(12).add(exp(q.mul(-7)).mul(.5)).mul(smoothstep(1,0,q))).mul(G)})();w.opacityNode=float(0)
    ctx.scene.add(quads(1,{seed:new Float32Array(4)},w,7))
  }
}
