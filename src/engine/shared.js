// OWNER: engine agent. Lighting helpers for custom TSL materials of the other modules.
//
//  * MeshStandard/MeshPhysicalNodeMaterial in ctx.scene are lit AUTOMATICALLY by the baked light volume, the
//    reflection probe and (2126) the sun: do nothing. `lit(material)` exists for symmetry and returns it unchanged.
//  * MeshBasicNodeMaterial / custom fragments (steam, rain, drops, mist, smoke): multiply your colour by
//        lightNode(ctx.era)                     light arriving at positionWorld from everywhere (white = 1 x albedo)
//        lightNode(ctx.era, p, n)               light arriving on a surface with world normal n at world position p
//    Both return linear RGB radiance of a white diffuse body, in the same units as `glow`.
//  * openSky(era, p)  0..1: can rain fall / the sky be seen straight above world position p (needs ctx.solid roofs).
//  * noiseA / noiseB   shared tiling 512 px textures: A = r broad fbm, g cracks, b finer fbm, a white noise;
//                      B = rg slope of the grain, b grain height, a pebble distance. `noise(uv)` samples A.
//  * seconds           renderGroup uniform with the world time.   sunDir  TSL vec3 towards the 2126 sun.
//  * cloudShade(p)    0..1 share of the 2126 sun left by drifting clouds; the sun and sunAt include it already.
//  * skyColor(era,dir) TSL sky radiance.
import * as T from 'three/webgpu'
import {Fn,If,abs,clamp,cubeTexture,dot,exp,float,floor,fract,max,min,mix,normalize,positionWorld,positionViewDirection,normalView,normalWorld,
  cameraWorldMatrix,roughness,pow,select,smoothstep,texture,texture3D,uniform,vec2,vec3,vec4,renderGroup,sin} from 'three/tsl'
import {random} from '../kit.js'
import {place} from '../place.js'

export const seconds=uniform(0).setGroup(renderGroup)
export const sunVector=new T.Vector3(...place.sun).normalize()
export const sunDir=vec3(sunVector.x,sunVector.y,sunVector.z)
export const sunColor=[14,10,5.8]            // irradiance of the 2126 sun on a surface facing it
export const grid=place.grid
export const roof=place.roof
export const waterLevel=.22
// How much of the 2126 sun thin clouds let through at p, 0..1: patches some 40 m wide sliding along the ground at walking
// pace or less. Plain sines: they cost next to nothing inside the mist march, and nothing repeats within sight.
export const cloudShade=p=>{
  const q=vec3(p),k=sunVector,x=q.x.sub(q.y.mul(k.x/k.y)).add(seconds.mul(.42)),z=q.z.sub(q.y.mul(k.z/k.y)).add(seconds.mul(.55))
  const n=sin(x.mul(.083).add(z.mul(.061))).add(sin(z.mul(.137).sub(x.mul(.052)).add(1.7)).mul(.7)).add(sin(x.mul(.171).add(z.mul(.098)).add(4.1)).mul(.4))
  return smoothstep(-1.5,.5,n).mul(.3).add(.7)
}

function data3(w,h,d){const t=new T.Data3DTexture(new Uint16Array(w*h*d*4),w,h,d);t.format=T.RGBAFormat;t.type=T.HalfFloatType;t.minFilter=t.magFilter=T.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;return t}
function field(){
  const r=new T.DataTexture(new Uint8Array(roof.nx*roof.nz*4),roof.nx,roof.nz);r.minFilter=r.magFilter=T.LinearFilter;r.needsUpdate=true
  return{cube:data3(grid.nx*6,grid.ny,grid.nz),fog:data3(grid.nx,grid.ny,grid.nz),roof:r,probe:null}
}
export const fields={now:field(),later:field()}
const black=new T.CubeTexture(Array.from({length:6},()=>{const c=document.createElement('canvas');c.width=c.height=4;return c}));black.needsUpdate=true
export const probeNodes={now:cubeTexture(black),later:cubeTexture(black)}
export const blackCube=black

// --- tiling noise -----------------------------------------------------------------------------------------------
const N=512
function fbm(rng,first,octaves,gain){
  const out=new Float32Array(N*N);let w=1,total=0
  for(let o=0,k=first;o<octaves&&k<=N;o++,k*=2,w*=gain){
    const g=Float32Array.from({length:k*k},rng),s=N/k;total+=w
    for(let y=0;y<N;y++){const v=y/s,j=v|0,a=v-j,ty=a*a*(3-2*a),r0=j*k,r1=(j+1)%k*k
      for(let x=0;x<N;x++){const u=x/s,i=u|0,b=u-i,tx=b*b*(3-2*b),i1=(i+1)%k
        const p=g[r0+i],q=g[r1+i];out[y*N+x]+=w*((p+(g[r0+i1]-p)*tx)*(1-ty)+(q+(g[r1+i1]-q)*tx)*ty)}}
  }
  for(let i=0;i<out.length;i++)out[i]/=total
  return out
}
function tiling(data){const t=new T.DataTexture(data,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
function makeNoise(){
  const rng=random(90417),a=fbm(rng,4,7,.6),c=fbm(rng,16,5,.62),grain=fbm(rng,64,3,.7)
  const cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d',{willReadFrequently:true});g.strokeStyle='#fff'
  const crack=(x,y,t,n,w)=>{for(let i=0;i<n;i++){t+=(rng()-.5)*1.1;const u=x+Math.cos(t)*(2+7*rng()),v=y+Math.sin(t)*(2+7*rng());g.lineWidth=w*(1-i/n)+.35
    for(const dx of[-N,0,N])for(const dy of[-N,0,N]){if(u+dx<-9||u+dx>N+9||v+dy<-9||v+dy>N+9)continue;g.beginPath();g.moveTo(x+dx,y+dy);g.lineTo(u+dx,v+dy);g.stroke()}
    if(w>.8&&rng()<.15)crack(u,v,t+(rng()<.5?-1:1),10+rng()*8,w*.5);x=u;y=v}}
  for(let i=0;i<13;i++)crack(rng()*N,rng()*N,rng()*6.28,16+rng()*26,.7+rng()*1.3)
  const px=g.getImageData(0,0,N,N).data
  // Rounded pebbles: distance to the nearest of a jittered 48 x 48 lattice.
  const K=48,s=N/K,pt=Float32Array.from({length:K*K*2},rng),peb=new Float32Array(N*N)
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/s,v=y/s,i=u|0,j=v|0;let m=9
    for(let b=-1;b<2;b++)for(let e=-1;e<2;e++){const q=((j+b+K)%K*K+(i+e+K)%K)*2,dx=i+e+pt[q]-u,dy=j+b+pt[q+1]-v;m=Math.min(m,dx*dx+dy*dy)}
    peb[y*N+x]=Math.max(0,1-Math.sqrt(m)*1.35)}
  const A=new Uint8Array(N*N*4),B=new Uint8Array(N*N*4),h=i=>grain[i]*.55+c[i]*.45+peb[i]*.22
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,o=i*4
    A[o]=Math.min(255,Math.max(0,((a[i]-.5)*1.75+.5)*255));A[o+1]=px[o+3];A[o+2]=Math.min(255,Math.max(0,((c[i]-.5)*1.7+.5)*255));A[o+3]=rng()*255
    const dx=h(y*N+(x+1)%N)-h(y*N+(x+N-1)%N),dy=h((y+1)%N*N+x)-h((y+N-1)%N*N+x)
    B[o]=Math.min(255,Math.max(0,128+dx*420));B[o+1]=Math.min(255,Math.max(0,128+dy*420));B[o+2]=grain[i]*255;B[o+3]=peb[i]*255}
  return[tiling(A),tiling(B)]
}
export const [noiseA,noiseB]=makeNoise()
export const noise=uv=>texture(noiseA,uv)

// --- sampling of the baked light --------------------------------------------------------------------------------
const org=vec3(grid.ox,grid.oy,grid.oz),dims=vec3(grid.nx,grid.ny,grid.nz),lod0=float(0)
// 0..1: the bell of the tea house blows the valley fog apart (2026 only).
export const clearing=uniform(0).setGroup(renderGroup)
const inside=place.fade?p=>{const f=place.fade;return max(max(smoothstep(...f.x,abs(p.x)),max(smoothstep(...f.z1,p.z),smoothstep(...f.z0,p.z))),smoothstep(...f.y,p.y)).oneMinus()}:p=>max(max(smoothstep(11,15,abs(p.x)),smoothstep(62,70,abs(p.z))),smoothstep(14,22,p.y)).oneMinus()
const outer=(era,n)=>{const u=n.y.mul(.5).add(.5);return era==='now'?mix(vec3(.045,.036,.034),vec3(.05,.055,.085),u):mix(vec3(.62,.6,.5),vec3(1.5,2,2.5),u)}
// Irradiance on normal n (ambient cube; technique after norio/tokyo-platform, MIT).
export const irradiance=(era,p0,n0,push=.3)=>Fn(()=>{
  const p=vec3(p0).toVar(),n=vec3(n0).toVar(),n2=n.mul(n).toVar()
  const q=clamp(p.add(n.mul(push)).sub(org).div(grid.pitch),vec3(.5),dims.sub(.5)).div(dims).toVar()
  const face=(f,w)=>texture3D(fields[era].cube,vec3(f.add(q.x).div(6),q.y,q.z)).level(lod0).rgb.mul(w)
  const e=face(select(n.x.greaterThanEqual(0),float(0),float(1)),n2.x).add(face(select(n.y.greaterThanEqual(0),float(2),float(3)),n2.y)).add(face(select(n.z.greaterThanEqual(0),float(4),float(5)),n2.z))
  return mix(outer(era,n),era==='later'?e.add(vec3(.17,.19,.17)):e,inside(p)) // a little sky always finds its way in
})()
// Mean radiance arriving at a point; also what airborne particles scatter.
export const glowAt=(era,p)=>mix(outer(era,vec3(0,.3,0)).div(Math.PI),texture3D(fields[era].fog,clamp(p.sub(org).div(grid.pitch).div(dims),vec3(0),vec3(1))).level(lod0).rgb,inside(p))
export const lightNode=(era,p=positionWorld,n=null)=>n?irradiance(era,p,n).div(Math.PI):glowAt(era,vec3(p))
export const lit=m=>m
export const openSky=(era,p)=>{const h=texture(fields[era].roof,vec2(p.x.sub(grid.ox).div(roof.nx*roof.pitch),p.z.sub(grid.oz).div(roof.nz*roof.pitch))).level(lod0).r.mul(32);return smoothstep(-.22,-.02,p.y.sub(h))}
const luma=c=>dot(c,vec3(.25,.65,.1))
// Radiance reflected towards the eye along world direction r: local volume for rough lobes, parallax-corrected probe for glossy ones.
export const reflectionAt=(era,p,r,rough)=>Fn(()=>{
  const d=vec3(r).toVar(),wide=irradiance(era,p,d,.45).div(Math.PI).toVar()
  const c=place.eye?vec3(...place.eye):vec3(0,2.4,era==='now'?6:4),lo=place.lo?vec3(...place.lo):vec3(-7.6,-.02,-60),hi=place.hi?vec3(...place.hi):vec3(7.6,16,60),q=clamp(p,lo.add(.1),hi.sub(.1))
  const safe=select(abs(d).lessThan(.0001),vec3(.0001),d),t=max(lo.sub(q).div(safe),hi.sub(q).div(safe)),hit=q.add(d.mul(min(t.x,min(t.y,t.z)))).sub(c)
  const probe=probeNodes[era],sharp=probe.sample(hit).level(rough.mul(6)).rgb,mean=probe.sample(hit).level(6).rgb
  const gain=clamp(luma(wide).add(.004).div(luma(mean).add(.004)),.08,1.6)
  return mix(sharp.mul(gain),wide,smoothstep(.3,.75,rough))
})()

// The passing metro: a strip of lit windows above the viaduct deck, cut off by the deck edge. xy: centre x, strength.
export const train=uniform(new T.Vector2()).setGroup(renderGroup)
const trainLight=(p,n)=>{
  const at=vec3(clamp(p.x,train.x.sub(46),train.x.add(46)),10.4,-52),v=at.sub(p).toVar(),d2=dot(v,v),dz=abs(v.z),seen=smoothstep(-.8,1.2,p.y.sub(8.8).add(dz.sub(4.5).mul(.5)))
  return vec3(1,.9,.74).mul(max(dot(v,n),0).div(d2.add(6).mul(pow(d2.add(1),.25)))).mul(seen).mul(train.y).mul(7)
}

export class VolumeLight extends T.Light{constructor(era){super(0xffffff,1);this.era=era;this.isVolumeLight=true}}
class VolumeLightNode extends T.AnalyticLightNode{
  static get type(){return'VolumeLightNode'}
  setup(b){
    const {era}=this.light,c=b.context,p=positionWorld
    c.irradiance.addAssign(irradiance(era,p,normalWorld))
    if(era==='now'&&place.train)c.irradiance.addAssign(trainLight(p,normalWorld))
    const r=positionViewDirection.negate().reflect(normalView),mixed=mix(r,normalView,pow(roughness,4)).normalize().transformDirection(cameraWorldMatrix)
    c.radiance.addAssign(reflectionAt(era,p,mixed,roughness))
  }
}
VolumeLight.registerNode(VolumeLightNode)

// --- sky --------------------------------------------------------------------------------------------------------
const cloud=(d,scale,drift)=>{const u=d.xz.div(max(d.y.add(.12),.06)).mul(scale).add(seconds.mul(drift));const a=texture(noiseA,u).level(float(1)).r,b=texture(noiseA,u.mul(2.7).add(.37)).level(float(1)).b;return a.mul(.68).add(b.mul(.32))}
export const skyColor=(era,dir)=>Fn(()=>{
  const d=normalize(vec3(dir)).toVar(),up=max(d.y,0)
  if(era==='now'){
    const n=cloud(d,.055,.0016),low=exp(up.mul(-4.2))
    const lit=mix(vec3(.013,.016,.03),vec3(.085,.055,.062),low)
    return lit.mul(float(.55).add(n.mul(1.1))).add(vec3(.05,.026,.018).mul(exp(up.mul(-13))))
  }
  const mu=max(dot(d,sunDir),0),side=dot(d.xz,normalize(sunDir.xz)).toVar()
    // Pale haze, clear blue, deep zenith. At y 0 this is the horizon colour that tea-vista-air.js repeats.
    const base=mix(mix(vec3(.98,1.02,.95),mix(vec3(.34,.60,.86),vec3(.52,.74,.90),smoothstep(-.6,.9,side)),exp(up.mul(-7)).oneMinus()),vec3(.085,.235,.56),exp(up.mul(up).mul(-2.6)).oneMinus()).toVar()
    base.addAssign(vec3(.30,.09,.04).mul(smoothstep(.1,-.9,side)).mul(up.mul(9)).mul(exp(up.mul(-9)))) // a last blush opposite the sun
  base.addAssign(vec3(1.7,1.05,.42).mul(pow(mu,7)).mul(.55)).addAssign(vec3(3,2.1,1.1).mul(pow(mu,90)))
  // High ice cloud: combed streaks in loose fields, thin enough for the blue to show through.
  const v=d.xz.div(d.y.add(.2).max(.08)).toVar(),w=vec2(v.x.mul(.86).add(v.y.mul(.51)),v.y.mul(.86).sub(v.x.mul(.51))).toVar(),drift=seconds.mul(.0004)
  const bend=texture(noiseA,w.mul(.05).add(.61)).level(float(2)).r.sub(.5),comb=vec2(w.x.mul(.045).add(drift),w.y.mul(.21).add(bend.mul(.28)))
  const ice=texture(noiseA,comb).level(float(1)).r.mul(.6).add(texture(noiseA,comb.mul(vec2(2.3,3.1)).add(.19)).level(float(1.5)).b.mul(.4)),field=smoothstep(.3,.68,texture(noiseA,v.mul(.037).add(vec2(.83,.27))).level(float(2)).r)
  base.assign(mix(base,vec3(1.12,1.1,1.06).add(vec3(1.5,1,.5).mul(pow(mu,10))),smoothstep(.36,.74,ice).mul(field.mul(.8).add(.2)).mul(smoothstep(.015,.16,d.y)).mul(.62)))
  const n=cloud(d,.045,.0007),m=smoothstep(.5,.74,n).mul(smoothstep(.02,.2,d.y))
  const edge=cloud(normalize(d.add(sunDir.mul(.05))),.045,.0007)
  const shade=clamp(n.sub(edge).mul(5).add(.62),.2,1.3)
  base.assign(mix(base,mix(vec3(.55,.63,.76),vec3(1.7,1.5,1.24),shade).add(vec3(2,1.3,.6).mul(pow(mu,12))),m.mul(.86)))
  const hill=smoothstep(.002,-.02,d.y);base.assign(mix(base,vec3(.9,.98,.9),hill))
  return base.add(vec3(90,68,40).mul(smoothstep(.99965,.9999,mu)))
})()
