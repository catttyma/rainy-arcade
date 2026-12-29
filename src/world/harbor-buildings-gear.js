// Working gear of the quay: crane with its winch, fog bell, lamp posts, drying racks, heaps of net, pots, coiled rope.
import * as T from 'three/webgpu'
import {box,group,mesh,paint,random,rod,ball,tube} from '../kit.js'
import {bell as B,crane as C,lamps} from './harbor-plan.js'
import {hash} from './tea-terrain-stone.js'
import {TAU,lathe} from './props_lib.js'
import {clamp,fuse,holder,part,pendulum} from './tea-props-kit.js'
import {hangNet,heap} from './harbor-buildings-nets.js'
import {squids} from './harbor-buildings-squid.js'

export function gear(K,ctx,M){lampPosts(K,ctx,M);crane(K,ctx,M);fogBell(K,ctx,M);yard(K,ctx,M);squids(K,ctx,M)}

function lampPosts(K,ctx,M){
  const {now,later}=ctx,floor=[1.6,1.6,1.6,4],arm=[[.7,.55],[-.6,-.75],[-.55,.55],[.8,.35]],tops=[]
  lamps.forEach(([x,y,z],i)=>{
    const f=floor[i],[ax,az]=arm[i],bx=x-ax,bz=z-az,t=later?[.09,-.13,.16,-.07][i]:.01,h=y+.75,X=v=>bx+(v-f)*t,Z=v=>bz+(v-f)*t*.6
    K.rod(M.wood,X(f-.3),f-.3,Z(f-.3),X(h),h,Z(h),.085,9,.062,true);K.rod(M.iron,X(f+.02),f+.0,Z(f),X(f+.3),f+.3,Z(f+.3),.1,10);ctx.obstacles.push([bx-.1,bz-.1,bx+.1,bz+.1,f,y]);tops.push([X(h-.14),h-.14,Z(h-.14)])
    const e=[X(y)+ax,y-(later?.12:0),Z(y)+az];K.tube(M.iron,[[X(y-.3),y-.3,Z(y-.3)],[X(y)+ax*.3,y+.2,Z(y)+az*.3],[X(y)+ax*.75,y+.33,Z(y)+az*.75],[e[0],e[1]+.24,e[2]],[e[0],e[1]+.12,e[2]]],7,.017);K.rod(M.iron,X(y-.1),y-.1,Z(y-.1),X(y)+ax*.5,y+.29,Z(y)+az*.5,.009,5)
    if(later&&i===2)return
    K.lathe(M.enamel,...e,[[.22,-.02],[.21,.02],[.1,.1],[.055,.16],[.001,.17]],18);K.surf(paint(0xe6dcc4,.5),18,2,(u,v)=>{const q=u*TAU,r=[.215,.1,.001][Math.round(v*2)];return[e[0]+Math.cos(q)*r,e[1]+[-.018,.085,.1][Math.round(v*2)],e[2]+Math.sin(q)*r]})
    K.ball(now?M.bulb:M.deadBulb,e[0],e[1]-.005,e[2],.05,.066,.05,10,7);if(now)ctx.lamp(e[0],e[1]-.12,e[2],0xffbd80,[4.4,3.6,3,3][i],{dir:[0,-1,0],range:14})
  })
  // The line between them.
  for(const [x,y,z] of tops)for(const s of [-1,1]){K.rod(M.wood,x-.3,y,z,x+.3,y,z,.03,6);K.rod(paint(0xe0dac8,.35),x+s*.26,y+.03,z,x+s*.26,y+.12,z,.022,7)}
  if(now){const sag=(a,b,s)=>Array.from({length:11},(_,k)=>{k/=10;return a.map((v,i)=>v+(b[i]-v)*k-(i===1?Math.sin(k*Math.PI)*s:0))});for(const s of [-.26,.26]){const p=q=>[q[0]+s,q[1]+.12,q[2]];K.tube(M.rubber,sag(p(tops[0]),p(tops[1]),.5),4,.015);K.tube(M.rubber,sag(p(tops[1]),p(tops[2]),.4),4,.015);K.tube(M.rubber,sag(p(tops[0]),p(tops[3]),.35),4,.015)}}
}

// A post crane of timber and iron. The winch at its foot has weight: every pull adds way, the ratchet holds what was lifted.
function crane(K,ctx,M){
  const {now,later,shared}=ctx,{x,y,z}=C,yaw=later?.5:.32,cs=Math.cos(yaw),sn=Math.sin(yaw),R=3.0,H=later?3.35:4.6,tip=[x+cs*R,y+H,z+sn*R],timber=M.wood,drumY=y+.92,back=[x-cs*.34,0,z-sn*.34]
  K.lathe(M.kerb[0],x,y-.02,z,[[.55,0],[.55,.12],[.48,.17],[.0,.17]],20);K.rod(timber,x,y,z,x,y+4.2,z,.13,12,.105,true);for(const h of [.3,1.55,3.0,4.1])K.rod(M.iron,x,y+h-.035,z,x,y+h+.035,z,.142,14)
  K.rod(timber,x+cs*.1,y+1.5,z+sn*.1,...tip,.085,10,.06,true);K.rod(timber,x+cs*.1,y+.5,z+sn*.1,x+cs*.72,y+1.86+(later?-.25:0),z+sn*.72,.05,8)
  const m=[x,y+4.15,z];if(!later)for(const s of [-1,1])K.rod(M.iron,m[0]-sn*s*.05,m[1],m[2]+cs*s*.05,tip[0]-sn*s*.03,tip[1],tip[2]+cs*s*.03,.011,5)
  for(const s of [-1,1])K.rod(M.iron,m[0],m[1]-.05,m[2],x-cs*1.5+sn*s*.9,y+.03,z-sn*1.5-cs*s*.9,.009,5) // stays
  ctx.obstacles.push([x-.3,z-.3,x+.3,z+.3,y,y+4])
  for(const s of [-1,1])K.rbox(M.iron,back[0]-sn*s*.27,drumY-.05,back[2]+cs*s*.27,.3,.62,.03,0,-yaw,0)
  // A storm lantern on the mast, for whoever turns the winch after dark.
  if(now){const l=[x-cs*.34,y+2.62,z-sn*.34];K.rod(M.iron,x,l[1]+.3,z,l[0],l[1]+.3,l[2],.012,6);K.rod(M.iron,l[0],l[1]+.3,l[2],l[0],l[1]+.16,l[2],.005,5);K.lathe(M.iron,...l,[[.075,.1],[.05,.14],[.02,.17],[.001,.175]],14);K.lathe(M.iron,...l,[[.001,-.13],[.075,-.13],[.075,-.09],[.05,-.08]],14);K.ball(M.bulb,l[0],l[1],l[2],.036,.06,.036,10,7);for(let i=0;i<4;i++){const q=i*TAU/4;K.rod(M.iron,l[0]+Math.cos(q)*.066,l[1]-.1,l[2]+Math.sin(q)*.066,l[0]+Math.cos(q)*.066,l[1]+.11,l[2]+Math.sin(q)*.066,.005,4)}ctx.lamp(l[0]-cs*.1,l[1]-.05,l[2]-sn*.1,0xffb066,1.5,{range:8})}
  // Hook with its load: two fish crates in a rope sling, over the water.
  const steel=paint(later?0x6a4632:0x454b4c,.5,.6),rope=paint(later?0x8a8370:0x9a8659,.95),blue=paint(later?0x7f8f90:0x2d6f92,.6),pull=holder(ctx,...tip),pulley=part(ctx,fuse(o=>{mesh(o,new T.TorusGeometry(.09,.02,7,22),steel);rod(o,steel,0,0,-.04,0,0,.04,.018,8);box(o,steel,0,.05,0,.05,.22,.09)}),pull);pulley.rotation.y=-yaw
  const load=holder(ctx,...tip),line=part(ctx,new T.CylinderGeometry(.009,.009,1,6).translate(0,-.5,0),load,0,0,0,{cast:false});{const g=line.geometry,n=g.attributes.position.count,c=new Float32Array(n*3).fill(.05),p=new Float32Array(n*4);for(let i=0;i<n;i++)p[i*4]=.7;g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('pbr',new T.BufferAttribute(p,4))}
  const cargo=part(ctx,fuse(o=>{
    ball(o,steel,0,-.02,0,.05,.075,.05);tube(o,steel,[[0,-.08,0],[.0,-.16,0],[.055,-.22,0],[.04,-.3,0],[-.03,-.31,0],[-.06,-.25,0]],.014,14,7);if(later)return
    for(const a of [-1,1])for(const b of [-1,1])tube(o,rope,[[0,-.27,0],[a*.12,-.55,b*.1],[a*.31,-.86,b*.21],[a*.32,-1.36,b*.22],[a*.1,-1.4,b*.05]],.011,14,5)
    for(let k=0;k<2;k++){const h=-1.36+k*.25;for(const s of [-1,1]){box(o,blue,0,h+.12,s*.2,.6,.2,.02);box(o,blue,s*.3,h+.12,0,.02,.2,.4);box(o,blue,0,h+.215,s*.21,.63,.03,.035)}box(o,blue,0,h+.03,0,.58,.02,.4);for(let i=0;i<9;i++)ball(o,paint([0xa9b3b4,0x8d9a9d,0xc3c8c4][i%3],.25,.4),-.24+hash(i,k,3)*.48,h+.12+hash(i,k,4)*.05,-.14+hash(i,k,5)*.28,.1,.025,.03)}
  }),load),sw=pendulum(2,4,{wind:1.4,drag:.35})
  // Drum and cranks.
  const g=holder(ctx,back[0],drumY,back[2],-yaw+Math.PI/2),drum=part(ctx,fuse(o=>{const h=mesh(o,new T.CylinderGeometry(.1,.1,.46,18),steel,0,0,0,0,0,Math.PI/2);void h;for(let i=0;i<13;i++)mesh(o,new T.TorusGeometry(.112,.011,5,20),rope,-.17+i*.027,0,0,0,Math.PI/2,0);for(const s of [-1,1]){mesh(o,new T.CylinderGeometry(.19,.19,.022,24),steel,s*.22,0,0,0,0,Math.PI/2);rod(o,steel,s*.22,0,0,s*.4,0,0,.016,8);box(o,steel,s*.4,s*.17,0,.02,.36,.04);rod(o,rope,s*.4,s*.33,0,s*.6,s*.33,0,.021,9)}for(let i=0;i<16;i++){const a=i/16*TAU;box(o,steel,.22,Math.cos(a)*.2,Math.sin(a)*.2,.022,.035,.03,-a,0,0)}}),g)
  const s={v:0,len:later?1.5:3.1,a:0,said:9,lost:0},lo=later?1.35:1.1,hi=later?1.6:3.6
  ctx.use({id:'winch',x:back[0],y:drumY,z:back[2],r:.42,reach:2.2,label:'轉動絞盤',act(){s.v=Math.min(now?7:2.4,s.v+(now?3:1.3));if(s.said>.55){s.said=0;shared.audio?.use('winch',{x:back[0],y:drumY,z:back[2],on:true})}}})
  ctx.update((t,dt)=>{
    s.said+=dt;s.v*=Math.exp(-1.15*dt);if(s.v<.05)s.v=0
    // At the top the pawl slips and the load runs down again under the brake.
    if(s.len<=lo&&s.v)s.lost=1;if(s.lost){s.v=0;s.len+=dt*.55*Math.min(1,(hi-s.len)*2+.05);s.a-=dt*4.2*Math.min(1,(hi-s.len)*2+.05);if(s.len>hi-.12)s.lost=0}
    const d=s.v*dt;s.a+=d;s.len=Math.max(lo,s.len-d*.045);drum.rotation.x=s.a;pulley.rotation.z=s.a*.6
    sw.step(dt,t,tip[0],tip[1]-s.len,tip[2],shared.walker);if(s.v)sw.vx+=Math.sin(s.a)*dt*.05;sw.pose(load);line.scale.y=s.len;cargo.position.y=-s.len
  })
}

// Fog bell in a timber frame at the end of the pier.
function fogBell(K,ctx,M){
  const {now,later,shared}=ctx,{x,y,z}=B,f=1.6,bronze=paint(later?0x5b8a77:0x8a6a35,later?.8:.36,later?.3:.85),dark=paint(later?0x3f5f52:0x4a3820,.5,.7),rope=paint(later?0x8a8370:0xa08a5c,.95),iron=paint(0x34383a,.6,.5)
  for(const s of [-1,1]){K.plank(M.wood,[x,f-.1,z+s*.62],[x,y+.62,z+s*.48],.15,.15,[1,0,0]);for(const t of [-1,1])K.plank(M.wood,[x+t*.42,f,z+s*.62],[x+t*.05,f+1.0,z+s*.55],.07,.08,[0,0,1]);ctx.obstacles.push([x-.13,z+s*.58-.12,x+.13,z+s*.58+.12,f,f+2.4])}
  K.plank(M.wood,[x,y+.56,z-.72],[x,y+.56,z+.72],.17,.17);for(const s of [-1,1])K.plank(M.sheet,[x+s*.17,y+.74,z-.82],[x+s*.17,y+.74,z+.82],.4,.02,[s*.5,1,0]);K.tube(M.iron,[[x,y+.47,z-.05],[x,y+.38,z-.05],[x,y+.36,z],[x,y+.38,z+.05],[x,y+.47,z+.05]],7,.015)
  const g=holder(ctx,x,y+.37,z),bell=part(ctx,fuse(o=>{const p=[[.0,0],[.07,0],[.1,-.02],[.125,-.07],[.135,-.2],[.155,-.32],[.205,-.42],[.225,-.46],[.215,-.475],[.19,-.46],[.14,-.32],[.115,-.1],[0,-.06]];const l=mesh(o,lathe([...p].reverse(),34),bronze);void l;for(const [r,h] of [[.139,-.18],[.142,-.21],[.212,-.43]])mesh(o,new T.TorusGeometry(r,.006,5,34),bronze,0,h,0,Math.PI/2);tube(o,dark,[[0,0,-.05],[0,.06,-.04],[0,.075,0],[0,.06,.04],[0,0,.05]],.015,12,7)}),g),cl=holder(ctx,x,y+.29,z)
  const clap=part(ctx,fuse(o=>{rod(o,iron,0,0,0,0,-.36,0,.01,7);ball(o,iron,0,-.38,0,.038,.045,.038);tube(o,rope,[[0,-.42,0],[.01,-.6,.01],[0,-.82,-.01],[.012,-1.0,0]],.012,14,6);ball(o,rope,.012,-1.02,0,.028,.036,.028)}),cl)
  const b={a:0,v:0},c={a:0,v:0},o={a:0,v:0};let said=9
  const strike=k=>{if(said<.35)return;said=0;shared.audio?.use('fogbell',{x,y,z,force:k,on:true})}
  ctx.use({id:'fogbell',x,y:y-.35,z,r:.34,reach:2.3,label:'敲霧鐘',act(){const w=shared.walker,k=w&&w.x>x?-1:1;c.v+=k*5.2;b.v+=k*.25;o.v+=.5}})
  ctx.update((t,dt)=>{
    said+=dt;const n=Math.max(1,Math.ceil(dt*120)),h=dt/n,wind=(.05*Math.sin(t*.8)+.035*Math.sin(t*1.9+1));
    for(let i=0;i<n;i++){
      b.v+=(-21*Math.sin(b.a)-.5*b.v+wind*.25)*h;c.v+=(-24*Math.sin(c.a)-.42*c.v+wind)*h;b.a+=b.v*h;c.a+=c.v*h;o.v+=(-9*o.a-.5*o.v+wind*.5)*h;o.a+=o.v*h
      const gap=c.a-b.a,lim=.34;if(Math.abs(gap)>lim){const s=Math.sign(gap),rel=(c.v-b.v)*s;c.a=b.a+s*lim;if(rel>0){if(rel>.5)strike(clamp(rel/4.5,.25,1));c.v-=s*rel*1.35;b.v+=s*rel*.16}}
    }
    g.rotation.z=b.a;cl.rotation.z=c.a;cl.rotation.x=o.a;void bell;void clap
  })
}

// Heaps, coils and pots against the walls, never in the way.
function yard(K,ctx,M){
  const {later}=ctx,r=random(33),rope=[paint(later?0x8f866e:0xa58f60,.95),paint(later?0x707a70:0x35656a,.9),paint(later?0x8a7a66:0xb05a2c,.9)]
  const coil=(x,y,z,R,h,m)=>{for(let k=0;k<h;k++)K.tube(m,Array.from({length:27},(_,i)=>{const a=i/26*TAU,q=R*(1-.035*Math.sin(k*2+i*.5)-k*.012);return[x+Math.cos(a)*q+Math.sin(k*3)*.012,y+.026+k*.045,z+Math.sin(a)*q]}),7,.025);K.tube(m,[[x+R,y+.03,z],[x+R+.2,y+.025,z+.12],[x+R+.3,y+.025,z+.4],[x+R+.12,y+.025,z+.62]],7,.024)}
  coil(-1.75,1.6,18.6,.27,5,rope[0]);coil(3.1,1.6,12.95,.24,4,rope[1]);coil(-7.1,1.6,22.35,.22,4,rope[2]);coil(9.3,1.6,13.0,.25,5,rope[0]);coil(-9.2,4,2.5,.22,4,rope[1])
  heap(ctx,-14.9,1.6,18,.72,1.25,.62,{seed:3});heap(ctx,-8.4,1.6,8.75,1.35,.62,.55,{seed:5,color:0x6b4a2c});heap(ctx,-4.7,1.6,8.7,1.0,.55,.42,{seed:8,color:0x2d5f73});heap(ctx,-13.9,4,1.9,.8,.9,.5,{seed:9})
  ctx.obstacles.push([-15.5,16.95,-14.3,19.05,1.6,2.1],[-9.6,8,-7.2,9.2,1.6,2.05],[-5.6,8,-3.8,9.1,1.6,2],[-14.6,1.2,-13.2,2.7,4,4.5])
  // Floats laid along the heaps, on their line.
  const cork=[paint(later?0xa08a70:0xc0622a,.7),paint(later?0xa59d88:0xd8cfae,.75)];for(const [x,y,z,n,dx,dz,h] of [[-15.35,1.6,17.2,9,.12,.2,.34],[-9.3,1.6,8.9,10,.21,.03,.3],[-5.3,1.6,8.95,7,.2,.03,.2]]){const p=[];for(let i=0;i<n;i++){const a=x+i*dx,c=z+i*dz+Math.sin(i*1.3)*.07,q=y+.08+Math.sin((i+.5)/n*Math.PI)*h;p.push([a,q,c]);K.surf(cork[i%2],12,8,(u,v)=>{const e=v*Math.PI,s=Math.sin(e)**.6;return[a+Math.cos(-u*TAU)*.062*s*.8+dx*(v-.5)*.55,q+Math.sin(-u*TAU)*-.062*s+0,c+(v-.5)*.13]})}K.tube(rope[0],p,5,.008)}
  // Lobster pots: hoops and slats, stacked by the wall of the ice house.
  const pot=(x,y,z,a)=>{const ca=Math.cos(a),sa=Math.sin(a),at=(u,h,w)=>[x+u*ca-w*sa,y+h,z+u*sa+w*ca];for(const u of [-.34,0,.34])K.tube(M.wood,[at(u,0,-.24),at(u,.2,-.24),at(u,.36,-.14),at(u,.4,0),at(u,.36,.14),at(u,.2,.24),at(u,0,.24)],6,.013);for(const [h,w] of [[.03,-.24],[.2,-.245],[.35,-.14],[.405,0],[.35,.14],[.2,.245],[.03,.24]])K.plank(M.wood,at(-.37,h,w),at(.37,h,w),.03,.012);for(const u of [-.34,.34])for(const w of [-.12,0,.12])K.rod(M.wood,...at(u,0,w),...at(u,.36-Math.abs(w)*.5,w),.007,4)}
  if(later){pot(-11.4,1.6,8.6,.3);pot(-15.3,1.62,12.8,1.3)}else{pot(-15.35,1.6,12.8,1.57);pot(-15.33,2.01,12.82,1.5);pot(-14.6,1.6,12.85,1.7)}ctx.obstacles.push([-15.7,12.4,-14.3,13.25,1.6,2.4])
  // Nets on poles over the garden wall, and along the shed.
  const poles=[[-9.4,4.3],[-6.6,4.05],[-3.8,4.25],[-1.5,4.1]];poles.forEach(([x,z],i)=>{const t=later?(r()-.5)*.3:0;K.rod(M.wood,x,3.7,z,x+t,6.05,z+t*.5,.045,8,.034,true)});if(!later)for(let i=0;i<3;i++)K.tube(rope[0],Array.from({length:7},(_,k)=>{k/=6;const a=poles[i],b=poles[i+1];return[a[0]+(b[0]-a[0])*k,5.95-Math.sin(k*Math.PI)*.1,a[1]+(b[1]-a[1])*k]}),5,.009)
  hangNet(ctx,[[-9.35,5.93,4.3],[-6.65,5.93,4.06]],1.35,{seed:6,sag:.1,wind:later?.4:1});if(!later)hangNet(ctx,[[-8.5,6.1,-.42],[-8.52,6.15,-2.9]],1.3,{seed:7,color:0x6b4a2c,wind:.5})
}
void group
