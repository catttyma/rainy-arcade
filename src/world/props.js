// OWNER: props agent. Everything standing, parked, hung or left behind in the street.
import * as T from 'three/webgpu'
import {group,mesh,paint,random} from '../kit.js'
import {detail,lathe,stamp} from './props_lib.js'
import {scooterProtos,liveries,pastels,livery,plates,wreckProto,wreckLivery} from './props_scooter.js'
import {bicycle,truck,truckWreck,FRAME,CAB} from './props_vehicle.js'
import {cart,stoolProto,tableProto,tableware,RED,FADED} from './props_cart.js'
import {network,acProto,airCon,mirror,hydrant,postboxes,utilityBox,barrelProto,ORANGE} from './props_street.js'
import {vending,bins,crateProto,CRATE,BOTTLE,plantProto,plantSwap,umbrellaProto,umbrellaStand,FABRIC,broom,altar} from './props_small.js'
import {cat} from './props_cat.js'
import {bays} from './buildings-street.js'
import {fruits} from './shopsGoods.js'
import {pick,put} from './street-carved.js'
import {breeze} from './breeze.js'

// Where steam rises in the living era: two fryer wells and the food case. Filled by build().
export const steamPoints=[]

// Stalls left empty, by row of `bays`; then the ones on the red line: [side, x, z, turned along the kerb].
const vacant=[[2],[1],[3],[1,5],[2],[3],[],[1]],onRed=[[-1,3.2,22.4,1],[-1,2.98,28.9,0],[1,2.98,-16.2,0],[1,3.2,-20.1,1]]

// Fruit of the two fruit shops: part of the model, its height above the crate, colours of paint, mask a and mask b.
const FRUIT={orange:[0,0,0xe5811c,0xc9640c,0x55702a],apple:[1,0,0xa3171c,0xc9603a,0x8a7a30],guava:[2,0,0x8dba48,0xb4cf6e,0x5e8a2c],melon:[3,0,0x3c8a3a,0x123a1a,0xb9a94e],dragon:[4,0,0xcf2868,0x86b444,0xa81c58],mango:[5,0,0xefa328,0xcf4128,0x4a3a1e],banana:[6,0,0xefc52c,0x4a3a1a,0xa9ad3c],pine:[7,0,0xb87a22,0x7d5318,0x7f8a34],waxapple:[9,0,0xa81428,0x4f1018,0xd8606a],papaya:[10,0,0x6f9a3c,0xe59a2c,0x4a5a26]}
const fruitPaint=new Map()
function layFruit(root){
  for(const{k,m,x,y,z,low,ry}of fruits.splice(0)){
    const[id,h,c,a,b]=FRUIT[k],lean=low?20:0;if(!fruitPaint.has(k))fruitPaint.set(k,[paint(c,.42),paint(0x4d8a3a,.6)]);const[skin,crown]=fruitPaint.get(k)
    const g=new T.Group();g.applyMatrix4(m);root.add(g);const tilt=/orange|apple|guava|mango/.test(k)?.3:0,at=[x,y+h,z+(k==='banana'?.05:0),tilt*Math.sin(ry*7),ry,tilt*Math.cos(ry*5)]
    put(g,pick('street-fruit',id+lean,skin,a,b),...at);if(k==='pine')put(g,pick('street-fruit',8+lean,crown,0x7fae52,0x3a5f2a),...at)
  }
}

export async function build(ctx){
  const {root,now,later}=ctx,air=breeze(ctx),r=random(2026),p=scooterProtos(),pl=plates()
  // Spend the random numbers of an earlier layout, so that everything placed below keeps its place.
  for(let k=0;k<280;k++)r()
  const q=random(77),rows=bays.map(([side,z0,count],b)=>Array.from({length:count},(_,k)=>({side,x:2.98,z:z0+k+.5,k,cat:!b&&k===5})).filter(o=>!vacant[b].includes(o.k)))
  rows.push(...onRed.map(([side,x,z,along],k)=>[{side,x,z,k,along,red:true}]))
  let n=0,last
  for(const row of rows){
    // Which scooters are still there in 2126: a wreck only falls where its neighbour has left room.
    const left=row.filter((o,i)=>{o.n=n+i;o.hero=o.side>0&&o.z>12&&o.z<18.3;return now||o.hero||(o.n*5)%4!==1}),held=[];n+=row.length
    for(const s of left){
      const{side,z,k,n,hero,along}=s,e=[q(),q(),q(),q(),q()],retro=s.cat||e[0]<.38,set=retro?pastels:liveries,pick=s.cat?1:Math.floor(e[1]*set.length),color=set[set[pick]===last?(pick+1)%set.length:pick],type=retro?'retro':'sport',plate=pl[n%pl.length]
      last=color
      const o={x:side*(s.x+(e[2]-.5)*.07),y:0,z:z+(e[4]-.5)*.07,ry:(along?side>0?0:Math.PI:-side*Math.PI/2)+(e[3]-.5)*(s.red?.24:.1),rx:0,rz:0}
      let z0=z-(along?.95:.4),z1=z+(along?.95:.4)
      if(now){
        const w=livery(color,plate);stamp(root,p[type+(hero?z>15.5&&k%2?'':'Mid':z>8&&z<22?'Lo':'Far')],{...o,swap:w})
        const extra=n%7,g=group(root);g.position.set(o.x,o.y,o.z);g.rotation.set(o.rx,o.ry,0,'YXZ')
        if(s.cat)cats.push([g,retro])
        else if(extra===1||extra===4)stamp(g,z>5&&z<24?p.helmet:p.helmetFar,{x:(extra===1?1:-1)*.3,y:retro?1.27:1.235,z:-.43,ry:e[4]*2-1,rz:(extra===1?-1:1)*.2,rx:.12,swap:livery([[0xe8e6df,0xa3161b],[0x1d2023,0xd0b13a],[0xb8323a,0xe9e6df],[0x4f86a8,0xe9e6df]][n%4],plate)})
        else if(extra===3)air.add(stamp(g,n%2?p.poncho:p.poncho2,{swap:livery([[0xd9b32a,0xb08a1a],[0x3f7fb5,0x2a5b88],[0xc96a86,0x9b4660]][Math.floor(e[4]*3)],plate)}),.13,{cloth:true,mirror:false})
      }else{
        const free=d=>!left.some(m=>m!==s&&(m.z-z)*d>0&&Math.abs(m.z-z)<1.5),d=along||hero?0:free(-side)?-side:free(side)?side:0,fall=d&&n%3!==1?d*side*-1.22:0
        stamp(root,wreckProto(type,hero?0:n%2,hero?'Mid':''),{x:o.x,y:fall?.2:-.03,z:z-(fall?d*.25:0),ry:o.ry+(e[4]-.5)*.3,rx:fall?.02:-.03,rz:fall||(e[2]-.5)*.26,swap:wreckLivery(color,plate)})
        if(fall)d>0?z1+=.4:z0-=.4
      }
      held.push([z0,z1])
    }
    // One box for each run of scooters; an empty stall stays open to the walker.
    for(let i=0;i<held.length;i++){let[a,b]=held[i];while(held[i+1]?.[0]-b<.6)b=held[++i][1];const o=left[0];ctx.block(o.side*(o.along?3.2:2.97),(a+b)/2,o.along?.8:1.95,b-a)}
  }
  if(now)for(const[g,retro]of cats.splice(0)){const o={...ctx,root:g};cat(o,.0,retro?.785:.775,.3,3.4)}

  // Food stall with tables either side.
  const c=cart(root,ctx,{x:3,z:8,ry:-Math.PI/2},air);ctx.block(3.02,8,1.35,2.7);if(now)steamPoints.splice(0,9,...c.steam)
  const table=tableProto(),stool=stoolProto(),old=new Map([[RED,FADED]])
  ;[[2.85,5.35],[2.75,3.75]].forEach(([x,z],i)=>{
    stamp(root,table,later?{x,y:.0,z,rx:i?1.45:.12,ry:i*.7,rz:.08}:{x,z,ry:i*.6});if(now)tableware(group(root,x,0,z,i*1.3),i+3);ctx.block(x,z,.8,.8)
    for(let k=0;k<4;k++){const a=k*1.57+.6+i*.5+(r()-.5)*.3,d=.62+r()*.12,t=r();const sx=x+Math.cos(a)*d,sz=z+Math.sin(a)*d
      ctx.loose.push({kind:k===3&&i?'blueStool':'stool',x:Math.min(sx,3.76),z:sz,turn:[later&&k%2?1.632:0,t*3,0]})}
  })
  for(let i=0;i<(later?2:6);i++)stamp(root,stool,{x:3.62,y:i*.075,z:10.05,ry:i*.05,rz:later?.1:0,swap:later?old:undefined})
  ctx.block(3.62,10.05,.4,.4)

  // Delivery truck on the far kerb.
  const tp=truck();stamp(root,later?truckWreck(tp):tp,{x:-2.98,y:later?-.1:0,z:-5,ry:Math.PI-.03,rz:later?.05:0,swap:new Map([[CAB,later?paint(0x65788a,.88):paint(0x2b62a6,.3,.12)]])});ctx.block(-2.98,-5,1.75,4.2);ctx.solid(-2.98,.9,-5,1.4,1.5,3.8)
  const bike=detail(.8,bicycle);[[-4.78,10.9,.05,0x7a2430],[4.8,-14,3.2,0x2d5c52],[-4.75,-31.9,.1,0x30435c],[4.78,25.9,3.1,0xb9b4a4]].forEach(([x,z,ry,col],i)=>{stamp(root,bike,{x,y:later&&i%2?.32:.15,z,ry,rz:later?(i%2?1.42:.2):.09*Math.sign(-x)*(ry>1?-1:1),swap:new Map([[FRAME,later?paint(0x6b4029,.92,.1,{finish:'rust'}):paint(col,.35,.2)]])});ctx.block(x,z,.5,1.6)})

  layFruit(root)

  // Services.
  network(root,ctx,[[3.72,-37.4],[-3.72,-27.6],[3.72,-17.4],[-3.72,-8.4],[3.72,1.2],[-3.72,11.7],[3.72,22.9],[-3.72,31.4],[3.72,41.6]])
  const ac=detail(.45,acProto);let i=0;for(const s of[-1,1])for(let lot=0;lot<18;lot++){const e=r(),f=r();if(e<.3){i++;continue}const z=-45+lot*5+(f<.5?.62:4.38);airCon(root,ctx,ac,{x:s*4,y:4.35+3.1*Math.floor(e*3.2),z,i:i++,len:1.2+f*2})}
  mirror(root,ctx,-3.75,-42.6,.6);hydrant(root,ctx,-3.72,-14.2,Math.PI/2);postboxes(root,ctx,-4.62,-12.4,Math.PI/2);utilityBox(root,ctx,4.6,-22.4,-Math.PI/2);utilityBox(root,ctx,-4.6,33.2,Math.PI/2,.8,1.05)

  // Shop-edge clutter between columns.
  vending(root,ctx,-4.5,13.6,Math.PI/2);bins(root,ctx,3.45,10.95,-Math.PI/2);altar(root,ctx,4.8,-12.3,-Math.PI/2)
  const crate=crateProto(true),empty=crateProto(false),oldCrate=new Map([[CRATE,paint(0x9d8a58,.95)],[BOTTLE,paint(0x4b5a3c,.5)]]),altCrate=new Map([[CRATE,paint(0xb23a22,.55)]])
  for(const[x,z,hs]of[[4.72,11.0,[4,3,2]],[-4.72,-17.2,[3,3]],[4.72,36.6,[2,4]]]){hs.forEach((h,j)=>{for(let k=0;k<(later?Math.min(h,2):h);k++)stamp(root,k===h-1?crate:empty,{x:x+(r()-.5)*.02,y:.15+k*.272,z:z+j*.45,ry:Math.PI/2+(r()-.5)*.08,rz:later?.07*(j-1):0,swap:later?oldCrate:j===1?altCrate:undefined})});ctx.block(x,z+(hs.length-1)*.225,.4,hs.length*.45)}
  const plants=[0,1,2,3].map(plantProto),ps=plantSwap(later)
  for(const[x,z0,seq]of[[4.68,20.8,[3,0,1,2,3]],[-4.68,8.3,[1,0]],[-4.68,-1.6,[2,3,0,1]],[4.68,-26.6,[0,1,3]],[-4.68,27,[3,1,0,3]],[4.68,-2.2,[1,0]],[-4.68,-36.8,[0,3,1]]]){let z=z0;for(const k of seq){const w=k%2?.4:.6;stamp(root,plants[k],{x:x+(r()-.5)*.06,y:.15,z:z+w/2,ry:(k%2?r()*3:Math.PI/2)+(r()-.5)*.1,rz:later?(r()-.5)*.25:0,swap:ps});z+=w}ctx.block(x,(z0+z)/2,.45,z-z0)}
  const um=umbrellaProto(false);umbrellaStand(root,ctx,um,4.78,7.0)
  for(const[x,z,rx,rz,col]of[[4.6,5.36,-.16,0,0x274d7d],[-4.6,-9.64,-.15,.05,0xb23a3f],[-4.62,14.62,.15,0,0x24262a]])if(now)stamp(root,um,{x,y:.15,z,rx,rz,ry:0,swap:new Map([[FABRIC,paint(col,.4)]])})
  for(const[x,z,ry,k]of[[4.68,15.42,0,0],[-4.7,-19.58,0,1],[4.7,-4.58,0,1]])if(now||k)broom(root,x,later?.12:.15,z,later?-.4:-.17,ry,k)
  const barrel=barrelProto(),oc=new Map([[ORANGE,paint(0xb08268,.95)]])
  for(const[x,z]of[[-3.35,8.1],[-3.35,9.9],[3.3,-24.6],[2.2,11.6]])ctx.loose.push({kind:'cone',x:later&&z===8.1?-3.1:x,z,turn:[0,z,later?1.787:0]})
  for(const[x,z,ry]of[[-3.3,9,Math.PI/2],[3.3,-22.2,-Math.PI/2],[3.3,-23.4,-Math.PI/2]])stamp(root,barrel,{x,y:later?.02:0,z,ry:ry+(later?.4:0),rz:later?.18:0,swap:later?oc:undefined}),ctx.block(x,z,.45,.75)

  air.finish()
}
const cats=[]
