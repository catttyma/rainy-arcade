// Thirty-six townhouses, each hand-specified below so that no two neighbours share a recipe.
import {paint,random} from '../kit.js'
import {frame,glyph} from './buildings-mesh.js'
import {parts} from './buildings-parts.js'
import {later as L} from './buildings-ruin.js'
const TAU=Math.PI*2
// style storeys wall finish accent pattern roof(s shed, t tower, p plain, r railing, b breeze block, g gable)
const rows={
  1:['cage 4 b9b39e mosaic 6f8f86 2 st','bal 5 c9b48f mosaic 8a5a44 0 bt','grid 4 a7a79c stone 4f7480 5 p','bay 6 8f9d98 mosaic d0c9b4 1 rt','baroque 3 8a4a38 brick cfc6b0 3 g','bal 4 a9705c mosaic d9cdb0 6 st',
    'rib 5 b7ac98 stone 6d5a48 4 bt','cage 3 7f9aa0 mosaic d8d3c2 3 s','round 5 cbbf9f plaster 8f5f48 5 rt','baroque 3 b3a68c stone d8d0bb 1 g','bal 5 8fa08c mosaic c9bf9f 7 s','metal 4 9aa0a0 corrugated 50707c 0 pt',
    'grid 6 c4b8a6 mosaic a5523e 2 rt','cage 4 d1c4b0 plaster 5d7a6a 4 sb','bay 3 7d4b3e mosaic cbbf9f 6 bt','rib 4 97a3a3 stone 39505a 1 s','bal 6 bfae8e mosaic 6c4a3a 5 rt','baroque 3 93523f brick d6cdb6 2 g'],
  '-1':['bal 4 9fa9a6 mosaic 5b6d78 3 st','grid 5 b59a7c mosaic e0d6bf 7 bt','baroque 3 8f5140 brick d3c9b3 5 g','cage 5 c3bfae mosaic a5563f 1 st','rib 4 a89e8b stone 58695f 6 p','bay 5 a8b3a4 mosaic 7a4638 2 rt',
    'bal 3 c7b99c plaster 5c7f7c 1 s','round 4 8b8f8c stone c8b27c 7 pt','cage 6 b7a48a mosaic 46626c 5 st','grid 3 7f9088 mosaic d6cbb0 0 b','baroque 3 bcae92 stone 8a4a38 6 g','metal 5 a3a296 corrugated 8c4a38 3 s',
    'bal 5 b07660 mosaic d9ceb4 2 bt','rib 6 c8c1ae stone 7c6a52 7 rt','cage 4 93a7a6 mosaic e1d8c4 4 s','bay 4 c6b491 plaster 5a7a80 0 bt','round 5 a96f58 mosaic d8ccb0 3 rt','grid 4 bab6a8 stone 47675c 6 st'],
}
// Houses round the temple forecourt, set back from the street line.
const extra={1:['cage 4 a9a08a mosaic 5a7a72 5 st','bal 5 b98a6c mosaic d8ccb0 2 rt','grid 3 9aa39c stone 6b5140 1 b'],'-1':['bay 4 b4a88e mosaic 6f4a3c 3 st','cage 5 8d9c98 mosaic cfc6ae 0 pt','bal 3 c0b292 plaster 4f6f74 6 s']}
for(const s of [-1,1])rows[s].push(...extra[s])
export const storeys=(s,i)=>+rows[s][i].split(' ')[1]
export const floorY=3.72,rise=(s,i)=>3.02+((i*7+(s>0?3:0))%5)*.075
export const topOf=(s,i)=>floorY+(storeys(s,i)-1)*rise(s,i)

export async function buildHouses(B,ctx,M){
  const {now,later}=ctx,P=parts(B,ctx,M),{iron,cloth}=P,fade=c=>L.fade(later,c),conc=M.concrete,rebar=M.rebar
  const slabM=paint(fade(0x8f8c82),.9,0,{finish:'concrete'}),deep=paint(later?0x4b4a40:0x3a3936,.95,0,{finish:'plaster'}),sideM=[0x8e8b80,0x9a9384,0x7c7f79,0x8a7f70].map(c=>paint(fade(c),.92,0,{finish:'plaster'}))
  const lampOn=paint(0xfff0d0,.3,0,{glow:6}),lampOff=paint(0xb7b5aa,.5),sideLit=paint(0xffd08a,.4,0,{glow:.7}),sideDark=paint(later?0x23292a:0x10171a,.1)

  const styles={
    // Mosaic front with wide sliding windows behind projecting iron cages.
    cage({F,r,wall,acc,H,kind,mi,wallOf,lit,i},y,f){
      const wide=(i+f)%2,W=wide?[[.55,2.95],[3.45,4.5]]:[[.55,1.75],[2.25,4.5]],a=y+.86,b=y+2.3
      wallOf(wall,y,y+H,W.map(([p,q])=>[p,q,a,b]));F.span(acc,0,5,y+H-.3,y+H-.06,-.025,0,1);F.span(acc,0,5,y+.06,y+.42,-.018,0,1);F.span(P.sill,0,5,y+H-.06,y+H+.02,-.09,0,1)
      W.forEach(([p,q],k)=>{const small=q-p<1.3;P.window(F,r,p,q,a,b,{lit:lit(.42),frame:(i>>1)%4,frost:small&&k===1&&r()<.6});if((f+k+i)%4!==3)P.grille(F,r,p-.06,q+.06,a-.1,b+.06,kind+(small?3:0),mi+(f>1?1:0),small?.24:.38);else P.awning(F,r,p-.15,q+.15,b+.3,{c:mi})})
    },
    // Recessed balcony across the whole width.
    bal({F,r,wall,acc,H,kind,mi,wallOf,lit,i},y,f,last){
      const D=1.25,mode=(i*2+f)%5,on=lit(.5);F.span(wall,0,.2,y,y+H,0,D);F.span(wall,4.8,5,y,y+H,0,D);F.span(wall,.2,4.8,y+H-.42,y+H-.1,0,.2);F.span(P.sill,.2,4.8,y+H-.16,y+H-.1,.2,D);F.span(acc,0,5,y-.1,y+.06,-.05,.1,1)
      F.box(paint(fade(0x8c5a48),.4,0,{finish:'terrazzo'}),2.5,y+.012,.7,4.6,.024,1.1)
      const W=i%2?[[.5,1.5,y+.05,y+2.25],[1.75,4.4,y+.85,y+2.25]]:[[.6,2.9,y+.05,y+2.3],[3.4,4.5,y+.95,y+2.2]]
      wallOf(paint(fade([0xb8b09c,0x9faea4,0xc4b190,0xa3a8aa][i%4]),.85,0,{finish:'plaster'}),y,y+H-.1,W,.2,4.8,D,D+.15)
      W.forEach(([p,q,a,b],k)=>P.window(F,r,p,q,a,b,{d:D+.07,lit:k?lit(.4):on,frame:(i+f)%4,n:q-p>1.4?3:1,frost:q-p<1.2&&r()<.5,sill:0}))
      const lamp=on||r()<.3;F.box(now&&lamp?lampOn:lampOff,2.6,y+H-.2,.75,.26,.07,.26);if(now&&lamp&&f<2&&i%3===0)ctx.lamp(...F.P(2.5,y+2.2,.6),0xffd9a0,.3,{range:5})
      if(later&&r()<.3){F.rbox(wall,1.2+r()*2.4,y+.3,-.15,1.9,.8,.14,1.1,.1,.24);for(let k=0;k<9;k++)F.tube(rebar,[[.5+k*.48,y-.02,.05],[.5+k*.48+r()*.1,y+.2+r()*.3,-.05-r()*.15],[.5+k*.48+r()*.2,y+.1+r()*.5,-.3]],.009,4);return}
      if(mode===0||mode===3){const m=mode?acc:wall;F.span(m,.2,4.8,y,y+.92,0,.14);F.span(P.sill,.16,4.84,y+.92,y+.99,-.05,.19);if(mode)for(let k=0;k<4;k++)F.span(wall,.5+k*1.05,1.35+k*1.05,y+.22,y+.74,-.03,0,1)}
      else if(mode===1){F.span(wall,.2,4.8,y,y+.2,0,.14);P.breeze(F,r,P.sill,.2,4.8,y+.2,y+.92,.02,i%3);F.span(P.sill,.16,4.84,y+.92,y+.99,-.03,.17)}
      else P.railing(F,r,.2,4.8,y+.12,y+1.02,.06,kind+f,mi)
      if(mode===3||(mode===4&&!last)){ // a later owner glazed or barred it in
        if(mode===3)P.window(F,r,.2,4.8,y+.99,y+H-.42,{d:.06,n:6,frame:0,transom:0,lit:0,sill:0});else P.grille(F,r,.2,4.8,y+1.06,y+H-.44,kind+1,mi+2)
      }else P.laundry(F,r,.4,4.6,y+H-.62,.45)
      if(r()<.7&&mode!==3)for(let k=0;k<3;k++)P.pot(F,r,.5+r()*4,y+.02,.4)
      if(mode!==3)for(let k=0,q=r()*3|0;k<q;k++)P.pot(F,r,.6+r()*3.8,y+(mode===2||mode===4?.02:.99),.07)
    },
    // Washed-stone fins and ribbon windows.
    rib({F,r,wall,acc,H,kind,mi,wallOf,lit,i},y,f){
      const k=i%2?5:4,w=5/k,a=y+.95,b=y+H-.55,on=lit(.35);wallOf(wall,y,y+H,[[.24,4.76,a,b]],0,5,.12,.3)
      for(let q=0;q<k;q++)P.window(F,r,Math.max(.24,q*w+.09),Math.min(4.76,(q+1)*w-.09),a,b,{d:.2,lit:on&&r()<.75,frame:3,n:2,transom:0,sill:0})
      for(let q=0;q<=k;q++){const u=Math.min(4.89,Math.max(.11,q*w));F.span(wall,u-.09,u+.09,y,y+H,-.16,.24)}
      for(let q=0;q<k;q++)F.span(acc,q*w+.1,(q+1)*w-.1,y+.16,a-.16,.09,.12,1);F.span(P.sill,0,5,a-.09,a-.01,-.02,.14);if(f===0&&i%2)P.grille(F,r,.24,4.76,a,b,kind,mi)
    },
    // Brick and white stone shop-house of the 1910s-20s.
    baroque({F,r,wall,acc,H,wallOf,lit},y,f){
      const c=f?[[.62,1.52],[1.98,3.02],[3.48,4.38]]:[[.6,2.14],[2.86,4.4]],vs=y+(f?1.78:1.52),a=y+.62
      wallOf(wall,y,y+H,c.map(([p,q])=>[p,q,a,vs+(q-p)/2]),0,5,0,.3)
      for(const [p,q] of c){
        const m=(p+q)/2,R=(q-p)/2,A=Array.from({length:13},(_,j)=>{const t=Math.PI*(1-j/12);return[m+Math.cos(t)*R,vs+Math.sin(t)*R]}),t1=vs+R+.002
        F.prism(wall,[...A.slice(0,7),[p,t1]],0,.3,false);F.prism(wall,[...A.slice(6),[q,t1]],0,.3,false)
        for(let j=0;j<11;j++){const t=Math.PI*(j+.5)/11;if(later&&r()<.08)continue;F.rbox(j%2?wall:acc,m+Math.cos(t)*(R+.13),vs+Math.sin(t)*(R+.13),-.015,(R+.13)*Math.PI/11*.97,.27,.1,0,0,Math.PI/2-t)}
        F.span(acc,m-.1,m+.1,vs+R-.02,vs+R+.36,-.1,0);F.span(acc,p-.16,q+.16,a-.13,a,-.12,.1);for(const u of [p,q])F.span(acc,u-.11,u+.11,vs-.12,vs,-.06,.05)
        const on=lit(.45),g=now&&on?paint(0xffc26a,.4,0,{glow:.8}):sideDark;P.window(F,r,p,q,a,vs,{d:.2,lit:on,frame:1,transom:0,sill:0})
        if(!later||r()<.4)F.prism(g,A,.21,.23,false);for(let j=1;j<4;j++){const t=Math.PI*j/4;F.bar(P.alu[1],m,vs,.19,m+Math.cos(t)*R,vs+Math.sin(t)*R,.19,.03,.03)}F.span(P.alu[1],p,q,vs-.03,vs+.03,.16,.22)
        if(!f){for(let j=0;j<9;j++){const u=p+(j+.5)*(q-p)/9;if(later&&r()<.3)continue;F.B.lathe(acc,...F.P(u,a,-.16),[[.045,0],[.03,.05],[.06,.16],[.03,.3],[.045,.36]],8)}F.span(acc,p-.1,q+.1,a+.36,a+.43,-.23,-.09);F.span(acc,p-.14,q+.14,a-.12,a,-.26,-.1)}
      }
      for(const u of [.24,4.76,...(f?[]:[2.5])]){F.span(wall,u-.2,u+.2,y+.1,y+H-.42,-.09,0);for(let q=y+.5;q<y+H-.75;q+=.52)F.span(acc,u-.21,u+.21,q,q+.11,-.1,0);F.span(acc,u-.25,u+.25,y+H-.54,y+H-.42,-.15,0);F.span(acc,u-.22,u+.22,y+H-.66,y+H-.6,-.12,0);F.span(acc,u-.24,u+.24,y,y+.2,-.14,0)}
      for(const [e,g,d] of [[.42,.3,.1],[.3,.2,.17],[.2,.08,.25]])F.span(acc,0,5,y+H-e,y+H-g,-d,0);for(let k=0;k<22;k++)F.span(acc,.06+k*.225,.17+k*.225,y+H-.4,y+H-.3,-.18,0)
    },
    // Concrete egg-crate: deep frame, coloured infill.
    grid({F,r,wall,acc,H,kind,mi,wallOf,lit,i},y,f){
      const k=i%2?3:2,w=5/k,a=y+.95,b=y+H-.62;F.span(P.sill,0,5,y+H-.16,y+H+.06,-.34,.12);for(let q=0;q<=k;q++){const u=Math.min(4.92,Math.max(.08,q*w));F.span(wall,u-.08,u+.08,y,y+H,-.3,.12)}
      wallOf(wall,y,y+H-.16,Array.from({length:k},(_,q)=>[q*w+.3,(q+1)*w-.3,a,b]),0,5,.1,.3)
      for(let q=0;q<k;q++){const u0=q*w+.3,u1=(q+1)*w-.3;P.window(F,r,u0,u1,a,b,{d:.2,lit:lit(.4),frame:(q+f)%2?0:2,n:2});F.span(acc,u0-.08,u1+.08,y+.14,a-.16,.06,.1,1);if((q+f+i)%2)P.grille(F,r,u0-.05,u1+.05,a-.05,b+.05,kind+q,mi,.26);else if(r()<.4)P.awning(F,r,u0-.1,u1+.1,b+.24,{out:.5})}
    },
    // Projecting square bay with a frosted bathroom window beside it.
    bay({F,r,wall,acc,H,kind,mi,wallOf,lit,i},y,f){
      const u0=i%2?.5:1.5,u1=u0+3,a=y+.8,b=y+2.35,d=-.38,x=i%2?[3.85,4.65]:[.35,1.15],on=lit(.55);wallOf(wall,y,y+H,i%2?[[u0,u1,a,b],[...x,a+.35,b]]:[[...x,a+.35,b],[u0,u1,a,b]])
      F.span(acc,u0-.12,u1+.12,a-.28,a,d-.04,0);F.span(acc,u0-.12,u1+.12,b,b+.2,d-.04,0);F.span(P.sill,u0-.18,u1+.18,b+.2,b+.27,d-.12,0);for(const u of [u0-.06,u1+.06])F.span(wall,u-.06,u+.06,a,b,d,0);for(let k=0;k<5;k++)F.span(P.sill,u0+k*.72,u0+.1+k*.72,a-.42,a-.28,-.24,0)
      P.window(F,r,u0,u1,a,b,{d:d+.08,lit:on,frame:(i>>1)%3,n:4,sill:0});if((f+i)%3===0)P.grille(F,r,u0-.1,u1+.1,a,b,kind,mi,.52);P.window(F,r,x[0],x[1],a+.35,b,{lit:lit(.5),frost:1,n:1});if(r()<.6)P.grille(F,r,x[0],x[1],a+.35,b,kind+2,mi)
      if(now&&on&&f===0&&i%2)ctx.lamp(...F.P(2.5,b,d-.35),0xffcf90,.25,{range:5})
    },
    // Streamlined 1950s front: speed lines, portholes and a glass-brick stair.
    round({F,r,wall,acc,H,mi,kind,wallOf,lit},y){
      const a=y+.9,b=y+2.2,q=.42,cy=y+1.55,cu=4.1;wallOf(wall,y,y+H,[[.4,1.05,y+.3,y+H-.3],[1.55,3.2,a,b],[cu-q,cu+q,cy-q,cy+q]])
      const gb=now&&lit(.8)?paint(0xffdfa8,.35,0,{glow:.55}):paint(later?0x5e665c:0x26353a,.25);F.span(gb,.4,1.05,y+.3,y+H-.3,.1,.14,1);for(let k=1;k<3;k++)F.span(P.sill,.4+k*.217-.012,.4+k*.217+.012,y+.3,y+H-.3,.07,.1);for(let v=y+.3;v<y+H-.3;v+=.22)F.span(P.sill,.4,1.05,v,v+.024,.07,.1)
      const O=Array.from({length:9},(_,k)=>{const t=k/8*Math.PI/2;return[Math.cos(t)*q,Math.sin(t)*q]});for(const [m,n] of [[1,1],[-1,1],[-1,-1],[1,-1]])F.prism(wall,[...O.map(([p,v])=>[cu+p*m,cy+v*n]),[cu+q*m,cy+q*n]],0,.2,false)
      F.tube(acc,Array.from({length:25},(_,k)=>[cu+Math.cos(k/24*TAU)*(q+.04),cy+Math.sin(k/24*TAU)*(q+.04),-.02]),.055,6);P.window(F,r,cu-q,cu+q,cy-q,cy+q,{d:.13,lit:lit(.5),frost:1,n:1,sill:0});F.bar(P.alu[1],cu-q,cy,.08,cu+q,cy,.08,.035,.03)
      P.window(F,r,1.55,3.2,a,b,{lit:lit(.45),frame:1});P.grille(F,r,1.55,3.2,a,b,kind,mi)
      for(const e of [0,.12,.24])F.span(acc,1.3,5,y+.34+e,y+.4+e,-.05,0,1);F.span(P.sill,1.25,5,b+.16,b+.26,-.42,0);F.span(acc,1.25,5,b+.18,b+.24,-.44,-.42)
    },
    // Refaced in ribbed metal; strip windows and cover battens.
    metal({F,r,wall,acc,H,mi,wallOf,lit},y,f){
      const a=y+1.0,b=y+2.1,W=f%2?[[.6,4.4]]:[[.5,1.9],[2.6,4.5]];wallOf(wall,y,y+H,W.map(([p,q])=>[p,q,a,b]));for(let k=0;k<=4;k++)F.span(P.sill,k*1.21+.05,k*1.21+.13,y,a-.1,-.035,0,1);F.span(acc,0,5,y+H-.2,y+H-.02,-.07,0,1)
      for(const [p,q] of W){P.window(F,r,p,q,a,b,{lit:lit(.35),frame:0,transom:0});F.span(P.alu[0],p-.06,q+.06,b,b+.07,-.14,0);if(r()<.5)P.grille(F,r,p,q,a,b,0,mi,.2)}
    },
  }

  function rooftop({F,r,wall,acc,H,kind,mi,i,s},code,y,style){
    const fall=later&&r()<.55,at=fall?.8+r()*2.6:9,gap=[at,Math.min(4.9,at+1.1+r()*.6)]
    const par=(h,m=wall)=>{ // parapet with one stretch fallen out in later
      if(!fall){F.span(m,0,5,y,y+h,0,.16);F.span(P.sill,0,5,y+h,y+h+.08,-.06,.22);return}
      F.span(m,0,gap[0],y,y+h,0,.16);F.span(m,gap[1],5,y,y+h,0,.16);F.span(P.sill,0,gap[0]-.1,y+h,y+h+.08,-.06,.22);F.span(P.sill,gap[1]+.1,5,y+h,y+h+.08,-.06,.22);F.prism(m,L.ragged(gap[0],gap[1],y,y+h*.3,r,.3,.13),0,.16)
      for(let k=0;k<5;k++){const u=gap[0]+.1+k*.28;if(u<4.9)F.tube(rebar,[[u,y+.1,.08],[u,y+.5,.05],[u+r()*.3-.15,y+.75,-.1-r()*.35]],.009,4)}
      const p=F.P((gap[0]+gap[1])/2,.12,-.7);B.rbox(m,p[0],p[1]+.12,p[2],.95,.17,1.2,.12,r()*2,.2*s);for(let k=0;k<7;k++)B.rbox(k%2?m:M.chunk,p[0]+(r()-.5),p[1],p[2]+(r()-.5)*1.7,.1+r()*.22,.08+r()*.12,.12+r()*.2,r(),r()*3,r())
    }
    F.span(acc,0,5,y-.12,y+.02,-.1,0,1)
    if(style==='baroque')return gable(F,r,wall,acc,y,i)
    const shed=code.includes('s')
    if(shed){par(.42);P.shed(F,r,.12,3.3+r()*1.5,y,2.45,.2,3.4,i+mi)}
    else if(code.includes('b')){F.span(wall,0,5,y,y+.3,0,.14);if(!fall)P.breeze(F,r,P.sill,.05,4.95,y+.3,y+1.02,.02,i%3);F.span(P.sill,0,5,y+(fall?.3:1.02),y+(fall?.36:1.1),-.04,.2)}
    else if(code.includes('r')){par(.35);P.railing(F,r,.1,4.9,y+.5,y+1.15,.08,kind+1,mi)}
    else par(.95)
    if(!shed)P.laundry(F,r,.5,3.6,y+1.75,.9)
    if(code.includes('t')){const u=i%2?3.9:1.2,high=shed?2.5:0;if(!high){F.span(sideM[i%4],u-1,u+1,y,y+2.2,1.5,4.2);F.span(P.sill,u-1.12,u+1.12,y+2.2,y+2.32,1.36,4.3);F.span(P.sheets[mi%5],u-.4,u+.4,y,y+1.9,1.47,1.5)}P.tower(B,F,r,u,y+(high||2.32),2.4,.66,1.45);if(i%2)P.tower(B,F,r,u-1.7,y+high,2.9,.5,1.2)}
    if(i%2===0)P.antenna(F,r,i%4?4.6:.4,y+.4,.5)
    for(let k=0;k<3;k++)F.tube(P.wire,[[1+k,y+.9,.1],[1.3+k,y+.3,-.05],[1.2+k*1.1,y-H*.6,-.045],[1.15+k,y-H-.2,-.04]],.009,4)
  }
  // Curved pediment with a carved shop name and urns.
  function gable(F,r,wall,acc,y,i){
    const half=[[2.5,0],[2.5,.62],[2.02,.62],[1.98,.8],[1.72,.98],[1.45,.98],[1.4,1.22],[1.2,1.56],[.86,1.72],[.8,1.98],[.45,2.2],[0,2.28]],Q=[...half.map(([a,b])=>[2.5+a,y+b]),...half.slice(0,-1).reverse().map(([a,b])=>[2.5-a,y+b])],split=later&&i%2===0
    const keep=Q.filter(p=>p[0]>1.7),poly=split?keep.concat([[1.7,y+1.1],[1.45,y+.7],[1.1,y+.8],[.8,y+.35],[.3,y+.4],[0,y+.2],[0,y]]):Q
    F.prism(wall,poly,-.02,.26);const out=split?keep:Q;for(let k=0;k<out.length-1;k++)F.bar(acc,out[k][0],out[k][1],.1,out[k+1][0],out[k+1][1],.1,.12,.4)
    F.span(acc,split?1.3:.1,4.9,y+.1,y+.22,-.09,0);const O=(q,n)=>Array.from({length:n+1},(_,k)=>[2.5+Math.cos(k/n*TAU)*q,y+1.38+Math.sin(k/n*TAU)*q,-.05]);F.tube(acc,O(.42,20),.06,6);F.prism(acc,O(.36,14).slice(0,-1).map(p=>[p[0],p[1]]),-.05,0,false)
    const name=['源昌','德豐','永興','和春','泰記','福成'][(i*5+(F.s>0?1:0))%6]
    const put=(ch,u,v,w)=>{for(const [a,b,c,d] of glyph(ch,26,26)){const p=u+(a-.5)*w*F.s,q=u+(c-.5)*w*F.s;F.span(wall,Math.min(p,q),Math.max(p,q),v+(.5-d)*w,v+(.5-b)*w,-.085,-.04,1)}}
    put(name[0],2.5,y+1.4,.5);F.span(acc,1.7,3.3,y+.34,y+.8,-.06,0);[...name,'號'].forEach((c,k)=>put(c,2.5+(k-1)*.44*F.s,y+.57,.4))
    for(const e of [-1,1])for(let k=0;k<3;k++)if(!split||e>0)F.tube(acc,Array.from({length:11},(_,j)=>{const t=j/10;return[2.5+e*(1.0+k*.34+Math.cos(t*7)*.2*(1-t*.8)),y+1.05-k*.2+Math.sin(t*7)*.2*(1-t*.8),-.03]}),.035,5)
    for(const u of [.24,1.02,3.98,4.76]){if(split&&u<2||later&&r()<.3)continue;F.B.lathe(acc,...F.P(u,y+(u<.5||u>4.5?.62:.98),.1),[[.13,0],[.13,.1],[.06,.14],[.05,.2],[.15,.34],[.16,.42],[.08,.5],[.1,.54],[.03,.66],[.001,.72]],10)}
    F.span(sideM[i%4],.2,4.8,y,y+.6,.26,3)
  }
  // Broken top: jagged walls, a slab hanging by its bars, open rooms.
  function crown({F,r,wall,s},y,h){
    for(const [a,b,q] of [[0,1.3,.9],[1.3,2.6,.3],[3.4,5,.65]])F.prism(wall,L.ragged(a,b,y,y+h*q*(.6+r()*.5),r,.5,.18),0,.2)
    for(const u of [0,4.84])B.prism(M.brick,[[.2,y],[6.4,y],...Array.from({length:11},(_,k)=>[6.4-k*.62,y+h*(.2+.07*(10-k))+r()*.5])],(a,b,c)=>F.P(u+c,b,a),0,.14)
    F.span(P.hollow2,.14,4.84,y,y+h*.8,6,6.1);F.rbox(slabM,2.9,y-.25,-.35,2.2,.17,1.5,.85,0,.06);F.rbox(slabM,1.7,y+h*.42,1.9,3,.16,2.6,-.5,.1,.12)
    for(let k=0;k<13;k++){const u=.3+k*.36,q=r();F.tube(rebar,[[u,y+.1,.1],[u+q*.1,y+.5+q*.7,.05],[u+q*.3-.1,y+.9+q*1.1,-.2*q],[u+q*.5-.2,y+1+q*.8,-.6*q-.1]],.011,4)}
    for(let k=0;k<8;k++)F.tube(rebar,[[2+k*.24,y-.75,-.9],[2+k*.24+r()*.1,y-1.05,-1.05],[2+k*.24+r()*.3,y-1.4-r()*.5,-1.02]],.01,4)
    L.rubble(B,F.P(3,y,1.6),1.7,.6,40,r,[M.chunk,M.brick,conc],rebar,1.8);L.rubble(B,F.P(3,.02,-.75),.75,.5,46,r,[M.chunk,M.brick,wall],rebar,2)
    B.rbox(wall,...F.P(3.4,.42,-.9),1.5,.18,1.9,.3,.5,.42*s);ctx.block(s*3.2,F.z0+3,1.5,3.4)
  }

  for(const s of [-1,1])for(let i=0;i<21;i++){
    const [style,ns,wc,fin,ac,pat,roof]=rows[s][i].split(' '),n=+ns,F=i<18?frame(B,s,-45+i*5):frame(B,s,47.2+(i-18)*5,10.6),r=random(3000+i*131+(s>0?7000:0)),H=rise(s,i),kind=+pat
    const wall=paint(fade(parseInt(wc,16)),fin==='mosaic'?.42:.82,fin==='corrugated'?.3:0,{finish:fin}),acc=paint(fade(parseInt(ac,16)),.6,0,{finish:fin==='brick'?'stone':fin==='corrugated'?'plain':'mosaic'})
    const gone=later?L.crown(s,i):0,live=n-1-gone,top=floorY+(n-1)*H,cut=floorY+live*H,mi=(i*3+(s>0?1:0))%6,lit=p=>r()<p
    const solid=(m,u0,u1,v0,v1,d0,d1)=>{
      if(later&&u1-u0>.35&&v1-v0>.35&&r()<.09){ // facing fallen away in a ragged bite, brick showing
        F.prism(m,L.ragged(u0,u1,v0,v0+(v1-v0)*(.35+r()*.4),r,.3,.16),d0,d1,false);F.span(M.brick,u0,u1,v0,v1,d0+.07,d1);return}
      F.span(m,u0,u1,v0,v1,d0,d1,1)}
    // Wall between openings [u0,u1,v0,v1], sorted along u.
    const wallOf=(m,v0,v1,holes,u0=0,u1=5,d0=0,d1=.2)=>{let u=u0;for(const [a,b,c,d] of holes){solid(m,u,a,v0,v1,d0,d1);solid(m,a,b,v0,c,d0,d1);solid(m,a,b,d,v1,d0,d1);u=b}solid(m,u,u1,v0,v1,d0,d1)}
    if(i>17){for(const u of [0,4.7])F.span(wall,u,u+.3,0,3.5,0,.4);F.span(P.sheets[i%5],.3,4.7,.1,2.9,.25,.3);F.span(acc,.3,4.7,2.9,3.5,.1,.3);F.span(conc,0,5,0,.1,-.5,.4);P.awning(F,r,.1,4.9,3.3,{out:.9,c:i%5})}
    const C={F,r,wall,acc,H,kind,mi,wallOf,lit,i,s}
    F.span(wall,0,5,3.5,floorY,0,.12);F.span(acc,0,5,3.5,3.6,-.03,0,1)
    // Body: party walls, rear, floors and dark rooms behind every opening.
    for(const u of [0,4.88])F.span(sideM[(i+(u?2:0))%4],u,u+.12,floorY,cut,.2,9)
    F.span(sideM[i%4],0,5,floorY,cut,8.9,9);for(let f=0;f<=live;f++)F.span(slabM,.1,4.9,floorY+f*H-.16,floorY+f*H,f&&style==='bal'?.2:.12,f===live?9:3.2);F.span(deep,.1,4.9,floorY,cut,3.1,3.2)
    for(let f=0;f<live;f++)styles[style](C,floorY+f*H,f,f===n-2)
    if(gone)crown(C,cut,Math.min(gone*H,3.4));else rooftop(C,roof,top,style)
    if(style!=='baroque'){P.drain(F,r,.16,floorY,cut-.1);if(i%3===1){F.rod(P.pvc,4.8,floorY,-.03,4.8,cut,-.03,.018,5);F.rod(P.pvc,4.74,floorY,-.03,4.74,cut-H,-.03,.014,5)}}
    // Side windows and cladding where a taller house looks over its neighbour.
    for(const [k,u] of [[-1,0],[1,5]]){
      const j=i+k,over=j<0||j===18||i===18&&j===17||!rows[s][j]?floorY:topOf(s,j),x=a=>u+k*a;if(cut-over<2.2)continue
      for(let v=cut-H;v>over+.2;v-=H)for(const d of [2.6,5.6]){if(r()<.35)continue;const on=now&&r()<.4
        F.box(P.sill,x(.03),v+.86,d,.1,.07,1.06);F.box(P.alu[0],x(.012),v+1.35,d,.03,.98,.96);F.box(on?sideLit:sideDark,x(.022),v+1.35,d,.03,.88,.86);F.box(P.alu[0],x(.03),v+1.35,d,.035,.9,.035)
        if(r()<.6)for(let q=0;q<8;q++)F.box(iron[mi],x(.12),v+1.35,d-.45+q*.13,.014,1,.014);F.box(P.sheets[mi%5],x(.2),v+1.98,d,.42,.03,1.2)}
      if(cut-over>2.8){F.rod(P.pvc,x(.07),over,3.9,x(.07),cut,3.9,.05,6);if(i%2)F.span(P.sheets[(i+3)%5],Math.min(x(0),x(.045)),Math.max(x(0),x(.045)),over,cut,6.8,9)}
    }
    if(i%6===5)await new Promise(q=>setTimeout(q))
  }
  P.air.finish()
}
