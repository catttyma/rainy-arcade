// Shops: fills the 36 lots of 榕蔭街 with rooms, signs and their light. See shopsRooms / shopsSigns / shopsGoods.
import * as T from 'three/webgpu'
import {paint,glass as pane,random} from '../kit.js'
import {Builder,drawn,text,circle,KAI} from './shopsKit.js'
import {makeGoods,makePrints} from './shopsGoods.js'
import {shops,tenants,tall,wide,hangFace,ageing,signSheets,fit,boxSign,dynamics,neonText} from './shopsSigns.js'
import {rooms} from './shopsRooms.js'

const dusty=new T.Color(0x67634f),tint=new T.Color()
// Paint that ages: in 2126 lamps are dead, colours fade into dust and polish is gone.
const palette=later=>(c,rough=.6,metal=0,glow=0,finish='plain')=>{
  if(!later)return paint(c,rough,metal,{glow,finish})
  tint.set(c).lerp(dusty,glow?.55:.42).multiplyScalar(.82);return paint(tint.getHex(),Math.min(1,Math.max(.62,rough+.2)),metal*.35,{finish})
}
const avg=o=>{ // colour a lightbox throws on the street: mostly background, tinted by lettering
  const c=new T.Color(o.b).lerp(new T.Color(o.l==='night'?o.a:o.f),o.l==='night'?.5:.22),m=Math.max(c.r,c.g,c.b);return c.multiplyScalar(1/m).getHex()}

export async function build(ctx){
  const {later}=ctx,M=palette(later),b=new Builder(),g=makeGoods(later),p=makePrints(later),sheets=signSheets(later),dyn=dynamics(ctx,later)
  const glass=op=>later?pane(0xa9b59a,Math.min(.4,op+.16)):pane(0xbfd6d8,op)
  const W=new T.Vector3(),D3=new T.Vector3()
  const dang=fit(sheets,'dang',128,128,(c,w)=>{c.fillStyle='#c4120f';c.fillRect(0,0,w,w);circle(c,'#fff',64,64,60);circle(c,'#c4120f',64,64,54);text(c,'當',64,64,84,'#fff',{f:KAI})})
  // Draw all sign faces first, tallest first, so that they pack tightly.
  // Closed shops keep their box signs switched off; in 2126 every face is aged over the clean artwork.
  const face=(f,o,seed)=>{const d=(c,w,h)=>{f(c,w,h,o,seed,false);if(o.off&&!later){c.fillStyle='#07090fc4';c.fillRect(0,0,w,h)}};d.once=o.off;if(later)d.age=(c,w,h)=>ageing(c,w,h,seed);return d}
  const every=['E','W'].flatMap(q=>shops[q].map((o,i)=>({o,i,s:q==='E'?1:-1,near:i>=9&&i<=14,seed:i*31+(q==='E'?7:501)})))
  for(const {o,i,s,near,seed} of every)if(near&&!dying(s,i))fit(sheets,'v'+s+i,176,704,face(tall,o,seed))
  for(const {o,i,s,near,seed} of every)if(near)fit(sheets,'h'+s+i,192,78,face(hangFace,o,seed+3))
  tenants.forEach((q,id)=>fit(sheets,'t'+id,104,416,face(tall,q,id+90)))
  for(const {o,i,s,near,seed} of every)if(!near&&!dying(s,i))fit(sheets,'v'+s+i,104,416,face(tall,o,seed))
  for(const n of[true,false])for(const {o,i,s,near,seed} of every)if(near===n)fit(sheets,'f'+(s>0?'E':'W')+i,n?640:384,n?128:76,face(wide,o,seed))
  await new Promise(q=>setTimeout(q))
  dyn.messages([[['晴安藥房　處方箋調劑中','#35ff6a'],['維他命第二件五折','#ffb020'],['歡迎量血壓','#ff4030']],[['歡迎光臨榕蔭街','#ff4030'],['本日有雨　小心地滑','#ffb020'],['末班車 23:48','#35ff6a']],[['當','#ff4030'],['汽機車・黃金・名錶','#ffb020'],['免留車　當日撥款','#ff4030']],[['夜鶯ＫＴＶ','#ff60d0'],['平日歡唱每人 199 起','#40e0ff'],['生日壽星免費','#ffe040']]])

  for(const side of ['E','W'])for(let i=0;i<18;i++){
    const o=shops[side][i],s=side==='E'?1:-1,zc=-42.5+5*i,near=i>=9&&i<=14,seed=i*31+(s>0?7:501),r=random(seed),d=random(seed+9000)
    const m=new T.Matrix4().makeRotationY(-s*Math.PI/2).setPosition(s*7.5,0,zc);b.m=m;b.q=near?1:.62
    const world=(x,y,z)=>W.set(x,y,z).applyMatrix4(m)
    const S={b,M,g,p,o,i,s,near,later,r,d,dyn,glass,dang,
      lamp(x,y,z,color,power,q={}){if(later)return;const w=world(x,y,z),n=q.dir&&D3.set(...q.dir).transformDirection(m).toArray();ctx.lamp(w.x,w.y,w.z,color,power,{...q,...(n?{dir:n}:{})})},
      solid(x,y,z,w,h,dd){const v=world(x,y,z);ctx.solid(v.x,v.y,v.z,dd,h,w)},
      block(x,z,w,dd){const v=world(x,0,z);ctx.block(v.x,v.z,dd,w)}}
    S.fas=fit(sheets,'f'+side+i)
    if(later&&o.r!=='shut'){const w=world(0,2,.3);ctx.lamp(w.x,w.y,w.z,0xcfe2cc,.55,{dir:[s*.97,-.25,0],size:[4,1.6],range:5})} // sky bounced off the water
    rooms[o.r](S);signs(S,sheets,seed)
    b.flush(ctx.root)
    if(i%6===5)await new Promise(q=>setTimeout(q))
  }
  b.m=new T.Matrix4();dyn.finish()
  if(later)drawn.clear()
}

// Lots whose projecting sign has a failing ballast
const dying=(s,i)=>s>0?i===6||i===11:i===8||i===14

function signs(S,sheets,seed){
  const {b,M,o,i,s,later,r,d,dyn,near,p}=S,dark=o.off,fr=[0xb8bcb8,0x4a4d50,0xd9d4c6,0x7a2a22][seed%4]
  // header over the shopfront, seen from inside the arcade
  if(o.r!=='shut'){const w=3.3,h=.62;b.box(M(o.b,.5),0,3.08,.06,4.72,.68,.1);b.box(M(fr,.4,.5),0,3.08,.1,w+.08,h+.05,.06);b.quad(S.fas,0,3.08,.135,w,h);for(const u of[-1,1]){b.box(M(o.a,.5),u*2.02,3.08,.112,.62,.58,.01);for(const v of[-.2,.2])b.cyl(M(0x8a8f90,.3,.8),u*2.28,3.08+v,.11,u*2.28,3.08+v,.125,.012,6)}
    S.lamp(0,3.0,.4,avg(o),.55,{dir:[0,-.6,.8],size:[3.2,.5],range:5.5})}
  // enamel house number beside the shopfront
  b.quad(p.plate(o.no),2.42,2.02,.02,.17,.092)
  // fascia over the arcade, facing the road
  const fall=later?d():1,fy=4.08,ft=later&&fall<.5?(d()-.5)*.24:0
  if(!(later&&fall<.16)){b.at(0,fy,3.5,0,()=>{const w=4.62,h=.92;b.box(M(0x5b5f60,.5,.5),0,0,.11,w,h,.2);b.box(M(fr,.38,.5),0,h/2-.02,.2,w+.04,.045,.09);b.box(M(fr,.38,.5),0,-h/2+.02,.2,w+.04,.045,.09);for(const u of[-1,1])b.box(M(fr,.38,.5),u*(w/2),0,.2,.045,h,.09);b.quad(S.fas,0,0,.222,w-.04,h-.05)
      if(near)for(let k=0;k<6;k++)for(const v of[-1,1])b.cyl(M(0x7d8383,.3,.8),-2.2+k*.88,v*(h/2-.02),.245,-2.2+k*.88,v*(h/2-.02),.252,.011,6)},0,ft)
    if(!dark)S.lamp(0,fy,3.95,avg(o),.95,{dir:[0,-.25,.97],size:[4.4,.8],range:9})}
  // projecting box sign of the shop itself
  const flick=dying(s,i)
  const own=flick?dyn.sheet.cell(128,512,(c,w,h)=>tall(c,w,h,o,seed,later)):fit(sheets,'v'+s+i)
  const side=(i+(s>0?0:1))%2?1:-1,h=near?3.1+r()*.5:2.5+r()*1.3,x=side*(1.05+r()*.75),z0=3.86+r()*.12,y=4.95+h/2+r()*1.4
  const down=later&&d()<.2
  if(!down){projected(S,own,flick,x,y,z0,h,{t:.24,frame:fr,tilt:later?(d()-.5)*(d()<.35?.55:.1):0},i*.37)
    if(!dark||flick)S.lamp(x,y-h*.2,z0+h*own.asp/2+.1,avg(o),flick?.5:1.05,{size:[h*own.asp,h],range:10})}
  else if(!flick)b.at(x,.16,3.86+r()*.5,.5+d()*.6,()=>{b.box(M(fr,.5,.4),0,0,0,h*own.asp,.2,h);b.quad(own,0,.104,0,h*own.asp-.06,h-.06,-Math.PI/2)},.05,.08)
  // tenants of the floors above, further out and higher so that the signs stagger
  const n=r()<.62?2:1;for(let k=0;k<n;k++){const id=(i*5+k*7+(s>0?0:3))%12,q=tenants[id],cell=fit(sheets,'t'+id),hh=1.7+r()*1.1,xx=-side*(.5+r()*1.5)+(k?side*1.1:0),yy=Math.min(12-hh/2,6.2+k*2.7+r()*1.5+hh/2),zz=3.8+r()*.75-(k?.0:.0)
    if(later&&d()<.25)continue
    projected(S,cell,false,xx,yy,Math.min(zz,5.08-hh*cell.asp),hh,{t:.18,frame:[0x8b9090,0xd0ccc0,0x3a3d40][(i+k)%3],tilt:later?(d()-.5)*.2:0},0)
    if((i+k)%3)S.lamp(xx,yy,zz+.6,avg(q),.6,{size:[hh*.25,hh],range:9})}
  // hanging sign across the arcade
  const hx=side*-1.45,hw=near?1.34:1.2,hh=near?.54:.24
  const hc=near?fit(sheets,'h'+s+i):S.fas,W=near?hw:1.2,H=W/hc.asp
  if(!(later&&d()<.35)){const t=later?(d()-.5)*.5:0,cy=2.42+H/2+.1;b.at(hx,cy,1.75,0,()=>{b.box(M(fr,.4,.5),0,0,0,.13,H+.05,W+.05);for(const u of[-1,1]){b.quad(hc,u*.067,0,0,W,H,0,u*Math.PI/2);b.cyl(M(0x8a8f90,.35,.7),0,H/2,u*W*.36,0,3.5-cy,u*W*.36,.009,6);b.box(M(0x8a8f90,.4,.6),0,3.49-cy,u*W*.36,.08,.015,.08)}b.cyl(M(0x17181a,.7),.02,H/2,W*.36+.03,.02,3.5-cy,W*.36+.03,.005,4)},t)
    if(!dark)S.lamp(hx,cy,1.75,avg(o),.42,{size:[W,H],range:5})}
  // narrow box on the column face
  if(i%3!==1&&o.r!=='shut'){const cc=flick?S.fas:own;if(!flick){const q=1.35,u=2.5-.225;b.box(M(fr,.4,.4),u-.035,1.72,3.2,.06,q+.05,q*cc.asp+.05);b.quad(cc,u-.067,1.72,3.2,q*cc.asp,q,0,-Math.PI/2);if(!dark)S.lamp(u-.25,1.7,3.2,avg(o),.22,{range:3.5})}}
  extras(S)
}
function projected(S,cell,flick,x,y,z,h,q,phase){
  if(!flick)return boxSign(S,cell,x,y,z,h,q)
  const face={asp:cell.asp,mat:S.M(0x55524a,.5)};boxSign(S,face,x,y,z,h,q);const F=S.dyn.flick;F.m=S.b.m;F.fx=[phase,2];const w=h*cell.asp
  for(const u of[-1,1])F.quad(cell,x+u*(q.t/2-.004),y,z+w/2,w-.05,h-.05,0,u*Math.PI/2)
}
function led(S,row,x,y,z,w,h,ry,speed=26){const {b,M,dyn}=S;b.at(x,y,z,ry,()=>{b.box(M(0x15171a,.5,.3),0,0,-.05,w+.08,h+.08,.1);b.box(M(0x3a3e42,.4,.5),0,h/2+.045,.005,w+.1,.02,.03);b.box(M(0x3a3e42,.4,.5),0,-h/2-.045,.005,w+.1,.02,.03)
  const L=dyn.led;L.m=b.m;L.fx=[row,speed];L.quad({mat:'led',u0:0,u1:Math.round(24*w/h),v0:0,v1:1},0,0,.004,w,h)})}
// Showpieces that belong to one trade
function extras(S){
  const {o,i,s,b,M,dyn}=S,N=dyn.neon,C=c=>dyn.color(c),on=f=>{N.m=S.b.m;f();N.fx=[0,0]}
  if(o.r==='pharm')led(S,0,0,3.42,3.62,4.4,.2,0)
  if(o.r==='pawn')led(S,2,0,3.42,3.62,4.4,.2,0,22)
  if(o.r==='ktv'){led(S,3,0,3.42,3.62,4.4,.2,0,30);on(()=>{ // tall neon: letters stacked down the facade, star chase
      for(const [k,q] of['K','T','V'].entries()){N.fx=[k*.33,3];neonText(N,q,-.42,7.4-k*1.15,3.72,.95,C([0xff3fb8,0x3fe6ff,0xffe23f][k]),.022)}for(let k=0;k<24;k++){const v=k/24*4,y=v<1?[-.75+v*1.3,8.65]:v<2?[.55,8.65-(v-1)*3.9]:v<3?[.55-(v-2)*1.3,4.75]:[-.75,4.75+(v-3)*3.9],w=(k+.75)/24*4,q=w<1?[-.75+w*1.3,8.65]:w<2?[.55,8.65-(w-1)*3.9]:w<3?[.55-(w-2)*1.3,4.75]:[-.75,4.75+(w-3)*3.9];if(Math.floor(v)!==Math.floor(w-.001))q[0]=y[0],q[1]=y[1]+.001;N.fx=[k/6,1];N.cyl(C(0xff5fd0),y[0],y[1],3.7,q[0],q[1],3.7,.014,6)}});b.box(M(0x170d22,.6),-.1,6.7,3.58,1.6,4.2,.1);S.lamp(-.1,6.7,4.1,0xff4fc0,1.3,{size:[1.3,3.9],range:11})}
  if(i===13&&s<0)led(S,1,0,3.42,3.62,4.4,.2,0,24)
  if(o.r==='noodle')on(()=>{const x=-1.75,y=3.0,z=3.78,c=C(0xff5a2a),w=C(0xffe0a0);N.fx=[.2,0];const a=[];for(let k=0;k<=14;k++){const g=Math.PI+k/14*Math.PI;a.push([x+.3*Math.cos(g),y+3.0+.3*Math.sin(g),z])}N.wire(c,[...a,a[0]],.013);for(const k of[-.12,0,.12]){const q=[];for(let j=0;j<=8;j++)q.push([x+k+.03*Math.sin(j*1.5),y+3.06+j*.035,z]);N.fx=[k+.2,1];N.wire(w,q,.009)}})
  if(o.r==='tea'&&!o.v)on(()=>{N.fx=[0,0];neonText(N,'茶',-.35,5.3,3.6,.8,C(0x4dffc0),.017)})
  if(o.r==='fruit'&&o.l==='block')on(()=>{N.fx=[.6,2];neonText(N,'冰',.2,5.4,3.6,.7,C(0x5fd0ff),.016)})
  if(o.r==='conv')on(()=>{N.fx=[0,0];neonText(N,'24H',.7,5.1,3.6,.55,C(0xff8a2e),.018);neonText(N,'OPEN',-2.15,2.36,.12,.17,C(0xff4040),.008)})
  if(o.r==='tea'&&!o.v)S.lamp(0,5.7,4,0x4dffc0,.5,{range:6})
}
