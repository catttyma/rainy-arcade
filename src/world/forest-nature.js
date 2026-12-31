// OWNER: forest-living. The wood of the firefly halt: cedars, ferns, moss, seedlings. Same dice in both years; in 2126 the wood is taller and closer.
import * as T from 'three/webgpu'
import {random} from '../kit.js'
import {sapling} from './forest-plan.js'
import {brook,brookAt} from './forest-brook.js'
import {growth,height,soil,underRoof} from './forest-terrain-hill.js'
import * as cedar from './forest-nature-cedar.js'
import {oldCedar,youngCedar} from './forest-nature-giant.js'
import {loadCarved} from './carve-load.js'
import {edge} from './forest-terrain-hill.js'
import {dress,footed,loadWood,occluded,stand} from './forest-carve.js'
import {gripping} from './forest-grip.js'
import {clip,lerp,Mesher,noise,scatter,smooth,tau,white} from './nature-parts.js'
import {createForest,place} from './nature-tree.js'
import {plant,plantNear} from './nature-plants.js'
import {carpet,mossAt,wayX} from './forest-nature-carpet.js'
import {lod,turn} from './plants-lod.js'
import {fernStem} from './plants-wood.js'

const wooden=await loadWood(['forest-foot0','forest-foot1','forest-foot2','forest-lfoot1','forest-fallen'])
const face=Object.values(await loadCarved(['forest-face0','forest-face1','forest-face2'])) // the rock behind the trail: roots creep over it
export const moonWay={x:-1,z:15,az:-.2} // from the yard the moon stands over this gap between the trees
const box=(x,z,x0,x1,z0,z1)=>Math.max(x0-x,x-x1,z0-z,z-z1) // metres outside a rectangle
// Metres to the nearest ground one walks on, and where nothing may grow tall.
export const walk=(x,z)=>Math.min(box(x,z,-9,9,7,19),box(x,z,-19,19,-1.6,7),box(x,z,-12,12,-9.5,-6.4),box(x,z,-3,13,-18.5,-14.3))
const clear=(x,z)=>Math.min(box(x,z,-14.4,14.4,-5.4,19.6),box(x,z,-34,34,-2.6,4.4),box(x,z,-12.4,12.4,-10.2,-6),box(x,z,-3.6,13.6,-19,-13.6),box(x,z,5.6,7.8,-14.5,-9.4))

export async function build(ctx){
  const t0=performance.now(),marks=[],mark=n=>marks.push(n+' '+(performance.now()-t0|0)),{now,later}=ctx,r=random(2311),R=(a,b)=>a+(b-a)*r(),wood=new Mesher(),boughs=[],bins=new Map(),deep=later?.92:1.15
  ctx.update(()=>{cedar.feet.value=ctx.shared.walker?.y??ctx.camera.position.y-1.62})
  const green=(k=1)=>{const l=R(.74,1.2)*k*deep;return[l*(later?R(.72,1.08):R(.86,1.1)),l,l*(later?R(.9,1.4):R(.8,1))]}
  const put=(kind,v,x,y,z,s,{c,ry=r()*tau,sy=s,rx=0,rz=0}={})=>{const k=kind+'/'+v;if(!bins.has(k))bins.set(k,[]);bins.get(k).push({m:place(x,y,z,ry,s,sy,rx,rz),c:c||green(),a:[0,1,0]})}
  // One bough: root point, direction round the stem, length, how much it rises.
  const E=new T.Euler(0,0,0,'YXZ'),Q=new T.Quaternion(),bough=(p,yaw,L,rise,k=1)=>{E.set(R(-.25,.25),-yaw,Math.atan(rise));boughs.push({v:boughs.length%3,m:new T.Matrix4().compose(new T.Vector3(p[0],p[1],p[2]),Q.setFromEuler(E),new T.Vector3(L,L,L)),c:green(k),a:[Math.cos(yaw)*.5,.8,Math.sin(yaw)*.5]})}
  const env={timber:[],ctx,now,later,r,R,wood,bough,put,green,soil,boughs}

  cedar.cedarLeaves();mark('leaves');cedar.cedarBark();mark('bark');forest(env);mark('forest');oldCedar(env);if(later)youngCedar(env);else put('seed',0,sapling.x,.9,sapling.z,.2)
  const f=createForest(91,'camphor');treeFerns(env,f);mark('ferns');floor(env);log(env);mark('floor')
  for(const [x,y,z,kind,s] of growth(now))put(kind==='seedling'?'seed':kind,kind==='fern'?r()*2|0:0,x,y,z,kind==='moss'?s*.3:kind==='seedling'?s*.9:s,kind==='moss'?{sy:s*.12}:{})

  // --- draws
  const mw=cedar.cedarWood(ctx),mc=cedar.cedarMaterial(ctx),mh=cedar.herbMaterial(ctx),mp=cedar.herbMaterial(ctx,false),entries=[];mark('mats')
  for(const [g,m] of[[wood,mw],[f.wood,cedar.stemMaterial(ctx)]])if(g.count){const o=new T.Mesh(g.geometry(),m);o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false;ctx.scene.add(o)}
  stand(ctx,env.timber,'timber')
  env.feet.forEach((l,v)=>{const g=v>2?footed(wooden['forest-lfoot1'],1):footed(wooden['forest-foot'+v],v);for(const q of l)stand(ctx,g.clone().applyMatrix4(q.m),'foot')}) // into the two meshes of all carved wood
  for(const [list,geo,cast] of env.stems)scatter(ctx.scene,geo,mw,list,{cast,reflect:cast,name:'trunk'})
  for(const [list,geo,cast] of env.crowns)scatter(ctx.scene,geo,mc,list,{cast,receive:cast,reflect:false,name:'crown'})
  mark('trees');for(let v=0;v<3;v++)entries.push({near:cedar.bough(v,true),far:cedar.bough(v,false),mat:mc,items:boughs.filter(b=>b.v===v),swap:[7,10.5],weak:.7,reflect:false,name:'bough'+v,pad:2})
  mark('boughs');for(const [k,items] of bins){const [kind,v]=k.split('/');if(kind==='seed'){entries.push({far:cedar.seedling(),mat:mc,items,reach:[12,40],cast:false,reflect:false,name:k,pad:1});continue}
    const near=plantNear(kind,+v),tt=mark(k),small=/grass|moss|litter/.test(kind);entries.push({near,far:kind==='moss'?mound(+v):plant(kind,+v),mat:mh,plain:near?mp:null,items,cast:!small,reflect:false,reach:{grass:[8,34],moss:[9,34],litter:[8,26],fern:[14,64],shrub:[24,70]}[kind],swap:turn(kind),weak:.65,name:k,pad:1})}
  mark('shapes');if(later)carpet(ctx);lod(ctx,entries);mark('lod')
  if(location.search.includes('natdebug'))console.warn(`forest-nature ${ctx.era} ${marks.join(', ')} ms; boughs ${boughs.length}, wood ${wood.i.length/3|0}, `+[...bins].map(([k,l])=>k+':'+l.length).join(' '))
}

// A cushion of moss: several soft humps grown together, its rim sinking into the earth and darkening there.
function mound(v){
  const m=new Mesher(),n=20,K=6,hump=[[.06,-.04,.40,.44]];for(let i=0;i<5;i++){const a=i*1.257+v*.7+Math.sin(i*3+v)*.3,q=.50+.12*Math.sin(i*5.1+v*2);hump.push([Math.cos(a)*q,Math.sin(a)*q,.27+.07*Math.sin(i*2.3+v),.40+.15*Math.sin(i*1.7+v*3)])}
  const H=(x,z)=>{let h=0;for(const [a,b,r,k] of hump){const d=((x-a)**2+(z-b)**2)/(r*r);h=Math.hypot(h,k*Math.exp(-d*1.1))}const r=Math.hypot(x,z);return h*smooth(1.02,.45,r)-.22*smooth(.7,1,r)+.05*(noise(x*5+v*9,z*5)-.5)}
  const P=(j,i)=>{const a=i%n/n*tau,q=j/K*(1+.16*(noise(Math.cos(a)*1.7+v*5+9,Math.sin(a)*1.7+9)-.5));return[Math.cos(a)*q,Math.sin(a)*q]}
  for(let j=0;j<=K;j++)for(let i=0;i<=n;i++){const [x,z]=P(j,i),e=.03,h=H(x,z),X=(H(x-e,z)-H(x+e,z))/(2*e),Z=(H(x,z-e)-H(x,z+e))/(2*e),l=Math.hypot(X,1,Z),t=noise(x*3.1+v*4,z*3.1+7),k=(.25+1.1*t+.5*noise(x*9+v,z*9+3))*(.35+1.3*Math.max(0,h)),q=smooth(.62,1,j/K)
    m.v(x,h,z,X/l,1/l,Z/l,white[0],white[1],lerp(.090*k,.020,q),lerp(.125*k,.022,q),lerp(.022*k,.009,q),0);if(j&&i){const A=(j-1)*(n+1)+i-1,B=A+n+1;m.i.push(A,A+1,B,A+1,B+1,B)}}
  return m.geometry()
}
// --- the cedars -------------------------------------------------------------------------------------------------------
function forest(env){
  const {ctx,later,bough,put}=env,r=random(5077),R=(a,b)=>a+(b-a)*r(),trees=[],near=[[],[],[]],feet=[[],[],[],[]],far=[[],[]],full=[[],[],[],[]],light=[[],[],[],[]]
  for(let i=0;i<9000&&trees.length<330;i++){
    const k=Math.pow(r(),.75),x=(r()<.5?-1:1)*k*60,z=lerp(-60,50,r()),d=clear(x,z);if(d<R(.5,1.2)||brookAt(x,z).d<1.7)continue
    // The moon and the low sun of 2126 (from the south-west) each keep a gap; in the south the wood stands open.
    const az=Math.atan2(x-moonWay.x,moonWay.z-z),far_=Math.hypot(x-moonWay.x,z-moonWay.z);if(z<-19&&Math.abs(az-moonWay.az)<.085+2/far_)continue
    if(z>17&&(noise(x*.09+4,z*.09)<.5||Math.abs(x+z*.68-5)<5))continue
    const s=R(.72,1.32)*(Math.hypot(x,z+4)<30?1:1.05),gap=2.5+s*1.4;if(trees.some(t=>(t.x-x)**2+(t.z-z)**2<gap*gap))continue
    trees.push({x,z,s,v:r()*4|0,q:r(),near:walk(x,z)})
  }
  for(const t of trees){
    const y=soil(t.x,t.z)-.08,w=t.s*(later?1.2:1),h=t.s**.5*lerp(.82,1.05,t.q)*(later?1.06:1),k=lerp(.8,1.15,t.q)*(later?1:1.1),c=[k*.95,k,k*.95]
    let ry=t.q*tau,hang=0;if(t.near<5){const m=wooden['forest-foot'+t.v%3];let best=1e9;for(let k=0;k<12;k++){const a=t.q*tau+k/12*tau,c=Math.cos(a),e=Math.sin(a);let worst=0;for(let i=0;i<m.n;i+=2){const X=m.pos[i*3],Y=m.pos[i*3+1],Z=m.pos[i*3+2];if(Y>-.25||X*X+Z*Z<.5)continue;worst=Math.max(worst,y+Y*h-soil(t.x+(X*c+Z*e)*w,t.z+(Z*c-X*e)*w))}if(worst<best-.02){best=worst;ry=a}}hang=best}
    const m=place(t.x,y,t.z,ry,w,h),n=t.near<17,cliff=hang>.3&&t.z<edge.rock&&t.z>edge.rock-2.4;if(cliff)env.timber.push(gripping(wooden['forest-foot'+t.v%3],t.v%3,m,edge.rock,face));else(t.near<5?feet[t.near<2.4?t.v%3:3]:n?near[t.v%3]:far[t.v%2]).push({m,c:[1,1,1]})
    const m2=place(t.x,y,t.z,(t.q-.5)*.7,lerp(.85,1.1,t.q)*(later?1.1:1),h);(t.near<26?full:light)[t.v].push({m:m2,c})
    if(Math.abs(t.x)<21&&t.z>-21&&t.z<19)ctx.solid(t.x,y+5,t.z,.8*w,11,.8*w)
    if(t.near<11){ // boughs left from the time when more light reached down here
      const nb=t.q<.25?1:2+(t.v%3);for(let i=0;i<nb;i++){const a=t.q*40+i*2.2,H=R(4.2,9.5);bough([t.x+Math.cos(a)*.4*w,y+H,t.z+Math.sin(a)*.4*w],a,R(1.5,2.9),R(-.12,.2),.95)}}
    if(t.near<13)for(let i=0;i<7;i++){const a=i*.9+t.q*9,e=.55*w*R(.8,1.7),x=t.x+Math.cos(a)*e,z=t.z+Math.sin(a)*e,moss=i%2;put(moss?'moss':'fern',moss?0:i%4>>1,x,soil(x,z)-.02,z,moss?R(.10,.22):R(.4,.8))}
  }
  // Young cedars where light falls: whole little trees of real boughs.
  for(const [x,z,H] of[[-10.7,8.4,3.2],[11.6,13.6,4.4],[-13.4,-7.8,3.6],[14.2,-9.6,4.2],[-5.4,-12.3,2.8],[10.6,18.6,2.6],[-8.2,20.6,4.6],[15.8,4.9,2.4],[14.8,-14.2,3.4],[-5.5,-17,4.2]]){
    const y=soil(x,z),k=later?1.7:1,h=H*k,b=env.wood,n=later?30:22;if(later&&walk(x,z)<1&&h>5)continue;b.tube([[x,y-.2,z,.02*h],[x+.03*h*.3,y+h*.5,z,.012*h],[x,y+h*.98,z,.004]],7,t=>[.8,.4*(1-t),.9,0],{flute:.05})
    for(let i=0;i<n;i++){const t=(i+.4)/n;bough([x,y+h*lerp(.12,.95,t),z],i*2.4+R(-.3,.3),h*lerp(.36,.09,t)*R(.85,1.15),lerp(.02,.8,t*t),1.08)}}
  env.stems=[...near.map((l,v)=>[l,cedar.trunk(v,true),true]),...far.map((l,v)=>[l,cedar.trunk(v,false),false])]
  env.crowns=[...full.map((l,v)=>[l,cedar.crown(v,true),true]),...light.map((l,v)=>[l,cedar.crown(v,false),false])]
  env.trees=trees;env.feet=feet
}
// Tree ferns lean over the brook and stand on the banks.
function treeFerns({later,R,r,put,green},f){
  const list=[[-15.1,4.9,1.5],[-13.1,8.3,2.2],[-9.9,15.8,1.7],[-13.3,13.4,2.4],[-15.4,-3.4,2.1],[-10.6,-3.3,1.3],[9.4,-4.1,1.2],[12.9,-11.2,1.9],[-3.9,-13.2,1.6],[10.2,17.4,1.6]];if(later)list.push([-12.6,17.2,2.6],[3.2,-4.3,1],[-5.6,-4,1.1],[12.4,9,2],[-19,6,2.4],[17,-5,2.2])
  for(const [x,z,H] of list){const y=soil(x,z),h=H*(later?1.35:1),a=r()*tau,lean=.18*h,p=[];for(let i=0;i<=12;i++){const t=i/12;p.push([x+Math.cos(a)*lean*t*t,y-.15+t*(h+.15),z+Math.sin(a)*lean*t*t,lerp(.14,.07,Math.sqrt(t))*(1+.12*(i%2))])}
    fernStem(f,p,.35);const e=p[12],s=R(.72,.95);put('crown',0,e[0],e[1]-.03,e[2],s);for(let k=0;k<3;k++)put('fern',1,e[0],e[1]-R(.15,.4),e[2],R(.5,.75),{rx:Math.PI*.86,c:[.5,.33,.18]})}
}
// --- what covers the ground ----------------------------------------------------------------------------------------------
function floor({later,r,R,put,green}){
  const bare=(x,z)=>walk(x,z)<.12||underRoof(x,z)||x>-3.2&&x<13.2&&z<-14.2&&z>-18.6
  const any=(kind,x,z,s,o)=>put(kind,kind==='grass'?r()*2|0:kind==='fern'?r()*2|0:0,x,soil(x,z)-.03*s,z,s,o)
  // Carpet: thick beside the paths, where the eye is near; ferns by the damp hollows.
  const n=later?2500:1900;for(let i=0;i<n;i++){
    const x=R(-26,26),z=R(-26,30);if(bare(x,z)||brookAt(x,z).d<.55)continue;const w=walk(x,z);if(w>5&&r()<.45)continue
    const damp=noise(x*.23+3,z*.23+8)+.25*smooth(4,1,brookAt(x,z).d),q=r()
    if(q<.46*smooth(.25,.6,damp)+.12)any('fern',x,z,R(.5,1.05)*(later?1.2:1));else if(q<.62)any('moss',x,z,R(.10,.26),{sy:R(.05,.13)});else if(q<.80)any('grass',x,z,R(.3,.62));else if(q<.83)any('shrub',x,z,R(.6,1.15));else if(q<.9)any('seed',x,z,R(.16,.5));else if(q<.93&&damp>.6)any('nest',x,z,R(.6,.95))
  }
  // Further up the slopes: only what still shows between the trunks.
  for(let i=0;i<1100;i++){const x=R(-58,58),z=R(-52,46);if(Math.abs(x)<25&&z>-25&&z<29||brookAt(x,z).d<1)continue;if(r()<.7)any('fern',x,z,R(1,1.9),{c:green(.7)});else any('shrub',x,z,R(1.2,2.3),{c:green(.6)})}
  // Banks: beside the platform steps, north of the line and along the trail.
  for(const [x0,x1,z0,z1,m] of[[-14,-2.1,7.1,8.35,70],[2.1,3.8,7.1,8.35,16],[-15,15,-6.2,-1.9,later?230:170],[-12,5.8,-10.8,-9.7,60],[7.6,12.5,-10.8,-9.7,18],[-9.7,-9.1,9.8,19,34],[9.1,9.8,12,19,30],[-9.1,-7.75,-6.2,-1.8,0]])for(let i=0;i<m;i++){const x=R(x0,x1),z=R(z0,z1),q=r();if(underRoof(x,z)||x>-9.5&&x<-7.5&&z<-1.5&&z>-6.6||x>5.7&&x<7.7&&z<-9.4)continue;any(q<.55?'fern':q<.8?'moss':q<.93?'grass':'seed',x,z,q<.55?R(.45,.95):q<.8?R(.08,.2):R(.25,.6),q>=.55&&q<.8?{sy:R(.04,.1)}:{})}
  // Water's edge.
  for(let i=0;i<230;i++){const k=R(0,brook.length-1),j=k|0,t=k-j,a=brook[j],b=brook[j+1],l=Math.hypot(b[0]-a[0],b[2]-a[2])||1,e=(r()<.5?-1:1)*R(.72,1.5),x=lerp(a[0],b[0],t)+(b[2]-a[2])/l*e,z=lerp(a[2],b[2],t)-(b[0]-a[0])/l*e,q=r();if(bare(x,z))continue;any(q<.5?'fern':q<.72?'moss':q<.8?'taro':'grass',x,z,q<.5?R(.5,.95):q<.72?R(.1,.24):R(.45,.75))}
  if(later){ // the yard: low things on the moss, thickest at its rim; the walking line stays open
    const own=random(88),Q=(a,b)=>a+(b-a)*own();for(let i=0;i<1900;i++){const x=Q(-9.2,9.2),z=Q(8.7,19.4),q=own(),e=Math.abs(x-wayX(z));if(e<.95||underRoof(x,z)||x>-2.6&&x<2.6&&z<10.6)continue;const m=mossAt(x,z),rim=smooth(1.2,6,e);if(own()>.14+.42*m+.36*rim)continue
      any(q<.44?'grass':q<.44+.07+.15*rim?'fern':q<.80?'seed':q<.95?'moss':'daisy',x,z,q<.44?Q(.16,.34+.22*rim):q<.44+.07+.15*rim?Q(.24,.62):q<.80?Q(.09,.2+.3*rim):q<.95?Q(.06,.15):Q(.25,.45),q>=.8&&q<.95?{sy:Q(.03,.07)}:{})}
    for(let i=0;i<90;i++){const x=Q(-12,12),up=own()<.5,z=up?-9.5+Q(0,.7):-6.4-Q(0,.5);if(Math.abs(x+8.5)<1.1||Math.abs(x-6.7)<1)continue;any(own()<.55?'fern':'grass',x,z,Q(.3,.7))}
  }
}
// A fallen giant beside the brook, with a row of seedlings on its back.
function log({timber,put,R,later}){
  const a=[-16.2,20.4],b=[-10.3,16.4],n=10,p=[];for(let i=0;i<=n;i++){const t=i/n,x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t);p.push([x,lerp(soil(...a),soil(...b),t)+.22+.05*Math.sin(t*5),z,lerp(.5,.36,t)*(1+.05*Math.sin(i*2))])}
  // Carved in Blender: broken off, the heart rotted out at the thick end.
  const d=new T.Vector3(b[0]-a[0],soil(...b)-soil(...a),b[1]-a[1]),L=d.length(),at=new T.Matrix4().compose(new T.Vector3(p[0][0],p[0][1],p[0][2]),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),new T.Vector3(1,L/7.1,1))
  timber.push(dress(wooden['forest-fallen'],(x,y,z,i,m)=>[occluded(m,i),clip(.8-m.bare[i]*.3-(1-m.wide[i])*.3),.6],at))
  for(let i=0;i<30;i++){const t=R(.05,.95),q=p[Math.round(t*n)],x=lerp(a[0],b[0],t)+R(-.15,.15),z=lerp(a[1],b[1],t)+R(-.15,.15);put(i%3===0?'seed':i%3===1?'moss':'fern',0,x,q[1]+q[3]*.92,z,i%3===0?R(.25,later?1.4:.6):i%3===1?R(.10,.2):R(.3,.6))}
}
