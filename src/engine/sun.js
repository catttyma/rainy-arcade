// Sun shadow window for 2126: follows the walker in snapped steps, redrawn only when it moves.
import * as T from 'three/webgpu'
import {Fn,If,PCFShadowFilter,abs,clamp,dot,float,ivec2,max,mix,normalWorldGeometry,positionWorld,renderGroup,sign,smoothstep,texture,texture3D,textureLoad,uniform,vec2,vec3,vec4} from 'three/tsl'
import {place} from '../place.js'
import {cloudShade,fields,grid,sunColor,sunVector} from './shared.js'
const dummy=new T.DepthTexture(1,1);dummy.compareFunction=T.LessEqualCompare
export const sunMap=texture(dummy),sunMatrix=uniform(new T.Matrix4()).setGroup(renderGroup),sunReady=uniform(0).setGroup(renderGroup)
let at=null
const SIZE=4096,WIDE=52,DEEP=169,X=new T.Vector3(0,1,0).cross(sunVector).normalize(),Y=new T.Vector3().crossVectors(sunVector,X) // the light's own axes
export function followSun(sun,camera){
  if(!sun)return
  const s=6,e=camera.matrixWorld.elements,z=Math.max(place.sunZ?.[0]??-34,Math.min(place.sunZ?.[1]??34,Math.round((camera.position.z-e[10]*(place.sunAhead??13))/s)*s))
  if(z===at)return
  at=z;const t=sun.target.position.set(0,place.sunY?.(z)??2,z),cell=WIDE/SIZE
  // Whole shadow texels only: every edge falls on the same texels as before, so nothing moves when the window does.
  for(const a of[X,Y]){const d=t.dot(a);t.addScaledVector(a,Math.round(d/cell)*cell-d)}
  sun.position.copy(t).addScaledVector(sunVector,95);sun.updateMatrixWorld();sun.target.updateMatrixWorld();sun.shadow.needsUpdate=true
}
export function bindSun(sun){
  const t=sun?.shadow.map?.depthTexture;if(!t)return
  if(sunMap.value!==t)sunMap.value=t
  sunMatrix.value.copy(sun.shadow.matrix);sunReady.value=1
}
const coarse=p=>texture3D(fields.later.fog,clamp(p.sub(vec3(grid.ox,grid.oy,grid.oz)).div(grid.pitch).div(vec3(grid.nx,grid.ny,grid.nz)),0,1)).level(float(0)).a
const rim=uv=>max(abs(uv.x.sub(.5)),abs(uv.y.sub(.5)))
// 1 lit, 0 shaded, for volumetrics and water; the baked grid answers outside the shadow window.
export const sunAt=p=>{
  const c=sunMatrix.mul(vec4(p,1)).xyz.toVar()
  const hit=sunMap.sample(vec2(c.x,c.y.oneMinus())).compare(c.z.sub(.0004)).level(float(0))
  return mix(hit,coarse(p),max(smoothstep(.47,.495,rim(c.xy)),sunReady.oneMinus())).mul(cloudShade(p))
}
// Sets up what surfaces see of the sun: the shadow map inside its window, the baked grid beyond, a soft change between.
// Strong GPUs get shadows that are crisp at the foot and widen with the distance to what casts them. The sample pattern is the
// same in every pixel (no noise, so no shimmer) and lies in the plane of the surface, which leaves no acne to hide with bias.
const disk=(i,n)=>{const r=Math.sqrt((i+.5)/n),a=i*2.399963;return[Math.cos(a)*r,Math.sin(a)*r]}
export function castSun(sun,weak){
  const p=positionWorld,sh=sun.shadow;sh.bias=weak?-.00025:-.0001;sh.normalBias=weak?.03:.015
  const w=sunMatrix.mul(vec4(p,1)).xy
  sun.colorNode=Fn(()=>{const k=float(1).toVar();If(rim(w).greaterThan(.5),()=>{k.assign(coarse(p))});return vec3(...sunColor).mul(k).mul(cloudShade(p))})()
  sh.filterNode=o=>Fn(()=>{
    const {depthTexture,shadowCoord}=o,c=vec3(shadowCoord).toVar(),lit=float(1).toVar()
    if(weak)lit.assign(PCFShadowFilter(o))
    else{
      const n=normalWorldGeometry,nz=dot(n,vec3(...sunVector)),tilt=vec2(dot(n,vec3(...X)),dot(n,vec3(...Y)).negate()).div(sign(nz).mul(max(abs(nz),.2))).div(DEEP).toVar() // depth per metre across the map
      const SEEK=.05,far=float(0).toVar(),hits=float(0).toVar(),N=16,K=28
      for(let i=0;i<N;i++){const [x,y]=disk(i,N),o=vec2(x*SEEK,y*SEEK),d=textureLoad(depthTexture,ivec2(clamp(c.xy.add(o.div(WIDE)),0,.9999).mul(SIZE))).r,gap=c.z.add(dot(o,tilt)).sub(d).toVar(),b=smoothstep(.0001,.0004,gap);far.addAssign(gap.mul(b));hits.addAssign(b)}
      If(hits.greaterThan(.01),()=>{
        const r=clamp(far.div(hits).mul(DEEP*.0055),.016,SEEK).toVar(),sum=float(0).toVar()
        for(let i=0;i<K;i++){const o=vec2(...disk(i,K)).mul(r).toVar();sum.addAssign(texture(depthTexture,c.xy.add(o.div(WIDE))).compare(c.z.add(dot(o,tilt))).level(float(0)))}
        lit.assign(sum.div(K))
      })
    }
    const e=rim(c.xy).toVar();If(e.greaterThan(.46),()=>{lit.assign(mix(lit,coarse(p),smoothstep(.46,.485,e)))})
    return lit
  })()
}
