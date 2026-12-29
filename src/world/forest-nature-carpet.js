// 2126: moss and needle litter over the yard, one soft cloth on the ground. The line that feet and rain keep open stays thin.
import * as T from 'three/webgpu'
import {Fn,attribute,clamp,mix,positionWorld,smoothstep,texture,transformNormalToView,normalLocal,vec2,vec3} from 'three/tsl'
import {noiseA} from '../engine/shared.js'
import {soil,underRoof} from './forest-terrain-hill.js'
import {noise,smooth} from './nature-parts.js'

export const wayX=z=>.4*Math.sin(z*.6)                     // middle of the walking line at z
// Thickness of the moss 0..1 at a point of the yard; planting follows the same map.
export function mossAt(x,z){
  if(underRoof(x,z))return 0
  const way=smooth(.55,2.1,Math.abs(x-wayX(z))+.5*(noise(x*.8,z*.8+5)-.5)),n=noise(x*.42+7,z*.42)*.62+noise(x*1.3,z*1.3+9)*.38
  return smooth(.27,.52,n+.10*smooth(5,9,Math.abs(x)))*way*smooth(9.9,8.4,Math.abs(x))*smooth(8.3,9.4,z+(Math.abs(x)>2.2?.9:0))*smooth(20.5,18.6,z)
}
export function carpet(ctx){
  const s=.28,nx=72,nz=46,x0=-10.08,z0=8.1,p=[],k=[],idx=[]
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+i*s,z=z0+j*s,m=mossAt(x,z);p.push(x,soil(x,z)+.006+m*(.02+.035*noise(x*2.6,z*2.6)),z);k.push(m,smooth(10,8.6,Math.abs(x))*smooth(8.2,9,z)*smooth(20.8,18.8,z)*(underRoof(x,z)?0:1)*(.45+.55*smooth(.2,1.2,Math.abs(x-wayX(z)))))
    if(i&&j){const b=j*(nx+1)+i;idx.push(b-nx-2,b-1,b-nx-1,b-nx-1,b-1,b)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('cloth',new T.Float32BufferAttribute(k,2));g.setIndex(idx);g.computeVertexNormals()
  const m=new T.MeshStandardNodeMaterial({transparent:true,depthWrite:false,roughness:.95,metalness:0,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),c=attribute('cloth','vec2'),q=positionWorld.xz
  // Turned against each other and at odd scales, the layers of one small noise never line up into a tile.
  const turn=(k,w)=>{const c=Math.cos(w)*k,s=Math.sin(w)*k;return vec2(q.x.mul(c).sub(q.y.mul(s)),q.x.mul(s).add(q.y.mul(c)))},pair=(k,w,o)=>texture(noiseA,turn(k,w).add(o)).mul(.5).add(texture(noiseA,turn(k*1.37,w+1.9).add(o*2.3)).mul(.5)).sub(.5).mul(1.5).add(.5)
  const a=texture(noiseA,turn(.13,.4)).toVar(),b=pair(.47,1.1,.3).toVar(),f=pair(1.63,2.3,.17).toVar()
  // Needles lie in all directions: two stretched grains crossing.
  const lie=texture(noiseA,vec2(q.x.add(q.y.mul(.5)).mul(.37),q.y.sub(q.x.mul(.5)).mul(2.6))).r.mul(.5).add(texture(noiseA,vec2(q.y.sub(q.x.mul(.3)).mul(.43),q.x.add(q.y.mul(.3)).mul(2.9))).b.mul(.5)).toVar()
  const moss=smoothstep(.34,.62,c.x.mul(.72).add(b.r.mul(.22)).add(f.b.mul(.16))).toVar(),litter=smoothstep(.36,.66,lie.mul(.55).add(a.b.mul(.35)).add(b.b.mul(.15))).mul(c.y).mul(.86).toVar()
  m.colorNode=Fn(()=>{const green=mix(vec3(.026,.045,.010),vec3(.105,.132,.032),clamp(f.b.mul(.55).add(b.b.mul(.55)).add(a.r.mul(.5)).sub(.38),0,1)),brown=mix(vec3(.040,.024,.013),vec3(.155,.082,.040),smoothstep(.3,.75,lie.mul(.8).add(f.r.mul(.2))));return mix(brown,green,moss)})()
  m.opacityNode=clamp(moss.add(litter.mul(moss.oneMinus())),0,1).mul(.97)
  m.normalNode=transformNormalToView(normalLocal.add(vec3(f.r.sub(.5),0,f.b.sub(.5)).mul(moss.mul(.7).add(.25)))).normalize()
  const o=new T.Mesh(g,m);o.receiveShadow=true;o.castShadow=false;o.renderOrder=1;o.matrixAutoUpdate=false;o.userData.noReflect=true;ctx.scene.add(o)
}
