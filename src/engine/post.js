// OWNER: engine agent. createPost(...) -> {resize(w,h,ratio), render({age,time,dt}), prepare()}
// Frame: mirror -> HDR scene -> AO + contact shadow, mist (low res) -> composite -> TAA -> (lens) -> bloom -> exposure
// -> film -> (upscale on weak GPUs). The crossing films both
// worlds with their distance in alpha and dissolves between them. TAA structure after norio/tokyo-platform (MIT).
import * as T from 'three/webgpu'
import {Fn,If,Loop,abs,clamp,cos,cross,dot,exp,exp2,float,floor,fract,length,log2,max,min,mix,normalize,pow,sRGBTransferOETF,screenCoordinate,screenUV,sign,sin,smoothstep,sqrt,step,texture,uniform,vec2,vec3,vec4} from 'three/tsl'
import {place} from '../place.js'
import {compile,pending,setup,stage,timings} from './light.js'
import {blackCube,clearing,glowAt,noiseA,probeNodes,seconds,sunColor,sunDir,sunVector,train} from './shared.js'
import {jitterTick} from './material.js'
import {createPerf} from './post-perf.js'
import {createLens} from './post-lens.js'
import {upscale} from './post-upscale.js'
import {bindSun,followSun,sunAt} from './sun.js'

const HALTON=[[0,-.1667],[-.25,.1667],[.25,-.3889],[-.375,-.0556],[.125,.2778],[-.125,-.2778],[.375,.0556],[-.4375,.3889]]
const L0=float(0)
// Middle grey the eye settles on per era, as log2 of the scene's radiance: averages of the usual views, so those keep their look.
const KEY=place.key||{now:-4.2,later:-3.4}
// Density of the air per metre in the places added later: p world position, late 0 in 2026 .. 1 in 2126.
const airs={
  // Mist lies on the forest floor and hangs between the trunks; at dawn it is thin and carries the beams of the sun.
  wood:(p,late)=>mix(float(.012).add(exp(max(p.y,0).mul(-.55)).mul(.022)),exp(max(p.y,0).mul(-.22)).mul(.02).add(.008),late),
  // Salt haze over the water.
  coast:(p,late)=>mix(float(.009).add(exp(max(p.y,0).mul(-.4)).mul(.006)),exp(max(p.y,0).mul(-.5)).mul(.012).add(.003),late),
  // Warm city haze that comes up from the streets.
  open:(p,late)=>mix(float(.007).add(exp(max(p.y.add(3),0).mul(-.35)).mul(.014)),exp(max(p.y.add(2),0).mul(-.4)).mul(.02).add(.003),late)
}
export function createPost({renderer,camera,now,later,shared,sun}){
  setup(renderer);renderer.info.autoReset=false
  const {scenes,mirror,frame}=stage;scenes.now=now;scenes.later=later
  const hdr=(o={})=>new T.RenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false,...o})
  const aoRT=hdr(),mist=hdr(),comp=hdr(),hist=[hdr(),hdr()],down=Array.from({length:6},()=>hdr()),up=Array.from({length:5},()=>hdr()),films={now:hdr(),later:hdr()},shown=new T.RenderTarget(4,4,{depthBuffer:false}),eyes={now:[hdr(),hdr()],later:[hdr(),hdr()]}
  for(const p of Object.values(eyes))for(const t of p){t.setSize(1,1);t.texture.minFilter=t.texture.magFilter=T.NearestFilter}
  const U={near:uniform(.05),far:uniform(400),scale:uniform(new T.Vector2()),world:uniform(new T.Matrix4()),prev:uniform(new T.Matrix4()),jitter:uniform(new T.Vector2()),px:uniform(new T.Vector2()),texel:uniform(new T.Vector2()),reset:uniform(1),era:uniform(0),tick:uniform(0),age:uniform(0),sunUV:uniform(new T.Vector3()),sunView:uniform(new T.Vector3()),key:uniform(0),rate:uniform(1),shown:uniform(new T.Vector2())}
  const T_={depth:texture(frame.depthTexture),frame:texture(frame.texture),ao:texture(aoRT.texture),mist:texture(mist.texture),cur:texture(comp.texture),hist:texture(hist[0].texture),src:texture(comp.texture),wide:texture(comp.texture),bloom:texture(up[0].texture),eye:texture(eyes.now[0].texture),shown:texture(shown.texture)}
  const info=renderer.backend.device.adapterInfo||{},weak=stage.weak??(/intel/i.test(info.vendor||'')&&!/xe-?hpg|arc|xe2/i.test(info.architecture||''))
  const quad=(node,opts={})=>{const m=new T.NodeMaterial();m.fragmentNode=node;m.depthTest=m.depthWrite=false;Object.assign(m,opts);return new T.QuadMesh(m)}
  const st=()=>screenUV,cond=(a,b,c)=>a.select(b,c)
  // Positive view distance along the axis; sky is `far`.
  const zAt=u=>{const d=T_.depth.sample(u).level(L0).r;return U.near.mul(U.far).div(U.far.sub(d.mul(U.far.sub(U.near))))}
  // Half-size passes sit exactly between two rows of depth, where rounding picks either one: whole rows then flip from frame to
  // frame. Every depth-based position therefore uses the centre of a real depth pixel.
  const snap=u=>floor(u.div(U.px).add(.25)).add(.5).mul(U.px).toVar()
  const viewAt=(u,z)=>vec3(u.x.mul(2).sub(1).mul(U.scale.x).mul(z),u.y.mul(-2).add(1).mul(U.scale.y).mul(z),z.negate())
  const ign=k=>fract(float(52.9829189).mul(fract(dot(screenCoordinate.xy.add(U.tick.mul(k)),vec2(.06711056,.00583715)))))

  // Hemisphere occlusion with a wide and a tight ring, normals from depth. r occlusion, g sun left by the contact shadow, b 1/z.
  const aoPass=quad(Fn(()=>{
    const u=snap(st()),z=zAt(u).toVar(),out=float(1).toVar(),sun=float(1).toVar()
    If(z.lessThan(90),()=>{
      const P=viewAt(u,z).toVar(),thin=float(0).toVar()
      // Leaves and twigs: depth jumps on both sides and the jumps do not line up. Occlusion there is only dirt.
      const slope=d=>{const a=viewAt(u.add(d),zAt(u.add(d))).sub(P).toVar(),b=P.sub(viewAt(u.sub(d),zAt(u.sub(d)))).toVar();thin.addAssign(smoothstep(.015,.07,min(min(abs(a.z),abs(b.z)),abs(a.z.sub(b.z))).sub(z.mul(.002))));return abs(a.z).lessThan(abs(b.z)).select(a,b).toVar()}
      const dy=slope(vec2(0,U.px.y)),dx=slope(vec2(U.px.x,0)),n=normalize(cross(dy,dx)).toVar(),spin=ign(5.588).toVar(),wob=fract(spin.mul(13.71).add(ign(2.083))).toVar(),sum=float(0).toVar(),reach=min(float(.75).div(z).div(U.scale.y).mul(.5),.22)
      Loop(10,({i})=>{
        const k=float(i).add(wob).div(10),a=float(i).mul(2.39996).add(spin.mul(6.2832)),r=pow(k,1.6).mul(reach).add(U.px.y.mul(1.5)),q=snap(u.add(vec2(cos(a).mul(r).mul(U.scale.y.div(U.scale.x)),sin(a).mul(r))))
        const V=viewAt(q,zAt(q)).sub(P),d2=dot(V,V);sum.addAssign(max(dot(V,n).sub(z.mul(.0016).add(.006)),0).div(d2.add(.03)).mul(smoothstep(1.1,.2,d2)))
      })
      out.assign(clamp(float(1).sub(sum.mul(place.tea?.132:.231).mul(clamp(thin,0,1).mul(-.65).add(1))),0,1));out.assign(mix(out,1,smoothstep(50,90,z)))
      // Contact shadow: the last 30 cm towards the sun, which the shadow map is too coarse for. Only where that map says sunlit.
      If(U.era.greaterThan(.5).and(z.lessThan(16)).and(dot(n,U.sunView).greaterThan(.08)),()=>{
        const p0=P.add(n.mul(z.mul(.0025).add(.004))).toVar(),hit=float(0).toVar()
        Loop(8,({i})=>{
          const k=float(i).add(wob).div(8).toVar(),p=p0.add(U.sunView.mul(k.mul(k).mul(.29).add(.012))).toVar(),d=p.z.negate().toVar(),gap=d.sub(zAt(snap(vec2(p.x.div(d).div(U.scale.x).mul(.5).add(.5),p.y.div(d).div(U.scale.y).mul(-.5).add(.5))))).toVar()
          hit.assign(max(hit,step(z.mul(.0015).add(.003),gap).mul(smoothstep(.16,.1,gap)).mul(k.mul(k).mul(-.8).add(1))))
        })
        sun.assign(hit.mul(smoothstep(16,10,z)).mul(sunAt(U.world.mul(vec4(P.add(n.mul(.03)),1)).xyz)).oneMinus())
      })
    })
    return vec4(out,sun,float(1).div(z),1)
  })())

  // Mist: the baked glow (and shadowed sunlight) integrated along the view ray. rgb inscatter, a transmittance.
  const mistPass=quad(Fn(()=>{
    const u=snap(st()),z=zAt(u),V=viewAt(u,float(1)),len=length(V),dir=U.world.mul(vec4(V,0)).xyz.div(len).toVar(),eye=U.world.mul(vec4(0,0,0,1)).xyz.toVar()
    const reach=min(z.mul(len),68).toVar(),j=ign(3.37),acc=vec3(0).toVar(),tr=float(1).toVar(),last=float(0).toVar()
    const mu=dot(dir,sunDir).toVar(),phase=pow(max(mu,0),6).mul(1.15).add(.13).add(pow(max(mu,0),40).mul(1.3))
    Loop({start:0,end:18,type:'int',condition:'<'},({i})=>{
      const k=float(i).add(j).div(18),t=k.mul(k).mul(reach),dt=t.sub(last);last.assign(t)
      const p=eye.add(dir.mul(t)).toVar(),late=U.era
      const drift=texture(noiseA,p.xz.mul(.031).add(vec2(p.y.mul(.045),seconds.mul(.004)))).level(L0).r
      // Hill: fog lies thick in the valley (+Z, below) and thins out when the bell rings; at dawn it stays under the terraces.
      const den=place.fog&&place.fog!=='valley'?airs[place.fog](p,late).mul(drift.mul(1.5).add(.3)).toVar():place.tea?mix(float(.016).add(smoothstep(20,46,p.z).add(smoothstep(4,-6,p.y).mul(.5)).mul(.05).mul(clearing.mul(.9).oneMinus())),exp(max(p.y.add(1),0).mul(-.3)).mul(.02).add(.004),late).mul(drift.mul(1.5).add(.3)).toVar():mix(float(.0125).add(exp(max(p.y,0).mul(-.5)).mul(.008)),exp(max(p.y.sub(.2),0).mul(-.42)).mul(.05).add(.0065),late).mul(drift.mul(1.5).add(.3)).toVar()
      const J=vec3(0).toVar()
      If(late.greaterThan(.5),()=>{J.assign(glowAt('later',p).mul(.62).add(vec3(sunColor[0],sunColor[1],sunColor[2]).mul(sunAt(p)).mul(min(phase,1.6)).mul(.34)))}).Else(()=>{J.assign(glowAt('now',p).mul(1.7))})
      const ex=exp(den.mul(dt).negate());acc.addAssign(J.mul(tr).mul(ex.oneMinus()));tr.mulAssign(ex)
    })
    return vec4(acc,tr)
  })())

  // Depth-aware upsampling of both low-resolution buffers.
  // 1/z is linear across any flat surface, so each coarse sample is compared with the depth this surface would have there.
  // Comparing plain depths favours one coarse row after another on the ground, which shows as flickering stripes.
  const tilt=(u,z)=>{const a=float(1).div(z),d=o=>{const p=float(1).div(zAt(u.add(o))).sub(a).toVar(),q=a.sub(float(1).div(zAt(u.sub(o)))).toVar();return abs(p).lessThan(abs(q)).select(p,q)};return vec2(d(vec2(U.px.x,0)),d(vec2(0,U.px.y))).div(U.px).toVar()}
  const soft=(tex,u,z,size,wide,g)=>{ // the wide one carries 1/z in b
    const f=u.div(size).sub(.5),b=floor(f),r=f.sub(b),sum=vec4(0).toVar(),wt=float(0).toVar()
    for(const [x,y] of[[0,0],[1,0],[0,1],[1,1]]){const q=(wide?b.add(vec2(x*2,y*2)):b.add(vec2(x+.5,y+.5))).mul(size),c=snap(q),s=tex.sample(q).level(L0).toVar(),near=wide?s.b:float(1).div(zAt(c)),w=(x?r.x:r.x.oneMinus()).mul(y?r.y:r.y.oneMinus()).add(wide?.35:.02).div(max(abs(near.sub(float(1).div(z)).sub(dot(c.sub(u),g))).mul(z).sub(.012),0).mul(60).add(.05));sum.addAssign(s.mul(w));wt.addAssign(w)}
    return sum.div(wt)
  }
  const aoTexel=uniform(new T.Vector2()),mistTexel=uniform(new T.Vector2())
  const compPass=quad(Fn(()=>{
    const u=st(),z=zAt(u).toVar(),c=T_.frame.sample(u).level(L0).rgb.toVar(),g=tilt(u,z),dim=soft(T_.ao,u,z,aoTexel,true,g).toVar(),m=soft(T_.mist,u,z,mistTexel,false,g)
    const l=dot(c,vec3(.3,.6,.1)),k=mix(dim.r,float(1),smoothstep(.8,2.6,l).mul(.8)).toVar()
    // Light bouncing inside a corner takes the colour of its walls (the fit of Jimenez et al., GTAO), so corners stay coloured, not grey.
    const body=c.div(max(max(max(c.r,c.g),c.b),1e-4)).mul(.62),many=max(vec3(k),k.mul(body.mul(2.0404).sub(.3324)).add(body.mul(-4.7951).add(.6417)).mul(k).add(body.mul(2.7552).add(.6903)).mul(k))
    c.mulAssign(many.mul(dim.g.oneMinus().mul(-.62).add(1)));c.assign(min(c,vec3(60)))
    return vec4(c.mul(m.a).add(m.rgb),z)
  })())

  const squash=c=>c.div(max(max(c.r,c.g),c.b).add(1)),expand=c=>c.div(max(max(max(c.r,c.g),c.b).oneMinus(),.002))
  const ycc=c=>vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0,-.5)),dot(c,vec3(-.25,.5,-.25))),rgb=c=>vec3(c.x.add(c.y).sub(c.z),c.x.add(c.z),c.x.sub(c.y).sub(c.z))
  const taaPass=quad(Fn(()=>{
    // Frame alpha is 1 for everything except additive rain, which adds its coverage: such pixels skip most of the history.
    const u=st(),mid=T_.cur.sample(u).level(L0).rgb,out=mid.toVar(),react=clamp(T_.frame.sample(u).level(L0).a.sub(1),0,1)
    If(U.reset.lessThan(.5),()=>{
      const m1=vec3(0).toVar(),m2=vec3(0).toVar(),fresh=ycc(squash(mid)).toVar(),best=float(1e9).toVar(),off=vec2(0).toVar()
      for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){
        const o=vec2(x,y).mul(U.px),s=T_.cur.sample(u.add(o)).level(L0),v=ycc(squash(s.rgb));m1.addAssign(v);m2.addAssign(v.mul(v))
        If(s.a.lessThan(best),()=>{best.assign(s.a);off.assign(o)})
      }
      const mean=m1.div(9),dev=pow(max(m2.div(9).sub(mean.mul(mean)),0),vec3(.5)).toVar(),q=u.add(off),V=viewAt(q.sub(vec2(U.jitter.x,U.jitter.y.negate()).mul(.5)),best),was=U.prev.mul(U.world.mul(vec4(V,1))).toVar()
      const pu=vec2(was.x.div(was.w).mul(.5).add(.5),was.y.div(was.w).mul(-.5).add(.5)),vel=q.sub(vec2(U.jitter.x,U.jitter.y.negate()).mul(.5)).sub(pu),h=u.sub(vel).toVar()
      If(h.x.greaterThan(0).and(h.x.lessThan(1)).and(h.y.greaterThan(0)).and(h.y.lessThan(1)).and(was.w.greaterThan(.01)),()=>{
        // Five-tap Catmull-Rom keeps the history sharp.
        const pos=h.div(U.px),c=floor(pos.sub(.5)).add(.5),f=pos.sub(c),f2=f.mul(f),f3=f2.mul(f),w0=f2.sub(f3.add(f).mul(.5)),w1=f3.mul(1.5).sub(f2.mul(2.5)).add(1),w3=f3.sub(f2).mul(.5),w2=float(1).sub(w0).sub(w1).sub(w3),w12=w1.add(w2)
        const a=c.sub(1).mul(U.px),b=c.add(w2.div(w12)).mul(U.px),e=c.add(2).mul(U.px),S=(x,y)=>T_.hist.sample(vec2(x,y)).level(L0).rgb
        const k1=w12.x.mul(w0.y),k2=w0.x.mul(w12.y),k3=w12.x.mul(w12.y),k4=w3.x.mul(w12.y),k5=w12.x.mul(w3.y)
        const past=max(S(b.x,a.y).mul(k1).add(S(a.x,b.y).mul(k2)).add(S(b.x,b.y).mul(k3)).add(S(e.x,b.y).mul(k4)).add(S(b.x,e.y).mul(k5)).div(k1.add(k2).add(k3).add(k4).add(k5)),0)
        fresh.x.assign(min(fresh.x,mean.x.add(dev.x.mul(2)))) // one bright pixel alone is a firefly
        const hy=clamp(ycc(squash(past)),mean.sub(dev.mul(1.2)),mean.add(dev.mul(1.2))),speed=length(vel.div(U.px))
        out.assign(expand(rgb(mix(hy,fresh,mix(mix(float(.09),float(.24),clamp(speed.mul(.2),0,1)),float(.9),react)))))
      })
    })
    return vec4(max(out,0),1)
  })())

  // Bloom. Its alpha carries log2 brightness: blurred on the way down for the exposure, and up again for the local one.
  const box4=(t,u,d)=>t.sample(u.add(d)).level(L0).add(t.sample(u.sub(d)).level(L0)).add(t.sample(u.add(vec2(d.x,d.y.negate()))).level(L0)).add(t.sample(u.sub(vec2(d.x,d.y.negate()))).level(L0)).mul(.25)
  const downFirst=quad(Fn(()=>{const c=box4(T_.src,st(),U.texel).rgb.toVar(),l=dot(c,vec3(.3,.6,.1)).toVar();return vec4(min(c.mul(smoothstep(.2,1.7,l).mul(.92).add(.08)),vec3(14)),log2(clamp(l,0,8).add(.002)))})())
  const downNext=quad(Fn(()=>box4(T_.src,st(),U.texel).mul(.55).add(box4(T_.src,st(),U.texel.mul(2)).mul(.45)))())
  const upPass=quad(Fn(()=>{const a=T_.src.sample(st()).level(L0),b=box4(T_.wide,st(),U.texel).mul(.5).add(box4(T_.wide,st(),U.texel.mul(vec2(1.6,.4))).mul(.5)).toVar();return vec4(a.rgb.add(b.rgb.mul(.9)),mix(a.a,b.a,.72))})())

  // The eye, one pixel: r exposure in stops, g the exposure it is heading for, b how much of the sun's disc is free.
  // The aim only moves when the view asks for a clearly different one, so blinking signs and rain never pulse the picture.
  const eyePass=quad(Fn(()=>{
    const was=T_.eye.sample(vec2(.5)).level(L0).toVar(),sum=float(0).toVar();let n=0
    for(let y=0;y<5;y++)for(let x=0;x<7;x++){const u=[(x+.5)/7,(y+.5)/5],w=Math.exp(-((u[0]-.5)**2*5+(u[1]-.55)**2*6));n+=w;sum.addAssign(T_.src.sample(vec2(...u)).level(L0).a.mul(w))}
    const want=clamp(U.key.sub(sum.div(n)).mul(.3),-.5,.5),aim=mix(cond(abs(want.sub(was.g)).greaterThan(.09),want,was.g),want,step(1,U.rate)),free=float(0).toVar()
    for(let i=0;i<5;i++)free.addAssign(step(300,zAt(clamp(U.sunUV.xy.add(vec2(Math.cos(i*2.4)*.006,Math.sin(i*2.4)*.009)),vec2(.001),vec2(.999)))).mul(.2))
    return vec4(mix(was.r,aim,U.rate),aim,mix(was.b,free,min(U.rate.mul(6),1)),sum.div(n))
  })())

  const curve=x=>clamp(x.mul(x.mul(2.51).add(.03)).div(x.mul(x.mul(2.43).add(.59)).add(.14)),0,1)
  // Fixed fine grain, triangular so that it also hides the steps of 8-bit colour in the night sky. It never moves.
  const grain=c=>{const x=texture(noiseA,screenCoordinate.xy.div(512)).level(L0).a.mul(2).sub(1).toVar(),l=dot(c,vec3(.25,.65,.1));return c.add(sign(x).mul(float(1).sub(sqrt(abs(x).oneMinus()))).mul(mix(float(.012),float(.007),l)))}
  const film=quad(Fn(()=>{
    const u=st(),lens=u.sub(.5),r2=dot(lens,lens),late=U.era,S=q=>T_.src.sample(q).level(L0),mid=S(u).toVar(),c=mid.rgb.toVar()
    // Mild unsharp mask restores what TAA softens; the upscaler has its own.
    if(!weak){const ring=S(u.add(vec2(U.px.x,0))).add(S(u.sub(vec2(U.px.x,0)))).add(S(u.add(vec2(0,U.px.y)))).add(S(u.sub(vec2(0,U.px.y)))).rgb.mul(.25);c.addAssign(clamp(c.sub(ring).mul(.32),vec3(-.12),vec3(.12)))}
    const bloom=T_.bloom.sample(u).level(L0).toVar(),eye=T_.eye.sample(vec2(.5)).level(L0).toVar();c.addAssign(bloom.rgb.mul(mix(float(.055),float(.033),late)))
    const dl=length(u.sub(U.sunUV.xy).mul(vec2(U.px.y.div(U.px.x),1)))
    c.addAssign(vec3(1,.62,.28).mul(exp(dl.mul(-5)).mul(.2).add(exp(dl.mul(-22)).mul(.6))).mul(step(.01,U.sunUV.z).mul(late)).mul(eye.b))
    c.mulAssign(float(1).sub(r2.mul(mix(float(.6),float(.38),late))))
    // Local exposure: broad dark parts open a little, broad bright parts close a little.
    const off=U.key.sub(bloom.a),local=clamp(off.mul(place.tea?mix(float(.29),float(.13),late):.16),mix(float(-.45),float(-.4),late),mix(float(place.tea?.95:.3),float(.45),late))
    c.mulAssign(exp2(eye.r.add(local)).mul(mix(float(2.2),float(place.tea?.97:1),late)))
    // Strong colours run to white as they get brighter instead of stopping at a flat primary (what AgX does); reds and
    // yellows by way of flame, not pink. Mid tones stay.
    const top=max(max(c.r,c.g),c.b).toVar(),y=dot(c,vec3(.25,.65,.1));c.assign(mix(c,mix(vec3(1,.82,.4),vec3(1),clamp(c.b.div(top.add(.001)).mul(1.6),0,1)).mul(mix(y,top,.3)),smoothstep(1.4,15,top).mul(.5)))
    const t=curve(c).toVar(),l=dot(t,vec3(.25,.65,.1)).toVar()
    const nightTone=mix(vec3(l),t,place.tea?.88:1.1).mul(mix(vec3(.9,.99,1.14),vec3(1.035,1,.97),smoothstep(.04,.5,l))).add(vec3(.004,.007,.014).mul(smoothstep(.3,0,l)))
    const dayTone=mix(vec3(l),t,1.06).mul(mix(vec3(.9,1.02,1.06),vec3(1.045,1.005,.93),smoothstep(.1,.75,l))).add(vec3(.01,.016,.016).mul(smoothstep(.4,0,l)))
    t.assign(clamp(mix(nightTone,dayTone,late),0,1))
    const s=sRGBTransferOETF(t);return vec4(weak?s.add(texture(noiseA,screenCoordinate.xy.div(512)).level(L0).a.sub(.5).div(255)):grain(s),mid.a) // alpha: distance, during the crossing
  })())
  const enlarge=weak?quad(upscale(T_.shown,U.shown,grain)):null

  // The front leaves the walker and crawls outwards over every surface.
  const A=texture(films.now.texture),B=texture(films.later.texture)
  const crossing=quad(Fn(()=>{
    const u=st(),a0=A.sample(u).level(L0),b0=B.sample(u).level(L0),z=min(a0.a,160).toVar(),V=viewAt(u,z),p=U.world.mul(vec4(V,1)).xyz.toVar(),dist=length(V)
    const n1=texture(noiseA,p.xz.mul(.06).add(p.y.mul(.09))).level(L0).r,n2=texture(noiseA,vec2(p.x.add(p.z),p.y.add(p.x.mul(.4))).mul(.21).add(seconds.mul(.012))).level(L0).b,vein=texture(noiseA,vec2(p.x.add(p.z.mul(.8)),p.y.sub(p.z.mul(.6))).mul(.17)).level(L0).g
    const reach=float(1).sub(exp(dist.div(-17))),field=reach.mul(.86).add(n1.sub(.5).mul(.36).add(n2.sub(.5).mul(.2)).mul(reach.mul(.55).oneMinus())).sub(vein.mul(.05)),x=mix(float(-.34),float(1.32),U.age).sub(field).toVar()
    const soft_=reach.mul(.045).add(.014),f=smoothstep(soft_.negate(),soft_,x),band=exp(abs(x).mul(-13)),rim=exp(abs(x).mul(-85)),push=normalize(u.sub(.5).add(1e-4)).mul(band.mul(.016)).mul(n2.add(.3))
    const a=A.sample(u.add(push)).level(L0).rgb,b=B.sample(u.sub(push)).level(L0).rgb,c=mix(a,b,f).toVar()
    c.assign(mix(c,vec3(dot(c,vec3(.3,.6,.1))).mul(vec3(.75,1.05,.9)),band.mul(.45)))
    const spark=smoothstep(.79,.9,texture(noiseA,vec2(p.x.add(p.z),p.y).mul(1.9).add(vec2(0,seconds.mul(-.05)))).level(L0).b).mul(exp(abs(x.sub(.03)).mul(-24)))
    c.addAssign(vec3(1,.74,.32).mul(rim.mul(.95).add(spark.mul(.8))).mul(reach.mul(.7).oneMinus())).addAssign(vec3(.26,.42,.2).mul(band).mul(n2.mul(.8).add(.15)))
    c.addAssign(vec3(1,.9,.66).mul(vein).mul(exp(max(x.negate(),0).mul(-16))).mul(step(x,0)).mul(.55))
    return vec4(c,1)
  })())

  const perf=createPerf(renderer),pass=(q,rt,k)=>{perf?.name(k);renderer.setRenderTarget(rt);q.render(renderer)},vp=new T.Matrix4(),prev=new T.Matrix4(),v3=new T.Vector3()
  let W=1,H=1,tick=0,which=0,lastEra='',size=[0,0,1],lens=null,calm=0,step_=.016
  const eyeAt={now:0,later:0},eyeSeen={now:-9,later:-9},here=new T.Vector3(1e9,0,0),last=weak?shown:null
  if(/[?&]lens=/.test(location.search)){const [focus,blur]=new URLSearchParams(location.search).get('lens').split(',').map(Number);shared.lens={focus,blur}} // for captures
  if(perf)window.__eye=era=>renderer.readRenderTargetPixelsAsync(eyes[era][eyeAt[era]],0,0,1,1)
  function world(era,out,lock){
    const scene=scenes[era],P=camera.projectionMatrix,e=P.elements,late=era==='later'
    camera.updateMatrixWorld();U.near.value=camera.near;U.far.value=camera.far;U.scale.value.set(1/e[0],1/e[5]);U.world.value.copy(camera.matrixWorld);U.era.value=late?1:0
    vp.multiplyMatrices(P,camera.matrixWorldInverse);U.prev.value.copy(prev)
    if(late){v3.copy(sunVector).transformDirection(camera.matrixWorldInverse);U.sunView.value.copy(v3);const d=-v3.z;v3.applyMatrix4(P);U.sunUV.value.set(v3.x*.5+.5,.5-v3.y*.5,d)}
    perf?.name('mirror')
    if(place.mirror)mirror.draw(era,camera) // every frame, on every GPU: an older image alternating with a fresh one flickers
    if(late)bindSun(sun)
    const [hx,hy]=lock?[0,0]:HALTON[tick%8];U.jitter.value.set(hx*2/W,hy*2/H);e[8]=U.jitter.value.x;e[9]=U.jitter.value.y
    perf?.name('scene');renderer.setRenderTarget(frame);renderer.render(scene,camera);e[8]=e[9]=0
    if(late)bindSun(sun)
    pass(aoPass,aoRT,'ao');pass(mistPass,mist,'mist');pass(compPass,comp,'comp')
    let src=comp
    if(!lock){
      const to=hist[1-which];T_.hist.value=hist[which].texture;U.reset.value=lastEra===era?0:1;pass(taaPass,to,'taa');which=1-which;src=to;lastEra=era
    }else lastEra=''
    if(shared.lens?.blur>0&&!lock)src=(lens||=createLens({quad,pass,zAt}))(src,shared.lens)
    let s=src;for(let i=0;i<down.length;i++){T_.src.value=s.texture;U.texel.value.set(.5/s.width,.5/s.height).multiplyScalar(i?1:2);pass(i?downNext:downFirst,down[i],'bloom');s=down[i]}
    for(let i=up.length-1;i>=0;i--){T_.src.value=down[i].texture;const w=i===up.length-1?down[i+1]:up[i+1];T_.wide.value=w.texture;U.texel.value.set(1/w.width,1/w.height);pass(upPass,up[i],'bloom')}
    // An era not seen in the last frame, or a jump of the walker, starts with the eye already settled.
    const eye=eyes[era],i=eyeAt[era];U.key.value=KEY[era];U.rate.value=calm>0||eyeSeen[era]!==tick-1?1:1-Math.exp(-step_/1.4);eyeSeen[era]=tick
    T_.eye.value=eye[i].texture;T_.src.value=down[4].texture;pass(eyePass,eye[1-i],'eye');eyeAt[era]=1-i;T_.eye.value=eye[1-i].texture
    T_.src.value=src.texture;T_.bloom.value=up[0].texture;pass(film,out,'film')
  }
  function render({age,time,dt=.016}){
    perf?.begin();renderer.info.reset();seconds.value=time;U.tick.value=(++tick)%64;jitterTick.value=tick%64;U.age.value=age;step_=dt;calm--;if(here.distanceToSquared(camera.position)>2.25){lastEra='';calm=3}here.copy(camera.position);train.value.set(shared.trainX??0,shared.trainX===null?0:1)
    if(age>0)followSun(sun,camera)
    if(age<=0||age>=1)world(age>=1?'later':'now',last,false)
    else{world('now',films.now,true);world('later',films.later,true);U.era.value=0;pass(crossing,last,'cross')}
    if(weak)pass(enlarge,null,'enlarge')
    prev.copy(vp);renderer.setRenderTarget(null);perf?.end()
  }
  // Glossy reflections: one mip-mapped cube of the finished street per world.
  function probe(era){
    const rt=new T.CubeRenderTarget(256,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),cam=new T.CubeCamera(.1,220,rt),hide=[]
    cam.position.set(...(place.eye||[0,2.4,era==='now'?6:4]));scenes[era].traverse(o=>{if((o.userData.noReflect||o.userData.water||o.material?.userData?.pane)&&o.visible){o.visible=false;hide.push(o)}})
    probeNodes[era].value=blackCube;cam.update(renderer,scenes[era]);for(const o of hide)o.visible=true;probeNodes[era].value=rt.texture
  }
  return{
    timings,
    resize(w,h,ratio){
      if(size[0]===w&&size[1]===h&&size[2]===ratio)return
      size=[w,h,ratio];renderer.setPixelRatio(ratio);renderer.setSize(w,h,false)
      const d=renderer.getDrawingBufferSize(new T.Vector2());const k=weak?.66:1;W=Math.ceil(d.x*k);H=Math.ceil(d.y*k);const low=weak||ratio<.75
      const half=(t,k)=>t.setSize(Math.max(2,Math.ceil(W*k)),Math.max(2,Math.ceil(H*k)))
      for(const t of[frame,comp,...hist,films.now,films.later,shown])half(t,1)
      half(aoRT,.5);half(mist,low?.2:.3);down.forEach((t,i)=>half(t,.5**(i+1)));up.forEach((t,i)=>half(t,.5**(i+1)))
      const mk=low?.7:.55;mirror.setSize(Math.ceil(W*mk),Math.ceil(H*mk));U.shown.value.set(W,H);U.px.value.set(1/W,1/H);aoTexel.value.set(1/aoRT.width,1/aoRT.height);mistTexel.value.set(1/mist.width,1/mist.height);lastEra=''
    },
    async prepare(){
      const t0=performance.now();await Promise.all(pending)
      timings.waited=performance.now()-t0
      const done=()=>renderer.backend.device.queue.onSubmittedWorkDone()
      camera.updateMatrixWorld();followSun(sun,camera)
      for(const era of['now','later'])await compile(renderer,camera,era)
      timings.compile=performance.now()-t0;await done()
      renderer.setRenderTarget(null)
      for(const era of['now','later'])probe(era);await done();timings.probe=performance.now()-t0
      const first=[];for(const age of[.5,0,1,.5,0,1]){const t=performance.now();render({age,time:seconds.value});await done();first.push(performance.now()-t|0)}
      timings.first=first.join('/') // crossing, now, later: first and second time
      lastEra='';calm=3;mirror.refresh();timings.prepare=performance.now()-t0
      if(location.search.includes('perf'))console.warn('engine '+JSON.stringify(timings))
    },
    render
  }
}
