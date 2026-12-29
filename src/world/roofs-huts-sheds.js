// What stands on the roofs: stairwell, iron-sheet room, water towers, solar heater, aerials, pipes, poles with bulbs, the tea corner.
import * as T from 'three/webgpu'
import {drawText,random} from '../kit.js'
import {hut,shed,tanks,roof} from './roofs-plan.js'
import {Kit,frameZ,blot,mix1,art,part,holder,TAU} from './roofs-huts-kit.js'
import {breeze} from './breeze.js'
import {gust} from '../engine/wind.js'
const KAI='"DFKai-SB","BiauKai","KaiTi","Microsoft JhengHei",serif'
export function sheds(K,ctx,M,P){
  const r=random(63);stairwell(K,ctx,M,P,r);ironRoom(K,ctx,M,P,r);tanks.forEach((t,i)=>tower(K,ctx,M,r,t,i));clutter(K,ctx,M,P,r);corner(K,ctx,M,r);bulbs(K,ctx,M)
}
export function shade(K,ctx,M,x,y,z,c=0xffc386,p=.55,range=7){K.lathe(M.enamel,x,y,z,[[.135,0],[.125,.012],[.05,.075],[.03,.12],[.001,.125]],16);K.lathe(M.white,x,y-.002,z,[[.03,.1],[.05,.07],[.125,.008],[.135,0]].reverse(),16);if(ctx.now){K.ball(M.bulb,x,y+.02,z,.033,.042,.033,10,7);ctx.lamp(x,y-.08,z,c,p,{range})}}
function stairwell(K,ctx,M,P,r){
  const {now,later}=ctx,h=hut,d=h.door,t=.14,w=M.mosaic2,z=h.z0
  K.span(w,h.x0,d.x0,0,h.top-.2,z,z+t);K.span(w,d.x1,h.x1,0,h.top-.2,z,z+t);K.span(w,d.x0,d.x1,d.y1,h.top-.2,z,z+t);K.span(M.plaster,h.x0,h.x0+t,0,h.top-.2,z+t,h.z1);K.span(M.plaster,h.x1-t,h.x1,0,h.top-.2,z+t,h.z1);K.span(M.plaster,h.x0,h.x1,0,h.top-.2,h.z1-t,h.z1)
  K.span(M.cement2,h.x0-.16,h.x1+.16,h.top-.2,h.top-.06,z-.3,h.z1+.14);K.span(M.tarry,h.x0-.1,h.x1+.1,h.top-.06,h.top,z-.24,h.z1+.08)
  // Looking into the stairwell: landing, side walls lit by a bulb.
  const a=d.x0-.12,b=d.x1+.5,lit=now?M.amber:M.plaster;K.span(M.cement,a,b,0,.006,z,z+2.9)
  K.span(lit,a-.04,a,0,2.4,z+t,z+2.9);K.span(lit,b,b+.04,0,2.4,z+t,z+2.9);K.span(now?M.warm:M.plaster2,a,b,0,2.4,z+2.9,z+2.95);K.span(M.cement2,a,b,2.38,2.42,z+t,z+2.9);for(const x of [a,b-.012])K.span(M.enamel,x,x+.012,0,1.05,z+t,z+2.9);K.span(M.enamel,a,b,0,1.05,z+2.88,z+2.9)
  if(now){K.ball(M.bulb,(a+b)/2,1.95,z+1.7,.035,.045,.035,10,7);K.rod(M.wire,(a+b)/2,1.99,z+1.7,(a+b)/2,2.38,z+1.7,.005,4)}
  // Stair rail going down, and the dark of the flight.
  K.span(M.black,a+.45,b-.05,.007,.012,z+1.1,z+2.85);for(const y of [.95,.5])K.rod(M.rail,a+.45,y,z+1.1,a+.45,y-.75,z+2.8,.018,7);K.rod(M.rail,a+.45,0,z+1.1,a+.45,.97,z+1.1,.02,7)
  for(const [x0,x1,y0,y1] of [[d.x0-.05,d.x0,0,d.y1+.05],[d.x1,d.x1+.05,0,d.y1+.05],[d.x0,d.x1,d.y1,d.y1+.05]])K.span(M.rail,x0,x1,y0,y1,z-.03,z+t);K.span(M.cement2,d.x0-.1,d.x1+.1,0,.045,z-.12,z+.1)
  {const n=d.x0+.05,q=d.x1-d.x0-.05,s=Math.sin(.18),c=Math.cos(.18);K.rbox(M.red,n+s*q/2,1.06,z+t+c*q/2,.035,2.02,q,0,.18,0);for(const y of [.55,1.5])K.rbox(M.iron,n+.03+s*q/2,y,z+t+c*q/2,.02,.05,q-.1,0,.18,0)}
  K.sheet(M.sheetGreen,[d.x0-.35,2.42,z-.02],[d.x1-d.x0+.7,0,0],[0,-.2,-.78],{amp:.01});for(const x of [d.x0-.28,d.x1+.28]){K.beam(M.iron,[x,2.38,z],[x,2.2,z-.72],.025);K.beam(M.iron,[x,2.05,z],[x,2.23,z-.6],.02)}
  shade(K,ctx,M,d.x1+.34,2.02,z-.2,0xffbf80,.62,8);K.pipe(M.iron,[[d.x1+.34,2.14,z-.2],[d.x1+.34,2.25,z-.2],[d.x1+.34,2.25,z]],.011)
  // Notice by the door, water meters on the side, a frosted window.
  const note=art(256,340,(c,W,H)=>{c.fillStyle=later?'#a39a82':'#ece3c8';c.fillRect(0,0,W,H);c.strokeStyle=later?'#6d4c40':'#a3261c';c.lineWidth=6;c.strokeRect(12,12,W-24,H-24);const f=later?'#6d5a50':'#a3261c';drawText(c,'隨手關門',W/2,H*.2,46,f,{font:KAI});['晾衣請夾緊','水塔勿攀爬','頂樓風大'].forEach((s,i)=>drawText(c,s,W/2,H*(.42+i*.15),31,'#3b342c',{font:KAI}));drawText(c,'四樓　林',W*.66,H*.88,25,'#3b342c',{font:KAI})})
  K.quad(note,[d.x0-.3,1.25,z-.008],[d.x0-.62,1.25,z-.008],[d.x0-.62,1.67,z-.008],[d.x0-.3,1.67,z-.008])
  const X=h.x1;for(let i=0;i<4;i++){const u=z+.62+i*.36;K.span(M.galv,X,X+.13,1.2,1.62,u-.14,u+.14);K.rbox(M.white,X+.135,1.44,u,.012,.17,.19);K.span(M.dark,X+.14,X+.143,1.4,1.42,u-.06,u+.06);K.pipe(M.pvc,[[X+.06,1.2,u],[X+.06,.12,u],[X+.06,.12,h.z1-.2]],.016)}K.pipe(M.pvc,[[X+.05,1.62,z+.62],[X+.05,2.3,z+.62],[X+.05,2.3,h.z1]],.022)
  {const y=1.45,u=h.z1-.8;K.span(now?M.amber:M.dark,X,X+.012,y,y+.6,u-.4,u+.4);for(let i=0;i<=5;i++)K.span(M.rail,X+.03,X+.045,y,y+.6,u-.4+i*.16-.008,u-.4+i*.16+.008);for(const [p,q] of [[y-.05,y],[y+.6,y+.65]])K.span(M.cement2,X,X+.09,p,q,u-.46,u+.46);if(now)ctx.lamp(X+.3,y+.3,u,0xffa648,.12,{dir:[1,0,0],size:[.8,.6],range:4})}
  // Ladder to its roof, aerials, a ventilator.
  for(const u of [z+2.05,z+2.4])K.rod(M.rail,X+.17,0,u,X+.17,h.top+.5,u,.016,6);for(let y=.3;y<h.top+.4;y+=.3)K.rod(M.rail,X+.17,y,z+2.05,X+.17,y,z+2.4,.011,5)
  const A=frameZ(K,1,0,0);P.antenna(A,r,-9.3,h.top,-17.2);P.antenna(A,r,-11.3,h.top,-15.4);ventilator(ctx,M,-10.4,h.top,16.9)
}
// Wind-driven ball ventilator; turns with the gusts, never fast.
function ventilator(ctx,M,x,y,z){
  const g=holder(ctx,x,y,z),o=part(ctx,k=>{const n=18;for(let i=0;i<n;i++)k.surf(M.steel,2,7,(u,v)=>{const a=i/n*TAU+u*.42,e=(v-.5)*2.5,q=.23*Math.cos(e)*(1-.16*u);return[Math.cos(a)*q,.4+Math.sin(e)*.2,Math.sin(a)*q]});k.lathe(M.steel,0,0,0,[[.19,0],[.19,.18],[.16,.2],[.001,.2]],16);k.lathe(M.steel,0,.57,0,[[.1,0],[.06,.03],[.001,.035]],12);k.rod(M.iron,0,.2,0,0,.58,0,.012,6)},g)
  let v=.4;ctx.update((t,dt)=>{if(ctx.later)return;v+=((.3+gust(t,x,z)*2.2)-v)*Math.min(1,dt*.5);o.rotation.y+=v*dt})
}
function ironRoom(K,ctx,M,P,r){
  const {now,later}=ctx,s=shed,z=s.z1,F=frameZ(K,1,0,z),y=s.floor,w=[-6.95,-5.35,y+.95,y+2.0],d=[-4.62,-3.82],m=M.sheetBlue,g=M.sheetGrey
  const wall=(m,x0,x1,y0,y1)=>K.span(m,x0,x1,y0,y1,z-.04,z);wall(m,s.x0,w[0],y,s.top);wall(m,w[1],d[0],y,s.top);wall(m,d[1],s.x1,y,s.top);wall(m,w[0],w[1],y,w[2]);wall(m,w[0],w[1],w[3],s.top);wall(m,d[0],d[1],y+2.02,s.top)
  K.span(g,s.x0,s.x0+.04,y,s.top,s.z0,z-.04);K.span(m,s.x1-.04,s.x1,y,s.top,s.z0,z-.04);K.span(g,s.x0,s.x1,y,s.top,s.z0,s.z0+.04)
  P.window(F,random(12),w[0],w[1],w[2],w[3],{lit:1,n:3,transom:0,d:0,sill:0});for(const [a,b,c,e] of [[w[0]-.05,w[1]+.05,w[2]-.06,w[2]],[w[0]-.05,w[1]+.05,w[3],w[3]+.05],[w[0]-.05,w[0],w[2],w[3]],[w[1],w[1]+.05,w[2],w[3]]])F.span(M.wood2,a,b,c,e,-.045,.05)
  K.sheet(M.sheetGreen,[w[0]-.25,w[3]+.3,z],[w[1]-w[0]+.5,0,0],[0,-.22,.62],{amp:.01});for(const x of [w[0]-.15,w[1]+.15])K.beam(M.iron,[x,w[3]-.12,z],[x,w[3]+.09,z+.54],.022)
  K.span(M.sheetBluePlain,d[0]+.03,d[1]-.03,y+.03,y+1.99,z-.03,z+.012);for(const v of [.08,1,1.92])K.span(M.wood2,d[0]+.05,d[1]-.05,y+v-.045,y+v+.045,z+.012,z+.035);for(const x of [d[0],d[1]])K.span(M.wood2,x-.035,x+.035,y,y+2.06,z-.03,z+.045);K.span(M.wood2,d[0],d[1],y+1.99,y+2.06,z-.03,z+.045);K.span(M.steel,d[1]-.2,d[1]-.06,y+1.06,y+1.09,z+.035,z+.06)
  if(now)ctx.lamp((w[0]+w[1])/2,(w[2]+w[3])/2,z+.35,0xffb469,.8,{dir:[0,-.18,1],size:[1.5,1],range:10})
  shade(K,ctx,M,-3.6,y+2.12,z+.3,0xffc78c,.4,6);K.pipe(M.iron,[[-3.6,y+2.24,z+.3],[-3.6,y+2.34,z+.3],[-3.6,y+2.34,z]],.011)
  // Roof sheets, lapped, weighed down with tyres and bricks; in 2126 one has slid.
  const n=5,W=(s.x1-s.x0+.5)/n;for(let i=0;i<n;i++){const x=s.x0-.25+i*W,gone=later&&i===3;K.sheet([M.sheetRust,g,m,M.sheetRust,g][i],[x-.05,s.top+.05+(i%2)*.012-(gone?.2:0),z+.42+(gone?.5:0)],[W+.1,gone?.12:0,0],[0,.26,-(s.z1-s.z0+.75)],{amp:.013,nv:2,bend:later?.09:.015})}
  for(const q of [z+.3,z-1.4,s.z0-.1])K.beam(M.wood2,[s.x0-.2,s.top+(z-q)*.075,q],[s.x1+.2,s.top+(z-q)*.075,q],.06,.05)
  const top=q=>s.top+.075+(z+.42-q)*.071;for(const [x,q] of [[-6.6,-15.7],[-4.4,-16.6]])tyre(K,M,x,top(q)+.08,q);for(const [x,q] of [[-5.5,-15.1],[-5.2,-15.15],[-7.1,-16.9],[-3.9,-15.2]])K.rbox(M.brick,x,top(q)+.04,q,.21,.065,.1,.07,r()*3,0)
  const b=[-7.3,z+.24];K.lathe(later?M.rust:M.galv,b[0],y,b[1],[[.13,0],[.15,.02],[.15,.52],[.12,.6],[.05,.64],[.05,.68],[.001,.68]],16);K.lathe(M.iron,b[0],y+.62,b[1],[[.1,0],[.105,.02],[.1,.15],[.09,.15]],12);K.pipe(M.red,[[b[0],y+.7,b[1]],[b[0]+.14,y+.72,b[1]],[b[0]+.2,y+.5,z+.05],[b[0]+.2,y+.4,z]],.009,5);ctx.obstacles.push([b[0]-.17,z,b[0]+.17,b[1]+.17,y,y+.8])
  P.antenna(frameZ(K,1,0,0),r,-7.0,s.top+.2,17.4)
}
export function tyre(K,M,x,y,z,R=.27,w=.075){const p=[];for(let i=0;i<=22;i++)p.push([x+Math.cos(i/22*TAU)*R,y,z+Math.sin(i/22*TAU)*R]);K.tube(M.rubber,p,8,w);for(let i=0;i<22;i++){const a=(i+.5)/22*TAU;K.rbox(M.rubber,x+Math.cos(a)*(R+w-.004),y,z+Math.sin(a)*(R+w-.004),.014,.1,.035,0,-a,.12)}}
function tower(K,ctx,M,r,[x,z,R],i){
  const {later}=ctx,y=i===2?roof.e.y:roof.c.y,st=y+1.85,H=1.5,q=.72*R,open=later&&i===0,s=open?M.rust:M.steel,rad=R*.9
  for(const a of [-1,1])for(const b of [-1,1]){K.beam(M.iron,[x+a*q,y,z+b*q],[x+a*q,st,z+b*q],.06);K.span(M.cement2,x+a*q-.12,x+a*q+.12,y,y+.09,z+b*q-.12,z+b*q+.12)}
  for(const h of [st-.03,y+.95])for(const a of [-1,1]){K.beam(M.iron,[x-q-.06,h,z+a*q],[x+q+.06,h,z+a*q],.05);K.beam(M.iron,[x+a*q,h,z-q-.06],[x+a*q,h,z+q+.06],.05)}
  for(const a of [-1,1]){K.beam(M.iron,[x-q,y+.1,z+a*q],[x+q,y+.92,z+a*q],.03);K.beam(M.iron,[x+a*q,y+.1,z-q],[x+a*q,y+.92,z+q],.03)}
  K.span(M.wood2,x-q-.1,x+q+.1,st-.005,st+.03,z-q-.1,z+q+.1)
  if(open){ // planter: cut and torn on the side of the path, filled with earth
    const rim=a=>{const c=Math.cos(a);return H-(c>.72?.85*(c-.72)/.28:0)-.06*blot(a*3+9,4)};K.surf(s,40,9,(u,v)=>{const a=-u*TAU,h=v*rim(a),k=rad*(1+.014*Math.sin(h/H*TAU*6)+(Math.cos(a)>.7?.09*v*v:0));return[x+Math.cos(a)*k,st+.03+h,z+Math.sin(a)*k]},true)
    K.surf(M.soil,24,5,(u,v)=>{const a=-u*TAU,k=(1-v)*(rad-.02),c=Math.cos(a)*(1-v),slope=Math.max(0,c-.55)*1.15;return[x+Math.cos(a)*k,st+.03+H-.33-slope+.06*(blot(c*3+5,Math.sin(a)*(1-v)*3+7)-.5),z+Math.sin(a)*k]},true)
  }else{
    const p=[[.001,0],[rad*.96,0]];for(let k=0;k<=36;k++){const h=k/36*H;p.push([rad*(1+.013*Math.sin(h/H*TAU*6)**3),h])}p.push([rad*.97,H+.03],[rad*.7,H+.13],[rad*.3,H+.19],[rad*.28,H+.24],[rad*.27,H+.26],[.001,H+.27]);K.lathe(s,x,st+.03,z,p,32);K.lathe(M.galv,x+rad*.45,st+H+.13,z,[[.05,0],[.05,.06],[.001,.07]],8)
  }
  // Supply up the side, outlet with a red valve wheel.
  const e=x<0?1:-1,px=x+e*(rad+.06);K.pipe(M.pvc,[[px,y+.05,z+.2],[px,st+H*.86,z+.2],[x+e*rad*.8,st+H*.86,z+.2]],.02);K.pipe(M.galv,[[x,st+.05,z+q*.2],[x,st-.25,z+q*.2],[x,st-.25,z+q+.12],[x,y+.12,z+q+.12]],.026);K.tube(M.red,Array.from({length:13},(_,k)=>[x+Math.cos(k/12*TAU)*.055,st-.6+Math.sin(k/12*TAU)*.055,z+q+.18]),5,.009);K.rod(M.red,x,st-.6,z+q+.12,x,st-.6,z+q+.18,.009,5)
  ctx.solid(x,st+H/2,z,R*1.5,H,R*1.5)
}
function clutter(K,ctx,M,P,r){
  const {later}=ctx,e=roof.e,A=frameZ(K,1,0,0),box=(x0,z0,x1,z1,y,h)=>ctx.obstacles.push([x0,z0,x1,z1,y,y+h])
  for(const [i,z] of [[0,-7.72],[1,-7.62],[2,-7.52]])K.pipe(i===1?M.pvcBlue:M.pvc,[[-11.6+i*.1,2.46,z],[-2.2,2.46,z]],.017);for(const x of [-10.9,-9.4,-7.7,-6,-4.3,-2.6])K.span(M.cement2,x-.05,x+.05,2.4,2.445,-7.8,-7.44)
  K.pipe(M.pvc,[[-1.08,.1,5.4],[-1.08,.1,8.7]],.024);K.pipe(M.galv,[[-1.09,.2,10.6],[-1.09,.2,17.2],[-1.09,.05,17.4]],.02);for(const z of [11.4,13.6,15.8])K.span(M.iron,-1.1,-1,.17,.23,z-.015,z+.015);K.pipe(M.pvcBlue,[[1.62,.34,10.6],[1.62,.34,15.6],[2.6,.34,15.9]],.016)
  // Solar water heater on roof e: stainless barrel over a glazed panel that looks south.
  {const x0=4.5,x1=6.6,y=e.y;for(const x of [x0+.15,x1-.15]){K.beam(M.galv,[x,y,-5.05],[x,y+1.1,-6.15],.035);K.beam(M.galv,[x,y,-6.2],[x,y+1.15,-6.2],.035);K.beam(M.galv,[x,y+.03,-5.05],[x,y+.03,-6.2],.03)}
    K.tube(later?M.galv:M.steel,Array.from({length:9},(_,i)=>[x0-.05+(x1-x0+.1)*i/8,y+1.38,-6.18]),18,t=>.24*(t<.01||t>.99?.8:1),true);for(const x of [x0+.4,x1-.4])K.tube(M.galv,Array.from({length:19},(_,i)=>[x,y+1.38+Math.sin(i/18*TAU)*.246,-6.18+Math.cos(i/18*TAU)*.246]),4,.008)
    const a=[x0,y+.13,-4.98],b=[x1,y+1.1,-6.02];K.beam(M.galv,[(x0+x1)/2,a[1],a[2]],[(x0+x1)/2,b[1],b[2]],x1-x0,.07,[0,1,1]);const gl=art(256,192,(g,w,h)=>{g.fillStyle=later?'#3b4238':'#0b1220';g.fillRect(0,0,w,h);for(let i=0;i<9;i++){g.fillStyle=later?'#58604c':'#1d2f4d';g.fillRect(8+i*28,4,22,h-8);g.fillStyle=later?'#6d5b43':'#8a4a2c';g.fillRect(17+i*28,4,4,h-8)}for(let i=0;i<30&&later;i++){g.fillStyle='rgba(110,120,70,.4)';g.beginPath();g.arc(r()*w,h-r()*r()*h,4+r()*14,0,7);g.fill()}},0,.14)
    for(const [u,v] of [[x0+.05,(x0+x1)/2-.03],[(x0+x1)/2+.03,x1-.05]])K.quad(gl,[u,a[1]+.075,a[2]+.03],[v,a[1]+.075,a[2]+.03],[v,b[1]+.045,b[2]+.045],[u,b[1]+.045,b[2]+.045]);box(x0-.1,-6.45,x1+.1,-4.98,y,1.7);ctx.solid((x0+x1)/2,y+.8,-5.8,x1-x0,1.2,.6)}
  // Condensers on brackets.
  const cooler=(x,y,z,turn)=>{const g=(a,b,c)=>turn?[x+c,y+b,z-a]:[x+a,y+b,z+c],S=(m,a0,a1,b0,b1,c0,c1)=>{const p=g(a0,b0,c0),q=g(a1,b1,c1);K.span(m,Math.min(p[0],q[0]),Math.max(p[0],q[0]),p[1],q[1],Math.min(p[2],q[2]),Math.max(p[2],q[2]))}
    S(M.white,-.4,.4,.12,.68,-.15,.15);S(M.iron,-.36,-.3,0,.12,-.14,.14);S(M.iron,.3,.36,0,.12,-.14,.14);S(M.dark,-.33,.17,.17,.63,.15,.153);for(const R of [.07,.13,.19,.235]){const p=[];for(let i=0;i<=20;i++)p.push(g(-.08+Math.cos(i/20*TAU)*R,.4+Math.sin(i/20*TAU)*R,.165));K.tube(M.galv,p,4,.006)}for(let i=0;i<6;i++){const t=i/6*TAU;K.beam(M.galv,g(-.08,.4,.166),g(-.08+Math.cos(t)*.235,.4+Math.sin(t)*.235,.166),.008)}
    for(let i=0;i<5;i++)S(M.galv,.21,.37,.2+i*.09,.215+i*.09,.15,.157);const p=g(-.42,0,-.18),q=g(.42,0,.2);box(Math.min(p[0],q[0]),Math.min(p[2],q[2]),Math.max(p[0],q[0]),Math.max(p[2],q[2]),y,.7)}
  cooler(8.55,2.4,-2.5,false);cooler(8.55,2.4,-3.4,false);cooler(-11.65,0,12.4,true);cooler(8.5,4.4,-14.3,false)
  for(const [x,y,z] of [[11.7,.24,15.7],[-.3,2.4,-7.7],[1.8,2.4,-6.3],[8.7,4.4,-12.3],[-7.7,4.4,-12.3]])P.antenna(A,r,x,y,-z)
  // Dish on roof d.
  {const x=3.1,y=4.4,z=-12.75;K.rod(M.galv,x,y,z,x,y+.95,z,.03,8);K.surf(later?M.rust:M.white,20,5,(u,v)=>{const a=u*TAU,q=v*.44,b=q*q*.75,p=Math.cos(a)*q,s=Math.sin(a)*q;return[x+p*.8+b*.6,y+1.05+s*.86+b*.5,z+.05-p*.6+b*.62]},true);K.beam(M.galv,[x+.02,y+.72,z+.06],[x+.36,y+1.2,z+.4],.018);K.ball(M.white,x+.36,y+1.22,z+.41,.045,.045,.06,8,6);box(x-.1,z-.1,x+.1,z+.1,y,1)}
}
function corner(K,ctx,M,r){ // tea corner of roof a, under the string of bulbs
  const {now}=ctx,x=-3.3,z=15.9,y=.4,t=y+.045;for(const a of [-1,1])for(const b of [-1,1])K.rod(M.cane,x+a*.3,0,z+b*.3,x+a*.27,y,z+b*.27,.018,7)
  K.lathe(M.cane,x,y,z,[[.001,0],[.42,0],[.44,.012],[.44,.034],[.42,.045],[.001,.045]],26);for(const R of [.12,.24,.36])K.tube(M.wood2,Array.from({length:25},(_,i)=>[x+Math.cos(i/24*TAU)*R,t+.002,z+Math.sin(i/24*TAU)*R]),4,.004);ctx.obstacles.push([x-.36,z-.36,x+.36,z+.36,0,.5])
  if(!now){K.lathe(M.rust,x-.15,t,z-.1,[[.055,0],[.06,.01],[.058,.2],[.05,.22]],12);return}
  // Thermos, radio, glasses, a plate of peanuts.
  K.lathe(M.red,x-.18,t,z-.14,[[.055,0],[.06,.01],[.06,.24],[.045,.28],[.045,.34],[.03,.35],[.001,.35]],16);K.lathe(M.steel,x-.18,t+.27,z-.14,[[.048,0],[.048,.03],[.046,.035]],16);K.tube(M.black,[[x-.12,t+.24,z-.14],[x-.07,t+.22,z-.14],[x-.07,t+.1,z-.14],[x-.12,t+.07,z-.14]],6,.008)
  const a=.5,s=Math.sin(a)*.045,c=Math.cos(a)*.045;K.rbox(M.wood2,x+.13,t+.08,z-.2,.27,.16,.085,0,a,0);K.rbox(M.cane,x+.09+s,t+.08,z-.18+c,.14,.12,.006,0,a,0);K.rbox(M.amber,x+.21+s,t+.115,z-.245+c,.07,.025,.006,0,a,0);K.rod(M.steel,x+.2,t+.16,z-.24,x+.34,t+.52,z-.3,.0035,4)
  for(const [u,v] of [[.05,.12],[-.12,.16]])K.lathe(M.white,x+u,t,z+v,[[.022,0],[.03,.05],[.028,.05],[.02,.006],[.001,.006]],12);K.lathe(M.blue,x+.2,t,z+.1,[[.05,0],[.09,.016],[.088,.02],[.05,.006],[.001,.006]],18);for(let i=0;i<14;i++)K.ball(M.bare,x+.2+(r()-.5)*.09,t+.012+r()*.01,z+.1+(r()-.5)*.09,.011,.007,.007,6,4)
}
// Strings of small bulbs from pole to pole; they light the way over the roofs and rock in the wind.
function bulbs(K,ctx,M){
  const {now,later}=ctx,s=later?1.5:1
  for(const [x,z,y,t] of [[-1.3,5.28,0,3.0],[-1.3,10.75,0,3.05],[-9.0,5.3,0,3.05],[-3.2,-.07,2.4,5.0],[-9.3,-.07,2.4,5.0],[-.35,-3.3,2.4,5.0],[1.75,-3.3,2.4,5.0],[.18,-12.2,4.4,6.9]]){K.rod(M.wood2,x,y,z,x,t,z,.038,8,.03);K.span(M.cement2,x-.09,x+.09,y,y+.12,z-.09,z+.09);ctx.obstacles.push([x-.05,z-.05,x+.05,z+.05,y,t]);K.rod(M.iron,x-.1,t-.08,z,x+.1,t-.08,z,.008,5)}
  const B=breeze(ctx),runs=[[[-8.6,2.62,14.4],[-1.3,2.97,10.75],.42,9],[[-8.6,2.62,14.4],[-9,2.97,5.3],.4,8],[[-9,2.97,5.3],[-1.3,2.92,5.28],.34,0],[[-1.3,2.97,10.75],[6.56,3.76,5.42],.5,8],[[-.35,4.92,-3.3],[1.75,4.92,-3.3],.12,3],[[-3.2,4.92,-.07],[-.35,4.92,-3.3],.2,4],[[-9.3,4.92,-.07],[-3.2,4.92,-.07],.3,6]]
  for(const [a,b,sag,n] of runs){
    K.wire(M.wire,a,b,sag*s,.0065,16,4)
    for(let i=0;i<n;i++){const t=(i+.5)/n,p=[0,1,2].map(j=>mix1(a[j],b[j],t));p[1]-=sag*s*4*t*(1-t);if(later&&blot(i*3.1+7,a[0]+20)>.45)continue
      const k=new Kit(1),g=new T.Group();k.rod(M.black,p[0],p[1],p[2],p[0],p[1]-.075,p[2],.004,4);k.lathe(M.black,p[0],p[1]-.13,p[2],[[.017,0],[.019,.03],[.012,.055],[.001,.058]],8);k.ball(now?M.bulb:M.white,p[0],p[1]-.16,p[2],.029,.038,.029,10,7);k.flush(g);B.add(g,.35,{top:p[1],cast:false})
      if(now&&i%2===0)ctx.lamp(p[0],p[1]-.2,p[2],0xffb878,.23,{range:5.5})}
  }
  B.finish()
  for(const [a,b,q] of [[[-9.3,5.1,-.07],[-9.3,4.4,17.2],.7],[[1.75,4.98,-3.3],[-1.3,3.0,5.28],.4],[[.18,6.86,-12.2],[-.35,4.95,-3.3],.5],[[.18,6.86,-12.2],[8.7,6.1,-12.3],.5]])K.wire(M.wire,a,b,q,.008,18,4)
}
