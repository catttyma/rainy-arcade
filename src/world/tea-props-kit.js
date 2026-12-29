// Pieces shared by the tea-props modules: one-draw moving objects, pendulums, ferns, keyframes.
import * as T from 'three/webgpu'
import {abs,attribute,cameraPosition,dot,float,fract,fwidth,max,mix,normalView,normalWorld,normalize,positionGeometry,positionLocal,positionViewDirection,smoothstep,texture,uniform,uv,vec2,vec3} from 'three/tsl'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {drawText,random} from '../kit.js'
import {noiseA,noiseB} from '../engine/shared.js'
import {proto} from './props_lib.js'
import {Mesher,cell,leafMaterial} from './nature-parts.js'

export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,ease=x=>{x=clamp(x);return x*x*(3-2*x)}
export const toward=(a,b,step)=>a+clamp(b-a,-step,step),damp=(a,b,k,dt)=>b+(a-b)*Math.exp(-k*dt)
// rows [[t, a, b, ...], ...] with a soft start and stop between two rows.
// Monotone cubic: a hand passes through the poses in one motion, and halts only where the track itself turns back or rests.
const slopes=new WeakMap()
function slope(rows){
  const n=rows.length,d=(i,j)=>(rows[i+1][j]-rows[i][j])/(rows[i+1][0]-rows[i][0])
  return rows.map((r,i)=>r.map((_,j)=>{if(!j||!i||i===n-1)return 0;const a=d(i-1,j),b=d(i,j);if(a*b<=0)return 0
    const h0=r[0]-rows[i-1][0],h1=rows[i+1][0]-r[0],w1=2*h1+h0,w2=h1+2*h0;return(w1+w2)/(w1/a+w2/b)}))
}
export function keys(rows,t,out=[]){
  let m=slopes.get(rows);if(!m)slopes.set(rows,m=slope(rows))
  let i=0;while(i<rows.length-2&&t>rows[i+1][0])i++
  const a=rows[i],b=rows[i+1],h=b[0]-a[0],k=clamp((t-a[0])/h),k2=k*k,k3=k2*k
  for(let j=1;j<a.length;j++)out[j-1]=(2*k3-3*k2+1)*a[j]+(k3-2*k2+k)*h*m[i][j]+(3*k2-2*k3)*b[j]+(k3-k2)*h*m[i+1][j]
  return out
}
// --- one geometry for a whole rigid thing: colour and (roughness, metalness, glow, paper) per vertex ---
export function fuse(build){
  const list=proto(build).map(([g,m])=>{
    const n=g.attributes.position.count,c=new Float32Array(n*3),p=new Float32Array(n*4),u=m.userData
    for(let i=0;i<n;i++){c.set([m.color.r,m.color.g,m.color.b],i*3);p.set([m.roughness,u.ribs||m.metalness,u.glow||0,u.paper||0],i*4)}
    g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('pbr',new T.BufferAttribute(p,4));return g
  })
  return mergeGeometries(list)
}
// Paper of a lantern: ribs around, row 0..3 of the painted sheet.
export function paper(color,ribs,row=3){const m=new T.MeshStandardMaterial({color,roughness:.82});m.userData={kind:'paint',glow:0,ribs,paper:row+1};return m}
let sheet
function paperSheet(){ // red: ink, green: fibres
  if(sheet)return sheet
  const W=1024,H=256,cv=document.createElement('canvas');cv.width=W;cv.height=H*4;const c=cv.getContext('2d'),r=random(77)
  c.fillStyle='#008000';c.fillRect(0,0,W,H*4)
  for(let i=0;i<2600;i++){const x=r()*W,y=r()*H*4,a=(r()-.5)*2.4;c.strokeStyle=r()<.5?'rgba(0,190,0,.22)':'rgba(0,70,0,.2)';c.lineWidth=.6+r();c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+8,y+a*6,x+12+r()*26,y+a*14);c.stroke()}
  c.globalCompositeOperation='lighter'
  const font='"DFKai-SB","BiauKai","KaiTi","Microsoft JhengHei",serif'
  for(const x of [.25,.75]){drawText(c,'候',x*W,H*.3,92,'#f00',{font,weight:400});drawText(c,'雨',x*W,H*.68,92,'#f00',{font,weight:400});drawText(c,'茶',x*W,H*1.5,140,'#f00',{font,weight:400})}
  c.strokeStyle='#b00';for(const [y,w] of [[2.1,9],[2.16,3],[2.84,3],[2.9,9]]){c.lineWidth=w;c.beginPath();for(let x=0;x<=W;x+=16)c.lineTo(x,y*H+Math.sin(x*.05)*.8);c.stroke()}
  sheet=new T.CanvasTexture(cv);sheet.colorSpace=T.NoColorSpace;sheet.anisotropy=8;sheet.wrapS=T.RepeatWrapping;return sheet
}
const perObject=k=>uniform(0).onObjectUpdate(({object})=>object.userData[k]??0)
const made=new Map()
// The material of everything that moves. `userData.lit` lights the lantern, `userData.wet` wets the pot.
export function moving(era){
  if(made.has(era))return made.get(era)
  const m=new T.MeshStandardNodeMaterial({side:T.DoubleSide}),pbr=attribute('pbr','vec4'),p=positionGeometry,later=era==='later'
  const st=vec2(p.x.add(p.z.mul(.73)),p.y.add(p.z.mul(.41))),n1=texture(noiseA,st.mul(1.9)),n2=texture(noiseB,st.mul(5.3)),isPaper=pbr.w.greaterThan(.5).select(float(1),float(0)).toVar()
  const lit=perObject('lit'),wet=perObject('wet'),art=texture(paperSheet(),vec2(uv().x,float(4).sub(pbr.w).add(uv().y.mul(.98).add(.01)).div(4)))
  const ribs=pbr.y.mul(isPaper),u=uv().x.mul(ribs),w=max(fwidth(u),.001),rib=smoothstep(float(.035).add(w),float(.035),abs(fract(u.add(.5)).sub(.5))).mul(isPaper).mul(smoothstep(.6,.2,w))
  const tone=n1.b.mul(.42).add(n2.b.mul(.3)).add(.66),ink=art.r.mul(isPaper),fibre=mix(float(1),art.g.mul(.7).add(.66),isPaper)
  let col=attribute('color','vec3').mul(tone).mul(fibre).mul(ink.mul(.86).oneMinus()).mul(rib.mul(.3).oneMinus()),rough=mix(pbr.x,pbr.x.mul(.3),wet)
  if(later){
    const g=n1.r.mul(.62).add(n1.b.mul(.38)).add(normalWorld.y.mul(.2)),moss=smoothstep(.5,.72,g).mul(isPaper.mul(.6).oneMinus()),y=dot(col,vec3(.3,.6,.1))
    col=mix(mix(col,vec3(y),.35),mix(vec3(.035,.07,.012),vec3(.17,.23,.045),n2.b),moss);rough=mix(rough,float(.96),moss)
  }
  // Candle light through paper: hottest beside the flame, dimmer towards the caps and where the paper turns away.
  const v=uv().y.sub(.42),face=mix(.62,1,abs(dot(normalView,positionViewDirection))),through=attribute('color','vec3').mul(vec3(1,.72,.42)).mul(v.mul(v).mul(-6).exp()).mul(face).mul(art.g.mul(1.1).add(.45)).mul(ink.mul(.82).oneMinus()).mul(rib.mul(.55).oneMinus())
  m.colorNode=col;m.roughnessNode=rough;m.metalnessNode=pbr.y.mul(isPaper.oneMinus()).mul(later?.4:1)
  m.emissiveNode=mix(attribute('color','vec3').mul(pbr.z).mul(isPaper.oneMinus()).mul(lit),through.mul(lit).mul(1.9),isPaper)
  made.set(era,m);return m
}
// A moving mesh. `at` may be a parent group; objects in ctx.scene are not baked.
export function part(ctx,geo,parent,x=0,y=0,z=0,{cast=true}={}){
  const m=new T.Mesh(geo,moving(ctx.era));m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;m.userData.dynamic=true;m.userData.lit=0;m.userData.wet=0;parent.add(m);return m
}
export const holder=(ctx,x,y,z,ry=0)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;ctx.scene.add(g);return g}

// --- pendulum on a wire: ax leans towards +x, az towards +z ---
export function pendulum(length,seed,{wind=1,drag=.55}={}){
  const w2=9.8/length,s={ax:0,az:0,vx:0,vz:0,tw:0,vt:0,
    // A second push adds to the first, but a hand cannot throw it faster than `top`.
    push(x,z,twist=0){s.vx+=x;s.vz+=z;s.vt+=twist;const v=Math.hypot(s.vx,s.vz),top=2.1;if(v>top){s.vx*=top/v;s.vz*=top/v}}}
  s.step=(dt,t,x,y,z,walker)=>{
    if(!(dt>0))return
    let fx=wind*(.10*Math.sin(t*.7+seed)+.07*Math.sin(t*1.63+seed*2.1)),fz=wind*(.08*Math.sin(t*.53+seed*1.7)+.06*Math.sin(t*1.31+seed))
    if(walker){const dx=walker.x-x,dz=walker.z-z,up=y-walker.y,d=Math.hypot(dx,dz)
      if(d<1.7&&up>.4&&up<3.4){const k=(1-d/1.7)**2*2.6;fx+=walker.vx*k;fz+=walker.vz*k}}
    const n=Math.ceil(dt*90),h=dt/n
    for(let i=0;i<n;i++){s.vx+=(fx-w2*Math.sin(s.ax)-drag*s.vx)*h;s.vz+=(fz-w2*Math.sin(s.az)-drag*s.vz)*h;s.ax+=s.vx*h;s.az+=s.vz*h;if(Math.abs(s.ax)>.6){s.ax=clamp(s.ax,-.6,.6);s.vx*=-.2}if(Math.abs(s.az)>.6){s.az=clamp(s.az,-.6,.6);s.vz*=-.2}
      s.vt+=(-7*s.tw-1.1*s.vt)*h;s.tw+=s.vt*h}
  }
  s.pose=o=>{o.rotation.z=s.ax;o.rotation.x=-s.az}
  return s
}
// --- small ferns of 2126, one mesh; flowers: number of white blossoms between the fronds ---
let leaves
export function fern(seed,{n=9,len=.3,droop=1.3,up=.9,flowers=0,spread=.02}={}){
  const r=random(seed),R=(a,b)=>a+(b-a)*r(),m=new Mesher()
  // Real pinnae: seen this close and this small, a frond painted on a card would blur into a plain leaf.
  for(let i=0;i<n;i++){
    const a=i*2.4+R(-.3,.3),L=len*R(.65,1.1),k=R(.75,1.15),N=13,bend=droop*R(.7,1.3),c=[k*.9,k,k*.72];let q=up*R(.6,1.3),x=Math.cos(a)*spread,y=0,z=Math.sin(a)*spread
    m.leaf(x,y,z,a,q,L,L*.022,{id:cell.strap,bend,fold:0,seg:6,cross:1,rgb:[k*.7,k*.6,k*.4],s0:0,s1:0,ao:.7})
    for(let j=1;j<=N;j++){const h=L/(N+.6),t=j/N;q-=bend/(N+.6);x+=Math.cos(q)*Math.cos(a)*h;y+=Math.sin(q)*h;z+=Math.cos(q)*Math.sin(a)*h
      const l=L*.27*Math.sin(Math.PI*Math.min(1,.22+t*.78))**.8+L*.012;for(const s of[-1,1])m.leaf(x,y,z,a+s*(1.32-t*.5),q*.35-.12,l,h*1.02,{id:cell.strap,bend:.45,fold:.05,seg:2,cross:1,rgb:c,s0:0,s1:0,ao:.72})}
  }
  for(let i=0;i<flowers;i++){const a=i*2.4+1,L=len*R(.55,.95);m.leaf(Math.cos(a)*spread,.01,Math.sin(a)*spread,a,R(.7,1.35),L,L*.62,{id:cell.bits,quarter:2,bend:R(.3,.8),roll:R(-.5,.5),seg:3,rgb:[1.25,1.2,1.12],s0:0,s1:0,ao:1})}
  return m.geometry()
}
export function leafy(ctx,geo,parent,x=0,y=0,z=0){
  if(!leaves){leaves=leafMaterial(ctx);leaves.positionNode=positionLocal}
  const m=new T.Mesh(geo,leaves);m.position.set(x,y,z);m.receiveShadow=true;m.userData.dynamic=true;parent.add(m);return m
}
