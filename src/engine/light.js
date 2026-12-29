// OWNER: engine agent. Lights one world from ctx.lamps (+ sun/sky for 'later'). The bake runs in a worker while the
// rest of the scene is built; post.prepare() waits for `pending`.
import * as T from 'three/webgpu'
import {normalWorldGeometry} from 'three/tsl'
import {createMirror} from './reflect.js'
import {createWater} from './water.js'
import {place} from '../place.js'
import {castSun} from './sun.js'
import {VolumeLight,fields,grid,roof,skyColor,sunColor,sunVector} from './shared.js'
const rig=new URLSearchParams(location.search).has('rig')?await import('./rig.js'):null
export const pending=[]
export const timings={}
// Paint around each half-metre cell, so that bounced light takes its colour: sum of colour x area, and area. Read from the
// merged meshes; big triangles are sampled at cell spacing.
function paintGrid(root,now){
  const {nx,ny,nz,ox,oy,oz,pitch}=grid,out=new Float32Array(nx*ny*nz*4),t0=performance.now()
  root.traverse(o=>{
    const g=o.geometry,m=o.material;if(!o.isMesh||!m.userData?.surface||m.userData.pane||m.map||!g.attributes.pbr||!g.index)return
    const P=g.attributes.position.array,C=g.attributes.color.array,I=g.index.array
    for(let i=0;i<I.length;i+=3){
      const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,x=P[a],y=P[a+1],z=P[a+2],ux=P[b]-x,uy=P[b+1]-y,uz=P[b+2]-z,vx=P[c]-x,vy=P[c+1]-y,vz=P[c+2]-z
      const nxA=uy*vz-uz*vy,nyA=uz*vx-ux*vz,nzA=ux*vy-uy*vx,area=Math.sqrt(nxA*nxA+nyA*nyA+nzA*nzA);if(area<1e-5)continue
      const k=area<.3?1:Math.min(40,Math.ceil(Math.sqrt(area)/pitch)),w=area/(k*k);let R=C[a],G=C[a+1],B=C[a+2]
      if(!now){const l=.28*R+.6*G+.12*B,s=.12+.4*Math.max(0,nyA/area);R=(R*.68+l*.32)*(1-s)+.1*s;G=(G*.68+l*.32)*(1-s)+.15*s;B=(B*.68+l*.32)*(1-s)+.03*s} // faded, and moss on what faces up
      for(let p=0;p<k;p++)for(let q=0;q<k;q++){
        let s=(p+.33)/k,t=(q+.33)/k;if(s+t>1){s=1-s;t=1-t}
        const i=(x+ux*s+vx*t-ox)/pitch|0,j=(y+uy*s+vy*t-oy)/pitch|0,h=(z+uz*s+vz*t-oz)/pitch|0;if(i<0||j<0||h<0||i>=nx||j>=ny||h>=nz)continue
        const d=((h*ny+j)*nx+i)*4;out[d]+=R*w;out[d+1]+=G*w;out[d+2]+=B*w;out[d+3]+=w
      }
    }
  })
  timings['paint-'+(now?'now':'later')]=performance.now()-t0|0
  return out
}
// Shared with post.js: scenes, the HDR frame target and the mirror exist early so that shaders compile in the
// background while the next world is still being built.
export const stage={scenes:{},frame:null,mirror:null,weak:false,compiled:new Set()}
export function setup(renderer){
  if(stage.frame)return
  const gpu=renderer.backend.device.adapterInfo||{};stage.weak=/intel/i.test(gpu.vendor||'')&&!/xe-?hpg|arc|xe2/i.test(gpu.architecture||'')
  renderer.toneMapping=T.NoToneMapping;renderer.outputColorSpace=T.LinearSRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
  stage.frame=new T.RenderTarget(4,4,{type:T.HalfFloatType});stage.frame.depthTexture=new T.DepthTexture(4,4);stage.proxy=new T.RenderTarget(4,4,{type:T.HalfFloatType});stage.proxy.depthTexture=new T.DepthTexture(4,4);stage.mirror=createMirror(renderer,stage.scenes)
}
// WebGPURenderer.compileAsync works in slices over global renderer state, so jobs run strictly one after another, and
// against a private target: resizing the real ones meanwhile would drop the depth texture whose format it reads.
let queue=Promise.resolve()
export function compile(renderer,camera,era){
  if(stage.compiled.has(era))return queue
  stage.compiled.add(era)
  const scene=stage.scenes[era],job=(target,cam)=>{
    // Culled or hidden objects would otherwise compile, and hitch, when first seen.
    const undo=[];scene.traverse(o=>{if(!o.visible||o.frustumCulled){undo.push([o,o.visible,o.frustumCulled]);if(!target||!o.userData.mirrorHidden)o.visible=true;o.frustumCulled=false}})
    const old=renderer.getRenderTarget();renderer.setRenderTarget(stage.proxy)
    try{return renderer.compileAsync(scene,cam)}finally{renderer.setRenderTarget(old);for(const [o,v,f] of undo){o.visible=v;o.frustumCulled=f}}
  }
  return queue=queue.then(async()=>{
    const t0=performance.now();camera.updateMatrixWorld()
    await job(false,camera);if(place.mirror)await stage.mirror.draw(era,camera,(s,c)=>job(true,c));timings['shaders-'+era]=performance.now()-t0|0
  })
}
function bakeVolume(era,lamps,solids,root){
  const f=fields[era],t0=performance.now(),parts=Math.max(2,Math.min(4,(navigator.hardwareConcurrency||4)>>1)),slab=grid.nx*grid.ny*4
  const cube=f.cube.image.data,fog=f.fog.image.data
  const link=Array.from({length:parts-1},()=>new MessageChannel()),paint=paintGrid(root,era==='now')
  const common={now:era==='now',paint,grid,roof,sun:sunVector.toArray(),sunE:sunColor,solids,lamps:lamps.map(l=>({pos:l.pos,power:l.power,range:l.range,size:l.size,dir:l.dir,color:l.color.toArray()}))}
  return Promise.all(Array.from({length:parts},(_,i)=>new Promise((ok,no)=>{
    const k0=Math.round(grid.nz*i/parts),k1=Math.round(grid.nz*(i+1)/parts),w=new Worker(new URL('./light.worker.js',import.meta.url),{type:'module'})
    w.onerror=e=>{w.terminate();no(Error('light bake: '+(e.message||'worker failed')))}
    w.onmessage=({data})=>{w.terminate();cube.set(data.cube,k0*slab*6);fog.set(data.fog,k0*slab);if(data.roofs)f.roof.image.data.set(data.roofs);ok()}
    const ports=[link[i-1]?.port2,link[i]?.port1];w.postMessage({...common,k0,k1,first:i===0,ports},ports.filter(Boolean))
  }))).then(()=>{for(const t of[f.cube,f.fog,f.roof])t.needsUpdate=true;timings[era]=performance.now()-t0})
}
export async function illuminate({era,scene,lamps,solids,renderer,camera,root}){
  const now=era==='now';setup(renderer)
  rig?.rigLights(lamps,solids,T)
  scene.backgroundNode=skyColor(era,normalWorldGeometry)
  scene.add(new VolumeLight(era))
  if(!now){
    const s=new T.DirectionalLight(new T.Color(1,sunColor[1]/sunColor[0],sunColor[2]/sunColor[0]),sunColor[0])
    s.castShadow=true;s.shadow.mapSize.set(4096,4096);s.shadow.autoUpdate=false;s.shadow.radius=2
    const c=s.shadow.camera;c.left=-26;c.right=26;c.top=26;c.bottom=-26;c.near=1;c.far=170
    castSun(s,stage.weak);s.position.copy(sunVector).multiplyScalar(90);scene.add(s,s.target);scene.userData.sun=s
  }
  if(!now&&place.flood)createWater(scene)
  stage.scenes[era]=scene
  pending.push(bakeVolume(era,lamps,solids,root),compile(renderer,camera,era))
}
