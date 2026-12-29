// 榕安宮: the front hall that closes the street. Swallowtail ridges, cut-porcelain ornament, dragon columns.
import * as T from 'three/webgpu'
import {paint,label,random,drawText,drawVertical} from '../kit.js'
import {later as L} from './buildings-ruin.js'
import {Builder} from './buildings-mesh.js'
import {breeze} from './breeze.js'
const TAU=Math.PI*2

export function buildTemple(B,ctx,M){
  const {now,later}=ctx,r=random(1888),R=(a,b)=>a+(b-a)*r(),f=c=>L.fade(later,c),Z=50.6
  const stone=paint(f(0xa8a497),.7,0,{finish:'stone'}),stone2=paint(f(0x7f7b70),.75,0,{finish:'stone'}),lacquer=paint(f(0x8e1d17),.38),dark=paint(f(0x3a1510),.5),gold=paint(f(0xd6a036),.34,later?.2:.65),goldGlow=paint(later?0x9a8450:0xf0b848,.4,.4,{glow:later?0:.25}),green=paint(f(0x1f6f58),.4),blue=paint(f(0x23548c),.4),teal=paint(f(0x2f9c94),.35),pink=paint(f(0xd8627a),.4),white=paint(f(0xe2dccb),.4),orange=paint(f(0xc8641f),.32,0,{finish:later?'rust':'plain'}),orange2=paint(f(0xa84c17),.35),glaze=paint(f(0x2a7a55),.3),black=paint(0x14110f,.4),jade=[green,blue,teal,pink,gold,white,lacquer],wood=paint(f(0x6d2a1c),.5,0,{finish:'wood'})
  const PL=.6
  // Forecourt paving, steps, plinth.
  for(let i=0;i<14;i++)for(let j=0;j<4;j++){const x=-10.5+i*1.5,z=46.4+j*1.02;B.box((i*3+j*5)%7<3?stone2:stone,x+.75+(j%2)*.3,-.05+(later?R(-.02,.03):0),z+.5,1.485,.12,1.005)}
  for(let k=0;k<4;k++)B.box(k%2?stone2:stone,0,.075+k*.15,Z-1.55+k*.32+4,5.2,.15,8);B.box(stone,0,PL/2,Z+5.2,14.4,PL,11.4)
  for(let k=0;k<10;k++)if(Math.abs(k-4.5)>2)B.box(stone2,-6.48+k*1.44,PL/2,Z-.52,1.36,.4,.05);B.box(stone,0,PL-.03,Z-.5,14.6,.07,.2)
  B.box(stone,0,.12,Z+.6,24,.24,8)

  // Dragon swept along a path; pts dense, rad(t) body radius.
  const dragon=(pts,rad,main,back,belly,headDir=1,claws=true)=>{
    const n=pts.length;B.tube(main,pts,9,(t,j,i)=>rad*(Math.min(1,.18+t*6)*Math.min(1,.3+(1-t)*4))*(1+((i+(j&1))&1)*.13))
    for(let i=2;i<n-3;i+=2){const p=pts[i],q=pts[i+1],o=pts.up?.(i)||[0,1,0],R0=rad*Math.min(1,.18+i/n*6);B.rod(back,p[0]+o[0]*R0*.8,p[1]+o[1]*R0*.8,p[2]+o[2]*R0*.8,q[0]+o[0]*R0*2,q[1]+o[1]*R0*2,q[2]+o[2]*R0*2,R0*.34,4,.002)}
    if(claws)for(const e of [.3,.45,.66,.8]){const i=e*n|0,p=pts[i],o=pts.up?.(i)||[0,1,0],s=i%2?1:-1,a=[p[0]+(o[2]*s-o[0]*.2)*rad*2.6,p[1]-rad*1.2,p[2]+(-o[0]*s+o[2]*.2)*rad*2.6];B.rod(main,...p,...a,rad*.45,6,rad*.3);for(let k=-1;k<2;k++)B.rod(gold,...a,a[0]+o[0]*rad*.5+k*rad*.5*o[2],a[1]-rad*1.0,a[2]+o[2]*rad*.5-k*rad*.5*o[0],rad*.14,4,.002)}
    // Head: skull, snout, jaws, horns, brows, mane, whiskers.
    const p=pts[n-1],q=pts[n-3];let d=[p[0]-q[0],p[1]-q[1],p[2]-q[2]];const l=Math.hypot(...d);d=d.map(v=>v/l);let sd=[d[2],0,-d[0]];const sl=Math.hypot(...sd)||1;sd=sd.map(v=>v/sl);const up=[sd[1]*d[2]-sd[2]*d[1],sd[2]*d[0]-sd[0]*d[2],sd[0]*d[1]-sd[1]*d[0]].map(v=>-v);if(up[1]<0)for(let i=0;i<3;i++)up[i]*=-1
    const at=(a,b,c)=>[0,1,2].map(i=>p[i]+(d[i]*a+up[i]*b+sd[i]*c)*rad),rod=(m,a,b,w,w2,k=6)=>B.rod(m,...at(...a),...at(...b),w*rad,k,w2*rad)
    B.ball(main,...at(.5,.2,0),rad*1.35,rad*1.2,rad*1.35);rod(main,[.8,.5,0],[2.7,.45,0],.95,.62,8);rod(belly,[.6,-.4,0],[2.3,-.85,0],.7,.42,8);rod(lacquer,[1,-.05,0],[2.4,-.3,0],.42,.2,5)
    for(const s of [-1,1]){rod(gold,[.3,1,s*.6],[-1.9,2.5,s*1.2],.26,.05);rod(gold,[-.8,1.7,s*.85],[-1.2,2.7,s*.9],.16,.03,4);B.ball(white,...at(1.35,1.05,s*.66),rad*.34);B.ball(black,...at(1.58,1.1,s*.76),rad*.17);B.ball(main,...at(2.7,.8,s*.42),rad*.33);B.tube(gold,[at(2.6,.3,s*.6),at(3.6,.9,s*1.4),at(3.4,1.9,s*2.0),at(4.2,2.5,s*2.1)],4,t=>rad*.11*(1-t*.8));for(let k=0;k<5;k++)rod(back,[-.1-k*.1,.7-k*.45,s*1.0],[-1.8-k*.1,1.1-k*.75,s*(1.7+k*.12)],.3,.02,4);for(let k=0;k<4;k++)rod(white,[1.2+k*.36,-.02,s*.5],[1.25+k*.36,-.42,s*.5],.12,.01,4)}
    rod(back,[.9,-1,0],[.6,-2.1,0],.35,.02,4)
  }
  const flower=(x,y,z,q,m,c=gold,nx=0,nz=-1)=>{for(let k=0;k<5;k++){const a=k/5*TAU+.3;B.ball(m,x+Math.cos(a)*q*.6*(nz?1:0),y+Math.sin(a)*q*.6,z+Math.cos(a)*q*.6*(nx?1:0),nx?q*.2:q*.46,q*.46,nx?q*.46:q*.2,6,2)}B.ball(c,x+nx*q*.1,y,z+nz*q*.15,q*.3,q*.3,q*.24,6,3)}

  // Columns. Four carved dragons at the front, plain lacquer behind.
  const base=(x,z,q)=>B.lathe(stone,x,PL,z,[[q*1.75,0],[q*1.75,.1],[q*1.35,.14],[q*1.2,.22],[q*1.5,.34],[q*1.45,.42],[q*1.05,.48]],14)
  const cols=[[-2.35,1],[2.35,-1],[-6.2,1],[6.2,-1]]
  for(const [x,s] of cols){
    const z=Z,q=.27,h=x*x<9?4.55:3.9;base(x,z,q);B.rod(stone2,x,PL+.45,z,x,PL+h,z,q,16);B.lathe(gold,x,PL+h-.16,z,[[q,0],[q*1.3,.06],[q*1.3,.12],[q,.18]],16)
    const N=74,turns=2.35,pts=Array.from({length:N},(_,i)=>{const t=i/(N-1),a=s*(t*turns*TAU)+Math.PI*(s>0?1.05:-.05)*0-Math.PI/2-s*turns*TAU,w=Math.sin(t*Math.PI*7)*.05,o=q+.13+w*.4+(t>.93?(t-.93)*2.4:0);return[x+Math.cos(a)*o,PL+.62+t*(h-1.35)+w+(t>.93?(t-.93)*-1:0),z+Math.sin(a)*o]})
    pts.up=i=>{const p=pts[i],l=Math.hypot(p[0]-x,p[2]-z)||1;return[(p[0]-x)/l,0,(p[2]-z)/l]};dragon(pts,.105,stone,stone,stone)
    for(let k=0;k<34;k++){const a=r()*TAU,y=PL+.6+r()*(h-.95);B.ball(k%5?stone:stone2,x+Math.cos(a)*q,y,z+Math.sin(a)*q,.1+r()*.07,.05+r()*.04,.1+r()*.07,7,4)}
    ctx.block(x,z,.9,.9)
  }
  for(const x of [-2.35,2.35,-6.2,6.2]){base(x,Z+2.9,.22);B.rod(lacquer,x,PL+.4,Z+2.9,x,PL+4.4,Z+2.9,.22,16)}
  // Couplets on the inner columns.
  const couplet=(s,x)=>{const m=label(72,512,c=>{c.fillStyle=later?'#4c4438':'#120d0b';c.fillRect(0,0,72,512);c.strokeStyle='#c8973a';c.lineWidth=4;c.strokeRect(4,4,64,504);drawVertical(c,s,36,14,498,44,later?'#9b8a5c':'#f0c050',{font:'"DFKai-SB","KaiTi","Microsoft JhengHei",serif'})},later?0:.35);B.box(gold,x,PL+2.45,Z+2.63,.46,3.1,.05);B.quad(m,[x+.21,PL+.93,Z+2.6],[x-.21,PL+.93,Z+2.6],[x-.21,PL+3.97,Z+2.6],[x+.21,PL+3.97,Z+2.6])}
  couplet('榕蔭千年留古意',-2.35);couplet('安瀾四海沐春風',2.35)

  // Hall front wall: dado reliefs, doors with guardians, carved round windows.
  const W=Z+3.1,wall=(x0,x1,y0,y1,m,d=.3)=>B.box(m,(x0+x1)/2,(y0+y1)/2,W+d/2,x1-x0,y1-y0,d)
  wall(-7,-1.65,PL,PL+.95,stone);wall(1.65,7,PL,PL+.95,stone);wall(-7,-1.65,PL+.95,PL+3.6,lacquer);wall(1.65,7,PL+.95,PL+3.6,lacquer);wall(-7,7,PL+3.6,PL+5.4,wood);wall(-1.65,1.65,PL+3.05,PL+3.6,wood)
  const guard=(s)=>label(200,440,c=>{
    const g=(x,k)=>later?x:k||x;c.fillStyle=g('#5a332a','#7d1712');c.fillRect(0,0,200,440);c.strokeStyle=g('#8d7a50','#d8a23a');c.lineWidth=5;c.strokeRect(7,7,186,426);if(s<0){c.translate(200,0);c.scale(-1,1)}
    const P=(m,p)=>{c.fillStyle=m;c.beginPath();p.forEach(q=>c.lineTo(...q));c.closePath();c.fill()},E=(m,x,y,a,b=a,t=0)=>{c.fillStyle=m;c.beginPath();c.ellipse(x,y,a,b,t,0,7);c.fill()}
    c.lineWidth=5;c.strokeStyle=g('#7e7a68','#e9c25a');c.beginPath();c.moveTo(30,420);c.lineTo(38,40);c.stroke();P(g('#8b8a7a','#dfe4e0'),[[38,40],[24,64],[30,96],[44,96],[54,62]])
    E(g('#5f6f66','#1f6e63'),104,250,62,96);P(g('#6b5c52','#23407f'),[[52,300],[156,300],[178,404],[30,404]]);for(let y=0;y<6;y++)for(let x=0;x<7;x++)E(y%2?g('#8a7a4e','#e0ac40'):g('#77705a','#c9892c'),60+x*15+(y%2)*7,200+y*13,7.5,6)
    P(g('#7f5a4a','#d23c28'),[[44,176],[104,150],[164,176],[172,214],[136,200],[104,214],[72,200],[36,214]]);E(g('#8a7a4e','#e6b646'),104,286,64,11);for(let x=0;x<6;x++)P(x%2?g('#6b7a6a','#2f9c80'):g('#8b6a5a','#e06a86'),[[54+x*18,296],[72+x*18,296],[70+x*18,392],[58+x*18,392]])
    E(g('#a08a74',s>0?'#e8b892':'#c8583a'),104,118,30,35);P(g('#4a453c','#171310'),[[86,141],[96,137],[104,140],[112,137],[122,141],[118,166],[104,192],[90,166]]);E('#fff',92,112,7,5);E('#fff',116,112,7,5);E('#111',93,112,3);E('#111',117,112,3);c.lineWidth=4;c.strokeStyle='#17110d';c.beginPath();c.moveTo(80,103);c.lineTo(99,106);c.moveTo(128,103);c.lineTo(109,106);c.stroke()
    P(g('#8a7a4e','#efbd4a'),[[66,96],[74,66],[104,42],[134,66],[142,96],[104,84]]);E(g('#7a5a50','#d8324a'),104,64,8);for(const e of [-1,1]){E(g('#6b7a6a','#2f9c80'),104+e*40,78,10,17,e*.5);E(g('#8b6a5a','#e06a86'),104+e*46,58,7)}
    P('#1a1512',[[58,404],[92,404],[92,424],[50,424]]);P('#1a1512',[[116,404],[150,404],[158,424],[116,424]])
  },later?0:.12)
  for(const s of [-1,1]){const x=s*.83,open=later&&s>0,m=guard(s);if(open){B.rbox(wood,1.3,PL+1.35,W-.5,1.55,2.75,.08,.1,1.0,.07)}else{B.box(wood,x,PL+1.5,W+.12,1.62,3.0,.1);B.quad(m,[x+.76,PL+.06,W+.065],[x-.76,PL+.06,W+.065],[x-.76,PL+2.95,W+.065],[x+.76,PL+2.95,W+.065]);B.tube(gold,Array.from({length:13},(_,k)=>[x-s*.62+Math.cos(k/12*TAU)*.09,PL+1.4+Math.sin(k/12*TAU)*.09,W+.02]),5,.016)}
    B.box(gold,s*1.67,PL+1.55,W-.02,.1,3.1,.1);B.lathe(stone2,s*1.95,PL,W-.55,[[.24,0],[.2,.12],[.26,.2],[.3,.4],[.3,.62],[.24,.8],[.12,.84]],14);for(let k=0;k<14;k++){const a=k/14*TAU;B.ball(stone,s*1.95+Math.cos(a)*.3,PL+.72,W-.55+Math.sin(a)*.3,.03)}
  }
  B.box(paint(0x120b09,.9),0,PL+1.5,W+.6,3.4,3.1,.05);B.box(stone,0,PL+.1,W-.02,3.3,.2,.24)
  for(const x of [-4.2,4.2]){ // carved round window with squared dragons
    B.box(stone,x,PL+2.2,W-.02,2.5,2.2,.08);const Q=.86;B.tube(gold,Array.from({length:33},(_,k)=>[x+Math.cos(k/32*TAU)*Q,PL+2.2+Math.sin(k/32*TAU)*Q,W-.08]),6,.05);B.prism(now?paint(0xffb050,.6,0,{glow:.35}):black,Array.from({length:24},(_,k)=>[x+Math.cos(k/24*TAU)*Q,PL+2.2+Math.sin(k/24*TAU)*Q]),(a,b,c)=>[a,b,c],W-.065,W-.05,false)
    for(let k=0;k<3;k++){const q=.2+k*.2,w=.05;for(const [a,b,c,d] of [[-q,-q,q,-q],[q,-q,q,q],[q,q,-q,q],[-q,q,-q,-q]])B.bar(stone2,x+a,PL+2.2+b,W-.1,x+c,PL+2.2+d,W-.1,.07,w)}for(let k=0;k<8;k++){const a=k/8*TAU;B.bar(stone2,x+Math.cos(a)*.3,PL+2.2+Math.sin(a)*.3,W-.1,x+Math.cos(a)*.84,PL+2.2+Math.sin(a)*.84,W-.1,.05)}
    for(const e of [-1,1])for(const g of [-1,1])flower(x+e*1.04,PL+2.2+g*.88,W-.09,.15,jade[(e+g+4)%5])
    for(let k=0;k<4;k++){const u=x-1.65+k*1.1;B.box(stone2,u,PL+.48,W-.03,.94,.66,.06);flower(u,PL+.48,W-.08,.2,stone,stone2);for(const e of [-1,1])B.ball(stone,u+e*.32,PL+.48,W-.07,.09,.16,.04)}
  }
  // Painted beams and bracket sets under the eaves.
  const beamArt=label(512,96,c=>{const q=later?['#5c6a60','#6b5a48','#8a7c56','#6d7468']:['#123f78','#a3231a','#e2b040','#1d7a5c'];c.fillStyle=q[0];c.fillRect(0,0,512,96);c.fillStyle=q[2];c.fillRect(0,0,512,7);c.fillRect(0,89,512,7);for(const e of [0,1]){c.save();if(e){c.translate(512,0);c.scale(-1,1)}for(let k=0;k<4;k++){c.fillStyle=q[(k+1)%4];c.beginPath();c.moveTo(k*26,8);c.lineTo(k*26+40,48);c.lineTo(k*26,88);c.lineTo(k*26+18,88);c.lineTo(k*26+58,48);c.lineTo(k*26+18,8);c.fill()}c.restore()}c.fillStyle=q[1];c.fillRect(166,14,180,68);c.strokeStyle=q[2];c.lineWidth=4;c.strokeRect(166,14,180,68);const g=random(4);for(let k=0;k<9;k++){const x=184+k*18,y=48+Math.sin(k*1.4)*16;c.fillStyle=[q[2],q[3],later?'#8c8676':'#f0e8d0'][k%3];for(let j=0;j<5;j++){c.beginPath();c.arc(x+Math.cos(j*1.256)*6,y+Math.sin(j*1.256)*6,4.5,0,7);c.fill()}c.fillStyle=q[1];c.beginPath();c.arc(x,y,3,0,7);c.fill()}},later?0:.22)
  const beam=(x0,x1,y,z,h=.34)=>{B.box(lacquer,(x0+x1)/2,y,z,x1-x0,h,.26);B.quad(beamArt,[x1,y-h/2+.02,z-.135],[x0,y-h/2+.02,z-.135],[x0,y+h/2-.02,z-.135],[x1,y+h/2-.02,z-.135]);B.box(gold,(x0+x1)/2,y-h/2,z-.12,x1-x0,.035,.06)}
  beam(-2.35,2.35,PL+3.75,Z);beam(-2.35,2.35,PL+4.35,Z);for(const s of [-1,1]){const a=s<0?-6.9:2.35,b=s<0?-2.35:6.9;beam(a,b,PL+3.35,Z);beam(a,b,PL+3.8,Z)}
  const bracket=(x,y,z,k)=>{for(let j=0;j<4;j++){B.box([green,blue,lacquer,teal][(j+k)%4],x,y+j*.13,z-.1-j*.12,.09+.0*j,.09,.34+j*.2);B.box([blue,lacquer,green,gold][(j+k)%4],x,y+j*.13+.05,z-.24-j*.2,.3+j*.1,.07,.09);for(const e of [-1,1])B.box(gold,x+e*(.14+j*.05),y+j*.13+.1,z-.24-j*.2,.07,.05,.1)}}
  for(let k=0;k<9;k++)bracket(-2.1+k*.525,PL+4.55,Z+.1,k);for(const s of [-1,1])for(let k=0;k<8;k++)bracket(s*(2.75+k*.55),PL+4.0,Z+.1,k)
  // Hanging lotus posts and carved lion struts.
  for(const x of [-1.9,-.95,.95,1.9,-5.7,-4.9,-3.6,-2.9,2.9,3.6,4.9,5.7]){const y=Math.abs(x)<2?PL+3.45:PL+3.0,z=Z-.55;if(later&&r()<.3)continue;B.rod(lacquer,x,y+.3,z,x,y+1,z,.05,6);B.lathe(gold,x,y,z,[[.001,-.05],[.06,0],[.13,.1],[.1,.16],[.05,.18],[.1,.26],[.07,.32]],10);for(let k=0;k<8;k++){const a=k/8*TAU;B.rod(k%2?pink:teal,x+Math.cos(a)*.06,y+.02,z+Math.sin(a)*.06,x+Math.cos(a)*.17,y+.15,z+Math.sin(a)*.17,.035,5,.004)}}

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
      const step=.21,k=s<0?Math.floor(2*hw/step):-1;for(let i=0;i<=k;i++){const x=cx-hw+.03+i*(2*hw-.06)/k;let seg=[];const out=()=>{if(seg.length>1)B.tube(orange,seg,6,.062);seg=[]};for(let j=0;j<=9;j++){const t=j/9;if(broken(x,t)){out();continue}seg.push([x,S(x,t)+.03,ez+(zr-ez)*t])}out()
        if(s<0||i%2){if(later&&r()<.3)continue;B.rod(glaze,x,S(x,0)+.03,ez+s*.02,x,S(x,0)+.03,ez+s*.05,.075,10);B.prism(glaze,[[x+step/2-.07,S(x,0)-.02],[x+step/2+.07,S(x,0)-.02],[x+step/2,S(x,0)-.17]],(a,b,c)=>[a,b,c],ez+s*.02,ez+s*.05)}}
      B.surf(lacquer,n,1,(u,v)=>{const X=s<0?cx+hw-u*2*hw:cx-hw+u*2*hw;return[X,S(X,0)-.2+v*.2,ez]});if(s<0)for(let i=0;i<2*hw/.3;i++){const x=cx-hw+.15+i*.3;B.box(i%2?green:lacquer,x,S(x,0)-.22,ez-s*.5,.09,.1,1)}
    }
    // Ridge body with porcelain flowers, tails split and lifted.
    const ry=x=>{const a=Math.abs(x-cx)/hw;return yr+lift*.65*a*a*a+tail*Math.pow(Math.max(0,a-.55)/.6,2)},H=.52,e=1.16
    for(const [m,y0,y1,d] of [[white,0,.07,.34],[teal,.07,H-.09,.24],[lacquer,H-.09,H,.34]])for(const s of [-1,1])B.surf(m,30,1,(u,v)=>{const k=e*hw,x=cx+s*(k-u*2*k)*-1*-1,a=Math.abs(x-cx)/hw,th=a>1?1-(a-1)/(e-1)*.75:1;return[x,ry(x)+(y0+(y1-y0)*v)*th,zr+s*d/2*th]})
    B.surf(lacquer,30,1,(u,v)=>{const x=cx-e*hw+u*2*e*hw,a=Math.abs(x-cx)/hw,th=a>1?1-(a-1)/(e-1)*.75:1;return[x,ry(x)+H*th,zr+(.5-v)*.34*th]});B.surf(lacquer,30,1,(u,v)=>{const x=cx+e*hw-u*2*e*hw;return[x,ry(x),zr+(.5-v)*.24]})
    for(const s of [-1,1])for(const g of [-1,1]){const x=cx+s*e*hw,y=ry(x);B.tube(lacquer,[[x-s*.35,ry(x-s*.35)+.2,zr],[x,y+.12,zr+g*.05],[x+s*.32,y+.42+g*.06,zr+g*.13],[x+s*.5,y+.86+g*.1,zr+g*.17]],6,t=>.09*(1-t*.88))}
    const n=Math.round(2*hw/.27);for(let i=0;i<n;i++){const x=cx-hw+.14+i*2*hw/n,y=ry(x)+H*.5;if(later&&r()<.35)continue;flower(x,y+Math.sin(i*1.7)*.05,zr-.14,.13,jade[(i*2)%7],i%2?gold:white);if(i%2)for(const g of [-1,1])B.rod(green,x,y,zr-.13,x+g*.16,y+g*.12,zr-.14,.035,4,.004)}
    // Verge ridges running down the slopes, with little figures.
    for(const s of [-1,1])for(const g of [-1,1]){const x=cx+s*(hw-.14),ez=g<0?z0:z1,p=Array.from({length:9},(_,j)=>{const t=1-j/8;return[x,S(x,t)+.13,ez+(zr-ez)*t]});B.tube(glaze,p,6,.11);const l=p[8];B.tube(lacquer,[l,[x,l[1]+.05,l[2]+g*.18],[x,l[1]+.28,l[2]+g*.34],[x,l[1]+.55,l[2]+g*.36]],6,t=>.1*(1-t*.8));if(g<0){figure(x,p[6][1]+.12,p[6][2],.34,r()*7|0);figure(x,p[4][1]+.12,p[4][2],.3,r()*7|0);for(let k=0;k<6;k++)flower(x-s*.02,p[7][1]+.1-k*.0,p[7][2]+.05-k*.17+.0,.07,jade[(k+3)%7])}}
    return{ry,zr,H}
  }
  const figure=(x,y,z,h,k)=>{if(later&&r()<.4)return;const a=jade[k%7],b=jade[(k+2)%7];B.lathe(a,x,y,z,[[h*.3,0],[h*.24,h*.3],[h*.16,h*.55],[h*.2,h*.7],[h*.08,h*.76]],8);B.ball(white,x,y+h*.87,z,h*.13,h*.14,h*.13,8,5);B.rod(gold,x,y+h*.95,z,x,y+h*1.16,z,h*.12,6,h*.03);for(const s of [-1,1])B.rod(b,x+s*h*.16,y+h*.66,z,x+s*h*.38,y+h*(.4+.3*(k%2)),z-h*.15,h*.075,5);B.rod(gold,x+h*.38,y+h*.1,z-h*.16,x+h*.42,y+h*1.2,z-h*.16,h*.02,4)}
  const side=[];for(const s of [-1,1])side.push(roof(s*5.0,2.75,Z-1.75,Z+7,PL+4.35,PL+6.35,.5,.85))
  const mid=roof(0,3.05,Z-2.0,Z+7.2,PL+5.25,PL+7.55,.55,1.1)
  for(const s of [-1,1]){B.box(lacquer,s*2.72,PL+5.55,Z+2.7,.16,1.9,8);B.box(lacquer,s*7.0,PL+3.6,Z+4.8,.3,7.2,9.2);for(let k=0;k<7;k++)flower(s*2.66,PL+5.0+(k%2)*.3,Z-1+k*.4,.12,jade[k%7],gold,-s,0)}
  // Ridge crown: two porcelain dragons after a flaming pearl; pagoda-less, so the sky reads between them.
  const y0=mid.ry(0)+mid.H;B.ball(paint(later?0x9a7a50:0xffc24a,.3,0,{glow:later?0:1.4}),0,y0+.62,mid.zr,.2);for(let k=0;k<7;k++){const a=-.5+k/6*(Math.PI+1);B.tube(k%2?lacquer:goldGlow,[[Math.cos(a)*.2,y0+.62+Math.sin(a)*.2,mid.zr],[Math.cos(a+.25)*.36,y0+.66+Math.sin(a+.25)*.36,mid.zr],[Math.cos(a)*.46,y0+.76+Math.sin(a)*.5,mid.zr]],5,t=>.07*(1-t*.95))}B.lathe(teal,0,y0,mid.zr,[[.2,0],[.12,.12],[.18,.3],[.07,.42]],10)
  for(const s of [-1,1]){if(later&&s>0)continue;const N=54,pts=Array.from({length:N},(_,i)=>{const t=i/(N-1),x=s*(2.95-t*2.2);return[x,mid.ry(x)+mid.H+.2+Math.sin(t*9.5+.4)*.22*(1-t*.3)+t*t*.42,mid.zr+Math.sin(t*12)*.1]});dragon(pts,.125,green,gold,pink)}
  if(later){const N=30,p=Array.from({length:N},(_,i)=>{const t=i/(N-1);return[2.9-t*1.1,mid.ry(2.9-t)+.62+Math.sin(t*5)*.15,mid.zr]});B.tube(green,p,9,(t,j,i)=>.12*Math.min(1,.2+t*5)*(1+((i+j)&1)*.12))}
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
  const bronze=paint(later?0x5f7a68:0x8a6428,later?.85:.35,later?.2:.85),bx=0,bbz=48.05;ctx.block(bx,bbz,1.8,1.6)
  B.lathe(stone,bx,.02,bbz,[[.78,0],[.78,.1],[.62,.14],[.62,.24],[.001,.24]],16);for(let k=0;k<3;k++){const a=k/3*TAU+Math.PI/2;B.tube(bronze,[[bx+Math.cos(a)*.52,.24,bbz+Math.sin(a)*.52],[bx+Math.cos(a)*.42,.42,bbz+Math.sin(a)*.42],[bx+Math.cos(a)*.44,.72,bbz+Math.sin(a)*.44]],8,t=>.1-.02*t)}
  B.lathe(bronze,bx,.6,bbz,[[.001,0],[.34,.02],[.54,.18],[.6,.4],[.55,.6],[.5,.68],[.62,.76],[.62,.82],[.54,.82],[.52,.72],[.001,.7]],22);for(let k=0;k<16;k++){const a=k/16*TAU;flower(bx+Math.cos(a)*.6,1.0,bbz+Math.sin(a)*.6,.07,gold,bronze)}
  for(const s of [-1,1]){const p=Array.from({length:16},(_,k)=>{const t=k/15;return[bx+s*(.58+Math.sin(t*3.1)*.3),1.15+t*.62,bbz-.02+Math.sin(t*6)*.05]});dragon(p,.055,bronze,gold,gold,1,false)}
  const joss=paint(f(0xa83a4a),.8),ember=paint(0xff5a1c,.6,0,{glow:7}),n=later?6:46;for(let k=0;k<n;k++){const a=r()*TAU,q=Math.sqrt(r())*.4,x=bx+Math.cos(a)*q,z=bbz+Math.sin(a)*q,tx=R(-.05,.05)*(later?4:1),h=R(.2,.42);B.rod(joss,x,1.28,z,x+tx,1.3+h,z,.0055,4);if(now)B.ball(ember,x+tx,1.31+h,z,.0085,.012,.0085,5,3)}
  if(now)ctx.lamp(bx,1.75,bbz-.2,0xff7a30,.5,{range:4});else B.ball(M.leaf[0],bx,1.3,bbz,.4,.1,.4)
  const lion=(x,z,s)=>{const m=stone,m2=stone2;B.box(m2,x,PL-.3+.32,z,.86,.62,1.16);B.box(m,x,PL+.36,z,.76,.08,1.06);flower(x,PL+.02,z-.585,.2,m,m);const y=PL+.4
    B.tube(m,[[x,y+.2,z+.32],[x,y+.42,z+.14],[x,y+.72,z-.08],[x,y+.92,z-.2]],10,t=>.27-.06*t,true);for(const e of [-1,1]){B.tube(m,[[x+e*.17,y+.62,z-.2],[x+e*.2,y+.3,z-.36],[x+e*.2,y+.03,z-.4]],7,t=>.1-.02*t);B.ball(m,x+e*.2,y+.06,z-.45,.1,.07,.13);B.ball(m,x+e*.25,y+.2,z+.24,.14,.22,.24);B.ball(m,x+e*.26,y+.05,z+.02,.09,.06,.17)}
    const hx=x+s*.05,hy=y+1.02,hz=z-.3;B.ball(m,hx,hy,hz,.27,.26,.26,12,8);B.ball(m,hx,hy-.05,hz-.2,.19,.12,.15);B.ball(m,hx,hy-.18,hz-.17,.15,.06,.14);B.ball(m,hx,hy+.03,hz-.34,.07,.05,.05);for(const e of [-1,1]){B.ball(m2,hx+e*.11,hy+.1,hz-.23,.05);B.ball(m,hx+e*.11,hy+.17,hz-.22,.08,.035,.05);B.ball(m,hx+e*.25,hy+.13,hz-.02,.06,.09,.04)}
    for(let k=0;k<30;k++){const a=k*2.4,q=k/30*2.2-.5,c=Math.cos(q);B.ball(m,hx+Math.cos(a)*c*.27,hy+Math.sin(q)*.25-.03,hz+.08+Math.abs(Math.sin(a))*c*.2,.07,.07,.07,6,4)}B.tube(m,Array.from({length:10},(_,k)=>{const t=k/9;return[x+Math.sin(t*5)*.07,y+.2+t*.75,z+.45+Math.sin(t*3)*.1]}),6,t=>.05+.09*Math.sin(t*2.8));B.ball(m,x+s*.2,y+.12,z-.52,.13)
    ctx.block(x,z,1,1.3)}
  lion(-3.55,Z-1.3,1);lion(3.55,Z-1.3,-1);for(const s of [-1,1])B.box(stone2,s*3.55,.16,Z-1.3,1,.34,1.3)
  for(const s of [-1,1]){const x=s*5.6,z=Z-1.6;B.box(bronze,x,.75,z,1.2,1.4,.5);B.box(gold,x,1.5,z,1.3,.08,.6);for(let j=0;j<3;j++){B.box(gold,x,1.56+j*.3,z+.05+j*.1,1.2,.03,.16);for(let k=0;k<8;k++){if(later&&r()<.7)continue;const u=x-.5+k*.143;B.rod(lacquer,u,1.58+j*.3,z+.05+j*.1,u,1.72+j*.3,z+.05+j*.1,.026,6);if(now)B.ball(paint(0xffb84a,.4,0,{glow:6}),u,1.755+j*.3,z+.05+j*.1,.014,.03,.014,5,4)}}if(now)ctx.lamp(x,2.1,z-.3,0xff9a40,.45,{range:4})}
  B.box(wood,0,PL+.86,Z+1.7,2.3,.07,.75);B.box(lacquer,0,PL+.48,Z+1.36,2.24,.72,.02);for(let k=0;k<7;k++)flower(-.9+k*.3,PL+.55,Z+1.33,.09,jade[k%7]);for(const s of [-1,1])for(let k=0;k<4;k++)B.ball([orange,pink,gold,white][k],s*(.3+k*.2),PL+.98,Z+1.6,.09);for(const x of [-1.05,1.05])for(const z of [1.4,2.0])B.box(wood,x,PL+.42,Z+z,.09,.84,.09)
  if(now){const led=label(768,72,c=>{c.fillStyle='#140302';c.fillRect(0,0,768,72);drawText(c,'榕安宮　風調雨順　國泰民安　闔家平安',384,38,38,'#ff3a1e');c.fillStyle='#140302';for(let x=0;x<768;x+=4)c.fillRect(x,0,1.3,72);for(let y=0;y<72;y+=4)c.fillRect(0,y,768,1.3)},4);B.box(black,0,PL+4.06,Z-.2,4.3,.25,.08);B.quad(led,[2.1,PL+3.95,Z-.245],[-2.1,PL+3.95,Z-.245],[-2.1,PL+4.17,Z-.245],[2.1,PL+4.17,Z-.245])}
  // Flank walls with tile coping and a tree-pit each side of the forecourt.
  for(const s of [-1,1]){B.box(lacquer,s*8.6,1.5,Z+1.5,3,3,.35);B.box(stone,s*8.6,.45,Z+1.48,3.05,.9,.42);for(let k=0;k<15;k++)B.tube(orange,[[s*8.6-1.45+k*.207,3.05,Z+1.1],[s*8.6-1.45+k*.207,3.3,Z+1.5],[s*8.6-1.45+k*.207,3.05,Z+1.9]],6,.07);B.box(orange2,s*8.6,3.02,Z+1.5,3.1,.16,.7);ctx.solid(s*8.6,1.6,Z+1.5,3,3.2,.4)}
  ctx.solid(0,PL+2.4,Z+4.2,14,4.8,1.9);ctx.solid(0,PL+6.2,Z+2.6,13,1.2,5)
  if(later)L.rubble(B,[4.6,PL,Z-.9],1.3,.4,60,r,[orange,orange2,glaze,stone],M.rebar,.8)
}
