// OWNER: nature. Plants and animals of the hill. 2026: wet silvergrass, wall ferns, pots along the lane. 2126: the forest comes back.
import * as T from 'three/webgpu'
import {mesh,paint,random} from '../kit.js'
import {deeds} from '../deeds.js'
import {area,flight,house,stairs,stream,windows} from './tea-plan.js'
import {Mesher,noise,smooth} from './nature-parts.js'
import {createForest,curve} from './nature-tree.js'
import {plant} from './nature-plants.js'
import {feet,frond,garden,lerp,materials,place,tau,trailLength} from './tea-nature-parts.js'
import {life} from './tea-nature-life.js'
import {fernStem,spray,trunk} from './plants-wood.js'
import {hill} from './tea-vista-land.js'

const {height,bands}=await import('./tea-terrain-hill.js')
const inside=(a,x,z,m=0)=>x>a.x0-m&&x<a.x1+m&&z>a.z0-m&&z<a.z1+m
const paved=Object.values(area),steps=Object.values(stairs).map(s=>({x0:s.x0,x1:s.x1+.4,z0:s.z-6.4,z1:s.z})),homes=[{x0:9.3,x1:14,z0:5.1,z1:13.4},{x0:9.6,x1:14,z0:15.3,z1:20.8},{x0:-14,x1:-9.6,z0:18.6,z1:23.1},{...house},{x0:-1.5,x1:1.6,z0:4.6,z1:15}]
const wild=(x,z,m=.12)=>!paved.some(a=>inside(a,x,z,m))&&!steps.some(a=>inside(a,x,z,m))&&!homes.some(a=>inside(a,x,z,m))
const ground=(x,z)=>Math.abs(x)<47&&z>-49&&z<69?height(x,z):hill(x,z)
// Nothing may grow into the view from the lookout over the roof: highest allowed plant top at a place.
const ceiling=(x,z)=>z<-17?99:x>13||x<-30?99:Math.abs(x)>9&&z<0?12:z<-9?10.4:z<-3?9.95:z<16&&x<0?9.55:10.6

export async function build(ctx){
  const t0=performance.now(),{now,later}=ctx,mats=materials(ctx),r=random(1903),R=(a,b)=>a+(b-a)*r()
  ctx.update(()=>{feet.value=ctx.shared.walker?.y??ctx.camera.position.y-1.62})
  const g=garden(ctx,mats,{grass:[7,30],moss:[7,24],daisy:[8,34],litter:[7,24],fern:[8,28],taro:[22,70],ginger:[22,70],pothos:[16,60],mat:[24,80],shrub:[22,80],bush:[26,60],trail:[26,80]})
  const deep=later?.66:1.9,tone=(k=1)=>{const l=R(.72,1.18)*k*deep;return[l*(later?R(.68,1.06):R(.86,1.1)),l,l*(later?R(1,1.6):R(.8,1))]}
  const put=(kind,v,x,z,s,{y,c,ry=r()*tau,sy=s,rx=0,rz=0,dip=.03}={})=>g.put(kind,v,place(x,(y??ground(x,z))-dip*s,z,ry,s,sy,rx,rz),c||tone())
  const entries=[],env={entries,deep,ctx,g,mats,r,R,put,tone,now,later}
  const f=createForest(77,'camphor')
  tea(env);slopes(env);walls(env);floors(env);overhang(env,f)
  if(now)pots(env);else{ruin(env,f);bridgeVines(env)}
  // All wood in one draw.
  const w=new T.Mesh(f.wood.geometry(),mats.bark);w.castShadow=w.receiveShadow=true;w.matrixAutoUpdate=false;w.userData.noReflect=true;ctx.scene.add(w)
  g.finish(entries);life(ctx,mats)
  if(location.search.includes('natdebug'))console.warn('tea-nature '+ctx.era+' '+(performance.now()-t0|0)+' ms, wood '+(f.wood.i.length/3|0))
}

function treeFern({g,put,tone,R,r,later},f,x,y,z,h,lean=.3,a=r()*tau,size=1){
  const p=[];for(let i=0;i<=14;i++){const t=i/14;p.push([x+Math.cos(a)*lean*t*t,y-.1+t*(h+.1),z+Math.sin(a)*lean*t*t,lerp(.16,.075,Math.sqrt(t))*size*(1+.12*(i%2))])}
  fernStem(f,p,later?.35:.1)
  const e=p[14];g.put('crown',r()*2|0,place(e[0],e[1]-.03,e[2],r()*tau,R(.85,1.08)*size),tone())
  for(let k=0;k<4;k++)g.put('fern',1,place(e[0],e[1]-R(.2,.5),e[2],k*1.6+r(),R(.5,.8)*size,undefined,Math.PI*.86),[.5,.35,.19]) // old fronds hanging down
}

// --- tea in rows along the contour: clipped in 2026, run wild and full of gaps in 2126 ---------------------------------
export const rows=[[-4.15,.0],[-6.35,.0],[-8.45,.0],[24.85,.0],[22.65,.0]]
const row=z=>rows.some(q=>Math.abs(z-q[0])<.55)
function tea({put,later}){
  const r=random(777),R=(a,b)=>a+(b-a)*r() // its own dice: both eras plant the same rows
  const bush=(x,z,v,s)=>{
    const a=[r(),r(),r(),r(),r()],k=noise(x*.13+3,z*.19),y=ground(x,z);if(!wild(x,z,.5))return
    let w=s*(.92+a[0]*.18),h=s*.95,X=x,Z=z
    if(later){if(a[1]<.13+.45*smooth(.55,.75,k))return;h=s*(.7+a[2]*a[2]*1.25);w=s*(.75+a[3]*.5);X+=(a[3]-.5)*.5;Z+=(a[4]-.5)*.5}
    const room=ceiling(X,Z)-y;if(room<.35)return
    put('bush',v,X,Z,w,{y,ry:a[4]*tau,sy:Math.min(h,room/.52),c:later?[.36+a[0]*.2,.46+a[2]*.2,.42+a[3]*.24]:[1.5,1.75,1.5]})}
  for(const [z] of rows)for(const s of[-1,1])for(let x=2.1;x<12.6;x+=.74)bush(s*x+R(-.05,.05),z+Math.sin(x*.5+s)*.1,r()*2|0,1.12)
  for(let i=0;i<(later?7:9);i++){const z=-20.6-i*1.75-i*i*.02;for(let x=-31;x<31;x+=1.3+i*.03)bush(x+R(-.08,.08),z+Math.sin(x*.16+i*.5)*.55,2,1.35+i*.02)}
}

// --- the open hillside -----------------------------------------------------------------------------------------------
function slopes({ctx,g,put,tone,deep,r,R,now,later}){
  // Silvergrass in drifts on the terraces.
  for(let i=0;i<(later?820:740);i++){
    const x=R(-15,15),z=R(-17,45);if(!wild(x,z,.45)||row(z)&&r()<(later?.6:.9))continue
    const y=ground(x,z),drift=noise(x*.23+4,z*.23+9),room=ceiling(x,z)-y;if(drift<(later?.40:.47)||room<.5)continue
    const s=Math.min(R(.62,1.05)*lerp(.75,1.12,smooth(.45,.8,drift)),room/2.05);if(s<.42){if(r()<.5)put('grass',2,x,z,room*.6,{y});continue}
    put('silver',s<.6?2:i%2,x,z,s,{y,c:tone(later?1:.95)})
  }
  // Short things between the clumps, denser near paths where the eye is close.
  for(let i=0;i<(later?1900:1300);i++){
    const x=R(-14,14),z=R(-17,36);if(!wild(x,z,.1)||row(z)&&r()<(later?.4:.8))continue
    const y=ground(x,z),q=r(),room=ceiling(x,z)-y;if(room<.3)continue;const k=Math.min(1,room)
    if(q<.62)put('grass',r()*4|0,x,z,R(.55,1.1)*k,{y});else if(q<.86)put('fern',r()*2|0,x,z,R(.6,1.15)*k,{y});else if(q<.90&&room>1.4)put('taro',r()*3|0,x,z,R(.6,1.05),{y});else if(later&&q<.95)put('daisy',0,x,z,R(.5,.9)*k,{y,c:r()<.6?[.95,.95,.9]:[1,.75,.2]});else put('shrub',0,x,z,R(.7,1.3)*k,{y})
  }
  // Further out larger and fewer shapes: light silvergrass, then trees.
  for(let i=0;i<700;i++){
    const a=R(-1,1),x=a*46,z=R(-46,62);if(Math.abs(x)<14.5&&z>-18&&z<46)continue;if(noise(x*.09+2,z*.09)<.42)continue
    const y=ground(x,z);if(y+1.6>ceiling(x,z))continue;put('silver',3,x,z,R(1,1.55),{y,c:tone(later?.95:.5)})
  }
  let n=0;for(let i=0;i<5200&&n<(later?325:400);i++){
    const k=Math.pow(r(),1.35),x=(r()<.5?-1:1)*lerp(8,96,k),z=lerp(-88,84,r());if(!wild(x,z,1.6))continue
    if(Math.abs(x)<15&&z>-19.5&&z<33.5||noise(x*.07+7,z*.07)<.33)continue
    const y=ground(x,z),s=R(1.3,2.2)*lerp(.85,1.6,k);if(y<-13.5||y+s*3.6>ceiling(x,z)&&z>-17&&Math.abs(x)<34)continue
    // A window towards the port and one towards the sun stay open.
    const b=Math.atan2(x,z+14);if(z>-8&&b>-.62&&b<.72&&y+s*3.4>9.4-(z+14)*.10)continue
    // Each kind keeps to its own patches: cedar higher up, bamboo in the hollows, single tall trees between the round ones.
    const p=noise(x*.045+20,z*.05+4),kind=p>.6&&y>3?0:p<.36?1:r()<.2?2:-1,l=(later?.98:.42)*deep*R(.8,1.15),near=Math.abs(x)<34&&z>-50&&z<40
    if(kind>=0)put('wood',kind,x,z,s*(kind===1?.95:.86),{y:y-s*(near?.1:.8),sy:s*R(.8,1.15),c:[[.52,.74,.86],[.98,1.08,.62],[.8,.9,.8]][kind].map(q=>q*l)})
    else put('tree',r()*3|0,x,z,s,{y:y-s*lerp(.7,1.35,k),sy:s*R(.82,1.25),c:[l*R(.7,1.12),l,l*R(.8,1.3)]});n++
  }
  for(let i=0;i<170;i++){const x=(r()<.5?-1:1)*R(12,40),z=R(-34,48);if(!wild(x,z,1)||noise(x*.12,z*.12+3)<.45)continue;const y=ground(x,z);if(y+2>ceiling(x,z))continue;put('crown',2,x,z,R(.8,1.2),{y:y+R(.2,1.1)})}
  if(later){ // leaves gather under the walls and at the foot of the bank
    for(let i=0;i<70;i++){const b=bands[1+(i%10)],x=R(-12,12),z=b.z1+.12+Math.pow(r(),2)*.8;if(Math.abs(x)<1.7||!wild(x,z,-.4))continue;const p=paved.find(a=>inside(a,x,z));put('litter',i%2,x,z,R(.7,1.3),{y:(p?p.y:ground(x,z))+.02,dip:0,c:[R(.7,1.1),R(.6,.95),R(.5,.9)]})}
  }
  // The bank behind the lookout.
  for(let i=0;i<150;i++){const x=R(-13,13),z=R(-23,-17.9),y=ground(x,z);put(r()<.42?'silver':r()<.7?'fern':'shrub',r()<.5?0:1,x,z,R(.8,1.25),{y})}
  for(let i=0;i<46;i++){const x=R(-9,9),y=9.6+R(.7,3.2);g.put(r()<.6?'liana':'pothos',i%2,place(x,y+.5,-17.02,r()*tau,R(.7,1),R(.7,1.5)),tone())}
}

// --- joints, ledges and faces of the retaining walls ------------------------------------------------------------------
function walls({g,put,tone,r,R,now,later}){
  const rich=later?1:.55
  for(let i=1;i<bands.length;i++){
    const lo=bands[i-1],hi=bands[i],z=hi.z1;if(z===34.1||z===21.6&&false||z===-17.5)continue
    for(let x=-13;x<13;x+=.16){
      const w=Math.max(Math.abs(hi.w??0),z===15?1.5:0);if(x>-w&&x<(z===15?9.2:hi.e??0)||Math.abs(x)<1.5)continue
      const a=lo.y(z+.1,x),b=hi.y(z-.1,x);if(b-a<.6)continue
      const d=noise(x*.8+z,z)*.7+noise(x*2.7,z+5)*.45
      if(r()<rich*smooth(.35,.95,d)*.75){const y=lerp(a+.12,b-.05,Math.pow(r(),.8));g.put('fern',r()*2|0,place(x,y,z+.12,r()*tau,R(.28,.62)*(z===15?1.15:1),undefined,.75),tone())}
      if(r()<rich*.40)g.put('fern',r()*2|0,place(x,b,z-R(.0,.2),r()*tau,R(.35,.7)),tone())
      if(r()<rich*(z===15?.30:.2)&&b-a>.9){ // from the lip, or on the great wall also from the planted shelf half way up
        const shelf=z===15&&x<0&&r()<.45,Y=shelf?(x>-5.2?5.7:6.35):b,h=z===15&&x<0?(shelf?Y-a:Y-(x>-5.2?5.7:6.35)):b-a,v=h>2.2&&r()<.6?2:h>1.3?1:0
        if(v||r()<.5){const s=Math.min(R(.75,1.1),h*.95/trailLength[v]);if(!(z===15&&Math.abs(x+2.72)<1.1))g.put('trail',v,place(x,Y+.05,z+(z===15&&x<0?(shelf?.02:-.3):.06),R(-.2,.2),s*R(.9,1.15),s),tone(.8))}else g.put('pothos',r()*2|0,place(x,b+.03,z+.1,r()*tau,R(.55,.9),R(.35,.62)*(b-a)),tone())}
      if(r()<rich*.32){const s=R(.07,z===15?.13:.17);g.put('moss',0,place(x,b-(z===15?.04:-.02),z-R(.1,.26),r()*tau,s,s*.34),tone(.66))}
    }
  }
  // Creeping fig on the great wall of the lane and beside flight two.
  for(const [x0,y0,w,h] of later?[[-3.1,4.2,1.3,3.9],[-7.6,3.4,2.2,4.6],[-11,4,1.6,4]]:[[-3.0,6.4,1.0,2.0],[-8.2,3.4,1.2,3.1]])for(let k=0;k<w*h*5;k++){const t=Math.pow(r(),1.2);g.put('mat',0,place(x0+R(-1,1)*w*(1-t*.5),y0+t*h,15.03-(y0+t*h>5.8?.3:0),0,R(.5,.95),undefined,0,R(-3,3)),tone(.62))}
  for(const s of[stairs.one,stairs.three])for(const e of[-1,1])for(let k=0;k<(later?64:34);k++){const z=R(s.z-6.2,s.z),line=s.y+(s.z-z)*.5,x=e<0?s.x0-.02:s.x1+.32
    g.put('fern',r()*2|0,place(x,line+R(.1,1.0),z,r()*tau,R(.2,.44),undefined,0,e*.7),tone())}
  for(let k=0;k<(later?70:36);k++){const z=R(4.8,11),y=3.2+(11-z)*.5+R(.3,3);if(later&&Math.abs(z-7.7)<1.25)continue;g.put('fern',r()*2|0,place(-1.34,y,z,r()*tau,R(.25,.55),undefined,0,-.8),tone())}
}

// --- drains, stair edges, corners of the floors -----------------------------------------------------------------------
function floors({ctx,g,put,tone,r,R,now,later}){
  for(const [k,s] of Object.entries(stairs)){
    const x=s.x1+.17;for(let z=s.z-.2;z>s.z-6.3;z-=.2){
      if(r()<(later?.42:.3)&&k!=='two')continue
      const y=s.y+(s.z-z)*.5-.08,q=r();put(q<.45?'fern':q<.62?'taro':q<.74?'ginger':'grass',r()*2|0,x+R(-.04,.08),z,(q<.45?R(.3,.6):q<.62?R(.35,.62):q<.74?R(.4,.62):R(.4,.8))*(k==='two'?.8:1),{y})}
  }
  // The foot: a green margin and flowers under the first wall.
  for(let i=0;i<(later?150:70);i++){const s=r()<.5?-1:1,z=R(28.1,33.8),x=s*(5-Math.pow(r(),2)*(later?1.5:.45)-.05);put(r()<.7?'grass':'fern',r()*3|0,x,z,R(.4,.85),{y:0})}
  for(let i=0;i<(later?90:30);i++){const s=r()<.5?-1:1,x=s*R(1.7,4.8),z=28.25+Math.pow(r(),2)*(later?.9:.2);put(r()<.5?'fern':'grass',r()*2|0,x,z,R(.4,.8),{y:0})}
  if(now)return
  // Grass on treads close to the walls; the middle stays free.
  for(const [k,s] of Object.entries(stairs))for(let i=0;i<20;i++)for(const e of[-1,1]){const z=s.z-(i+.86)*.32,y=s.y+(i+1)*.16;if(k==='two'&&z<9.6)continue;if(r()<.62)put(r()<.75?'grass':r()<.5?'daisy':'fern',r()*2|0,e<0?s.x0+R(.03,.3):s.x1-R(.03,.26),z,R(.28,.62),{y});if(r()<.16)put('moss',0,R(s.x0,s.x1),z+.02,R(.05,.12),{y,sy:.03,c:tone(.65)})}
  // Lane: margins, stream banks with ginger and taro. Court and lookout: tufts in the paving.
  const free=(x,z)=>!(Math.abs(x)<1.15)&&!(Math.abs(z-18.6)<.75)&&!(x>-5.2&&x<-3.5&&z<16.8)
  for(let i=0;i<520;i++){const x=R(-8.9,8.9),edge=Math.pow(r(),2.1)*1.5,z=r()<.5?15.12+edge:21.45-edge;if(!free(x,z)||x>1.5&&z<15.3)continue;put(r()<.66?'grass':r()<.6?'fern':'daisy',r()*3|0,x,z,R(.35,.9)*(1-edge*.3),{y:3.2})}
  for(let i=1;i<stream.length;i++){const a=stream[i-1],b=stream[i];if(b[2]<15)continue;for(let k=0;k<9;k++){const t=r(),e=r()<.5?-1:1,x=lerp(a[0],b[0],t),z=lerp(a[2],b[2],t)+e*R(.62,.95);if(!free(x,z)||x>-1.8)continue;const q=r();put(q<.35?'taro':q<.6?'ginger':'fern',r()*2|0,x,z,q<.35?R(.5,.85):R(.5,.8),{y:3.2})}}
  for(let i=0;i<330;i++){const c=area.court,x=R(c.x0,c.x1),z=R(c.z0,c.z1),e=Math.min(x-c.x0,c.x1-x,z-c.z0,c.z1-z);if(e>.3+r()*.5||Math.abs(x)<1.5||x>2.7&&x<4.7&&z>3)continue;put(r()<.7?'grass':r()<.5?'fern':'daisy',r()*3|0,x,z,R(.35,.85),{y:6.4})}
  for(let i=0;i<230;i++){const c=area.top,x=R(c.x0,c.x1),z=R(c.z0,c.z1),e=Math.min(x-c.x0,c.x1-x,z-c.z0);if(e>.25+r()*.45)continue;put(r()<.6?'grass':r()<.5?'fern':'daisy',r()*3|0,x,z,R(.35,.75),{y:9.6})}
  for(let i=0;i<60;i++){const a=r()<.5?area.lane:area.court,x=R(a.x0,a.x1),z=R(a.z0,a.z1);put('litter',i%2,x,z,R(.7,1.1),{y:a.y+.012,dip:0})}
}

// --- branches over the way ----------------------------------------------------------------------------------------------
function overhang({entries,later,mats},f){
  const s=later?1.18:1,crown=(c,reach,leaf)=>({c,reach,leaf,dense:.35,gap:.30})
  // Leaning tree left of the foot; one bough crosses above flight one.
  const stems=[],bough=(pts,env,n,foot)=>{const l=curve(pts,14);stems.push(()=>trunk(f,pts,{n:30,sides:foot==null?10:16,flare:foot==null?.1:.75,roots:6,knots:5,stubs:4,kind:'camphor',moss:later?.6:.2,ground:foot}));for(let i=5;i<=14;i++)for(let k=0;k<n;k++){const a=i*2.4+k*3.1,u=[Math.cos(a),f.R(-.1,.6),Math.sin(a)],m=Math.hypot(...u);f.grow(l[i],u.map(v=>v/m),f.R(.7,1.25)*s,.024,0,env)}}
  bough([[-6.9,-.2,30.2,.27],[-6.4,1.9,30,.21],[-5.2,3.9,29.4,.17],[-3.7,5.1,29.2,.11],[-2.5,5.5,29.4,.05],[-1.7,5.4,29.6,.022]],crown([-3.6,4.9,29.3],3,.5*s),2,.02)
  bough([[-5.9,2.7,29.8,.13],[-6.4,4.6,30.8,.09],[-5.6,6.4,31.6,.04]],crown([-5.8,5.4,31],2.2,.5*s),2)
  // East end of the forecourt, reaching over the wall behind the house.
  bough([[9.9,6.2,-2.4,.2],[9.5,7.7,-2,.15],[8.6,8.7,-1.4,.10],[7,9.2,-.9,.05],[5.9,9.1,-.5,.02]],crown([8,8.8,-1.4],2.4,.44*s),2)
  for(const s of stems)s()
  const card=new Mesher();card.leaf(0,0,0,0,Math.PI/2,1,1,{id:0,bend:.7,fold:.13,seg:2,cross:2,s0:.02,s1:.06,ao:.62})
  const all=[...f.sprays[0],...f.sprays[1]];for(const q of all)q.c=q.c.map((v,i)=>v*(later?[.55,.62,.8][i]:1.3));entries.push({near:spray('camphor'),far:card.geometry(),mat:mats.crown,plain:mats.plainCrown,items:all,swap:[8,12],weak:.9,reflect:false,name:'boughs'})
}



// --- 2026: pots along the lane and at the door ----------------------------------------------------------------------------
function pots({ctx,g,put,tone,r,R}){
  const clay=[0x7a4630,0x5d5a52,0x8a7f6a,0x39454a].map(c=>paint(c,.62,0,{finish:'plaster'})),soil=paint(0x15100b,.95)
  const pot=(x,y,z,s,kind,v=0,k=1)=>{
    const m=clay[r()*4|0],h=.30*s;mesh(ctx.root,new T.CylinderGeometry(.165*s,.12*s,h,14),m,x,y+h/2,z);mesh(ctx.root,new T.TorusGeometry(.165*s,.016*s,6,16),m,x,y+h,z,Math.PI/2);mesh(ctx.root,new T.CylinderGeometry(.15*s,.15*s,.02,12),soil,x,y+h-.02,z)
    put(kind,v,x,z,k,{y:y+h-.02,dip:0});ctx.obstacles.push([x-.16*s,z-.16*s,x+.16*s,z+.16*s,y,y+.9])}
  const y=area.lane.y
  for(const [x,z,s,k,v,q] of[[-8.3,15.36,1.15,'taro',1,.72],[-7.75,15.3,.8,'fern',0,.6],[-7.25,15.42,1,'ginger',0,.66],[-2.55,15.3,.9,'fern',1,.7],[-2.1,15.28,.7,'grass',1,.6],[2.25,15.34,1.1,'ginger',1,.7],[2.72,15.28,.75,'fern',1,.55],[6.5,15.3,1,'taro',0,.7],[7.0,15.27,.75,'grass',2,.55],[7.5,15.34,.95,'fern',0,.75],[8.4,21.25,1.1,'taro',2,.75],[-5.9,21.25,.9,'fern',0,.7],[-6.4,21.2,1.1,'shrub',0,.8],[3.4,21.24,.8,'grass',1,.6]])pot(x,y,z,s,k,v,q)
  for(const [x,z,s,k,v,q] of[[2.05,4.3,1.05,'nest',0,.62],[8.4,4.25,1.1,'taro',1,.7],[7.85,4.32,.8,'fern',0,.6],[-6.7,3.2,1.1,'ginger',0,.7],[-6.72,2.6,.85,'fern',1,.65],[-6.7,-2.5,1,'shrub',0,.8]])pot(x,area.court.y,z,s,k,v,q)
}

// --- 2126: inside and on the ruin -----------------------------------------------------------------------------------------
function ruin(env,f){
  const {ctx,g,put,tone,r,R}=env,y=house.floor
  // Two tree ferns through the open roof. From the lookout their crowns stand just under the horizon, against the sun.
  for(const [x,z,h] of[[6.75,6.1,3.65],[2.45,12.7,3.1]]){treeFern(env,f,x,y,z,h,.28);ctx.obstacles.push([x-.17,z-.17,x+.17,z+.17,y,y+2.2])
    for(let k=0;k<9;k++){const a=r()*tau,q=R(.25,.7);put(k%3?'fern':'moss',k%3?k%2:0,x+Math.cos(a)*q,z+Math.sin(a)*q,k%3?R(.4,.75):R(.1,.2),{y})}}
  for(const [x,z,h] of[[-9.2,2.4,2.0],[-11.4,-2.6,2.3],[-8.6,31.4,2.6],[7.3,31.8,2.2],[10.6,-6.5,1.4],[6.4,-15.9,1.7]])treeFern(env,f,x,ground(x,z),z,h,.35)
  // Fern gardens along the walls of the roofless room; the middle, the doors and the stair stay clear.
  const keep=(x,z)=>x>2.6&&x<4.8&&z<8.5||x>flight.x0-.6&&z>7&&z<13.4||x<2.6&&z>11||x>3.2&&x<7.2&&z>6.2&&z<13.4
  for(let i=0;i<420;i++){const x=R(1.7,8.8),z=R(4.8,14.75),e=Math.min(x-1.6,8.9-x,z-4.7,14.9-z);if(e>.55*r()+.12||keep(x,z))continue;const q=r();put(q<.5?'fern':q<.85?'grass':q<.93?'daisy':'taro',r()*2|0,x,z,R(.35,.8),{y})}
  // Creeping fig and hanging vines on the south face, clear of both windows.
  const open=x=>windows.south.some(w=>x>w.x0-.1&&x<w.x1+.1)||Math.abs(x)<1.25
  for(const [x0,y0,w,h] of[[8.2,3.3,.8,5],[4.7,3.3,1.2,3.2],[2.1,3.4,.5,2.6]])for(let k=0;k<w*h*9;k++){const t=Math.pow(r(),1.3),x=x0+R(-1,1)*w*(1-t*.6),v=y0+t*h;if(x>8.95||x<1.6||v>6.9&&open(x))continue;g.put('mat',0,place(x,v,15.05,0,R(.45,.85),undefined,0,R(-3,3)),tone(.62))}
  for(let i=0;i<26;i++){const x=R(1.7,8.9);if(open(x))continue;const v=1+i%2;g.put('trail',v,place(x,R(6.6,8.7),15.05,R(-.15,.15),R(.7,1),R(.6,.95)),tone(.8))}
  // Short curtain over the mouth of the passage.
  for(let i=0;i<24;i++){const x=R(-1.45,1.45);g.put(i%3?'pothos':'liana',i%2,place(x,6.12,15.06,r()*tau,R(.5,.8),R(.2,.42)+.35*smooth(.7,1.45,Math.abs(x))),tone())}
  for(let i=0;i<40;i++)g.put('fern',i%2,place(R(-14,-1.7),8.62,14.45+R(-.2,.2),r()*tau,R(.4,.8)),tone())
  // Ropes of old liana from the hillside to the broken eaves.
  for(const [a,b,sag] of[[[-2.6,8.7,12.2],[1.6,8.9,10.4],.35],[[9.2,8.6,6.2],[10.8,8.9,4.9],.3]]){const p=[];for(let i=0;i<=14;i++){const t=i/14;p.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t)-Math.sin(t*Math.PI)*sag,lerp(a[2],b[2],t),.026])}f.wood.tube(p,5,()=>[.8,.6,.4,0],{flute:.1});for(let i=0;i<12;i++){const q=p[2+(r()*11|0)];g.put('pothos',i%2,place(q[0],q[1],q[2],r()*tau,R(.6,.9),R(.2,.55)),tone())}}
}
// Vines that came in through the big window, if it was left open a hundred years ago. Separate, switchable objects.
function bridgeVines({ctx,mats}){
  const r=random(88),R=(a,b)=>a+(b-a)*r(),W=windows.big,fl=6.4,all=new T.Group(),wood=new Mesher(),leaf=new Mesher(),M=new T.Matrix4(),V=new T.Vector3(),N=new T.Vector3()
  const add=(kind,v,m,c)=>{const G=kind==='fern'?frond(v):plant(kind,v),a=G.attributes,o=leaf.count;for(let i=0;i<a.position.count;i++){V.fromBufferAttribute(a.position,i).applyMatrix4(m);N.fromBufferAttribute(a.normal,i).transformDirection(m);leaf.v(V.x,V.y,V.z,N.x,N.y,N.z,a.uv.getX(i),a.uv.getY(i),a.tint.getX(i)*c,a.tint.getY(i)*c,a.tint.getZ(i)*c*.85,a.tint.getW(i))}for(const i of G.index.array)leaf.i.push(o+i)}
  // Stems: over the sill at both sides, along wall and ceiling, down to the floor in front of the window.
  const paths=[
    [[-1.35,5.2,15.25],[-1.0,6.7,15.2],[-.92,7.06,15],[-1.0,7.0,14.75],[-1.22,7.6,14.5],[-1.33,8.3,13.9],[-1.34,8.6,13],[-1.33,8.45,12]],
    [[1.2,5.4,15.2],[1.02,6.8,15.18],[.95,7.05,14.98],[1.05,6.75,14.78],[1.2,6.46,14.6],[1.28,6.44,14.1],[1.3,6.43,13.3]],
    [[-.9,7.05,15.05],[-.95,8.1,14.95],[-.8,8.53,14.86],[-.2,8.62,14.8],[.5,8.58,14.82],[1.0,8.5,14.86],[1.24,8.1,14.8],[1.3,7.4,14.7]],
    [[-1.0,7.02,14.8],[-1.15,6.6,14.7],[-1.25,6.44,14.4],[-1.3,6.43,13.8],[-1.28,6.42,13.1]]]
  paths.forEach((p,k)=>{const c=curve(p.map((q,i)=>[...q,lerp(.026,.009,i/(p.length-1))]),36);wood.tube(c,5,()=>[.75,.5,.5,0],{flute:.12,phase:k});wood.tube(c.map((q,i)=>[q[0]+.03*Math.sin(i*.9),q[1]+.03*Math.cos(i*.9),q[2]+.02*Math.sin(i*1.3),q[3]*.55]),4,()=>[.85,.5,.7,0],{flute:0})
    c.forEach((q,i)=>{if(i<3||q[1]>7.1&&q[1]<8.45&&Math.abs(q[0])<.7)return;const n=q[1]>8.3?2:1;for(let j=0;j<n;j++)if(r()<.62)add('pothos',i%3,place(q[0],q[1]+.03,q[2],r()*tau,R(.7,1),q[1]>8.3?R(.12,.42):Math.min(R(.12,.4),Math.max(.06,q[1]-fl))),R(.8,1.15))})})
  for(let i=0;i<9;i++)add('fern',i%2,place(i%2?R(1.05,1.35):R(-1.38,-1.1),fl,R(13.2,14.8),r()*tau,R(.28,.5)),R(.85,1.1))
  for(const [G,m] of[[wood,mats.vine],[leaf,mats.leaf]]){const o=new T.Mesh(G.geometry(),m);o.castShadow=o.receiveShadow=true;o.userData.dynamic=true;o.userData.noReflect=true;all.add(o)}
  all.visible=deeds.has('window');ctx.scene.add(all)
  deeds.on(k=>{if(k==='window'){all.visible=true;const s=ctx.scene.userData.sun;if(s)s.shadow.needsUpdate=true}})
}
