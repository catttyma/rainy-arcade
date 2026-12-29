// Squid drying on lines behind the garden wall (2026): one instanced draw, each swings a little after its neighbour.
import * as T from 'three/webgpu'
import {attribute,cos,float,instanceIndex,positionLocal,sin,vec3} from 'three/tsl'
import {gustAt} from '../engine/wind.js'
import {seconds} from '../engine/shared.js'
import {hash} from './tea-terrain-stone.js'
void instanceIndex;void float
export function squids(K,ctx,M){
  const {now,root}=ctx;if(!now)return
  const g=new T.BufferGeometry(),pos=[],idx=[],rows=[[0,.012],[.03,.05],[.1,.105],[.18,.115],[.27,.1],[.32,.07],[.335,.05],[.39,.045],[.5,.05],[.6,.04]],W=6
  rows.forEach(([y,w],j)=>{for(let i=0;i<=W;i++){const u=i/W*2-1;let d=0;if(j>7)d=Math.abs(Math.sin(i*2.6))*.05*(j-7);pos.push(u*w,-y-d,.018*Math.cos(u*2)*(1-y)+.012*Math.sin(j+i))}})
  for(let j=0;j<rows.length-1;j++)for(let i=0;i<W;i++){if(j>6&&i%2)continue;const a=j*(W+1)+i;idx.push(a,a+W+1,a+W+2,a,a+W+2,a+1)}
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals()
  const n=34,at=[];for(let i=0;i<n;i++){const row=i%2,u=(i>>1)/(n/2-1);at.push([-6.4+u*4.7,row?5.05:5.62,4.6+row*.55+Math.sin(u*3)*.05])}
  for(const s of [0,1]){const y=s?5.05:5.62,z=4.6+s*.55;K.rod(M.wood,-6.6,y+.02,z,-1.5,y+.02,z,.008,5);for(const x of [-6.6,-4,-1.5])K.rod(M.wood,x,3.75,z,x,y+.12,z,.03,7)}
  const m=new T.MeshStandardNodeMaterial({side:T.DoubleSide,color:0xc79a68,roughness:.55}),p=positionLocal,o=attribute('site','vec4'),a=gustAt(o.xyz).mul(.42).add(sin(seconds.mul(1.9).add(o.w)).mul(.05)),q=attribute('turn','float')
  const y=p.y.mul(cos(a)),z=p.z.sub(p.y.mul(sin(a)));m.positionNode=vec3(p.x.mul(cos(q)).add(z.mul(sin(q))),y,z.mul(cos(q)).sub(p.x.mul(sin(q)))).add(o.xyz)
  const h=new T.InstancedBufferGeometry().copy(g);h.instanceCount=n;h.setAttribute('site',new T.InstancedBufferAttribute(new Float32Array(at.flatMap((v,i)=>[...v,i*1.7])),4));h.setAttribute('turn',new T.InstancedBufferAttribute(new Float32Array(at.map((_,i)=>(hash(i,1,5)-.5)*.7)),1))
  const e=new T.Mesh(h,m);e.frustumCulled=false;e.castShadow=false;e.receiveShadow=true;e.userData.dynamic=true;ctx.scene.add(e);void root
}
