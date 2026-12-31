// OWNER: roofs-living. 2026: vegetables in the foam boxes, pots along the parapets. 2126: one meadow over all the roofs, climbers on the
// walls, a tree that grew in the water tower, trees in the streets below; in the boxes a garden, if somebody watered it a century ago.
import * as T from 'three/webgpu'
import {Fn,mix,normalWorld,output,positionWorld,smoothstep,vec3,vec4} from 'three/tsl'
import {mesh,paint,random} from '../kit.js'
import {deeds} from '../deeds.js'
import {beds,hut,level,loft,planks,roof,shed,steps,street,tanks} from './roofs-plan.js'
import {Mesher,noise,scatter,smooth} from './nature-parts.js'
import {createForest,curve} from './nature-tree.js'
import {feet,garden,lerp,materials,place,tau} from './tea-nature-parts.js'
import {spray,trunk} from './plants-wood.js'
import {hazed,n4} from './roofs-city-air.js'
import {near} from './roofs-city.js'
import {put as stand} from './roofs-carved.js'
import {flower,veg} from './roofs-nature-herbs.js'

// Trodden ways through the meadow: height, then x, z pairs.
const ways=[[0,-7,14.5,-10.4,13.8],[0,-7,14.5,-6,12,-1,9.6],[0,-6,12,-10.3,5],[0,-6,12,-3,16.6],[.24,1.5,9.6,3.2,9.6,2.6,3.4],[.24,3.2,9.6,7.7,8.4,7.7,7.4],[.24,7.4,9.2,7.4,15.4],[2.4,-10.3,.2,-10.3,-.9,-4.4,-.9,-1.2,-4.4,0,-4.4],[2.4,-1.2,-4.4,-.9,-8],[2.4,1.5,-4.4,4.4,-4.2],[2.4,2.5,-1.8,2.6,-4.2],[4.4,-.9,-12,-.2,-13.8,7.8,-16.6],[4.4,-.4,-13.8,-7.4,-13]]
const off=(x,z,y)=>{let b=9;for(const [Y,...p] of ways){if(Math.abs(Y-y)>.1)continue;for(let i=2;i<p.length;i+=2){const ax=p[i-2],az=p[i-1],dx=p[i]-ax,dz=p[i+1]-az,t=Math.min(1,Math.max(0,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));b=Math.min(b,Math.hypot(x-ax-dx*t,z-az-dz*t))}}return b+(noise(x*1.3+y,z*1.3)-.5)*.35}
const box=(x,z,a,m=0)=>x>a[0]-m&&x<a[2]+m&&z>a[1]-m&&z<a[3]+m
const built=[[hut.x0,hut.z0,hut.x1,hut.z1],[shed.x0,shed.z0,shed.x1,shed.z1],[loft.x0,loft.z0,loft.x1,loft.z1],...beds],gates=[...planks.map(p=>p.slice(0,4)),...Object.values(steps).map(s=>[s[0],Math.min(s[2],s[3]),s[1],Math.max(s[2],s[3])])]
const taken=(x,z,m=.08)=>built.some(b=>box(x,z,b,m)),gate=(x,z)=>gates.some(b=>box(x,z,b,.35))
const roofs=Object.entries(roof)
const boxes=[];beds.forEach((b,k)=>{for(let x=b[0]+.3,i=0;x<b[2]-.2;x+=.62,i++)for(let z=b[1]+.25,j=0;z<b[3]-.15;z+=.5,j++)boxes.push([x,.54,z,k,i,j])})

export async function build(ctx){
  const t0=performance.now(),{now,later}=ctx,mats=materials(ctx),r=random(2611),R=(a,b)=>a+(b-a)*r()
  ctx.update(()=>{feet.value=ctx.shared.walker?.y??ctx.camera.position.y-1.62})
  // Crowns far below or across the street stand in the same haze as the houses.
  const far=mats.plainCrown;far.outputNode=Fn(()=>vec4(hazed(ctx.era,output.rgb,positionWorld),output.a))();mats.far=far
  const g=garden(ctx,mats,{grass:[7,26],daisy:[8,28],fern:[9,30],trail:[22,60],pothos:[16,50],mat:[24,70],shrub:[20,60]}),deep=later?.66:2.1
  const tone=(k=1)=>{const l=R(.72,1.18)*k*deep;return[l*(later?R(.75,1.12):R(.86,1.1)),l,l*(later?R(.9,1.4):R(.8,1))]}
  const put=(kind,v,x,y,z,s,{c,ry=r()*tau,sy=s,rx=0,rz=0}={})=>g.put(kind,v,place(x,y,z,ry,s,sy,rx,rz),c||tone())
  const env={ctx,g,mats,r,R,put,tone,entries:[],now,later}
  if(now){vegetables(env);lanterns(env);pots(env)}else{turf(env);meadow(env);climbers(env);tankTree(env);below(env);gardens(env)}
  g.finish(env.entries)
  if(location.search.includes('natdebug'))console.warn('roofs-nature '+ctx.era+' '+(performance.now()-t0|0)+' ms')
}
const show=({ctx,mats},geo,items,name)=>{const o=scatter(ctx.scene,geo,mats.leaf,items,{cast:true,reflect:false,name});if(o)o.userData.dynamic=true;return o}

// ---------------------------------------------------------------- 2026
// Boxes within reach show the full plants, the others a light form of the same.
function twin(env,near,far,items,name,reach=2.2){
  const both=[show(env,near,items,name),show(env,far,items,name+' far')],all=both[0].instanceMatrix.array.slice(),hue=both[0].instanceColor.array.slice(),is=new Uint8Array(items.length),{camera}=env.ctx;for(const m of both){m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.instanceColor.setUsage(T.DynamicDrawUsage)}
  let px=1e9,pz=1e9;env.ctx.update(()=>{const {x,z}=camera.position;if(Math.hypot(x-px,z-pz)<.25)return;px=x;pz=z;const n=[0,0]
    for(let i=0;i<is.length;i++){const o=i*16,d=Math.hypot(all[o+12]-x,all[o+14]-z);is[i]=d<reach*(is[i]?1.12:1)?1:0;const w=is[i]?0:1,m=both[w],k=n[w]++;m.instanceMatrix.array.set(all.subarray(o,o+16),k*16);m.instanceColor.array.set(hue.subarray(i*3,i*3+3),k*3)}
    both.forEach((m,w)=>{if(!n[w]){m.instanceMatrix.array.fill(0,0,16);n[w]=1}m.count=n[w];m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true})})
}
function vegetables(env){
  const {R,r}=env,rows=[['onion','choy','lettuce','choy'],['tomato','yam','chilli','choy','onion','yam','tomato','lettuce','choy']],bin={}
  for(const [x,y,z,k,,j] of boxes){const kind=rows[k][j%rows[k].length];if(r()<.06)continue;const s=R(.88,1.08);(bin[kind]??=[]).push({m:place(x+R(-.02,.02),y,z,(r()<.5?0:Math.PI)+R(-.08,.08),s,s*R(.9,1.1)),c:[2.7,2.7,2.5].map(v=>v*R(.85,1.15))})}
  for(const k in bin)bin[k].length&&/choy|lettuce|tomato/.test(k)?twin(env,veg(k),veg(k,true),bin[k],k):show(env,veg(k),bin[k],k)
}
// Two tin lamps on canes between the boxes, for whoever waters at night.
function lanterns({ctx}){
  const cane=paint(0x8a6d3a,.6),tin=paint(0x35564c,.45,.5),bulb=paint(0xffd9a0,.4,0,{glow:5});tin.side=T.DoubleSide
  for(const [x,z] of[[4.23,13.5],[9.63,12.25]]){mesh(ctx.root,new T.CylinderGeometry(.011,.014,1.62,8),cane,x,.24+.81,z);mesh(ctx.root,new T.CylinderGeometry(.03,.17,.10,18,1,true),tin,x,1.86,z);mesh(ctx.root,new T.SphereGeometry(.035,14,10),bulb,x,1.80,z);ctx.lamp(x,1.72,z,0xffb468,.32,{range:5.5})}
}
function pots({ctx,put,R}){
  const clay=[0x8a4a30,0x5f5c55,0x9a8c74,0x3f5058,0xb8b2a2].map(c=>paint(c,.6,0,{finish:'concrete'})),soil=paint(0x1a130d,.95)
  const pot=(x,y,z,s,k,v,q,m)=>{const h=.30*s;stand(ctx.root,'pot-'+'acbbc'[m],{0:clay[m],1:soil,2:clay[m]},x,y,z,{ry:x*3+z,s})
    for(const [kk,vv,qq] of Array.isArray(k)?k:[[k,v,q]])put(kk,vv,x,y+h-(kk==='drape'?-.28*s:.02),z,qq,{c:[2.2,2.2,2.2].map(c=>c*R(.8,1.1))})
    ctx.obstacles.push([x-.16*s,z-.16*s,x+.16*s,z+.16*s,y,y+.9])}
  const {a,b,c,d}=level
  for(const p of[[-11.62,a,6.7,1.25,[['drape',0,1.05],['drape',1,.9]],0,0,0],[-11.6,a,7.4,.85,'fern',0,.6,1],[-11.62,a,8.1,1.1,'taro',1,.72,2],[-11.6,a,9.1,.9,'grass',2,.6,4],[-7.3,a,17.62,1.1,'ginger',0,.7,0],[-6.6,a,17.6,.8,'fern',1,.6,3],[-5.8,a,17.62,1.2,'shrub',0,1,2],[-4.9,a,17.6,.9,'taro',0,.6,1],
    [11.62,b,8.7,1,'shrub',0,.8,0],[11.6,b,9.4,.8,'fern',0,.55,4],[-7.6,c,-.2,.95,'taro',2,.66,1],[-6.9,c,-.18,.75,'fern',0,.5,0],[-5.4,c,-.2,1.2,[['drape',1,1.1],['drape',0,.85]],0,0,3],[-4.5,c,-.2,.85,'ginger',1,.6,2],[-11.6,c,-2.6,1,'nest',0,.55,1],[-11.6,c,-1.7,.8,'grass',1,.7,0],
    [2.6,d,-12.38,1,'shrub',0,.8,2],[3.5,d,-12.4,.8,'fern',1,.6,0],[5.6,d,-12.38,1.15,'taro',1,.7,3],[6.5,d,-12.4,.9,'grass',2,.65,1]])pot(...p)
}
// ---------------------------------------------------------------- 2126
// Soil: a thin sheet that dips below the concrete along the ways and in worn patches, so that its edge is ragged by itself.
function turf({ctx}){
  const p=[],idx=[],S=.2;for(const [,a] of roofs){
    const nx=Math.ceil((a.x1-a.x0)/S),nz=Math.ceil((a.z1-a.z0)/S),o=p.length/3
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=lerp(a.x0,a.x1,i/nx),z=lerp(a.z0,a.z1,j/nz),e=Math.min(x-a.x0,a.x1-x,z-a.z0,a.z1-z),d=off(x,z,a.y),h=taken(x,z,-.15)?-.08:lerp(-.045,.05,smooth(.18,.75,d))+.025*(noise(x*2.1,z*2.1)-.5)+.045*(noise(x*4.7,z*4.7)-.5)-.05*smooth(.62,.8,noise(x*.7+9,z*.7))+.02*smooth(.5,0,e);p.push(x,a.y+h,z);if(i&&j){const q=o+(j-1)*(nx+1)+i-1,w=q+nx+1;idx.push(q,w,q+1,q+1,w,w+1)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals()
  const m=new T.MeshStandardNodeMaterial({roughness:.95}),q=positionWorld,n=n4(q.xz.mul(.21),0).r,f=n4(q.xz.mul(1.7),0).b
  m.colorNode=mix(mix(vec3(.060,.046,.028),vec3(.115,.090,.055),f),mix(vec3(.050,.080,.018),vec3(.125,.165,.040),f),smoothstep(.36,.56,n.add(f.sub(.5).mul(.3)))).mul(normalWorld.y.mul(.3).add(.7))
  const o=new T.Mesh(g,m);o.receiveShadow=true;o.castShadow=false;o.matrixAutoUpdate=false;o.userData.noReflect=true;o.name='turf';ctx.scene.add(o)
}
function meadow({r,R,put,tone,mats,entries}){
  const F=[[],[],[],[]],wash=(x,z)=>x>-7.6&&x<-2.8&&z>-6.8&&z<-1.1
  for(const [,a] of roofs){
    const area=(a.x1-a.x0)*(a.z1-a.z0)
    for(let i=0;i<area*11;i++){
      const x=R(a.x0+.04,a.x1-.04),z=R(a.z0+.04,a.z1-.04);if(taken(x,z))continue
      const d=off(x,z,a.y),low=gate(x,z);if(d<.22||d<.75&&r()<.62)continue
      const e=Math.min(x-a.x0,a.x1-x,z-a.z0,a.z1-z),bare=noise(x*.7+9,z*.7);if(bare>.72&&r()<.8)continue
      const rich=smooth(.35,1.7,d),drift=noise(x*.42+3,z*.42+a.y*3),y=a.y+.01,cap=low?.16:wash(x,z)?.36:9,q=r()
      const tall=lerp(.32,1,rich)*lerp(.75,1.15,drift)
      if(q<.62||low){const v=!low&&rich>.7&&drift>.52&&r()<.5?2:r()*2|0,s=Math.min(tall*R(.6,1.05)*(v===2?.72:1),cap/(v===2?1.15:.62));put('grass',v,x,y,z,s*R(.9,1.1),{sy:s,c:tone(1.05)})}
      else if(q<.665){if(d>.5&&cap>1)put('fern',r()*2|0,x,y,z,R(.3,.55))}
      else if(q<.72)put('daisy',0,x,y,z,Math.min(R(.5,.95),cap/.45),{c:[1,1,1].map(v=>v*R(.85,1))})
      else if(q<.735){if(e<.5&&d>1.1&&cap>1)put('silver',r()*2|0,x,y,z,R(.42,.6),{c:tone(1.1)})}
      else if(q<.965&&d>.42&&cap>.3){ // flowers keep together in drifts of one kind
        const w=[noise(x*.33+20,z*.33+a.y),noise(x*.33+50,z*.33+a.y),noise(x*.33+80,z*.33+a.y)+.02,.42],v=w.indexOf(Math.max(...w)),s=Math.min(lerp(.6,1.05,rich)*R(.75,1.1),cap/.75);if(w[v]>.45||r()<.35)F[v].push({m:place(x,y,z,r()*tau,s,s,R(-.08,.08),R(-.08,.08)),c:[1,1,1].map(c=>c*R(.86,1.05))})}
    }}
  for(const [,a] of roofs)for(let i=0;i<(a.x1-a.x0)*(a.z1-a.z0)*9;i++){const x=R(a.x0+.04,a.x1-.04),z=R(a.z0+.04,a.z1-.04);if(taken(x,z,.03))continue
    const d=off(x,z,a.y);if(d<.36||noise(x*.7+9,z*.7)>.7&&r()<.7)continue;const s=R(.17,.30);put('grass',r()*2|0,x,a.y+.005,z,s*1.5,{sy:s,c:tone(R(.85,1.05))})}
  F.forEach((items,v)=>entries.push({near:flower(v,true),far:flower(v,false),mat:mats.leaf,plain:mats.plain,items,cast:false,reflect:false,name:'flower'+v,swap:[4.5,7],weak:.65,reach:[12,36]}))
  // The lower roofs next door.
  for(const [x0,z0,x1,z1,top] of near)for(let i=0;i<(x1-x0)*(z1-z0)*.16;i++){const x=R(x0+.4,x1-.4),z=R(z0+.4,z1-.4);if(Math.hypot(x,z)>30||noise(x*.3,z*.3)<.35)continue;put(r()<.6?'silver':'shrub',r()*2|0,x,top,z,R(.7,1.1),{c:tone(.95)})}
}
function climbers({r,R,put,tone}){
  const face={s:0,n:Math.PI,e:Math.PI/2,w:-Math.PI/2}
  // Along the parapets: over the wall outwards and a little inwards. [x0,z0,x1,z1,y of the coping, side, outwards]
  const edges=[];for(const [,a] of roofs){const y=a.y+.95;edges.push([a.x0,a.z1,a.x1,a.z1,y,'s',0,1],[a.x0,a.z0,a.x1,a.z0,y,'n',0,-1],[a.x1,a.z0,a.x1,a.z1,y,'e',1,0],[a.x0,a.z0,a.x0,a.z1,y,'w',-1,0])}
  for(const [x0,z0,x1,z1,y,f,nx,nz] of edges){const L=Math.hypot(x1-x0,z1-z0);for(let t=0;t<L;t+=.34){
    const u=t/L,x=lerp(x0,x1,u),z=lerp(z0,z1,u);if(gates.some(b=>box(x,z,b,.45)))continue
    const q=noise(x*.45+y,z*.45+7);if(q<.42||r()<.25)continue;const s=R(.8,1.15)
    put('trail',r()*3|0,x+nx*.2,y+.03,z+nz*.2,s,{ry:face[f]+R(-.1,.1),sy:s*R(.8,1.2),c:tone(.85)})
    if(q>.55&&r()<.6)put('trail',0,x-nx*.03,y+.02,z-nz*.03,s*.8,{ry:face[f]+Math.PI,c:tone(.85)})
    if(q>.5&&r()<.4)put('fern',r()*2|0,x+nx*.08,y,z+nz*.08,R(.3,.5))}}
  // Creeping fig up the houses, thinning towards the top: along, along, from y, height, where, side.
  const W=[[hut.x0,hut.x1,0,2.5,hut.z0-.02,'n'],[hut.z0,hut.z1,0,2.6,hut.x1+.02,'e'],[shed.x0,shed.x1,4.4,2.2,shed.z1+.02,'s'],[shed.z0,shed.z1,4.4,2.4,shed.x1+.02,'e'],[loft.z0,loft.z1,.24,2.5,loft.x0-.02,'w'],[loft.x0,loft.x1,.24,2.3,loft.z0-.02,'n'],[-12,0,-6,8.1,roof.c.z1+.03,'s'],[-8,9,-2,6.1,roof.d.z1+.03,'s'],[3,16,-7,7,roof.b.x0-.03,'w']]
  for(const [a,b,y0,h,at,f] of W)for(let i=0;i<(b-a)*h*2.6;i++){const u=R(a,b),t=r()**1.35,v=y0+t*h;if(noise(u*.8+y0,at)<.36+t*.28)continue
    const s=R(.5,.9),flat=f==='s'||f==='n',X=flat?u:at,Z=flat?at:u;if(at===hut.z0-.02&&u>hut.door.x0-.3&&u<hut.door.x1+.3&&v<2.5)continue;if(gate(X,Z)&&v>0&&v<4.3)continue
    put('mat',0,X,v,Z,s,{ry:face[f],rz:R(-3,3),c:tone(.72)})}
  // Curtains from the eaves; the doors stay open.
  for(let i=0;i<16;i++){const x=R(hut.x0,hut.x1),door=x>hut.door.x0-.3&&x<hut.door.x1+.3;put('trail',door?0:1,x,2.72,hut.z0-.12,R(.7,.95),{ry:Math.PI,sy:door?.45:R(.6,.9),c:tone(.85)})}
  for(let i=0;i<12;i++)put('trail',i%2,R(shed.x0,shed.x1),6.9,shed.z1+.14,R(.7,.9),{ry:0,sy:R(.5,.9),c:tone(.85)})
  for(let i=0;i<14;i++)put('trail',i%3?0:1,i%2?R(6.6,7.1):R(11.2,11.8),2.92,loft.z1+.12,R(.6,.8),{ry:0,sy:R(.5,.8),c:tone(.85)})
  for(const [x,z,q] of tanks.slice(1))for(let i=0;i<7;i++){const a=R(0,tau);put('trail',1,x+Math.cos(a)*q,5.75,z+Math.sin(a)*q,.8,{ry:Math.PI/2-a,sy:R(.6,1),c:tone(.8)})}
}
// The tree in the water tower: roots over the torn rim, an open crown against the sky.
function tankTree({ctx,mats,entries,put,tone}){
  const [x,z]=tanks[0],y=5.45,f=createForest(39,'camphor'),stems=[],crown={c:[x+.3,y+2.9,z+.2],reach:2.9,leaf:.52,dense:.45,gap:.24}
  const bough=(pts,n,foot)=>{const l=curve(pts,14);stems.push(()=>trunk(f,pts,{n:26,sides:foot==null?8:14,flare:foot==null?.1:.9,roots:7,knots:4,stubs:3,kind:'camphor',moss:.45,ground:foot}));for(let i=4;i<=14;i++)for(let k=0;k<n;k++){const a=i*2.4+k*3.1,u=[Math.cos(a),f.R(.0,.7),Math.sin(a)],m=Math.hypot(...u);f.grow(l[i],u.map(v=>v/m),f.R(.6,1.05),.02,0,crown)}}
  bough([[x,y-.1,z,.21],[x+.12,y+.8,z+.05,.17],[x-.05,y+1.7,z+.15,.13],[x+.25,y+2.6,z+.05,.08],[x+.2,y+3.5,z+.2,.02]],2,y)
  bough([[x+.1,y+1.0,z+.05,.11],[x+.8,y+1.7,z+.4,.08],[x+1.5,y+2.2,z+.9,.05],[x+2.1,y+2.4,z+1.2,.015]],2)
  bough([[x,y+1.4,z+.1,.10],[x-.6,y+2.1,z-.5,.07],[x-1.2,y+2.6,z-.9,.04],[x-1.7,y+2.8,z-1.2,.015]],2)
  bough([[x,y+1.8,z+.1,.09],[x+.4,y+2.5,z-.8,.06],[x+.8,y+2.9,z-1.5,.015]],2)
  bough([[x,y+1.2,z+.1,.08],[x-.4,y+1.9,z+.9,.05],[x-.6,y+2.3,z+1.6,.015]],2)
  for(const s of stems)s()
  // Roots: out through the tear, down the stand to the soil of the roof.
  for(const [a,l] of[[-.25,0],[.05,.35],[.35,.15]]){const c=Math.cos(a),s=Math.sin(a),p=curve([[x+c*.2,y+.12,z+s*.2,.07],[x+c*.8,y+.05,z+s*.8,.065],[x+c*1.08,y-.5,z+s*1.08,.055],[x+c*(1.05+l*.3),y-1.6,z+s*1.05+.1,.05],[x+c*(1.15+l),3.1,z+s*1.1,.05],[x+c*(1.4+l*2),2.38,z+s*1.3,.045]],16);f.wood.tube(p,7,()=>[.85,.5,.5,0],{flute:.15,phase:a*9})}
  const w=new T.Mesh(f.wood.geometry(),mats.bark);w.castShadow=w.receiveShadow=true;w.matrixAutoUpdate=false;w.userData.noReflect=true;ctx.scene.add(w)
  const card=new Mesher();card.leaf(0,0,0,0,Math.PI/2,1,1,{id:0,bend:.7,fold:.13,seg:2,cross:2,s0:.02,s1:.06,ao:.62})
  const all=[...f.sprays[0],...f.sprays[1]];for(const q of all)q.c=q.c.map((v,i)=>v*[.66,.72,.8][i])
  entries.push({near:spray('camphor'),far:card.geometry(),mat:mats.crown,plain:mats.plainCrown,items:all,swap:[8,12],weak:.9,reflect:false,name:'tank tree'})
  for(let i=0;i<9;i++){const a=i*2.4;put(i%3?'fern':'grass',i%2,x+Math.cos(a)*.6,y+.02,z+Math.sin(a)*.6,.5)}
  for(let i=0;i<9;i++){const a=.6+i*.62;put('trail',i%3,x+Math.cos(a)*1.0,5.77,z+Math.sin(a)*1.0,.8,{ry:Math.PI/2-a,c:tone(.8)})}
}
function below({r,R,put}){ // the wood in the avenue, the side street and the alleys
  const tree=(x,z,s)=>{const l=R(.62,.9);put('tree',r()*3|0,x,street-.3,z,s,{sy:s*R(.9,1.2),c:[l*R(.85,1.15),l,l*R(.8,1.2)]})}
  for(let x=-44;x<46;x+=4.4)for(const z of[-21.6,-26,-30.2])if(r()<.72)tree(x+R(-1.4,1.4),z+R(-1.2,1.2),R(1.7,2.5))
  for(let z=-15;z<40;z+=4.2)if(r()<.8)tree(R(14.2,19),z+R(-1,1),R(1.7,2.5))
  for(let x=-22;x<12;x+=4)if(r()<.75)tree(x+R(-1,1),R(19.4,21.6),R(1.5,2))
  for(const [x,z] of[[4,-9.4],[7.4,-8.8],[-5,-10],[.4,6],[.2,13]])tree(x,z,R(1.5,2))
  for(const [x0,z0,x1,z1,top] of near)if(r()<.45)put('tree',r()*3|0,R(x0+1.5,x1-1.5),top-.2,R(z0+1.5,z1-1.5),R(.55,.9),{c:[.7,.8,.65]})
}
// The boxes. Watered: sunflowers and squash. Not: a few pale flowers and gaps. Both exist; one of them is seen.
function gardens(env){
  const {ctx,r,R}=env,sun=[],squash=[],dry=[]
  boxes.forEach(([x,y,z,k,i,j])=>{const q=r(),m=s=>({m:place(x+R(-.04,.04),y-.02,z+R(-.04,.04),(r()<.5?0:Math.PI)+R(-.2,.2),s,s*R(.88,1.1)),c:[1,1,1].map(v=>v*R(.85,1.1))})
    if(k?i>1||j%3===1:j<2)sun.push(m(R(.85,1.05)));else squash.push(m(R(.85,1.1)));if(q<.55){const o=m(R(.4,.7));o.c=[1.5,1.05,.7];dry.push(o)}})
  const wet=[show(env,veg('sun'),sun,'sunflowers'),show(env,veg('squash'),squash,'squash')],plain=[show(env,flower(3,true),dry,'dry boxes')]
  const set=()=>{const on=deeds.has('roofs-water');for(const o of wet)o.visible=on;for(const o of plain)o.visible=!on;const s=ctx.scene.userData.sun;if(s)s.shadow.needsUpdate=true}
  set();deeds.on(k=>{if(k==='roofs-water')set()})
}
