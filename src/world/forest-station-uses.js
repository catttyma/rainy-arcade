// OWNER: forest-built. What moves and what one uses: bell, signal, platform lantern, ticket stamp, wish tags, hanging lamps.
// Deeds: forest-ticket (the stamped ticket is still there in 2126), forest-tag (orchids around the tag), forest-lantern (ferns in the lantern).
import * as T from 'three/webgpu'
import {ball,box,mesh,paint,rod} from '../kit.js'
import {translate} from '../app/ui.js'
import {deeds} from '../deeds.js'
import {gust} from '../engine/wind.js'
import {lathe,surf,tube} from './props_lib.js'
import {drawText} from '../kit.js'
import {fern,leafy,pendulum} from './tea-props-kit.js'
import {bell as BELL,lamps as LAMPS,lever as LEVER,station as S} from './forest-plan.js'
import {rig,spring} from './forest-station-rig.js'
import {sources} from './forest-station-glow.js'
import {board} from './forest-station-room.js'
import {hash} from './tea-terrain-stone.js'
translate({'拉站鈴':'Ring the station bell','扳號誌桿':'Pull the signal lever','扳回號誌桿':'Put the lever back','推推號誌桿':'Lean on the lever','點月台提燈':'Light the platform lantern','捻暗提燈':'Turn the lantern down','輕推提燈':'Nudge the lantern','蓋車票':'Stamp a ticket','再蓋一次':'Stamp it again','掛許願牌':'Hang a wish tag','撥動許願牌':'Stir the wish tags'})
const SERIF='"DFKai-SB","BiauKai","KaiTi","Microsoft JhengHei",serif',TAU=Math.PI*2,V=[0,0,1],ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
export const SIGNAL={x:16.2,y:5.05,z:3.95}
const RACK={x0:4.05,x1:7.35,z:-17.7,y:[6.32,5.78]}

function lampBody(g,later,glowing=true){
  const e=paint(later?0x566253:0x23443c,.4),i=paint(later?0x5a3a28:0x2b2d2f,.5,.5),b=paint(0xffb566,.35,0,{glow:7}),p=paint(later?0x8d9684:0xe9dcc0,.25,0,{glow:.55})
  rod(g,i,0,0,0,0,-.12,0,.006,6);mesh(g,lathe([[.001,-.1],[.03,-.105],[.05,-.14],[.17,-.2],[.175,-.215],[.05,-.2],[.001,-.19]],22),e)
  mesh(g,lathe([[.055,-.2],[.082,-.25],[.085,-.31],[.06,-.37],[.035,-.38]],18),p);if(glowing)ball(g,b,0,-.29,0,.026,.042,.026)
  mesh(g,lathe([[.066,-.365],[.07,-.375],[.05,-.4],[.001,-.405]],18),i);for(let k=0;k<4;k++){const a=k*TAU/4+.4;tube(g,i,[[Math.cos(a)*.06,-.2,Math.sin(a)*.06],[Math.cos(a)*.095,-.28,Math.sin(a)*.095],[Math.cos(a)*.066,-.37,Math.sin(a)*.066]],.0035,8,4)}
}
export function uses(K,M,ctx){
  const {now,later,shared}=ctx,parts={},sound=(k,x,y,z,on)=>shared.audio?.use(k,{x,y,z,on}),tilt=(x,z)=>later?(hash(x*7,z*7,5)-.5)*.12:0,walker=()=>shared.walker
  // --- lamp posts of the platform ---
  LAMPS.forEach(([x,y,z],i)=>{
    const X=x-.42,t=tilt(x,z);K.plank(M.beam,[X,.6,z],[X+t,y+.62,z],.12,.12,V);K.plank(M.beam,[X+t-.12,y+.42,z],[x+.14+t,y+.42,z],.07,.09);K.plank(M.beam,[X+t*.8,y+.02,z],[x-.1+t,y+.4,z],.05,.06);K.rod(M.iron,x+t,y+.38,z,x+t,y+.3,z,.008,6);K.box(M.stone[1],X,.93,z,.24,.08,.24);ctx.obstacles.push([X-.07,z-.07,X+.07,z+.07,.9,3.6])
    parts['lamp'+i]={at:[x+t,y+.3,z],build:g=>lampBody(g,later),lit:now&&i?1:0}
    if(now&&i)ctx.lamp(x,y-.08,z,0xffb068,i===1?2.6:2.2,{range:11})
  })
  parts.room={at:[7.6,3.5,9.3],build:g=>{const c=paint(0x17181a,.7),e=paint(later?0x5c6a58:0xd6d0bd,.35),b=paint(0xffbd74,.4,0,{glow:7});rod(g,c,0,0,0,0,-.42,0,.005,5);mesh(g,lathe([[.03,-.4],[.05,-.43],[.21,-.52],[.215,-.535],[.05,-.45],[.001,-.44]],24),e);ball(g,b,0,-.5,0,.036,.05,.036)},lit:now?1:0}
  if(now)ctx.lamp(7.6,2.92,9.3,0xffb060,5.2,{range:11})
  // --- bell on its post ---
  {const {x,y,z}=BELL,X=x-.38;K.plank(M.beam,[X,.6,z],[X+tilt(x,z),y+.55,z],.12,.12,V);K.plank(M.beam,[X-.1,y+.34,z],[x+.2,y+.34,z],.08,.1);K.plank(M.beam,[X,y-.05,z],[x-.12,y+.3,z],.05,.06);ctx.obstacles.push([X-.07,z-.07,X+.07,z+.07,.9,3.4])
    parts.bell={at:[x,y+.28,z],build:g=>{const b=paint(later?0x5f7a68:0xb08a42,later?.7:.25,later?.2:.85),i=paint(0x2b2d2f,.5,.5);box(g,i,0,-.015,0,.05,.05,.03);mesh(g,lathe([[.001,-.05],[.05,-.055],[.075,-.085],[.085,-.16],[.105,-.215],[.138,-.255],[.142,-.27],[.128,-.268],[.09,-.2],[.07,-.09],[.001,-.07]],28),b);mesh(g,new T.TorusGeometry(.112,.004,6,28),b,0,-.222,0,Math.PI/2)}}
    parts.clapper={at:[x,y+.2,z],build:g=>{const i=paint(0x2b2d2f,.5,.5),r=paint(later?0x777059:0x9a8055,.95);rod(g,i,0,0,0,0,-.2,0,.006,6);ball(g,i,0,-.2,0,.026);tube(g,r,[[0,-.22,0],[.006,-.5,.004],[-.004,-.8,0],[0,-(later?.62:1.06),0]],.009,16,7);if(!later)ball(g,r,0,-1.07,0,.02,.034,.02)}}
  }
  // --- lever frame and signal ---
  {const {x,z}=LEVER;K.plank(M.beam,[x-.5,.96,z],[x+.5,.96,z],.34,.1);for(const s of [-.33,-.11,.11,.33])K.box(M.iron,x+s-.06,1.12,z,.018,.24,.26);K.plank(M.iron,[x-.42,1.23,z+.1],[x+.34,1.23,z+.1],.03,.03);ctx.obstacles.push([x-.5,z-.18,x+.5,z+.18,.9,1.9])
    const arm=(g,c)=>{const i=paint(later?0x6b4030:0xa8abab,.35,.85),k=paint(later?0x6b4032:c,.45);box(g,k,0,.32,0,.02,.72,.045);rod(g,i,0,.66,0,0,.98,0,.014,10);ball(g,i,0,.99,0,.019,.022,.019);box(g,i,0,.72,.04,.012,.2,.012);rod(g,i,0,.8,.02,0,.8,.055,.005,6)}
    parts.lever={at:[x,1.04,z],build:g=>arm(g,0x9c2a1c),turn:[.34,0,0]};parts.lever1={at:[x-.23,1.04,z],build:g=>arm(g,0x2a4a5c),turn:[.34,0,0]};parts.lever2={at:[x+.23,1.04,z],build:g=>arm(g,0xd6d0bd),turn:[later?-.1:.34,0,0]}
    const G=SIGNAL;K.trunk(M,[G.x+.16,-.4,G.z],[G.x+.16+(later?.22:0),G.y+.65,G.z],.1,{n:12,bark:false,r2:.075});K.lathe(M.black,G.x+.16+(later?.22:0),G.y+.64,G.z,[[.1,0],[.05,.05],[.02,.14],[.001,.2]],12)
    for(let i=0;i<13;i++)K.rod(M.iron,G.x+.16,.6+i*.32,G.z+.02,G.x+.16,.6+i*.32,G.z+(i%2?.24:-.2),.009,5)
    K.box(M.black,G.x+.13,G.y,G.z-.3,.13,.2,.16);K.lathe(M.black,G.x+.13,G.y+.1,G.z-.3,[[.07,0],[.03,.05],[.03,.08],[.001,.09]],10);K.tube(M.iron,[[x,1.0,z-.1],[x+1.2,.98,z-.4],[14,.9,3.2],[G.x,.5,G.z-.12],[G.x+.02,1.4,G.z-.12],[G.x+.02,G.y-.25,G.z-.12]],5,.005)
    parts.arm={at:[G.x,G.y,G.z],build:g=>{const r=paint(later?0x7a4a3a:0xa62a1a,.45),w=paint(later?0x9a9482:0xe4dcc6,.5),i=paint(0x1b1d20,.5,.3);box(g,r,-.02,0,.62,.018,.2,1.1);box(g,w,-.031,0,.93,.004,.2,.13);box(g,w,.0,0,.62,.018,.19,1.08);rod(g,i,-.05,0,0,.12,0,0,.03,12);box(g,i,-.01,.02,-.1,.014,.05,.24)
      for(const [y,z] of [[0,-.3],[.229,-.193]])mesh(g,new T.TorusGeometry(.082,.012,6,22),i,-.02,y,z,0,Math.PI/2)}}
    for(const [k,c,y,z] of [['red',0xff2a12,0,-.3],['green',0x1fd98a,.229,-.193]])parts[k]={at:[G.x,G.y,G.z],lit:0,build:g=>{const m=paint(later?0x59605a:c,.12,0,{glow:3.2});const o=ball(g,m,-.022,y,z,.012,.075,.075)}}
  }
  // --- stamp at the hatch: sill outside, a small press, the ticket ---
  const HX=(S.hatch.x0+S.hatch.x1)/2,HY=S.hatch.y0
  K.plank(M.bench,[S.hatch.x0-.1,HY-.03,6.84],[S.hatch.x1+.1,HY-.03,6.84],.34,.045);for(const s of [.02,1.08])K.plank(M.beam,[S.hatch.x0+s,HY-.3,6.96],[S.hatch.x0+s,HY-.06,6.72],.04,.05)
  K.rbox(M.black,HX+.12,HY+.012,6.84,.13,.035,.17);K.box(M.black,HX+.12,HY+.1,6.915,.05,.18,.03);for(let i=0;i<6;i++)K.rod(M.iron,S.hatch.x0+.09+i*.185,HY+.02,7.05,S.hatch.x0+.09+i*.185,S.hatch.y1-.02,7.05,.008,6)
  parts.press={at:[HX+.12,HY+.17,6.91],build:g=>{const i=paint(later?0x3a322a:0x15171a,.4,.4),b=paint(later?0x6b7355:0xb58a42,.3,.8),w=paint(0x6a3a22,.4);box(g,i,0,.005,-.07,.034,.03,.2);rod(g,b,0,0,-.075,0,-.07,-.075,.02,12);box(g,i,0,-.08,-.075,.06,.02,.06);rod(g,w,0,.02,-.165,0,.075,-.2,.014,9);ball(g,w,0,.085,-.205,.022)}}
  const ticket=(stamped)=>board(300,170,later?'#cbbd92':'#ead9a8',false,(c,w,h)=>{drawText(c,'霧杉驛',w*.36,38,34,'#5b2b20',{font:SERIF});drawText(c,'→ 一百年後',w*.42,84,34,'#2c2a24',{font:SERIF});drawText(c,'單程・憑票看螢火',w*.42,132,22,'#5b4a34');c.strokeStyle='#5b2b20';c.lineWidth=3;c.strokeRect(8,8,w-16,h-16);if(stamped){c.save();c.translate(w*.81,h*.52);c.rotate(-.22);c.strokeStyle=c.fillStyle='rgba(168,34,22,.85)';c.lineWidth=4;c.beginPath();c.arc(0,0,42,0,7);c.stroke();drawText(c,'2126',0,-9,24,'rgba(168,34,22,.9)');drawText(c,'可再來',0,17,19,'rgba(168,34,22,.9)');c.restore()}})
  const card=(m,k=1)=>g=>{const o=mesh(g,new T.PlaneGeometry(.105*k,.06*k),m,0,.003,0,-Math.PI/2,0,Math.PI);box(g,paint(later?0xa89a74:0xd9c48e,.9),0,.0005,0,.105*k,.002,.06*k)}
  if(now){parts.blank={at:[HX+.12,HY+.03,6.82],build:card(ticket(false))};parts.ticket={at:[HX-.22,HY-.005,6.8],build:card(ticket(true),1.35)}}
  else parts.ticket={at:[HX-.18,HY+.11,6.985],turn:[-1.45,0,.06],build:g=>{card(ticket(true),2.1)(g);const f=paint(0x6b7355,.5,.4);for(const s of [-1,1]){box(g,f,s*.118,.004,0,.016,.016,.15);box(g,f,0,.004,s*.07,.25,.016,.016)}}}
  // --- wish tags on two ropes beside the giant ---
  const R=RACK;for(const x of [R.x0,R.x1]){K.trunk(M,[x,4.6,R.z],[x+tilt(x,3),6.62,R.z],.065,{n:9});ctx.obstacles.push([x-.08,R.z-.08,x+.08,R.z+.08,4.8,6.6])}ctx.obstacles.push([R.x0,R.z-.06,R.x1,R.z+.06,4.8,6.5]);K.trunk(M,[R.x0-.25,6.6,R.z],[R.x1+.25,6.6,R.z],.05,{n:9,bark:false})
  const ropeY=(x,k)=>R.y[k]-Math.sin((x-R.x0)/(R.x1-R.x0)*Math.PI)*.09;for(const k of [0,1]){if(later&&k)continue;K.tube(M.rope,Array.from({length:9},(_,i)=>{const x=R.x0+(R.x1-R.x0)*i/8;return[x,ropeY(x,k),R.z]}),6,.011)}
  const words=['平安','早點回家','再看一次螢火','山還在就好','給一百年後','明年見'],woods=['#c79a63','#b98850','#d3b07c'],faces=words.map((w,i)=>board(96,250,later?'#8d866f':woods[i%3],later,(c,W,H)=>{const a=[...w],s=Math.min(44,190/a.length);c.fillStyle='#3a2a1c';c.beginPath();c.arc(W/2,20,7,0,7);c.fill();a.forEach((q,j)=>drawText(c,q,W/2,H/2+18+(j-(a.length-1)/2)*s*1.04,s,later?'#4b4636':'#2a1c12',{font:SERIF}))}))
  const tag=(i,m)=>g=>{const w=paint(later?0x7d7663:0xb98850,.85),c=paint(later?0x777059:[0xa8322a,0xd9cba8,0x3d5a4a][i%3],.9);box(g,w,0,-.2,0,.074,.19,.008);for(const s of [-1,1])mesh(g,new T.PlaneGeometry(.072,.186),m,0,-.2,s*.0046,0,s<0?Math.PI:0);tube(g,c,[[0,.012,.012],[.004,-.05,.008],[0,-.116,0]],.0026,6,4);tube(g,c,[[0,.012,-.012],[-.004,-.05,-.008],[0,-.116,0]],.0026,6,4)}
  const tags=[],N=later?6:22;for(let i=0;i<N;i++){const k=later?0:i%2,x=R.x0+.3+(R.x1-R.x0-.6)*((i+.5+(hash(i,1,7)-.5)*.6)/N);if(Math.abs(x-5.9)<.1&&!k)continue;tags.push({id:'tag'+i,x,y:ropeY(x,k),v:0,a:0,b:0,w:0,s:hash(i,2,7)*9});parts['tag'+i]={at:[x,ropeY(x,k),R.z],build:tag(i,faces[i%6])}}
  const mine={id:'mine',x:5.9,y:ropeY(5.9,0),v:0,a:0,b:0,w:0,s:2};tags.push(mine)
  parts.mine={at:[5.9,mine.y,R.z],build:tag(0,later?board(96,250,'#a5875a',false,(c,W,H)=>[...'明年見'].forEach((q,j)=>drawText(c,q,W/2,84+j*52,48,'#33261a',{font:SERIF}))):board(96,250,'#e0bd86',false,(c,W,H)=>[...'明年見'].forEach((q,j)=>drawText(c,q,W/2,84+j*52,48,'#2a1c12',{font:SERIF}))))}

  const r=rig(ctx,parts),hung=k=>deeds.has(k)
  // --- how they behave ---
  const hang=[['lamp0',.35,1,.2],['lamp1',.35,2.3,1],['lamp2',.35,3.9,1],['room',.5,5,.12]].map(([k,l,s,w])=>({p:r[k],s:pendulum(l,s,{wind:now?w:w*.7})}))
  const bell={x:0,v:0,goal:0},clap={x:0,v:0,goal:0},lever={x:.34,goal:.34},arm={x:later?.24:0,goal:later?.24:0},press={x:0,goal:0,t:-1},flame={x:0,goal:0};let go=false,set=-1
  ctx.use({id:'forest-bell',x:BELL.x,y:BELL.y-.5,z:BELL.z,r:.4,reach:2.5,label:'拉站鈴',act(){clap.v+=clap.v<0?-3.4:3.4;bell.v-=1.1;sound('bell',BELL.x,BELL.y,BELL.z)}})
  ctx.use({id:'forest-lever',x:LEVER.x,y:LEVER.y-.1,z:LEVER.z,r:.35,reach:2.2,label:()=>later?'推推號誌桿':go?'扳回號誌桿':'扳號誌桿',act(){sound('lever',LEVER.x,LEVER.y,LEVER.z,!go);if(later){lever.v=(lever.v||0)-1.6;arm.v=(arm.v||0)+.5;return}go=!go;lever.goal=go?-.42:.34;set=0}})
  ctx.use({id:'forest-lantern',x:LAMPS[0][0],y:LAMPS[0][1]-.02,z:LAMPS[0][2],r:.3,reach:2.6,label:()=>later?'輕推提燈':flame.goal?'捻暗提燈':'點月台提燈',act(){const w=walker(),dx=LAMPS[0][0]-(w?.x??-7),dz=LAMPS[0][2]-(w?.z??5),d=Math.hypot(dx,dz)||1;hang[0].s.push(dx/d*(later?1:.3),dz/d*(later?1:.3),.4);if(later){sound('lantern',...LAMPS[0],false);return}flame.goal=flame.goal?0:1;if(flame.goal){deeds.set('forest-lantern');sound('match',...LAMPS[0])}else sound('lantern',...LAMPS[0],false)}})
  if(now)ctx.use({id:'forest-ticket',x:HX,y:HY+.12,z:6.84,r:.3,reach:2.1,label:()=>hung('forest-ticket')?'再蓋一次':'蓋車票',act(){if(press.t>=0&&press.t<.5)return;press.t=0;press.done=false}})
  ctx.use({id:'forest-tag',x:5.9,y:6.05,z:R.z,r:.55,reach:2.7,label:()=>now&&!hung('forest-tag')?'掛許願牌':'撥動許願牌',act(){if(now&&!hung('forest-tag')){deeds.set('forest-tag');mine.v=2.2;mine.show=0}for(const t of tags){const d=Math.abs(t.x-5.9);if(d<1.3)t.v+=(1.3-d)*1.9}sound('tag',5.9,6.1,R.z)}})
  // 2126: what the deeds became.
  let bloom,nest;if(later){
    bloom=new T.Group();bloom.position.set(5.9,mine.y+.03,R.z);ctx.scene.add(bloom);leafy(ctx,fern(83,{n:13,len:.34,droop:1.9,up:.8,flowers:15,spread:.05}),bloom);for(const [x,s] of [[-.5,84],[.55,85]])leafy(ctx,fern(s,{n:7,len:.22,droop:1.7,up:.9,flowers:8,spread:.03}),bloom,x,.02)
    nest=new T.Group();nest.position.set(LAMPS[0][0],LAMPS[0][1]-.02,LAMPS[0][2]);ctx.scene.add(nest);leafy(ctx,fern(86,{n:11,len:.36,droop:2,up:1,flowers:7,spread:.05}),nest)
  }
  const show=()=>{const t=hung('forest-tag'),k=hung('forest-ticket');r.mine.hide(!t);r.ticket.hide(!k||now&&!k);if(bloom){bloom.visible=t;nest.visible=hung('forest-lantern')}};show();deeds.on(show)
  if(now&&hung('forest-lantern'))flame.x=flame.goal=1
  const L=sources[0].color(0xffa04c,9),Q=sources[1];let shown=-9
  ctx.update((t,dt)=>{
    if(!(dt>0))return;dt=Math.min(dt,.05);const w=walker()
    hang.forEach((h,i)=>{const a=h.p.at;h.s.step(dt,t,a[0],a[1]-.3,a[2],w);h.p.turn(-h.s.az,h.s.tw,h.s.ax)})
    // Bell: the rope swings the clapper, the bell answers.
    spring(clap,dt,38,1.5);spring(bell,dt,30,1.1);if(Math.abs(clap.x)>.42){clap.x=Math.sign(clap.x)*.42;clap.v*=-.45;bell.v+=Math.sign(clap.x)*.25}
    const b=.05*(gust(t,BELL.x,BELL.z)-.22);r.bell.turn(0,0,bell.x*.8);r.clapper.turn(b,0,clap.x*.75+b)
    // Lever first, then the wire, then the arm out there; the lens passes before the lamp.
    if(set>=0&&(set+=dt)>.35){arm.goal=go?-.87:0;set=-1}
    spring(lever,dt,later?30:46,later?5:9);if(later){lever.x=Math.max(.2,lever.x)}r.lever.turn(lever.x);spring(arm,dt,16,3.2);r.arm.turn(arm.x);r.red.turn(arm.x);r.green.turn(arm.x)
    if(now){
      const k=ease(-arm.x/.87),a=ease(1-Math.min(1,k*2.6)),g=ease((k-.62)/.38);r.red.lit=a;r.green.lit=g;if(Math.abs(k-shown)>.002){shown=k;Q.set(SIGNAL.x-.2,SIGNAL.y,SIGNAL.z-.3,.02+1.7*Math.max(a,g)).color(g>a?0x2fe39a:0xff3418,9)}
      flame.x+=(flame.goal-flame.x)*(1-Math.exp(-dt*(flame.goal?1.5:3)));const f=flame.x<.004?0:ease(flame.x);r.lamp0.lit=f;const s=hang[0].s;L.set(LAMPS[0][0]+Math.sin(s.ax)*.35,LAMPS[0][1]-.02,LAMPS[0][2]+Math.sin(s.az)*.35,f*9)
      if(press.t>=0){press.t+=dt;press.goal=press.t<.32?.34:0;if(press.t>.24&&!press.done){press.done=true;sound('stamp',HX,HY,6.84);deeds.set('forest-ticket');press.slide=0}if(press.t>1.1)press.t=-1}
      spring(press,dt,press.goal?190:70,press.goal?20:12);r.press.turn(-press.x);if(press.slide<1){press.slide=Math.min(1,press.slide+dt*1.4);const e=ease(press.slide);r.ticket.move(HX+.12-.34*e,HY-.004+.03*Math.sin(e*Math.PI),6.82-.02*e).turn(0,-.25*e,0)}
    }
    for(const q of tags){const g=gust(t,q.x*3,R.z),near=w&&Math.abs(w.y-4.8)<1&&Math.hypot(w.x-q.x,w.z-R.z)<.9?1:0
      q.v+=((g-.22)*2.4*(.7+.3*Math.sin(t*1.3+q.s))+near*(w.vz*1.6)-q.a*34-q.v*1.7)*dt;q.a+=q.v*dt;q.b+=(((g-.2)*.5*Math.sin(t*.9+q.s*2)+near*w.vx*.35)-q.b)*dt*3;r[q.id].turn(q.a,q.b*1.4+Math.sin(q.s)*.25,q.b*.5)}
  })
}
