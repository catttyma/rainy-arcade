// OWNER: engine agent. createMaterials(era) -> {uber, atlas(labels), glass(m), single(m)}
// One uber material evaluates every finish in world space from the vertex attributes `color` and `pbr`
// (roughness, metalness, glow, finish id; whole parts of the first two: half sizes in mm, see edges() in bake.js). Structure of the node material after norio/tokyo-platform (MIT).
import {ringSlope} from './walker.js'
import * as T from 'three/webgpu'
import {Discard,Fn,If,abs,dFdx,dFdy,attribute,cameraPosition,cameraViewMatrix,clamp,cos,diffuseColor,dot,exp,float,floor,fract,fwidth,length,mat3,materialReference,max,min,mix,
  normalView,normalWorld,normalWorldGeometry,normalize,positionViewDirection,positionWorld,pow,screenCoordinate,screenUV,select,sign,sin,smoothstep,step,texture,uniform,uv,vec2,vec3,vec4,vertexColor,renderGroup} from 'three/tsl'
import {place} from '../place.js'
import {fields,glowAt,irradiance,noiseA,noiseB,openSky,seconds,waterLevel} from './shared.js'

// Planar reflection of the current frame, drawn by engine/reflect.js. xy: blur scale by quality.
const blank=new T.DataTexture(new Uint8Array(4),1,1);blank.needsUpdate=true
export const planar={now:texture(blank),later:texture(blank),blank,on:uniform(1).setGroup(renderGroup)}
// Looked up through the camera that drew it, so anti-aliasing jitter does not shake the reflection.
const mirrorView={now:uniform(new T.Matrix4()).setGroup(renderGroup),later:uniform(new T.Matrix4()).setGroup(renderGroup)}
export const setMirrorView=(era,cam)=>mirrorView[era].value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
export const mirrorUV=(era,p)=>{const c=mirrorView[era].mul(vec4(p,1));return vec2(c.x,c.y.negate()).div(c.w.max(1e-3)).mul(.5).add(.5)}
export const jitterTick=uniform(0).setGroup(renderGroup)
export const mirrorLevel=uniform(-1e3).setGroup(renderGroup)

const TAU=Math.PI*2
// Expanding raindrop rings; returns a surface slope.
export const rainRings=(q,scale,rate,foot)=>{
  const g=q.mul(scale),cell=floor(g),h=texture(noiseA,cell.add(.5).div(512)).level(float(0)),t=fract(seconds.mul(rate).add(h.a)),k=texture(noiseA,cell.add(floor(seconds.mul(rate).add(h.a)).mul(7)).add(.5).div(512)).level(float(0)).a
  const d=fract(g).sub(vec2(k,h.a).mul(.3).add(.35)),r=length(d),u=r.sub(t.mul(.29)),w=exp(abs(u).mul(-26)).mul(sin(u.mul(70))).mul(smoothstep(0,.14,t)).mul(t.oneMinus()).mul(smoothstep(.05,.018,foot.mul(scale))).mul(smoothstep(.35,.24,r))
  return d.div(max(r,.02)).mul(w)
}

class SurfaceLighting extends T.PhysicalLightingModel{
  constructor(m){super();this.m=m}
  indirectSpecular(b){
    const v=this.m.vars
    // No bright reflections out of joints; the mirror's eleven samples only where there is a mirror.
    if(v?.cave)b.context.radiance.mulAssign(v.cave)
    if(v?.mirror)If(v.mirror.greaterThan(.004),()=>{const rad=b.context.radiance,m=planarSample(v);rad.assign(mix(rad,m,v.mirror))})
    super.indirectSpecular(b)
  }
}
// Vertical, roughness-scaled smear of the mirror image: neon runs down wet asphalt.
function planarSample(v){
  const tex=planar.now,st=mirrorUV('now',vec3(positionWorld.x,0,positionWorld.z)),dist=max(1,length(cameraPosition.sub(positionWorld))),r=v.rough
  const bend=v.slope.mul(vec2(.1,.16)).mul(smoothstep(.02,.3,r).oneMinus().mul(.8).add(.2)),c=st.add(vec2(bend.x,bend.y)).toVar()
  const reach=r.mul(.74).div(dist.mul(.035).add(1)).toVar(),lod=clamp(r.mul(5.2),0,2.6),sum=vec3(0).toVar(),hop=fract(float(52.9829189).mul(fract(dot(screenCoordinate.xy.add(jitterTick.mul(5.588)),vec2(.06711056,.00583715))))).sub(.5)
  let total=0;const K=11
  for(let i=0;i<K;i++){const o=(i+.5)/K*2-1,w=Math.exp(-o*o*3.2);total+=w;const y=float(o).add(hop.mul(2/K)).toVar();sum.addAssign(tex.sample(clamp(c.add(vec2(hop.mul(reach).mul(.07).mul(i%2?1:-1),reach.mul(y).mul(abs(y).mul(.7).add(.3)))),vec2(.002),vec2(.998))).level(lod).rgb.min(vec3(12)).mul(w))}
  return sum.div(total)
}

export class Surface extends T.MeshStandardNodeMaterial{
  constructor(era,map=null,lite=false){super();this.era=era;this.art=map;this.map=map; // a reference: pages share one program but bind their own texture
    this.lite=lite;this.vars=null;this.userData={surface:true}}
  static get type(){return'StreetSurface'}
  customProgramCacheKey(){return super.customProgramCacheKey()+['street',this.era,!!this.art,this.lite].join('-')}
  reflection(){return this.mirrorMaterial??=new Surface(this.era,this.art,true)}
  setupLightingModel(){return this.lite?super.setupLightingModel():new SurfaceLighting(this)}
  setupDiffuseColor(b){
    const now=this.era==='now',p=positionWorld,pbr=attribute('pbr','vec4')
    if(this.lite)If(p.y.lessThan(mirrorLevel.add(.004)),()=>{Discard()})
    const base=(this.art?materialReference('map','texture').rgb:vertexColor().rgb).toVar()
    diffuseColor.assign(vec4(base,1))
    const col=base.toVar(),rough=fract(pbr.x).sub(.1).div(.6).toVar(),metal=clamp(fract(pbr.y).sub(.1).div(.6),0,1).toVar(),glow=float(pbr.z).mul(smoothstep(170,60,length(cameraPosition.sub(p))).mul(.75).add(.25)),slope=vec2(0).toVar()
    const v=this.vars={rough,metal,slope,glow}
    if(this.lite){v.emit=base.mul(glow);const haze=exp(length(cameraPosition.sub(p)).mul(now?-.016:-.006));v.haze=haze;diffuseColor.rgb.assign(col.mul(now?.75:.9));rough.assign(.9);return}
    // The margin matters: on level ground both sides are 0, rounding decided, and the whole floor turned by 90 degrees with the view.
    const g=normalWorldGeometry,a=abs(g).toVar(),top=step(.62,a.y).toVar(),sx=step(a.z.add(.004),a.x)
    // T and B span the dominant plane; q are metres in it.
    const swap=sx.mul(top)
    const Tx=mix(mix(vec3(1,0,0),vec3(0,0,1),sx),mix(vec3(1,0,0),vec3(0,0,1),swap),top).toVar(),By=mix(vec3(0,1,0),mix(vec3(0,0,1),vec3(1,0,0),swap),top).toVar()
    const q=vec2(dot(p,Tx),dot(p,By)).toVar(),px=fwidth(q).toVar(),dist=length(cameraPosition.sub(p))
    const id=floor(pbr.w.add(.5)).toVar(),is=k=>abs(id.sub(k)).lessThan(.5)
    // Each scale is laid at its own angle, so no blot ever comes back in line along a wall or the road. On walls the largest stays
    // upright: it decides where plaster has fallen.
    const turn=(a,k)=>vec2(q.x.mul(Math.cos(a)*k).sub(q.y.mul(Math.sin(a)*k)),q.x.mul(Math.sin(a)*k).add(q.y.mul(Math.cos(a)*k)))
    const stain=texture(noiseA,mix(q.mul(.117),turn(.23,.117),top)).toVar(),fine=texture(noiseA,turn(.71,.73)).toVar(),runs=texture(noiseA,q.mul(vec2(1.3,.07))).toVar()
    const grain=texture(noiseB,q.mul(1.83)).toVar(),n2=grain.rg.mul(2).sub(1).toVar(),height=grain.b.toVar(),bump=float(.03).toVar(),worn=float(0).toVar()
    // How near an edge: `edge` is the worn arris itself, `rim` the few centimetres where dirt and moss begin.
    const half=floor(pbr.xy).mul(.001).toVar(),E=(this.art?vertexColor().xy:uv()).toVar(),tread=max(px.x,px.y).toVar(),edge=float(0).toVar(),rim=float(0).toVar(),hasEdge=!this.art||place.tea
    if(hasEdge)If(half.x.greaterThan(.0005),()=>{
      const de=min(half.x.sub(abs(E.x)),half.y.sub(abs(E.y))).toVar(),w=smoothstep(.3,.75,fine.b.mul(.6).add(grain.b.mul(.4))).mul(.014).add(.0015)
      edge.assign(clamp(w.sub(de).div(max(tread,.0012)).add(.5),0,1).mul(min(w.div(tread),1)).mul(smoothstep(.012,.035,min(half.x,half.y))));rim.assign(smoothstep(.07,0,de).mul(smoothstep(.03,.12,min(half.x,half.y))))
    }).ElseIf(this.art?is(12):half.x.lessThan(.0005),()=>{edge.assign(smoothstep(.3,.75,E.x.mul(fine.b.mul(.8).add(.6))));rim.assign(clamp(E.y,0,1))})
    // Tiled finishes share one antialiased joint lattice.
    const size=select(is(2),vec2(.048),select(is(7),vec2(.215,.068),select(is(11),vec2(.62,.41),select(is(6),vec2(1.25),select(is(5),vec2(.14,2.7),select(is(10),vec2(.23,.27),vec2(4e3))))))).toVar()
    const w=select(is(2),float(.0022),select(is(7),float(.0045),select(is(11),float(.004),select(is(6),float(.0022),select(is(5),float(.0016),float(.0001)))))).toVar()
    const c=q.div(size).toVar();c.x.addAssign(select(is(7).or(is(11)),fract(floor(c.y).mul(.5)),float(0)))
    const cell=floor(c),f=fract(c).sub(.5).toVar(),d=float(.5).sub(abs(f)).mul(size).toVar(),wide=max(px.x.div(size.x),px.y.div(size.y)),far=smoothstep(.3,.85,wide).toVar()
    const e=smoothstep(vec2(w).sub(px.mul(.5)),vec2(w).add(px.mul(.5)).add(.0008),d),joint=mix(min(e.x,e.y).oneMinus(),w.mul(2).div(size.x).add(w.mul(2).div(size.y)),far).toVar()
    const rnd=mix(texture(noiseA,cell.add(.5).div(512)).level(float(0)),vec4(.5),far).toVar(),tiled=step(1,size.x.lessThan(1e3).select(float(1),float(0))).toVar()
    const bevel=sign(f).mul(smoothstep(vec2(w).add(.004),vec2(w),d)).mul(far.oneMinus()).mul(tiled).toVar()
    const near=smoothstep(26,7,dist).toVar()
    const tone=stain.r.mul(.34).add(fine.b.mul(.2)).add(.73).toVar()
    const plain=()=>{col.mulAssign(tone.mul(.3).add(.7));rough.addAssign(fine.b.sub(.5).mul(.12));slope.assign(n2.mul(.012));worn.assign(metal.mul(.6))}
    if(this.art){
      // Pictures are signs, or in the tea house timber: there every board has its own tone and has been touched and swept for decades.
      if(!place.stone)plain()
      else If(is(12),()=>{
        const r=vertexColor().z,lum=dot(col,vec3(.3,.6,.1)),used=smoothstep(.42,.68,stain.r.mul(.55).add(fine.b.mul(.45))).toVar()
        if(now)col.assign(mix(col,lum.mul(vec3(1.17,1,.76)),fract(r.mul(7.3)).mul(.5).add(.3)))
        col.mulAssign(r.mul(.5).add(.76).mul(tone.mul(.5).add(.52)));col.assign(mix(col,col.mul(1.18).add(now?.006:.012),used.mul(.6)))
        rough.assign(mix(rough,float(now?.4:.8),used.mul(top.mul(.5).add(.5))).add(fine.b.sub(.5).mul(.14)));slope.assign(n2.mul(vec2(.05,.05)));height.assign(lum.mul(4).min(1));worn.assign(.8)
      }).Else(plain)
    }else If(is(0),plain)
    .ElseIf(is(1),()=>{
      const macro=texture(noiseB,turn(1.1,.41)).toVar(),pit=smoothstep(.55,.8,macro.a),crack=fine.g.mul(smoothstep(.45,.7,stain.r))
      col.mulAssign(tone.mul(float(.88).add(grain.b.mul(.24))).mul(float(1).sub(pit.mul(.16))).mul(float(1).sub(crack.mul(.45))));slope.assign(n2.mul(.13).add(macro.rg.mul(2).sub(1).mul(.05)));rough.assign(clamp(rough.add(grain.b.sub(.5).mul(.2)),.4,1));bump.assign(.13);worn.assign(.5);height.assign(grain.b.mul(.5).add(macro.b.mul(.5)))
      if(place.stone){ // hewn sandstone instead of cast concrete: cool grey, mottled, chiselled, with pale lichen
        const big=texture(noiseA,q.mul(.31).add(.37)).toVar(),cut=texture(noiseB,q.mul(vec2(.33,1.15)).add(q.yx.mul(.42))).toVar(),lum=dot(col,vec3(.3,.6,.1))
        col.assign(mix(col,vec3(lum).mul(vec3(.93,1,1.08)),.55).mul(big.b.mul(.75).add(big.r.mul(.5)).add(.36)).mul(cut.b.mul(.5).add(.75)).mul(now?1.02:.74))
        const lichen=smoothstep(.62,.74,big.a.mul(.5).add(fine.b.mul(.5))).mul(near.mul(.6).add(.4));col.assign(mix(col,vec3(lum).mul(vec3(1.18,1.24,1.06)),lichen.mul(.4)))
        height.assign(cut.b.mul(.6).add(grain.b.mul(.4)));bump.assign(.2);slope.addAssign(cut.rg.mul(2).sub(1).mul(.2).mul(near)).addAssign(macro.rg.mul(2).sub(1).mul(.1))
      }})
    .ElseIf(is(2),()=>{
      const lost=smoothstep(now?.985:.93,now?.99:.95,rnd.a.add(stain.r.sub(.5).mul(now?.02:.22))),grey=vec3(.33,.32,.3).mul(fine.b.mul(.5).add(.72))
      col.mulAssign(rnd.b.sub(.5).mul(.42).add(rnd.a.sub(.5).mul(.16)).add(1).mul(tone));col.assign(mix(col,grey,max(joint.mul(.86),lost)))
      rough.assign(mix(clamp(rough.mul(.55),.16,.6),float(.9),max(joint,lost)));worn.assign(.3);slope.assign(bevel.mul(-.55).add(rnd.ra.sub(.5).mul(.05).mul(near)).add(n2.mul(.02)))})
    .ElseIf(is(3),()=>{
      const patch=smoothstep(.56,.575,stain.r).toVar(),tar=fine.g.mul(smoothstep(.35,.6,stain.b)),stone=smoothstep(.25,.7,grain.a)
      col.mulAssign(float(.58).add(stone.mul(mix(float(.72),float(.34),patch)).mul(near.mul(.6).add(.4))).mul(tone).mul(mix(float(1),float(.68),patch)));col.mulAssign(float(1).sub(tar.mul(.55)))
      slope.assign(n2.mul(mix(float(.36),float(.2),patch)).mul(near.mul(.75).add(.25)));rough.assign(mix(float(.93),float(.6),tar));bump.assign(.3);height.assign(stone.mul(near).add(near.oneMinus().mul(.5)))})
    .ElseIf(is(4),()=>{
      const ph=q.x.div(.076).mul(TAU),fade=smoothstep(.45,.18,px.x.div(.076)),ox=smoothstep(now?.62:.5,now?.86:.7,runs.r.mul(.6).add(fine.b.mul(.45)))
      col.mulAssign(tone.mul(sin(ph).mul(.13).mul(fade).add(.95)));col.assign(mix(col,mix(vec3(.2,.07,.025),vec3(.36,.15,.05),fine.b),ox.mul(.85)));metal.mulAssign(ox.oneMinus());rough.assign(mix(rough,float(.88),ox));slope.assign(vec2(cos(ph).mul(.62).mul(fade),0).add(n2.mul(.03)))})
    .ElseIf(is(5),()=>{
      const wave=texture(noiseA,vec2(q.x.mul(5.3).add(rnd.a),q.y.mul(.31).add(rnd.b))).level(clamp(dist.mul(.25),0,6)).b
      col.mulAssign(wave.mul(.7).add(.62).mul(rnd.b.mul(.36).add(.82)).mul(float(1).sub(joint.mul(.75))));rough.addAssign(wave.sub(.5).mul(.24));slope.assign(vec2(bevel.x.mul(-.35).add(n2.x.mul(.09)),n2.y.mul(.015)));worn.assign(.7);height.assign(wave)})
    .ElseIf(is(6),()=>{
      const chip=smoothstep(.3,.4,grain.a).mul(near),hue=texture(noiseA,floor(q.mul(88)).add(.5).div(512)).level(float(0)).a
      col.mulAssign(tone);col.assign(mix(col,mix(col.mul(.42),min(col.mul(1.7),vec3(.8)),step(.45,hue)),chip.mul(.72)));col.assign(mix(col,vec3(.3,.21,.09),joint.mul(.7)));rough.assign(clamp(rough.mul(.5).add(stain.b.mul(.2)),.12,.7));slope.assign(n2.mul(.012))})
    .ElseIf(is(7),()=>{
      col.mulAssign(rnd.a.sub(.5).mul(.5).add(1).mul(tone).mul(grain.b.mul(.4).add(.8)));col.assign(mix(col,vec3(.36,.34,.31).mul(fine.b.mul(.6).add(.6)),joint));rough.assign(.9);bump.assign(.16);worn.assign(.4);slope.assign(bevel.mul(-.6).add(n2.mul(.16)))})
    .ElseIf(is(8),()=>{
      const off=smoothstep(now?.72:.55,now?.735:.565,stain.r.mul(.7).add(fine.b.mul(.36))),crack=fine.g.mul(.5)
      col.mulAssign(tone.mul(grain.b.mul(.1).add(.95)).mul(float(1).sub(crack)));col.assign(mix(col,vec3(.27,.255,.235).mul(grain.b.mul(.6).add(.7)),off));slope.assign(n2.mul(mix(float(.05),float(.17),off)));rough.assign(max(rough,.72));bump.assign(.1);worn.assign(.35);height.assign(grain.b.mul(.5).add(off.oneMinus().mul(.5)))})
    .ElseIf(is(9),()=>{
      col.assign(mix(col,mix(vec3(.13,.05,.022),vec3(.42,.17,.05),fine.b),smoothstep(.3,.62,stain.r.mul(.4).add(fine.r.mul(.6)))).mul(grain.b.mul(.5).add(.75)));rough.assign(clamp(rough.add(.2),.6,1));metal.mulAssign(.35);slope.assign(n2.mul(.16));bump.assign(.16)})
    .ElseIf(is(10),()=>{
      const ph=c.x.mul(TAU),fade=far.oneMinus(),lip=smoothstep(.42,.5,f.y)
      col.mulAssign(rnd.a.sub(.5).mul(.36).add(1).mul(tone).mul(float(1).sub(lip.mul(.5).mul(fade))).mul(cos(ph).mul(-.2).mul(fade).add(.9)));slope.assign(vec2(sin(ph).mul(.75),float(.16).sub(lip.mul(.8))).mul(fade).add(n2.mul(.05)))})
    .Else(()=>{
      col.mulAssign(rnd.a.sub(.5).mul(.22).add(1).mul(tone).mul(grain.b.mul(.5).add(.75)));col.mulAssign(float(1).sub(joint.mul(.6)));slope.assign(bevel.mul(-.4).add(n2.mul(.11)));bump.assign(.11);worn.assign(.5)})
    // Relief and joints finer than a pixel would only make it restless.
    height.assign(mix(height.mul(joint.oneMinus()),.5,smoothstep(.0015,.006,tread)));rim.mulAssign(smoothstep(.022,.006,tread))
    // Hands, shoulders and feet polish an arris down to paler material.
    if(hasEdge){const k=edge.mul(worn).mul(smoothstep(18,9,dist)).toVar();col.assign(mix(col,col.mul(1.5).add(now?.02:.035),k));rough.assign(mix(rough,rough.mul(.75),k))}
    // Weather common to every finish.
    const side=top.oneMinus(),dark=glow.lessThan(.05).select(float(1),float(.25)).toVar(),open=openSky(this.era,p.add(g.mul(.16))).toVar()
    const streak=smoothstep(.56,.95,runs.b.mul(.55).add(stain.r.mul(.5)).add(fine.r.mul(.14)).add(open.mul(.04)).sub(height.sub(.5).mul(.12))).mul(side),foot=place.tea?stain.b.mul(.35).mul(side):smoothstep(.75,0,p.y.sub(.12)).mul(side)
    if(now){
      if(hasEdge)col.mulAssign(float(1).sub(rim.mul(height.oneMinus()).mul(.3).mul(dark).mul(edge.oneMinus())))
      col.mulAssign(float(1).sub(streak.mul(.34).mul(dark)).sub(foot.mul(stain.b.mul(.36)).mul(dark)))
      const splash=place.tea?float(0):smoothstep(5.1,4.15,abs(p.x)).mul(step(p.y,.4)),wet=clamp(max(open,splash.mul(top)).mul(mix(streak.mul(.5).add(.35),float(1),top)).add(foot.mul(open).mul(.4)),0,1).mul(step(abs(p.z),70)).toVar()
      const soak=wet.mul(smoothstep(.25,.8,rough)).mul(metal.oneMinus())
      col.mulAssign(float(1).sub(soak.mul(.4)));rough.assign(mix(rough,rough.mul(place.tea?.52:.42).add(.02),wet))
      // Water stands in low spots and along the kerb; the road crown stays merely wet.
      const flat=(place.tea?smoothstep(.95,.99,g.y):smoothstep(.95,.99,g.y).mul(step(p.y,.32))).mul(open).toVar(),gutter=place.tea?float(0):smoothstep(2.9,3.85,abs(p.x))
      const pool=smoothstep(.525,.59,stain.r.add(fine.b.sub(.5).mul(.1)).sub(height.sub(.5).mul(.05)).add(gutter.mul(.17)).sub(place.tea?float(.015):smoothstep(1.6,.4,abs(p.x)).mul(.05))).mul(flat).toVar()
      const rings=vec2(0).toVar(),film=vec2(0).toVar()
      if(place.rain)If(dist.lessThan(16).and(pool.greaterThan(.004)),()=>{const f=length(px);rings.assign(rainRings(p.xz,5.1,1.25,f).add(rainRings(p.xz.add(3.7),3.3,.93,f)).mul(smoothstep(16,5,dist)))})
      If(dist.lessThan(11).and(flat.greaterThan(.01)),()=>{film.assign(ringSlope(p.xz).mul(smoothstep(11,7,dist)).mul(flat))})
      rings.addAssign(film.mul(1.1))
      col.mulAssign(float(1).sub(pool.mul(.42)));rough.assign(mix(rough,float(place.tea?.3:.025),pool));metal.mulAssign(pool.oneMinus())
      slope.assign(mix(slope.mul(float(1).sub(wet.mul(.5))).add(film.mul(.3)),rings.mul(.34).add(fine.rb.sub(.5).mul(.008)),pool))
      bump.mulAssign(float(1).sub(wet.mul(.5)).mul(pool.oneMinus()))
      // The hill has no mirror: its wet stone keeps a broad lobe, which is where the baked volume holds the lamps, and answers more.
      if(place.tea)v.shine=flat.mul(pool.mul(.5).add(1)).mul(1.1).add(1)
      if(place.mirror){
        v.mirror=flat.mul(planar.on).toVar()
      }
      col.assign(mix(base,col,dark.mul(.75).add(.25)))
    }else{
      const under=place.tea?float(0):smoothstep(waterLevel+.05,waterLevel-.02,p.y.sub(fine.b.sub(.5).mul(.06))),line=place.tea?float(0):smoothstep(.34,.02,abs(p.y.sub(waterLevel+.06).sub(runs.b.mul(.3)))).mul(side)
      const y=dot(col,vec3(.28,.6,.12));col.assign(mix(col,vec3(y),.32).mul(vec3(1.05,1.03,.96)).add(.012))
      col.mulAssign(float(1).sub(streak.mul(.5)))
      // Moss settles in joints and hollows, thickens there and thins out to a dark film over the high spots.
      if(hasEdge)col.mulAssign(float(1).sub(rim.mul(height.oneMinus()).mul(place.tea?.8:.55)))
      if(place.tea)col.mulAssign(mix(vec3(.82,.85,.77),vec3(1.12,1.06,.97),smoothstep(.36,.62,stain.r.mul(.7).add(stain.b.mul(.3))))) // old rain on the stone
      const damp=place.tea?float(.55):smoothstep(2.6,.2,p.y),grow=stain.r.mul(.62).add(fine.b.mul(.36)).add(top.mul(.17)).add(damp.mul(.13)).add(runs.b.mul(side).mul(.1)).add(joint.mul(.1)).add(rim.mul(place.tea?.19:.11)).sub(height.mul(.2)).add(.08).toVar()
      const moss=smoothstep(.72,.84,grow).mul(smoothstep(0,.35,g.y.add(.36))).mul(metal.mul(.5).oneMinus()).toVar(),thick=smoothstep(.75,.95,grow)
      const tuft=fine.b.mul(.6).add(grain.b.mul(.5)),green=mix(mix(vec3(.05,.05,.022),vec3(.032,.062,.012),thick),mix(vec3(.13,.17,.04),vec3(.17,.16,.05),smoothstep(.4,.62,stain.b)),tuft.mul(thick.mul(.75).add(.25)))
      col.assign(mix(col,green,moss.mul(thick.mul(.2).add(.76))));bump.assign(mix(bump,float(.3),moss));rough.assign(mix(clamp(rough.add(.14),0,1),float(.97),moss));metal.mulAssign(moss.oneMinus().mul(.6));slope.assign(mix(slope,n2.mul(.28),moss))
      col.assign(mix(col,col.mul(vec3(.5,.52,.4)).add(vec3(.008,.014,.004)),line.mul(.8)));col.assign(mix(col,col.mul(vec3(.36,.38,.24)).add(vec3(.006,.012,.004)),under));rough.assign(mix(mix(rough,rough.mul(.5),line.mul(.6)),float(1),under)) // no air interface, so no gloss, below the surface
    }
    // Slopes too fine for a pixel do not vanish, they widen the highlight (after Kaplanyan and Tokuyoshi): what the mip maps
    // averaged away, plus what still changes between neighbouring pixels.
    rough.assign(clamp(rough,.02,1));
    if(now){ // only wet ground sparkles; dry stone and moss of 2126 do not need it
      const lost=bump.mul(bump).mul(smoothstep(.0008,.006,tread)).mul(.16),dx=dFdx(slope),dy=dFdy(slope),vary=dot(dx,dx).add(dot(dy,dy)).mul(.25).mul(smoothstep(2,9,dist))
      rough.assign(pow(rough.mul(rough).mul(rough).mul(rough).add(min(lost.add(vary).mul(2),.18)).min(1),.25))
    }
    v.cave=float(1).sub(joint.mul(.6)).mul(float(1).sub(rim.mul(height.oneMinus()).mul(.7))).mul(v.shine??1).toVar();v.T=Tx;v.B=By
    if(this.art)rough.assign(max(rough,.12))
    diffuseColor.rgb.assign(max(col,vec3(0)))
    v.emit=mix(base,col,.3).mul(glow)
  }
  setupVariants(b){this.roughnessNode=this.vars.rough;this.metalnessNode=this.vars.metal;this.emissiveNode=this.vars.emit;super.setupVariants(b)}
  setupNormal(b){
    const n=super.setupNormal(b),v=this.vars
    return this.lite||!v?.T?n:normalize(n.sub(mat3(cameraViewMatrix).mul(v.T.mul(v.slope.x).add(v.B.mul(v.slope.y)))))
  }
  setupOutput(b,out){
    if(this.lite){const h=this.vars.haze,fog=glowAt(this.era,mix(positionWorld,cameraPosition,.4)).mul(.9);out=vec4(mix(fog,out.rgb,h),1)}
    return super.setupOutput(b,out)
  }
}

// m null: the shared static pane, tint in `color` and opacity in pbr.z (written by bake.js).
function paneMaterial(m,era){
  const g=new T.MeshStandardNodeMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,metalness:0}),p=positionWorld,now=era==='now'
  const nv=abs(dot(normalView,positionViewDirection)),fres=pow(clamp(nv.oneMinus(),0,1),5).mul(.96).add(.045)
  const st=vec2(p.x.add(p.z),p.y),dust=texture(noiseA,st.mul(vec2(1.4,.17))).r,fine=texture(noiseA,st.mul(.6)).b,film=now?dust.mul(.05):smoothstep(.35,.75,dust.mul(.6).add(fine.mul(.4))).mul(.62)
  const tint=m?uniform(m.color):vertexColor().rgb,op=m?float(m.opacity):attribute('pbr','vec4').z,alpha=clamp(op.mul(.55).add(film).add(fres.mul(.95)),0,.96)
  g.colorNode=mix(tint.mul(.22),now?vec3(.3,.31,.3):vec3(.3,.34,.22),clamp(film.mul(1.4),0,1));g.opacityNode=alpha
  g.roughnessNode=float(now?.05:.16).add(film.mul(.6));g.emissiveNode=vec3(0)
  g.userData={surface:true,pane:true};return g
}

export function createMaterials(era){
  const uber=new Surface(era),singles=new Map(),pages=[];let pane=null
  function page(W,H){
    const cv=document.createElement('canvas');cv.width=W;cv.height=H
    const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true
    const p={cv,g:cv.getContext('2d'),material:new Surface(era,t)};pages.push(p);return p
  }
  return{uber,pages,
    // Shelf packing into pages of at most 4096 px; edges are stretched into the padding so mips do not bleed.
    atlas(list){
      const out=new Map(),P=8,S=4096,items=list.map(m=>{const c=m.userData.canvas,k=Math.min(1,(S-2*P)/c.width,(S-2*P)/c.height);return{m,c,w:Math.round(c.width*k),h:Math.round(c.height*k)}}).sort((a,b)=>b.h-a.h)
      const sheets=[]
      for(const it of items){
        let done=false
        for(const s of sheets){
          for(const r of s.rows)if(r.h>=it.h+2*P&&r.h<=(it.h+2*P)*1.6+40&&r.x+it.w+2*P<=S){it.x=r.x;it.y=r.y;r.x+=it.w+2*P;done=true;break}
          if(!done&&s.y+it.h+2*P<=S){s.rows.push({x:it.w+2*P,y:s.y,h:it.h+2*P});it.x=0;it.y=s.y;s.y+=it.h+2*P;done=true}
          if(done){s.items.push(it);break}
        }
        if(!done)sheets.push({y:it.h+2*P,rows:[{x:it.w+2*P,y:0,h:it.h+2*P}],items:[Object.assign(it,{x:0,y:0})]})
      }
      for(const s of sheets){
        const W=Math.min(S,Math.max(...s.items.map(i=>i.x+i.w+2*P))+3&~3),H=Math.min(S,s.y+3&~3),{g,material}=page(W,H)
        for(const {m,c,x,y,w,h} of s.items){
          const a=x+P,b=y+P
          g.drawImage(c,0,0,c.width,1,a,y,w,P);g.drawImage(c,0,c.height-1,c.width,1,a,b+h,w,P);g.drawImage(c,0,0,1,c.height,x,b,P,h);g.drawImage(c,c.width-1,0,1,c.height,a+w,b,P,h)
          g.drawImage(c,a,b,w,h);out.set(m,{x:a/W,y:1-(b+h)/H,w:w/W,h:h/H,material})
        }
      }
      return out
    },
    glass(){return pane??=paneMaterial(null,era)},
    single(m){
      if(!singles.has(m)){
        const u=m.userData;let n
        if(u.kind==='glass')n=paneMaterial(m,era)
        else{
          n=new T.MeshStandardNodeMaterial({color:m.color,roughness:m.roughness,metalness:m.metalness})
          if(u.kind==='label'){const t=new T.CanvasTexture(u.canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;n.map=t;n.emissiveNode=texture(t,uv()).rgb.mul(u.glow||0)}
          else if(u.glow)n.emissiveNode=uniform(m.color).mul(u.glow)
        }
        singles.set(m,n)
      }
      return singles.get(m)
    }}
}
