// The big neon sign 晚風百貨 seen from behind: sheet-metal letters on an angle-iron frame, tubes that show around their edges.
// It shines steadily; the switch on roof d dims and wakes it slowly. shared.neon 0..1. In 2126 one letter has a little power left.
import * as T from 'three/webgpu'
import {Fn,If,attribute,cameraWorldMatrix,dot,float,max,normalView,normalWorld,positionViewDirection,positionWorld,renderGroup,roughness,smoothstep,uniform,vec3} from 'three/tsl'
import {translate} from '../app/ui.js'
import {sign as S,roof} from './roofs-plan.js'
import {Kit,part,holder,mover,ease,TAU} from './roofs-huts-kit.js'
translate({'關掉霓虹燈':'Switch the neon off','打開霓虹燈':'Switch the neon on','扳動舊開關':'Throw the old switch'})
const TEXT='晚風百貨',SIZE=2.75,PINK=0xff3f6e,CYAN=0x39c8ff,X0=5.45,STEP=3.3,yc=(S.y0+S.y1)/2,D=S.z
// Outlines of a glyph as closed loops in 0..1 (y down). grow: how far outside the ink, in pixels of the 128 px sketch.
function outline(ch,grow){
  const N=128,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d',{willReadFrequently:true});g.font='900 112px "Microsoft JhengHei","PingFang TC",sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.fillText(ch,N/2,N/2+4);if(grow){g.lineWidth=grow*2;g.strokeText(ch,N/2,N/2+4)}
  const a=g.getImageData(0,0,N,N).data,v=(x,y)=>x<0||y<0||x>=N||y>=N?0:a[(y*N+x)*4+3]/255,next=new Map(),pt=new Map()
  const edge=(x,y,h)=>{const k=(h?'h':'v')+x+','+y;if(!pt.has(k)){const p=v(x,y),q=h?v(x+1,y):v(x,y+1),t=(.5-p)/(q-p||1);pt.set(k,h?[x+t,y]:[x,y+t])}return k}
  for(let y=-1;y<N;y++)for(let x=-1;x<N;x++){
    const m=(v(x,y)>.5)|(v(x+1,y)>.5)<<1|(v(x+1,y+1)>.5)<<2|(v(x,y+1)>.5)<<3;if(!m||m===15)continue
    const t=()=>edge(x,y,1),r=()=>edge(x+1,y,0),b=()=>edge(x,y+1,1),l=()=>edge(x,y,0),go=(p,q)=>next.set(p,q)
    ;({1:()=>go(l(),t()),2:()=>go(t(),r()),3:()=>go(l(),r()),4:()=>go(r(),b()),5:()=>{go(l(),t());go(r(),b())},6:()=>go(t(),b()),7:()=>go(l(),b()),8:()=>go(b(),l()),9:()=>go(b(),t()),10:()=>{go(t(),r());go(b(),l())},11:()=>go(b(),r()),12:()=>go(r(),l()),13:()=>go(r(),t()),14:()=>go(t(),l())})[m]()
  }
  const loops=[];while(next.size){const s=next.keys().next().value,p=[];let k=s;while(next.has(k)){p.push(pt.get(k));const n=next.get(k);next.delete(k);k=n}if(p.length>14)loops.push(thin(p).map(([x,y])=>[x/N,y/N]))}
  return loops
}
// Drops points that lie on the line between their neighbours.
function thin(p){const out=[];let a=p[0];out.push(a);for(let i=1;i<p.length;i++){let j=i,ok=true;while(ok&&j<p.length-1&&j-i<14){const b=p[j+1],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;for(let k=i;k<=j;k++)if(Math.abs((p[k][0]-a[0])*dy-(p[k][1]-a[1])*dx)/l>.2){ok=false;break}if(ok)j++}a=p[j];out.push(a);i=j}return out}
const area=p=>{let s=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];s+=a[0]*b[1]-b[0]*a[1]}return s/2},inside=(q,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>q[1]!==p[j][1]>q[1]&&q[0]<(p[j][0]-p[i][0])*(q[1]-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c}
// Letter box: back panel towards us, sides, depth .2.
function letter(K,m,side,loops,P){
  const sgn=Math.sign(area(loops.reduce((a,b)=>Math.abs(area(a))>Math.abs(area(b))?a:b))),outer=loops.filter(l=>Math.sign(area(l))===sgn),holes=loops.filter(l=>Math.sign(area(l))!==sgn),b=K.at(m,D)
  for(const o of outer){const h=holes.filter(q=>inside(q[0],o)),V=[o,...h].map(l=>l.map(p=>new T.Vector2(...p))),tri=T.ShapeUtils.triangulateShape(V[0].slice(),V.slice(1)),all=V.flat();b.room(all.length,tri.length*3);const n=b.n
    const q=[P(0,0,0),P(1,0,0),P(0,1,0)],e=q[1].map((v,i)=>v-q[0][i]),f=q[2].map((v,i)=>v-q[0][i]),nz=e[0]*f[1]-e[1]*f[0]
    for(const p of all)b.v(...P(p.x,p.y,0),0,0,1,0,0);for(const [i,j,k] of tri){const s=((all[j].x-all[i].x)*(all[k].y-all[i].y)-(all[j].y-all[i].y)*(all[k].x-all[i].x))*nz;s>0?b.f(n+i,n+j,n+k):b.f(n+i,n+k,n+j)}
    for(const l of [o,...h])for(let i=0;i<l.length;i++){const a=P(...l[i],0),c=P(...l[(i+1)%l.length],0),d=P(...l[(i+1)%l.length],1),g=P(...l[i],1);K.quad(side,a,c,d,g);K.quad(side,c,a,g,d)}}
}
// Light of the sign on what stands behind it: one strip, cut off by the iron room and the parapet of roof d.
const level=uniform(1).setGroup(renderGroup)
const wash=(p,n,gloss)=>Fn(()=>{
  const sum=vec3(0).toVar()
  If(level.greaterThan(.002).and(p.z.lessThan(4)).and(p.y.greaterThan(2.2)),()=>{
    const at=vec3(p.x.clamp(S.x0,S.x1),float(yc),D),v=at.sub(p).toVar(),d2=dot(v,v).toVar(),c=max(dot(v,n).div(d2.sqrt()),0)
    const over=z=>p.y.add(float(yc).sub(p.y).mul(p.z.sub(z).div(p.z.sub(D).max(.01)))) // height of the ray where it passes z
    const ledge=smoothstep(4.9,5.7,over(-12)).max(smoothstep(-11.9,-12.1,p.z)),room=smoothstep(6.2,7.3,over(-14.8)).max(smoothstep(-14.6,-14.9,p.z)).max(smoothstep(-3.6,-2.6,p.x)).max(smoothstep(-7.4,-8.2,p.x))
    sum.assign(vec3(1,.2,.36).mul(gloss?c.pow(gloss).mul(gloss.add(1)).div(TAU):c).mul(level).mul(ledge).mul(room).mul(5.2).div(d2.add(3).mul(d2.mul(.012).add(1))))
  });return sum})()
class SignLight extends T.Light{constructor(){super(0xffffff,1);this.isSignLight=true}}
class SignLightNode extends T.AnalyticLightNode{
  static get type(){return'RoofSignLightNode'}
  setup(b){const c=b.context,p=positionWorld,r=positionViewDirection.negate().reflect(normalView).transformDirection(cameraWorldMatrix);c.irradiance.addAssign(wash(p,normalWorld));c.radiance.addAssign(wash(p,r,roughness.pow(4).add(.02).reciprocal().mul(2).clamp(2,60)))}
}
SignLight.registerNode(SignLightNode)
function tubes(ctx,list,power){ // [[points, colour, radius]]; dark glass when off
  const k=new Kit(1),g=new T.Group(),by=new Map();for(const [p,c,r] of list){if(!by.has(c))by.set(c,new T.MeshStandardMaterial({color:c}));k.tube(by.get(c),p,6,r)}k.flush(g)
  const col=[],pos=[],nor=[],idx=[];for(const o of g.children){const n=pos.length/3,a=o.geometry.attributes;for(const v of a.position.array)pos.push(v);for(const v of a.normal.array)nor.push(v);for(let i=0;i<a.position.count;i++)col.push(...o.material.color.toArray());for(const i of o.geometry.index.array)idx.push(i+n)}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pos,3));q.setAttribute('normal',new T.Float32BufferAttribute(nor,3));q.setAttribute('color',new T.Float32BufferAttribute(col,3));q.setIndex(idx)
  const m=new T.MeshStandardNodeMaterial({roughness:.25}),c=attribute('color','vec3');m.colorNode=vec3(.16,.15,.15);m.emissiveNode=c.mul(5).add(vec3(.55)).mul(power);const o=new T.Mesh(q,m);o.castShadow=false;o.userData.dynamic=true;o.name='neon';ctx.scene.add(o)
}
export function sign(K,ctx,M){
  const {now,later,shared}=ctx,list=[],z=D+.02,spare=[]
  ;[...TEXT].forEach((ch,i)=>{
    if(later&&i===2)return
    const cx=X0-i*STEP,tilt=later?[.02,-.05,0,.34][i]:0,drop=later&&i===3?.55:0,c=Math.cos(tilt),s=Math.sin(tilt),P=(u,v,e)=>{const x=-(u-.5)*SIZE,y=(.5-v)*SIZE;return[cx+x*c-y*s,yc-drop+x*s+y*c,z-e*.2]}
    letter(K,M.iron,later?M.rust:M.rubber,outline(ch,0),P)
    if(later&&i)return
    for(const l of outline(ch,4.2)){const p=l.map(([u,v])=>P(u,v,1.25));p.push(p[0]);(later?spare:list).push([p,PINK,.026])}
  })
  // Two blue lines above and below, a third rising like a gust.
  if(now){for(const y of [S.y0-.12,S.y1+.12])list.push([[[S.x0+.1,y,z-.2],[S.x1-.1,y,z-.2]],CYAN,.03]);list.push([Array.from({length:49},(_,i)=>{const t=i/48;return[S.x1-.3-t*(S.x1-S.x0-.6),S.y1+.42+Math.sin(t*TAU*2)*.14,z-.2]}),CYAN,.024])}
  // Frame: posts down the wall of the house, rails, crossed braces, props standing on the roof.
  const w=.075,xs=[0,1,2,3,4].map(i=>S.x0+(S.x1-S.x0)*i/4);for(const x of xs)K.beam(M.iron,[x,3.6,z+.06],[x,S.y1+(later&&x<-4?-.9:.35),z+.06],w)
  for(const y of [S.y0,yc,S.y1])K.beam(M.iron,[S.x0-.1,y,z+.11],[later&&y>9?xs[3]:S.x1+.1,y,z+.11],w*.8);for(const y of [yc-.95,yc+.95])K.beam(M.iron,[S.x0,y,z+.05],[S.x1,y,z+.05],.04)
  for(let i=0;i<4;i++)for(const [a,b] of [[S.y0,yc],[yc,S.y1]]){if(later&&(i+(a>6?1:0))%3===2)continue;const f=i%2;K.beam(M.iron,[xs[i],f?a:b,z+.13],[xs[i+1],f?b:a,z+.13],.045)}
  const y0=roof.d.y;for(const x of xs.slice(1)){K.beam(M.iron,[x,S.y1-.7,z+.1],[x,y0+.06,-17.3],.065);K.beam(M.iron,[x,yc,z+.1],[x,y0+1.9,-17.86],.045);K.span(M.cement2,x-.14,x+.14,y0,y0+.12,-17.45,-17.17);ctx.obstacles.push([x-.06,-18,x+.06,-17.2,y0,y0+1.9])}
  // Transformers, insulators and their wires.
  for(const x of [xs[1]+.9,xs[2]+1.2,xs[3]+1.0]){K.span(M.galv,x-.22,x+.22,S.y0+.08,S.y0+.42,z+.14,z+.36);for(const e of [-.12,.12]){K.lathe(M.white,x+e,S.y0+.42,z+.25,[[.03,0],[.022,.02],[.03,.035],[.022,.05],[.03,.065],[.001,.08]],10);K.wire(M.wire,[x+e,S.y0+.5,z+.25],[x+e*7,yc-.4,z+.08],.18,.007,8)}}
  K.pipe(M.galv,[[xs[1]+.7,S.y0+.2,z+.25],[-2.05,S.y0+.2,-18.08],[-2.05,5.35,-17.95],[-2.05,5.0,-17.95]],.02)
  // Switch box on the parapet.
  const sx=-1.85,sy=5.62,sz=-17.93;K.beam(M.iron,[sx,y0,sz-.02],[sx,sy+.2,sz-.02],.05);K.span(M.galv,sx-.15,sx+.15,sy-.21,sy+.21,sz,sz+.1);K.span(M.dark,sx-.05,sx+.05,sy-.12,sy+.12,sz+.1,sz+.104);K.span(M.red,sx-.13,sx-.08,sy+.12,sy+.17,sz+.1,sz+.11)
  const g=holder(ctx,sx,sy,sz+.1),lever=part(ctx,k=>{k.rod(M.iron,0,0,0,0,0,.13,.011,7);k.ball(M.red,0,0,.15,.026,.026,.026,10,7)},g,0,0,0,{cast:false}),arm=mover(now?1:0,{pace:4.5,weight:14}),pose=()=>{lever.rotation.x=.6-arm.at*1.2};pose()
  const act=()=>{arm.goal=1-arm.goal;shared.audio?.use('neon',{x:sx,y:sy,z:sz,on:!!arm.goal})}
  ctx.use({id:'neon',x:sx,y:sy,z:sz+.12,r:.25,reach:2.1,label:()=>later?'扳動舊開關':arm.goal?'關掉霓虹燈':'打開霓虹燈',act})
  if(now){
    const power=uniform(1).setGroup(renderGroup);ctx.scene.add(new SignLight());tubes(ctx,list,power);shared.neon=1;let v=1
    ctx.update((t,dt)=>{if(arm.step(dt))pose();const goal=arm.at>.5?1:0;if(v!==goal){v+=Math.sign(goal-v)*Math.min(Math.abs(goal-v),dt/(goal?1.6:.9))}const q=ease(v);shared.neon=q;power.value=q;level.value=q})
  }else{
    // What the old cells on the frame still hold lasts for one letter, a few seconds: it swells and fades.
    const power=uniform(0).setGroup(renderGroup);tubes(ctx,spare,power);let left=0,v=0,was=0
    ctx.update((t,dt)=>{if(arm.step(dt))pose();if(arm.goal!==was){was=arm.goal;left=7}left=Math.max(0,left-dt);v+=((left>2.5?.5:0)-v)*(1-Math.exp(-dt*(left>2.5?1.1:.7)));power.value=v<.002?0:v})
  }
}
