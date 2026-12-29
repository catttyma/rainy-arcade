// Walls, floors, frames, wooden stair and the passage ceiling. The century between: alive(u,v) eats the upper walls.
import {random} from '../kit.js'
import {house as H,bridge as BR,doors as D,windows as W,flight as F} from './tea-plan.js'
import {later as L} from './buildings-ruin.js'
import {side,stone,clad,rects,segs,boxOn,blot,mix,smooth,roofY,bridgeY} from './tea-house-mesh.js'

export const S={ // faces: outside and inside of every wall
  south:side('x',15,1),southIn:side('x',14.9,-1),north:side('x',4.6,-1),northIn:side('x',4.7,1),west:side('z',1.5,-1),westIn:side('z',1.6,1),east:side('z',9,1),eastIn:side('z',8.9,-1),
  cellar:side('x',8,1),bNorth:side('x',11,-1),bNorthIn:side('x',11.1,1),bWest:side('z',-1.5,-1),bWestIn:side('z',-1.4,1)
}
export const holes={
  big:[W.big.x0,W.big.x1,W.big.y0,W.big.y1],south:W.south.map(w=>[w.x0,w.x1,w.y0,w.y1]),front:[D.front.x0,D.front.x1,6.3,D.front.y1],coal:[D.coal.z0,D.coal.z1,3.1,D.coal.y1],vent:[4.7,6.1,5.05,5.6]
}
export const TIE=8.72
const V=[0,0,1],X=[1,0,0]

// Timber lattice in an opening u0..u1, v0..v1 of a side at depth d. The pattern is rain: threads with drops at falling heights.
export function lattice(K,m,P,u0,u1,v0,v1,{n=Math.round((u1-u0)/.11),fall=.5,w=.018,t=.024,up,rows=4,seed=1}={}){
  const h=v1-v0,s=(u1-u0)/n
  for(let i=1;i<n;i++)K.plank(m,P(u0+i*s,v0),P(u0+i*s,v1),t,w,up||X)
  for(let i=0;i<n;i++)for(let k=0;k<rows;k++){const v=v0+h*(((k+(i*fall*7+seed)%3/3)%rows)+.5)/(rows+.35);if(v<v1-.02)K.plank(m,P(u0+i*s,v),P(u0+(i+1)*s,v),t,w)}
}
export function shell(K,ctx,M){
  const {later}=ctx,r=random(6400),front=[holes.front],south=[holes.big,...holes.south],stoneHoles=[holes.vent]
  // How much of the timber walls is left: near the floor nearly all, under the eaves little.
  const left=(s=0)=>later?(u,v)=>blot(u*1.15+s*7.3,v*1.5+s*3.1)*.75+blot(u*4.1+s,v*5.3)*.25>mix(.12,.58,smooth(7,8.9,v)):undefined
  const C=[M.wall,M.fresh]

  // --- ground storey: stone, .24 thick ---
  const core=(S0,u0,u1,v0,v1,h)=>rects(u0,u1,v0,v1,h,(a,b,c,d)=>boxOn(K,S0,M.mortar,a,b,c,d,-.2,-.025))
  core(S.south,1.5,9,2.9,6.12,stoneHoles);stone(K,S.south,1.5,9,3,6.12,stoneHoles,M.stones,11)
  core(S.west,4.6,15,2.9,6.12,[holes.coal]);stone(K,S.west,4.6,15,3,6.12,[holes.coal],M.stones,12)
  stone(K,side('x',14.8,-1),1.75,8.9,3.15,6.05,stoneHoles,M.stones2,13);stone(K,side('z',1.7,1),8,14.8,3.15,6.05,[holes.coal],M.stones2,14)
  stone(K,S.cellar,1.7,8.9,3.15,6.05,[],M.stones2,15);K.span(M.mortar,1.6,9,3,6.1,7.9,7.975)
  stone(K,side('z',8.88,-1),8,14.8,3.15,6.4,[],M.stones2,16);K.span(M.mortar,8.9,9,2.9,6.4,4.6,15)
  for(const z of [D.coal.z0-.09,D.coal.z1+.09]){K.plank(M.beam,[1.6,3.18,z],[1.6,5.3,z],.3,.18,V)}               // coal door frame
  K.plank(M.beam,[1.6,5.42,D.coal.z0-.42],[1.6,5.42,D.coal.z1+.42],.3,.24);K.span(M.stones2[0],1.42,1.8,3.12,3.215,D.coal.z0,D.coal.z1)
  const v=holes.vent;K.plank(M.beam,[v[0]-.2,v[3]+.08,14.88],[v[1]+.2,v[3]+.08,14.88],.3,.17);K.plank(M.beam,[v[0]-.1,v[2]-.03,14.88],[v[1]+.1,v[2]-.03,14.88],.3,.06)
  for(let i=1;i<9;i++){const u=mix(v[0],v[1],i/9);if(!later||r()>.35)K.rod(M.rust,u,v[2],14.92,u+(later?(r()-.5)*.08:0),v[3],14.92,.011,6)}

  // --- upper storey: posts, boards outside, plaster and dado inside ---
  const wall=(O,I,u0,u1,h,posts,s,{top=8.84,base=6.1,inside=true}={})=>{
    const a=left(s)
    clad(K,O,u0,u1,base+.12,top,h,C,100+s,{alive:a});boxOn(K,O,M.beam,u0,u1,base,base+.13,-.1,.05)
    if(!later)rects(u0,u1,base+.1,top,h,(p,q,c,d)=>boxOn(K,O,M.core,p,q,c,d,-.07,-.002))
    for(const u of posts){K.plank(M.beam,O.P(u,base,-.045),O.P(u,top+.06,-.045),.15,.17,O.axis==='x'?V:X)}
    if(!inside)return
    const E=[...posts].sort((p,q)=>p-q)
    for(let i=1;i<E.length;i++){
      const p=E[i-1]+.07,q=E[i]-.07;if(q-p<.1)continue
      const mid=(p+q)/2,cut=h.filter(k=>mid>k[0]&&mid<k[1])[0],lo=cut?Math.min(cut[2],7.22):7.22
      if(lo>6.5){ // dado of upright boards
        const n=Math.max(1,Math.round((q-p)/.15)),w=(q-p)/n
        for(let k=0;k<n;k++){const u=p+(k+.5)*w;if(later&&blot(u*2+s,s)<.16)continue;K.plank(M.floor,I.P(u,6.4,.012),I.P(u,lo-.03,.012+(later&&r()<.12?.04:0)),I.axis==='x'?w*.965:.022,I.axis==='x'?.022:w*.965,V)}
        boxOn(K,I,M.beam,p,q,lo-.06,lo,0,.045);boxOn(K,I,M.beam,p,q,6.4,6.5,0,.035)
      }
      if(cut){if(cut[3]<8.7)boxOn(K,I,M.beam,p,q,cut[3],8.72,-.08,.02);continue}
      if(!later)boxOn(K,I,M.plaster,p,q,7.2,8.84,-.03,.004)
      else{
        for(let y=7.3;y<8.7;y+=.115)if(r()<.75)K.plank(M.lath,I.P(p,y,-.03),I.P(q-(r()<.2?r()*.6:0),y+(r()-.5)*.02,-.03),.012,.022)
        for(let k=0;k<Math.max(2,(q-p)/.34);k++){const n=Math.max(2,(q-p)/.34|0),a0=mix(p,q,k/n),b0=mix(p,q,Math.min(1,(k+1)/n));if(k>=n)break;const y=7.2+1.5*Math.max(0,blot((a0+b0)*1.3+s*5,s)*1.6-.32);if(y>7.3)K.prism(M.plaster,L.ragged(a0,b0,7.2,Math.min(8.75,y),r,.16,.09),(x,y,z)=>I.P(x,y,z),.006,-.022)}
      }
    }
    if(!later)boxOn(K,I,M.beam,u0,u1,8.66,8.84,-.02,.05)
  }
  wall(S.south,S.southIn,1.5,9,holes.south,[1.58,2.13,4.27,4.93,7.07,8.0,8.92],1)
  wall(S.south,S.southIn,-1.5,1.5,[holes.big],[-1.42,W.big.x0-.07,W.big.x1+.07,1.42],2)
  wall(S.north,S.northIn,1.5,9,front,[1.58,2.93,4.47,5.9,7.4,8.92],3)
  wall(S.west,S.westIn,4.6,11,[],[4.68,6.3,7.9,9.4,10.95],4)
  wall(S.east,S.eastIn,4.6,15,[],[4.68,6.3,8,10,12,13.5,14.92],5)
  wall(S.bNorth,S.bNorthIn,-1.5,1.5,[],[-1.42,0,1.42],6,{top:8.88});wall(S.bWest,S.bWestIn,11,15,[],[11.08,12.4,13.7,14.92],7,{top:8.88})
  // Gables under the roof slope.
  const gable=(O,I,s)=>{const top=roofY(9.8)-.16,a=left(s);clad(K,O,4.6,15,8.84,top,[],C,120+s,{alive:later?(u,v)=>v<9.05+(u<8?.5:0)&&a(u,v-.9):a,top:u=>roofY(u)-.13});if(!later)clad(K,I,4.7,14.9,8.84,top,[],[M.wall],130+s,{top:u=>roofY(u)-.13,d:.0,row:.2})}
  gable(S.west,S.westIn,8);gable(S.east,S.eastIn,9)
  // A few boards replaced or tarred over in sheets of felt.
  if(!later)for(const [u,y,w,h] of [[8.45,7.7,.8,1.1],[4.6,6.75,.5,.5]])boxOn(K,S.south,M.felt[1],u-w/2,u+w/2,y-h/2,y+h/2,0,.052)

  // --- window and door frames of the upper storey ---
  const frame=(O,h,sill=true)=>{
    for(const u of [h[0]+.03,h[1]-.03])K.plank(M.beam,O.P(u,h[2],-.045),O.P(u,h[3],-.045),O.axis==='x'?.07:.21,O.axis==='x'?.21:.07,V)
    boxOn(K,O,M.beam,h[0]-.12,h[1]+.12,h[3]-.06,h[3]+.05,-.16,.07);if(sill)boxOn(K,O,M.beam,h[0]-.14,h[1]+.14,h[2]-.05,h[2]+.035,-.19,.1)
  }
  frame(S.south,holes.big);for(const h of holes.south)frame(S.south,h);frame(S.north,holes.front,false);K.span(M.beam,3,4.4,6.33,6.42,4.5,4.78)
  K.span(M.stones[2],2.8,4.6,6.2,6.385,4.2,4.52) // door stone
  // Small drip roof over the big window and brackets for lanterns.
  if(!later||1){K.rbox(M.felt[0],0,8.68,15.17,2.9,.02,.36,.32);for(const x of [-1.3,0,1.3])K.plank(M.beam,[x,8.62,14.98],[x,8.56,15.33],.05,.05)}
  for(const [x,z0,z1,y] of [[1.9,4.58,3.62,8.76],[5.9,4.58,3.72,8.76],[7.6,4.58,3.62,8.76],[4.6,15,15.8,8.74]]){K.rod(M.iron,x,y,z0,x,y,z1,.011,6);K.tube(M.iron,[[x,y-.32,z0],[x,y-.26,mix(z0,z1,.3)],[x,y,mix(z0,z1,.7)]],5,.008)}

  // --- floors ---
  const boards=(x0,x1,z0,z1,skip)=>{const n=Math.round((z1-z0)/.17),w=(z1-z0)/n;for(let i=0;i<n;i++){let x=x0;const z=z0+(i+.5)*w;while(x<x1-.01){let e=x+1.6+r()*2.2;if(x1-e<.7)e=x1;const d=r()*(later?.0025:.0006);K.plank(r()<.06?M.deck2:M.deck,[x+.001,6.38-d,z],[e-.001,6.38-d-(later?(r()-.5)*.003:0),z],w-.0004,.04);x=e}}}
  boards(1.6,7.6,4.7,8,0);boards(7.6,8.95,4.7,8);boards(1.6,7.6,8,12);boards(1.6,8.95,12,14.95);boards(-1.42,1.6,11.08,14.95)
  K.span(M.beam,1.5,1.62,6.3,6.405,11,15)
  // Rough underboards: no light between the planks, and what one sees from below.
  for(const [x0,x1,z0,z1] of [[1.6,7.6,4.7,14.95],[7.6,8.95,4.7,7.98],[7.6,8.95,12.02,14.95],[-1.45,1.6,11.05,14.95]])for(let z=z0;z<z1-.05;z+=.293)K.plank(M.wall,[x0,6.348,Math.min(z+.146,z1-.1)],[x1,6.348,Math.min(z+.146,z1-.1)],.291,.014)
  // Joists and main beams: ceiling of the charcoal room.
  for(let x=2.0;x<7.5;x+=.5)K.plank(M.beam,[x,6.27,8],[x,6.27-(later?r()*.03:0),14.9],.09,.18);for(let x=7.65;x<8.9;x+=.42)K.plank(M.beam,[x,6.27,12],[x,6.27,14.9],.09,.18)
  for(const z of [9.6,12.05])K.plank(M.beam,[1.6,6.07,z],[z>12?8.95:7.65,6.07,z],.17,.22);K.plank(M.beam,[7.66,6.24,7.95],[7.66,6.24,12],.1,.25);K.plank(M.beam,[7.6,6.24,8.02],[8.95,6.24,8.02],.1,.25)
  for(const [x,z] of [[4.6,9.6],[7.45,9.6]]){K.box(M.stones2[1],x,3.3,z,.34,.24,.34);K.plank(M.beam,[x,3.4,z],[x,5.97,z],.17,.17,V);for(const s of [-1,1])if(x<5||s<0)K.plank(M.beam,[x+s*.05,5.5,z],[x+s*.5,5.97,z],.09,.09)}
  ctx.obstacles.push([4.43,9.43,4.77,9.77,3.2,6])
  K.flat(M.earth,1.6,7.95,9,14.95,3.2);K.flat(M.earth,1.5,12.15,1.75,13.45,3.2)
  // Bridge room seen from the passage: round logs from rock to wall, joists, struts.
  for(const z of [11.13,12.4,13.7,14.88])K.log(M.beam,[-1.62,6.03,z],[1.62,6.03-(later&&z===12.4?.05:0),z],.105)
  for(let x=-1.3;x<1.5;x+=.37)K.plank(M.beam,[x,6.24,11],[x,6.24,x>-.9&&x<-.4?15.55:15.03],.08,.17)
  K.plank(M.beam,[-1.05,6.22,15],[-1.05,6.22,15.6],.08,.12);K.rod(M.iron,-1.05,6.16,15.45,-1.05,5.62,15.45,.006,5)
  for(const z of [12.4,13.7])K.plank(M.beam,[1.46,5.3,z],[.85,5.97,z],.1,.1);for(const z of [11.02,15.0])K.plank(M.wall,[-1.5,6.26,z],[1.5,6.26,z],.03,.26)

  // --- wooden stair ---
  const N=16,rise=.2,run=(F.zLow-F.zHigh)/N,line=(z,d)=>3.2+(F.zLow-z)/(F.zLow-F.zHigh)*3.2+d
  for(const x of [F.x0-.02,F.x1+.015])K.plank(M.beam,[x,line(F.zLow,-.02),F.zLow+.02],[x,line(8.0,-.12),8.0],.05,.28)
  for(let i=0;i<N;i++){const z=F.zLow-(i+.5)*run,y=3.2+(i+1)*rise-.022;K.plank(M.floor,[F.x0,y,z+.02],[F.x1,y,z+.02],run+.035,.042);K.plank(M.wall,[F.x0,y-.1,z-run/2+.01],[F.x1,y-.1,z-run/2+.01],.016,.17)}
  const rail=(x)=>{const P=(z,d)=>[x,line(z,d),z];K.plank(M.beam,P(F.zLow-.05,.92),P(8.35,.92),.06,.055)
    for(let i=0;i<5;i++){const z=mix(F.zLow-.08,8.5,i/4);K.plank(M.beam,P(z,-.1),P(z,.94),.055,.055,V)}K.plank(M.beam,P(F.zLow-.08,.45),P(8.5,.45),.035,.04)}
  rail(F.x0-.05)
  K.plank(M.beam,[8.82,line(12.3,.92),12.3],[8.82,line(8.2,.92),8.2],.05,.055);for(const z of [12.1,10.3,8.6])K.rod(M.iron,8.82,line(z,.9),z,8.9,line(z,.82),z,.01,5)
  for(let z=8.1;z<12.4;z+=.17)K.plank(M.wall,[7.665,3.2,z],[7.665,Math.min(5.96,line(z,-.12)),z],.022,.163,V)             // boarded underside
  // Guard round the opening upstairs, with the rain lattice.
  const g=(a,b,n,s)=>{const P=(t,y)=>[mix(a[0],b[0],t),y,mix(a[1],b[1],t)];for(let i=0;i<=n;i++)K.plank(M.beam,P(i/n,6.36),P(i/n,7.46),.07,.07,V);K.plank(M.beam,P(0,7.45),P(1,7.45),.08,.05);K.plank(M.beam,P(0,6.5),P(1,6.5),.045,.05);lattice(K,M.wall,P,0,1,6.52,7.42,{n:Math.round(n*9),rows:3,seed:s})}
  g([7.575,8],[7.575,12.02],3,1);g([7.575,12.02],[8.9,12.02],1,2)
  return{left}
}
export {segs}
