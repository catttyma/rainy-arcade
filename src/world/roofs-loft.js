// OWNER: roofs-built. The pigeon loft one walks into: slats, nest boxes, perches, a hatch that folds down to a landing board,
// and strings of small coloured lights along its eaves. shared.loftOpen 0..1 for the pigeons.
import * as T from 'three/webgpu'
import {drawText,paint,random} from '../kit.js'
import {translate} from '../app/ui.js'
import {loft as L} from './roofs-plan.js'
import {Kit,palette,art,part,holder,mover,blot,mix1,TAU} from './roofs-huts-kit.js'
import {shade} from './roofs-huts-sheds.js'
import {coloured,put} from './roofs-carved.js'
import {breeze} from './breeze.js'
translate({'放下鴿舍門板':'Lower the hatch of the loft','收起鴿舍門板':'Close the hatch of the loft'})
const KAI='"DFKai-SB","BiauKai","KaiTi","Microsoft JhengHei",serif',H={x0:8.6,x1:11.2,y0:1.2,y1:2.05}
export async function build(ctx){
  const {now,later,shared}=ctx,K=new Kit(31),M=palette(ctx),r=random(88),{x0,x1,z0,z1,floor:y,eaves:e,ridge:R}=L,zm=(z0+z1)/2,t=.03,lost=(p=.16)=>later&&r()<p
  const rise=z=>e+(R-e)*(1-Math.abs(z-zm)/(z1-zm)),post=(x,z,h=e)=>K.beam(M.loft2,[x,y,z],[x,h,z],.09)
  // Painted boards that lie flat, with the grain along them; the finish 'wood' draws upright boards only.
  const boards=(m,seed)=>Array.from({length:3},(_,i)=>{const q=random(seed*7+i),k='#'+m.color.getHexString(),o=art(512,64,(c,w,h)=>{c.fillStyle=k;c.fillRect(0,0,w,h);for(let n=0;n<70;n++){const v=q()*h,l=60+q()*w,u=q()*w-60;c.strokeStyle=q()<.6?`rgba(40,26,14,${.05+q()*.13})`:`rgba(255,246,226,${.04+q()*.09})`;c.lineWidth=.6+q()*1.6;c.beginPath();c.moveTo(u,v);c.bezierCurveTo(u+l*.3,v+q()*5-2.5,u+l*.7,v+q()*5-2.5,u+l,v);c.stroke()}
      for(let n=0;n<(later?46:15);n++){const u=q()*w,v=q()*h;c.fillStyle=`rgba(${q()<.5?'92,72,50':'120,104,84'},${.10+q()*.28})`;c.beginPath();c.ellipse(u,v,5+q()*(later?46:24),.8+q()*2.6,0,0,7);c.fill()}
      for(const u of [.02,.5,.98])for(const v of [.25,.75]){c.fillStyle='rgba(30,18,12,.75)';c.beginPath();c.arc(u*w,v*h,1.7,0,7);c.fill();c.fillStyle='rgba(74,42,24,.22)';c.fillRect(u*w-1.5,v*h,3,9)}},0,.78);o.userData.boards=true;o.userData.finish=0;return o})
  const rail2=paint(M.loft2.color.getHex(),.78),red2=paint(M.loftRed.color.getHex(),.75),perched=paint(M.bare.color.getHex(),.82) // lying bars: no upright joints on them
  const flat=new Map([M.loft,M.loft2,M.loftRed,M.wood].map((m,i)=>[m,boards(m,i+3)]));let turn=0;const lying=m=>flat.get(m)[turn++%3]
  // --- frame and floor ---
  K.span(M.dark,x0,x1,y,y+.002,z0,z1);{const n=Math.round((z1-z0)/.17),w=(z1-z0)/n;for(let i=0;i<n;i++)K.span(lying(M.wood),x0,x1,y,y+.007,z0+i*w+.002,z0+(i+1)*w-.002)}
  for(const x of [x0+.05,(x0+x1)/2,x1-.05])for(const z of [z0+.05,z1-.05])if(x<9||z<5)post(x,z);for(const x of [L.door.x0-.045,L.door.x1+.045])post(x,z1-.05)
  for(const z of [z0+.05,z1-.05])K.beam(rail2,[x0-.2,e-.03,z],[x1+.2,e-.03,z],.08,.1);for(const x of [x0+.05,(x0+x1)/2,x1-.05]){K.beam(rail2,[x,e-.02,z0],[x,e-.02,z1],.07,.09);for(const z of [z0-.22,z1+.22])K.beam(M.wood,[x,rise(z)-.035,z],[x,R-.035,zm],.06,.07)}K.beam(M.wood,[x0-.2,R-.05,zm],[x1+.2,R-.05,zm],.06,.09)
  // --- walls: boards below, slats above; painted by hand in three colours ---
  const tint=[M.loft,M.loft,M.loft2,M.loft],B=(a,b,ya,yb,at,x,out)=>{const n=Math.round((yb-ya)/.155),h=(yb-ya)/n;for(let i=0;i<n;i++){if(lost(.1))continue;const u=ya+i*h,m=lying(tint[(i+(x?1:0))%4]),d=(r()-.5)*.006+(later?(r()-.5)*.03:0);x?K.span(m,at-t/2+d,at+t/2+d,u+.004,u+h-.004,a,b):K.span(m,a,b,u+.004,u+h-.004,at-t/2+d,at+t/2+d)}}
  const slats=(a,b,ya,yb,at,x)=>{for(const v of [ya,(ya+yb)/2,yb])x?K.beam(rail2,[at,v,a],[at,v,b],.035,.05):K.beam(rail2,[a,v,at],[b,v,at],.035,.05);const n=Math.round((b-a)/.085);for(let i=1;i<n;i++){if(lost(.2))continue;const u=mix1(a,b,i/n),d=later?(r()-.5)*.04:0;x?K.beam(M.bare,[at,ya,u],[at,yb,u+d],.026):K.beam(M.bare,[u,ya,at],[u+d,yb,at],.026)}}
  const F=z1-.05,W=x0+.05,O=x1-.05
  B(L.door.x1+.09,x1,y,H.y0-.05,F,false);slats(L.door.x1+.09,x1,H.y1+.06,e-.1,F,false);K.span(M.loft,L.door.x1+.09,H.x0,H.y0-.05,H.y1+.05,F-t/2,F+t/2);K.span(M.loft,H.x1,x1,H.y0-.05,H.y1+.05,F-t/2,F+t/2);for(const v of [H.y0-.04,H.y1+.03])K.beam(red2,[H.x0-.05,v,F+.01],[H.x1+.05,v,F+.01],.06,.05)
  slats(x0+.09,L.door.x0-.09,y+.1,e-.1,F,false);K.span(lying(M.loftRed),L.door.x0-.09,L.door.x1+.09,L.door.y1,L.door.y1+.09,F-.05,F+.05)
  B(z0,z1,y,1.15,W,true);slats(z0,z1,1.2,e-.1,W,true);B(z0,z1,y,1.75,O,true);slats(z0,z1,1.8,e-.1,O,true);B(x0,x1,y,e-.06,z0+.05,false)
  for(const [x,s] of [[W,-1],[O,1]]){const n=10;for(let i=0;i<n;i++){if(lost(.18))continue;const a=mix1(z0,z1,i/n)+.005,b=mix1(z0,z1,(i+1)/n)-.005,p=[[a,e],[b,e],[b,rise(b)-.09],[a,rise(a)-.09]];if(i===4){p.splice(2,2,[zm,R-.12],[a,rise(a)-.09])}K.prism(i%3===1?M.loft2:M.loft,p,(u,v,d)=>[x+d,v,u],-t/2,t/2)}
    const p=Array.from({length:21},(_,i)=>[x+s*.022,(e+R)/2-.02+Math.sin(i/20*TAU)*.15,zm+Math.cos(i/20*TAU)*.15]);K.tube(M.loftRed,p,6,.018);K.fan(M.dark,(s>0?p.slice(0,20):p.slice(0,20).reverse()).map(q=>[x+s*.019,q[1],q[2]]))}
  // --- roof of corrugated sheets ---
  const n=6,w=(x1-x0+.5)/n;for(let i=0;i<n;i++)for(const s of [-1,1]){const x=x0-.25+i*w;if(later&&(i===2&&s>0||i===4&&s<0))continue;const z=s>0?z1+.3:z0-.3,m=[M.sheetBluePlain,M.sheetGreyPlain,M.sheetBluePlain][(i+(s>0?0:1))%3];K.sheet(m,[x-.03,rise(z)+.03+(i%2)*.01,z],[w+.06,0,0],[0,R+.035-rise(z),zm-z],{amp:.011,nv:2,bend:later?.08:.012})}
  K.beam(M.galv,[x0-.27,R+.055,zm],[x1+.27,R+.055,zm],.2,.012)
  for(const s of [-1,1]){const z=zm+s*1.05,h=rise(z);ctx.solid((x0+x1)/2,h,z,x1-x0+.3,.3,2.1)}
  ctx.solid((x0+x1)/2,(y+e)/2,z0+.06,x1-x0,e-y,.2);ctx.solid(O,.95,(z0+z1)/2,.2,1.4,z1-z0);ctx.solid(W,.68,(z0+z1)/2,.2,.9,z1-z0);ctx.solid((8.3+x1)/2,.68,F,x1-8.3,.9,.2)
  // --- inside ---
  const clay=paint(later?0x7d6a58:0x9c6246,.9,0,{finish:'concrete'}),straw=paint(later?0x7a6d50:0xb39a63,.95),shell=paint(0xe9e2d2,.6),grain=paint(later?0x5f5644:0xa8803e,.95)
  {const a=x0+.15,b=x1-.15,c=8,k=4,ya=.82,yb=2.3,za=z0+.09,zb=za+.36;for(let i=0;i<=c;i++)K.span(M.wood,mix1(a,b,i/c)-.01,mix1(a,b,i/c)+.01,ya,yb,za,zb);for(let j=0;j<=k;j++)K.span(lying(M.wood),a,b,mix1(ya,yb,j/k)-.01,mix1(ya,yb,j/k)+.01,za,zb)
    for(let i=0;i<c;i++)for(let j=0;j<k;j++){const u=mix1(a,b,(i+.5)/c),v=mix1(ya,yb,j/k)+.01;K.span(lying([M.loft2,M.loft,M.loftRed][(i*3+j)%3]),u-(b-a)/c/2+.012,u+(b-a)/c/2-.012,v,v+.075,zb-.012,zb);if(r()<.75)put(ctx.root,'nest',{0:clay,1:straw,2:shell},u,v,za+.2,{ry:i*2.3+j})}}
  const perch=(p,q)=>{K.beam(perched,p,q,.045,.03);};for(const v of [1.35,1.9]){perch([7.1,v-.015,4.0],[11.3,v-.015,4.0]);for(const x of [7.3,9.2,11.1])K.beam(M.wood,[x,v-.03,4],[x,v-.12,z0+.42],.03)}perch([11.15,1.585,4.2],[11.15,1.585,6.9]);for(const z of [4.6,6.5])K.beam(M.wood,[11.15,1.57,z],[O,1.45,z],.03)
  // Straw, trough, drinker, grain, a rack with rings and a cap.
  for(let i=0;i<150;i++){const x=mix1(x0+.3,x1-.3,r()),z=mix1(z0+.5,z1-.3,r()**.6),a=r()*3.14,l=.05+r()*.09;K.beam(M.bare,[x-Math.cos(a)*l,y+.012,z-Math.sin(a)*l],[x+Math.cos(a)*l,y+.014+r()*.01,z+Math.sin(a)*l],.004,.003)}
  {const X=10.75,z=5.4;put(ctx.root,'trough',{0:M.wood,1:grain,2:M.bare},X,y,z);ctx.obstacles.push([X-.14,z-.75,X+.14,z+.75,y,y+.3])}
  {const X=10.0,z=6.85;put(ctx.root,'drinker',{0:M.red,1:M.white,2:paint(0x39423f,.08)},X,y,z);ctx.obstacles.push([X-.17,z-.17,X+.17,z+.17,y,y+.4])}
  if(now){const X=7.2,z=4.35;coloured(ctx.root,'sack',paint(0xffffff,.93),X,y,z,{ry:.5});ctx.obstacles.push([X-.2,z-.17,X+.2,z+.17,y,y+.65])}
  const chalk=art(420,300,(c,w,h)=>{c.fillStyle=later?'#454a40':'#20372e';c.fillRect(0,0,w,h);const f=later?'rgba(200,196,176,.35)':'#e4e6d8';drawText(c,'歸巢紀錄',w/2,36,34,f,{font:KAI});c.strokeStyle=f;c.lineWidth=2;c.beginPath();for(const u of [62]){c.moveTo(20,u);c.lineTo(w-20,u)}c.moveTo(w/2,72);c.lineTo(w/2,h-46);c.stroke();[['灰羽','五點四十'],['白尾','五點四二'],['阿斑','六點零五'],['小黑','還沒回來']].forEach(([a,b],i)=>{drawText(c,a,w*.26,94+i*40,27,f,{font:KAI});drawText(c,b,w*.74,94+i*40,27,f,{font:KAI})});drawText(c,'共六十二隻',w/2,h-22,24,f,{font:KAI})})
  {const X=x0+.09,a=5.0,b=5.62,v=1.45;K.quad(chalk,[X,v,b],[X,v,a],[X,v+.44,a],[X,v+.44,b]);for(const [p,q,s,u] of [[a-.03,b+.03,v-.03,v],[a-.03,b+.03,v+.44,v+.47],[a-.03,a,v,v+.44],[b,b+.03,v,v+.44]])K.span(M.wood2,X-.02,X+.012,s,u,p,q);K.span(M.wood2,X-.04,X-.005,1.2,2.2,a+.1,a+.14);K.span(M.wood2,X-.04,X-.005,1.2,2.2,b-.14,b-.1)}
  // Door leaf, folded back inside along the side wall.
  {const X=L.door.x0-.03,za=z1-.12,l=.95;for(const [p,q] of [[[X,y+.05,za],[X,L.door.y1-.03,za]],[[X,y+.05,za-l],[X,L.door.y1-.03,za-l]]])K.beam(M.loftRed,p,q,.03,.06);for(const v of [y+.08,1.2,L.door.y1-.06])K.beam(red2,[X,v,za],[X,v,za-l],.03,.06);for(let i=1;i<11;i++)if(!lost(.3))K.beam(M.bare,[X,1.2,za-l*i/11],[X,L.door.y1-.06,za-l*i/11],.014);K.span(M.loft,X-.01,X+.01,y+.08,1.2,za-l,za)}
  // Name board over the door.
  const name=art(620,170,(c,w,h)=>{c.fillStyle=later?'#8d8a78':'#ded6bd';c.fillRect(0,0,w,h);for(let i=0;i<40;i++){c.fillStyle=`rgba(80,60,40,${r()*.1})`;c.fillRect(0,r()*h,w,1+r()*3)}drawText(c,'晚歸鴿舍',w/2,h*.53,112,later?'#6f5a4c':'#a42a1e',{font:KAI,weight:700,max:w*.86})})
  K.quad(name,[7.0,2.42,z1+.012],[8.42,2.42,z1+.012],[8.42,2.8,z1+.012],[7.0,2.8,z1+.012]);K.span(M.wood2,6.97,8.45,2.39,2.83,z1-.01,z1+.008)
  shade(K,ctx,M,9.4,2.62,5.5,0xffb668,.75,6.5);K.rod(M.wire,9.4,2.74,5.5,9.4,R-.08,5.45,.006,4)
  if(now){ctx.lamp(9.9,1.65,z1+.2,0xffa550,.3,{dir:[0,-.2,1],size:[2.4,.7],range:7});ctx.lamp(7.7,1.4,z1+.2,0xffa550,.22,{dir:[0,-.3,1],size:[.9,1.7],range:6})}
  // --- small coloured lights, steady ---
  const hue=[0xff4a36,0xffb03a,0x3fd07a,0x4a90ff,0xff6fae],A=breeze(ctx),paints=hue.map(c=>now?glow(c):M.white)
  const runs=[[[x0-.25,2.8,z1+.36],[x1+.25,2.8,z1+.36],.1,25],[[x0-.28,rise(z1+.3)-.04,z1+.3],[x0-.28,R-.02,zm],.05,10],[[x0-.28,R-.02,zm],[x0-.28,rise(z0-.3)-.04,z0-.3],.05,10]]
  runs.forEach(([a,b,sag,c],j)=>{K.wire(M.wire,a,b,sag,.005,14,4);for(let i=0;i<c;i++){const s=(i+.5)/c,p=[0,1,2].map(q=>mix1(a[q],b[q],s));p[1]-=sag*4*s*(1-s);if(later&&r()<.6)continue;const k=new Kit(1),g=new T.Group();k.rod(M.black,p[0],p[1],p[2],p[0],p[1]-.03,p[2],.009,5);k.ball(paints[(i*2+j)%5],p[0],p[1]-.056,p[2],.021,.03,.021,8,6);k.flush(g);A.add(g,.25,{top:p[1],cast:false})}})
  A.finish();if(now)for(const [x,z,c] of [[7.4,z1+.4,0xff7a4a],[9.2,z1+.4,0x57d68a],[11,z1+.4,0x7f9cff],[x0-.35,6.4,0xff6f8a],[x0-.35,4.4,0xffb450]])ctx.lamp(x,2.65,z,c,.13,{range:4})
  // --- hatch: lower flap becomes the landing board, the upper one a small roof ---
  const g=holder(ctx,0,0,0),flap=(h,m)=>k=>{for(let i=0;i<3;i++)k.span(m[i],0,H.x1-H.x0,i*h/3+.003,(i+1)*h/3-.003,-.012,.012);for(const u of [.12,1.3,2.48])k.span(M.loft2,u-.03,u+.03,.02,h-.02,-.034,-.012)}
  const low=part(ctx,flap(.55,[M.loft,M.loft2,M.loft]),g,H.x0,H.y0-.012,z1+.03),up=part(ctx,flap(.3,[M.loftRed,M.loftRed,M.loftRed]),g,H.x0,H.y1+.03,z1+.03);for(const x of [H.x0+.3,H.x1-.3]){K.beam(M.iron,[x,H.y0-.035,z1],[x,H.y0-.035,z1+.5],.022);K.beam(M.iron,[x,H.y0-.4,z1],[x,H.y0-.05,z1+.42],.018)}
  const s=mover(later?1:0,{pace:.85,weight:4}),box=[H.x0,z1,H.x1,z1+.56,H.y0-.1,H.y0+.05],real=[...box];ctx.obstacles.push(box);if(!later){box[0]=box[2]=1e4}
  const pose=()=>{low.rotation.x=s.at*Math.PI/2;up.rotation.x=Math.PI-s.at*1.95;const on=s.at>.6;if(on!==(box[0]<1e3)){box[0]=on?real[0]:1e4;box[2]=on?real[2]:1e4}};pose()
  ctx.use({id:'loft',x:(H.x0+H.x1)/2-.6,y:1.55,z:z1+.12,r:.75,reach:2.5,label:()=>s.goal?'收起鴿舍門板':'放下鴿舍門板',act:()=>{s.goal=1-s.goal;const at={x:9.9,y:1.6,z:z1,on:!!s.goal};shared.audio?.use('door',at);shared.audio?.use('coo',at)}})
  ctx.update((time,dt)=>{if(s.step(dt)){pose();const sun=ctx.scene.userData.sun;if(sun&&!s.moving)sun.shadow.needsUpdate=true}if((shared.age<.5)===now)shared.loftOpen=s.at})
  K.flush(ctx.root)
}
const lamps=new Map();function glow(c){if(!lamps.has(c)){const m=new T.MeshStandardMaterial({color:c,roughness:.4});m.userData={kind:'paint',glow:4.5,finish:0};lamps.set(c,m)}return lamps.get(c)}
