// Shops: parts shared by the rooms. Local space of a lot: x right as seen from the street, y up,
// z = 0 at the shopfront plane, negative inside (to -2.95), positive towards the road.
import * as T from 'three/webgpu'
import {fruits} from './shopsGoods.js'
export const FL=.158,TOP=2.68,X=2.34,Z=-2.9,TAU=Math.PI*2

export function shell(S,{wall=0xd8d3c4,side=wall,floor=0xb9b2a2,ffin='terrazzo',wfin='plain',ceil=0xcfccc2,tubes=2,color=0xfff0d8,power=1.5,warm=0xfff3df,rough=.6}={}){
  const {b,M}=S;b.box(M(floor,.35,0,0,ffin),0,FL-.02,Z/2,X*2+.04,.03,-Z);b.box(M(wall,rough,0,0,wfin),0,1.65,Z-.02,X*2,3,.03)
  for(const s of[-1,1])b.box(M(side,rough,0,0,wfin),s*(X+.02),1.65,Z/2,.03,3,-Z)
  b.box(M(ceil,.8),0,3.12,Z/2,X*2,.03,-Z);for(const x of[-1.2,0,1.2])b.box(M(0x9c9a92,.7),x,3.1,Z/2,.02,.012,-Z)
  for(let i=0;i<tubes;i++){const x=tubes===1?0:(i/(tubes-1)-.5)*2.6;b.box(M(0xe8e8e2,.4),x,3.06,-1.35,.16,.05,1.3)
    for(const u of[-.04,.04])if(!S.later||S.d()>.5)b.cyl(M(warm,.4,0,5.5),x+u,3.015,-1.95,x+u,3.015,-.75,.014,6)
    if(S.later)b.box(M(0x8a8a80,.6),x+.3,2.7,-1.5,.16,.05,1.3,.5,0,.2)}
  if(S.later)for(let i=0;i<26;i++){const w=.1+S.d()*.4;b.box(M([0x5b5344,0x7a7260,0x4a3a2a,0x8a8474][i%4],.95),(S.d()-.5)*4.2,FL+.02+S.d()*.08,Z*S.d(),w,.02+S.d()*.07,.08+S.d()*.3,S.d()*.5,S.d()*3,S.d()*.4)}
  S.lamp(0,2.75,-1.1,color,power,{dir:[0,-.75,.65],size:[3.4,2],range:8.5})
}
function shard(S,x,y,w){const g=new T.BufferGeometry(),h=.15+S.d()*.5;g.setAttribute('position',new T.Float32BufferAttribute([x-w/2,y,0,x+w/2,y,0,x+(S.d()-.5)*w,y+h,0],3));g.computeVertexNormals();S.b.geo(S.glass(.3),g)}
// Aluminium shopfront. panes: [x0,x1] glazed spans; everything else is an open doorway.
export function front(S,panes,{color=0x9aa0a0,kick=0,top=TOP,panel=0x9aa0a0,metal=.6,mull=1,op=.13}={}){
  const {b,M}=S,f=M(color,.36,metal);b.box(f,0,top,0,X*2+.1,.07,.09);for(const s of[-1,1])b.box(f,s*(X+.01),(top+.15)/2,0,.06,top-.15,.09)
  for(const [a,c] of panes){const w=c-a,n=Math.max(1,Math.round(w/mull));for(let i=0;i<=n;i++)b.box(f,a+w*i/n,(top+.15)/2,0,.045,top-.15,.06)
    b.box(f,(a+c)/2,.19,0,w,.08,.07);if(kick){b.box(M(panel,.5,.1),(a+c)/2,.15+kick/2,0,w,kick,.035);b.box(f,(a+c)/2,.15+kick,0,w,.05,.065)}
    for(let i=0;i<n;i++){const x=a+w*(i+.5)/n,h=top-.2-kick
      if(!S.later||S.d()>.6)b.box(S.glass(op),x,.17+kick+h/2,0,w/n-.05,h,.008)
      else for(let k=0;k<4;k++)shard(S,x+(S.d()-.5)*w/n*.8,.2+kick,w/n*.25)}}
}
export function put(S,it,x,y,z,ry=0){ // one packaged product standing on y
  const {b}=S,c=it.cell,{w,h,d}=it
  if(S.later){if(S.d()>.16)return;if(S.d()<.5){b.box(c,x,y+d/2,z,w,h,d,-Math.PI/2,0,S.d()*2,true);return}}
  if(it.shape==='bottle'&&!S.near)b.cyl(c,x,y,z,x,y+h,z,w/2,7,w*.24,false)
  else if(it.shape==='bottle'){b.cyl(c,x,y,z,x,y+h*.72,z,w/2,7,w/2,false);b.cyl(c,x,y+h*.72,z,x,y+h*.92,z,w/2,7,w*.19,false);b.cyl(S.M(0xf2f2ee,.4),x,y+h*.92,z,x,y+h,z,w*.21,6)}
  else if(it.shape==='can')b.cyl(c,x,y,z,x,y+h,z,w/2,8)
  else if(it.shape==='cup')b.cyl(c,x,y,z,x,y+h,z,w*.38,9,w*.5)
  else if(it.shape==='jar'){b.cyl(c,x,y,z,x,y+h*.8,z,w*.48,9);b.cyl(S.M(0xb3201c,.4),x,y+h*.8,z,x,y+h,z,w*.36,9)}
  else if(it.shape==='bag')b.box(c,x,y+h/2,z,w,h,d*.5,-.07,ry,0,true)
  else b.box(c,x,y+h/2,z,w,h,d,0,ry,0,true)
}
// Fills a shelf run with facings: neighbours repeat as in a real shop.
export function stock(S,list,x0,x1,y,z,{deep=1,max=9,gap=.008,min=2}={}){
  const r=S.r;let x=x0,guard=0;while(x<x1&&guard++<60){const it=list[r()*list.length|0],n=it.w>.3?1:min+(r()*2|0);if(it.h>max){x+=.01;continue}
    for(let i=0;i<n;i++){if(x+it.w>x1+.01){x=99;break}if(r()>.05)for(let k=0;k<deep;k++)put(S,it,x+it.w/2,y,z-it.d*.5-k*(it.d+.01)-r()*.012,(r()-.5)*.09);x+=it.w+gap}}
}
export function shelf(S,x,z,w,h,d,rows,lists,{ry=0,y0=.32,c=0xe3e2dc,back=0xcfcfc6,strip=true,deep=1,lit=0,min}={}){
  const {b,M}=S;b.at(x,0,z,ry,()=>{const m=M(c,.5,.15),gap=(h-y0)/rows,ns=Math.max(1,Math.round(w/.6));b.box(M(back,.7),0,h/2+.08,-d+.01,w,h-.12,.02)
    for(const s of[-1,1])b.box(m,s*w/2,h/2+.08,-d/2,.03,h-.12,d);b.box(m,0,.24,-d/2,w,.14,d)
    for(let i=0;i<rows;i++){const y=y0+i*gap,l=Array.isArray(lists[0])?lists[i%lists.length]:lists,tilt=S.later&&S.d()<.25?(S.d()-.5)*.3:0
      b.box(m,0,y-.012,-d/2,w-.02,.022,d,0,0,tilt);if(strip)for(let k=0;k<ns;k++)b.quad(S.g.strip,-w/2+w*(k+.5)/ns,y-.012,.003,w/ns-.01,.026,0,0,tilt)
      if(lit)b.box(M(0xfff4dc,.4,0,lit),0,y+gap-.032,-.03,w-.06,.012,.02)
      stock(S,l,-w/2+.03,w/2-.03,y,-.02,{deep,max:gap-.03,min})}
    b.box(m,0,h+.02,-d/2,w,.03,d)})
}
export function counter(S,x,z,w,d,h,body,top,face){const {b,M}=S;b.at(x,FL,z,0,()=>{b.box(body,0,h/2,0,w,h,d);b.box(top,0,h+.02,0,w+.06,.04,d+.06);b.box(M(0x2a2622,.7),0,.05,0,w-.04,.1,d+.012);if(face)face(d/2+.004,h)})}
export function vitrine(S,x,z,w,h,d,rows,fn,{frame=0x8f7340,base=.5,wood=0x5a3420,lit=3,cloth=0xe9e2cf}={}){
  const {b,M}=S;b.at(x,FL,z,0,()=>{const f=M(frame,.35,.7);b.box(M(wood,.4,0,0,'wood'),0,base/2,0,w,base,d);b.box(S.glass(.1),0,(base+h)/2,d/2,w-.02,h-base,.006);b.box(S.glass(.12),0,h,0,w,.008,d)
    for(const s of[-1,1]){b.box(f,s*w/2,(base+h)/2,d/2,.02,h-base,.02);b.box(f,s*w/2,(base+h)/2,-d/2,.02,h-base,.02);b.box(f,0,s>0?h:base,d/2,w,.02,.02)}
    b.box(M(0xfff2d2,.4,0,lit),0,h-.025,d/2-.035,w-.05,.014,.018)
    for(let i=0;i<rows;i++){const y=base+.02+i*(h-base)/rows;b.box(i?S.glass(.18):M(cloth,.8),0,y,0,w-.03,.01,d-.04);fn(i,y+.006,d)}})
}
export function pic(S,c,x,y,z,h,ry=0,rz=0){if(S.later){if(S.d()<.4)return;rz+=(S.d()-.5)*.5}S.b.quad(c,x,y,z,h*c.asp,h,0,ry,rz)}
export function litPanel(S,c,x,y,z,h,ry=0,depth=.05){const w=h*c.asp;S.b.at(x,y,z,ry,()=>{S.b.box(S.M(0x33363a,.4,.4),0,0,-depth/2-.003,w+.04,h+.04,depth);S.b.quad(c,0,0,0,w,h)},0,S.later?(S.d()-.5)*.14:0)}
export function stool(S,x,z,c){const {b,M}=S,m=M(c,.35);b.at(x,FL,z,.2,()=>{b.cyl(m,0,.42,0,0,.45,0,.15,14);b.cyl(m,0,.36,0,0,.42,0,.15,12,.125,false);for(let i=0;i<4;i++){const g=i*TAU/4+.78;b.cyl(m,.15*Math.cos(g),0,.15*Math.sin(g),.1*Math.cos(g),.38,.1*Math.sin(g),.015,5)}},S.later&&S.d()<.6?1.5:0)}
export function table(S,x,z,w,d){const {b,M}=S,l=M(0x73787a,.4,.6);b.at(x,FL,z,0,()=>{b.box(M(0xc9ccca,.28,.65),0,.72,0,w,.025,d);b.box(l,0,.7,0,w-.04,.03,d-.04);for(const i of[-1,1])for(const j of[-1,1])b.cyl(l,i*(w/2-.05),0,j*(d/2-.05),i*(w/2-.05),.7,j*(d/2-.05),.014,6)},0,S.later?.12:0)}
export function fan(S,x,y,z,ry=0){const {b,M}=S,w=M(0xdfe5e2,.4);b.at(x,y,z,ry,()=>{b.cyl(w,0,0,-.2,0,0,-.05,.05,8);b.ring(w,0,0,.03,.19,.007,18);b.ring(w,0,0,.09,.12,.004,14);for(let i=0;i<14;i++){const g=i*TAU/14;b.cyl(w,0,0,.1,.19*Math.cos(g),.19*Math.sin(g),.03,.0022,3,.0022,false)}for(let i=0;i<4;i++){const g=i*TAU/4+.3;b.box(M(0x73b5cb,.4),.09*Math.cos(g),.09*Math.sin(g),.02,.13,.07,.004,.3,0,g)}})}
export function cal(S,x,y,z,h=.34,ry=0){pic(S,S.p.cal,x,y,z,h,ry);S.b.box(S.M(0xa11217,.5),x,y+h/2,z,h*.7,.02,.012,0,ry,0)}
// Neon built in the current local frame. f(N, colour): N is a Builder; N.fx = [phase, mode].
export function tubes(S,color,f){const N=S.dyn.neon,old=N.m;N.m=S.b.m.clone();f(N,S.dyn.color(color));N.m=old;N.fx=[0,0]}
export function plush(S,x,y,z,s,k,ry=0){
  const j=(S.r()-.5)*.5;if(S.later&&S.d()>.1)return
  const {b}=S,f=S.g.face[k%S.g.face.length],c=f.cell,m=S.M(f.b,.95),n=f.n
  b.at(x,y,z,ry,()=>{b.ball(m,0,s*.34,0,s*.3,s*.34,s*.27,7,5);b.ball(c,0,s*.88,s*.02,s*.36,s*.32,s*.31,9,6)
    if(n==='rabbit')for(const u of[-1,1])b.ball(m,u*s*.13,s*1.34,0,s*.08,s*.28,s*.05,6,4)
    else if(n==='cat'||n==='fox')for(const u of[-1,1])b.cyl(m,u*s*.2,s*1.1,0,u*s*.27,s*1.36,0,s*.12,5,.001,false)
    else if(n!=='chick'&&n!=='seal')for(const u of[-1,1])b.ball(n==='panda'?S.M(0x26262a,.9):m,u*s*.25,s*1.14,0,s*.11,s*.11,s*.07,6,4)
    for(const u of[-1,1]){b.ball(m,u*s*.32,s*.42,s*.08,s*.1,s*.17,s*.1,4,3);b.ball(m,u*s*.17,s*.08,s*.2,s*.12,s*.1,s*.16,4,3)}},j)
}
export function clawMachine(S,x,z,ry,i){
  const {b,M,r}=S,C=[0xff3f9c,0x6a35ff,0x12b8dc,0xffb11e][i%4],w=.78,d=.8,m=M(C,.3,.1),wh=M(0xf4f3f7,.3),dk=M(0x1c1c22,.5),st=M(0xc7ccd0,.25,.85);b.at(x,FL,z,ry,()=>{
    b.box(m,0,.37,0,w,.74,d);b.box(wh,0,.76,0,w+.02,.05,d+.02);b.box(M(0xe9d8f2,.6),0,.8,0,w-.06,.03,d-.06)
    for(const u of[-1,1])for(const v of[-1,1])b.box(wh,u*(w/2-.02),1.24,v*(d/2-.02),.04,.92,.04)
    b.box(M(C,.6),0,1.25,-d/2+.02,w-.04,.9,.02);b.box(m,0,1.82,0,w+.02,.26,d+.02);b.quad(S.p['claw'+(i%4)],0,1.82,d/2+.014,w-.04,.21)
    if(!S.later||S.d()>.5)b.box(S.glass(.07),0,1.24,d/2-.01,w-.08,.9,.005);for(const u of[-1,1])b.box(S.glass(.07),u*(w/2-.01),1.24,0,.005,.9,d-.08)
    b.box(M(0xffffff,.4,0,4),0,1.68,d/2-.07,w-.1,.02,.03);b.box(M(0xffffff,.4,0,3),0,1.68,-d/2+.07,w-.1,.02,.03)
    const gx=(r()-.5)*.3,gz=(r()-.5)*.3,gy=1.36+r()*.14;b.box(st,0,1.65,gz,w-.08,.025,.04);b.box(dk,gx,1.63,gz,.11,.05,.11);b.cyl(dk,gx,gy,gz,gx,1.62,gz,.004,4);b.cyl(st,gx,gy-.05,gz,gx,gy+.02,gz,.035,8)
    for(let k=0;k<3;k++){const g=k*TAU/3+.4,c=Math.cos(g),s=Math.sin(g);b.wire(st,[[gx+c*.02,gy-.04,gz+s*.02],[gx+c*.09,gy-.1,gz+s*.09],[gx+c*.075,gy-.17,gz+s*.075],[gx+c*.03,gy-.2,gz+s*.03]],.006,5)}
    const kind=r()*10|0,N0=S.near?i<9?18:26:14;for(let q=0;q<N0;q++){const px=(r()-.5)*(w-.22),pz=(r()-.5)*(d-.22),lay=q/N0;if(px<-.12&&pz>.1)continue;plush(S,px,.81+lay*lay*.24+r()*.03,pz,.125+r()*.045,r()<.6?kind:r()*10|0,(r()-.5)*1.4)}
    b.box(S.glass(.2),-.1,.93,.24,.006,.24,.24);b.box(S.glass(.2),-.23,.93,.12,.25,.24,.006)
    b.box(dk,0,.7,d/2+.05,w-.06,.06,.12,.25);b.cyl(st,.16,.73,d/2+.06,.16,.8,d/2+.07,.008,6);b.ball(M(0xe11a2c,.2),.16,.82,d/2+.07,.026,.026,.026,8,6);b.cyl(M(0xffe14a,.3,0,2.5),.27,.73,d/2+.055,.27,.752,d/2+.062,.027,10)
    b.box(dk,-.2,.36,d/2+.004,.28,.24,.012);b.box(M(0x55555f,.3,.2),-.2,.35,d/2+.012,.23,.17,.01,-.1);b.box(st,.2,.42,d/2+.006,.17,.24,.014);b.box(dk,.2,.48,d/2+.015,.05,.008,.004);b.box(M(0xff4a2a,.3,0,2),.2,.42,d/2+.014,.05,.03,.004)
    if(!S.later)tubes(S,0,N=>{for(let k=0;k<10;k++)for(const u of[-1,1]){N.fx=[k/10+i*.13,1];N.cyl(S.dyn.color([0x37e6ff,0xff5bd0,0xffe34d,0x8dff6a][(i+k)%4]),u*(w/2+.004),.82+k*.086,d/2+.008,u*(w/2+.004),.88+k*.086,d/2+.008,.008,5)}})
  },0,S.later&&S.d()<.35?(S.d()-.5)*.5:0)
}
export function crate(S,x,y,z,w,d,h,c){const {b,M}=S,m=M(c,.7);b.at(x,y,z,0,()=>{b.box(m,0,.012,0,w,.02,d);for(const s of[-1,1]){for(let k=0;k<3;k++){b.box(m,0,.04+k*h/3,s*d/2,w,h/4.6,.015);b.box(m,s*w/2,.04+k*h/3,0,.015,h/4.6,d)}for(const t of[-1,1])b.box(m,s*w/2,h/2,t*d/2,.03,h,.03)}})}
export function fruitOf(S,k,x,y,z,low){const {b,M,r}=S;if(!S.later){fruits.push({k,m:b.m.clone(),x,y,z,low:low||!S.near,ry:k==='banana'||k==='pine'?0:r()*6});return}const f=S.g.fruit[k],R={orange:.042,apple:.042,guava:.047,melon:.14,dragon:.055,mango:.05,pine:.065,waxapple:.032,papaya:.07}[k]||.04
  if(k==='banana'){for(let i=0;i<5;i++){const g=(i-2)*.17;b.tube(f,[[x+g*.18,y+.09,z],[x+g*.42,y+.04,z+.06],[x+g*.52,y+.035,z+.13],[x+g*.42,y+.07,z+.18]],.017,5,5)}return}
  if(k==='pine'){b.cyl(f,x,y,z,x,y+.17,z,R*.9,9,R*.8);for(let i=0;i<7;i++){const g=i*TAU/7;b.cyl(M(0x4d8a3a,.6),x,y+.16,z,x+.07*Math.cos(g),y+.29,z+.07*Math.sin(g),.018,4,.001,false)}return}
  const ry=k==='papaya'?1.5:k==='mango'?1.2:.94;b.ball(f,x,y+R*ry,z,R,R*ry,R,k==='melon'?12:low?5:8,k==='melon'?8:low?4:5,r()*6)
  if(k==='apple'||k==='waxapple')b.cyl(M(0x4a3018,.8),x,y+R*1.75,z,x+.008,y+R*2.2,z,.002,3)
  if(k==='dragon')for(let i=0;i<5;i++){const g=i*1.25;b.cyl(M(0x7fb33e,.6),x+.035*Math.cos(g),y+R*(.6+i*.2),z+.035*Math.sin(g),x+.075*Math.cos(g),y+R*(1+i*.24),z+.075*Math.sin(g),.012,3,.001,false)}
}
export function dial(S,c,x,y,z,R,k){const {b,M}=S;b.disc(c,x,y,z,R,24);const h=(9.6+k*.013)*TAU/12,m=(.66+k*.01)*TAU,d=M([0x1b1b1b,0xf1e2b2,0xb3161c,0x51301a,0xe9e9e9,0x1d4a45][S.g.dial.indexOf(c)],.4)
  for(const [g,l,w] of[[h,.5,.055],[m,.74,.035]])b.box(d,x+Math.sin(g)*R*l/2,y+Math.cos(g)*R*l/2,z+.004,R*w,R*l,.002,0,0,-g);b.cyl(d,x,y,z,x,y,z+.008,R*.05,8)}
export function watches(S,y,seed,w){const {b,M,g}=S,n=Math.floor(w/.13);for(let i=0;i<n;i++)for(let j=0;j<2;j++){if(S.later&&S.d()<.85)continue;const x=-w/2+(i+.5)*w/n,z=.11-j*.2,k=(i*3+j+seed)%5,mt=k===1||k===4,st=M([0x2a1a12,0xb9bfc2,0x101114,0x6a2a18,0xd2b050][k],mt?.3:.6,mt?.85:0)
  b.at(x,y+.028+j*.03,z,0,()=>{b.box(M(0xefe8d8,.8),0,-.02,-.02,.07,.03,.09);b.box(st,0,0,0,.02,.1,.006);b.cyl(M(k%2?0xc9ced0:0xd2a94a,.25,.9),0,0,0,0,0,.009,.021,12);b.disc(g.dial[(i+j)%6],0,0,.0095,.018,12)},-.7);if(j===0&&i%2)b.box(M(0xfbf8ee,.7),x,y+.012,z+.075,.045,.022,.002,-.5)}}
export function jewels(S,y){const {b,M}=S,gd=M(0xe6b23c,.2,.95);if(S.later)return;for(let i=0;i<7;i++){const x=-.6+i*.2;b.box(M(0x7a1020,.9),x,y+.035,0,.13,.07,.16,-.4);if(i%2)for(let k=0;k<11;k++){const g=k/10*Math.PI;b.ball(gd,x-.045*Math.cos(g),y+.085-.036*Math.sin(g),.05-.04*Math.sin(g),.007,.007,.007,5,4)}else for(const u of[-.03,.03])b.ring(gd,x+u,y+.08,.045,.018,.004,12,-.4)}}
export function specs(S,x,y,z,k,s=1){const {b,M}=S,c=M([0x16171a,0x6a2f18,0xb9a05a,0xa61f2a,0x2a4a7a,0xb9bfc4][k%6],.3,k%3===2?.8:0),g=M([0x223038,0x9fb8bd,0x35261c][k%3],.08,.5),R=.024*s;for(const u of[-1,1]){b.ring(c,x+u*.03*s,y,z,R,.0028*s,12);if(s>1||k%2)b.disc(g,x+u*.03*s,y,z-.001,R,12);b.box(c,x+u*.0565*s,y+.008*s,z-.055*s,.003*s,.005*s,.11*s)}b.box(c,x,y+.007*s,z,.014*s,.004*s,.004*s)}
export function washer(S,x,y,z,ry,k){const {b,M,p}=S,w=M(0xf1f3f2,.3,.1),cr=M(0xc7cdd0,.2,.9);b.at(x,y,z,ry,()=>{b.box(w,0,.45,0,.72,.88,.7);b.quad(p.wash,0,.8,.353,.66,.15);b.ring(cr,0,.42,.365,.235,.032,26);b.disc(M(0x0e1c26,.1,.2),0,.42,.356,.225,24)
  if(!S.later&&k%3!==2)for(let i=0;i<8;i++)b.ball(M([0xe9e6dc,0x4a78c0,0xd9605a,0xe8c050,0x6aa87a][(i+k)%5],.9),.13*Math.cos(i*2.1+k),.36+.07*Math.sin(i*1.7),.36,.07,.055,.02,7,5);b.disc(S.glass(.16),0,.42,.385,.22,24);b.box(cr,.26,.42,.4,.03,.13,.04);if(!S.later&&k%3)b.box(M(0x54ffd2,.4,0,3),-.27,.7,.355,.03,.012,.004);b.box(M(0x3a4246,.5),0,.035,0,.7,.06,.66)})}
