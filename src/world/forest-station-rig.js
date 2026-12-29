// OWNER: forest-built. Moving parts: every rigid piece of one module lies in one mesh, one draw; poses sit in a uniform array.
//   const r=rig(ctx,{bell:{at:[x,y,z],build(g){kit calls into g, origin = pivot}},...});  r.bell.turn(rx,ry,rz) .move(x,y,z) .lit=0..1 .hide(bool)
// Paint, glow and labels of the kit work; finish 'wood' gets its grain along the longest axis of the whole part.
import * as T from 'three/webgpu'
import {attribute,cross,dot,float,int,mix,normalGeometry,normalWorld,positionGeometry,smoothstep,texture,transformNormalToView,uniformArray,uv,varying,vec2,vec3} from 'three/tsl'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {noiseA,noiseB} from '../engine/shared.js'
import {proto} from './props_lib.js'

function sheetOf(list){
  const S=2048,P=6,cv=document.createElement('canvas'),at=new Map([[null,[.004,.004,0,0]]]);cv.width=S;let x=40,y=0,row=40;const put=[]
  for(const c of [...list].sort((a,b)=>b.height-a.height)){const w=c.width+2*P,h=c.height+2*P;if(x+w>S){x=0;y+=row;row=0}put.push([c,x+P,y+P]);x+=w;row=Math.max(row,h)}
  const H=cv.height=Math.max(64,y+row+3&~3),g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,32,32);at.set(null,[16/S,1-16/H,0,0])
  for(const [c,u,v] of put){for(let i=P;i>0;i--)for(const [a,b] of [[i,0],[-i,0],[0,i],[0,-i]])g.drawImage(c,u+a,v+b);g.drawImage(c,u,v);at.set(c,[u/S,1-(v+c.height)/H,c.width/S,c.height/H])}
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return{t,at}
}
export function rig(ctx,parts,{cast=true}={}){
  const names=Object.keys(parts),later=ctx.later,arr=Array.from({length:names.length*2},()=>new T.Vector4(0,0,0,1)),protos=names.map(k=>proto(parts[k].build)),art=new Set()
  for(const p of protos)for(const [,m] of p)if(m.userData.canvas)art.add(m.userData.canvas)
  const {t,at}=sheetOf(art),list=[]
  protos.forEach((p,id)=>{const all=new T.Box3();for(const [g] of p){g.computeBoundingBox();all.union(g.boundingBox)}const s=all.getSize(new T.Vector3()),axis=s.x>s.y&&s.x>s.z?1:s.z>s.y?2:0;for(const [g,m] of p){
    const n=g.attributes.position.count,c=new Float32Array(n*3),q=new Float32Array(n*4),w=new Float32Array(n*2),U=g.attributes.uv,d=m.userData,[x,y,a,b]=at.get(d.canvas||null)
    for(let i=0;i<n;i++){c.set([m.color.r,m.color.g,m.color.b],i*3);q.set([m.roughness,m.metalness,d.kind==='paint'&&d.finish===5?1+axis:0,id],i*4);w[i*2]=d.glow||0;w[i*2+1]=d.canvas?1:0;U.setXY(i,x+Math.min(1,Math.max(0,U.getX(i)))*a,y+Math.min(1,Math.max(0,U.getY(i)))*b)}
    g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('pbr',new T.BufferAttribute(q,4));g.setAttribute('lamp',new T.BufferAttribute(w,2));list.push(g)
  }})
  const poses=uniformArray(arr,'vec4'),m=new T.MeshStandardNodeMaterial(),pbr=attribute('pbr','vec4'),k=int(pbr.w.add(.5)).mul(2),pos=poses.element(k).toVar(),q=poses.element(k.add(1)).toVar()
  const turned=v=>v.add(cross(q.xyz,cross(q.xyz,v).add(v.mul(q.w))).mul(2));m.positionNode=turned(positionGeometry).add(pos.xyz);m.normalNode=transformNormalToView(varying(turned(normalGeometry))).normalize()
  const p=positionGeometry,o=pbr.w.mul(.37),st=vec2(p.x.add(p.z.mul(.73)),p.y.add(p.z.mul(.41))).add(o),a=texture(noiseA,st.mul(1.3)).toVar(),b=texture(noiseB,st.mul(4.3)).toVar(),wood=smoothstep(.5,1,pbr.z)
  const along=mix(mix(vec2(p.x.add(p.z).mul(7),p.y.mul(.5)),vec2(p.y.add(p.z).mul(7),p.x.mul(.5)),smoothstep(1.5,1.6,pbr.z)),vec2(p.y.add(p.x).mul(7),p.z.mul(.5)),smoothstep(2.5,2.6,pbr.z)),fibre=texture(noiseA,along.add(o)).b
  const paintTone=a.b.mul(.3).add(b.b.mul(.16)).add(.78),picture=attribute('lamp','vec2').y
  let c=attribute('color','vec3').mul(texture(t,uv()).rgb).mul(mix(paintTone,float(1),picture.mul(.6))).mul(mix(float(1),fibre.mul(1.1).add(.45),wood)),rough=pbr.x.add(a.b.sub(.5).mul(.12))
  if(later){const g=a.r.mul(.6).add(a.b.mul(.4)).add(normalWorld.y.mul(.16)),moss=smoothstep(.55,.74,g).mul(.85),y=dot(c,vec3(.3,.6,.1));c=mix(mix(c,vec3(y),.25),mix(vec3(.035,.07,.012),vec3(.16,.22,.045),b.b),moss);rough=mix(rough,float(.96),moss)}
  m.colorNode=c;m.roughnessNode=rough.clamp(.07,1);m.metalnessNode=pbr.y.mul(later?.5:1);m.emissiveNode=attribute('color','vec3').mul(texture(t,uv()).rgb).mul(attribute('lamp','vec2').x).mul(varying(pos.w))
  const o3=new T.Mesh(mergeGeometries(list),m);o3.frustumCulled=false;o3.castShadow=cast;o3.receiveShadow=true;o3.userData.dynamic=true;o3.name='rig';ctx.scene.add(o3)
  const E=new T.Euler(),Q=new T.Quaternion(),out={mesh:o3}
  names.forEach((name,i)=>{
    const s=parts[name],A=arr[i*2],B=arr[i*2+1],at=[...s.at]
    out[name]={at,get lit(){return A.w},set lit(v){A.w=v},turn(x=0,y=0,z=0,order='YXZ'){Q.setFromEuler(E.set(x,y,z,order));B.set(Q.x,Q.y,Q.z,Q.w);return this},move(x,y,z){A.x=at[0]=x;A.y=at[1]=y;A.z=at[2]=z;return this},hide(h=true){A.y=h?-900:at[1];return this}}
    out[name].move(...s.at);out[name].turn(...(s.turn||[0,0,0]));A.w=s.lit??0
  })
  return out
}
// Heavy things gather way and slow down before they stop; `goal` may change at any moment.
export function glide(p,dt,V=1.6,pull=9){
  const left=Math.abs(p.goal-p.x),dir=Math.sign(p.goal-p.x);if(!left||!(dt>0)){if(!left)p.v=0;return p.x}
  p.v=(p.v||0)+(dir*Math.min(V,6*left+.12)-(p.v||0))*Math.min(1,dt*pull);const n=p.x+p.v*dt;p.x=dir*(p.goal-n)<=0?p.goal:n;return p.x
}
// Damped spring around `goal`: levers, latches, arms that quiver when they arrive.
export function spring(p,dt,k=60,c=7){const n=Math.max(1,Math.ceil(dt*120)),h=dt/n;for(let i=0;i<n;i++){p.v=(p.v||0)+((p.goal-p.x)*k-(p.v||0)*c)*h;p.x+=p.v*h}return p.x}
