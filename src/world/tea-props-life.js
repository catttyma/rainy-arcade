// Bell on the lookout, the cat on its bench (and the stone cat of 2126), stools and baskets one can knock over.
import * as T from 'three/webgpu'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {attribute,mix,positionLocal,uniform} from 'three/tsl'
import {group,mesh,paint} from '../kit.js'
import {deeds} from '../deeds.js'
import {clearing} from '../engine/shared.js'
import {things} from './things.js'
import {mountain} from './things-tea.js'
import {area,bell as B,cat as C} from './tea-plan.js'
import {TAU,lerp,skin,slab,surf,tube} from './props_lib.js'
import {kind} from './things-shapes.js'
import {loose,piece,put} from './tea-carved.js'
import {clamp,damp,ease,fuse,holder,moving,part} from './tea-props-kit.js'

export function buildBell(ctx){
  const {now,later,root,shared}=ctx,floor=area.top.y,wood=paint(later?0x67625a:0x54402e,.85,0,{finish:'wood'}),bronze=later?paint(0x4f7a68,.75,.35):paint(0x80602f,.38,.85),relief=later?paint(0x6d8a70,.7,.35):paint(0xb08a4a,.3,.85),dark=later?paint(0x3f5f52,.85,.2):paint(0x5c4526,.42,.8),iron=paint(0x2c2824,.65,.5),rope=paint(later?0x6d6650:0x9b875c,.95)
  // Two pairs of crossed poles, lashed with rope, carry one beam (tools/blender/tea-bell.py).
  const f=group(root,B.x,floor,B.z,.14),y=B.y-floor+.24;if(later)f.rotation.z=.03
  put(f,'bellframe',{0:wood,1:rope,2:iron})
  ctx.obstacles.push([B.x-.66,B.z-.4,B.x-.38,B.z+.44,floor,floor+1.9],[B.x+.38,B.z-.44,B.x+.66,B.z+.4,floor,floor+1.9],[B.x-.4,B.z-.16,B.x+.4,B.z+.3,floor+.6,floor+1.9])
  // Origin at the pin the bell swings on.
  const g=holder(ctx,B.x,floor+y,B.z,.14),body=part(ctx,piece('bell',{0:bronze,1:relief,2:dark}),g),clap=part(ctx,piece('clapper',{0:iron,1:dark,2:rope}),g,0,-.075,0)
  const s={a:0,v:0,c:0,w:0,hold:0,k:0,flock:0,last:9}
  ctx.use({id:'bell',x:B.x,y:B.y-.05,z:B.z,r:.45,reach:2.3,label:'搖銅鈴',act(){
    const w=shared.walker,side=w&&w.z<B.z?1:-1;s.v=clamp(s.v+side*2.3,-3.4,3.4);s.w=clamp(s.w-side*3.2,-4.5,4.5)
    if(now)s.hold=2.5+12;else s.flock=.55
  }})
  ctx.update((t,dt)=>{
    if(!(dt>0))return
    const n=Math.ceil(dt*240),h=dt/n;s.last+=dt
    for(let i=0;i<n;i++){
      s.v+=(-30*Math.sin(s.a)-.62*s.v+.06*Math.sin(t*.8))*h;s.a+=s.v*h;if(Math.abs(s.a)>.6){s.a=clamp(s.a,-.6,.6);s.v*=-.25}
      s.w+=(-22*Math.sin(s.c)-.9*s.w-s.v*.12)*h;s.c+=s.w*h;const d=s.c-s.a;if(Math.abs(d)>.34){const hit=(s.w-s.v)*Math.sign(d);s.c=s.a+Math.sign(d)*.34
        // It sounds when the clapper meets the bronze, and as loud as it meets it.
        if(hit>0){if(hit>.55&&s.last>.16){s.last=0;shared.audio?.use('bell',{x:B.x,y:B.y,z:B.z,force:Math.min(1,hit/4.6)})}s.w=s.v-(s.w-s.v)*.3}}
    }
    g.rotation.x=s.a;clap.rotation.x=s.c-s.a
    // Fog opens in 2.5 s, stays open, closes over 4 s; ringing again just prolongs it.
    if(now){s.hold-=dt;s.k=clamp(s.k+(s.hold>0?dt/2.5:-dt/4));clearing.value=ease(s.k)}
    else if(s.flock>0&&(s.flock-=dt)<=0){shared.flock=shared.time;shared.audio?.use('flock',{x:B.x,y:B.y,z:B.z})}
  })
}

// --- the cat: a grey tabby with a white bib. Facing -Z, lying on its belly. Body and head: tools/blender/tea-cat.py ---
const EYE=paint(0xffffff,.07,0,{glow:.07}),LIP=paint(0xffffff,.55)
const whiskers=g=>{const m=paint(0xefe9dc,.6);for(const s of[-1,1])for(let i=0;i<4;i++)tube(g,m,[[s*.0165,-.0135-i*.0028,-.0555],[s*.05,-.01-i*.008,-.061],[s*.085,-.02-i*.012,-.05]],.0005,6,3)}
// Lids: one mesh in three shapes, wide open, half and shut (0, .5, 1), each lying in the skin of the face.
function lids(fur){
  const [g,h,k]=[0,1,2].map(i=>piece('cat-lid'+i,{0:fur},true));g.setAttribute('half',h.attributes.position);g.setAttribute('shut',k.attributes.position);g.setAttribute('normal',h.attributes.normal);return g
}
// The tail between its two shapes: rings of fur along a curve, dark bands, a dark tip.
function tail(pts,stone){
  const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),M=56,W=12,f=c.computeFrenetFrames(M,false),P=[],N=[],U=[],C=[],R=[],I=[],q=new T.Vector3(),n=new T.Vector3(),h=(i,j)=>{const x=Math.sin(i*127.1+j*311.7)*43758.5453;return x-Math.floor(x)}
  for(let i=0;i<=M;i++){const v=i/M;c.getPoint(v,q);const r=(.0168+.0048*Math.sin(Math.min(1,v*1.15)*Math.PI*.8))*Math.sqrt(Math.max(0,1-v**14))*(i?1:.6),b=Math.sin(v*50),band=stone?0:Math.max(Math.min(1,Math.max(0,(b+.05)*1.6)),v>.88?1:0)
    for(let j=0;j<=W;j++){const k=j%W,a=k/W*TAU,e=r*(1+.13*(h(i,k)-.5)),t=.13*(h(i+7,k)-.5);n.copy(f.normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(f.binormals[i],Math.sin(a));P.push(q.x+n.x*e,q.y+n.y*e,q.z+n.z*e);n.addScaledVector(f.tangents[i],t+(v>.96?(v-.96)*24:0)).normalize();N.push(n.x,n.y,n.z);U.push(0,0)
      const d=.88+.24*h(i,k+3);if(stone)C.push(stone.color.r,stone.color.g,stone.color.b);else C.push(...[[.225,.042],[.2,.037],[.17,.032]].map(([x,y])=>(x+(y-x)*band)*d));R.push(.95,0,0,0);if(i&&j){const o=(i-1)*(W+1)+j-1,s=o+W+1;I.push(o,o+1,s,o+1,s+1,s)}}}
  const g=new T.BufferGeometry();for(const [k,a,s] of [['position',P,3],['normal',N,3],['uv',U,2],['color',C,3],['pbr',R,4]])g.setAttribute(k,new T.Float32BufferAttribute(a,s));g.setIndex(I);return g
}
export function buildCat(ctx){
  const {now,shared}=ctx,yb=C.y-.12                                            // the bench itself is part of tea-terrain.js
  const facing=-1.95
  if(!now){
    const stone=paint(0x6c6b63,.95),g=holder(ctx,C.x,yb,C.z,facing),at=(q,x,y,z,rx=0)=>q.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,0,0)),new T.Vector3(1,1,1)));g.scale.setScalar(1.12)
    const m=part(ctx,mergeGeometries([piece('cat-body',{0:stone}),at(mergeGeometries(['head','nose','lid2'].map(k=>piece('cat-'+k,{0:stone}))),0,.182,-.208,.1),at(tail(REST,stone),.03,.095,.2),
      fuse(q=>slab(q,paint(0x5a5952,.95),.012,-.004,-.01,.29,.02,.54,.006))]),g)
    m.visible=deeds.has('cat');deeds.on(k=>{if(k==='cat')m.visible=true});return
  }
  const g=holder(ctx,C.x,yb,C.z,facing);g.scale.setScalar(1.1)
  const fur=paint(0xffffff,.93),body=part(ctx,piece('cat-body',{0:fur},true),g),head=part(ctx,mergeGeometries([piece('cat-head',{0:fur},true),piece('cat-nose',{0:LIP},true),piece('cat-eye',{0:EYE},true),fuse(whiskers)]),g,0,.186,-.212),lid=part(ctx,lids(fur),head)
  head.userData.lit=1
  // The tail is one mesh between two shapes.
  const a=tail(REST),b=tail(CURL),curl=uniform(0);a.setAttribute('to',b.attributes.position);a.setAttribute('toN',b.attributes.normal)
  const own=at=>{const o=moving('now'),m=o.clone();m.colorNode=o.colorNode;m.roughnessNode=o.roughnessNode;m.metalnessNode=o.metalnessNode;m.positionNode=at;return m}
  const m=own(mix(positionLocal,attribute('to','vec3'),curl)),shut=uniform(.22),v=shut.mul(2)
  lid.material=own(positionLocal.mul(v.sub(1).mul(v.sub(2)).mul(.5)).add(attribute('half','vec3').mul(v.mul(v.sub(2)).negate())).add(attribute('shut','vec3').mul(v.mul(v.sub(1)).mul(.5))))
  const brush=part(ctx,a,g,.03,.095,.2);brush.material=m
  const s={t:99,pet:0,side:1,lean:1,ph:0,purr:99,lid:.25,yaw:0,sleepy:0}
  ctx.use({id:'cat',x:C.x,y:C.y+.04,z:C.z,r:.5,reach:2.3,label:'摸貓',act(){// Every stroke counts: the head turns to the other side of the hand, and one purr runs on instead of piling up.
    if(s.t<.35)return;s.side*=-1;s.t=0;s.sleepy=14;deeds.set('cat')}})
  ctx.update((t,dt)=>{
    s.t+=dt;s.sleepy-=dt;s.purr+=dt;if(s.t<3&&s.purr>4.3){s.purr=0;shared.audio?.use('purr',{x:C.x,y:C.y,z:C.z})}
    s.pet=damp(s.pet,s.t<4.5?1:0,s.t<4.5?5.5:1.7,dt);s.lean=damp(s.lean,s.side,4,dt);s.yaw=damp(s.yaw,s.side*.2,2.6*s.pet+.02,dt);s.ph+=dt*s.pet
    const k=ease(s.pet),br=Math.sin(t*1.7),rub=Math.sin(s.ph*2.1)*k,blink=Math.max(0,Math.sin(t*.47)*30-29)
    s.lid=damp(s.lid,Math.max(k,blink,s.sleepy>0?.62:.22),6,dt)
    body.scale.set(1+.012*br,1+.016*br+.02*k,1);body.rotation.z=.035*rub
    const look=Math.tanh((Math.sin(t*.21)+.6*Math.sin(t*.37+2))*1.5)*.5*(1-k)
    head.position.set(.006*rub,.186+.0022*br+.021*k,-.212-.008*k);head.rotation.set((.06+.04*Math.sin(t*.31))*(1-k)+(.33+.05*Math.sin(s.ph*4.2))*k,look+s.yaw+.16*rub,.06*Math.sin(t*.17)*(1-k)+.2*rub+s.lean*.14*k)
    shut.value=clamp(s.lid);curl.value=ease(clamp(k*.92+.06*Math.sin(t*.8)+.05));brush.rotation.y=.07*Math.sin(t*.9)+.1*k*Math.sin(s.ph*1.9)
  })
}
const REST=[[0,0,0],[.07,-.02,.03],[.125,-.05,-.04],[.125,-.075,-.13],[.105,-.077,-.2]],CURL=[[0,0,0],[.055,.03,.05],[.085,.1,.05],[.07,.165,.015],[.015,.185,.0]]

// --- loose things ---
// Stools and baskets of this place wear the figures of tools/blender/tea-weave.py; what they touch stays as in things-shapes.js.
const wear=later=>{
  const w=(c,r=.7)=>paint(c,later?.92:r,0,{finish:'wood'}),leg=w(later?0x5b554b:0x4f3521,.8),c1=paint(later?0x7a7058:0xa98a54,.8),c2=paint(later?0x625a46:0x7d6238,.8),c3=paint(later?0x574f3e:0x5f4829,.8)
  kind('woodStool',later).geo=loose('lowstool',{0:w(later?0x686256:0x74502f,.6),1:leg});kind('redWoodStool',later).geo=loose('lowstool',{0:w(later?0x6d5a50:0x6e3324,.6),1:leg})
  for(const [k,n] of [['basket','basket'],['flatBasket','flatbasket']])kind(k,later).geo=loose(n,{0:c1,1:c2,2:c3,3:c2})
}
export const buildLoose=ctx=>{wear(ctx.later);return things(ctx,mountain(ctx.later),{lost:(p,b)=>!b.h.moving&&!ctx.floors.some(f=>p.x>f[0]&&p.x<f[2]&&p.z>f[1]&&p.z<f[3]&&p.y>Math.min(f[4],f[5])-.1&&p.y<Math.max(f[4],f[5])+1.3)})}
