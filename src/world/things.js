// Everything loose that one may knock over: bodies in ctx.physics, drawn in one or two draws per era (all poses sit in one
// uniform array), heard through shared.audio.knock. Kinds: things-shapes.js; who stands where: things-street.js, things-tea.js.
//   things(ctx,[{kind,x,z,y?,turn?:[ax,ay,az] (radians, order YXZ),q?:quaternion,on?:height above y,home?:false}],{level?,lost(p)})
import * as T from 'three/webgpu'
import {attribute,cross,dot,float,int,mix,normalGeometry,normalWorld,positionGeometry,positionWorld,smoothstep,texture,transformNormalToView,uniformArray,uv,varying,vec2,vec3} from 'three/tsl'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {meets} from '../engine/physics.js'
import {stage} from '../engine/light.js'
import {noiseA,noiseB,openSky} from '../engine/shared.js'
import {kind,lowest} from './things-shapes.js'

// --- picture ---
// Printed surfaces on one sheet; cell 0 is white, for plain paint.
function sheetOf(canvases){
  const S=1024,P=6,cv=document.createElement('canvas'),at=new Map();cv.width=S
  const list=[...canvases].sort((a,b)=>b.height-a.height);let x=40,y=0,row=32,put=[]
  for(const c of list){const w=c.width+2*P,h=c.height+2*P;if(x+w>S){x=0;y+=row;row=0}put.push([c,x+P,y+P]);x+=w;row=Math.max(row,h)}
  const H=cv.height=Math.max(64,y+row+3&~3),g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,32,32);at.set(null,[16/S,1-16/H,0,0])
  // The border repeats the edge, so that the small mip levels do not bleed.
  for(const [c,u,v] of put){for(let i=P;i>0;i--)for(const [a,b] of [[i,0],[-i,0],[0,i],[0,-i],[i,i],[-i,-i],[i,-i],[-i,i]])g.drawImage(c,u+a,v+b);g.drawImage(c,u,v);at.set(c,[u/S,1-(v+c.height)/H,c.width/S,c.height/H])}
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;return{t,at}
}
function fuse(geo,at,id){
  return geo.map(([g0,m])=>{
    const g=new T.BufferGeometry(),n=g0.attributes.position.count,c=new Float32Array(n*3),p=new Float32Array(n*4),u=new Float32Array(n*2),U=g0.attributes.uv,[x,y,w,h]=at.get(m.userData.canvas||null),d=m.userData
    for(let i=0;i<n;i++){c.set([m.color.r,m.color.g,m.color.b],i*3);p.set([m.roughness,m.metalness,d.finish||0,id],i*4);u[i*2]=x+Math.min(1,Math.max(0,U.getX(i)))*w;u[i*2+1]=y+Math.min(1,Math.max(0,U.getY(i)))*h}
    g.setAttribute('position',g0.attributes.position);g.setAttribute('normal',g0.attributes.normal);g.setAttribute('uv',new T.BufferAttribute(u,2));g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('pbr',new T.BufferAttribute(p,4))
    g.setIndex(g0.index?g0.index.clone():[...Array(n).keys()]);return g
  })
}
function material(era,sheet,poses){
  const m=new T.MeshStandardNodeMaterial(),pbr=attribute('pbr','vec4'),k=int(pbr.w.add(.5)).mul(2),at=poses.element(k).toVar(),q=poses.element(k.add(1)).toVar(),later=era==='later'
  const turned=v=>v.add(cross(q.xyz,cross(q.xyz,v).add(v.mul(q.w))).mul(2))
  m.positionNode=turned(positionGeometry).add(at.xyz);const n=varying(turned(normalGeometry));m.normalNode=transformNormalToView(n).normalize()
  // Grime sits on the thing and travels with it.
  const p=positionGeometry,o=pbr.w.mul(.37),st=vec2(p.x.add(p.z.mul(.73)),p.y.add(p.z.mul(.41))).add(o),a=texture(noiseA,st.mul(1.7)).toVar(),b=texture(noiseB,st.mul(5.1)).toVar(),is=f=>smoothstep(.5,.4,pbr.z.sub(f).abs())
  const wood=is(5),rust=is(9),stone=is(11),fibre=texture(noiseA,vec2(p.x.add(p.z).mul(9).add(o),p.y.mul(.8).add(p.x.mul(.4)))).b
  let c=attribute('color','vec3').mul(texture(sheet,uv()).rgb).mul(a.b.mul(.3).add(b.b.mul(.16)).add(.78))
  c=c.mul(mix(float(1),fibre.mul(1.1).add(.45),wood)).mul(mix(vec3(1),mix(vec3(.62,.5,.45),vec3(1.55,1.25,.95),a.r),rust)).mul(mix(float(1),b.b.mul(.5).add(a.g.mul(.5)).add(a.r.mul(.6)).add(.3),stone))
  let rough=pbr.x.add(a.b.sub(.5).mul(.12))
  if(later){ // moss where it lay open to the sky, a tide mark, dust
    const g=a.r.mul(.6).add(a.b.mul(.4)).add(normalWorld.y.mul(.13)),moss=smoothstep(.56,.74,g).mul(smoothstep(.3,.7,pbr.x)).mul(.85),y=dot(c,vec3(.3,.6,.1))
    c=mix(mix(c,vec3(y),.22),mix(vec3(.035,.07,.012),vec3(.16,.22,.045),b.b),moss);rough=mix(rough,float(.96),moss)
  }else{const wet=openSky(era,positionWorld.add(vec3(0,.12,0))).mul(smoothstep(-.2,.5,normalWorld.y).mul(.75).add(.25)).toVar();c=c.mul(wet.mul(.22).oneMinus());rough=mix(rough,rough.mul(.42),wet)}
  m.colorNode=c;m.roughnessNode=rough.clamp(.06,1);m.metalnessNode=pbr.y.mul(later?.5:1);return m
}

// --- behaviour ---
const e=new T.Euler(),qa=new T.Quaternion(),v3=new T.Vector3(),I=new T.Quaternion()
const heavy={stone:1.5,log:1.25,crate:1.1,cup:.5,can:.55,coal:.35,glass:.75,bamboo:.5,carton:.6}
export function things(ctx,list,{lost=()=>false}={}){
  const {shared,physics,era}=ctx,N=list.length,arr=Array.from({length:N*2},()=>new T.Vector4()),items=[]
  if(!N)return null
  const kinds=list.map(s=>kind(s.kind,ctx.later)),art=new Set();for(const k of kinds)for(const [,m] of k.geo)if(m.userData.canvas)art.add(m.userData.canvas)
  const {t,at}=sheetOf(art),poses=uniformArray(arr,'vec4'),mat=material(era,t,poses),parts=[[],[]]
  list.forEach((s,i)=>{
    const k=kinds[i];if(s.q)qa.set(...s.q).normalize();else qa.setFromEuler(e.set(...(s.turn||[0,0,0]),'YXZ'))
    const pos=[s.x,(s.y||0)+(s.on||0)-(s.free?0:lowest(k.shapes,qa)),s.z]
    parts[k.float&&s.drift?1:0].push(...fuse(k.geo,at,i))
    const b={i,k,kind:k.sound,name:s.kind,x:s.x,z:s.z,x0:s.x,z0:s.z,tilt:0,said:-9,open:true,drift:!!s.drift,up:new T.Vector3(0,1,0).applyQuaternion(qa),pos,q:qa.toArray(),view:{position:new T.Vector3(...pos),quaternion:qa.clone()}}
    b.h=physics.body({kind:k.sound,at:pos,turn:b.q,shapes:k.shapes,mass:k.mass,friction:k.friction,bounce:k.bounce,area:k.area,drag:k.drag,spinDrag:k.spinDrag,view:b.view,asleep:!s.drift,fast:k.r<.08,group:k.low?4<<16|5:undefined}) // flat on the ground: one steps on it, not against it
    b.h.thing=b;items.push(b);show(b)
  })
  function show(b){
    const p=b.view.position,q=b.view.quaternion;arr[b.i*2].set(p.x,p.y,p.z,0);arr[b.i*2+1].set(q.x,q.y,q.z,q.w)
    b.x=p.x;b.z=p.z;const c=v3.set(0,1,0).applyQuaternion(q).dot(b.up);b.tilt=c>.9995?0:Math.acos(Math.max(-1,c))
  }
  // Things afloat throw no shadow: the shadow map is redrawn only now and then, theirs would lag behind.
  parts.forEach((l,i)=>{if(!l.length)return;const m=new T.Mesh(mergeGeometries(l),mat);m.frustumCulled=false;m.castShadow=!i;m.receiveShadow=true;m.userData.dynamic=true;m.name='things';ctx.scene.add(m)})

  let clock=0,quiet=1,loud=0,held=0,shade=0,check=0
  physics.hit((a,b,J)=>{
    const h=a?.thing?a:b,t=h?.thing;if(!t||quiet>0)return
    const o=a===h?b?.thing:null,m=o?Math.min(t.k.mass,o.k.mass):t.k.mass,v=J/m-.35                 // change of speed, without the weight it carries
    if(v<.3||clock-t.said<.13||loud>2)return
    t.said=clock;if(o)o.said=clock;loud++;const s=Math.min(3,v*(heavy[t.kind]||1));shared.audio?.knock?.(t.kind,s,t.x,t.z)
  })
  const walks=(b,on)=>{if(b.open===on||b.k.low)return;b.open=on;const g=on?meets.thing:4<<16|5;for(let i=0;i<b.h.rb.numColliders();i++)b.h.rb.collider(i).setCollisionGroups(g)}
  const zero={x:0,y:0,z:0}
  function home(b){ // awake: it has to find the ground again before it may sleep
    const r=b.h.rb;walks(b,true);r.setTranslation({x:b.pos[0],y:b.pos[1],z:b.pos[2]},false);r.setRotation({x:b.q[0],y:b.q[1],z:b.q[2],w:b.q[3]},false);r.setLinvel(zero,false);r.setAngvel(zero,true)
    b.h.pos.set(...b.pos);b.h.p0.copy(b.h.pos);b.h.quat.set(...b.q);b.h.q0.copy(b.h.quat);b.view.position.copy(b.h.pos);b.view.quaternion.copy(b.h.quat);show(b)
  }
  const api={items,reset(){for(const b of items)home(b)},tick(t,dt){
    if(!(dt>0)||!items[0].h.rb)return
    clock+=dt;loud=Math.max(0,loud-dt*12);if(quiet>0)quiet-=dt
    let near=false;const w=shared.walker
    for(const b of items)if(b.h.moving||!b.h.still||b.live){show(b);b.live=b.h.moving;if(!b.drift&&(!w||Math.hypot(b.x-w.x,b.z-w.z)<14))near=true}
    // The sun's shadow map is costly: a few times a second while something moves, and once more when it has come to rest.
    const sun=ctx.scene.userData.sun;if(sun){shade+=dt;if(near&&!stage.weak&&shade>.12||!near&&api.near){sun.shadow.needsUpdate=true;shade=0}api.near=near}
    if(!w)return
    // Wedged for good: he steps over it, and it is solid again once he is past.
    held=physics.stuck>.6?held+dt:Math.max(0,held-dt*2)
    if(held>.8){held=0;for(const b of items)if(Math.hypot(b.x-w.x,b.z-w.z)<b.k.r+.45&&Math.abs(b.view.position.y-(w.y??0))<1.6)walks(b,false)}
    for(const b of items)if(!b.open&&Math.hypot(b.x-w.x,b.z-w.z)>b.k.r+.4)walks(b,true)
    // Doors that close push aside what lies in their track.
    for(const k in shared.doors||{}){const d=shared.doors[k],o=d.box;if(!o||ctx.later||d.goal||!d.open)continue;const g=api.track[k];if(!g)continue
      for(const b of items){const p=b.view.position;if(p.y>g[4]-.2&&p.y<g[5]&&p.x>g[0]-.2&&p.x<g[2]+.2&&p.z>g[1]-.2&&p.z<g[3]+.2){const thin=g[2]-g[0]<g[3]-g[1],s=thin?Math.sign(p.x-(g[0]+g[2])/2)||1:Math.sign(p.z-(g[1]+g[3])/2)||1,v=b.h.rb.linvel();b.h.rb.setLinvel({x:thin?s*1.3:v.x,y:v.y,z:thin?v.z:s*1.3},true)}}}
    // Once a second: what fell out of the world goes back, when nobody can see it go.
    if((check+=dt)>1){check=0;for(const b of items){const p=b.view.position,out=p.y<-6;if((out||lost(p,b))&&Math.hypot(b.x0-w.x,b.z0-w.z)>(out?1:7)&&(out||Math.hypot(b.x-w.x,b.z-w.z)>7))home(b)}}
  },track:{}}
  for(const k in shared.doors||{})if(shared.doors[k].box)api.track[k]=[...shared.doors[k].box]
  ;(shared.things??={})[era]=api;ctx.update(api.tick)
  // main.js reports from this list; the era in the picture is the one with moved things.
  shared.bodies=[...(shared.bodies||[]),...items]
  return api
}
