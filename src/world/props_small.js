// Shop-front clutter: vending machine, bins, crates, plants, umbrellas, brooms and the offering table.
import * as T from 'three/webgpu'
import {ball,box,drawText,drawVertical,glass,group,label,mesh,paint,random,sheet} from '../kit.js'
import {TAU,clamp,extrude,lathe,lerp,noise,proto,rod,slab,surf,tube} from './props_lib.js'
const dark=paint(0x1b1d1f,.6),metal=paint(0x8d9395,.4,.75),wood=paint(0x85603c,.75,0,{finish:'wood'}),bamboo=paint(0xb08d52,.7),white=paint(0xe9e6db,.6),foam=paint(0xdeded6,.8),foamOld=paint(0xa9a68f,.95),soil=paint(0x2a1f17,.98),terra=paint(0x9c4f30,.8),moss=paint(0x3d4a22,.97),rust=paint(0x6b3c23,.93,.12,{finish:'rust'}),red=paint(0xae1f19,.45),gold=paint(0xd3a23a,.35,.7),yellow=paint(0xe0b32a,.5)
const L={}
const bottle=lathe([[0,0],[.03,0],[.033,.008],[.033,.13],[.028,.155],[.014,.178],[.0135,.2],[.016,.201],[.016,.216],[0,.218]],12),canShape=lathe([[0,0],[.026,0],[.032,.008],[.032,.105],[.027,.118],[0,.118]],14)
export function vending(root,ctx,x,z,ry){
  const l=ctx.later,g=group(root,x,.15,z,ry),body=l?paint(0x8b8272,.9,0,{finish:'rust'}):paint(0xe2e4e2,.32,.1),W=1.02,H=1.84,D=.7;ctx.block(x,z,.76,1.08)
  if(l){g.rotation.set(-.12,ry,.05);g.position.y=.08}
  slab(g,body,0,H/2+.05,0,W,H,D,.025);box(g,dark,0,.03,0,W-.1,.06,D-.1)
  const F=D/2,y0=.78,h=.94,w=.86
  L.vtop??=label(512,96,(c,w,h)=>{const k=c.createLinearGradient(0,0,w,0);k.addColorStop(0,'#0b7fae');k.addColorStop(1,'#19b3a6');c.fillStyle=k;c.fillRect(0,0,w,h);drawText(c,'清涼一夏',w*.33,h/2,60,'#fff',{weight:900});drawText(c,'冷飲・熱飲',w*.81,h/2,28,'#eaffff')},1.5)
  if(l){box(g,dark,0,y0+h/2,F+.002,w,h,.01);for(let i=0;i<4;i++)box(g,rust,(i%2)*.05,y0+.12+i*.23,F+.02,w-.06-(i%2)*.2,.012,.05,0,0,(i-1.5)*.05);box(g,rust,0,.45,F+.004,.6,.16,.01);return}
  // Lit recess, three shelves of samples behind a pane.
  L.back??=label(64,64,(c,w,h)=>{const k=c.createLinearGradient(0,0,0,h);k.addColorStop(0,'#fff');k.addColorStop(1,'#b9d3dc');c.fillStyle=k;c.fillRect(0,0,w,h)},.9);sheet(g,L.back,0,y0+h/2,F+.006,w,h);for(const s of[-1,1]){box(g,body,s*(w/2+.012),y0+h/2,F+.06,.03,h+.05,.12);box(g,body,0,y0+h/2+s*(h/2+.012),F+.06,w+.05,.03,.12)}
  rod(g,paint(0xf2fbff,.4,0,{glow:7}),-.4,y0+h-.03,F+.085,.4,y0+h-.03,F+.085,.012,8)
  const cols=[0x1d7a4a,0xb52a22,0xd9a21d,0x20508f,0xe6e3da,0x6d3a1f,0xd4632a,0x3a9ab0];for(let r=0;r<3;r++){const y=y0+.05+r*.29;box(g,white,0,y-.012,F+.055,w,.02,.1);for(let i=0;i<9;i++){const X=-.38+i*.095,m=paint(cols[(i*3+r*2)%8],.3,.05),tall=(i+r)%3<2;mesh(g,tall?bottle:canShape,m,X,y,F+.06);if(tall)rod(g,white,X,y+.06,F+.06,X,y+.1,F+.06,.0338,12);box(g,paint(i%4===1?0xe0301f:0x2b8fe0,.3,0,{glow:1.6}),X,y-.03,F+.113,.05,.016,.012)}}
  sheet(g,glass(0xd8f0f4,.1),0,y0+h/2,F+.12,w,h);sheet(g,L.vtop,0,y0+h+.115,F+.003,.94,.17)
  // Money panel, return cup and flap.
  slab(g,paint(0x23282b,.4),.3,.62,F+.008,.3,.2,.02,.008);box(g,metal,.24,.66,F+.022,.07,.012,.006);box(g,paint(0x6cff9a,.3,0,{glow:1.5}),.36,.66,F+.02,.09,.03,.004);rod(g,metal,.24,.59,F+.015,.24,.59,F+.03,.016,12);slab(g,dark,.36,.57,F+.018,.1,.06,.012,.004);slab(g,paint(0x2a2f33,.35),-.12,.34,F+.012,.58,.2,.03,.012);slab(g,paint(0x5b666c,.15,.2),-.12,.33,F+.03,.5,.13,.012,.004,-.12)
  L.eco??=label(256,128,(c,w,h)=>{c.fillStyle='#0e7f8f';c.fillRect(0,0,w,h);drawText(c,'山泉茶 · 冬瓜露',w/2,44,30,'#fff');drawText(c,'一律 25 元',w/2,90,40,'#ffe36b',{weight:900})});sheet(g,L.eco,-.12,.58,F+.002,.4,.2)
  const s=[Math.sin(ry),Math.cos(ry)];ctx.lamp(x+s[0]*.55,1.45,z+s[1]*.55,'#d5f2ff',.8,{range:6,dir:[s[0],0,s[1]]});ctx.solid(x,1,z,.7,1.9,1)
}
export function bins(root,ctx,x,z,ry){
  const l=ctx.later,g=group(root,x,x*x>16?.15:0,z,ry);ctx.block(x,z,.55,1.3);L.bins??=['一般垃圾','資源回收'].map((t,i)=>label(200,90,(c,w,h)=>{c.fillStyle=i?'#1c7c4c':'#444b50';c.fillRect(0,0,w,h);drawText(c,t,w/2,h/2,42,'#fff')}))
  for(const i of[0,1]){const m=l?paint(i?0x6b7d5c:0x716d62,.92):paint(i?0x1f6e47:0x50575b,.5),q=group(g,-.32+i*.64);if(l&&i){q.rotation.set(-1.4,.3,0);q.position.set(.4,.22,.2)}
    mesh(q,surf((u,v)=>{const a=u*TAU,n=6,c=Math.cos(a),s=Math.sin(a),r=(Math.abs(c)**n+Math.abs(s)**n)**(1/n),k=lerp(.2,.265,v);return[c/r*k,.06+v*.78,s/r*k]},28,6,{two:true,c:[0,.4,0]}),m);if(!l||!i){mesh(q,surf((u,v)=>{const x=(u-.5)*.56,z=(v-.5)*.58;return[x,.86+.07*(1-(z/.3)**2)*(1-(x/.4)**2),z]},8,8,{two:true,c:[0,0,0]}),m);for(const k of[-1,1])rod(q,m,k*.2,.85,-.3,k*.2,.88,-.24,.02)}rod(q,dark,-.2,.07,-.17,-.14,.07,-.17,.07,14);rod(q,dark,.14,.07,-.17,.2,.07,-.17,.07,14);if(!l)sheet(q,L.bins[i],0,.56,.247,.28,.126,-.08)}
  if(!l)for(let i=0;i<2;i++){const k=mesh(g,new T.SphereGeometry(1,18,14),paint(i?0xd5d8d6:0x2a2d31,.35),-.7-.12*i,.19-.04*i,.12+i*.24),a=k.geometry.attributes.position;for(let j=0;j<a.count;j++){const X=a.getX(j),Y=a.getY(j),Z=a.getZ(j),n=1+.3*(noise(X*3+i*4,Y*3,Z*3)-.5),t=Y>.8?1+(Y-.8)*1.6:1;a.setXYZ(j,X*.21*n*(Y>.85?.6:1),Y*.2*t,Z*.2*n*(Y>.85?.6:1))}k.geometry.computeVertexNormals()}
}
export const crateProto=(cap=true)=>{L.beer??=label(256,96,(c,w,h)=>{c.fillStyle='#1b7a43';c.fillRect(0,0,w,h);drawText(c,'福榕生啤',w/2,h/2,54,'#fff6cf',{weight:900})});return proto(g=>{
  const m=CRATE,W=.42,D=.32,H=.27;box(g,m,0,.01,0,W,.02,D);for(const s of[-1,1]){for(const y of[.03,.1,H-.02])box(g,m,0,y,s*D/2,W,.036,.014),box(g,m,s*W/2,y,0,.014,.036,D);box(g,m,0,.18,s*D/2,W,.075,.01);for(const k of[-1,-.34,.34,1])box(g,m,k*(W/2-.012),H/2,s*D/2,.024,H,.02);for(const k of[-1,1])box(g,m,s*W/2,H/2,k*(D/2-.012),.02,H,.024);const q=group(g,0,.18,s*(D/2+.0062));if(s<0)q.rotation.y=Math.PI;sheet(q,L.beer,0,0,0,.2,.07)}
  if(cap)for(let i=0;i<4;i++)for(let j=0;j<3;j++){const X=-.15+i*.1,Z=-.1+j*.1;mesh(g,lathe([[.038,.02],[.038,.17],[.016,.235],[.015,.285],[.0175,.287],[.0175,.297],[0,.298]],10),BOTTLE,X,0,Z)}
})}
export const CRATE=paint(0xc8a21a,.55),BOTTLE=paint(0x2e4a22,.12)
const leafA=paint(0x3d7a33,.5),leafB=paint(0x2a5c2a,.5),leafC=paint(0x6d9a45,.55),edge=paint(0xb9b85a,.55),bloom=paint(0xc92f5a,.6),bloomB=paint(0xe9c33a,.6)
export const LEAVES=[leafA,leafB,leafC,edge,bloom,bloomB]
const blade=(g,m,x,y,z,a,len,w,bend,fold=.25,n=5)=>mesh(g,surf((u,v)=>{const s=(u-.5)*2,k=w*Math.sin(Math.min(1,v*1.02+.06)*Math.PI)**.7,r=len*(v-.25*bend*v*v),h=len*v*(1-bend*v*.85),X=s*k,c=Math.cos(a),q=Math.sin(a),R=r*bend;return[x+c*R-q*X,y+h+Math.abs(s)*k*fold,z+q*R+c*X]},2,n,{two:true}),m)
// 0 snake plant, 1 broad leaves, 2 spring onions, 3 flowering shrub
export const plantProto=kind=>proto(g=>{
  const r=random(31+kind*7)
  if(kind%2===0){for(const s of[-1,1]){slab(g,FOAM,0,.12,s*.145,.56,.24,.03,.008);slab(g,FOAM,s*.265,.12,0,.03,.24,.27,.008)}slab(g,FOAM,0,.015,0,.54,.03,.3,.008);box(g,soil,0,.2,0,.5,.02,.26)}
  else{const m=kind===1?terra:POT;mesh(g,lathe([[0,0],[.12,0],[.165,.24],[.18,.245],[.18,.285],[.165,.285],[.16,.25],[0,.245]],22),m);mesh(g,lathe([[0,0],[.17,0],[.185,.03],[.175,.03],[.16,.012],[0,.012]],20),m)}
  if(kind===0)for(let i=0;i<22;i++){const x=(r()-.5)*.4,z=(r()-.5)*.18;blade(g,i%3?leafB:leafA,x,.2,z,r()*TAU,.32+r()*.32,.03,.12+r()*.15,.5);}
  if(kind===1)for(let i=0;i<20;i++){const a=i*2.4,l=.2+.3*(i/20),X=Math.cos(a)*(.05+.13*r()),Z=Math.sin(a)*(.05+.13*r()),y=.3+.4*(1-i/22);rod(g,leafC,0,.24,0,X,y,Z,.004,4);blade(g,i%2?leafA:leafB,X,y,Z,a,.2+.1*r(),.075,.95,.2,6)}
  if(kind===2)for(let i=0;i<46;i++){const x=(i%12-5.5)*.04,z=(Math.floor(i/12)-1.5)*.06;blade(g,i%3?leafC:leafA,x,.2,z,r()*TAU,.22+r()*.18,.006,.1+r()*.35,0,4)}
  if(kind===3)for(let i=0;i<70;i++){const a=i*2.4,h=r(),R=.23*Math.sqrt(1-(h*1.7-.85)**2)*(.6+.4*r()),X=Math.cos(a)*R,Z=Math.sin(a)*R,y=.32+h*.42;if(i<9)rod(g,wood,0,.24,0,X,y,Z,.005,4);if(i%5===0)for(let k=0;k<5;k++)blade(g,i%2?bloom:bloom,X,y,Z,k*1.256,.045,.018,.7,.3,2);else blade(g,i%2?leafA:leafC,X,y,Z,a+r(),.08+.05*r(),.028,.7,.25,3)}
})
export const FOAM=foam,POT=paint(0x2f5d86,.35)
export const plantSwap=later=>later?new Map([...LEAVES.map(m=>[m,null]),[foam,foamOld],[soil,moss],[terra,paint(0x7d4a35,.95)],[POT,paint(0x5e6c70,.9)],[wood,rust]]):undefined

const ribs=8
export const FABRIC=paint(0x123471,.45)
export const umbrellaProto=(clear)=>proto(g=>{ // closed, tip down at the origin, leaning is done by the caller
  mesh(g,surf((u,v)=>{const a=u*TAU,k=track(v),f=1+.3*Math.cos(a*ribs)*Math.sin(v*Math.PI);return[Math.cos(a+v*1.1)*k*f,.05+v*.56,Math.sin(a+v*1.1)*k*f]},48,12,{c:[0,.3,0]}),FABRIC)
  rod(g,metal,0,0,0,0,.05,0,.004,6);rod(g,metal,0,.6,0,0,.74,0,.0045,6);tube(g,clear?white:dark,[[0,.72,0],[0,.8,0],[.012,.845,0],[.045,.86,0],[.072,.835,0],[.075,.8,0]],.0105,16,8);rod(g,FABRIC,0,.37,.0,0,.39,0,.036,10)
  function track(v){return lerp(.006,.034,clamp(v*1.6))*lerp(1,.45,clamp((v-.72)/.28))}
})
export function umbrellaStand(root,ctx,p,x,z){
  const l=ctx.later,g=group(root,x,.15,z),r=random(77),m=l?rust:metal;ctx.block(x,z,.4,.6)
  for(const y of[.03,.3,.52])for(const s of[-1,1]){rod(g,m,-.14,y,s*.24,.14,y,s*.24,.007);rod(g,m,s*.14,y,-.24,s*.14,y,.24,.007)}for(const a of[-1,1])for(const b of[-1,1])rod(g,m,a*.14,0,b*.24,a*.14,.54,b*.24,.009);for(let i=1;i<4;i++)rod(g,m,-.14,.52,-.24+i*.12,.14,.52,-.24+i*.12,.005);slab(g,l?rust:dark,0,.03,0,.27,.02,.47,.005)
  const c=[0x1f2a44,0x7c1f24,0xc9d6da,0x2f5b46,0xd3a52b,0x222427,0xb9c9d0];for(let i=0;i<(l?2:7);i++){const q=new T.Group();g.add(q);q.position.set((i%2-.5)*.14,.04,-.18+i*.06);q.rotation.set((r()-.5)*.22,r()*6,(r()-.5)*.24);for(const[a,b]of p)q.add(new T.Mesh(a,b===FABRIC?paint(l?0x55524a:c[i],l?.95:.4):b))}
}
export function broom(g,x,y,z,lean,ry,kind=0){
  const q=group(g,x,y,z,ry);q.rotation.x=lean;rod(q,kind?bamboo:paint(0x2f7fae,.45),0,.24,0,0,1.32,0,.0125,8)
  if(kind){for(let i=0;i<46;i++){const a=i*2.4,k=.09*Math.sqrt(i/46);rod(q,i%2?bamboo:wood,Math.cos(a)*.018,.36,Math.sin(a)*.018,Math.cos(a)*k*1.5,0,Math.sin(a)*k*.6,.0026,3)}rod(q,dark,0,.27,0,0,.31,0,.026,10)}
  else{slab(q,paint(0x2f7fae,.45),0,.21,0,.3,.05,.045,.012);for(let i=0;i<40;i++)rod(q,paint(0xc9c4b0,.8),-.14+(i%20)*.0147,.19,i<20?-.01:.01,-.155+(i%20)*.0163,0,i<20?-.022:.022,.0024,3)}
}
export function altar(root,ctx,x,z,ry){
  const l=ctx.later,g=group(root,x,.15,z,ry),m=l?paint(0x6d4a38,.95):red,r=random(8);ctx.block(x,z,.7,1.35);if(l)g.rotation.z=.09
  slab(g,l?paint(0x71543f,.95):paint(0x7a2016,.4),0,.74,0,1.25,.035,.62,.008);for(const a of[-1,1])for(const b of[-1,1])box(g,m,a*.57,.37,b*.26,.045,.74,.045);if(l){mesh(g,lathe([[0,0],[.07,0],[.1,.05],[.11,.1],[.1,.12],[.085,.1],[0,.08]],20),rust,0,.757,.1);return}
  L.cloth??=label(640,200,(c,w,h)=>{const k=c.createLinearGradient(0,0,0,h);k.addColorStop(0,'#c21d17');k.addColorStop(1,'#8d0f10');c.fillStyle=k;c.fillRect(0,0,w,h);c.strokeStyle='#f1c44c';c.lineWidth=5;for(let i=0;i<8;i++){c.beginPath();c.arc(40+i*80,h-8,34,Math.PI,0);c.stroke()}drawText(c,'合境平安',w/2,82,96,'#ffd766',{weight:900})})
  sheet(g,L.cloth,0,.56,.314,1.24,.37);const y=.758
  // Censer with burning sticks, candles, fruit pyramids, crackers, cups, flowers.
  mesh(g,lathe([[0,.02],[.05,.02],[.085,.05],[.095,.09],[.082,.12],[.09,.128],[.078,.128],[.07,.11],[0,.105]],24),gold,0,y,.12);for(let i=0;i<3;i++){const a=i*2.1;rod(g,gold,.05*Math.cos(a),y,.12+.05*Math.sin(a),.05*Math.cos(a),y+.03,.12+.05*Math.sin(a),.012,8)}
  const ember=paint(0xff5a1c,.5,0,{glow:7});for(let i=0;i<11;i++){const X=(r()-.5)*.08,Z=.12+(r()-.5)*.08,h=.2+r()*.07,a=X*1.25,b=.12+(Z-.12)*1.25;rod(g,red,X,y+.1,Z,a,y+h,b,.0018,4);rod(g,ember,a,y+h,b,a,y+h+.005,b,.0026,5)}
  for(const s of[-1,1]){mesh(g,lathe([[0,0],[.045,0],[.02,.02],[.016,.07],[.032,.08],[0,.082]],16),gold,s*.2,y,.12);rod(g,red,s*.2,y+.08,.12,s*.2,y+.2,.12,.014,12);ball(g,paint(0xffb347,.5,0,{glow:9}),s*.2,y+.225,.12,.007,.02,.007)
    const fruit=paint(s<0?0xd9761b:0xa9211c,.45);mesh(g,lathe([[0,0],[.05,0],[.03,.02],[.03,.035],[.11,.05],[.11,.056],[0,.05]],22),white,s*.42,y,.1);for(const[n,k]of[[4,0],[1,1]])for(let i=0;i<n;i++){const a=i/n*TAU+.4;ball(g,fruit,s*.42+(k?0:.048*Math.cos(a)),y+.092+k*.062,.1+(k?0:.048*Math.sin(a)),.044,.041,.044)}
    mesh(g,lathe([[0,0],[.035,0],[.045,.06],[.028,.12],[.04,.16],[.036,.16],[0,.13]],16),paint(0x2c5f8f,.25),s*.55,y,-.18);for(let i=0;i<9;i++){const a=i*2.4;rod(g,LEAVES[0],s*.55,y+.14,-.18,s*.55+.07*Math.cos(a),y+.27+.05*r(),-.18+.07*Math.sin(a),.002,3);mesh(g,new T.IcosahedronGeometry(.022,1),i%2?bloomB:white,s*.55+.07*Math.cos(a),y+.29,-.18+.07*Math.sin(a))}}
  L.snack??=[['米香','#d8492d'],['仙貝','#e2b23a'],['花生糖','#2f7f57']].map(([t,k])=>label(128,160,(c,w,h)=>{c.fillStyle=k;c.fillRect(0,0,w,h);c.fillStyle='#fff3d4';c.beginPath();c.ellipse(w/2,74,52,46,0,0,7);c.fill();drawText(c,t,w/2,76,t.length>2?30:40,'#7b1d14',{weight:900})}))
  for(let i=0;i<6;i++){const q=group(g,-.36+i*.145,y+.085,-.12,(r()-.5)*.3);q.rotation.x=-.12;slab(q,paint([0xd8492d,0xe2b23a,0x2f7f57][i%3],.3),0,0,0,.125,.165,.045,.018);sheet(q,L.snack[i%3],0,0,.0235,.1,.13)}for(let i=0;i<3;i++)mesh(g,lathe([[0,0],[.014,0],[.02,.03],[.018,.03],[.012,.006],[0,.006]],12),white,-.06+i*.06,y,.25);for(let i=0;i<3;i++)mesh(g,bottle,paint([0x1f6b3a,0x8c5a1c,0x1f6b3a][i],.12),.3+i*.07,y,-.24)
  // Brazier for paper money beside the table.
  mesh(g,lathe([[.13,0],[.15,.02],[.19,.42],[.2,.43],[.185,.43],[.14,.03],[0,.03]],22),paint(0x6e4a33,.8,.3),.85,0,.05);for(let i=0;i<9;i++)slab(g,paint(i%2?0xd8b04a:0xc6a254,.8),.85+(r()-.5)*.12,.3+i*.014,.05+(r()-.5)*.12,.13,.008,.09,.002,(r()-.5)*.4,r()*3,(r()-.5)*.4);for(let i=0;i<14;i++)ball(g,ember,.85+(r()-.5)*.2,.36+r()*.03,.05+(r()-.5)*.2,.006,.003,.006)
  const s=[Math.sin(ry),Math.cos(ry)];ctx.lamp(x+s[0]*.12,1.2,z+s[1]*.12,'#ff9a3c',.18,{range:3})
}
