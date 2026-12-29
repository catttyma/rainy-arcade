// Fishing nets: hung up to dry, heaped on the stones, slung under the hook. One soft material: the mesh is a filtered picture, never cut out hard.
import * as T from 'three/webgpu'
import {attribute,mix,normalView,positionLocal,positionWorld,smoothstep,texture,uv,vec2,vec3} from 'three/tsl'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {noiseA} from '../engine/shared.js'
import {gustAt,windDir} from '../engine/wind.js'
import {noise} from './tea-terrain-stone.js'
import {random as rnd} from '../kit.js'

let sheet
function picture(){
  if(sheet)return sheet
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,256,256);g.strokeStyle='#fff';g.lineWidth=4.2;g.lineCap='round'
  for(let i=-8;i<=16;i++){for(const s of [-1,1]){g.beginPath();for(let k=0;k<=16;k++){const y=k*16,x=i*32+s*y/1+Math.sin(k*.785)*1.6;k?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}}
  g.fillStyle='#fff';for(let j=0;j<=16;j++)for(let i=0;i<=16;i++)if((i+j)%2===0){g.beginPath();g.arc(i*16,j*16,4.4,0,7);g.fill()}
  sheet=new T.CanvasTexture(c);sheet.wrapS=sheet.wrapT=T.RepeatWrapping;sheet.anisotropy=8;sheet.colorSpace=T.NoColorSpace;return sheet
}
const mats=new Map()
function material(era){
  if(mats.has(era))return mats.get(era)
  const m=new T.MeshStandardNodeMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,roughness:.9}),k=attribute('sway','vec3'),tint=attribute('color','vec3'),q=texture(picture(),uv()).r,later=era==='later',n=texture(noiseA,uv().mul(.06))
  const push=gustAt(positionLocal).mul(k.x);m.positionNode=positionLocal.add(vec3(push.mul(windDir[0]),push.mul(push).mul(-.25),push.mul(windDir[1])))
  // k.y: how closely folded, i.e. how much shows through. In 2126 half of it has rotted away.
  m.colorNode=tint.mul(n.b.mul(.6).add(.65)).mul(k.z.oneMinus()).mul(mix(1,q.mul(1.1).add(.28),k.y));m.opacityNode=mix(q.mul(.8).add(.12),.95,k.y).mul(later?smoothstep(.36,.56,n.r.mul(.6).add(n.b.mul(.4))):1);m.normalNode=normalView;void positionWorld;void vec2;mats.set(era,m);return m
}
const waiting=new WeakMap()
const add=(ctx,g)=>{const l=waiting.get(ctx.scene)||[];l.push(g);waiting.set(ctx.scene,l)}
// A surface f(u,v) with sway s(u,v) in metres, tight t(u,v).
export function net(ctx,nu,nv,f,{color=0x2f6a5c,scale=2.6,w=2,h=2,sway=()=>0,tight=()=>0,shade=()=>0}){
  const g=new T.PlaneGeometry(1,1,nu,nv),p=g.attributes.position,t=g.attributes.uv,n=p.count,k=new Float32Array(n*3),c=new Float32Array(n*3),q=new T.Color(ctx.later?0x8d8874:color)
  for(let i=0;i<n;i++){const u=t.getX(i),v=1-t.getY(i);p.setXYZ(i,...f(u,v));t.setXY(i,u*w*scale,v*h*scale);k[i*3]=sway(u,v);k[i*3+1]=tight(u,v);k[i*3+2]=shade(u,v);c.set([q.r,q.g,q.b],i*3)}
  g.setAttribute('sway',new T.BufferAttribute(k,3));g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();add(ctx,g)
}
// Hung from a line between two points, in folds, gathered at the hooks.
export function hangNet(ctx,[a,b],h,{seed=1,wind=1,color,sag=.12}={}){
  const L=Math.hypot(b[0]-a[0],b[2]-a[2]),nx=-(b[2]-a[2])/L,nz=(b[0]-a[0])/L,r=rnd(seed),f0=r()*6
  net(ctx,28,10,(u,v)=>{const e=Math.sin(u*Math.PI*7+f0)*.13*(.5+v*.7)+Math.sin(u*17+f0+v*2)*.035,x=u+Math.sin(v*2.4+f0)*.02,y=a[1]+(b[1]-a[1])*u-sag*Math.sin(u*Math.PI)-v*h*(1-.16*Math.abs(Math.sin(u*Math.PI*2.5+f0)));return[a[0]+(b[0]-a[0])*x+nx*e,y,a[2]+(b[2]-a[2])*x+nz*e]},{color,w:L*1.5,h,sway:(u,v)=>v*v*.34*wind,shade:u=>.32-.32*Math.sin(u*Math.PI*7+f0),tight:(u,v)=>.12+.5*Math.abs(Math.cos(u*Math.PI*7+f0))**2})
}
// A heap lying on the ground: solid folds below, loose mesh on top.
export function heap(ctx,x,y,z,rx,rz,h,{seed=1,color=0x2f6a5c}={}){
  const f=(k,o)=>(u,v)=>{const a=u*6.2832,q=1-v,R=q*(1+noise(Math.cos(a)*1.5+seed,Math.sin(a)*1.5,seed)*.3),X=Math.cos(a)*R,Z=Math.sin(a)*R,H=(1-q**2.6)*h*(1+noise(X*4+seed,Z*4,seed)*.45)+noise(X*9,Z*9,seed)*.035*(1-q**6);return[x+X*rx*k,y+Math.max(.004,H+o),z+Z*rz*k]}
  net(ctx,40,12,f(1,0),{color,w:4,h:2,tight:(u,v)=>.92});net(ctx,40,12,f(1.05,.022),{color,w:rx*5,h:rz*2.2})
}
export function flushNets(ctx){
  const l=waiting.get(ctx.scene);if(!l?.length)return
  const m=new T.Mesh(mergeGeometries(l),material(ctx.era));m.castShadow=false;m.receiveShadow=true;m.renderOrder=2;m.name='nets';m.userData.dynamic=true;ctx.scene.add(m);waiting.delete(ctx.scene)
}
