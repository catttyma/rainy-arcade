// OWNER: roofs-built. Modelling helpers, paints and moving parts shared by the roofs-huts, roofs-loft and roofs-things modules.
import * as T from 'three/webgpu'
import {attribute,dot,float,mix,normalWorld,positionGeometry,smoothstep,texture,uniform,vec2,vec3} from 'three/tsl'
import {paint,label,random} from '../kit.js'
import {noiseA,noiseB} from '../engine/shared.js'
import {Builder} from './buildings-mesh.js'
import {parts} from './buildings-parts.js'
export const TAU=Math.PI*2,mix1=(a,b,t)=>a+(b-a)*t,clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,ease=x=>{x=clamp(x);return x*x*(3-2*x)}
export const smooth=(a,b,x)=>ease((x-a)/(b-a))
const h2=(i,j)=>{let t=Math.imul(i*374761+j*668265+1013,1274126177);t^=t>>>13;t=Math.imul(t,1103515245);return((t^t>>>16)>>>0)/4294967296}
// Soft value noise 0..1, the same in every module and era.
export function blot(x,y){const i=Math.floor(x),j=Math.floor(y),a=ease(x-i),b=ease(y-j);return mix1(mix1(h2(i,j),h2(i+1,j),a),mix1(h2(i,j+1),h2(i+1,j+1),a),b)}

export class Kit extends Builder{
  constructor(seed=1){super();this.r=random(seed)}
  // The roofs are looked at from above: no hidden tops here.
  box(m,x,y,z,sx,sy,sz){this.rbox(m,x,y,z,sx,sy,sz)}
  span(m,x0,x1,y0,y1,z0,z1){if(x1-x0>.001&&y1-y0>.001&&z1-z0>.001)this.rbox(m,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0)}
  // Squared bar with closed ends from a to b: h along `up`, w across.
  beam(m,a,b,w,h=w,up=[0,1,0]){
    let tx=b[0]-a[0],ty=b[1]-a[1],tz=b[2]-a[2];const l=Math.hypot(tx,ty,tz);if(l<.004)return;tx/=l;ty/=l;tz/=l;if(Math.abs(tx*up[0]+ty*up[1]+tz*up[2])>.96)up=[1,0,0]
    let sx=ty*up[2]-tz*up[1],sy=tz*up[0]-tx*up[2],sz=tx*up[1]-ty*up[0];const k=Math.hypot(sx,sy,sz)||1;sx/=k;sy/=k;sz/=k
    const nx=sy*tz-sz*ty,ny=sz*tx-sx*tz,nz=sx*ty-sy*tx,P=(e,u,v)=>{const q=e?b:a;return[q[0]+sx*u*w/2+nx*v*h/2,q[1]+sy*u*w/2+ny*v*h/2,q[2]+sz*u*w/2+nz*v*h/2]}
    this.quad(m,P(0,-1,1),P(0,1,1),P(1,1,1),P(1,-1,1));this.quad(m,P(0,1,-1),P(0,-1,-1),P(1,-1,-1),P(1,1,-1))
    this.quad(m,P(0,1,1),P(0,1,-1),P(1,1,-1),P(1,1,1));this.quad(m,P(0,-1,-1),P(0,-1,1),P(1,-1,1),P(1,-1,-1))
    this.quad(m,P(0,-1,-1),P(0,1,-1),P(0,1,1),P(0,-1,1));this.quad(m,P(1,1,-1),P(1,-1,-1),P(1,-1,1),P(1,1,1))
  }
  // Quad turned so that it faces the sky.
  up4(m,p){const [a,b,,d]=p;(b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2])<0?this.quad(m,p[3],p[2],p[1],p[0]):this.quad(m,...p)}
  // Hanging wire between two points.
  wire(m,a,b,sag,r=.008,n=10,sides=4){this.tube(m,Array.from({length:n+1},(_,i)=>{const t=i/n;return[mix1(a[0],b[0],t),mix1(a[1],b[1],t)-sag*4*t*(1-t),mix1(a[2],b[2],t)]}),sides,r)}
  // Pipe with rounded bends.
  pipe(m,pts,r=.02,n=7){
    const out=[pts[0]];for(let i=1;i<pts.length-1;i++){const [a,b,c]=[pts[i-1],pts[i],pts[i+1]],L=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]),k=Math.min(r*2.6,L(a,b)*.45,L(b,c)*.45),A=b.map((v,j)=>v+(a[j]-v)*k/L(a,b)),C=b.map((v,j)=>v+(c[j]-v)*k/L(b,c));for(let s=0;s<=3;s++){const t=s/3;out.push(b.map((v,j)=>(1-t)**2*A[j]+2*t*(1-t)*v+t*t*C[j]))}}
    out.push(pts.at(-1));this.tube(m,out,n,r,true)
  }
  // Flat blot lying on a floor.
  blob(m,x,y,z,rx,rz,seed=1,n=40){this.fan(m,Array.from({length:n},(_,i)=>{const a=-i/n*TAU,k=.72+.5*blot(seed+Math.cos(a)*1.4,seed*1.7+Math.sin(a)*1.4);return[x+Math.cos(a)*rx*k,y,z+Math.sin(a)*rz*k]}))}
  // Corrugated sheet as real waves: origin corner, u across the waves, v along them.
  sheet(m,o,u,v,{wave=.076,amp=.012,nv=1,bend=0}={}){
    const L=Math.hypot(...u),n=Math.max(4,Math.round(L/wave*4)),c=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],k=Math.hypot(...c)
    this.surf(m,n,nv,(s,t)=>{const w=(Math.sin(s*L/wave*TAU)*amp+bend*(blot(s*3+o[0],t*3+o[2])-.5))/k;return[0,1,2].map(i=>o[i]+u[i]*s+v[i]*t+c[i]*w)},true)
  }
}
// Facade frame over a wall that faces +Z (n 1) or -Z (n -1), for buildings-parts.js: u along +X from x0, v up, d into the building.
export function frameZ(B,n,x0,z0){
  const P=(u,v,d)=>[x0+u,v,z0-n*d],F={B,s:n,z0:x0,P,
    box:(m,u,v,d,su,sv,sd)=>B.rbox(m,x0+u,v,z0-n*d,su,sv,sd),
    span:(m,u0,u1,v0,v1,d0,d1)=>{if(u1-u0>.002&&v1-v0>.002)B.rbox(m,x0+(u0+u1)/2,(v0+v1)/2,z0-n*(d0+d1)/2,u1-u0,v1-v0,d1-d0)},
    rbox:(m,u,v,d,su,sv,sd,ru=0,rv=0,rd=0)=>B.rbox(m,x0+u,v,z0-n*d,su,sv,sd,-ru*n,rv*n,rd),
    bar:(m,u1,v1,d1,u2,v2,d2,w,h=w)=>B.beam(m,P(u1,v1,d1),P(u2,v2,d2),w,h,[0,0,1]),
    line(m,p,d,w=.014,h=w){for(let i=1;i<p.length;i++)F.bar(m,p[i-1][0],p[i-1][1],d,p[i][0],p[i][1],d,w,h)},
    rod:(m,u1,v1,d1,u2,v2,d2,r,k,r2,c)=>B.rod(m,...P(u1,v1,d1),...P(u2,v2,d2),r,k,r2,c),
    tube:(m,p,r,k=5)=>B.tube(m,p.map(a=>P(...a)),k,r),
    ball:(m,u,v,d,ru,rv=ru,rd=ru,a,b)=>B.ball(m,...P(u,v,d),ru,rv,rd,a,b),
    prism:(m,poly,d0,d1,bk=true)=>B.prism(m,poly,P,d0,d1,bk),
    sheet(m,u,v,d,w,h,out=1){const k=n*out*w/2;B.quad(m,P(u-k,v-h/2,d),P(u+k,v-h/2,d),P(u+k,v+h/2,d),P(u-k,v+h/2,d))}
  };return F
}

const dirt=new T.Color(0x7c786a),q=new T.Color(),cache=new Map()
export const fade=(on,c,k=.42)=>{if(!on)return c;const i=c+'/'+k;if(!cache.has(i)){q.set(c).lerp(dirt,k);cache.set(i,q.getHex())}return cache.get(i)}
const made=new Map()
// Paints of the roofs; one set per era.
export function palette(ctx){
  if(made.has(ctx.era))return made.get(ctx.era)
  const L=ctx.later,p=(c,r=.8,m=0,finish='plain',k=.42)=>paint(fade(L,c,k),L?Math.max(r,.75):r,L?m*.4:m,{finish}),rust=(c,r,m)=>L?paint(0x6e4a33,.95,.12,{finish:'rust'}):paint(c,r,m)
  const M={
    cement:p(0x96948c,.85,0,'concrete'),cement2:p(0x7c7a73,.88,0,'concrete'),screed:p(0x85837c,.82,0,'concrete'),pale:p(0xb3aea2,.85,0,'plaster'),green:p(0x47705a,.62,0,'concrete',.3),greenDark:p(0x365846,.6,0,'concrete',.3),
    tarry:p(0x33332f,.8,0,'asphalt',.2),tar:p(0x1d1d1c,.55,0,'plain',.2),brick:p(0x8e4a35,.9,0,'brick',.25),mosaic:p(0x9fb0a4,.45,0,'mosaic'),mosaic2:p(0xb79f86,.5,0,'mosaic'),plaster:p(0xa9a48f,.9,0,'plaster'),plaster2:p(0x8a9a92,.9,0,'plaster'),plaster3:p(0xa08a78,.9,0,'plaster'),
    iron:rust(0x2f3133,.6,.5),rail:rust(0x41685c,.5,.4),galv:L?paint(0x7c6a58,.8,.2,{finish:'rust'}):paint(0x9ea3a3,.4,.8),steel:paint(L?0x8d8478:0xb9bdbe,L?.6:.24,L?.5:.95),rust:paint(0x6e432c,.95,.1,{finish:'rust'}),wire:paint(0x17181a,.7),
    pvc:p(0x9ba19a,.6),pvcBlue:p(0x4b7f96,.55),wood:p(0x7d5b3c,.8,0,'wood',.5),wood2:p(0x5b4230,.85,0,'wood',.5),bare:p(0xa88d66,.85,0,'wood',.5),loft:p(0x6d99a3,.75,0,'wood',.45),loft2:p(0xc9c4ae,.75,0,'wood',.4),loftRed:p(0x9c3b2c,.75,0,'wood',.35),
    foam:p(0xd9dad4,.9,0,'plain',.25),soil:paint(L?0x3a3222:0x2a1f17,.97,0,{finish:'concrete'}),rubber:p(0x1d1d1e,.85,0,'plain',.2),dark:paint(0x121110,.95),black:paint(0x070809,.98),enamel:p(0x2f5a49,.4,.1),white:p(0xd8d5ca,.55),
    red:p(0xb0382a,.55),blue:p(0x2f5f94,.55),yellow:p(0xd9a22c,.6),cane:p(0xa9824e,.7),cloth:p(0x74683f,.95),
    sheetBlue:L?paint(0x5a6a68,.9,.1,{finish:'corrugated'}):paint(0x47708a,.5,.35,{finish:'corrugated'}),sheetGreen:L?paint(0x6b6a4e,.92,.1,{finish:'corrugated'}):paint(0x4c7463,.5,.35,{finish:'corrugated'}),sheetRust:paint(L?0x7a5138:0x86543a,.85,.15,{finish:'corrugated'}),sheetGrey:L?paint(0x7b6b56,.9,.1,{finish:'corrugated'}):paint(0x8e9290,.45,.5,{finish:'corrugated'}),
    sheetBluePlain:paint(L?0x5a6a68:0x47708a,L?.9:.5,L?.1:.35),sheetGreyPlain:paint(L?0x7a6047:0x868a88,L?.92:.5,L?.1:.45),
    bulb:paint(0xffc98a,.4,0,{glow:L?0:9}),bulbCold:paint(0xe4efff,.4,0,{glow:L?0:7}),warm:paint(0xffc27a,.9,0,{glow:.62}),amber:paint(0xffa648,.9,0,{glow:.34}),
    leaf:[0x3f6b35,0x55803f,0x2f5a34].map(c=>paint(c,.7)),glass:glassy
  }
  made.set(ctx.era,M);return M
}
const glassy=(()=>{const m=new T.MeshStandardMaterial({color:0xbfd6d8,roughness:.06,transparent:true,opacity:.16,depthWrite:false});m.userData={kind:'glass'};return m})()
export const facade=(K,ctx,M)=>parts(K,ctx,{leaf:M.leaf,glass:M.glass}) // windows, grilles, aerials ... of the street houses
export const art=(w,h,draw,glow=0,rough=.7)=>label(w,h,draw,glow,rough)

// --- things that move: one draw each, colour and (roughness, metalness, glow) per vertex ---
const perObject=k=>uniform(0).onObjectUpdate(({object})=>object.userData[k]??0)
export function solidGeo(build){ // build(Kit) -> one geometry
  const k=new Kit(3),g=new T.Group();build(k);k.flush(g);let n=0,m=0;for(const o of g.children){n+=o.geometry.attributes.position.count;m+=o.geometry.index.count}
  const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2),C=new Float32Array(n*3),R=new Float32Array(n*3),I=new Uint32Array(m);let v=0,w=0
  for(const o of g.children){const a=o.geometry.attributes,c=o.material,l=a.position.count;P.set(a.position.array,v*3);N.set(a.normal.array,v*3);U.set(a.uv.array,v*2);for(let i=0;i<l;i++){C.set([c.color.r,c.color.g,c.color.b],(v+i)*3);R.set([c.roughness,c.metalness,c.userData.glow||0],(v+i)*3)}for(const i of o.geometry.index.array)I[w++]=i+v;v+=l}
  const q=new T.BufferGeometry();for(const [k,a,s] of [['position',P,3],['normal',N,3],['uv',U,2],['color',C,3],['pbr',R,3]])q.setAttribute(k,new T.BufferAttribute(a,s));q.setIndex(new T.BufferAttribute(I,1));return q
}
const live=new Map()
export function liveMaterial(era){
  if(live.has(era))return live.get(era)
  const m=new T.MeshStandardNodeMaterial({side:T.DoubleSide}),r=attribute('pbr','vec3'),p=positionGeometry,st=vec2(p.x.add(p.z.mul(.73)),p.y.add(p.z.mul(.41))),a=texture(noiseA,st.mul(1.7)),b=texture(noiseB,st.mul(4.7)),lit=perObject('lit')
  let c=attribute('color','vec3').mul(a.b.mul(.34).add(b.b.mul(.2)).add(.72)),rough=r.x
  if(era==='later'){const g=a.r.mul(.6).add(a.b.mul(.4)).add(normalWorld.y.mul(.16)),moss=smoothstep(.54,.74,g).mul(.8);c=mix(mix(c,vec3(dot(c,vec3(.3,.6,.1))),.3),mix(vec3(.035,.07,.012),vec3(.17,.22,.045),b.b),moss);rough=mix(rough,float(.96),moss)}
  m.colorNode=c;m.roughnessNode=rough;m.metalnessNode=era==='later'?r.y.mul(.4):r.y;m.emissiveNode=attribute('color','vec3').mul(r.z).mul(lit);live.set(era,m);return m
}
export function part(ctx,build,parent,x=0,y=0,z=0,{cast=true,lit=1}={}){
  const m=new T.Mesh(build.isBufferGeometry?build:solidGeo(build),liveMaterial(ctx.era));m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;m.userData.dynamic=true;m.userData.lit=lit;(parent||ctx.scene).add(m);return m
}
export const holder=(ctx,x,y,z,ry=0)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;ctx.scene.add(g);return g}
// Something heavy that is moved by hand: gathers way, slows before it stops, and may be turned round at any moment.
export function mover(open=0,{pace=1.1,weight=5}={}){
  const s={at:open,goal:open,v:0,moving:false,step(dt){
    if(s.at===s.goal&&!s.v){s.moving=false;return false}
    const d=s.goal-s.at,want=Math.sign(d)*Math.min(pace,Math.sqrt(2*pace*1.6*Math.abs(d))+.02);s.v+=(want-s.v)*(1-Math.exp(-weight*dt));s.at+=s.v*dt
    if(Math.abs(s.goal-s.at)<.002&&Math.abs(s.v)<.12||(s.goal-s.at)*d<0){s.at=s.goal;s.v=0}
    s.moving=true;return true}}
  return s
}
