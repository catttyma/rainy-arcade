import * as T from 'three/webgpu'
import {ball,box,mesh,paint,rod,slab,tube} from '../kit.js'
import {Mesher,barkMaterial,cell,clip,leafMaterial,lerp,noise,scatter,smooth,tally,tau,water} from './nature-parts.js'
import {aim,createForest,hangingRoot,place} from './nature-tree.js'
import * as herbs from './nature-plants.js'
import {lod,stretch,turn} from './plants-lod.js'
import {fernStem,spray,trunk} from './plants-wood.js'
import {life} from './nature-life.js'
import {stamp} from './props_lib.js'
import {part} from './street-carved.js'

export async function build(ctx){
  const t0=performance.now()
  const tops=await import('./buildings-houses.js').then(m=>m.topOf,()=>null),ruin=await import('./buildings-ruin.js').then(m=>m.later.crown,()=>null)
  // Height of the house behind facade side s at z.
  const top=(s,z)=>{const i=clip(Math.floor((z+45)/5),0,17);return tops?tops(s,i)-(ctx.later&&ruin?ruin(s,i)*3.1:0):12}
  if(ctx.later)later(ctx,top);else now(ctx,top)
  if(location.search.includes('natdebug'))console.warn(`nature ${ctx.era} ${performance.now()-t0|0}ms wood ${woodTris|0}k `+tally.map(q=>q.join(' ')).join(' | '))
}
const reach={grass:[7,46],moss:[6,26],daisy:[7,36],duck:[7,30],litter:[8,30],pads:[14,60],lotus:[14,60],fern:[12,60],nest:[18,75],ginger:[10,60],spike:[10,60],taro:[16,80],pothos:[14,60],shrub:[16,80]}
const {plant,plantNear,nearStretch}=herbs
// Collects plants per kind, then draws each set with one call for the light form and one for the near form.
function garden(ctx,mats,entries){
  const bins=new Map(),taken=ctx.obstacles.slice(),big=/taro|spike|ginger|fern|shrub/
  // What stands in the street was there first: large plants grow beside it, and only some of the grass comes up through it.
  const settle=(kind,e)=>{
    if(e[13]>.3||!(big.test(kind)||kind==='grass'||kind==='daisy'))return true
    const b=taken.find(a=>e[12]>a[0]-.05&&e[12]<a[2]+.05&&e[14]>a[1]-.05&&e[14]<a[3]+.05);if(!b)return true
    const h=Math.abs(Math.sin(e[14]*91.7+e[12]*37.3)),s=Math.sign(e[12]),edge=s>0?b[0]:-b[2]
    if(kind==='grass')return h<.4
    if(edge<2.4||edge>3.9)return false
    e[12]=s*(edge-.1-.3*h);return true
  }
  return{
    put(kind,v,m,c){if(ctx.later&&!settle(kind,m.elements))return;const k=kind+'/'+v+(kind==='grass'?'/'+(m.elements[14]>0):'');if(!bins.has(k))bins.set(k,[]);bins.get(k).push({m,c})},
finish(){for(const [k,list] of bins){const [kind,v]=k.split('/'),small=/grass|daisy|duck|litter|pads|moss|lotus/.test(kind);entries.push({near:q=>plantNear(kind,+v,stretch(nearStretch,kind,q.m)),swap:turn(kind),weak:.6,far:plant(kind,+v),mat:mats.leaf,plain:mats.plain,items:list,cast:!small,reflect:/liana|crown|drape|mat|fringe|taro|ginger|spike/.test(kind),name:kind,reach:ctx.later&&reach[kind]})}lod(ctx,entries)}
  }
}
let woodTris=0
function trees(ctx,f,mats,entries){
  woodTris=f.wood.i.length/3000
  // One vertex buffer, indexed per 25 m stretch so that hidden stretches are culled.
  const g=f.wood.geometry(),P=f.wood.p,I=f.wood.i,part=new Map()
  for(let i=0;i<I.length;i+=3){const k=Math.floor((P[I[i]*3+2]+75)/25);if(!part.has(k))part.set(k,[]);part.get(k).push(I[i],I[i+1],I[i+2])}
  for(const list of part.values()){const q=new T.BufferGeometry(),box=new T.Box3(),v=new T.Vector3();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(new T.BufferAttribute(new Uint32Array(list),1))
    for(const i of list)box.expandByPoint(v.set(P[i*3],P[i*3+1],P[i*3+2]));q.boundingBox=box;q.boundingSphere=box.getBoundingSphere(new T.Sphere())
    const w=new T.Mesh(q,mats.bark);w.castShadow=w.receiveShadow=true;w.name='banyan wood';ctx.scene.add(w)}
  // Single leaves on the outside of a crown, where they are seen; the cards inside stay as its shade. The temple tree of 2026 is
  // small and dense, and nobody comes closer than four metres; the street trees stand right beside the walker.
  f.sprays.forEach((s,i)=>{const bins=new Map();for(const q of s){const z=q.m.elements[14],k=Math.floor((z+75)/50)+(ctx.now&&z<44?'by':'');if(!bins.has(k))bins.set(k,[]);bins.get(k).push(q)}
    for(const [k,b] of bins)entries.push({near:q=>q.edge<.5?null:spray(/by/.test(k)?'banyan':'crown',i),far:plantCard(i),mat:mats.crown,plain:mats.plainCrown,high:true,items:b,swap:/by/.test(k)?[9,13]:ctx.now?[5,7]:[8.5,11.5],name:'crown'})})
  const h=new Map();f.hangs.forEach((q,i)=>{const k=i%2+'/'+Math.floor((q.m.elements[14]+75)/50);if(!h.has(k))h.set(k,[]);h.get(k).push(q)});for(const [k,b] of h)scatter(ctx.scene,hangingRoot(3+k[0]*8),mats.root,b,{name:'aerial'})
}
const cards=[]
function plantCard(i){if(!cards[i]){const m=new Mesher();m.leaf(0,0,0,0,Math.PI/2,1,1,{id:i?cell.banyan2:cell.banyan,bend:.7,fold:.13,seg:2,cross:2,s0:.02,s1:.06,ao:.62});cards[i]=m.geometry()}return cards[i]}

function later(ctx,top){
  const mats={bark:barkMaterial(ctx),root:barkMaterial(ctx,{sways:true}),leaf:leafMaterial(ctx),crown:leafMaterial(ctx,{canopy:true}),plain:leafMaterial(ctx,{detail:false}),plainCrown:leafMaterial(ctx,{canopy:true,detail:false})}
  const entries=[],f=createForest(26),{R,r}=f,g=garden(ctx,mats,entries)
  const cols=a=>Math.round(a/5)*5
  // Hero 1: grows through the broken arcade roof at z 0..5 on +X, leans over the street.
  const wall={map:(a,h,o)=>[4-o,h,a],edge:3.45,column:a=>Math.abs(a-cols(a))<1.15?cols(a):null,away:Math.PI,stay:x=>x<1.5&&x>-1}
  f.banyan({at:[4.3,3.6,2.3],flare:.05,strands:20,feet:(q,a)=>[clip(3.95+Math.cos(a)*1.05,2.9,4.95),2.35+Math.sin(a)*1.75],stay:wall.stay,aerial:4.2,drop:6.2,leaf:1.02,trunk:[[.2,-.9,0,.95],[-.35,1.7,-.2,1.1],[-1,3.6,-.6,.98],[-1.6,5.6,-1,.92]],
    limbs:[[[-3.2,7,.4,.5],[-5.6,8,2.6,.34],[-7.2,8.9,4.6,.18]],[[-1.9,7.1,-4.2,.52],[-2.7,8.2,-8.4,.36],[-3.2,9.4,-11.6,.18]],[[-.9,7.2,3.4,.5],[-1.7,8.3,7.6,.36],[-1.2,9.6,11,.18]],[[-.2,8.6,-.4,.52],[2,11,.8,.36],[3.8,12.8,-.2,.18]],[[-1.9,8.8,-1.6,.46],[-3,11.4,-2.2,.3],[-2.6,13.4,-1.4,.16]]],
    clear:p=>p[0]>3.6&&p[1]<top(1,p[2])+1,
    root:(p,a,k)=>{const z=2.4+Math.sin(a)*1.7+R(-.3,.3);if(k%2)f.crawl(z,4.6+R(-.3,1.6),R(.1,.2),wall);if(k%3===0)f.crawl(z+R(-4.5,4.5),R(6,9),R(.05,.11),{...wall,wild:2.2})}})
  for(const [x,z,w] of[[2.7,5.6,.13],[3.0,-2.4,.16],[2.5,-6.6,.09],[3.2,9.4,.08]]){f.pillar(x,9.6,z,w);ctx.block(x,z,w*3,w*3)}
  ctx.block(3.95,2.35,2.1,3.9)
  // Hero 2: holds the fallen viaduct span at -Z, its roots curtain over the edge of the sloping deck.
  const top2=x=>9.07-.5135*(x+9.6),deck={map:(a,h,o)=>[a,h>7.45?h-8.9+top2(a):h/7.45*(top2(a)-1.45),-47.42+o],edge:7.45,away:Math.PI/2,wild:1.4}
  f.banyan({at:[-4.5,6.35,-49.5],flare:.55,strands:16,aerial:4.5,drop:7,leaf:1.15,trunk:[[-.2,-.2,0,1.25],[.2,1.6,.3,1],[.9,3.3,.5,.85]],
    limbs:[[[3.4,4.8,1.2,.48],[6.8,5.5,2,.32],[9.6,6.3,2.2,.16]],[[-1.4,5,.8,.42],[-3.8,6.2,1.6,.28],[-6,7,2,.14]],[[1.7,6,-1.2,.42],[2.6,8.4,-2.2,.26],[2.2,10.4,-2.6,.12]],[[1.5,4.9,2.6,.36],[2.4,5.6,4.6,.24],[3.6,5.8,6.4,.12]]],
    root:(p,a,k)=>{const x=-4.5+Math.sin(a)*3.4;f.crawl(x,9.3+R(-.1,.3),R(.09,.24),deck)
      if(k%2){const z=-49.5+Math.cos(a)*1.4,q=[];for(let i=0;i<=9;i++){const t=i/9,X=-4.2+t*R(4,7);q.push([X,top2(X)+.06,z+Math.sin(a)*t*1.6+.25*Math.sin(t*7+k),lerp(.2,.03,t)])}f.wood.tube(q,7,()=>[.85,.5,.5,0],{phase:k})}}})
  // Hero 3: old tree by the temple, grown from the 2026 sapling.
  templeTree(f,1)
  for(const q of f.fringe)g.put('fringe',0,place(q[0],q[1],q[2],q[3],q[4],q[5]),[1,1,1])
  for(const q of f.ferns)g.put(r()<.6?'nest':'fern',0,place(q[0],q[1],q[2],r()*tau,q[3]))
  meadow(ctx,g,R,r)
  climbers(ctx,f,g,mats,R,r,top)
  // Where the cat slept in 2026 ferns and daisies have taken the seat; the pot plants outgrew their pots.
  g.put('fern',0,place(3.43,.77,17.7,.3,.34),[1,1,1]);g.put('daisy',0,place(3.43,.78,17.72,.4,.5),[1,1,.95])
  for(const [x,z] of[[4.68,21.4],[4.68,22.6],[-4.68,8.8],[-4.68,-.6],[4.68,-26],[-4.68,28],[-4.68,-36]])g.put(z%2>1?'nest':'fern',0,place(x,.46,z,z,.62),[1,1,.9])
  trees(ctx,f,mats,entries)
  g.finish()
  life(ctx,mats)
}
function templeTree(f,age){
  const {R}=f,s=age<1?.36:1
  f.banyan({at:[-6.3,0,49.6],scale:s,thin:age<1?.62:1,flare:.9,strands:age<1?7:20,aerial:age<1?.8:5,leaf:age<1?.62:1.1,bough:age<1?1.3:1,drop:9,trunk:[[0,-.1,0,1.5],[.2,1.8,0,1.15],[.5,3.8,-.3,1],[.7,5.4,-.4,.9]],
    limbs:[[[3.4,6.8,-1.8,.5],[6.4,7.6,-3.2,.34],[9,8.3,-3.4,.16]],[[-2,7,-2,.45],[-4,8.4,-4,.3],[-5,9.8,-5.4,.16]],[[-1.6,7.2,2,.45],[-4,8.6,4,.3],[-5.6,9.6,5.4,.16]],[[3,7.4,2,.46],[5.4,8.8,4,.3],[7,10,5,.16]],[[.6,8.6,0,.5],[1.4,11,.6,.34],[1,13,.4,.16]]],
    root:(p,a,k,{creep,pillar})=>{creep(p[0],0,p[2],a,R(2,5)*s,R(.2,.38)*s,{rise:.9*s});if(age===1&&k%3===0)pillar(-6+Math.cos(a)*R(2.4,4.6),7,49.4+Math.sin(a)*R(2,3.2),R(.09,.2))}})
}
function meadow(ctx,g,R,r){
  const shade=(k=1)=>{const l=R(.78,1.2)*k;return[l*R(.9,1.15),l,l*R(.75,1)]}
  for(const s of[-1,1])for(let z=-46;z<46;z+=.16){
    const d=noise(z*.17+(s>0?40:7))*.8+noise(z*.7+s*9)*.4,col=1-Math.min(1,Math.abs(z/5-Math.round(z/5))*5/1.3)
    const k=smooth(.22,.85,d+col*.3)
    for(let n=r()+k*2.1;n>1;n--)g.put('grass',r()*4|0,place(s*lerp(4.05,2.5,Math.pow(r(),1.7)*(.4+k*.7)),.02,z+R(-.1,.1),r()*tau,R(.55,1.05)*(.6+k*.55)),shade())
    if(r()<k*.10)g.put('taro',r()*3|0,place(s*R(2.9,3.8),.02,z,r()*tau,R(.55,1.3)),shade())
    const kind=noise(z*.085+s*13),near=lerp(.55,1,smooth(2,7,Math.abs(z-17)))
    if(r()<k*.085)kind<.3?g.put('ginger',r()*2|0,place(s*R(3.2,3.85),.02,z,r()*tau,R(.55,1.05)*near),shade()):g.put('spike',kind<.62?0:1,place(s*R(2.9,3.85),.02,z,r()*tau,R(.6,1.15)*near),shade())
    if(r()<k*.13)g.put('fern',r()*2|0,place(s*R(3.6,4),.1,z,r()*tau,R(.6,1.15)),shade())
    if(r()<.09)g.put('fern',r()*2|0,place(s*7.3,.15,z,r()*tau,R(.45,.9)),shade(.9))
    if(r()<.12)g.put('grass',r()*2|0,place(s*R(6.95,7.4),.15,z,r()*tau,R(.5,.9)),shade(.9))
    if(r()<.04)g.put('shrub',0,place(s*7.25,.12,z,r()*tau,R(.6,1.2)),shade(.9))
    if(r()<k*.09)g.put('daisy',0,place(s*R(2.7,3.95),.16,z,r()*tau,R(.4,.85)),kind<.5?[1,.72,.1]:r()<.5?[.95,.95,.9]:[.8,.55,.95])
    if(r()<.11)g.put('moss',0,place(s*R(3.9,4.12),.13,z,r()*tau,R(.08,.26)),shade())
  }
  const y=water+.014
  for(let i=0;i<150;i++){const z=R(-45,45),s=r()<.5?-1:1,d=noise(z*.12+s*20);if(r()>d*1.5)continue;g.put('pads',i%3,place(s*R(1.7,3.1),y,z,r()*tau,R(.8,1.35)),shade())}
  for(let i=0;i<44;i++){const z=R(-44,44),s=r()<.5?-1:1;g.put('lotus',i%2,place(s*R(1.6,2.9),y,z,r()*tau,R(.85,1.3)))}
  for(let i=0;i<230;i++){const s=r()<.5?-1:1;g.put('duck',i%2,place(s*lerp(4,1.2,r()*r()),y-.003,R(-46,46),r()*tau,R(.6,1.5)),shade())}
  for(let i=0;i<120;i++)g.put('litter',i%2,place(R(-3.8,3.8),y-.002,R(-46,46),r()*tau,R(.8,1.3)))
}
// Everything that hangs on the buildings: creeping fig, curtains over the arcade edge, ropes across the street, flowers.
const treeFerns=[[-3.3,13,3.1],[3.35,-17.4,3.7],[-3.25,-29.5,2.8],[-3.45,31.5,3.5],[3.45,37.6,2.6],[-6,-49.5,4.6],[5.8,-56,4.2]]
function climbers(ctx,f,g,mats,R,r,top){
  const tone=(k=1)=>{const l=R(.7,1.2)*k;return[l*R(.9,1.25),l,l*R(.7,1)]},wall=s=>-s*Math.PI/2
  for(const s of[-1,1]){
    for(let i=0;i<25;i++){ // creeping fig spreading from the arcade beam upwards
      const z=R(-44,44),y0=R(3.6,4.4),h=Math.min(R(1.5,9),top(s,z)-y0),w=R(.8,2.6),n=h*w*1.5|0
      for(let k=0;k<n;k++){const t=Math.pow(r(),1.4),q=R(.75,1.5),a=R(-1,1)*w*(1-t*.55);g.put('mat',0,place(s*(4-R(.03,.14)),y0+t*h,z+a+Math.sin(t*5+i)*.4,wall(s),q,q,R(-.12,.12),R(-3,3)),tone())}
      if(r()<.7)g.put('nest',0,place(s*3.93,y0+R(.5,h),z+R(-w,w)*.5,r()*tau,R(.6,1.1)),tone())
    }
    for(let z=-45;z<45;z+=.17){
      const d=noise(z*.23+s*31)*.75+noise(z*.9+s*3)*.45;if(r()>smooth(.4,.95,d)*.95+.04)continue
      const L=lerp(.35,2.3,Math.pow(r(),1.8)*smooth(.3,1,d)+.1)
      if(r()<.55)g.put('liana',r()*2|0,place(s*R(3.86,4.02),R(3.35,3.75),z,r()*tau,R(.6,1),L),tone())
      else g.put('pothos',r()*3|0,place(s*R(3.84,4.0),R(3.35,3.7),z,r()*tau,R(.8,1.2),L*.9),tone())
      if(r()<.12)g.put('shrub',0,place(s*3.95,3.62,z,r()*tau,R(.5,1.1)),tone())
    }
    for(let i=0;i<=18;i++){const z=-45+i*5;if(r()<.6)for(let k=0;k<7;k++){const t=r();g.put('mat',0,place(s*(4.07-R(.0,.05)),.3+t*3,z+R(-.12,.12),wall(s),R(.35,.6),R(.4,.75),0,R(-3,3)),tone(.9))}
      if(r()<.45)g.put('nest',0,place(s*4.02,R(1.7,2.9),z,r()*tau,R(.45,.75)),tone())}
  }
  // Thin strangler roots netting the facades.
  for(const s of[-1,1])for(let i=0;i<17;i++){const z=R(-44,44),h=R(5,top(s,z)-.4);if(s>0&&Math.abs(z-2.4)<5)continue;f.crawl(z,h,R(.03,.085),{map:(a,y,o)=>[s*(4-o),y,a],edge:3.45,column:a=>Math.abs(a-Math.round(a/5)*5)<1.4?Math.round(a/5)*5:null,away:s>0?Math.PI:0,wild:1.8,fork:.13,stay:x=>Math.abs(x)<2})}
  // Ropes of liana where cables used to cross.
  for(const [z0,z1,y0,y1,sag] of[[27,25,6.6,7.2,1.1],[14.5,17,7.4,6.2,1.0],[-13,-10.5,6.4,7.3,1.2],[-22,-24,7.6,6.4,1.3],[-36,-33,6.2,6.8,.9]]){
    const p=[];for(let i=0;i<=16;i++){const t=i/16;p.push([lerp(-4,4,t),lerp(y0,y1,t)-Math.sin(t*Math.PI)*sag+R(-.03,.03),lerp(z0,z1,t)+R(-.04,.04),.028])}
    f.wood.tube(p,5,()=>[.8,.5,.4,0],{flute:.1});f.wood.tube(p.map((q,i)=>[q[0],q[1]+.04*Math.sin(i*1.9),q[2]+.04*Math.cos(i*1.9),.014]),4,()=>[.9,.5,.6,0],{flute:0})
    for(let i=0;i<30;i++){const t=r(),k=t*16|0,q=p[k],e=Math.pow(Math.abs(t*2-1),1.5);if(r()<.8)g.put(r()<.6?'liana':'pothos',r()*2|0,place(q[0],q[1]+.02,q[2],r()*tau,R(.5,.95),R(.25,.7)+e*R(.2,1.1)),tone())}
  }
  for(const [x,z,h] of treeFerns){
    const p=[],a=r()*tau;let y=0;for(let i=0;i<=14;i++){const t=i/14;p.push([x+Math.cos(a)*.35*t*t,t*h,z+Math.sin(a)*.35*t*t,lerp(.17,.075,Math.pow(t,.5))*(1+.13*(i%2))])}
    fernStem(f,p)
    const e=p[14];g.put('crown',r()*2|0,place(e[0],e[1]-.03,e[2],r()*tau,lerp(.8,1.1,r())),tone());ctx.block(x,z,.4,.4)
    for(let k=0;k<5;k++)g.put('fern',1,place(e[0],e[1]-R(.2,.5),e[2],k*1.3,R(.5,.8),undefined,Math.PI*.86),[.55,.38,.2])
  }
  // Bougainvillea in the sun on +X, a smaller one back-lit on -X.
  for(const [s,z,y,w,h,n] of[[1,-13.2,7.6,2.3,3.5,120],[-1,23.5,7.2,1.7,2.7,64],[1,18.4,5.2,1.4,1.5,44]])for(let i=0;i<n;i++){const t=Math.pow(r(),.8),a=R(-1,1)*w*(1-.35*t);g.put('drape',i%2,place(s*(3.95-R(.05,.5)*(1-t*.4)),y-t*h,z+a,r()*tau,R(.6,1.1)),[R(.85,1.15),R(.8,1.1),R(.8,1.15)])}
  // Ends of the street go back to meadow.
  for(let i=0;i<360;i++){const e=i%5<3,x=R(-13,13),z=e?R(-62,-46.5):R(46.6,50);g.put(r()<.86?'grass':r()<.5?'fern':'shrub',2*(r()<.5)|0&&2,place(x,0,z,r()*tau,R(.9,1.6)),tone())}
}
function now(ctx,top){
  const mats={bark:barkMaterial(ctx,{wet:true}),root:barkMaterial(ctx,{wet:true,sways:true}),leaf:leafMaterial(ctx,{wet:true}),crown:leafMaterial(ctx,{wet:true,canopy:true}),plain:leafMaterial(ctx,{wet:true,detail:false}),plainCrown:leafMaterial(ctx,{wet:true,canopy:true,detail:false})}
  const entries=[],f=createForest(26),{R,r}=f,g=garden(ctx,mats,entries),tone=(k=1)=>{const l=R(.8,1.15)*k;return[l,l,l*.95]}
  templeTree(f,.4)
  const conc=paint(0x8b877b,.85,0,{finish:'terrazzo'}),lip=paint(0x9d3b2c,.55,0,{finish:'mosaic'}),soil=paint(0x1c140e,.95),pipe=paint(0x59605c,.5,.7),tie=paint(0x9a2f28,.7)
  // Ring bench and red cloth around the temple tree.
  for(let k=0;k<16;k++){const a=k/16*tau,x=-6.3+Math.cos(a)*1.5,z=49.6+Math.sin(a)*1.5;slab(ctx.root,conc,x,.24,z,.62,.48,.3,.03,0,Math.PI/2-a);slab(ctx.root,lip,x,.5,z,.66,.07,.38,.02,0,Math.PI/2-a)}
  mesh(ctx.root,new T.CylinderGeometry(1.42,1.42,.3,24),soil,-6.3,.24,49.6)
  const band=[];for(let k=0;k<=20;k++){const a=k/20*tau;band.push([-6.24+Math.cos(a)*.44,1.12+.03*Math.sin(a*3),49.6+Math.sin(a)*.44])}tube(ctx.root,tie,band,.05,40,6)
  ctx.lamp(-4.9,.7,48,0xffc98a,1.3,{range:8});ball(ctx.root,paint(0xffe0b0,.4,0,{glow:6}),-4.9,.12,48,.09);ctx.lamp(-7.6,.8,47.9,0xffb870,.7,{range:7})
  // Street trees in tiled planters on the column lines (tools/blender/street-stuff.py).
  const fallen=paint(0x6f5a2c,.8),gravel=paint(0x77736a,.9),root=paint(0x5a4c3e,.95)
  for(const [s,z,h] of[[1,-15,3.5],[1,30,3.4],[1,35,3.4],[-1,-35,3.7],[-1,-10,3.3],[-1,20,3.8]]){
    const x=s*3.52;stamp(ctx.root,part('street-planter',{0:conc,1:lip,2:soil,3:fallen,4:gravel,5:root}),{x,z,ry:Math.PI/2*Math.round(z*1.3)});ctx.block(x,z,.8,.8)
    for(const e of[-1,1])rod(ctx.root,pipe,x+e*.2,.45,z+.1,x+e*.13,2.1,z+.05,.016,6);rod(ctx.root,tie,x-.16,1.7,z+.06,x+.16,1.7,z+.06,.014,5)
    const p=[],a=r()*tau;for(let i=0;i<=9;i++){const t=i/9;p.push([x-s*.5*t*t,.45+t*(h-1.1),z+.1*Math.sin(t*5+a),lerp(.062,.036,t)])}
    trunk(f,[0,2,4,6,8,9].map(i=>p[i]),{n:18,sides:12,flare:.55,roots:0,knots:4,stubs:3,moss:0,tone:.6,flute:.07})
    const e=p[9],env={c:[e[0],h-.2,e[2]],reach:1.15,leaf:.36,dense:.3,gap:.3,clear:q=>s*q[0]>3.75&&q[1]<9}
    for(let k=0;k<11;k++){const q=p[5+k%5],b=k*2.4+a,u=[Math.cos(b),R(.25,1),Math.sin(b)],l=Math.hypot(...u);f.grow(q,u.map(v=>v/l),R(.5,.85),.02,1,env)}
    for(let k=0;k<4;k++)g.put(k%2?'fern':'shrub',0,place(x+R(-.22,.22),.5,z+R(-.22,.22),r()*tau,R(.3,.5)),tone())
    g.put('pothos',0,place(x-s*.33,.52,z+.2,r()*tau,.8,.42),tone())
  }
  // Pot plants spilling over a few balconies and planters on the arcade beam.
  for(const s of[-1,1])for(const z of s>0?[-31.5,-6.4,17.8,28.2]:[-22.3,-3.1,12.6,33.7]){slab(ctx.root,conc,s*3.86,3.86,z,.28,.24,1.3,.02)
    for(let k=0;k<9;k++){const q=z+R(-.6,.6);g.put(k%3?'liana':'pothos',k%2,place(s*3.78,3.96,q,r()*tau,R(.55,.8),R(.4,1.1)),tone())}
    for(let k=0;k<4;k++)g.put(k?'shrub':'nest',0,place(s*3.86,3.95,z-.5+k*.33,r()*tau,R(.45,.7)),tone())
    if(z===17.8||z===-3.1)for(let k=0;k<7;k++)g.put('drape',k%2,place(s*3.74,4.15,z+R(-.6,.6),r()*tau,R(.45,.65)),[1,1,1])}
  trees(ctx,f,mats,entries);g.finish()
}
