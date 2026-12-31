// 榕安宮: the front hall that closes the street. Swallowtail ridges, cut-porcelain ornament, dragon columns.
import * as T from 'three/webgpu'
import {mesh,paint,label,random,drawText,drawVertical} from '../kit.js'
import {later as L} from './buildings-ruin.js'
import {Builder} from './buildings-mesh.js'
import {breeze} from './breeze.js'
import {carved,coat,dyed,broken} from './carved.js'
const TAU=Math.PI*2

export function buildTemple(B,ctx,M){
  const {now,later}=ctx,r=random(1888),R=(a,b)=>a+(b-a)*r(),f=c=>L.fade(later,c),Z=50.6
  const stone=paint(f(0xa8a497),.7,0,{finish:'stone'}),stone2=paint(f(0x7f7b70),.75,0,{finish:'stone'}),lacquer=paint(f(0x8e1d17),.38),dark=paint(f(0x3a1510),.5),gold=paint(f(0xd6a036),.34,later?.2:.65),goldGlow=paint(later?0x9a8450:0xf0b848,.4,.4,{glow:later?0:.25}),green=paint(f(0x1f6f58),.4),blue=paint(f(0x23548c),.4),teal=paint(f(0x2f9c94),.35),pink=paint(f(0xd8627a),.4),white=paint(f(0xe2dccb),.4),orange=paint(f(0xc8641f),.32,0,{finish:later?'rust':'plain'}),orange2=paint(f(0xa84c17),.35),glaze=paint(f(0x2a7a55),.3),black=paint(0x14110f,.4),jade=[green,blue,teal,pink,gold,white,lacquer],wood=paint(f(0x6d2a1c),.5,0,{finish:'wood'})
  const PL=.6
  // One solid block each: carved stone has no joints.
  const block=paint(f(0xa39f92),.74,0,{finish:'concrete'}),put=(g,m,x,y,z,sx=1,sy=Math.abs(sx),sz=sy,ry=0,p=ctx.root)=>{const o=mesh(p,typeof g==='string'?carved[g]:g,m,x,y,z,0,ry);o.scale.set(sx,sy,sz);return o}
  const statue=(name,x,y,z,side,tall)=>put(name,block,x,y,z,side*(name[0]==='c'?1:tall),tall,name[0]==='c'?1:tall)
  // Painted wood and cut porcelain carved in Blender: their pictures, and three colours that are changed for each flower.
  const coats=new Map(),worn=(k,glow=0)=>{if(!coats.has(k))coats.set(k,coat(k,later,later?0:glow));return coats.get(k)},shard=paint(0xffffff,.36),dyes=new Map(),rgb=m=>m.color.toArray()
  const bloom=(name,m,c)=>{const k=name+m.color.getHex()+'/'+c.color.getHex();if(!dyes.has(k)){const a=rgb(m),b=rgb(c),l=rgb(green);dyes.set(k,dyed(name,t=>t[1]<.3?b:t[0]>.5?a:l))}return dyes.get(k)}
  // Forecourt paving, steps, plinth.
  for(let i=0;i<14;i++)for(let j=0;j<4;j++){const x=-10.5+i*1.5,z=46.4+j*1.02;B.box((i*3+j*5)%7<3?stone2:stone,x+.75+(j%2)*.3,-.05+(later?R(-.02,.03):0),z+.5,1.485,.12,1.005)}
  for(let k=0;k<4;k++)B.box(k%2?stone2:stone,0,.075+k*.15,Z-1.55+k*.32+4,5.2,.15,8);B.box(stone,0,PL/2,Z+5.2,14.4,PL,11.4)
  for(let k=0;k<10;k++)if(Math.abs(k-4.5)>2)B.box(stone2,-6.48+k*1.44,PL/2,Z-.52,1.36,.4,.05);B.box(stone,0,PL-.03,Z-.5,14.6,.07,.2)
  B.box(stone,0,.12,Z+.6,24,.24,8)

  // Porcelain flower of radius q, looking along (nx, nz); a spray has leaves too.
  const flower=(x,y,z,q,m,c=gold,nx=0,nz=-1,name='temple-flower')=>put(bloom(name,m,c),shard,x,y,z,q,q,q,nx?-nx*Math.PI/2:0)
  // Columns. Four carved dragons at the front, plain lacquer behind.
  const base=(x,z,q)=>put('temple-foot',block,x,PL,z,q/.27,1,q/.27)
  const cols=[[-2.35,1],[2.35,-1],[-6.2,1],[6.2,-1]]
  for(const [x,s] of cols){
    const z=Z,q=.27,h=x*x<9?4.55:3.9;base(x,z,q);B.lathe(gold,x,PL+h-.16,z,[[q,0],[q*1.3,.06],[q*1.3,.12],[q,.18]],16)
    // Carved in Blender; mirrored left and right, a little shorter at the sides.
    statue(x*x<9?'column':'column-far',x,PL+.45,z,s,(h-.45)/4.1)
    ctx.block(x,z,.9,.9)
  }
  for(const x of [-2.35,2.35,-6.2,6.2]){base(x,Z+2.9,.22);B.rod(lacquer,x,PL+.4,Z+2.9,x,PL+4.4,Z+2.9,.22,16)}
  // Couplets on the inner columns.
  const couplet=(s,x)=>{const m=label(72,512,c=>{c.fillStyle=later?'#4c4438':'#120d0b';c.fillRect(0,0,72,512);c.strokeStyle='#c8973a';c.lineWidth=4;c.strokeRect(4,4,64,504);drawVertical(c,s,36,14,498,44,later?'#9b8a5c':'#f0c050',{font:'"DFKai-SB","KaiTi","Microsoft JhengHei",serif'})},later?0:.35);B.box(gold,x,PL+2.45,Z+2.63,.46,3.1,.05);B.quad(m,[x+.21,PL+.93,Z+2.6],[x-.21,PL+.93,Z+2.6],[x-.21,PL+3.97,Z+2.6],[x+.21,PL+3.97,Z+2.6])}
  couplet('榕蔭千年留古意',-2.35);couplet('安瀾四海沐春風',2.35)

  // Hall front wall: dado reliefs, doors with guardians, carved round windows.
  const W=Z+3.1,wall=(x0,x1,y0,y1,m,d=.3)=>B.box(m,(x0+x1)/2,(y0+y1)/2,W+d/2,x1-x0,y1-y0,d)
  wall(-7,-1.65,PL,PL+.95,stone);wall(1.65,7,PL,PL+.95,stone);wall(-7,-1.65,PL+.95,PL+3.6,lacquer);wall(1.65,7,PL+.95,PL+3.6,lacquer);wall(-7,7,PL+3.6,PL+5.4,wood);wall(-1.65,1.65,PL+3.05,PL+3.6,wood)
  // The two guardians are painted reliefs; their weapons are on the outer side.
  for(const s of [-1,1]){const x=s*.83,open=later&&s>0,m=s>0?'temple-guard-a':'temple-guard-b',g=new T.Group(),red=paint(f(0x9c1a14),.36);ctx.root.add(g)
    // A door leaf seen from its front, its foot at the origin.
    const leaf=new Builder();leaf.box(wood,0,1.44,.05,1.6,2.98,.1);leaf.box(red,0,1.46,-.004,1.46,2.86,.02);for(const e of [-1,1]){leaf.box(gold,e*.745,1.46,-.012,.032,2.92,.03);leaf.box(gold,0,1.46+e*1.445,-.012,1.52,.032,.03)}
    leaf.flush(g);put(m,worn(m,.12),0,.03,-.008,s,1,1,0,g);put('temple-knocker',gold,-s*.655,1.36,-.06,1,1,1,0,g)
    if(open){g.position.set(1.32,PL-.01,W-.55);g.rotation.set(.08,1.0,.07,'YXZ')}else g.position.set(x,PL+.06,W+.07)
    B.box(gold,s*1.67,PL+1.55,W-.02,.1,3.1,.1);put('temple-drum',block,s*1.95,PL,W-.58)
  }
  B.box(paint(0x120b09,.9),0,PL+1.5,W+.6,3.4,3.1,.05);B.box(stone,0,PL+.1,W-.02,3.3,.2,.24)
  for(const x of [-4.2,4.2]){ // carved round window with squared dragons, below it four panels: vase, unicorn, crane, vase
    const Q=.84;put(later?dyed('temple-window',c=>{const g=c[0]*.4+c[1]*.6;return[c[0]*.5+g*.45,c[1]*.5+g*.45,c[2]*.5+g*.4]}):'temple-window',paint(0xffffff,.6,0,{finish:'concrete'}),x,PL+2.2,W);B.prism(now?paint(0xffb050,.6,0,{glow:.35}):black,Array.from({length:32},(_,k)=>[x+Math.cos(k/32*TAU)*Q,PL+2.2+Math.sin(k/32*TAU)*Q]),(a,b,c)=>[a,b,c],W-.022,W-.012,false)
    for(let k=0;k<4;k++){const i=x<0?k:3-k;put('temple-dado-'+['vase','qilin','crane','vase'][i],block,x-1.65+k*1.1,PL+.48,W-.005,x<0?1:-1,1,1)}
  }
  // Painted beams and bracket sets under the eaves.
  const beamArt=label(512,96,c=>{const q=later?['#5c6a60','#6b5a48','#8a7c56','#6d7468']:['#123f78','#a3231a','#e2b040','#1d7a5c'];c.fillStyle=q[0];c.fillRect(0,0,512,96);c.fillStyle=q[2];c.fillRect(0,0,512,7);c.fillRect(0,89,512,7);for(const e of [0,1]){c.save();if(e){c.translate(512,0);c.scale(-1,1)}for(let k=0;k<4;k++){c.fillStyle=q[(k+1)%4];c.beginPath();c.moveTo(k*26,8);c.lineTo(k*26+40,48);c.lineTo(k*26,88);c.lineTo(k*26+18,88);c.lineTo(k*26+58,48);c.lineTo(k*26+18,8);c.fill()}c.restore()}c.fillStyle=q[1];c.fillRect(166,14,180,68);c.strokeStyle=q[2];c.lineWidth=4;c.strokeRect(166,14,180,68);const g=random(4);for(let k=0;k<9;k++){const x=184+k*18,y=48+Math.sin(k*1.4)*16;c.fillStyle=[q[2],q[3],later?'#8c8676':'#f0e8d0'][k%3];for(let j=0;j<5;j++){c.beginPath();c.arc(x+Math.cos(j*1.256)*6,y+Math.sin(j*1.256)*6,4.5,0,7);c.fill()}c.fillStyle=q[1];c.beginPath();c.arc(x,y,3,0,7);c.fill()}},later?0:.22)
  const beam=(x0,x1,y,z,h=.34)=>{B.box(lacquer,(x0+x1)/2,y,z,x1-x0,h,.26);B.quad(beamArt,[x1,y-h/2+.02,z-.135],[x0,y-h/2+.02,z-.135],[x0,y+h/2-.02,z-.135],[x1,y+h/2-.02,z-.135]);B.box(gold,(x0+x1)/2,y-h/2,z-.12,x1-x0,.035,.06)}
  beam(-2.35,2.35,PL+3.75,Z);beam(-2.35,2.35,PL+4.35,Z);for(const s of [-1,1]){const a=s<0?-6.9:2.35,b=s<0?-2.35:6.9;beam(a,b,PL+3.35,Z);beam(a,b,PL+3.8,Z)}
  const tiers=[green,blue,lacquer,teal].map((_,k,a)=>dyed('temple-bracket',t=>t[2]>.5?t[0]>.5?rgb(gold):rgb(a[(2+k)%4]):t[0]>.5?rgb(a[(t[1]>.5?3+k:k)%4]):rgb(a[(1+k)%4]))),bracket=(x,y,z,k)=>put(tiers[k%4],shard,x,y,z)
  for(let k=0;k<9;k++)bracket(-2.1+k*.525,PL+4.55,Z+.1,k);for(const s of [-1,1])for(let k=0;k<8;k++)bracket(s*(2.75+k*.55),PL+4.0,Z+.1,k)
  // Hanging lotus posts and carved lion struts.
  for(const x of [-1.9,-.95,.95,1.9,-5.7,-4.9,-3.6,-2.9,2.9,3.6,4.9,5.7]){const y=Math.abs(x)<2?PL+3.45:PL+3.0,z=Z-.55;if(later&&r()<.3)continue;put('temple-post',worn('temple-post',.1),x,y,z,x<0?1:-1)}

  // Openwork braces between column and beam: a fish turning into a dragon.
  for(const s of [-1,1])for(const [x,d,y] of [[2.08,-1,3.57],[2.62,1,3.17],[5.93,-1,3.17]]){if(later&&s>0&&d>0)continue;put('temple-brace',worn('temple-brace',.1),s*x,PL+y,Z-.02,s*d,1,1)}

  // Name board.
  const board=label(640,240,c=>{c.fillStyle=later?'#39413f':'#0f2347';c.fillRect(0,0,640,240);const g=random(3);for(let k=0;k<60;k++){c.fillStyle=later?'rgba(130,120,80,.12)':'rgba(214,160,54,.16)';c.beginPath();c.arc(g()*640,g()*240,10+g()*18,0,7);c.fill()}drawText(c,'宮安榕',320,126,176,later?'#9c8b5a':'#ffd060',{font:'"DFKai-SB","KaiTi","Microsoft JhengHei",serif'})},later?0:.6)
  const by=PL+4.62,bz=Z-1.02;B.rbox(gold,0,by,bz+.05,2.36,.98,.1,-.18,0,later?-.12:0);if(!later)B.quad(board,[1.06,by-.39,bz+.06],[-1.06,by-.39,bz+.06],[-1.06,by+.39,bz-.082],[1.06,by+.39,bz-.082]);else B.quad(board,[1.01,by-.52,bz+.058],[-1.1,by-.26,bz+.058],[-1.01,by+.52,bz-.084],[1.1,by+.26,bz-.084])
  for(let k=0;k<11;k++)for(const e of [-1,1])flower(-1.18+k*.236,by+e*.48+(later?-(-1.18+k*.236)*.12:0),bz-.02,.08,jade[k%6])

  // Roofs: concave tiled slopes, tube-tile rows, swallowtail ridge.
  const roof=(cx,hw,z0,z1,ye,yr,lift,tail)=>{
    const zr=(z0+z1)/2,S=(x,t)=>{const a=(x-cx)/hw;return ye+(yr-ye)*(t*.62+t*t*.38)+lift*Math.pow(Math.abs(a),3)*(1-t*.35)};const broken=(x,t)=>later&&Math.sin(x*1.9+cx)+Math.sin(t*5+x*.8)>1.25
    for(const s of [-1,1]){const ez=s<0?z0:z1,n=18,m=10
      B.surf(orange2,n,m,(u,v)=>{const x=cx-s*(u*2-1)*-hw*(s<0?1:1),X=s<0?cx+hw-u*2*hw:cx-hw+u*2*hw;return[X,S(X,v),ez+(zr-ez)*v]},false,later?(p,q)=>!broken((p[0]+q[0])/2,Math.abs(((p[2]+q[2])/2-ez)/(zr-ez))):undefined)
      B.surf(wood,n,2,(u,v)=>{const X=s<0?cx-hw+u*2*hw:cx+hw-u*2*hw;return[X,S(X,v*.999)-.09,ez+(zr-ez)*v]})
      const step=.21,k=s<0?Math.floor(2*hw/step):-1;for(let i=0;i<=k;i++){const x=cx-hw+.03+i*(2*hw-.06)/k;let seg=[];const out=()=>{if(seg.length>1&&s<0)B.tube(orange,seg,5,.062);seg=[]};for(let j=0;j<=9;j++){const t=j/9;if(broken(x,t)){out();continue}seg.push([x,S(x,t)+.03,ez+(zr-ez)*t])}out()
        if(s<0||i%2){if(later&&r()<.3||s>0)continue;B.rod(glaze,x,S(x,0)+.03,ez+s*.02,x,S(x,0)+.03,ez+s*.05,.075,10);B.prism(glaze,[[x+step/2-.07,S(x,0)-.02],[x+step/2+.07,S(x,0)-.02],[x+step/2,S(x,0)-.17]],(a,b,c)=>[a,b,c],ez+s*.02,ez+s*.05)}}
      B.surf(lacquer,n,1,(u,v)=>{const X=s<0?cx+hw-u*2*hw:cx-hw+u*2*hw;return[X,S(X,0)-.2+v*.2,ez]});if(s<0)for(let i=0;i<2*hw/.3;i++){const x=cx-hw+.15+i*.3;B.box(i%2?green:lacquer,x,S(x,0)-.22,ez-s*.5,.09,.1,1)}
    }
    // Ridge body with porcelain flowers, tails split and lifted.
    const ry=x=>{const a=Math.abs(x-cx)/hw;return yr+lift*.65*a*a*a+tail*Math.pow(Math.max(0,a-.55)/.6,2)},H=.52,e=1.16
    for(const [m,y0,y1,d] of [[white,0,.07,.34],[teal,.07,H-.09,.24],[lacquer,H-.09,H,.34]])for(const s of [-1,1])B.surf(m,30,1,(u,v)=>{const k=e*hw,x=cx+s*(k-u*2*k)*-1*-1,a=Math.abs(x-cx)/hw,th=a>1?1-(a-1)/(e-1)*.75:1;return[x,ry(x)+(y0+(y1-y0)*v)*th,zr+s*d/2*th]})
    B.surf(lacquer,30,1,(u,v)=>{const x=cx-e*hw+u*2*e*hw,a=Math.abs(x-cx)/hw,th=a>1?1-(a-1)/(e-1)*.75:1;return[x,ry(x)+H*th,zr+(.5-v)*.34*th]});B.surf(lacquer,30,1,(u,v)=>{const x=cx+e*hw-u*2*e*hw;return[x,ry(x),zr+(.5-v)*.24]})
    for(const s of [-1,1])for(const g of [-1,1]){const x=cx+s*e*hw,y=ry(x);B.tube(lacquer,[[x-s*.35,ry(x-s*.35)+.2,zr],[x,y+.12,zr+g*.05],[x+s*.32,y+.42+g*.06,zr+g*.13],[x+s*.5,y+.86+g*.1,zr+g*.17]],6,t=>.09*(1-t*.88))}
    const n=Math.round(2*hw/.27);for(let i=0;i<n;i++){const x=cx-hw+.14+i*2*hw/n,y=ry(x)+H*.5;if(later&&r()<.35)continue;flower(x,y+Math.sin(i*1.7)*.05,zr-.12,.125,jade[(i*2)%7],i%2?gold:white,0,-1,i%2?'temple-spray':'temple-flower')}
    // Verge ridges running down the slopes, with little figures.
    for(const s of [-1,1])for(const g of [-1,1]){const x=cx+s*(hw-.14),ez=g<0?z0:z1,p=Array.from({length:9},(_,j)=>{const t=1-j/8;return[x,S(x,t)+.13,ez+(zr-ez)*t]});B.tube(glaze,p,6,.11);const l=p[8];B.tube(lacquer,[l,[x,l[1]+.05,l[2]+g*.18],[x,l[1]+.28,l[2]+g*.34],[x,l[1]+.55,l[2]+g*.36]],6,t=>.1*(1-t*.8));if(g<0){figure(x,p[6][1]+.12,p[6][2],.34,r()*7|0);figure(x,p[4][1]+.12,p[4][2],.3,r()*7|0);for(let k=0;k<6;k++)flower(x-s*.02,p[7][1]+.1-k*.0,p[7][2]+.05-k*.17+.0,.07,jade[(k+3)%7])}}
    return{ry,zr,H}
  }
  const figure=(x,y,z,h,k)=>{if(later&&r()<.4)return;const m=k%2?'temple-figa':'temple-figb';put(m,worn(m,.08),x,y,z,k&2?h:-h,h,h)}
  const side=[];for(const s of [-1,1])side.push(roof(s*5.0,2.75,Z-1.75,Z+7,PL+4.35,PL+6.35,.5,.85))
  const mid=roof(0,3.05,Z-2.0,Z+7.2,PL+5.25,PL+7.55,.55,1.1)
  for(const s of [-1,1]){B.box(lacquer,s*2.72,PL+5.55,Z+2.7,.16,1.9,8);B.box(lacquer,s*7.0,PL+3.6,Z+4.8,.3,7.2,9.2);for(let k=0;k<7;k++)flower(s*2.66,PL+5.0+(k%2)*.3,Z-1+k*.4,.12,jade[k%7],gold,-s,0)}
  // Ridge crown: two porcelain dragons after a flaming pearl; pagoda-less, so the sky reads between them.
  const y0=mid.ry(0)+mid.H;B.ball(paint(later?0x9a7a50:0xffc24a,.3,0,{glow:later?0:1.4}),0,y0+.62,mid.zr,.2);put(later?dyed('temple-pearl',c=>{const g=c[0]*.4+c[1]*.6;return c.map(v=>v*.45+g*.4+.02)}):'temple-pearl',shard,0,y0,mid.zr)
  put('temple-ridge',worn('temple-ridge',.1),-.0,y0,mid.zr,-1,1,1);put(later?broken('temple-ridge',x=>x>1.75):'temple-ridge',worn('temple-ridge',.1),0,y0,mid.zr,1,1,1)
  side.forEach((q,k)=>{const c=k?5:-5;for(let j=-2;j<=2;j++)figure(c+j*.62,q.ry(c+j*.62)+q.H,q.zr,j?.5:.68,j+k+4)})

  // Lanterns: painted bodies on rows below the eaves and on wires over the forecourt.
  const skin=label(384,128,c=>{c.fillStyle=later?'#7c4a3c':'#d8200f';c.fillRect(0,0,384,128);for(let k=0;k<24;k++){c.fillStyle=k%2?'rgba(60,0,0,.32)':'rgba(255,150,70,.14)';c.fillRect(k*16,0,3,128)}c.fillStyle=later?'#94875f':'#ffcf4a';c.fillRect(0,0,384,9);c.fillRect(0,119,384,9);for(let k=0;k<3;k++)drawVertical(c,k%2?'平安':'榕安宮',64+k*128,16,112,k%2?40:31,later?'#a39a78':'#ffe27a')},later?0:1.7)
  const prof=Array.from({length:8},(_,k)=>{const a=(k/7-.5)*2.5;return[Math.cos(a),Math.sin(a)/Math.sin(1.25)]}),air=breeze(ctx),lantern=(x,y,z,q)=>{
    // Each one is built on its own, so that it can swing from its wire.
    const S=B;{const B=new Builder(),g=new T.Group()
    const tx=later?R(-.35,.35):0,tz=later?R(-.3,.3):0,squash=later?R(.55,1):1,h=q*.82*squash;if(later&&r()<.3){S.rod(black,x,y+q,z,x+tx*.3,y+q*.2,z,.008,4);return}
    const o=(a,b,c)=>[x+a+b*tx,y+b-Math.abs(tx)*.1,z+c+b*tz];B.surf(skin,14,7,(u,v)=>{const p=prof[Math.round(v*7)],a=-u*TAU+Math.PI*.5;return o(Math.cos(a)*p[0]*q,p[1]*h,Math.sin(a)*p[0]*q)})
    for(const s of [-1,1])B.rod(gold,...o(0,s*h*.98,0),...o(0,s*h*1.16,0),q*.36,10);B.rod(black,...o(0,h*1.1,0),x,y+q*1.5,z,.008,4);B.rod(gold,...o(0,-h*1.16,0),...o(0,-h*1.3,0),q*.09,6);B.rod(lacquer,...o(0,-h*1.3,0),...o(0,-h*1.95,0),q*.05,6,q*.12)
    B.flush(g);air.add(g,.16)}}
  for(let k=0;k<6;k++)lantern(-1.75+k*.7,PL+3.12,Z-.95,.27);for(const s of [-1,1])for(let k=0;k<5;k++)lantern(s*(2.95+k*.75),PL+2.72,Z-.9,.25);for(const s of [-1,1])lantern(s*1.35,PL+2.55,Z+1.9,.42)
  if(now){for(const x of [-4.6,-1.5,1.5,4.6])ctx.lamp(x,PL+2.75,Z-1.25,0xff7a48,1.5,{range:9});ctx.lamp(0,PL+3,Z+1.4,0xffa050,1.6,{range:8});for(const s of [-1,1])ctx.lamp(s*4.6,PL+3,Z+1.6,0xffa860,1.1,{range:7});
    // Floodlights on the gutter posts, and the amber LED outline every such roof wears.
    for(const s of [-1,1]){const x=s*3.1,z=46.7;B.rod(black,s*7.2,.1,z,s*7.2,3.4,z,.05,8);B.rbox(black,s*7.1,3.4,z+.05,.34,.24,.14,-.2,-s*.5,0);B.ball(paint(0xffe0b0,.3,0,{glow:9}),s*7.05,3.42,z+.14,.12,.08,.03);ctx.lamp(s*4.4,2.6,z-.4,0xffd2a4,2.5,{dir:[-s*.15,.1,1],size:[.5,.3],range:13});ctx.lamp(x,6.6,z-.2,0xffc48c,2.6,{dir:[0,.12,1],size:[1,.3],range:13})}
    const led=paint(0xffa62e,.4,0,{glow:2.6}),run=(q,hw,cx)=>{for(const y of [.5])B.tube(led,Array.from({length:29},(_,k)=>{const x=cx-hw+k/14*hw;return[x,q.ry(x)+y+.05,q.zr-.19]}),4,.018)};run(mid,3.05,0);side.forEach((q,k)=>run(q,2.7,k?5:-5))
    for(const [cx,hw,ye,ez] of [[0,3.05,PL+5.25,Z-2.0],[-5,2.75,PL+4.35,Z-1.75],[5,2.75,PL+4.35,Z-1.75]])B.tube(led,Array.from({length:25},(_,k)=>{const a=k/12-1;return[cx+a*hw,ye+(cx?.5:.55)*Math.abs(a)**3-.24,ez-.03]}),4,.018)
  }
  for(const s of [-1,1])for(let k=0;k<3;k++){B.box(gold,s*(1+k*.0)*.9,PL+3.2,Z+1.4+k*.01,.05,.05,.05)}
  for(const [z,y,sag,n] of [[45.6,6.1,.55,9],[41.2,6.5,.6,9],[36.6,6.9,.7,8]]){ // strung across the street
    const P=t=>[-3.95+7.9*t,y-sag*4*t*(1-t)-(later?.5*t:0),z];if(later&&z<42){B.tube(black,[[-3.95,y,z],[-3.8,y-1.4,z+.1],[-3.6,y-2.8,z],[-3.65,y-3.6,z+.1]],4,.012);continue}
    B.tube(black,Array.from({length:13},(_,k)=>P(k/12)),4,.012);for(let k=0;k<n;k++){const p=P((k+.7)/(n+.4));lantern(p[0],p[1]-.38,p[2],.235)}if(now)for(const t of [.22,.78]){const p=P(t);ctx.lamp(p[0],p[1]-.5,p[2],0xff7440,.42,{range:7})}
  }

  air.finish()

  // Incense burner, joss sticks, stone lions, candle racks, offering table, running-text sign.
  const bronze=paint(later?0x4c6858:0x8a6428,later?.85:.35,later?.2:.85),bx=0,bbz=48.05;ctx.block(bx,bbz,1.8,1.6)
  B.lathe(block,bx,.02,bbz,[[.79,0],[.79,.075],[.775,.09],[.7,.1],[.67,.12],[.66,.15],[.675,.18],[.7,.2],[.7,.235],[.69,.245],[.001,.245]],40)
  // The bowl is turned here (the same outline as in tools/blender/temple-burner.py); beasts, dragons, petals and name were carved.
  const old=c=>{const g=Math.min(1,(c[0]*.5+c[1]*.6)*1.7);return[.05+g*.16,.115+g*.27,.09+g*.2]},brass=paint(0xffffff,later?.8:.38,later?.15:.68),metal=k=>later?dyed(k,old):k
  const K=[[.3,.6],[.46,.66],[.575,.78],[.615,.92],[.6,1.06],[.545,1.17],[.525,1.24],[.535,1.3],[.6,1.345],[.655,1.36]],bowl=[];for(let i=0;i<9;i++){const [a,b,c,d]=[-1,0,1,2].map(j=>K[Math.min(9,Math.max(0,i+j))]);for(let q=0;q<3;q++){const f=q/3;bowl.push([0,1].map(n=>.5*(2*b[n]+(c[n]-a[n])*f+(2*a[n]-5*b[n]+4*c[n]-d[n])*f*f+(3*b[n]-a[n]-3*c[n]+d[n])*f*f*f)))}}
  const wide=y=>{let i=1;while(i<bowl.length-1&&bowl[i][1]<y)i++;const [a,b]=bowl[i-1],[c,d]=bowl[i];return a+(c-a)*(y-b)/(d-b)}
  B.lathe(bronze,bx,.02,bbz,[[.001,.6],...bowl,[.655,1.36],[.668,1.378],[.672,1.4],[.664,1.422],[.645,1.436],[.61,1.443],[.575,1.436],[.553,1.415],[.545,1.38],[.53,1.3]],56);B.disc(paint(f(0x8d857a),.95),bx,1.325,bbz,.54,32)
  const gilt=paint(later?0x8aa592:0xe8b84e,later?.8:.34,later?.1:.5),bronze2=(y,h)=>{const q=wide(y)+.003;B.lathe(gilt,bx,.02,bbz,[[q-.006,y-h],[q+h*.6,y-h*.6],[q+h,y],[q+h*.6,y+h*.6],[q-.006,y+h]],56)};bronze2(1.262,.008);bronze2(1.162,.009);bronze2(.826,.01)
  for(let i=0;i<22;i++){const p=[[.1,0],[.86,0],[.86,1],[.3,1],[.3,.42],[.6,.42]].map(([u,v])=>{const a=(i+u)/22*TAU,y=1.185+v*.056,q=wide(y)+.002;return[bx+Math.sin(a)*q,.02+y,bbz-Math.cos(a)*q]});for(let k=1;k<6;k++)B.rod(gilt,...p[k-1],...p[k],.0068,4)}
  put(metal('temple-burner'),brass,bx,.02,bbz);put('temple-burner-name',gilt,bx,.02,bbz);for(const s of [-1,1])put(metal('temple-burner-dragon'),brass,bx,.02,bbz,s,1,1)
  const joss=paint(f(0xa83a4a),.8),ember=paint(0xff5a1c,.6,0,{glow:7}),n=later?6:46;for(let k=0;k<n;k++){const a=r()*TAU,q=Math.sqrt(r())*.4,x=bx+Math.cos(a)*q,z=bbz+Math.sin(a)*q,tx=R(-.05,.05)*(later?4:1),h=R(.2,.42);B.rod(joss,x,1.28,z,x+tx,1.3+h,z,.0055,4);if(now)B.ball(ember,x+tx,1.31+h,z,.0085,.012,.0085,5,3)}
  if(now)ctx.lamp(bx,1.75,bbz-.2,0xff7a30,.5,{range:4});else B.ball(M.leaf[0],bx,1.34,bbz,.4,.1,.4)
  // The male with the ball to the temple's left, the lioness with her cub to its right; both look towards the forecourt.
  const lion=(x,z,s)=>{put('temple-pedestal',block,x,0,z,s,1,1);statue(s>0?'lion-male':'lion-female',x,PL+.4,z+.06,s,.94);ctx.block(x,z,1,1.3)}
  lion(-3.55,Z-1.3,1);lion(3.55,Z-1.3,-1)
  for(const s of [-1,1]){const x=s*5.6,z=Z-1.6;B.box(bronze,x,.75,z,1.2,1.4,.5);B.box(gold,x,1.5,z,1.3,.08,.6);B.box(gold,x,1.42,z,1.24,.03,.54);B.box(gold,x,.1,z,1.28,.14,.56);B.box(gold,x,.19,z,1.24,.03,.54);put('temple-dado-qilin',bronze,x,.93,z-.245,s*1.17,1.17,1.17);for(let k=0;k<6;k++)flower(x-.48+k*.192,.37,z-.25,.07,gold,lacquer);for(let j=0;j<3;j++){B.box(gold,x,1.56+j*.3,z+.05+j*.1,1.2,.03,.16);for(let k=0;k<8;k++){if(later&&r()<.7)continue;const u=x-.5+k*.143;B.rod(lacquer,u,1.58+j*.3,z+.05+j*.1,u,1.72+j*.3,z+.05+j*.1,.026,6);if(now)B.ball(paint(0xffb84a,.4,0,{glow:6}),u,1.755+j*.3,z+.05+j*.1,.014,.03,.014,5,4)}}if(now)ctx.lamp(x,2.1,z-.3,0xff9a40,.45,{range:4})}
  B.box(wood,0,PL+.86,Z+1.7,2.3,.07,.75);B.box(lacquer,0,PL+.48,Z+1.36,2.24,.72,.02);for(const [y,h] of [[.82,.025],[.7,.014],[.4,.014],[.13,.02]])B.box(gold,0,PL+y,Z+1.345,2.24,h,.016);for(let k=0;k<28;k++)B.box(k%2?gold:green,-1.08+k*.08,PL+.755,Z+1.345,.066,.085,.014);for(let k=0;k<7;k++)flower(-.9+k*.3,PL+.55,Z+1.33,.09,jade[k%7]);for(const s of [-1,1])put('temple-fruit',shard,s*.62,PL+.895,Z+1.62,s,1,1);for(const x of [-1.05,1.05])for(const z of [1.4,2.0])B.box(wood,x,PL+.42,Z+z,.09,.84,.09)
  if(now){const led=label(768,72,c=>{c.fillStyle='#140302';c.fillRect(0,0,768,72);drawText(c,'榕安宮　風調雨順　國泰民安　闔家平安',384,38,38,'#ff3a1e');c.fillStyle='#140302';for(let x=0;x<768;x+=4)c.fillRect(x,0,1.3,72);for(let y=0;y<72;y+=4)c.fillRect(0,y,768,1.3)},4);B.box(black,0,PL+4.06,Z-.2,4.3,.25,.08);B.quad(led,[2.1,PL+3.95,Z-.245],[-2.1,PL+3.95,Z-.245],[-2.1,PL+4.17,Z-.245],[2.1,PL+4.17,Z-.245])}
  // Flank walls with tile coping and a tree-pit each side of the forecourt.
  for(const s of [-1,1]){B.box(lacquer,s*8.6,1.5,Z+1.5,3,3,.35);B.box(stone,s*8.6,.45,Z+1.48,3.05,.9,.42);for(let k=0;k<15;k++)B.tube(orange,[[s*8.6-1.45+k*.207,3.05,Z+1.1],[s*8.6-1.45+k*.207,3.3,Z+1.5],[s*8.6-1.45+k*.207,3.05,Z+1.9]],6,.07);B.box(orange2,s*8.6,3.02,Z+1.5,3.1,.16,.7);ctx.solid(s*8.6,1.6,Z+1.5,3,3.2,.4)}
  ctx.solid(0,PL+2.4,Z+4.2,14,4.8,1.9);ctx.solid(0,PL+6.2,Z+2.6,13,1.2,5)
  if(later)L.rubble(B,[4.6,PL,Z-.9],1.3,.4,60,r,[orange,orange2,glaze,stone],M.rebar,.8)
}
