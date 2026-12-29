// Air light: the engine's baked glow plus a coarse volume of the dominant lamp direction, a top-down cover map and a tiling noise,
// shared by rain, splashes, steam and mist. One lookup per particle, evaluated in the vertex stage.
import * as T from 'three/webgpu'
import {Fn,float,int,ivec2,vec2,vec3,vec4,texture,texture3D,textureLoad,uniform,positionWorld,normalize,dot,max,pow,clamp,length,cameraPosition,floor,sin,fract} from 'three/tsl'
import {random} from '../kit.js'
import {glowAt} from '../engine/shared.js'

const X=4,Y=14,Z0=-50,Z1=62,NX=10,NY=18,NZ=124
export const wrap=(a,n)=>a.sub(floor(a.div(n)).mul(n)) // positive modulo; WGSL % keeps the sign
export const rnd=(a,b=0,c=0)=>fract(sin(vec3(a,b,c).dot(vec3(12.9898,78.233,37.719))).mul(43758.5453))

// Sum of lamps with distance falloff. Lamps behind the facade only reach the road through the arcade opening.
export function airLight(lamps){
  const n=NX*NY*NZ,dir=new Float32Array(n*4)
  const px=i=>-X+(i+.5)/NX*2*X,py=i=>(i+.5)/NY*Y,pz=i=>Z0+(i+.5)/NZ*(Z1-Z0)
  for(const l of lamps){
    const [lx,ly,lz]=l.pos,p=l.power,c=l.color,reach=Math.min(l.range||12,13)
    const d=l.dir,k=d?1/Math.hypot(...d):0,area=.35+(l.size?l.size[0]*l.size[1]*.25:0)
    const a=Math.max(0,Math.floor((lz-reach-Z0)/(Z1-Z0)*NZ)),b=Math.min(NZ-1,Math.ceil((lz+reach-Z0)/(Z1-Z0)*NZ))
    for(let z=a;z<=b;z++)for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){
      const dx=lx-px(x),dy=ly-py(y),dz=lz-pz(z),r2=dx*dx+dy*dy+dz*dz,r=Math.sqrt(r2)
      if(r>reach)continue
      if(Math.abs(lx)>4.05){ // height at which the sight line crosses the facade plane
        const s=(Math.sign(lx)*4-px(x))/dx;if(py(y)+dy*s>3.6)continue
      }
      let e=p/(r2+area)*(1-(r/reach)**4);if(d)e*=Math.max(.06,-(d[0]*dx+d[1]*dy+d[2]*dz)*k/(r+.01)*.94+.06)
      const i=(x+NX*(y+NY*z))*4,lum=e*(c.r*.3+c.g*.5+c.b*.2)
      dir[i]+=dx/(r+.01)*lum;dir[i+1]+=dy/(r+.01)*lum;dir[i+2]+=dz/(r+.01)*lum;dir[i+3]+=lum
    }
  }
  const make=a=>{
    const h=new Uint16Array(a.length);for(let i=0;i<h.length;i++)h[i]=T.DataUtils.toHalfFloat(Math.min(a[i],200))
    const t=new T.Data3DTexture(h,NX,NY,NZ);t.format=T.RGBAFormat;t.type=T.HalfFloatType;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t
  }
  const b=make(dir),train=uniform(vec4(0,0,0,0)) // x centre, half length, brightness
  const coord=p=>vec3(p.x.add(X).div(2*X),p.y.div(Y),p.z.sub(Z0).div(Z1-Z0))
  const colour=p=>glowAt('now',p)
  return{train,colour,
    // Drops bend light forward: much brighter when a lamp stands behind them.
    drop:Fn(([p])=>{
      const c=colour(p),d=texture3D(b,coord(p)).level(0),v=normalize(p.sub(cameraPosition))
      const lean=length(d.xyz).div(max(d.w,1e-4)),f=max(0,dot(v,d.xyz.div(max(length(d.xyz),1e-4))))
      const windows=vec3(1,.86,.62).mul(train.z).mul(clamp(p.z.add(34).div(-12),0,1)).mul(clamp(p.y.sub(2).div(6),0,1)).mul(clamp(float(1).sub(p.x.sub(train.x).abs().sub(train.y).div(6)),0,1))
      return c.mul(float(.22).add(pow(f,5).mul(3.4).mul(lean)).add(lean.oneMinus().mul(.25))).add(windows)
    })}
}

// Height of the topmost static surface, rendered once from above after the engine has merged the scene.
// Rain only exists above it, so arcades, stall roofs, umbrellas and the viaduct all give shelter.
const CX=14,CZ0=-66,CZ1=70,PX=24
export function coverMap(ctx){
  const w=CX*2*PX,h=(CZ1-CZ0)*PX,rt=new T.RenderTarget(w,h,{type:T.HalfFloatType,format:T.RGBAFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:true})
  rt.texture.generateMipmaps=false
  let done=false
  const size=vec2(w,h)
  return{
    at:Fn(([x,z])=>{
      const q=vec2(x.add(CX).div(2*CX),z.sub(CZ0).div(CZ1-CZ0)),i=clamp(q.mul(size),vec2(0),size.sub(1))
      return textureLoad(rt.texture,ivec2(int(i.x),int(i.y)),int(0)).x
    }),
    render(){
      if(done)return;done=true
      const {renderer:r,scene,root}=ctx,cam=new T.OrthographicCamera(-CX,CX,(CZ1-CZ0)/2,-(CZ1-CZ0)/2,.1,60)
      cam.position.set(0,40,(CZ0+CZ1)/2);cam.up.set(0,0,-1);cam.lookAt(0,0,(CZ0+CZ1)/2);cam.updateMatrixWorld()
      const m=new T.MeshBasicNodeMaterial({side:T.DoubleSide});m.fog=false;m.toneMapped=false;m.colorNode=vec3(positionWorld.y)
      // Draw merged meshes through a private scene: shared geometry, no lights, no background.
      const s=new T.Scene();s.background=null;s.matrixWorldAutoUpdate=false
      root.updateMatrixWorld(true)
      root.traverse(o=>{if(o.isMesh&&o.visible&&!o.isInstancedMesh&&o.geometry.attributes.position){const c=new T.Mesh(o.geometry,m);c.matrixAutoUpdate=false;c.matrixWorld.copy(o.matrixWorld);c.matrix.copy(o.matrixWorld);c.frustumCulled=false;s.add(c)}})
      const old=r.getRenderTarget(),tm=r.toneMapping,cc=r.getClearColor(new T.Color()),ca=r.getClearAlpha(),mrt=r.getMRT?.()
      r.setMRT?.(null);r.toneMapping=T.NoToneMapping;r.setClearColor(0,0);r.setRenderTarget(rt);r.render(s,cam)
      r.setRenderTarget(old);r.toneMapping=tm;r.setClearColor(cc,ca);if(mrt)r.setMRT(mrt)
    }
  }
}

// Tiling fractal noise. r: billows, g: independent fbm, b: fine streaks.
export function airNoise(){
  const N=128,R=random(811),out=new Uint8Array(N*N*4),fields=[]
  const field=()=>{
    const f=new Float32Array(N*N);let amp=.5
    for(let o=4;o<=64;o*=2,amp*=.52){
      const g=Float32Array.from({length:o*o},()=>R())
      for(let y=0;y<N;y++)for(let x=0;x<N;x++){
        const u=x/N*o,v=y/N*o,i=u|0,j=v|0,a=u-i,b=v-j,s=a*a*(3-2*a),t=b*b*(3-2*b),i1=(i+1)%o,j1=(j+1)%o
        f[y*N+x]+=amp*((g[j*o+i]*(1-s)+g[j*o+i1]*s)*(1-t)+(g[j1*o+i]*(1-s)+g[j1*o+i1]*s)*t)
      }
    }
    return f
  }
  for(let k=0;k<3;k++){const f=field();let a=9,b=-9;for(const q of f){if(q<a)a=q;if(q>b)b=q}fields.push(f.map(q=>(q-a)/(b-a)))}
  for(let i=0;i<N*N;i++){for(let k=0;k<3;k++)out[i*4+k]=fields[k][i]*255;out[i*4+3]=255}
  const t=new T.DataTexture(out,N,N,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true
  return uv=>texture(t,uv)
}

// Instanced quads with per-instance vec4 data; vertices are placed entirely by the material.
export function quads(count,data,material,order=5){
  const p=new T.PlaneGeometry(1,1),g=new T.InstancedBufferGeometry();g.index=p.index
  g.setAttribute('position',p.attributes.position);g.setAttribute('uv',p.attributes.uv);g.setAttribute('normal',p.attributes.normal)
  for(const [k,a] of Object.entries(data))g.setAttribute(k,new T.InstancedBufferAttribute(a,a.length/count))
  g.instanceCount=count
  const m=new T.Mesh(g,material);m.frustumCulled=false;m.castShadow=m.receiveShadow=false;m.matrixAutoUpdate=false;m.renderOrder=order;m.userData.noReflect=true;return m
}
// Additive particles add their coverage to the frame's alpha (1 = opaque scene), which the engine's TAA may read
// as a "do not average me away" mask. Coverage goes in opacityNode and does not scale the colour.
export function air(o={}){
  const m=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,...(o.blending?{}:{blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor}),...o});m.fog=false;return m
}
export const cover=c=>clamp(dot(c,vec3(.3,.6,.1)).mul(7),0,1) // coverage from brightness
