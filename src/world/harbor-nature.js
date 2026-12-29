// OWNER: harbor-living. Plants of the shore. 2026: screw pines, sea lettuce and silvergrass on the cliffs, weed at the waterline.
// 2126: they have come down over quay and reef, between skeletons of coral; sea daisies in every joint.
import * as T from 'three/webgpu'
import {attribute,normalWorldGeometry,positionWorld,smoothstep,texture,vec3,mix} from 'three/tsl'
import {random} from '../kit.js'
import {noiseA,noiseB} from '../engine/shared.js'
import {Mesher,lerp,noise,scatter,smooth,tau} from './nature-parts.js'
import {place} from './nature-tree.js'
import {lod} from './plants-lod.js'
import {feet,garden,materials} from './tea-nature-parts.js'
import {relief} from './tea-water-kit.js'
import {coral,daisy,fruit,lettuce,rosette,weed} from './harbor-nature-parts.js'
import {bell,crane,ice,nets,pier,pools,quay,reef,rock,steps,terrace,tower} from './harbor-plan.js'
import {bed} from './harbor-sea-form.js'
import {far} from './harbor-air-coast.js'
import {land,reefY} from './harbor-terrain-rock.js'
import {LEVEL} from './harbor-sea-pools.js'

export async function build(ctx){
  const marks=[],mark=n=>marks.push(n+' '+(performance.now()-t0|0)),t0=performance.now();const {now,later}=ctx,mats=materials(ctx),r=random(4711),R=(a,b)=>a+(b-a)*r(),deep=later?.66:1.7
  ctx.update(()=>{feet.value=ctx.shared.walker?.y??ctx.camera.position.y-1.62})
  const tone=(k=1)=>{const l=R(.75,1.2)*k*deep;return[l*R(.85,1.1),l,l*R(.75,1.1)]}
  const g=garden(ctx,mats,{grass:[9,32],daisy:[10,34],fern:[10,30]}),bins={ros:[[],[],[]],let:[[],[]],dai:[[],[]],weed:[[],[]],fruit:[]},wood=new Mesher()
  // What is really there: the uppermost surface the other modules have put into the scene.
  mark('atlas')
  // Sea, sand and hills have formulas of their own and are left out: they are most of the triangles.
  const own=[];ctx.root.traverse(o=>{if(o.isMesh&&o.visible&&/^(sea|sand|hills|stacks|dome|sky)/.test(o.name)){own.push(o);o.visible=false}})
  const top=relief(ctx.root,{a0:-21,a1:22,b0:-27,b1:28,cell:.16,limit:9,floor:-2});for(const o of own)o.visible=true
  mark('relief');const ground=(x,z)=>x<-20.4||z<-27?far(x,z):later?Math.max(top(x,z)??(x>-1&&x<17&&z>-9&&z<9?reefY(x,z):-9),bed(x,z)):top(x,z)??land(x,z)
  const inside=(a,x,z,m=0)=>x>a.x0-m&&x<a.x1+m&&z>a.z0-m&&z<a.z1+m
  const flights=Object.values(steps).map(([x0,x1,a,b])=>({x0:x0-.35,x1:x1+.35,z0:Math.min(a,b)-1.2,z1:Math.max(a,b)+1.2}))
  // Ways stay free: floors belong to the walker except for a hem along their edges.
  const taken=(x,z,y)=>ctx.obstacles.some(o=>o[2]-o[0]<3.6&&o[3]-o[1]<3.6&&x>o[0]-.12&&x<o[2]+.12&&z>o[1]-.12&&z<o[3]+.12&&(o[4]??0)<y+.6&&(o[5]??9)>y+.1)
  const hem=(a,x,z)=>Math.min(x-a.x0,a.x1-x,z-a.z0,a.z1-z)
  const free=(x,z,m=.42)=>!flights.some(a=>inside(a,x,z))&&!inside(nets,x,z,.12)&&!inside(ice,x,z,.12)&&Math.hypot(x-tower.x,z-tower.z)>tower.r+.35&&![quay,pier,terrace,rock].some(a=>inside(a,x,z)&&hem(a,x,z)>m)&&!(inside(reef,x,z)&&(now||hem(reef,x,z)>m*1.6))
  const ok=(x,z,y,m)=>free(x,z,m)&&!taken(x,z,y)
  // --- screw pines: a grey trunk with rings, stilts, a few forks, each with its crown ---
  const pine=(x,z,h,s=1,lean=.5,a=r()*tau)=>{
    const y=ground(x,z)-.12;if(y<-3)return
    const bark=(t,w,X,Y)=>[.8,later?.35:.1,.55+.3*Math.sin(Y*46),0],tip=[]
    const limb=(p,yaw,up,len,w,d)=>{const q=[[...p,w]];let [X,Y,Z]=p;for(let i=1;i<=5;i++){up+=d?.10:-.02;yaw+=R(-.16,.16);X+=Math.cos(yaw)*Math.cos(up)*len/5;Y+=Math.sin(up)*len/5;Z+=Math.sin(yaw)*Math.cos(up)*len/5;q.push([X,Y,Z,w*(1-.05*i)*(1+.05*(i%2))])}
      wood.tube(q,d?7:9,bark,{flute:.05});const e=[X,Y,Z];if(d<2&&len*(d+1)>.55)for(let i=0,n=d?R(0,1)<.55?2:1:2+(r()<.6);i<n;i++)limb(e,yaw+(i-(n-1)/2)*R(1.5,2.1)+R(-.3,.3),R(.35,.95),len*R(.5,.75),w*.74,d+1);else tip.push(e)}
    limb([x,y,z],a,1.52-lean,h,.075*s,0)
    for(let i=0;i<7;i++){const b=i*tau/7+r(),t=R(.12,.42),d=R(.22,.5)*s,bx=x+Math.cos(a)*Math.cos(1.52-lean)*h*t,bz=z+Math.sin(a)*Math.cos(1.52-lean)*h*t,by=y+Math.sin(1.52-lean)*h*t,gx=bx+Math.cos(b)*d,gz=bz+Math.sin(b)*d,gy=Math.max(ground(gx,gz),y-.6);wood.tube([[gx,gy-.1,gz,.02*s],[lerp(gx,bx,.35),lerp(gy,by,.55),lerp(gz,bz,.35),.022*s],[bx,by,bz,.024*s]],5,bark,{flute:0})}
    tip.forEach((e,i)=>{const k=R(.8,1.05)*s;bins.ros[(r()*3)|0].push({m:place(e[0],e[1]-.04,e[2],r()*tau,k,k,R(-.25,.25),R(-.25,.25)),c:tone()});if(r()<(later?.32:.25)){const b=r()*tau;bins.fruit.push({m:place(e[0]+Math.cos(b)*.12,e[1]-.16,e[2]+Math.sin(b)*.12,r()*tau,s*1.15),c:now?[1.5,1.5,1.5]:[1,1,1]})}})
  }
  const shed=(x,z,q)=>inside(nets,x,z,q), // no plant reaches through the walls of the net shed
    shrub=(x,z,s,sy=R(.85,1.2))=>{const y=ground(x,z);if(y>-2&&!shed(x,z,.85*s))bins.let[r()*2|0].push({m:place(x,y-.06*s,z,r()*tau,s,s*sy),c:tone(later?1.05:.9)})}
  const bloom=(x,z,s=R(.7,1.2))=>{const y=ground(x,z);if(y>-2&&!shed(x,z,.25*s))bins.dai[r()*2|0].push({m:place(x,y-.01,z,r()*tau,s),c:tone(later?1.25:1)})}
  const grass=(x,z,s,v=r()*3|0)=>{const y=ground(x,z);if(y>-2&&!shed(x,z,.45*s))g.put('grass',v,place(x,y-.03,z,r()*tau,s),tone())},silver=(x,z,s)=>{const y=ground(x,z);if(y>-2&&!shed(x,z,.95*s))g.put('silver',r()<.72?r()*2|0:2,place(x,y-.04,z,r()*tau,s),tone(later?1:.9))}

  // Both years: the screw pines of the cliffs. By 2126 more have joined them, down to the quay and the edge of the reef.
  for(const [x,z,h,s,l,a] of[[-9.3,-19.2,1.5,1.1,.7,2.6],[3.2,-19.4,1.3,1,.6,-.8],[6.6,-12.4,1.5,1.1,.75,-.4],[9.6,-14.2,1.2,.95,.9,.3],[-18.4,-2.6,1.6,1.15,.6,.5],[-17.6,5.6,1.4,1,.7,1.1],[-3.4,5.4,1.35,1.05,.7,.9],[-8.9,4.3,1.0,.9,.5,2]])pine(x,z,h,s,l,a)
  if(later)for(const [x,z,h,s,l,a] of[[14.6,-1.4,1.35,1.1,.75,.2],[13.9,6.9,1.05,.95,.8,.9],[-14.9,-6.4,1.5,1.1,.6,1],[.2,-6.3,1.1,1,.7,.7],[-15.4,22.2,1.3,1.05,.7,2.4],[-1.8,3.9,.9,.85,.8,.4],[2.5,-9.6,1.2,1,.8,1.2],[17.8,24.5,1.2,1.1,.9,2.2],[4.4,25.5,1.4,1.1,.8,1.4],[-19.2,14.5,1.4,1,.5,0]])pine(x,z,h,s,l,a)
  mark('pines')
  // Cliff tops, ledges and the slope to the west.
  const slopes=[[-20.4,-26,-10.2,-4.2,1],[4.1,-26,13.8,-9.6,.9],[-20.4,-4,-15.2,8,.8],[-10.1,3.4,-1.2,7.8,.75],[-40,-34,-20.6,34,.75]]
  for(const [x0,z0,x1,z1,k] of slopes){const n=Math.min(later?560:460,(x1-x0)*(z1-z0)*(later?3.4:2.6)*k);for(let i=0;i<n;i++){
    const wide=x0<-30,x=wide?lerp(x1,x0,Math.pow(r(),1.6)):R(x0,x1),z=R(z0,z1),y=ground(x,z);if(y<2.2||!ok(x,z,y))continue
    const p=noise(x*.24+3,z*.24+8),q=r();if(p>.6)(q<.55&&x>-25?shrub(x,z,R(.7,1.35)):grass(x,z,R(.6,1)));else if(p>.4){if(q<.4)silver(x,z,R(.42,.72));else grass(x,z,R(.55,1.05))}else if(q<.35)bloom(x,z);else if(q<.7)grass(x,z,R(.4,.8))}}
  mark('slopes')
  // Hems: along the foot of walls and the edges of floors.
  const line=(x0,z0,x1,z1,n,f)=>{for(let i=0;i<n;i++){const t=r(),x=lerp(x0,x1,t)+R(-.12,.12),z=lerp(z0,z1,t)+R(-.12,.12),y=ground(x,z);if(ok(x,z,y,.5)&&(later||r()<.35))f(x,z)}}
  const mixed=(x,z)=>{const q=r(),p=noise(x*.5,z*.5+4);if(p<.36)return;q<.42?grass(x,z,R(.35,.75)):q<.78?bloom(x,z):q<.9?shrub(x,z,R(.35,.62)):g.put('fern',r()*2|0,place(x,ground(x,z)-.02,z,r()*tau,R(.4,.7)),tone())}
  for(const a of[terrace,rock,quay]){const n=(a.x1-a.x0)*(later?7:4);line(a.x0+.2,a.z0+.2,a.x1-.2,a.z0+.2,n,mixed);line(a.x0+.2,a.z1-.18,a.x1-.2,a.z1-.18,n*.7,mixed);line(a.x0+.2,a.z0,a.x0+.2,a.z1,n*.8,mixed);line(a.x1-.2,a.z0,a.x1-.2,a.z1,n*.6,mixed)}
  if(later){
    line(pier.x0,pier.z0+.16,pier.x1,pier.z0+.16,34,mixed);line(pier.x0,pier.z1-.16,pier.x1,pier.z1-.16,34,mixed)
    // Tufts in the joints of the great floors, away from the usual ways.
    for(let i=0;i<150;i++){const a=i%3?quay:terrace,x=R(a.x0+.4,a.x1-.4),z=R(a.z0+.4,a.z1-.4),y=ground(x,z);if(noise(x*.33+7,z*.33)<.6||flights.some(f=>inside(f,x,z,.5))||inside(nets,x,z,.2)||inside(ice,x,z,.2)||taken(x,z,y))continue;r()<.55?bloom(x,z,R(.5,.95)):grass(x,z,R(.25,.5))}
    // Reef: gardens on the outer edge and in its cracks.
    for(let i=0;i<300;i++){const x=R(1,17.5),z=R(-8.6,8.8),y=ground(x,z);if(pools.some(p=>Math.hypot((x-p[0])/p[2],(z-p[1])/p[3])<1.25)||y<.1||noise(x*.42+2,z*.42)<.52)continue;const in_=inside(reef,x,z)&&hem(reef,x,z)>.5;if(in_&&r()<.6)continue;const q=r();q<.55?bloom(x,z,R(.6,1.1)):q<.8||in_?grass(x,z,R(.3,.6)):shrub(x,z,R(.4,.8))}
    // Dunes that gathered against quay and tetrapods.
    for(let i=0;i<260;i++){const x=R(-8,24),z=R(15.4,33),y=ground(x,z);if(x<-.9&&z<23.4||y>.4||noise(x*.2,z*.2+3)<.55)continue;const q=r();q<.5?grass(x,z,R(.5,1)):q<.8?bloom(x,z,R(.8,1.4)):silver(x,z,R(.4,.6))}
    corals(ctx,ground,taken)
  }
  mark('floors');weeds({ctx,bins,ground,R,r,now,later})
  const w=new T.Mesh(wood.geometry(),mats.bark);w.castShadow=later;w.receiveShadow=true;w.matrixAutoUpdate=false;w.userData.noReflect=true;w.name='screw pine wood';ctx.scene.add(w)
  const E=[],plant=(list,form,name,o)=>list.forEach((items,v)=>items.length&&E.push({near:form(v,true),far:form(v,false),mat:mats.leaf,plain:mats.plain,items,name:name+v,pad:1.5,cast:later,reflect:false,weak:.7,...o}))
  plant(bins.ros,rosette,'screw pine',{swap:[9,13]});plant(bins.let,lettuce,'sea lettuce',{swap:[5,8]});plant(bins.dai,daisy,'sea daisy',{swap:[4,6.5],reach:[14,42],cast:false})
  for(const [list,geo,name] of[[bins.fruit,fruit(),'fruit'],[bins.weed[0],weed(0),'weed'],[bins.weed[1],weed(1),'pool weed']])if(list.length)scatter(ctx.scene,geo,mats.plain,list,{cast:false,reflect:false,name})
  mark('forms');g.finish(E);mark('lod');if(location.search.includes('natdebug'))console.warn('harbor-nature '+marks.join(', '))
}
// Weed on what the tide washes in 2026; in both years a little of it lives in the pools.
function weeds({ctx,bins,ground,R,r,now,later}){
  if(now)for(let i=0;i<700;i++){const x=R(.8,17),z=R(-6,9.2),y=ground(x,z);if(y<-.05||y>.42||inPool(x,z,1.05)||reefInner(x,z)&&r()<.8)continue;bins.weed[0].push({m:place(x,y,z,r()*tau,R(.7,1.4)),c:r()<.6?[.34,.36,.12]:[.42,.26,.10]})}
  for(const [x,z,a,b] of pools)for(let i=0;i<26;i++){const t=i*2.3999,q=Math.sqrt(R(.2,.9)),X=x+Math.cos(t)*a*q,Z=z+Math.sin(t)*b*q,y=ground(X,Z);if(y>LEVEL-.17)continue;bins.weed[1].push({m:place(X,y-.01,Z,r()*tau,Math.min(R(.6,1.15),(LEVEL-y)/.25)),c:(r()<.6?[.16,.30,.07]:[.34,.10,.12]).map(v=>v*(later?.75:1.2))})}
}
const inPool=(x,z,k)=>pools.some(p=>Math.hypot((x-p[0])/p[2],(z-p[1])/p[3])<k),reefInner=(x,z)=>x>1.6&&x<12.4&&z>-3.4&&z<6.4
function corals(ctx,ground,taken){
  const r=random(88),R=(a,b)=>a+(b-a)*r(),sets=[[],[],[],[]],put=(k,x,z,s)=>{const y=ground(x,z);if(y<-1.6||y>.6)return;sets[k].push({m:place(x,y-.05*s,z,r()*tau,s,s*R(.8,1.15),R(-.14,.14),R(-.14,.14)),c:[1,.97+.05*r(),.9+.12*r()]})}
  // Colonies stand together: thickets on the outer reef, boulders and tables between them, some on the sand below.
  for(let i=0;i<420;i++){const x=R(1.2,19.5),z=R(-8.4,10.5),y=ground(x,z),n=noise(x*.38+11,z*.38+5);if(n<.55||x<2.6&&z>3||inPool(x,z,1.08)||z>7.4&&x<2.5||taken(x,z,Math.max(y,0)))continue;const e=reefInner(x,z);if(e&&(r()<.62||Math.abs(x-6.4)<1.1))continue;const q=r();put(q<.44?0:q<.62?3:q<.84?1:2,x,z,e?R(.4,.8):R(.7,1.7))}
  for(let i=0;i<150;i++){const x=R(-4,32),z=R(16,40);if(x<.5&&z<24||noise(x*.21+4,z*.21)<.60)continue;const q=r();put(q<.35?0:q<.5?3:q<.8?1:2,x,z,R(.7,2.1))}
  for(const [x,z] of pools)for(let i=0;i<4;i++)put([1,3,0,2][i],x+Math.cos(i*1.9+x)*1.0,z+Math.sin(i*1.9+x)*.62,R(.35,.6))
  const m=new T.MeshStandardNodeMaterial({roughness:.92}),p=positionWorld,a=texture(noiseA,p.xz.mul(.7).add(p.y.mul(.4))),b=texture(noiseB,p.xz.add(p.yz).mul(1.9)),n=normalWorldGeometry
  const moss=smoothstep(.56,.8,a.r.mul(.7).add(n.y.mul(.2)).add(a.b.mul(.1))).mul(.4)
  m.colorNode=mix(attribute('tint','vec4').rgb.mul(vec3(.64,.585,.48)).mul(b.b.mul(.35).add(b.a.mul(.2)).add(.68)),vec3(.20,.21,.09),moss)
  sets.forEach((s,k)=>scatter(ctx.scene,coral(k),m,s,{cast:true,reflect:false,name:'coral '+k}))
}
