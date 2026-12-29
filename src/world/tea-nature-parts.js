// Plants of the hill: materials that bend aside at any height, silvergrass, broadleaf trees, and the garden that sorts plants into draws.
import * as T from 'three/webgpu'
import {attribute,floor,fract,normalLocal,positionLocal,sin,step,uniform,uv,vec3} from 'three/tsl'
import {partLeaves} from '../engine/walker.js'
import {seconds} from '../engine/shared.js'
import {gustAt,windDir} from '../engine/wind.js'
import {random} from '../kit.js'
import {Mesher,barkMaterial,cell,leafMaterial,lerp,stir,tau,white} from './nature-parts.js'
import {aim,place} from './nature-tree.js'
import * as herbs from './nature-plants.js'
import {lod,stretch,turn} from './plants-lod.js'
import {teaBush,treeNear,woodNear} from './plants-wood.js'
import {finish} from './tea-vista.js'

export {place,tau,lerp}
export const feet=uniform(0)
// The common wind bends a plant away from it, and each part swings a little about that lean. w: flexibility in metres, 0 at the root.
export const breeze=(p,w,k=1)=>{
  const g=gustAt(p).toVar(),b=sin(seconds.mul(1.1).add(p.x.mul(1.1)).add(p.y.mul(.7)).add(p.z.mul(.9))),c=sin(seconds.mul(.8).add(p.x.mul(.6)).sub(p.z.mul(.8)))
  return vec3(g.mul(windDir[0]).add(b.mul(g).mul(.3)),b.mul(g).mul(-.14),g.mul(windDir[1]).add(c.mul(g).mul(.34))).mul(w).mul(k*1.05)
}
// The whole part of the weight is only the number of the leaf (see nature-parts.js): taken as metres it tears leaves off their twigs.
const bends=(m,wind,crown=false)=>{const p=positionLocal,w=attribute('tint','vec4').a;m.positionNode=p.add(breeze(p,fract(w),wind)).add(crown===null?0:stir(p,w,wind<.2?.8:1,crown)).add(partLeaves(vec3(p.x,p.y.sub(feet),p.z),fract(w)));return m}
export function materials(ctx){
  const wet=ctx.now,wind=wet?.19:.25
  return{leaf:bends(leafMaterial(ctx,{wet}),wind),plain:bends(leafMaterial(ctx,{wet,detail:false}),wind),plainCrown:bends(leafMaterial(ctx,{wet,canopy:true,detail:false}),wind,true),crown:bends(leafMaterial(ctx,{wet,canopy:true}),wind,true),far:(()=>{const m=bends(leafMaterial(ctx,{wet,canopy:true,detail:false}),wind,true);finish(m,ctx.era);return m})(),bark:barkMaterial(ctx,{wet}),
    vine:(()=>{const m=barkMaterial(ctx,{wet,sways:true});return bends(m,wind,null)})()}
}

const made=new Map(),keep=(k,f)=>{if(!made.has(k)){const m=new Mesher(),r=random(k.length*77+k.charCodeAt(k.length-1)*13);f(m,r,(a,b)=>a+(b-a)*r());const g=m.geometry();if(m.away)g.setAttribute('away',new T.Float32BufferAttribute(m.away,3));made.set(k,g)}return made.get(k)}
// Flat strip with colour from a to b; the sway weight grows towards the tip.
function strip(m,x,y,z,yaw,pitch,len,w,bend,n,a,b,s0,s1,way){
  const cy=Math.cos(yaw),sy=Math.sin(yaw),o=m.count;let q=pitch
  for(let j=0;j<=n;j++){const t=j/n,e=w*.5*(j===n?.08:Math.min(1,.45+t*2.2)*(1-t*t*.55));if(j){x+=Math.cos(q)*cy*len/n;y+=Math.sin(q)*len/n;z+=Math.cos(q)*sy*len/n;q-=bend/n*(.45+t*1.1)}way?.push([x,y,z,q])
    const nx=-Math.sin(q)*cy,ny=Math.cos(q),nz=-Math.sin(q)*sy
    for(const k of[-1,1])m.v(x-sy*e*k,y,z+cy*e*k,nx+(-sy*k)*.35,ny,nz+cy*k*.35,white[0],white[1],lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t),lerp(s0,s1,t*t))
    if(j){const c=o+j*2-2;m.i.push(c,c+1,c+2,c+1,c+3,c+2)}}
}
// Tall and light, silvergrass answers a gust a quarter more than the plants on the ground.
const supple=g=>{const a=g.attributes.tint.array;if(!g.supple)for(let i=3;i<a.length;i+=4)a[i]*=1.25;g.supple=true;return g}
// Silvergrass, about 1.7 m: v 0,1 in plume, 2 leaves only, 3 light version for the slopes.
export const silver=v=>supple(keep('silver'+v,(m,r,R)=>{
  const far=v===3,n=far?13:26
  for(let i=0;i<n;i++){const a=r()*tau,q=Math.sqrt(r())*(far?.32:.2),k=R(.7,1.15),dry=r()<.16,L=R(.8,1.75),top=dry?[.62,.50,.26]:[.30*k,.44*k,.11*k]
    strip(m,Math.cos(a)*q,-.03,Math.sin(a)*q,a+R(-.6,.6),R(1.05,1.5),L,(far?.05:.026)*R(.8,1.2),R(1.0,2.1),far?2:4,dry?[.26,.20,.09]:[.07*k,.12*k,.03*k],top,0,.16)}
  if(v===2)return
  for(let i=0;i<(far?3:5);i++){const a=r()*tau,q=r()*.12,way=[],H=R(1.45,2.05);strip(m,Math.cos(a)*q,0,Math.sin(a)*q,a,R(1.32,1.52),H,far?.018:.009,R(.15,.5),4,[.16,.2,.07],[.42,.34,.16],0,.15,way)
    const [x,y,z]=way[4],f=way[4][3];for(let j=0;j<(far?4:8);j++){const s=j/(far?4:8),h=R(.82,1.1);strip(m,x-Math.cos(a)*Math.cos(f)*s*.17,y-.17*s,z-Math.sin(a)*Math.cos(f)*s*.17,a+R(-.75,.75),1.35-R(0,.45),.36*h,(far?.06:.036),R(.9,1.7),2,[.60,.44,.33],[1.02,.90,.76],.14,.21)}}
}))
// The same clump for the eye close by: narrow folded blades with a pale midrib, and plumes of many thin drooping threads.
// It throws the same dice as `silver`, so that blades and plumes stand where they stood; `q` adds what is new.
const silverNear=v=>supple(keep('silver'+v+'near',(m,_,__,r=random(('silver'+v).length*77+('silver'+v).charCodeAt(6)*13),R=(a,b)=>a+(b-a)*r())=>{
  const q=random(17+v),Q=(a,b)=>a+(b-a)*q(),blade=(x,z,y,e,L,w,b,dry,k)=>{const top=dry?[.62,.50,.26]:[.30*k,.44*k,.11*k],low=dry?[.26,.20,.09]:[.07*k,.12*k,.03*k]
    for(const s of[-1,1])strip(m,x-Math.sin(y)*s*w*.23,-.03,z+Math.cos(y)*s*w*.23,y,e,L,w*.52,b,5,low.map(c=>c*(s>0?1.12:.9)),top.map(c=>c*(s>0?1.08:.92)),0,.16)}
  for(let i=0;i<26;i++){const a=r()*tau,o=Math.sqrt(r())*.2,k=R(.7,1.15),dry=r()<.16,L=R(.8,1.75),y=a+R(-.6,.6),e=R(1.05,1.5),w=.026*R(.8,1.2),b=R(1.0,2.1);blade(Math.cos(a)*o,Math.sin(a)*o,y,e,L,w,b,dry,k)
    if(i%2)blade(Math.cos(a)*o*.7,Math.sin(a)*o*.7,y+Q(-1,1),Q(1.15,1.5),L*Q(.45,.8),w*.6,b*Q(.7,1.2),q()<.3,k)}
  if(v===2)return
  for(let i=0;i<5;i++){const a=r()*tau,o=r()*.12,way=[],H=R(1.45,2.05),e=R(1.32,1.52),b=R(.15,.5);strip(m,Math.cos(a)*o,0,Math.sin(a)*o,a,e,H,.007,b,4,[.16,.2,.07],[.42,.34,.16],0,.15,way)
    const [x,y,z,f]=way[4],pale=Q(.9,1.1),side=Q(-1,1);for(let j=0;j<8;j++){R(0,1);R(0,1);R(0,1);R(0,1)}
    for(let j=0;j<22;j++){const s=j/22,d=s*.24;strip(m,x-Math.cos(a)*Math.cos(f)*d,y-Math.sin(f)*d,z-Math.sin(a)*Math.cos(f)*d,a+side*.3+Q(-.95,.95),1.42-Q(0,.45)-s*.2,Q(.26,.4)*(1.08-s*.35),Q(.010,.017),Q(.9,1.9),3,[.60,.44,.33].map(c=>c*pale),[1.02,.90,.76].map(c=>c*pale*Q(.88,1.1)),.14,.21)}}
}))
// Broadleaf tree, unit radius of the crown about 1.5, foot at the origin. Leaf cards face outwards from the crown.
const built={}
export const tree=v=>keep('tree'+v,(m,r,R)=>{
  const H=[2.6,3.4,2.2][v],away=m.away=[],lobes=Array.from({length:5+v},(_,i)=>[Math.cos(i*2.4+v)*R(.3,.95),H+R(-.55,.7),Math.sin(i*2.4+v)*R(.3,.95),R(.6,.95)]);built[v]=[H,lobes]
  const M=new T.Matrix4(),V=new T.Vector3(),N=new T.Vector3()
  const card=new Mesher();card.leaf(0,0,0,0,Math.PI/2,1,1,{id:v===1?cell.banyan2:cell.banyan,bend:.7,fold:0,seg:2,cross:1,s0:.02,s1:.05,ao:.62})
  for(const [x,y,z,R0] of lobes)for(let i=0;i<13;i++){const a=i*2.4+R(-.3,.3),e=lerp(1,-.55,(i+.5)/13),c=Math.sqrt(1-e*e),d=[Math.cos(a)*c,e,Math.sin(a)*c],p=[x+d[0]*R0*.62,y+d[1]*R0*.5,z+d[2]*R0*.62],s=R0*R(.75,1.05),o=m.count,sh=lerp(.55,1.1,(e+.6)/1.6)*R(.85,1.15)
    M.copy(aim(...p,d[0]+R(-.6,.6),d[1]*.6+.35,d[2]+R(-.6,.6),R(-1.3,1.3),s,s))
    for(let k=0;k<card.count;k++){V.fromArray(card.p,k*3).applyMatrix4(M);N.fromArray(card.n,k*3).transformDirection(M);m.v(V.x,V.y,V.z,N.x,N.y,N.z,card.u[k*2],card.u[k*2+1],card.t[k*4]*sh,card.t[k*4+1]*sh,card.t[k*4+2]*sh,card.t[k*4+3]);away.push(d[0],d[1]+.25,d[2])}
    for(const q of card.i)m.i.push(o+q)}
  const b=m.count;m.tube([[0,-.4,0,.12],[.06,H*.4,.03,.085],[0,H,0,.04]],5,()=>[.10,.075,.05,0],{flute:0,solid:true});for(let i=b;i<m.count;i++)away.push(0,.2,0)})
// Fern frond built from real leaflets, so that it reads as a fern at any distance. fine: two triangles per leaflet.
function feather(m,x,y,z,yaw,pitch,len,wid,bend,pairs,c,s1,fine){
  const cy=Math.cos(yaw),sy=Math.sin(yaw),h=len/(pairs+1);let q=pitch
  const V=(a,b,d,n,k,w)=>m.v(a,b,d,n[0],n[1],n[2],white[0],white[1],c[0]*k*(1+.25*(k-1)),c[1]*k,c[2]*k*(1.2-.35*k),w)
  for(let i=0;i<=pairs;i++){
    const t=i/pairs,fx=Math.cos(q)*cy,fy=Math.sin(q),fz=Math.cos(q)*sy,n=[-Math.sin(q)*cy,Math.cos(q),-Math.sin(q)*sy],w=s1*t*t,k=lerp(.55,1.12,t)
    const L=wid*.5*Math.pow(Math.sin(Math.PI*Math.min(1,.16+t*.84)),.8)*(1-t*.3)+.012*len,b=h*.78
    for(const e of[-1,1]){const rx=-sy*e,rz=cy*e,nn=[n[0]-rx*.35,n[1],n[2]-rz*.35],tip=[x+rx*L+fx*L*.34-n[0]*L*.16,y+fy*L*.34-n[1]*L*.20,z+rz*L+fz*L*.34-n[2]*L*.16]
      const o=V(x-fx*b*.35,y-fy*b*.35,z-fz*b*.35,nn,k*.75,w);V(x+fx*b*.65,y+fy*b*.65,z+fz*b*.65,nn,k*.9,w)
      if(fine){const u=.55,px=lerp(x,tip[0],u),py=lerp(y,tip[1],u)+L*.05,pz=lerp(z,tip[2],u);V(px-fx*b*.42,py-fy*b*.42,pz-fz*b*.42,nn,k,w);V(px+fx*b*.42,py+fy*b*.42,pz+fz*b*.42,nn,k*1.08,w);V(...tip,nn,k*1.15,w*1.15);m.i.push(o,o+1,o+2,o+1,o+3,o+2,o+2,o+3,o+4)}
      else{V(...tip,nn,k*1.15,w*1.1);m.i.push(o,o+1,o+2)}}
    x+=fx*h;y+=fy*h;z+=fz*h;q-=bend/pairs*(.5+t)
  }
}
export const frond=v=>keep('frond'+v,(m,r,R)=>{const n=8;for(let i=0;i<n;i++){const a=i*2.4+R(-.3,.3),L=R(.62,1.02),k=R(.8,1.2);feather(m,0,.02,0,a,R(.6,1.3),L,L*.36,R(1.1,1.9),v?12:13,[.13*k,.24*k,.05*k],.06,false)}})
// Crown of a tree fern: a shuttlecock of long arching fronds and a few croziers.
export const crown=v=>keep('crown'+v,(m,r,R)=>{const far=v>1,n=far?12:15;for(let i=0;i<n;i++){const a=i*2.4+R(-.12,.12),L=R(1.7,2.4),k=R(.8,1.2);feather(m,0,0,0,a,lerp(1.15,.1,i/n),L,L*.42,lerp(1.2,1.55,i/n),far?13:19,[.13*k,.25*k,.05*k],.13,!far)}
  if(far)return
  for(let i=0;i<4;i++){const a=i*1.7,p=[];for(let k=0;k<=9;k++){const t=k/9,q=t*8,s=.09*(1-t);p.push([Math.cos(a)*(.06+.1*Math.min(1,t*2)+s*Math.sin(q)),t<.4?t*1.1:.44+s*Math.cos(q)*1.1,Math.sin(a)*(.06+.1*Math.min(1,t*2)+s*Math.sin(q)),.016*(1-t*.6)])}m.tube(p,4,()=>[.3,.22,.07,.01],{flute:0,solid:true})}})
// Trees of other build, so that the slopes do not repeat one shape: 0 slender cedar, 1 bamboo clump, 2 tall tree with layered crown.
export const wood=v=>keep('wood'+v,(m,r,R)=>{
  const away=m.away=[],mark=(x,y,z)=>{while(away.length<m.count*3)away.push(x,y,z)},card=(x,y,z,a,e,s,k)=>{m.leaf(x,y,z,a,e,s,s*.92,{id:r()<.5?cell.banyan:cell.banyan2,bend:.5,fold:0,seg:2,cross:1,roll:R(-.9,.9),rgb:[k*.95,k,k],s0:.02,s1:.05,ao:.62});mark(Math.cos(a)*.9,.35,Math.sin(a)*.9)}
  if(v===0){for(let i=0;i<48;i++){const t=i/48,a=i*2.4,y=lerp(.7,5.6,t),q=lerp(.95,.08,t**.85)*R(.7,1.05);card(Math.cos(a)*q*.35,y,Math.sin(a)*q*.35,a,lerp(-.15,.7,t),q*1.15+.32,lerp(.5,1.02,t)*R(.85,1.12))}
    m.tube([[0,-.4,0,.13],[.02,3,0,.07],[0,5.4,0,.02]],5,()=>[.12,.075,.05,0],{flute:0,solid:true})}
  if(v===1)for(let i=0;i<8;i++){const a=i*2.4,q=R(.05,.4),H=R(2.6,4.4),lean=R(.5,1.5),p=[],at=t=>[Math.cos(a)*(q+lean*t**2.6),H*(t-.16*t**4),Math.sin(a)*(q+lean*t**2.6)];for(let k=0;k<=5;k++)p.push([...at(k/5),.03*(1-k/6)]);m.tube(p,3,()=>[.17,.2,.06,0],{flute:0,solid:true});mark(Math.cos(a),.3,Math.sin(a));for(let k=0;k<6;k++)card(...at(.48+k*.1),a+R(-1.3,1.3),R(-.6,.5),R(.5,.85),R(.7,1.15)*lerp(.75,1.1,k/5))}
  if(v===2){for(let j=0;j<4;j++){const y=[2.7,3.5,4.1,4.7][j],w=[1.35,1.05,1.2,.6][j],o=j*2.1;for(let i=0;i<17;i++){const a=i*2.4,q=Math.sqrt((i+.5)/17)*w;card(Math.cos(o)*.45*(j<3)+Math.cos(a)*q,y+.2*(1-q),Math.sin(o)*.45*(j<3)+Math.sin(a)*q,a,R(.1,.8),R(.55,.8),lerp(.62,1.05,j/3)*R(.85,1.12))}}
    m.tube([[0,-.4,0,.12],[.1,2,.05,.09],[0,4.4,0,.03]],5,()=>[.16,.13,.1,0],{flute:0,solid:true})}
  mark(0,.2,0)})
// Tea bush, half a metre high: 0,1 near, 2 for the far rows. A dark heart keeps the ground from showing through.
export const bush=v=>keep('bush'+v,(m,r,R)=>{
  const far=v===2,n=far?6:8,h=far?2:3,b=m.count;for(let j=0;j<=h;j++)for(let i=0;i<=n;i++){const e=j/h*1.5,a=i%n/n*tau,q=.08*(1+.12*Math.sin(a*3+v))*(j===h?.55:1),k=lerp(.5,.2,j/h);m.v(Math.sin(e)*Math.cos(a)*q,Math.cos(e)*.12,Math.sin(e)*Math.sin(a)*q,Math.sin(e)*Math.cos(a),Math.cos(e),Math.sin(e)*Math.sin(a),white[0],white[1],.075*k,.12*k,.035*k,0);if(i&&j){const A=b+(j-1)*(n+1)+i-1,B=A+n+1;m.i.push(A,A+1,B,A+1,B+1,B)}}
  for(let i=0,N=far?8:26;i<N;i++){const t=(i+.5)/N,a=i*2.4+R(-.3,.3),e=Math.acos(1-t*1.12),q=.36,s=(far?.48:.33)*R(.8,1.2),k=lerp(1,.5,t)*R(.8,1.1);m.leaf(Math.sin(e)*Math.cos(a)*q,Math.cos(e)*.36+.05,Math.sin(e)*Math.sin(a)*q,a+R(-.7,.7),lerp(1.35,.15,t)+R(-.3,.3),s,s,{id:i%2?cell.banyan:cell.banyan2,bend:.4,fold:0,seg:1,cross:1,roll:R(-.6,.6),rgb:[k*.9,k,k*.95],s0:.008,s1:.03,ao:.7})}})
// Vine that hangs from its root over an edge, lies against a wall (local x and y) and branches. Lengths 1, 1.8 and 2.7 m.
export const trailLength=[1,1.8,2.7]
export const trail=v=>keep('trail'+v,(m,r,R)=>{
  const L=trailLength[v]
  const run=(x,y,len,drift,w,k)=>{
    const n=Math.max(3,Math.round(len/.14)),p=[[x,y,.03,w]],f=r()*9;let q=drift
    for(let i=1;i<=n;i++){q=q*.8+Math.sin(i*.9+f)*.16+R(-.14,.14);x+=Math.sin(q)*len/n;y-=Math.cos(q)*len/n;p.push([x,y,.035+.03*Math.sin(i*.7+f)+.05*i/n*k,w*(1-.7*i/n)])
      const s=R(.09,.15)*(1.12-i/n*.35),t=-y/L,c=R(.7,1.2);m.leaf(x,y,p[i][2],Math.PI/2+R(-1.25,1.25),R(-1.1,-.15),s,s*.86,{id:cell.pothos,bend:R(.3,1.1),fold:0,roll:R(-.5,.5),seg:1,cross:1,rgb:[c*.85,c,c*.8],s0:.012+.075*t*t,s1:.02+.08*t*t,ao:.9})
      if(k&&i>1&&i%4===(f*3|0)%4&&i<n-1)run(x,y,len*(1-i/n)*R(.5,.95)+.12,R(.5,1.1)*(r()<.5?-1:1),w*.6,0)}
    m.tube(p.filter((_,i)=>i%2===0||i===n),3,(t,a,X,Y)=>[.17,.13,.075,.012+.075*(Y/L)**2],{flute:0,solid:true})}
  for(let i=0;i<v+1;i++)run((i-v/2)*.17,0,L*[1,.72,.5][i],R(-.35,.35),.009,1)})
const own={silver,tree,fern:frond,crown,wood,bush,trail}
const {plant,plantNear,nearStretch,frondNear,crownNear,trailNear}=herbs
// Form for the eye close by, or null, and where it takes over.
const close=(kind,v,later)=>kind==='tree'?(tree(v),treeNear(v,...built[v])):kind==='wood'?woodNear(v):kind==='bush'?teaBush(v%2,later):kind==='fern'?frondNear(v):kind==='crown'?crownNear(v):kind==='trail'?trailNear(v):kind==='silver'&&v<3?silverNear(v):own[kind]?null:q=>plantNear(kind,v,stretch(nearStretch,kind,q.m)),
  woods={tree:[19,25],wood:[19,25],bush:[5.5,8.5],silver:[5,8]}
// Collects plants per kind and variant and draws each set with one call for each form.
export function garden(ctx,mats,reach){
  const bins=new Map()
  return{
    put(kind,v,m,c){const e=m.elements;if(/taro|ginger/.test(kind)&&ctx.later)c=c.map((q,i)=>q*[.62,.7,.85][i]);if(kind==='shrub'&&ctx.later)c=c.map((q,i)=>q*[.58,.68,.8][i]);v%={grass:3,fern:2,taro:2,shrub:1,daisy:1,litter:1,pothos:2,liana:1,moss:1,mat:1,bush:3,trail:3}[kind]??9;const k=kind+'/'+v+(/silver/.test(kind)?'/'+(e[14]>8?1:0):'');if(!bins.has(k))bins.set(k,[]);bins.get(k).push({m,c})},
    finish(entries=[]){const out=[];for(const [k,list] of bins){const [kind,v]=k.split('/'),geo=own[kind]?own[kind](+v):plant(kind,+v),far=kind==='tree'||kind==='wood'||kind==='silver'&&+v===3||kind==='bush'&&+v===2,small=/grass|daisy|litter|moss|mat/.test(kind)||far
      const mat=kind==='tree'||kind==='wood'?mats.far:far?mats[kind]??=(()=>{const m=bends(leafMaterial(ctx,{wet:ctx.now,detail:kind==='bush'}),.22);finish(m,ctx.era);return m})():mats.leaf
      entries.push({near:close(kind,+v,ctx.later),far:geo,mat,plain:mat===mats.leaf?mats.plain:null,items:list,cast:!small,reflect:false,name:kind+v,pad:1,reach:!far&&reach[kind],swap:woods[kind]||turn(kind),weak:kind==='bush'?.75:.6});out.push(k+':'+list.length+'x'+(geo.index.count/3|0))}
      lod(ctx,entries);if(location.search.includes('natdebug'))console.warn('tea-nature '+ctx.era+' '+out.join(' '))}
  }
}
