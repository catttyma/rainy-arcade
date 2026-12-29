// OWNER: nature. What lies beyond the terraces: the mountain itself, the coast, the port in the fog (2026), the sea of clouds (2126).
import * as T from 'three/webgpu'
import {Fn,attribute,cameraPosition,clamp,dot,exp,float,length,max,mix,normalWorld,normalize,output,positionLocal,positionWorld,pow,smoothstep,texture,vec2,vec3,vec4} from 'three/tsl'
import {clearing,noiseA,seconds,sunDir} from '../engine/shared.js'
import {cloudLight,cloudTop,hazed,horizon,port,sea,veil} from './tea-vista-air.js'
import {buildPort} from './tea-vista-port.js'
import {coast,coastGeometry,fanGeometry,headGeometry,heads,hill,hillGeometry,ridgeGeometry} from './tea-vista-land.js'
import {scatter} from './nature-parts.js'

const eye=cameraPosition,n4=(uv,l)=>texture(noiseA,uv).level(float(l))
const add=(ctx,g,m,order=0,name='')=>{const o=new T.Mesh(g,m);o.castShadow=false;o.receiveShadow=false;o.matrixAutoUpdate=false;o.frustumCulled=false;o.renderOrder=order;o.userData.noReflect=true;o.name=name;ctx.scene.add(o);return o}
export async function build(ctx){
  const {now,later}=ctx
  mountain(ctx)
  // --- coast across the valley ---
  const land=new T.MeshBasicNodeMaterial(),cl=vec4().toVarying('vLandCloud'),ch=float().toVarying('vLandTop')
  const paint=(forest)=>Fn(()=>{
    const p=positionWorld,n=normalize(normalWorld),far=length(p.sub(eye))
    if(now){const f=veil(p);return vec3(.0042,.0058,.0072).mul(n.y.mul(.6).add(.5)).add(vec3(.05,.026,.011).mul(exp(length(p.sub(vec3(port.x,sea,port.z+4))).mul(-.055))).mul(clearing.mul(.6).add(.2))).mul(f.a).add(f.rgb)}
    const g=n4(p.xz.div(74),1).b,k=n4(p.xz.div(31).add(p.y.mul(.02)),2).b,sun=clamp(dot(n,sunDir).mul(.8).add(.2),0,1)
    const leaf=mix(vec3(.022,.046,.024),vec3(.075,.112,.036),forest?smoothstep(-.1,1,n.y).mul(.65).add(g.mul(.3)):smoothstep(.3,.75,g.mul(.55).add(k.mul(.45))).mul(.42)).toVar()
    const c=leaf.mul(vec3(1.5,2.1,2.8).mul(n.y.mul(.3).add(.42)).add(vec3(14,10,5.8).mul(sun).mul(.42)))
    const air=hazed(c,p,far.sub(40).max(0).div(255)),sink=smoothstep(ch.add(5.5),ch.sub(.6),p.y).pow(1.5)
    return mix(air,hazed(cl.rgb,p,far.sub(40).max(0).div(640)),sink)
  })()
  // Cloud height and light at the foot of the land come per vertex: the land sinks into the sheet without an edge.
  const sunk=m=>{if(later)m.positionNode=Fn(()=>{const q=positionLocal,h=cloudTop(q.xz);ch.assign(h);cl.assign(cloudLight(q.xz,h));return q})()}
  land.colorNode=paint(false);sunk(land);add(ctx,coastGeometry(),land,0,'coast')
  const crown=new T.MeshBasicNodeMaterial();crown.colorNode=paint(true);sunk(crown)
  const trees=heads(now?1800:4600,41,coast,-180,165,84,245,later?-7:sea+1,(x,z)=>.8+z*.0045);const tm=scatter(ctx.scene,headGeometry(4),crown,trees.map(m=>({m})),{cast:false,receive:false,reflect:false,name:'far heads'});if(tm)tm.frustumCulled=false
  // --- ridge lines on the horizon ---
  const ridge=new T.MeshBasicNodeMaterial({side:T.DoubleSide}),far=attribute('far','float')
  ridge.colorNode=Fn(()=>{const p=positionWorld
    if(now){const f=veil(p);return mix(vec3(.004,.0055,.0085),vec3(.014,.015,.024),smoothstep(1,4,far)).mul(f.a).add(f.rgb)}
    const low=smoothstep(12,-6,p.y);return hazed(vec3(.05,.09,.10),p,far.add(low.mul(1.1)))})()
  add(ctx,ridgeGeometry(later?[[372,3.3,40,1.7,-1.75,-.12],[366,2.3,33,4.3,-1.7,-.36],[360,1.55,27,8.1,-1.8,-.62],[372,3.0,36,12.2,.62,1.75],[366,2.0,30,15.9,.80,1.8],[360,1.4,25,20.4,1.0,1.8]]:[[372,3.3,40,1.7,-1.75,-.12],[364,1.6,30,8.1,-1.8,-.5],[372,3,36,12.2,.55,1.75],[364,1.6,28,20.4,.9,1.8]]),ridge,0,'ridges')
  if(now){water(ctx);buildPort(ctx)}else clouds(ctx)
  dome(ctx)
}

// --- the slope around and above the terraces ------------------------------------------------------------------------
function mountain(ctx){
  const m=new T.MeshStandardNodeMaterial({roughness:.95}),{later}=ctx
  const p=positionWorld,a=n4(p.xz.div(37),1).r,b=n4(p.xz.div(9.5).add(p.y.mul(.03)),1).b
  m.colorNode=mix(vec3(.018,.034,.013),vec3(.055,.082,.026),smoothstep(.35,.72,a.mul(.55).add(b.mul(.45)))).mul(later?1:.42)
  finish(m,ctx.era)
  const g=hillGeometry(),o=new T.Mesh(g,m);o.receiveShadow=true;o.castShadow=false;o.matrixAutoUpdate=false;o.name='mountain';ctx.scene.add(o)
}
// Distance for lit materials outside the terraces: fog at night; at dawn haze, and the clouds that lap at the slope.
export function finish(m,era){
  m.outputNode=Fn(()=>{
    const p=positionWorld,d=length(p.sub(eye)),c=output.rgb.toVar()
    if(era==='now'){const f=veil(p),k=smoothstep(16,80,d);return vec4(mix(c,c.mul(f.a).add(f.rgb),k),output.a)}
    const h=cloudTop(p.xz),air=hazed(c,p,d.sub(25).max(0).div(330)),n=n4(p.xz.div(53).add(seconds.mul(.0012)),1).r
    return vec4(mix(air,hazed(vec3(.42,.54,.74).add(vec3(.45,.33,.2).mul(smoothstep(-13,-4,p.y))),p,d.sub(40).max(0).div(420)),smoothstep(h.add(5),h.sub(.5),p.y.add(n.sub(.5).mul(5))).mul(smoothstep(22,48,p.z)).mul(.9)),output.a)
  })()
}
// --- black sea, 2026 ---
function water(ctx){
  const g=new T.PlaneGeometry(760,320,1,1).rotateX(-Math.PI/2).translate(0,sea,226),m=new T.MeshBasicNodeMaterial()
  m.colorNode=Fn(()=>{const p=positionWorld,f=veil(p),s=n4(vec2(p.x.div(120).add(seconds.mul(.002)),p.z.div(46).add(seconds.mul(.005))),2).b
    return mix(vec3(.0035,.0048,.0075),vec3(.0065,.0085,.0125),smoothstep(.3,.8,s)).mul(f.a).add(f.rgb)})()
  add(ctx,g,m,0,'sea')
}
// --- sea of clouds, 2126 ---
const cloudFace=(p,L,range)=>Fn(()=>{
  // Fine wisps only near by; further out the vertices already carry all the shape there is.
  const d=length(p.sub(eye)),w=n4(p.xz.div(61).add(vec2(seconds.mul(.0011),p.y.mul(.013))),1).b.sub(.5).mul(smoothstep(190,50,d))
  return hazed(L.rgb.mul(w.mul(.34).add(1)),p,d.sub(40).max(0).div(range))
})()
function clouds(ctx){
  const make=(skirt)=>{
    const m=new T.MeshBasicNodeMaterial({side:T.DoubleSide,transparent:skirt,depthWrite:!skirt}),L=vec4().toVarying('vCloud'+(skirt?'S':'')),P=vec3().toVarying('vCloudP'+(skirt?'S':''))
    m.positionNode=Fn(()=>{const q=positionLocal,h=cloudTop(q.xz).toVar();L.assign(cloudLight(q.xz,h));const o=vec3(q.x,h,q.z);P.assign(o);return o})()
    m.colorNode=cloudFace(P,L,640)
    // Near the hill the sheet thins out over rising ground, so no edge shows where it meets the slope.
    if(skirt){const B=float().toVarying('vBed'),old=m.positionNode;m.positionNode=Fn(()=>{const o=old.toVar();B.assign(o.y.sub(attribute('bed','float')));return o})()
      m.opacityNode=Fn(()=>{const n=n4(P.xz.div(71).add(vec2(seconds.mul(.0009),0)),1).r;return smoothstep(-.6,6.5,B.sub(n.mul(5)).add(1)).mul(smoothstep(40,64,length(P.xz.sub(vec2(0,-13)))))})()}
    return m
  }
  add(ctx,fanGeometry(124,220,140,372,1.62),make(false),0,'cloud sea')
  add(ctx,fanGeometry(76,170,44,140.6,1.62,true),make(true),-4,'cloud shore')
}
// --- everything below the horizon beyond the far plane, and the low sky ---
function dome(ctx){
  const g=new T.SphereGeometry(374,96,20,0,Math.PI*2,Math.PI*.12,Math.PI*.52).translate(0,0,0),m=new T.MeshBasicNodeMaterial({side:T.BackSide,transparent:true,depthWrite:false})
  // By night a cold overcast lies over the engine's city sky; the fog is painted on top.
  if(ctx.now){const cover=()=>smoothstep(.92,.55,normalize(positionWorld.sub(eye)).y).mul(.86);m.colorNode=Fn(()=>{const f=veil(positionWorld),d=normalize(positionWorld.sub(eye)),n=n4(d.xz.div(d.y.abs().add(.22)).mul(.09).add(seconds.mul(.0006)),2).r,c=cover()
    const sky=mix(vec3(.0095,.0125,.019),vec3(.021,.0255,.036),smoothstep(.25,.75,n)).add(vec3(.012,.009,.008).mul(exp(d.y.abs().mul(-9)))),a=c.mul(f.a)
    return sky.mul(a).add(f.rgb).div(max(a.add(f.a.oneMinus()),.002))})();m.opacityNode=Fn(()=>{const f=veil(positionWorld).a;return cover().mul(f).add(f.oneMinus())})()}
  else{
    m.colorNode=Fn(()=>{
      const d=normalize(positionWorld.sub(eye)).toVar(),down=max(d.y.negate(),.0012),run=eye.y.add(5).div(down).min(16000).toVar(),q=eye.xz.add(d.xz.mul(run)).toVar(),h=horizon(d).toVar()
      const lv=clamp(run.mul(run).mul(.00016).log2(),2,7),a=texture(noiseA,q.div(470)).level(lv).r,b=texture(noiseA,q.div(2300)).level(clamp(run.div(900),0,4)).r
      const cloud=mix(vec3(.50,.62,.82),h.mul(vec3(1.12,1.04,.96)),smoothstep(.35,.7,a)),mu=max(dot(d,sunDir),0)
      const water=mix(h.mul(vec3(.36,.52,.68)),h.mul(vec3(1.5,1.35,1.1)),pow(mu,26).mul(.85)),open=smoothstep(.47,.60,b).mul(smoothstep(700,2200,run))
      const c=mix(cloud,water,open);return mix(c,h.mul(vec3(.86,.93,1)),float(1).sub(exp(run.div(-4200))).mul(.86))})()
    m.opacityNode=smoothstep(.0035,-.0005,normalize(positionWorld.sub(eye)).y)
  }
  add(ctx,g,m,-10,'low sky')
}
