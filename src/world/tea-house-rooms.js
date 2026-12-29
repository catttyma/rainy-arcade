// What is built into the rooms: tea cabinets, shelves of jars, counter, clock, calendar, pictures, hooks, lamps; charcoal bins, baskets.
import * as T from 'three/webgpu'
import {float,mix as blend,positionLocal,positionWorld,sin,smoothstep,texture,uv,vec2,vec3} from 'three/tsl'
import {label,paint,random,drawText,drawVertical} from '../kit.js'
import {noiseA,seconds} from '../engine/shared.js'
import {gustAt,windDir} from '../engine/wind.js'
import {S} from './tea-house-shell.js'
import {boxOn,blot,mix} from './tea-house-mesh.js'
const V=[0,0,1],X=[1,0,0],SERIF='"DFKai-SB","BiauKai","KaiTi","Microsoft JhengHei",serif'

const paper=(c,w,h,col,r,a=.1)=>{c.fillStyle=col;c.fillRect(0,0,w,h);for(let i=0;i<60;i++){c.fillStyle=`rgba(${r()<.5?'70,46,20':'255,246,220'},${a*r()})`;c.beginPath();c.ellipse(r()*w,r()*h,r()*w*.3,r()*h*.12,r()*3,0,7);c.fill()}}
export function rooms(K,ctx,M){
  const {now,later}=ctx,r=random(2140),fade=(a,b)=>later?b:a,sheet=fade('#d8c8a2','#8f8a74'),ink=fade('#2a231d','#5b584c')
  const lamp=(x,y,z,p,range)=>now&&ctx.lamp(x,y,z,0xffc894,p,{range})

  // --- small things ---
  const jar=(x,y,z,q,k)=>{ // glazed storage jar with a cloth or a wooden lid
    if(later&&blot(x*9,z*9+y)<.42)return;const m=M.jar[k%5];K.lathe(m,x,y,z,[[q*.62,0],[q*.86,q*.35],[q,q*.95],[q*.92,q*1.45],[q*.6,q*1.75],[q*.62,q*1.86]],12)
    if(k%3)K.lathe(M.cloth[k%3],x,y+q*1.82,z,[[q*.72,-.14*q],[q*.66,.02],[q*.3,.09*q+.02],[.001,.1*q+.02]],10);else K.lathe(M.wall,x,y+q*1.84,z,[[q*.66,0],[q*.66,.022],[.001,.024]],10)}
  const names=['包種','烏龍','紅玉','老茶','鐵觀音','桂花','高山','炭焙']
  const tags=names.map((n,i)=>label(96,128,(c,w,h)=>{paper(c,w,h,fade(['#cfae72','#c8bfa2','#b9583f','#d6c79c'][i%4],'#8b8570'),r);c.strokeStyle=ink;c.lineWidth=3;c.strokeRect(6,6,w-12,h-12);drawVertical(c,n,w/2,14,h-14,n.length>2?34:44,ink,{font:SERIF})}))
  const tin=(Q,u,y,d,q,k)=>{const p=Q.P(u,y,d);if(later&&blot(u*7,y*5)<.35)return;K.lathe(M.tin[k%4],p[0],y,p[2],[[q,0],[q,q*2.5],[q*1.05,q*2.5],[q*1.05,q*2.95],[q*.9,q*3.05],[.001,q*3.08]],14);K.pic(tags[k%8],Q,u,y+q*1.25,d+q+.003,q*.95,q*1.35)}
  const shelf=(Q,u0,u1,y,d=.26)=>{boxOn(K,Q,M.floor,u0,u1,y-.03,y,.02,d);for(const u of [u0+.08,(u0+u1)/2,u1-.08])K.plank(M.beam,Q.P(u,y-.2,.02),Q.P(u,y-.035,d*.8),.03,.03,Q.axis==='x'?X:V)}
  const frame=(Q,u,v,w,h,art,tilt=.02,b=.035)=>{boxOn(K,Q,M.beam,u-w/2-b,u+w/2+b,v-h/2-b,v+h/2+b,.01,.03+tilt);K.pic(art,Q,u,v,.034+tilt,w,h)}

  // --- pictures ---
  const slope=label(360,260,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,fade('#b9ab8c','#908b78'));g.addColorStop(1,fade('#8a7a5c','#76715f'));c.fillStyle=g;c.fillRect(0,0,w,h);for(let k=0;k<4;k++){c.fillStyle=`rgba(${60-k*8},${50-k*7},${38-k*6},${.3+k*.16})`;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=6)c.lineTo(x,h*(.34+k*.15)+Math.sin(x*.012+k*2)*34+Math.sin(x*.05+k)*6-x*.05*(k%2?1:-1));c.lineTo(w,h);c.fill()}
    for(let i=0;i<46;i++){const x=20+r()*(w-40),y=h*(.55+r()*.38);c.fillStyle='rgba(24,18,13,.8)';c.beginPath();c.moveTo(x-9,y);c.lineTo(x,y-5);c.lineTo(x+9,y);c.fill();c.fillStyle='rgba(222,205,165,.5)';c.fillRect(x-7,y,14,6)}c.strokeStyle='rgba(20,15,10,.6)';for(let i=0;i<3;i++){c.beginPath();c.moveTo(0,h*(.62+i*.12));c.lineTo(w,h*(.52+i*.14));c.stroke()}})
  const hill=label(220,440,(c,w,h)=>{paper(c,w,h,sheet,r);for(let k=0;k<5;k++){const y=h*(.24+k*.13);const g=c.createLinearGradient(0,y-50,0,y+70);g.addColorStop(0,`rgba(40,44,42,${.2+k*.09})`);g.addColorStop(1,'rgba(40,44,42,0)');c.fillStyle=g;c.beginPath();c.moveTo(0,y+80);for(let x=0;x<=w;x+=5)c.lineTo(x,y-Math.max(0,Math.sin(x*.021+k*1.7))*58+Math.sin(x*.13+k)*4);c.lineTo(w,y+80);c.fill()}drawVertical(c,'候雨',w-30,24,96,28,ink,{font:SERIF});c.fillStyle=fade('#a33a26','#7a5a48');c.fillRect(w-40,104,20,20)})
  const words=label(520,190,(c,w,h)=>{paper(c,w,h,sheet,r);drawText(c,'聽',w*.3,h*.52,128,ink,{font:SERIF});drawText(c,'雨',w*.7,h*.52,128,ink,{font:SERIF})})
  // Old photographs: ore carts on the incline, the house when it was new.
  const photo=k=>label(400,300,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h),R=random(40+k),P=(col,...p)=>{c.fillStyle=col;c.beginPath();p.forEach(q=>c.lineTo(...q));c.fill()};c.fillStyle=fade('#b9ab8a','#878268');c.fillRect(0,0,w,h);g.addColorStop(0,'#cfc09a');g.addColorStop(.6,'#a08f6c');g.addColorStop(1,'#6b5b42');c.save();c.beginPath();c.rect(16,16,w-32,h-32);c.clip();c.globalAlpha=later?.45:1;c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let j=0;j<4;j++){c.fillStyle=`rgba(${78-j*13},${64-j*11},${44-j*8},${.35+j*.17})`;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=5)c.lineTo(x,h*(.3+j*.13)+Math.sin(x*.013+j*2.2+k)*30+(R()-.5)*5+(j%2?x*.08:-x*.05));c.lineTo(w,h);c.fill()}
    if(k){P('#8d7c5c',[0,h*.8],[w,h*.66],[w,h],[0,h]);c.strokeStyle='#30261a';c.lineWidth=3;for(const d of [0,16]){c.beginPath();c.moveTo(0,h*.86+d);c.lineTo(w,h*.72+d*.8);c.stroke()}c.lineWidth=5;for(let x=6;x<w;x+=17){c.beginPath();c.moveTo(x,h*.85-x*.105);c.lineTo(x+7,h*.93-x*.115);c.stroke()}
      for(let i=0;i<3;i++){const x=66+i*98,y=h*.83-x*.105-6;P('#2a2119',[x-34,y-38],[x+34,y-43],[x+26,y-7],[x-27,y-3]);P('#14100c',[x-30,y-38],[x-14,y-52],[x+6,y-56],[x+22,y-49],[x+32,y-43]);c.strokeStyle='rgba(210,190,150,.5)';c.lineWidth=1.5;c.strokeRect(x-22,y-33,40,22);for(const d of [-16,16]){c.fillStyle='#17120d';c.beginPath();c.arc(x+d,y-1-d*.1,8,0,7);c.fill();c.fillStyle='#8a795a';c.beginPath();c.arc(x+d,y-1-d*.1,2.5,0,7);c.fill()}}
      P('#221a13',[352,150],[361,150],[366,196],[359,226],[353,226],[347,196]);c.beginPath();c.arc(357,143,7,0,7);c.fill();P('#cbb98f',[343,141],[357,130],[371,141])
    }else{P('#5f5038',[60,250],[60,150],[330,150],[330,250]);P('#2b221a',[40,154],[96,104],[300,104],[352,154]);c.strokeStyle='rgba(30,22,14,.5)';c.lineWidth=1.5;for(let y=158;y<205;y+=7){c.beginPath();c.moveTo(60,y);c.lineTo(330,y);c.stroke()}for(let i=0;i<60;i++)c.strokeRect(62+R()*250,206+R()*36,14+R()*14,9);for(const x of [84,170,256]){c.fillStyle='#d9c99c';c.fillRect(x,164,48,30);c.strokeStyle='#2b221a';c.lineWidth=3;c.strokeRect(x,164,48,30);c.beginPath();c.moveTo(x+24,164);c.lineTo(x+24,194);c.stroke()}P('#1b1510',[66,250],[66,208],[108,208],[108,250])}
    for(let i=0;i<500;i++){c.fillStyle=R()<.5?'rgba(255,240,205,.12)':'rgba(30,20,10,.12)';c.fillRect(R()*w,R()*h,1.6,1.6)}c.restore()})
  if(!later||1){
    frame(S.westIn,5.25,7.98,.62,.45,slope);frame(S.westIn,7.1,8.12,1.06,.4,words)
    frame(S.westIn,5.95,8.12,.3,.23,photo(0));frame(S.westIn,5.98,7.78,.3,.23,photo(1),later?.05:.02)
    if(!later){frame(S.bNorthIn,-.72,7.98,.5,1.0,hill);frame(S.bWestIn,12.95,8,.62,.45,photo(1))}else frame(S.bNorthIn,-.72,7.98,.5,1.0,hill)
  }
  // Calendar and clock beside the counter.
  if(now)K.pic(label(150,230,(c,w,h)=>{paper(c,w,h,'#e2d6b8',r,.06);c.fillStyle='#8d2c1e';c.fillRect(0,0,w,44);drawText(c,'十二月',w/2,23,26,'#efe2c0');drawText(c,'28',w/2,112,96,'#8d2c1e',{font:'Georgia,serif'});drawText(c,'星期一',w/2,182,24,'#3a2c20');drawText(c,'宜：喝茶、等雨停',w/2,212,15,'#3a2c20')}),S.northIn,5.22,7.95,.056,.24,.37)
  const face=label(256,256,(c,w,h)=>{c.fillStyle='#2b1c12';c.fillRect(0,0,w,h);c.fillStyle=fade('#d9cda8','#8c8a72');c.beginPath();c.arc(128,128,112,0,7);c.fill();c.strokeStyle=ink;c.lineWidth=3;c.beginPath();c.arc(128,128,106,0,7);c.stroke();for(let i=0;i<12;i++){const a=i*Math.PI/6-Math.PI/2;drawText(c,['十二','一','二','三','四','五','六','七','八','九','十','十一'][i],128+Math.cos(a)*88,128+Math.sin(a)*88,20,ink,{font:SERIF})}
    const hand=(t,l,q)=>{const a=t*Math.PI*2-Math.PI/2;c.strokeStyle=ink;c.lineWidth=q;c.lineCap='round';c.beginPath();c.moveTo(128-Math.cos(a)*14,128-Math.sin(a)*14);c.lineTo(128+Math.cos(a)*l,128+Math.sin(a)*l);c.stroke()};const[H0,m]=now?[9,40]:[3,26];hand((H0+m/60)/12,54,8);hand(m/60,84,5);c.fillStyle=ink;c.beginPath();c.arc(128,128,8,0,7);c.fill()})
  const cu=9.0,Q=S.westIn;boxOn(K,Q,M.beam,cu-.19,cu+.19,7.62,8.42,.01,.05);boxOn(K,Q,M.beam,cu-.19,cu-.155,7.62,8.42,.05,.15);boxOn(K,Q,M.beam,cu+.155,cu+.19,7.62,8.42,.05,.15);boxOn(K,Q,M.beam,cu-.22,cu+.22,8.4,8.45,.01,.18);boxOn(K,Q,M.beam,cu-.22,cu+.22,7.58,7.63,.01,.17);boxOn(K,Q,M.beam,cu-.155,cu+.155,8.0,8.03,.05,.14);boxOn(K,Q,M.beam,cu-.1,cu+.1,8.45,8.52,.01,.12);K.pic(face,Q,cu,8.215,.1,.3,.3)
  const hang=Q.P(cu,7.99,.09) // the pendulum itself moves: tea-house-doors.js

  // --- tea cabinet: a wall of small drawers behind the counter, jars above ---
  {
    const N=S.northIn,a=5.62,b=7.32,y0=6.4,y1=7.5,d=.36,nx=7,ny=5
    boxOn(K,N,M.beam,a,b,y0,y1,.03,d-.03);boxOn(K,N,M.floor,a-.04,b+.04,y1,y1+.035,.02,d+.04);boxOn(K,N,M.beam,a-.02,b+.02,y0,y0+.08,.03,d)
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const w=(b-a)/nx,h=(y1-y0-.1)/ny,u=a+(i+.5)*w,v=y0+.09+(j+.5)*h,q=blot(i*3.3+.5,j*2.7+.3),out=later?(q<.25?-1:q>.72?.1:.0):q>.93?.05:0
      if(out<0){boxOn(K,N,M.black,u-w/2+.02,u+w/2-.02,v-h/2+.015,v+h/2-.015,d-.03,d-.025);continue}
      boxOn(K,N,(i+j)%5?M.floor:M.fresh,u-w/2+.012,u+w/2-.012,v-h/2+.01,v+h/2-.01,d-.05,d+.012+out);K.pic(tags[(i*3+j)%8],N,u-.035,v+.01,d+.014+out,.075,.1);const p=N.P(u+.06,v,d+.03+out);K.ball(M.brass,p[0],p[1],p[2],.014,.014,.014,8,5)}
    for(let k=0;k<2;k++){const y=7.93+k*.4;shelf(N,a-.04,b+.04,y,.28);for(let i=0;i<8;i++){const u=a+.1+i*.212;k?tin(N,u,y,.15,.052+r()*.012,i*3+1):(i%3===1?tin(N,u,y,.15,.065,i):jar(u,y,4.7+.15,.075+r()*.022,i+k*2))}}
    for(let i=0;i<7;i++){const u=a+.12+i*.25;i%2?tin(N,u,y1+.035,.19,.07,i+2):jar(u,y1+.035,4.89,.09+r()*.02,i)}
    ctx.obstacles.push([a,4.7,b,5.1,6.4,8.6])
  }
  { // counter: boarded front, thick worn top
    const a=5.45,b=7.05,z0=6.08,z1=6.6;K.span(M.beam,a,b,6.42,7.2,z0+.02,z1-.05);for(let i=0;i<11;i++){const u=a+(i+.5)*(b-a)/11;K.plank(M.wall,[u,6.44,z1-.035],[u,7.2,z1-.035],(b-a)/11-.006,.026,V)}K.span(M.beam,a-.01,b+.01,6.4,6.5,z0,z1-.005);K.plank(M.fresh,[a-.1,7.235,(z0+z1)/2],[b+.1,7.235,(z0+z1)/2],z1-z0+.12,.07)
    for(const u of [a,b])for(let i=0;i<3;i++){const z=z0+.09+i*.17;K.plank(M.wall,[u,6.44,z],[u,7.2,z],.03,.165,V)}
    ctx.obstacles.push([a-.08,z0-.04,b+.08,z1+.04,6.4,7.3])
  }
  // West wall: low bench cupboard with a long shelf of jars above, under the clock.
  {
    const a=7.55,b=10.5;boxOn(K,Q,M.beam,a,b,6.4,7.05,.03,.33);boxOn(K,Q,M.floor,a-.04,b+.04,7.05,7.09,.02,.37)
    for(let i=0;i<5;i++){const w=(b-a)/5,u=a+(i+.5)*w;if(later&&i===3){boxOn(K,Q,M.black,u-w/2+.03,u+w/2-.03,6.47,7.0,.325,.332);continue}boxOn(K,Q,M.wall,u-w/2+.02,u+w/2-.02,6.46,7.02,.32,.352);for(const v of [6.5,6.74,6.98])boxOn(K,Q,M.beam,u-w/2+.02,u+w/2-.02,v-.022,v+.022,.35,.362);const p=Q.P(u+w*.32,6.86,.37);K.ball(M.brass,p[0],p[1],p[2],.015,.015,.015,8,5)}
    for(let i=0;i<11;i++){const u=a+.16+i*.265,q=.08+r()*.05;if(Math.abs(u-cu)<.02)continue;const p=Q.P(u,7.09,.19);i%4===2?tin(Q,u,7.09,.19,.075,i):jar(p[0],7.09,p[2],q,i*3+1)}
    for(const [u0,u1] of [[7.62,8.62],[9.4,10.5]]){shelf(Q,u0,u1,7.72,.25);for(let i=0;i<5;i++){const u=mix(u0+.1,u1-.1,i/4),p=Q.P(u,7.72,.14);(i+(u0>9))%2?tin(Q,u,7.72,.14,.058,i*2+3):jar(p[0],7.72,p[2],.072+r()*.016,i+2)}}
    ctx.obstacles.push([1.6,a,1.98,b,6.4,7.8])
  }
  { // tall glazed cupboard on the east wall
    const E=S.eastIn,a=12.5,b=14.5,d=.42;boxOn(K,E,M.beam,a,b,6.4,6.5,.02,d);boxOn(K,E,M.wall,a,b,6.5,8.4,.02,.05);boxOn(K,E,M.beam,a-.04,b+.04,8.4,8.46,.02,d+.04);for(const u of [a,(a+b)/2,b])boxOn(K,E,M.beam,u-.03,u+.03,6.4,8.4,.03,d)
    boxOn(K,E,M.floor,a,b,6.5,7.12,.05,d-.012);boxOn(K,E,M.beam,a,b,7.1,7.15,.05,d+.01);for(let i=0;i<4;i++){const w=(b-a)/4,u=a+(i+.5)*w;boxOn(K,E,M.wall,u-w/2+.05,u+w/2-.05,6.56,7.06,d-.01,d+.006);const p=E.P(u+(i%2?-.16:.16),6.84,d+.02);K.ball(M.brass,p[0],p[1],p[2],.014,.014,.014,8,5)}
    for(let k=0;k<3;k++){const y=7.16+k*.41;if(k)boxOn(K,E,M.floor,a,b,y-.025,y,.05,d-.05);for(let i=0;i<9;i++){const u=a+.14+i*.215,p=E.P(u,y,.22);(i*7+k)%3?jar(p[0],y,p[2],.06+r()*.03,i+k*2):tin(E,u,y,.22,.055,i+k)}}
    for(const u of [a+.5,b-.5])for(const s of [-1,1])boxOn(K,E,M.beam,u+s*.46-.015,u+s*.46+.015,7.15,8.4,d-.03,d);ctx.obstacles.push([8.44,a,8.9,b,6.4,8.5])
  }
  // Coat hooks by the front door, an umbrella crock, a broom.
  {
    const N=S.northIn;boxOn(K,N,M.beam,1.85,2.75,8.0,8.09,.0,.03);for(let i=0;i<4;i++){const u=1.98+i*.215;K.tube(M.iron,[N.P(u,8.04,.03),N.P(u,8.02,.1),N.P(u,8.08,.125)],5,.008)}
    if(now){const coat=(u,m,w,l)=>K.surf(m,14,7,(s,t)=>{const v=8.03-(1-t)*l,k=mix(1,.42,t**3),a=(s-.5)*Math.PI*1.1;return N.P(u+Math.sin(a)*w*k,v-Math.abs(s-.5)*.12*t,.045+Math.cos(a)*.085*k+Math.sin(s*30)*.008*(1-t))},true);coat(1.98,M.cloth[0],.15,.98);coat(2.41,M.cloth[1],.13,.72)
      K.surf(M.bamboo[0],18,4,(s,t)=>{const a=-s*Math.PI*2,q=t*.2;const p=N.P(2.63+Math.cos(a)*q,8.02+Math.sin(a)*q,.05+(1-t)*.1);return p},true)}
    K.lathe(M.jar[2],1.86,6.4,4.98,[[.1,0],[.13,.1],[.13,.42],[.15,.45],[.12,.45],[.11,.1]],12);if(now)for(const [x,m,t] of [[-.03,M.cloth[2],.05],[.05,M.black,-.04]]){K.rod(m,1.86+x,6.44,4.98,1.86+x+t,7.12,4.96,.03,8,.018);K.tube(M.beam,[[1.86+x+t,7.12,4.96],[1.86+x+t*1.2,7.24,4.96],[1.9+x+t*1.2,7.28,4.96],[1.94+x+t*1.2,7.24,4.96]],5,.011)}
  }

  // --- electric light: cloth wire, enamel shades, bare bulbs ---
  const pend=(x,z,y0,y1,shade,p,range)=>{
    if(later){if(r()<.5)return;y1+=.25}K.rod(M.black,x,y0,z,x,y1+.1,z,.0055,4)
    if(shade)K.lathe(M.enamel,x,y1,z,[[.19,0],[.17,.05],[.07,.11],[.035,.17],[.001,.175]],18),K.lathe(M.white,x,y1+.001,z,[[.001,.15],[.065,.1],[.165,.045],[.188,.0]],18);else K.lathe(M.black,x,y1+.03,z,[[.03,0],[.026,.08],[.001,.09]],8)
    if(now)K.ball(p<.2?M.bulbDim:M.bulb,x,y1,z,.034,.042,.034,12,8);else if(r()<.6)K.ball(M.dead,x,y1,z,.034,.042,.034,10,6)
    lamp(x,y1-.06,z,p,range)
  }
  pend(0,12.7,9.2,8.32,true,.62,9);pend(4.1,12.9,8.64,8.2,true,.5,8);pend(6.25,6.5,8.9,8.15,true,.42,7);pend(3.1,7.4,8.9,8.2,false,.26,6.5);pend(8.3,7.1,8.9,8.25,false,.2,5)
  if(now){pend(5.4,11.4,5.98,5.42,false,.85,8)
    // What walls and floor give back, as wide soft light.
    for(const [x,y,z,p,q] of [[0,7.35,12.9,.3,5],[4.4,7.45,12.4,.34,6],[4.6,7.45,8.3,.3,6],[4.6,4.3,11.8,.4,7]])ctx.lamp(x,y,z,0xffb878,p,{size:[2,2],range:q})}
  // Wire along the tie beams, porcelain knobs, a switch by the door.
  if(now){for(const x of [4.1,7.52])K.tube(M.black,Array.from({length:12},(_,i)=>[x+.09,8.76+.012*Math.sin(i*2),4.8+i*.9]),4,.005);for(let i=0;i<10;i++)K.ball(M.white,4.19,8.76,4.9+i,.016,.02,.016,7,4);boxOn(K,S.northIn,M.white,4.72,4.78,7.62,7.72,.0,.03)}

  // --- charcoal room ---
  {
    const y=3.2,bins=[[2.0,3.5],[3.55,5.05],[5.1,6.6]],zb=8.06,ze=8.95
    bins.forEach(([a,b],k)=>{const h=.78;for(let i=0;i<4;i++){K.plank(M.wall,[a,y+.1+i*.19,ze],[b,y+.1+i*.19+(later?(r()-.5)*.03:0),ze],.035,.18);for(const x of [a,b])K.plank(M.wall,[x,y+.1+i*.19,zb],[x,y+.1+i*.19,ze],.03,.18)}for(const x of [a+.03,b-.03])K.plank(M.beam,[x,y,ze+.03],[x,y+h+.08,ze+.03],.07,.06,V)
      const top=(u,v)=>y+(later?.32:.52+k*.07)+.26*Math.sin(u*Math.PI)*(1-v*.55)+.03*Math.sin(u*17+v*13);K.surf(M.charcoal,12,8,(u,v)=>[mix(a+.02,b-.02,u),top(u,1-v),mix(ze-.02,zb,v)])
      for(let i=0;i<(later?26:70);i++){const u=.05+r()*.9,v=r()*.95,x=mix(a,b,u),z=mix(zb,ze,v),l=.05+r()*.09,t=r()*6,e=(r()-.5)*.9,Y=top(u,v)+.02;K.rod(M.charcoal,x-Math.cos(t)*l,Y-e*l*.5,z-Math.sin(t)*l,x+Math.cos(t)*l,Y+e*l*.5,z+Math.sin(t)*l,.014+r()*.018,6,undefined,true)}})
    ctx.obstacles.push([1.95,8,6.65,9.02,3.2,4.1])
    // Woven baskets, stacked; two still full.
    const basket=(x,yb,z,q,h,tx=0,full=false)=>{const m=M.bamboo[r()*3|0],n=20,ring=(t)=>q*(.78+.22*t+.05*Math.sin(t*3)),T=(a,t,d=0)=>[x+Math.cos(a)*(ring(t)+d)+t*h*tx,yb+t*h,z+Math.sin(a)*(ring(t)+d)]
      for(let j=0;j<9;j++){const t=j/8;K.tube(m,Array.from({length:n+1},(_,i)=>T(i/n*6.2832,t,(i+j)%2?.007:-.007)),4,j===8?.017:.011)}for(let i=0;i<n;i++)K.tube(m,[0,.33,.66,1].map((t,j)=>T((i+.5)/n*6.2832,t,(i+j)%2?.004:-.004)),4,.007)
      K.disc(M.bamboo[2],x,yb+.02,z,q*.78,14);if(full){K.disc(M.charcoal,x+h*tx*.85,yb+h*.86,z,q*.93,14);for(let i=0;i<26;i++){const a=r()*6.28,d=Math.sqrt(r())*q*.8,l=.05,t=r()*6;K.rod(M.charcoal,x+Math.cos(a)*d-l,yb+h*.9,z+Math.sin(a)*d,x+Math.cos(a)*d+Math.cos(t)*l,yb+h*.96,z+Math.sin(a)*d+Math.sin(t)*l,.018,6,undefined,true)}}}
    const st=[[6.95,14.35,.24],[6.35,14.45,.22],[5.75,14.42,.23]];st.forEach(([x,z,q],i)=>{const n=later?2-(i>1):[4,3,1][i];for(let k=0;k<n;k++)basket(x+(r()-.5)*.03,y+.01+k*.13,z,q,.36,later?.12*(r()-.5):.03*(r()-.5),!later&&(i===2||k===n-1&&i===1))})
    ctx.obstacles.push([5.48,14.1,7.25,14.8,3.2,4.1])
    // Shovel, carrying pole and a sieve on the south wall; shelf with lamps and tins.
    const I=side0;K.rod(M.fresh,4.4,3.5,14.55,4.35,4.75,14.72,.017,8);K.rbox(M.rust,4.41,3.38,14.52,.24,.32,.02,-.14);K.rod(M.bamboo[0],2.3,3.22,14.62,2.42,5.0,14.74,.022,8)
    K.surf(M.bamboo[1],20,3,(s,t)=>{const a=s*Math.PI*2,q=.12+t*.16;return[3.3+Math.cos(a)*q,4.55+Math.sin(a)*q,14.74-.05*t]},true);K.disc(M.bamboo[2],3.3,3.23,14.4,.01,6)
    K.span(M.wall,2.5,3.95,5.18,5.215,14.52,14.79);for(const x of [2.6,3.85])K.plank(M.beam,[x,5.0,14.78],[x,5.17,14.56],.03,.03);for(let i=0;i<6;i++){const x=2.65+i*.23;i%2?K.lathe(M.rust,x,5.215,14.66,[[.05,0],[.05,.15],[.001,.152]],10):jar(x,5.215,14.66,.06,i)}
  }
  dress(K,ctx,M,{tags,sheet,ink,frame,photo})
  return{hang}
}
// What people were doing here. Nothing of it stands in a way: on the floor lie only a mat and flat trays, the rest is on tables, walls and beams.
// Each thing is there in both years, in 2126 sagged, spilt or grown over.
function dress(K,ctx,M,{tags,sheet,ink,frame,photo}){
  const {now,later,scene}=ctx,r=random(909),y=6.4,leaf=(later?[0x3a4520,0x4a4a24,0x55452a]:[0x36431f,0x4a5426,0x2a3018]).map(c=>paint(c,.85)),reed=(later?[0x7c755f,0x6d6853]:[0xa58f5e,0x937c4d]).map(c=>paint(c,.9)),clay=paint(later?0x72523f:0x7d3f28,.6),china=paint(later?0xa9a696:0xe0dccd,later?.7:.25)
  // Round bamboo tray with leaves withering on it.
  const tray=(x,Y,z,q,full,rx=0,rz=0)=>{
    const c=(u,h,v)=>[x+u*Math.cos(rz)-h*Math.sin(rz),Y+u*Math.sin(rz)+h*Math.cos(rz)+v*Math.sin(rx),z+v*Math.cos(rx)-h*Math.sin(rx)],n=28,ring=(k,h,s)=>K.tube(M.bamboo[s],Array.from({length:n+1},(_,i)=>c(Math.cos(i/n*6.2832)*k,h,Math.sin(i/n*6.2832)*k)),5,.011)
    K.surf(M.bamboo[1],n,3,(s,t)=>{const a=-s*6.2832,k=q*t;return c(Math.cos(a)*k,.012+.035*t**8,Math.sin(a)*k)},true);ring(q,.05,0);ring(q*.99,.022,2)
    for(let i=-5;i<=5;i++){const u=i/5.6*q,w=Math.sqrt(q*q-u*u)*.96;for(const s of [0,1])K.quad(M.bamboo[(i+6+s)%2?0:2],...[[-.012,w],[.012,w],[.012,-w],[-.012,-w]].map(([a,b])=>s?c(b,.0165,-(u+a)):c(u+a,.0155,b)))}
    if(full){K.surf(leaf[0],18,4,(s,t)=>{const a=s*6.2832,k=q*.82*t*(1+.08*Math.sin(a*3+x*7));return c(Math.cos(a)*k,.02+.028*(1-t*t)+.006*Math.sin(a*7+t*9),Math.sin(a)*k)})
      for(let i=0;i<90*q/.45;i++){const a=r()*6.28,k=Math.sqrt(r())*q*.86,l=.016+r()*.02,t=r()*6.28,h=.03+.028*(1-(k/q)**2)+r()*.012,u=Math.cos(a)*k,v=Math.sin(a)*k,C=Math.cos(t)*l,S=Math.sin(t)*l;K.quad(leaf[r()*3|0],c(u-C,h,v-S),c(u-S*.45,h+.004,v+C*.45),c(u+C,h+.01*r(),v+S),c(u+S*.45,h+.006,v-C*.45))}}
  }
  { // reed mat in the free half of the room, three trays, two cushions and a set for tasting
    const x0=4.95,x1=7.05,z0=9.95,z1=12.15;for(let i=0;i<22;i++){const z=z0+(i+.5)*.1;if(later&&(i===5||i===6||i===17))continue;const cut=later?r()*.35:0;K.plank(reed[i%2],[x0+cut,y+.006,z],[x1-(later?r()*.3:0),y+.006,z],.096,.01)}for(const x of [x0+.02,x1-.02])if(now)K.plank(M.cloth[0],[x,y+.009,z0],[x,y+.009,z1],.06,.012)
    tray(5.55,y+.012,10.55,.46,true);tray(6.5,y+.012,10.5,.42,true,0,later?.03:0);tray(6.62,y+.012,11.42,.4,now)
    const cushion=(x,z,q,m)=>K.surf(m,20,8,(s,t)=>{const a=-s*6.2832,f=1+.012*Math.cos(a*10),e=t<.5?t*2:1,k=t<.5?e*q:q*(1-(t-.5)*2),h=t<.5?.008+.03*e**6:.038+.042*Math.sin(Math.min(1,(t-.5)*2.6)*Math.PI/2)-(later?.025:.012)*Math.max(0,1-k/q*2);return[x+Math.cos(a)*k*f,y+.01+h,z+Math.sin(a)*k*f]})
    cushion(5.25,11.35,.23,M.cloth[0]);cushion(5.75,11.88,.23,M.cloth[2])
    K.span(M.beam,5.66,6.06,y+.012,y+.045,11.22,11.5);const h=y+.045;if(now)pot(5.78,h,11.36,1);else K.rbox(clay,5.79,h+.02,11.36,.05,.035,.06,.3,.6,.2);for(const [a,b] of [[5.93,11.29],[5.99,11.38],[5.92,11.44]])cup(a,h,b)
  }
  function pot(x,Y,z,k){K.lathe(clay,x,Y,z,[[.026*k,0],[.045*k,.014*k],[.05*k,.034*k],[.04*k,.056*k],[.026*k,.062*k],[.02*k,.07*k],[.007*k,.074*k],[.009*k,.084*k],[.001,.088*k]],16);K.tube(clay,[[x+.04*k,Y+.03*k,z],[x+.062*k,Y+.042*k,z],[x+.075*k,Y+.062*k,z]],6,.0065*k);K.tube(clay,[[x-.04*k,Y+.05*k,z],[x-.066*k,Y+.054*k,z],[x-.07*k,Y+.034*k,z],[x-.044*k,Y+.02*k,z]],5,.005*k)}
  function cup(x,Y,z,m=china){K.lathe(m,x,Y,z,[[.014,0],[.026,.012],[.031,.034],[.028,.034],[.02,.012],[.001,.008]],12)}
  { // counter: scales, ledger, abacus, packets tied with string, cups upside down
    const Y=7.271;K.lathe(M.brass,6.62,Y,6.34,[[.07,0],[.066,.014],[.012,.022],[.009,.2],[.001,.21]],12);const t=later?.2:.03;K.rod(M.brass,6.62-.15,Y+.2-t*.15,6.34,6.62+.15,Y+.2+t*.15,6.34,.005,6)
    for(const s of [-1,1]){const x=6.62+s*.15,h=Y+.2+s*t*.15;for(const a of [0,2.1,4.2])K.rod(M.brass,x,h,6.34,x+Math.cos(a)*.055,h-.125,6.34+Math.sin(a)*.055,.0015,3);K.lathe(M.brass,x,h-.135,6.34,[[.001,0],[.04,.003],[.06,.014],[.057,.014],[.001,.004]],14)}
    K.rbox(M.cloth[2],6.18,Y+.008,6.36,.34,.014,.23,0,.12);for(const s of [-1,1])K.rbox(M.paper,6.18+s*.08,Y+.019,6.36-s*.01,.155,.012,.215,0,.12,s*-.03)
    K.span(M.beam,5.72,5.98,Y,Y+.012,6.27,6.28);K.span(M.beam,5.72,5.98,Y,Y+.012,6.4,6.41);K.span(M.beam,5.72,5.98,Y+.004,Y+.016,6.305,6.31);for(const x of [5.72,5.98])K.span(M.beam,x-.005,x+.005,Y,Y+.016,6.27,6.41);for(let i=0;i<9;i++)for(let j=0;j<5;j++)K.ball(M.fresh,5.747+i*.0258,Y+.011,j?6.33+j*.0155:6.292,.0105,.008,.0065,6,3)
    for(let i=0;i<4;i++){const x=6.95-(i%2)*.012,z=6.2+(i>1?.17:0),h=i%2*.062;if(later&&i===3)continue;K.rbox(M.paper,x,Y+.031+h,z,.12,.06,.085,0,i*.13);K.pic(tags[(i*3+1)%8],{rev:false,P:(u,v,d)=>[u,v,z+.0432+d]},x,Y+.031+h,.001,.05,.05);K.rbox(M.cloth[2],x,Y+.031+h,z,.123,.004,.088,0,i*.13)}
    for(let i=0;i<5;i++){const x=5.53+(i%3)*.066,z=6.22+(i/3|0)*.066;if(later&&i%2)cup(x,Y,z);else K.lathe(china,x,Y,z,[[.031,0],[.026,.022],[.014,.034],[.001,.034]],12)}
  }
  // Baskets on the tie beams, above everybody's head; trays that are not in use hang on the wall.
  const basket=(x,z,q,h,drop,m)=>{const top=8.72,Y=top-drop,k=later?.22*(r()-.5):0,ring=t=>q*(.72+.28*t),P=(a,t,d=0)=>[x+Math.cos(a)*(ring(t)+d)+(1-t)*k*h,Y-h+t*h,z+Math.sin(a)*(ring(t)+d)]
    K.surf(M.bamboo[2],18,1,(s,t)=>P(-s*6.2832,t,-.004),true)
    for(let j=0;j<7;j++)K.tube(M.bamboo[(j+m)%3],Array.from({length:19},(_,i)=>P(i/18*6.2832,j/6,(i+j)%2?.005:-.005)),4,j===6?.013:.009);for(let i=0;i<18;i++)K.tube(M.bamboo[m],[0,.5,1].map((t,j)=>P((i+.5)/18*6.2832,t,(i+j)%2?.004:-.004)),4,.006);K.disc(M.bamboo[2],x+k*h,Y-h+.01,z,q*.72,12)
    K.tube(M.bamboo[0],Array.from({length:9},(_,i)=>{const a=i/8*Math.PI;return[x+Math.cos(a)*q,Y+Math.sin(a)*Math.min(drop+.03,q*1.1),z]}),5,.009)}
  for(const [x,z,q,h,d,m] of [[4.1,8.15,.19,.2,.17,0],[4.1,11.35,.21,.2,.19,1],[4.1,11.95,.16,.17,.16,2],[7.52,10.2,.2,.21,.17,1],[7.52,13,.18,.19,.16,0]]){if(later&&(x>5&&z>11||z<9))continue;basket(x,z,q,h,d,m)}
  {const N=S.southIn,wall=(u,v,q)=>{K.surf(M.bamboo[1],26,3,(s,t)=>{const a=s*6.2832;return N.P(u+Math.cos(a)*q*t,v+Math.sin(a)*q*t,.03+.03*t**6)},true);for(const [k,d] of [[1,.062],[.97,.035]])K.tube(M.bamboo[0],Array.from({length:27},(_,i)=>N.P(u+Math.cos(i/26*6.2832)*q*k,v+Math.sin(i/26*6.2832)*q*k,d)),5,.01);for(let i=-4;i<=4;i++){const c=i/4.7*q,w=Math.sqrt(q*q-c*c)*.95;K.plank(M.bamboo[i%2?2:0],N.P(u+c,v-w,.036),N.P(u+c,v+w,.036),.026,.004,V);K.plank(M.bamboo[i%2?0:2],N.P(u-w,v+c,.04),N.P(u+w,v+c,.04),.004,.026,V)}}
    wall(7.68,7.98,.3);if(now)wall(8.3,7.72,.22)
    // A narrow scroll between the windows.
    const scroll=label(150,560,(c,w,h)=>{paper(c,w,h,sheet,r,.08);c.strokeStyle=later?'rgba(80,76,60,.5)':'rgba(120,70,40,.55)';c.lineWidth=9;c.strokeRect(5,5,w-10,h-10);drawVertical(c,'雨留人，茶留香',w/2,46,h-92,58,ink,{font:SERIF})}),v=7.86,w=.27,h=1.0
    K.quad(scroll,...[[w/2,-h/2],[-w/2,-h/2],[-w/2,h/2],[w/2,h/2]].map(([a,b])=>N.P(4.6+a+(later?b*-.06:0),v+b,.03+(later&&b<0?.02:0))));for(const s of [-1,1]){const b=s*h/2,q=later?b*-.06:0;K.rod(M.beam,...N.P(4.6+q-w/2-.025,v+b,.034),...N.P(4.6+q+w/2+.025,v+b,.034),.012,8,undefined,true)}}
  // Paper behind the lattice: the lower and the upper row of panes. It takes the lamp light from both sides; in 2126 shreds are left.
  {const lit=label(256,256,(c,w,h)=>{c.fillStyle=later?'#a8a084':'#e9cf98';c.fillRect(0,0,w,h);for(let i=0;i<900;i++){const x=r()*w,z=r()*h,l=4+r()*16,a=r()*6;c.strokeStyle=r()<.5?'rgba(255,244,214,.16)':'rgba(120,84,40,.12)';c.lineWidth=.6;c.beginPath();c.moveTo(x,z);c.lineTo(x+Math.cos(a)*l,z+Math.sin(a)*l);c.stroke()}for(let i=0;i<9;i++){const x=r()*w,z=r()*h,q=10+r()*34,g=c.createRadialGradient(x,z,q*.3,x,z,q);g.addColorStop(0,'rgba(120,74,30,.10)');g.addColorStop(.92,'rgba(110,66,26,.16)');g.addColorStop(1,'rgba(110,66,26,0)');c.fillStyle=g;c.fillRect(0,0,w,h)}},later?0:.5,.95)
    for(const [i,[a,b]] of [[2.2,4.2],[5,7]].entries())for(let k=0;k<3;k++){if(later&&(k+i)%3===1)continue;const s=(b-a)/3,u0=a+k*s+.055,u1=a+(k+1)*s-.055
      for(const [v0,v1] of [[7.18,7.6],[8.1,8.32]]){const n=9,m=v0<8?1:0;if(later&&!m&&k)continue
        for(let j=0;j<n;j++){const x0=u0+(u1-u0)*j/n,x1=u0+(u1-u0)*(j+1)/n,tear=q=>later?Math.max(.12,.5+.5*Math.sin(q*2.1+k*3+i)+.25*Math.sin(q*5.3)):1,h0=v0+(v1-v0)*Math.min(1,tear(j)),h1=v0+(v1-v0)*Math.min(1,tear(j+1));K.quad(lit,[x0,v0,14.968],[x1,v0,14.968],[x1,h1,14.968],[x0,h0,14.968]);K.quad(lit,[x1,v0,14.962],[x0,v0,14.962],[x0,h0,14.962],[x1,h1,14.962])}}}}
  // Dyed cloth over the way into the bridge room. It breathes with the wind that comes through the house.
  {const g=[],x=[],n=[],u=[],W=10,H=6;const strips=later?[[11.5,.36],[13.95,.22]]:[[11.32,.4],[12.12,.4],[12.92,.4],[13.72,.4]]
    strips.forEach(([z,h],s)=>{const o=g.length/3;for(let j=0;j<=H;j++)for(let i=0;i<=W;i++){const t=j/H,q=i/W,rag=later?(.65+.35*Math.sin(q*9+s*2))*(1+.12*Math.sin(q*31)):1;g.push(1.44+.012*Math.sin(q*12)*t,8.58-t*h*rag,z+q*.78);n.push(1,0,0);u.push(q,1-t);if(i&&j){const a=o+(j-1)*(W+1)+i-1,b=a+W+1;x.push(a,b,a+1,a+1,b,b+1)}}})
    const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(g,3));e.setAttribute('normal',new T.Float32BufferAttribute(n,3));e.setAttribute('uv',new T.Float32BufferAttribute(u,2));e.setIndex(x)
    const m=new T.MeshStandardNodeMaterial({side:T.DoubleSide,roughness:.95,metalness:0}),p=positionWorld,free=uv().y.oneMinus(),wave=sin(seconds.mul(1.1).add(positionLocal.z.mul(3.1)).sub(free.mul(1.6))),blow=gustAt(vec3(1.4,8.3,12.8))
    m.positionNode=positionLocal.add(vec3(wave.mul(.6).add(.5).mul(blow).mul(free.mul(free)).mul(.055),0,wave.mul(free).mul(blow).mul(.006)))
    const weave=texture(noiseA,vec2(p.z,p.y).mul(1.9)).b.mul(.35).add(.8),hem=smoothstep(.02,.0,uv().y.sub(.16).abs().sub(.035))
    m.colorNode=blend(later?vec3(.13,.15,.15):vec3(.035,.075,.16),later?vec3(.26,.26,.22):vec3(.42,.42,.36),hem.mul(later?.25:.6)).mul(weave)
    const o=new T.Mesh(e,m);o.castShadow=false;o.receiveShadow=true;scene.add(o);K.rod(M.bamboo[0],1.44,8.585,11.2,1.44,8.585,14.62,.013,8,undefined,true)}
  if(now){ // where everybody walks the boards are paler and smoother
    const m=new T.MeshStandardNodeMaterial({transparent:true,depthWrite:false,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),q=positionWorld.xz,line=(ax,az,bx,bz,w)=>{const d=vec2(bx-ax,bz-az),t=q.sub(vec2(ax,az)).dot(d).div((bx-ax)**2+(bz-az)**2).clamp(0,1);return smoothstep(w,w*.15,q.sub(vec2(ax,az)).sub(d.mul(t)).length())}
    const n=texture(noiseA,vec2(q.x.mul(.31),q.y.mul(.9))),way=line(3.7,4.9,3.2,9,1).max(line(3.2,9,.9,12.6,1.05)).max(line(3.7,5.4,8.2,7.55,.9)).max(line(3.2,9.4,5.2,13,.8).mul(.7))
    m.colorNode=vec3(.27,.205,.135).mul(n.b.mul(.5).add(.7));m.roughnessNode=float(.38).add(n.r.mul(.25));m.opacityNode=way.mul(smoothstep(.2,.65,n.r.mul(.7).add(n.b.mul(.4)))).mul(.5)
    const s=new T.Shape([[1.6,-4.85],[8.8,-4.85],[8.8,-7.95],[7.55,-7.95],[7.55,-14.7],[-1.2,-14.7],[-1.2,-11.3],[1.6,-11.3]].map(a=>new T.Vector2(...a))),o=new T.Mesh(new T.ShapeGeometry(s),m);o.rotation.x=-Math.PI/2;o.position.y=6.404;o.receiveShadow=true;o.castShadow=false;scene.add(o)
    // Two quieter colours beside the amber of the bulbs: paler light over the counter, warm bounce from the mat.
    ctx.lamp(6.2,8.25,7.3,0xffe0bd,.45,{range:5});ctx.lamp(5.9,7.5,11,0xffcf9a,.35,{size:[1.6,1.6],range:4.5})
  }
}
const side0=S.southIn
