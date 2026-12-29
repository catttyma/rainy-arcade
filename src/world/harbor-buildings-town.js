// Stone houses against the wind, the ice house, the net shed with its sliding door.
import * as T from 'three/webgpu'
import {drawText,label,paint,random} from '../kit.js'
import {blot,boxOn,mix,side,stone} from './tea-house-mesh.js'
import {ice,nets as S} from './harbor-plan.js'
import {deeds} from '../deeds.js'
import {hangNet} from './harbor-buildings-nets.js'
import {fuse,holder,part} from './tea-props-kit.js'
import {box,rod} from '../kit.js'

// Low gable roof of lapped tile courses, weighted with stones against the wind. axis: along which the ridge runs.
export function roof(K,ctx,M,{x0,x1,z0,z1,eaves,ridge,axis,seed,over=.28,hole=0}){
  const {later}=ctx,r=random(seed),alongX=axis==='x',a0=(alongX?x0:z0)-over*.8,a1=(alongX?x1:z1)+over*.8,b0=alongX?z0:x0,b1=alongX?z1:x1,m=(b0+b1)/2,half=(b1-b0)/2,slope=(ridge-eaves)/half,W=half+over,at=(a,q,h,s)=>{const b=m+s*q,y=ridge-q*slope+h;return alongX?[a,y,b]:[b,y,a]}
  const n=Math.round(W/.27),d=W/n,open=(a,q)=>later&&blot(a*.8+seed*3.1,q*.9+seed)<hole
  for(const s of [-1,1]){
    for(let i=0;i<n;i++){let a=a0;while(a<a1-.05){const l=Math.min(a1-a,.9+r()*.8),q=i*d,tone=M.tile[r()*M.tile.length|0],lift=(r()-.5)*(later?.03:.008);if(!open(a+l/2,q+d/2)){const up=alongX?[0,1,s*slope]:[s*slope,1,0];K.plank(tone,at(a+.002,q+d*.55,.045+lift,s),at(a+l-.002,q+d*.55,.045+lift+(r()-.5)*.008,s),d*1.22,.032,up)}a+=l}}
    // Half-round cover tiles in rows down the slope.
    for(let a=a0+.14;a<a1;a+=.31){let q=.05;while(q<W-.02){const e=Math.min(W,q+W/3);if(!open(a,(q+e)/2))K.tube(M.tile[r()*M.tile.length|0],[at(a,q,.075,s),at(a,e,.082,s)],6,.038,true);q=e}}
    if(later&&hole)for(let a=a0+.4;a<a1;a+=.62)K.plank(M.beam,at(a,.02,-.06,s),at(a,W*(r()<.25?.55:.97),-.06,s),.07,.09)
    // Stones along the eaves and higher up.
    for(let a=a0+.3;a<a1-.2;a+=.55+r()*.5)for(const q of [W-.16,W*.45])if(r()<(q>W*.6?.86:.4)&&!open(a,q)&&!(later&&r()<.35)){const p=at(a,q,.13,s),k=.075+r()*.05;K.rock(M.wall[r()*M.wall.length|0],p[0],p[1],p[2],k*1.35,k*.8,k,7)}
    // Verge boards.
    for(const a of [a0,a1])K.plank(M.beam,at(a,0,-.02,s),at(a,W,-.02,s),.05,.14)
  }
  // Ridge: a rounded bead of mortar with tiles laid along.
  let a=a0;while(a<a1-.05){const l=Math.min(a1-a,.38);if(!open(a,.1))K.tube(M.ridge,[at(a,0,.07,1),at(a+l*.96,0,.07+(r()-.5)*.01,1)],8,.085,true);a+=l}
  // Gable triangles are filled by the caller with gable().
  const c=[(x0+x1)/2,(eaves+ridge)/2,(z0+z1)/2];if(!hole||!later)ctx.solid(c[0],c[1]+.1,c[2],x1-x0+over*2,ridge-eaves+.1,z1-z0+over*2)
  return{at,slope}
}
const gable=(K,mats,S0,u0,u1,eaves,ridge,seed)=>{const m=(u0+u1)/2,k=(ridge-eaves)/((u1-u0)/2);stone(K,S0,u0,u1,eaves,ridge-.02,[],mats,seed,{size:.26,keep:(u,v)=>v<ridge-Math.abs(u-m)*k-.05})}

// A window in a face: deep stone reveal, timber cross, light behind a curtain or a dark hole.
export function windowOn(K,ctx,M,F,u,v,w,h,{lit=0,shut=false}={}){
  const {now,later}=ctx,b=(m,a,c,e,f,p,q)=>boxOn(K,F,m,a,c,e,f,p,q);b(M.kerb[0],u-w/2-.12,u+w/2+.12,v-h/2-.14,v-h/2,-.06,.09);b(M.kerb[1],u-w/2-.16,u+w/2+.16,v+h/2,v+h/2+.17,-.06,.07)
  for(const s of [-1,1])b(M.frame,u+s*(w/2-.03)-.035,u+s*(w/2-.03)+.035,v-h/2,v+h/2,-.02,.035)
  if(shut&&!later){for(let i=0;i<4;i++)b(M.door,u-w/2+i*w/4+.006,u-w/2+(i+1)*w/4-.006,v-h/2,v+h/2,0,.03);for(const y of [-.3,.3])b(M.frame,u-w/2,u+w/2,v+y*h-.03,v+y*h+.03,.03,.05);return}
  K.pic(lit&&now?(lit>1?M.warm2:M.warm):M.dark,F,u,v,.004,w,h)
  if(!later||blot(u*3,v)>.4){b(M.frame,u-.02,u+.02,v-h/2,v+h/2,.004,.03);b(M.frame,u-w/2,u+w/2,v+h*.12-.018,v+h*.12+.018,.004,.03)}
  if(lit&&now){const p=F.P(u,v,.35),d=F.P(0,0,1),o=F.P(0,0,0);ctx.lamp(p[0],p[1],p[2],0xff9f4e,lit>1?.75:.5,{dir:[d[0]-o[0],-.35,d[2]-o[2]],size:[w,h],range:7})}
}
function doorOn(K,ctx,M,F,u,y,w,h){
  const {later}=ctx,b=(m,a,c,e,f,p,q)=>boxOn(K,F,m,a,c,e,f,p,q);for(const s of [-1,1])b(M.kerb[1],u+s*(w/2+.09)-.09,u+s*(w/2+.09)+.09,y,y+h,-.05,.08);b(M.kerb[0],u-w/2-.25,u+w/2+.25,y+h,y+h+.2,-.05,.09);b(M.kerb[0],u-w/2-.14,u+w/2+.14,y-.05,y+.07,-.05,.24)
  if(later){K.pic(M.dark,F,u,y+h/2,.004,w,h);for(let i=0;i<5;i++)if(i%3!==1)b(M.frame,u-w/2+i*w/5+.01,u-w/2+(i+1)*w/5-.01,y+.07,y+h*(.4+blot(i*3+u,2)*.5),.0,.03);return}
  for(let i=0;i<5;i++)b(M.door,u-w/2+i*w/5+.004,u-w/2+(i+1)*w/5-.004,y+.07,y+h,0,.035);for(const v of [.35,h-.35])b(M.frame,u-w/2,u+w/2,y+v-.045,y+v+.045,.035,.06);K.ball(M.brass,...F.P(u+w*.38,y+1,.07),.026)
}
// Four walls with openings on the sides that are seen. sides: {E:[...],S:[...],N,W}; o: ['w',u,v,w,h,lit] or ['d',u,w,h]
function house(K,ctx,M,{x0,x1,z0,z1,y,eaves,ridge,axis,seed,sides,hole=.34,size=.3}){
  const F={E:side('z',x1,1),W:side('z',x0,-1),S:side('x',z1,1),N:side('x',z0,-1)}
  for(const k in sides){
    const f=F[k],ew=k==='E'||k==='W',[u0,u1]=ew?[z0,z1]:[x0,x1],o=sides[k],holes=o.map(q=>q[0]==='d'?[q[1]-q[2]/2,q[1]+q[2]/2,y,y+q[3]]:[q[1]-q[3]/2,q[1]+q[3]/2,q[2]-q[4]/2,q[2]+q[4]/2])
    stone(K,f,u0,u1,y-.1,eaves,holes,M.wall,seed+k.charCodeAt(0),{size});if(ew===(axis==='z')?0:1)gable(K,M.wall,f,u0,u1,eaves,ridge,seed+9)
    boxOn(K,f,M.back,u0+.02,u1-.02,y-.1,eaves,-.12,-.06)
    for(const q of o)q[0]==='d'?doorOn(K,ctx,M,f,q[1],y,q[2],q[3]):windowOn(K,ctx,M,f,q[1],q[2],q[3],q[4],{lit:q[5],shut:q[6]})
  }
  ctx.solid((x0+x1)/2,(y+eaves)/2,(z0+z1)/2,x1-x0-.1,eaves-y,z1-z0-.1);roof(K,ctx,M,{x0,x1,z0,z1,eaves,ridge,axis,seed,hole})
}
export function town(K,ctx,M){
  const {now,later}=ctx
  // Two fronts on the quay, one above the terrace, one behind the shed, a small one over the ice house.
  house(K,ctx,M,{x0:-19.6,x1:-16.12,z0:13.1,z1:17.5,y:1.6,eaves:4.15,ridge:5.25,axis:'z',seed:11,sides:{E:[['w',14.15,2.95,.72,.82,1],['d',15.35,.92,2.02],['w',16.6,2.95,.72,.82,0,true]],N:[],S:[]}})
  house(K,ctx,M,{x0:-19.9,x1:-16.05,z0:18.05,z1:22.9,y:1.6,eaves:4.6,ridge:5.75,axis:'z',seed:12,sides:{E:[['w',18.95,3.05,.66,.8,0],['w',20.15,3.05,.78,.86,2],['d',21.6,.95,2.05]],N:[],S:[['w',-17.8,3.1,.7,.8,0,true]]}})
  house(K,ctx,M,{x0:-19.4,x1:-15.75,z0:-2.7,z1:4.4,y:6.1,eaves:8.45,ridge:9.65,axis:'z',seed:13,sides:{E:[['w',-1.5,7.4,.74,.86,0,true],['d',.1,.95,2],['w',1.6,7.4,.74,.86,2],['w',3.3,7.4,.7,.84,1]],S:[['w',-17.6,7.4,.74,.84,1]],N:[]}})
  house(K,ctx,M,{x0:-18.6,x1:-12.4,z0:-11.2,z1:-7.2,y:7.8,eaves:9.9,ridge:11.1,axis:'x',seed:14,size:.36,sides:{S:[['w',-17.4,8.95,.7,.8,0],['w',-14.9,8.95,.72,.82,1],['d',-13.4,.9,1.9]],E:[['w',-9.2,8.95,.7,.8,0]]}})
  house(K,ctx,M,{x0:-14.75,x1:-12.45,z0:4.05,z1:7.45,y:3.85,eaves:5.85,ridge:6.7,axis:'z',seed:15,sides:{E:[['w',5.1,4.95,.62,.7,1],['d',6.55,.82,1.75]],S:[['w',-13.6,5.0,.6,.7,2]],N:[]}})
  // The house above the terrace stands on a footing that reaches down to the gardens.
  stone(K,side('x',4.4,1),-19.4,-15.75,3.4,6.05,[],M.wall,91,{size:.36});stone(K,side('z',-15.75,1),2.9,4.4,3.4,6.05,[],M.wall,92,{size:.36})
  K.span(M.back,-19.3,-15.83,3.4,6.02,2.9,4.32)
  // Chimney pipes, a bench on the quay, a grinding stone.
  for(const [x,z,y] of [[-17.9,16.6,5],[-18.1,-1.2,9.3],[-15.6,-9.4,11]]){K.lathe(M.tile[0],x,y-.3,z,[[.1,0],[.1,.75],[.13,.77],[.13,.84],[.07,.85]],14)}
  for(const s of [-1,1])K.span(M.wall[1],-15.95,-15.62,1.6,1.96,14.15+s*.5-.12,14.15+s*.5+.12);K.span(M.kerb[0],-15.98,-15.55,1.95,2.04,13.45,14.85);ctx.obstacles.push([-16,13.45,-15.55,14.85,1.6,2.04])
  iceHouse(K,ctx,M);shed(K,ctx,M)
}
function iceHouse(K,ctx,M){
  const {now,later}=ctx,{x0,x1,z0,z1,floor:y,top}=ice,E=side('z',x1,1),Sd=side('x',z1,1),lime=paint(later?0xb9b3a0:0xb9bab2,.8,0,{finish:'plaster'}),blue=paint(later?0x6e7f7f:0x3f6170,.6,0,{finish:'plaster'})
  // Limewashed walls a metre thick, a blue dado, buttresses, a flat vault of cement under iron sheet.
  for(const [F,u0,u1,h] of [[E,z0,z1,[[9.2,10.5,y,y+1.75]]],[Sd,x0,x1,[]]]){
    const q=(m,a,b,c,d,o)=>{const A=F.rev?[b,a]:[a,b];K.quad(m,F.P(A[0],c,o),F.P(A[1],c,o),F.P(A[1],d,o),F.P(A[0],d,o))}
    if(h.length){q(blue,u0,9.2,y,y+.75,.006);q(blue,10.5,u1,y,y+.75,.006);q(lime,u0,9.2,y+.75,top,.004);q(lime,10.5,u1,y+.75,top,.004);q(lime,9.2,10.5,y+1.75,top,.004)}else{q(blue,u0,u1,y,y+.75,.006);q(lime,u0,u1,y+.75,top,.004)}
    for(const u of [u0+.16,u1-.16])boxOn(K,F,lime,u-.17,u+.17,y,top-.35,0,.16)
  }
  K.span(lime,x0-.05,x1+.12,top-.12,top+.02,z0-.05,z1+.12);for(let i=0;i<9;i++){const u=i/8;K.span(M.sheet,x0+.0,x1+.22,top+.03+Math.sin(u*Math.PI)*.32,top+.055+Math.sin(u*Math.PI)*.32,z0+u*(z1-z0)-.28,z0+u*(z1-z0)+.3)}ctx.solid((x0+x1)/2,top+.15,(z0+z1)/2,x1-x0+.4,.3,z1-z0+.4)
  // The insulated door: thick, timber, strapped with iron; a hatch and chute for the ice beside it.
  const b=(m,a,c,e,f,p,q)=>boxOn(K,E,m,a,c,e,f,p,q);b(M.frame,9.2,9.32,y,y+1.75,-.1,.06);b(M.frame,10.38,10.5,y,y+1.75,-.1,.06);b(M.frame,9.2,10.5,y+1.65,y+1.75,-.1,.06)
  if(later){K.pic(M.dark,E,9.85,y+.82,-.09,1.06,1.65);K.plank(M.door,[x1+.5,y+.04,9.4],[x1+1.3,y+.1,10.6],1.0,.1)}else{for(let i=0;i<6;i++)b(M.door,9.33+i*.175,9.33+(i+1)*.175-.006,y+.02,y+1.64,-.04,.05);for(const v of [.35,1.3])b(M.iron,9.34,10.2,y+v-.035,y+v+.035,.05,.066);K.tube(M.iron,[E.P(10.22,y+.75,.05),E.P(10.22,y+.77,.13),E.P(10.22,y+1.0,.13),E.P(10.22,y+1.02,.05)],7,.016)}
  b(M.kerb[0],11.0,11.95,y+.86,y+.96,-.05,.2);if(later)K.pic(M.dark,E,11.48,y+1.28,.008,.7,.62);else{b(M.sheet,11.12,11.84,y+.98,y+1.6,0,.04);b(M.iron,11.1,11.86,y+1.6,y+1.66,0,.07)}
  K.plank(M.sheet,[x1+.1,y+.92,11.48],[x1+.85,y+.38,11.48],.56,.03);for(const s of [-1,1]){K.plank(M.sheet,[x1+.1,y+.97,11.48+s*.28],[x1+.85,y+.43,11.48+s*.28],.02,.13);K.rod(M.iron,x1+.8,y,11.48+s*.25,x1+.8,y+.42,11.48+s*.25,.016,6)}ctx.obstacles.push([x1,11.15,x1+.9,11.8,y,y+.9])
  const sign=label(700,190,(c,w,h)=>{c.fillStyle=later?'#a9a48f':'#c9cac0';c.fillRect(0,0,w,h);const k=later?'rgba(70,90,92,.55)':'#2c5160';c.strokeStyle=k;c.lineWidth=6;c.strokeRect(14,14,w-28,h-28);drawText(c,'石螺澳製冰所',w/2,h*.44,88,k,{weight:800});drawText(c,'碎冰・冰塊　清晨三點起',w/2,h*.79,30,k);const r=random(4);for(let i=0;i<(later?420:120);i++){c.fillStyle=`rgba(${later?'176,170,148':'186,186,176'},${r()*.7})`;c.fillRect(r()*w,r()*h,2+r()*16,1+r()*6)}},0,.8);K.pic(sign,E,10.45,top-.66,.012,2.5,.68)
  // Frosted pipes from the machine room.
  const cold=paint(later?0x7a4a2e:0x9fb0b4,.5,.3,{finish:later?'rust':'plain'});for(const k of [0,1])K.tube(cold,[Sd.P(-15.2+k*.2,y,.12),Sd.P(-15.2+k*.2,3.6+k*.2,.12),Sd.P(-14.6,3.8+k*.2,.12),Sd.P(-12.3,3.8+k*.2,.12)],8,.045);for(const u of [-14.4,-13.2])boxOn(K,Sd,M.iron,u-.02,u+.02,3.72,4.08,0,.18)
  if(now){const p=E.P(9.85,3.72,.3);K.lathe(M.enamel,p[0],p[1],p[2],[[.14,0],[.12,.035],[.04,.09],[.001,.1]],16);K.tube(M.iron,[E.P(9.85,3.9,0),E.P(9.85,3.98,.18),E.P(9.85,3.8,.3)],6,.012);K.ball(M.bulbCool,p[0],p[1]-.01,p[2],.034,.044,.034,10,6);ctx.lamp(p[0]+.05,p[1]-.12,p[2],0xd6e6ff,1.5,{range:9})}
}
function shed(K,ctx,M){
  const {now,later,shared}=ctx,{x0,x1,z0,z1,floor:y,eaves,ridge,door:D}=S,So=side('x',z1,1),E=side('z',x1,1),In=side('x',z0+.1,1),In2=side('x',z1-.2,-1),InE=side('z',x1-.2,-1),InW=side('z',x0+.26,1),r=random(21)
  const win=[[-14.35,5.15,.7,.72],[-9.7,5.15,.72,.72]],holes=[[D.x0,D.x1,y,D.y1],...win.map(([u,v,w,h])=>[u-w/2,u+w/2,v-h/2,v+h/2])]
  stone(K,So,x0,x1,y-.05,eaves,holes,M.wall,71,{size:.25});stone(K,E,z0,z1,y-.05,eaves,[],M.wall,72,{size:.25});gable(K,M.wall,E,z0,z1,eaves,ridge,73)
  windowOn(K,ctx,M,So,...win[1],{lit:1});windowOn(K,ctx,M,So,...win[0],{lit:0,shut:true})
  roof(K,ctx,M,{x0,x1:x1+.05,z0,z1,eaves,ridge,axis:'x',seed:16,hole:.4})
  ctx.solid((x0+D.x0)/2,5.2,z1-.05,D.x0-x0,2.4,.1);ctx.solid((x1+D.x1)/2,5.2,z1-.05,x1-D.x1,2.4,.1);ctx.solid(x1-.05,5.2,(z0+z1)/2,.1,2.4,z1-z0)
  // Lining of old boards, the lintel and jambs of the wide door, its rail.
  const wide=(F,u0,u1,v0,v1)=>{const n=Math.round((v1-v0)/.2);for(let i=0;i<n;i++)K.plank(M.boards,F.P(u0,v0+(i+.5)*(v1-v0)/n,.02),F.P(u1,v0+(i+.5)*(v1-v0)/n,.02),.03,(v1-v0)/n-.008)}
  wide(In,x0+.05,x1-.1,y,eaves);wide(In2,x0+.05,D.x0-.1,y,eaves);wide(In2,D.x1+.1,x1-.1,y,eaves);wide(In2,D.x0-.1,D.x1+.1,D.y1,eaves);wide(InE,z0+.1,z1-.1,y,eaves);wide(InW,z0+.1,z1-.1,y,eaves);K.quad(M.boards,[x1-.1,eaves,z0+.1],[x1-.1,eaves,z1-.12],[x1-.1,ridge,(z0+z1)/2],[x1-.1,ridge,(z0+z1)/2+.001]);K.quad(M.boards,[x0+.28,eaves,z1-.12],[x0+.28,eaves,z0+.1],[x0+.28,ridge,(z0+z1)/2+.001],[x0+.28,ridge,(z0+z1)/2])
  for(const u of [D.x0-.06,D.x1+.06])K.plank(M.beam,[u,y,z1-.06],[u,D.y1+.1,z1-.06],.13,.26,[0,0,1]);K.plank(M.beam,[D.x0-.3,D.y1+.12,z1-.04],[D.x1+.3,D.y1+.12,z1-.04],.26,.18);K.span(M.kerb[0],D.x0-.1,D.x1+.1,y-.06,y+.015,z1-.18,z1+.12)
  K.plank(M.iron,[D.x0-.2,D.y1+.05,z1+.1],[D.x1+1.85,D.y1+.05,z1+.1],.02,.07);for(let i=0;i<5;i++)K.box(M.iron,D.x0-.1+i*.85,D.y1+.08,z1+.05,.05,.09,.1)
  for(let i=0;i<4;i++){const x=x0+1+i*1.45;K.plank(M.beam,[x,eaves-.02,z0+.05],[x,eaves-.02,z1-.05],.13,.16);if(!later||i%2)for(const s of [0,1])K.plank(M.beam,[x,eaves,s?z0+.1:z1-.1],[x,ridge-.08,(z0+z1)/2],.09,.1)}
  // Bench under the lamp, shelf with floats, coils and poles.
  const bx=-9.75,bz=z0+.55;K.plank(M.boards,[bx-.95,y+.86,bz],[bx+.95,y+.86,bz],.62,.06);for(const s of [-1,1])for(const t of [-1,1])K.plank(M.beam,[bx+s*.82,y,bz+t*.22],[bx+s*.82,y+.84,bz+t*.22],.07,.07,[1,0,0]);ctx.obstacles.push([bx-.95,z0,bx+.95,bz+.32,y,y+.9])
  for(const v of [5.35,5.8]){K.plank(M.boards,[-14.6,v,z0+.28],[-12.9,v,z0+.28],.32,.035)}
  const gl=[0x4d8a78,0x3b6f8a,0xa8853f,0x7da39a].map(c=>paint(later?0x8c9a88:c,.08,0,{glow:now?.05:0}));for(let i=0;i<9;i++){if(later&&i%3===1)continue;const q=.075+r()*.045,v=i%2?5.37:5.82;K.ball(gl[i%4],-14.45+i*.18,v+q,z0+.27,q,q,q,16,10)}
  const rope=[paint(later?0x8f866e:0xa58f60,.95),paint(later?0x707a70:0x3f6b68,.9)],coil=(x,z,R,h,m)=>{for(let k=0;k<h;k++)K.tube(m,Array.from({length:25},(_,i)=>{const a=i/24*6.283,q=R*(1-.04*Math.sin(k*2+i*.5));return[x+Math.cos(a)*q,y+.03+k*.042,z+Math.sin(a)*q]}),6,.024)}
  coil(-14.4,-2.9,.24,7,rope[0]);coil(-14.35,-2.3,.19,5,rope[1]);ctx.obstacles.push([-14.75,-3.2,-14.05,-2.05,y,y+.35])
  for(let i=0;i<5;i++)K.rod(i%2?M.beam:rope[0],x1-.35-i*.11,y,z0+.35+i*.05,x1-.25-i*.13,6.5,z0+.16,.022,7)
  hangNet(ctx,[[-12.75,6.25,-3.5],[-10.9,6.25,-3.45]],2.0,{seed:1,wind:.12});hangNet(ctx,[[-14.7,6.2,-1.35],[-13.1,6.2,-1.3]],1.5,{seed:2,wind:.12})
  if(now){const lx=-10.9,lz=-2.1;K.rod(M.iron,lx,6.35,lz,lx,5.92,lz,.006,5);K.lathe(M.enamel,lx,5.82,lz,[[.17,0],[.15,.03],[.05,.1],[.001,.115]],18);K.ball(M.bulb,lx,5.81,lz,.035,.045,.035,10,6);ctx.lamp(lx,5.7,lz,0xffb46a,1.9,{range:8})}
  slidingDoor(ctx,M,D,y,z1)
}
// Sliding leaf on its rail: it gathers way, runs, and settles against the stop.
function slidingDoor(ctx,M,D,y,z1){
  const {now,later,shared}=ctx,w=D.x1-D.x0+.12,h=D.y1-y,x=(D.x0+D.x1)/2,z=z1+.1,wood=paint(later?0x7a7060:0x35525a,.8,0,{finish:'wood'}),slat=paint(later?0x6b6252:0x2b444b,.85,0,{finish:'wood'}),iron=paint(later?0x6b4128:0x30363a,.6,.4)
  const leaf=fuse(o=>{const n=9;for(let i=0;i<n;i++)box(o,i%2?wood:slat,-w/2+(i+.5)*w/n,h/2-.02,0,w/n-.008,h-.02,.045);for(const v of [.3,h-.35])box(o,wood,0,v,.038,w-.06,.14,.035);box(o,wood,0,h/2,.036,.12,Math.hypot(w-.3,h-.8),.03,0,0,-Math.atan2(w-.3,h-.8));for(const s of [-1,1]){box(o,iron,s*w*.32,h+.0,.035,.05,.3,.02);rod(o,iron,s*w*.32,h+.06,-.02,s*w*.32,h+.06,.05,.05,14)}box(o,iron,-w*.4,1.05,.05,.04,.28,.05)})
  if(later){const g=holder(ctx,x+w*.86,y+.02,z+.1);g.rotation.set(-.07,0,-.09);part(ctx,leaf,g);return}
  const g=holder(ctx,x,y+.02,z),m=part(ctx,leaf,g),d=(shared.doors??={}).nets??={open:0,goal:0},b=d.box=[D.x0-.05,z1-.02,D.x1+.05,z1+.14,y,D.y1],home=b[0],wide=b[2]-b[0],run=w+.02,s={v:0};void m
  ctx.obstacles.push(b)
  ctx.use({id:'shed',x,y:y+1.1,z:z1+.08,r:.6,reach:2.3,label:()=>d.goal?'拉上網寮的門':'拉開網寮的門',act(){d.goal=d.goal?0:1;shared.audio?.use('shed',{x,y:y+1.1,z,on:!!d.goal})}})
  ctx.update((t,dt)=>{
    if(d.open===d.goal&&!s.v){g.rotation.z=0;return}
    const n=Math.sign(d.goal-d.open),left=Math.abs(d.goal-d.open),want=n*Math.min(1.05,Math.sqrt(2*1.5*left)+.04)
    // A walker in the doorway stops it.
    const w0=shared.walker,near=!d.goal&&w0&&w0.x>D.x0-.3&&w0.x<D.x1+.35&&Math.abs(w0.z-z1)<.45&&(w0.y??y)>y-1
    s.v+=((near?0:want)-s.v)*Math.min(1,dt*3.2);d.open=Math.min(1,Math.max(0,d.open+s.v*dt));if(left<.004&&!near){d.open=d.goal;s.v=0}
    g.position.x=x+d.open*run;b[0]=home+d.open*run;b[2]=b[0]+wide;(shared.harbor??={lampOn:1}).door=d.open
  })
}
