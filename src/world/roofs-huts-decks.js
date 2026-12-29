// The five houses themselves: outer walls down to the street, roof coats, parapets, drains, iron stairs and planks.
import {random} from '../kit.js'
import {roof,planks,steps,street} from './roofs-plan.js'
import {frame} from './buildings-mesh.js'
import {frameZ,blot,mix1,clamp,art,TAU} from './roofs-huts-kit.js'
export const T0=.16,H0=.95 // thickness and height of the parapets; they stand just outside the floors
const pad=.15,gapP=planks.map(p=>[p[1]-pad,p[3]+pad]),gapS=Object.fromEntries(Object.entries(steps).map(([k,v])=>[k,[v[0]-pad,v[1]+pad]]))
// Side: w x0, e x1, n z0 (towards -Z), s z1. style: wall, block (pierced blocks), rail (low wall with iron rail)
const sides=[
  ['a','w','block'],['a','s','wall'],['a','e','wall',gapP[0]],['a','n','block',gapS.ac],
  ['b','w','wall',gapP[0]],['b','n','wall',gapS.be],['b','e','rail'],['b','s','block'],
  ['c','s','rail',gapS.ac],['c','w','wall'],['c','e','rail',gapP[1]],['c','n','wall',gapS.cd],
  ['e','w','wall',gapP[1]],['e','s','rail',gapS.be],['e','e','wall'],['e','n','block'],
  ['d','s','wall',gapS.cd],['d','w','rail'],['d','e','rail'],['d','n','wall']]
export function decks(K,ctx,M,P){
  const {now,later}=ctx,r=random(41)
  const coat={a:[M.screed,M.plaster,M.cement],b:[M.green,M.mosaic,M.pale],c:[M.cement,M.plaster2,M.cement2],e:[M.tarry,M.brick,M.cement],d:[M.cement2,M.plaster3,M.cement]}
  for(const k in roof){const q=roof[k],[top,wall]=coat[k];K.span(top,q.x0-T0,q.x1+T0,q.y-.05,q.y,q.z0-T0,q.z1+T0);K.span(M.cement2,q.x0-T0-.05,q.x1+T0+.05,q.y-.3,q.y-.05,q.z0-T0-.05,q.z1+T0+.05);K.span(wall,q.x0-T0,q.x1+T0,street,q.y-.3,q.z0-T0,q.z1+T0)
    ctx.solid((q.x0+q.x1)/2,(q.y-3.3)/2-.1,(q.z0+q.z1)/2,q.x1-q.x0,q.y+2.9,q.z1-q.z0)}
  // --- parapets ---
  for(const [k,side,style,gap] of sides){
    const q=roof[k],x=side==='w'||side==='e',n=side==='w'||side==='n'?-1:1,at=x?(n<0?q.x0:q.x1):(n<0?q.z0:q.z1),A=(x?q.z0:q.x0)-(x?0:T0),B=(x?q.z1:q.x1)+(x?0:T0),h=style==='rail'?.42:style==='block'?.98:k==='d'?.9:H0,mat=coat[k][1],in_=coat[k][2]
    const runs=gap?[[A,gap[0]],[gap[1],B]]:[[A,B]],c0=n<0?at-T0:at,c1=n<0?at:at+T0
    const put=(m,a,b,y0,y1,d0=0,d1=T0)=>{const s=n<0?at-d1:at+d0,e=n<0?at-d0:at+d1;x?K.span(m,s,e,q.y+y0,q.y+y1,a,b):K.span(m,a,b,q.y+y0,q.y+y1,s,e)}
    for(const [a,b] of runs){
      if(b-a<.05)continue
      x?ctx.obstacles.push([c0,a,c1,b,q.y-.3,q.y+H0]):ctx.obstacles.push([a,c0,b,c1,q.y-.3,q.y+H0])
      ctx.solid(...(x?[(c0+c1)/2,q.y+h*.42,(a+b)/2,T0,h*.84,b-a]:[(a+b)/2,q.y+h*.42,(c0+c1)/2,b-a,h*.84,T0]))
      const N=later?Math.max(1,Math.round((b-a)/.42)):1,loss=u=>later?clamp((blot(u*.55+k.charCodeAt(0)*7+(x?31:0),n*3.7)-.56)*2.6):0
      const F=x?frame(K,-n,0,-n*(n<0?q.x0:q.x1)):frameZ(K,n,0,n<0?q.z0:q.z1) // d 0 is the inner face; outwards negative
      // Coved foot, so that rain does not stand in the corner.
      if(!later){const f=.09,y=q.y+.001,i=at-n*f;K.up4(in_,x?[[at,y+f,a],[at,y+f,b],[i,y,b],[i,y,a]]:[[a,y+f,at],[b,y+f,at],[b,y,i],[a,y,i]])}
      if(style==='block'){
        const w=Math.max(1.4,(b-a)/Math.max(1,Math.round((b-a)/2.3))),m=Math.round((b-a)/w)
        put(mat,a,b,0,.24);
        for(let i=0;i<=m;i++){const u=mix1(a,b,i/m);put(mat,Math.max(a,u-.1),Math.min(b,u+.1),.24,h*(later?1-.5*loss(u):1))}
        for(let i=0;i<m;i++){const u0=mix1(a,b,i/m)+(i?.1:.1),u1=mix1(a,b,(i+1)/m)-.1;if(later&&loss((u0+u1)/2)>.5)continue
          blocks(K,ctx,r,in_,x,at,n,u0,u1,q.y+.24,q.y+h-.07,(i+k.charCodeAt(0))%2)
          put(in_,u0-.02,u1+.02,h-.07,h);put(M.cement2,u0-.1,u1+.1,h,h+.05,-.03,T0+.03)}
      }else{
        for(let i=0;i<N;i++){const u0=mix1(a,b,i/N),u1=mix1(a,b,(i+1)/N),l=loss((u0+u1)/2),t=h*(1-l*.8)+(l>.05?(r()-.5)*.1:0);put(mat,u0,u1,0,t,.02,T0);put(in_,u0,u1,0,t,0,.02);if(l<.06)put(M.cement2,u0,u1,t,t+.05,-.035,T0+.035);else if(r()<.5){const g=mix1(u0,u1,.5);x?K.rod(M.rust,(c0+c1)/2,q.y+t-.05,g,(c0+c1)/2+.03,q.y+t+.16,g+.04,.007,4):K.rod(M.rust,g,q.y+t-.05,(c0+c1)/2,g+.04,q.y+t+.17,(c0+c1)/2,.007,4)}}
        if(style==='rail'){const c=(c0+c1)/2,V=(u,y)=>x?[c,q.y+y,u]:[u,q.y+y,c],m=Math.max(1,Math.round((b-a)/1.15)),e=.08
          for(let i=0;i<=m;i++){const u=mix1(a+e,b-e,i/m);if(later&&blot(u*1.3,9)>.72)continue;const lean=later?(r()-.5)*.12:0;K.rod(M.rail,...V(u,.42),...V(u+lean,1.0),.017,6)}
          const cut=later?[[a+e,mix1(a,b,.44)],[mix1(a,b,.58),b-e]]:[[a+e,b-e]];for(const [s,t] of cut)for(const [y,w] of [[1.0,.021],[.72,.011]])K.rod(M.rail,...V(s,y),...V(t,y-(later?.06*r():0)),w,w>.02?8:5)}
      }
    }
  }
  coats(K,ctx,M,r)
  facades(K,ctx,M,P,r)
  stairs(K,ctx,M,r)
  gangways(K,ctx,M,r)
}
// Pierced cement blocks, a rosette or crossed bars in each; real holes.
function blocks(K,ctx,r,m,x,at,n,a,b,y0,y1,kind){
  const s=.235,c=Math.max(1,Math.round((b-a)/s)),k=Math.max(1,Math.round((y1-y0)/s)),w=(b-a)/c,h=(y1-y0)/k,d=at+n*T0/2,D=.1,V=(u,y)=>x?[d,y,u]:[u,y,d],bar=(u0,v0,u1,v1,t)=>K.beam(m,V(u0,v0),V(u1,v1),D,t,x?[0,u0===u1?0:1,u0===u1?1:0]:[u0===u1?1:0,u0===u1?0:1,0])
  for(let i=0;i<=c;i++)bar(a+i*w,y0,a+i*w,y1,.03);for(let j=0;j<=k;j++)bar(a,y0+j*h,b,y0+j*h,.03)
  for(let i=0;i<c;i++)for(let j=0;j<k;j++){if(ctx.later&&r()<.22)continue;const u=a+(i+.5)*w,v=y0+(j+.5)*h
    if(kind){const R=Math.min(w,h)*.34;let p=null;for(let q=0;q<=8;q++){const t=q/8*TAU,z=[u+Math.cos(t)*R,v+Math.sin(t)*R];if(p)K.beam(m,V(...p),V(...z),D*.8,.022,x?[1,0,0]:[0,0,1]);p=z}}
    else for(const e of [-1,1])K.beam(m,V(u-w/2,v-e*h/2),V(u+w/2,v+e*h/2),.022,D*.8,x?[1,0,0]:[0,0,1])}
}
function coats(K,ctx,M,r){
  const {later}=ctx,{a,b,c,d,e}=roof,up=(q,k=.003)=>q.y+k
  // a: cement screed, joints filled with tar every two and a half metres, a few mended places.
  for(let x=a.x0+2.2;x<a.x1-.4;x+=2.2)K.span(M.tar,x-.011,x+.011,a.y,up(a),a.z0,a.z1);for(let z=a.z0+2.17;z<a.z1-.4;z+=2.17)K.span(M.tar,a.x0,a.x1,a.y,up(a,.0035),z-.011,z+.011)
  for(const [x,z,s,q,i] of [[-3.1,8.2,.75,.5,1],[-6.4,12.1,.5,.9,2],[-2.4,15.7,.8,.6,3],[-9.2,8.6,.55,.45,4]])K.blob(M.cement2,x,up(a,.006),z,s,q,i)
  // b: green waterproof coat, rolled up the walls, worn through to the cement on the way across.
  if(!later){for(const [x0,z0,x1,z1] of [[b.x0,b.z0+.001,b.x0+.004,10.35-1.5],[b.x0,10.35,b.x0+.004,b.z1],[3.55,b.z0,6.7,b.z0+.004]])K.span(M.greenDark,x0,x1,b.y,b.y+.2,z0,z1)}
  for(const [x,z,s,q,i] of [[2.4,9.5,.62,.4,5],[4.1,10.4,.5,.3,6],[6.7,11.9,.42,.7,7],[7.6,8.3,.75,.42,8],[2.9,4.1,.6,.55,9]])K.blob(M.cement2,x,up(b),z,s,q,i)
  for(const [x,z,s,q,i] of [[5.3,8.6,.6,.25,10],[10.4,15.3,.7,.3,12]])K.blob(M.greenDark,x,up(b),z,s,q,i)
  // c: red quarry tiles with a cement border where the washing hangs.
  const tile=art(768,768,(g,w)=>{const q=random(9),n=12,s=w/n;g.fillStyle=later?'#6d675a':'#7a726a';g.fillRect(0,0,w,w);for(let i=0;i<n;i++)for(let j=0;j<n;j++){const h=8+q()*9,l=(later?31:33)+q()*9;g.fillStyle=`hsl(${h} ${later?18+q()*10:38+q()*13}% ${l}%)`;g.fillRect(i*s+2.4,j*s+2.4,s-4.8,s-4.8);g.fillStyle='rgba(255,230,200,.07)';g.fillRect(i*s+2.4,j*s+2.4,s-4.8,2);g.fillStyle='rgba(20,8,4,.2)';g.fillRect(i*s+2.4,j*s+s-5,s-4.8,2.5);if(q()<.07){g.strokeStyle='rgba(30,20,15,.7)';g.lineWidth=1.3;g.beginPath();g.moveTo(i*s+q()*s,j*s+3);g.lineTo(i*s+q()*s,j*s+s-3);g.stroke()}}},0,.62)
  const tx=[-9.36,-.96],tz=[-7.4,-.2],S=2.4;for(let i=0;i<3.5;i++)for(let j=0;j<3;j++){const x0=tx[0]+i*S,z0=tz[0]+j*S,x1=Math.min(tx[1],x0+S),y=up(c,.006),flip=(i+j)&1;if(x1-x0<S-.01){K.quad(M.cement2,[x0,y-.002,z0+S],[x1,y-.002,z0+S],[x1,y-.002,z0],[x0,y-.002,z0]);continue}const p=[[x0,y,z0+S],[x1,y,z0+S],[x1,y,z0],[x0,y,z0]];K.quad(tile,...(flip?[p[2],p[3],p[0],p[1]]:p))}
  // e: tar felt in overlapping lengths. d: cement with tar seams along the middle.
  for(let x=e.x0,i=0;x<e.x1;x+=1.07,i++)K.span(i%3===1?M.tar:M.tarry,x,Math.min(e.x1,x+1.1),e.y,e.y+.005+.004*(i%2),e.z0,e.z1)
  for(const z of [-13.9,-16.1])K.span(M.tar,d.x0,d.x1,d.y,up(d),z-.012,z+.012);for(let x=d.x0+2.6;x<d.x1;x+=2.6)K.span(M.tar,x-.012,x+.012,d.y,up(d,.0035),d.z0,d.z1);for(const [x,z,s,q,i] of [[2.2,-13.4,.9,.5,21],[6.1,-15.7,.5,.8,22],[-2.1,-16.4,.6,.45,23]])K.blob(M.tar,x,up(d,.006),z,s,q,i)
  // Round gratings over the drains, in a shallow dark ring.
  for(const [x,y,z] of [[-1.5,0,17.4],[-11.6,0,5.5],[11.5,.24,3.35],[2,.24,15.5],[-.5,2.4,-7.5],[8.5,2.4,-6.2],[8.5,4.4,-12.6]]){K.disc(M.tar,x,y+.004,z,.17,18);for(let i=0;i<7;i++){const t=(i/6-.5)*.2,l=Math.sqrt(.0121-t*t)||.02;K.beam(M.iron,[x+t,y+.02,z-l],[x+t,y+.02,z+l],.012,.014)}const p=[];for(let i=0;i<=16;i++)p.push([x+Math.cos(i/16*TAU)*.115,y+.018,z+Math.sin(i/16*TAU)*.115]);K.tube(M.iron,p,5,.011)}
}
function facades(K,ctx,M,P,r){
  const {now,later}=ctx,glow=(x,y,z,n,p,c=0xffbd78)=>{if(now)ctx.lamp(x,y,z+n*.3,c,p,{dir:[0,-.1,n],size:[1.3,1],range:7})}
  const simple=(F,u,v,w,h,lit)=>{const m=lit&&now?(lit>1?M.warm:M.amber):M.dark;F.span(m,u,u+w,v,v+h,-.004,.02);for(const [a,b,c,d] of [[u-.04,u+w+.04,v-.05,v],[u-.04,u+w+.04,v+h,v+h+.04],[u-.04,u,v,v+h],[u+w,u+w+.04,v,v+h],[u+w/2-.018,u+w/2+.018,v,v+h]])F.span(M.cement2,a,b,c,d,-.05,.01)}
  const cooler=(F,u,v)=>{F.span(M.white,u,u+.78,v,v+.54,-.36,-.08);for(let i=0;i<4;i++)F.span(M.iron,u+.06,u+.5,v+.1+i*.1,v+.112+i*.1,-.372,-.36);F.bar(M.iron,u+.08,v-.02,-.02,u+.08,v-.02,-.4,.035);F.bar(M.iron,u+.7,v-.02,-.02,u+.7,v-.02,-.4,.035)}
  // Walls one looks at across the gaps have real windows with bars. Panes stand proud of the wall: behind them is solid.
  const pane=(F,x,w,y,h,lit,g)=>{const m=lit&&now?[M.warm,M.amber][lit-1]:M.dark;F.span(m,x,x+w,y,y+h,-.012,0);const n=Math.max(2,Math.round(w/.7));for(let i=0;i<=n;i++){const u=mix1(x,x+w,i/n);F.span(M.galv,u-.022,u+.022,y,y+h,-.05,-.012)}for(const v of [y,y+h-.045,y+h*.7])F.span(M.galv,x,x+w,v,v+.045,-.046,-.012);F.span(M.cement2,x-.1,x+w+.1,y-.08,y,-.16,0);F.span(M.cement2,x-.12,x+w+.12,y+h+.03,y+h+.1,-.3,0);if(g>=0)P.grille(F,r,x-.03,x+w+.03,y-.02,y+h+.02,g,g,g%2?.3:0)
    if(lit&&now&&!later)for(const [s,e] of [[.02,.2],[.8,.98]])P.drape(F,M.cloth,x+w*s,x+w*e,y+.04,y+h-.05,-.02,.006)}
  {const q=roof.c,F=frameZ(K,1,0,q.z1+T0);for(const [x,w,lit,g] of [[-8.7,1.7,1,3],[-5.7,1.5,0,2],[-3.2,1.9,2,0]]){pane(F,x,w,.72,1.12,lit,g);if(lit)glow(x+w/2,1.3,q.z1+T0,1,.24)}cooler(F,-6.9,.85);P.drain(F,r,-.4,-13,2.1);P.drain(F,r,-9.2,-13,2.1,M.pvc);for(const y of [-2.4,-5.5,-8.6,-11.7])for(const [x,w,l] of [[-11.2,1.2,0],[-8.7,1.7,(y*7|0)%3===0?2:0],[-5.7,1.5,1],[-3.2,1.9,0]])simple(F,x,y,w,1.15,l)
    F.rod(M.galv,-6.2,.2,-.55,-1.2,.2,-.55,.013,5);for(const u of [-6.1,-1.3])F.bar(M.iron,u,.2,0,u,.2,-.56,.03)}
  {const q=roof.e,F=frameZ(K,1,0,q.z1+T0);pane(F,4.5,1.5,.75,1.05,2,5);glow(5.2,1.3,q.z1+T0,1,.22);pane(F,7.0,1.1,.75,1.05,0,1);for(const y of [-2.4,-5.5,-8.6,-11.7])for(const x of [2,4.5,7])simple(F,x,y,1.4,1.15,(x+y|0)%3===0?1:0);P.drain(F,r,8.7,-13,2.1);cooler(F,6.2,.2)}
  {const q=roof.d,F=frameZ(K,1,0,q.z1+T0);for(const [x,w,lit,g] of [[-6.9,1.6,2,2],[-4.3,1.3,0,4],[1.2,1.9,1,6],[5.2,1.6,0,0]]){pane(F,x,w,2.55,1.15,lit,g);if(lit)glow(x+w/2,3.1,q.z1+T0,1,.26)}cooler(F,3.5,2.7);cooler(F,7.2,2.9);P.drain(F,r,.6,-13,4.1);for(const y of [-.6,-3.7,-6.8,-9.9])for(const [x,w,l] of [[-6.9,1.6,0],[-4.3,1.3,1],[1.2,1.9,0],[5.2,1.6,y>-1?2:0]])simple(F,x,y,w,1.15,l)}
  // The other faces, seen past the parapets.
  const far=(F,u0,u1,top,s)=>{let i=0;for(let y=top-1.9;y>-13;y-=3.1)for(let u=u0+.7;u<u1-1.4;u+=2.5,i++)simple(F,u,y,1.4,1.15,(i*5+s)%7===0?2:(i*3+s)%8===1?1:0)}
  far(frame(K,-1,0,-roof.a.x1-T0),roof.a.z0,roof.a.z1,0,1);far(frame(K,1,0,roof.b.x0-T0),roof.b.z0,roof.b.z1,.24,2);far(frameZ(K,-1,0,roof.a.z0-T0),roof.a.x0,roof.a.x1,0,3);far(frame(K,1,0,roof.a.x0-T0),roof.a.z0,roof.a.z1,0,4);far(frame(K,-1,0,-roof.b.x1-T0),roof.b.z0,roof.b.z1,.24,5);far(frameZ(K,1,0,roof.a.z1+T0),roof.a.x0,roof.a.x1,0,6);far(frameZ(K,1,0,roof.b.z1+T0),roof.b.x0,roof.b.x1,.24,7);far(frameZ(K,-1,0,roof.b.z0-T0),roof.b.x0,roof.b.x1,.24,9);far(frame(K,-1,0,-roof.e.x1-T0),roof.e.z0,roof.e.z1,2.4,10);far(frame(K,1,0,roof.c.x0-T0),roof.c.z0,roof.c.z1,2.4,11);far(frame(K,-1,0,-roof.c.x1-T0),roof.c.z0,roof.c.z1,2.4,12);far(frame(K,1,0,roof.e.x0-T0),roof.e.z0,roof.e.z1,2.4,13);far(frameZ(K,-1,0,roof.c.z0-T0),roof.c.x0,roof.c.x1,2.4,14)
}
// Iron stairs: channels, folded treads with a grip, pipe rails on both sides.
function stairs(K,ctx,M,r){
  const {later}=ctx
  for(const k in steps){const [x0,x1,za,zb,ya,yb]=steps[k],n=Math.round((yb-ya)/.16),dz=(zb-za)/n,dy=(yb-ya)/n,s=Math.sign(dz)
    for(const x of [x0+.03,x1-.03]){K.beam(M.iron,[x,ya-.1,za],[x,yb-.1,zb],.05,.2);K.beam(M.iron,[x,ya-.35,za-s*.05],[x,ya+.02,za-s*.05],.06,.06)}
    for(let i=0;i<n;i++){const y=ya+(i+1)*dy,z=za+i*dz,t=later&&blot(i*1.7,x0)>.7
      K.span(later?M.rust:M.galv,x0+.055,x1-.055,y-.012,y,Math.min(z,z+dz)-.012,Math.max(z,z+dz)+.012);K.span(M.iron,x0+.055,x1-.055,y-.05,y-.012,z-.006,z+.006)
      if(!later)for(const q of [.12,.3])K.span(M.iron,x0+.08,x1-.08,y,y+.004,z+dz*q-.006,z+dz*q+.006)}
    const m=Math.max(2,Math.round(Math.abs(zb-za)/1.05)),at=t=>[mix1(ya,yb,t),mix1(za,zb,t)]
    for(const [x,e] of [[x0-.035,-1],[x1+.035,1]]){
      for(let i=0;i<=m;i++){const [y,z]=at(i/m);if(later&&blot(i*2.1+e,ya)>.66)continue;K.rod(M.rail,x,y-.12,z,x+(later?e*.05*r():0),y+.95,z,.019,7)}
      for(const [h,w] of [[.95,.023],[.5,.012]]){const [a,b]=[at(0),at(later&&e>0?.62:1)];K.rod(M.rail,x,a[0]+h,a[1],x,b[0]+h-(later?.05:0),b[1],w,8)}
      if(!later){const [y,z]=at(1);K.pipe(M.rail,[[x,y+.95,z],[x,y+.95,z+s*.2],[x,y+.5,z+s*.2],[x,y+.5,z]],.019)}
    }
    // Long struts to the wall of the higher house.
    const [ym,zm]=at(.55);for(const x of [x0+.03,x1-.03])K.beam(M.iron,[x,ym-.2,zm],[x,yb-1.6,zb-s*.0],.05,.05)
  }
}
// Scaffold boards over the gaps between the houses, tied down, with a pipe to hold on to.
function gangways(K,ctx,M,r){
  const {later}=ctx
  planks.forEach(([x0,z0,x1,z1,y],k)=>{const n=5,w=(z1-z0)/n,a=x0-.18,b=x1+.18,low=y-.04
    for(const z of [z0+.16,z1-.16])K.beam(M.iron,[a+.05,low-.05,z],[b-.05,low-.05,z],.07,.09)
    for(let i=0;i<n;i++){const z=z0+(i+.5)*w,d=(r()-.5)*.05,g=later&&i===3&&k===0;K.beam([M.bare,M.wood,M.bare][(i+k)%3],[a+r()*.12,y-.022,z],[g?mix1(a,b,.55):b-r()*.12,y-.022+(later?d*.1:0),z+d*.2],w-.014,.036);for(const x of [a+.2,b-.2])K.ball(M.rust,x,y-.003,z-.05,.008,.004,.008,6,3)}
    for(const x of [mix1(a,b,.12),mix1(a,b,.88)])K.beam(M.wood2,[x,low-.02,z0+.02],[x,low-.02,z1-.02],.09,.035)
    const e=z0-.05;{for(const t of [.02,.5,.98]){const x=mix1(x0,x1,t);K.rod(M.rail,x,y-.15,e,x+(later?.05*(r()-.5):0),y+.98,e,.018,7)}K.rod(M.rail,x0-.1,y+.98,e,x1+.1,y+.98-(later?.07:0),e,.021,8);K.rod(M.rail,x0,y+.55,e,x1,y+.55,e,.011,6)}
    const f=z1+.05;for(const x of [x0+.02,x1-.02])K.rod(M.rail,x,y-.15,f,x,y+.95,f,.018,7);if(!later)K.wire(M.wood,[x0+.02,y+.9,f],[x1-.02,y+.9,f],.12,.011,12,6)
  })
}
