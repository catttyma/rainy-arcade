// OWNER: forest-built. The last train of the evening: a timber carriage one can enter and a small geared engine with an open cab.
import {paint,box,ball,mesh,rod,drawText,glass} from '../kit.js'
import {translate} from '../app/ui.js'
import {gust} from '../engine/wind.js'
import {lathe,tube} from './props_lib.js'
import {car as C,cab as B,engine as E,track} from './forest-plan.js'
import {Frame,mats} from './forest-station-mats.js'
import {board} from './forest-station-room.js'
import {glide,rig,spring} from './forest-station-rig.js'
import {sources} from './forest-station-glow.js'
import {side} from './tea-house-mesh.js'
import {hash} from './tea-terrain-stone.js'
translate({'拉開車門':'Open the carriage door','關上車門':'Close the carriage door','推推車門':'Push the carriage door','拉起百葉窗':'Raise the shutter','放下百葉窗':'Lower the shutter','打開爐門':'Open the fire door','關上爐門':'Close the fire door'})
const V=[0,0,1],TAU=Math.PI*2,Z=(C.z0+C.z1)/2,SERIF='"DFKai-SB","BiauKai","KaiTi","Microsoft JhengHei",serif'
// Round bodies: profile [[radius, along], ...] from the back centre over the rim to the front centre.
const spin=(K,m,[x,y,z],axis,prof,n=24)=>K.surf(m,n,prof.length-1,(u,v)=>{const [r,d]=prof[Math.round(v*(prof.length-1))],a=u*TAU,c=Math.cos(a)*r,s=Math.sin(a)*r;return axis==='x'?[x+d,y+c,z+s]:[x+c,y+s,z+d]})
const wheel=(K,M,x,z,r,out)=>{const y=.112+r;spin(K,M.railside,[x,y,z],'z',[[.001,-.045],[r*.93,-.045],[r+.028,-.045],[r+.028,-.025],[r,-.018],[r*.985,.045],[r*.84,.045],[r*.8,.02],[.09,.03],[.08,.06],[.001,.06]].map(([a,d])=>[a,d]),26);for(let i=0;i<8;i++){const a=i*TAU/8;K.rod(M.black,x+Math.cos(a)*.07,y+Math.sin(a)*.07,z+out*.034,x+Math.cos(a)*r*.82,y+Math.sin(a)*r*.82,z+out*.034,.017,6)}}
function truck(K,M,cx,r,d){
  for(const s of [-1,1]){for(const z of track.rails)wheel(K,M,cx+s*d,z,r,z>Z?1:-1);K.rod(M.iron,cx+s*d,.112+r,1.2,cx+s*d,.112+r,2.4,.032,9)}
  for(const z of [1.27,2.33]){K.plank(M.black,[cx-d-.2,.112+r+.06,z],[cx+d+.2,.112+r+.06,z],.05,.1);for(const s of [-1,1])K.box(M.black,cx+s*d,.112+r,z,.13,.15,.07);for(let i=0;i<3;i++)K.box(M.iron,cx,.112+r+.12+i*.022,z,.34-i*.08,.016,.06)}
  K.plank(M.beam,[cx,.62,1.2],[cx,.62,2.4],.2,.14)
}
export async function build(ctx){
  const t0=performance.now(),{now,later,shared}=ctx,M=mats(ctx),K=new Frame(53),parts={},solid=(x0,y0,z0,x1,y1,z1)=>ctx.solid((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0),sound=(k,x,y,z,on)=>shared.audio?.use(k,{x,y,z,on})
  carriage();await new Promise(r=>setTimeout(r));loco()
  function carriage(){
    const x0=C.x0,x1=C.x1,D=C.door,top=3.06,pane=glass(0xcfe0dc,later?.3:.1)
    truck(K,M,-4.15,.27,.42);truck(K,M,1.75,.27,.42);for(const z of [1.05,2.55]){K.plank(M.beam,[x0,.93,z],[x1,.93,z],.1,.24);K.rod(M.iron,-3.2,.78,z,-2,.6,z,.012,6);K.rod(M.iron,-2,.6,z,-.4,.6,z,.012,6);K.rod(M.iron,-.4,.6,z,.8,.78,z,.012,6)}
    for(let i=0;i<9;i++){const z=1.05+(i+.5)*1.5/9;for(const [a,b] of [[x0+.08,-2.1+(i%3)*.8],[-2.097+(i%3)*.8,x1-.08]])K.plank(M.floor,[a,1.08,z],[b,1.08,z],1.5/9-.005,.04)}
    // One long side: posts, panels below, windows, letter board above.
    const wall=(z,o,wins,skip)=>{
      const S=side('x',z,o),inS=side('x',z-o*.1,-o),P=S.P,u=(a,b,f)=>skip&&a<skip.x1&&b>skip.x0?[[a,skip.x0],[skip.x1,b]].forEach(q=>q[1]-q[0]>.02&&f(...q)):f(a,b)
      const n=Math.round((x1-x0)/.14);for(let i=0;i<n;i++){const a=x0+(i+.5)*(x1-x0)/n;if(skip&&a>skip.x0&&a<skip.x1)continue;if(later&&hash(i,z*10,61)<.09)continue;K.plank(M.car,P(a,.98,-.02),P(a,1.94,-.02),(x1-x0)/n-.007,.028,V)}
      u(x0,x1,(a,b)=>{K.plank(M.beam,P(a,1.97,-.01),P(b,1.97,-.01),.1,.07);K.plank(M.cream,P(a,2.93,-.02),P(b,2.93,-.02),.03,.24);K.plank(M.beam,P(a,2.81,-.03),P(b,2.81,-.03),.08,.04);K.plank(M.car,P(a,3.04,0),P(b,3.04,0),.05,.05);K.plank(M.car,P(a,1.02,.005),P(b,1.02,.005),.03,.08)
        for(let i=0;i<5;i++)K.plank(M.bench,inS.P(a,1.19+i*.165,.0),inS.P(b,1.19+i*.165,.0),.02,.16);K.plank(M.cream,inS.P(a,2.93,0),inS.P(b,2.93,0),.02,.26)})
      for(const [a,b,k] of wins){for(const x of [a-.05,b+.05])K.plank(M.car,P(x,1.96,-.05),P(x,2.82,-.05),.1,.1,V);if(k==='shutter')continue
        for(const x of [a+.02,b-.02])K.plank(M.bench,P(x,2,-.05),P(x,2.8,-.05),.04,.04,V);for(const v of [2.02,2.42,2.78])K.plank(M.bench,P(a,v,-.05),P(b,v,-.05),.04,.035)
        for(const [c,d] of [[2.03,2.41],[2.43,2.77]])if(!later||hash(a*9,c*9,62)<.4)K.quad(pane,P(a+.03,c,-.05),P(b-.03,c,-.05),P(b-.03,d,-.05),P(a+.03,d,-.05))}
    }
    const N=Array.from({length:7},(_,i)=>[-5.2+i*1.157,-5.2+i*1.157+1.02]),SW=[...Array.from({length:3},(_,i)=>[-5.2+i*1.17,-5.2+i*1.17+1.04]),...Array.from({length:3},(_,i)=>[-.2+i*1.03,-.2+i*1.03+.9,i===1?'shutter':0])]
    wall(C.z0,-1,N);wall(C.z1,1,SW,D);for(const x of [D.x0-.03,D.x1+.03])K.plank(M.car,[x,1.05,2.6],[x,3.05,2.6],.08,.12,V)
    for(const [x,o] of [[x0,-1],[x1,1]]){const S=side('z',x,o),I=side('z',x-o*.1,-o);for(let i=0;i<11;i++){const z=1.02+(i+.5)*1.56/11;if(later&&o<0&&(i===2||i===7))continue;const w=i>2&&i<8;for(const [a,b] of w?[[.98,2],[2.7,3.2]]:[[.98,3.15]]){K.plank(M.car,S.P(z,a,-.02),S.P(z,b,-.02),1.56/11-.006,.028,[1,0,0]);K.plank(M.bench,I.P(z,Math.max(a,1.1),0),I.P(z,b,0),1.56/11-.006,.02,[1,0,0])}}
      for(const z of [1.0,2.6,1.4,2.2])K.plank(M.car,S.P(z,.95,-.05),S.P(z,3.06,-.05),.09,.1,V);for(const v of [2,2.7])K.plank(M.car,S.P(1.42,v,-.05),S.P(2.18,v,-.05),.1,.05);if(!later||o>0)K.quad(pane,...(o>0?[2.18,1.42,1.42,2.18]:[1.42,2.18,2.18,1.42]).map((z,i)=>S.P(z,i<2?2.02:2.68,-.05)))}
    // Roof: boards bent over hoops, tarred canvas outside, a clerestory rib.
    const arc=t=>[3.07+.29*Math.cos((t-.5)*2.5)-.0914+.0,C.z0-.13+t*(C.z1-C.z0+.26)],skin=paint(later?0x5b5a4a:0x353a38,.85);K.surf(skin,14,18,(u,v)=>{const [y,z]=arc(1-u);return[x0-.16+(x1-x0+.32)*v,y+.03+(later?-.03*Math.sin(v*9)*Math.sin(u*Math.PI):0),z]});K.surf(M.cream,14,1,(u,v)=>{const [y,z]=arc(u);return[x0+.02+(x1-x0-.04)*v,y,z]})
    for(const z of [C.z0-.13,C.z1+.13])K.plank(M.car,[x0-.16,2.99,z],[x1+.16,2.99,z],.03,.07);for(const x of [x0-.16,x1+.16])K.tube(M.car,Array.from({length:9},(_,i)=>{const [y,z]=arc(i/8);return[x,y+.0,z]}),6,.03);for(let i=0;i<7;i++){const x=x0+.3+i*1.3;K.tube(M.bench,Array.from({length:9},(_,j)=>{const [y,z]=arc(.07+j/8*.86);return[x,y-.012,z]}),5,.022)}
    for(const x of [-3.6,1.2])K.lathe(skin,x,3.24,Z,[[.09,0],[.09,.09],[.13,.1],[.1,.15],[.001,.17]],14)
    // Long bench on the wood side, rack above it, a rail for the straps.
    for(let i=0;i<4;i++)if(!(later&&i===2))K.plank(M.bench,[x0+.15,1.53,1.1+i*.105],[x1-.15,1.53,1.1+i*.105],.095,.03);K.plank(M.bench,[x0+.15,1.49,1.49],[x1-.15,1.49,1.49],.025,.09);for(let i=0;i<7;i++){const x=x0+.25+i*1.31;K.plank(M.beam,[x,1.1,1.42],[x,1.5,1.42],.05,.06,V);K.plank(M.beam,[x,1.48,1.07],[x,1.48,1.48],.05,.06)}
    ctx.obstacles.push([x0,C.z0,x1,1.5,1.1,2]);for(let i=0;i<5;i++)K.rod(M.brass,x0+.2,2.86+(i?0:.05),1.1+i*.07,x1-.2,2.86+(i?0:.05),1.1+i*.07,.006,5);for(let i=0;i<5;i++)K.tube(M.brass,[[x0+.4+i*1.9,2.72,1.06],[x0+.4+i*1.9,2.8,1.2],[x0+.4+i*1.9,2.86,1.4]],5,.009)
    K.rod(M.brass,x0+.15,2.96,2.25,x1-.15,2.96,2.25,.012,8);for(let i=0;i<4;i++)K.rod(M.brass,x0+.6+i*2.4,2.96,2.25,x0+.6+i*2.4,3.16,2.2,.008,6)
    for(const [a,b] of [[-5.2,-1.85],[-.15,2.75]])K.rod(M.brass,a,1.93,2.52,b,1.93,2.52,.012,7);for(const x of [D.x0-.12,D.x1+.12])K.tube(M.brass,[[x,1.5,2.66],[x,1.55,2.73],[x,2.3,2.73],[x,2.35,2.66]],7,.014)
    // Letters, class number, enamel plate inside.
    const S=side('x',C.z1,1),k=later?'#8f8768':'#5b2b20',l1=board(700,100,later?'#928a73':'#c6b48c',later,(c,w,h)=>drawText(c,'森林鐵道　霧杉—雲坪',w/2,h/2,58,k,{font:SERIF})),l2=board(180,100,later?'#5f5146':'#5a2f22',later,(c,w,h)=>drawText(c,'客三',w/2,h/2,58,later?'#a49a7c':'#dcc48a',{font:SERIF}));K.pic(l1,S,-3.5,2.93,.0,1.4,.2);K.pic(l2,S,1.3,1.5,.004,.42,.23)
    const note=board(420,120,later?'#8f8b78':'#2f4d44',later,(c,w,h)=>{drawText(c,'車廂內請放低聲音',w/2,42,36,later?'#4c483a':'#ece4cc');drawText(c,'蛙與貓頭鷹正在上班',w/2,86,30,later?'#4c483a':'#d9cfae')});K.pic(note,side('z',x0+.1,1),1.8,2.86,.014,.62,.18)
    for(const x of [-3.6,1.2])parts['cabin'+(x<0?0:1)]={at:[x,3.24,Z],lit:now?1:0,build:g=>{const m=paint(later?0x6b7355:0xa98544,.35,.75),b=paint(0xffb566,.3,0,{glow:5}),p=paint(later?0x8d9684:0xe9dcc0,.25,0,{glow:.7});mesh(g,lathe([[.001,0],[.06,-.005],[.05,-.03],[.02,-.05],[.02,-.09],[.1,-.13],[.105,-.14],[.02,-.1]],20),m);mesh(g,lathe([[.09,-.14],[.1,-.18],[.075,-.23],[.001,-.25]],18),p);ball(g,b,0,-.17,0,.03)}}
    if(now)for(const x of [-3.6,1.2])ctx.lamp(x,2.9,Z,0xffb468,1.9,{range:7})
    for(let i=0;i<8;i++){const x=x0+.75+i*1.02;if(later&&i%3===1)continue;parts['strap'+i]={at:[x,2.95,2.25],build:g=>{const l=paint(later?0x5b5042:0x5a3322,.6),w=paint(later?0x8a8068:0xd0b88a,.45);box(g,l,0,-.1,0,.026,.21,.005);tube(g,w,Array.from({length:13},(_,j)=>{const a=j/12*TAU;return[Math.sin(a)*.052,-.255-Math.cos(a)*.052,0]}),.0085,24,7)}}}
    parts.door={at:[D.x0,1.1,2.7],build:g=>{const m=paint(later?0x6d5648:0x5a2f22,.6,0,{finish:'wood'}),e=paint(later?0x5b554a:0x3c2119,.6,0,{finish:'wood'}),i=paint(later?0x6b7355:0xb58a42,.3,.8),w=D.x1-D.x0
      for(let j=0;j<8;j++)box(g,m,.075+j*.15,.44,0,.146,.86,.03);for(const x of [.04,w-.04])box(g,e,x,.98,0,.08,1.92,.045);for(const y of [.05,.9,1.9])box(g,e,w/2,y,.002,w,.09,.045);box(g,e,w/2,1.38,.002,.05,.92,.03);for(const y of [1.62])box(g,e,w/2,y,.002,w,.03,.03)
      tube(g,i,[[.1,1.0,.02],[.1,1.02,.055],[.1,1.2,.055],[.1,1.22,.02]],.009,12,7);for(const x of [.2,w-.2])mesh(g,lathe([[.001,-.012],[.05,-.012],[.05,.012],[.001,.012]],18),i,x,1.985,.01,Math.PI/2)}}
    K.plank(M.iron,[D.x0,3.1,2.71],[D.x1+1.25,3.1,2.71],.012,.03);for(let i=0;i<5;i++)K.box(M.iron,D.x0+.1+i*.58,3.1,2.68,.03,.05,.05)
    const [a,b]=SW[4];parts.shutter={at:[(a+b)/2,2.0,2.6],build:g=>{const m=paint(later?0x7d705a:0x91653b,.55,0,{finish:'wood'}),i=paint(later?0x6b7355:0xb58a42,.3,.8),w=b-a;for(const x of [-w/2+.025,w/2-.025])box(g,m,x,.39,0,.05,.78,.03);for(const y of [.025,.755])box(g,m,0,y,0,w,.05,.03);for(let j=0;j<16;j++)box(g,m,0,.075+j*.042,0,w-.08,.04,.007,.6);box(g,i,0,.04,-.022,.09,.02,.015)}}
    solid(x0,1,.75,x1,2,1);solid(x0,2.75,.75,x1,3,1);for(const [p,q] of [[x0,D.x0],[D.x1,x1]]){solid(p,1,2.5,q,2,2.75)}solid(x0,2.75,2.5,x1,3,2.75);solid(x0-.1,1,.75,x0+.15,2.9,2.75);solid(x1-.15,1,.75,x1+.1,2.9,2.75);solid(x0,3.3,.75,x1,3.5,2.75);solid(x0,.5,1.25,x1,1,2.25)
  }
  function loco(){
    truck(K,M,4.55,.25,.4);truck(K,M,7.4,.25,.4)
    for(const z of [1.3,2.3])K.plank(M.black,[B.x0+.05,.83,z],[E.x1-.1,.83,z],.1,.2);for(const x of [B.x0+.06,E.x1-.05])K.plank(M.red,[x,.86,1.0],[x,.86,2.6],.1,.24);K.plank(M.black,[5.4,1.0,1.8],[8.3,1.0,1.8],1.62,.035)
    for(const x of [E.x1,B.x0-.0,C.x1+.02,C.x0-.02]){const s=x===E.x1||x===C.x1+.02?1:-1;K.box(M.iron,x+s*.05,.8,1.8,.12,.12,.16)}K.plank(M.iron,[3.02,.8,1.8],[3.72,.8,1.8],.05,.03)
    const cy=2.02,body=later?M.black:M.green
    spin(K,body,[5.36,cy,Z],'x',[[.001,0],[.4,0],[.405,.02],[.405,1.86]],36);spin(K,M.black,[7.2,cy,Z],'x',[[.405,0],[.435,.0],[.435,.72],[.42,.75],[.33,.76],[.32,.785],[.12,.8],[.001,.805]],36);for(const x of [5.42,5.98,6.55,7.12])spin(K,M.brass,[x,cy,Z],'x',[[.4,-.02],[.412,-.02],[.412,.02],[.4,.02]],36)
    spin(K,M.brass,[7.99,cy,Z],'x',[[.001,.01],[.035,.01],[.03,.05],[.001,.055]],10);for(let i=0;i<10;i++){const a=i*TAU/10;K.ball(M.iron,7.965,cy+Math.cos(a)*.375,Z+Math.sin(a)*.375,.014,.018,.018,6,4)}for(const s of [-1,1])K.rod(M.black,8.01,cy,Z,8.02,cy+s*.17,Z+s*.05,.012,6)
    for(const x of [5.7,7.5])K.box(M.black,x,1.36,Z,.34,.68,.5)
    // Chimney that catches sparks, domes, whistle, bell.
    const ch=[[.2,.0],[.13,.08],[.115,.3],[.125,.38],[.27,.58],[.275,.62],[.16,.8],[.17,.83],[.13,.84],[.12,.7],[.001,.6]].map(([r,y])=>[r,y]);K.lathe(M.black,7.55,cy+.4,Z,ch,24);K.lathe(M.brass,7.55,cy+.985,Z,[[.273,0],[.283,.012],[.273,.035]],24)
    K.lathe(later?M.brass:M.brass,6.25,cy+.37,Z,[[.2,0],[.165,.05],[.16,.24],[.14,.32],[.08,.37],[.001,.385]],22);K.lathe(body,6.82,cy+.37,Z,[[.17,0],[.135,.05],[.13,.2],[.09,.27],[.03,.29],[.001,.3]],20);K.tube(M.copper,[[6.25,cy+.55,Z+.16],[6.2,cy+.42,Z+.36],[6.02,cy+.1,Z+.52],[6.0,1.8,Z+.62]],8,.028)
    K.rod(M.brass,5.75,cy+.38,Z-.12,5.75,cy+.56,Z-.12,.012,7);K.lathe(M.brass,5.75,cy+.54,Z-.12,[[.001,0],[.03,0],[.03,.07],[.02,.09],[.001,.1]],12)
    for(const s of [-1,1]){K.rod(M.brass,5.5,cy+.27,Z+s*.42,7.8,cy+.27,Z+s*.42,.011,7);for(const x of [5.7,6.7,7.7])K.rod(M.brass,x,cy+.23,Z+s*.33,x,cy+.27,Z+s*.42,.009,6)}
    // Engine unit on the platform side: two standing cylinders, crankshaft, shaft along the wheels, bevel gears.
    const sz=2.5;for(const x of [5.85,6.25]){K.lathe(M.black,x,1.18,sz,[[.13,0],[.14,.02],[.14,.4],[.155,.41],[.155,.46],[.05,.48],[.05,.53],[.001,.54]],18);for(let i=0;i<6;i++){const a=i*TAU/6;K.ball(M.brass,x+Math.cos(a)*.125,1.645,sz+Math.sin(a)*.125,.013,.01,.013,6,4)}K.rod(M.railside,x,1.18,sz,x+.03,.75,sz,.022,7);for(const s of [-1,1])K.rod(M.black,x+s*.1,1.2,sz,x+s*.12,.66,sz,.02,6);spin(K,M.black,[x,.66,sz-.03],'z',[[.001,0],[.09,0],[.09,.05],[.001,.05]],16)}
    K.box(M.black,6.05,1.16,sz,.72,.05,.26);const Y=.6;K.rod(M.railside,4.0,Y-.02,sz,7.95,Y-.02,sz,.03,9);for(const x of [5.0,5.4,6.75,7.0]){K.lathe(M.black,x,Y-.09,sz,[[.001,0],[.06,.01],[.07,.07],[.06,.13],[.001,.14]],10)}
    for(const x of [4.15,4.95,7.0,7.8]){const w=.112+.25;spin(K,M.railside,[x,w,2.37],'z',[[.001,0],[.21,0],[.21,.03],[.13,.07],[.001,.07]],22);for(let i=0;i<20;i++){const a=i*TAU/20;K.rbox(M.railside,x+Math.cos(a)*.205,w+Math.sin(a)*.205,2.395,.035,.022,.045,0,0,a)}spin(K,M.railside,[x+.17,Y-.02,sz],'x',[[.03,-.05],[.085,-.03],[.1,.03],[.03,.03]],14)}
    // Cab: waist-high sides, posts, roof, spectacle plate with two round-topped windows.
    for(let i=0;i<8;i++)K.plank(M.floor,[B.x0+.05,1.08,1.05+(i+.5)*.19],[B.x1,1.08,1.05+(i+.5)*.19],.185,.04)
    const sheet=(x0,x1,z)=>{for(const o of [0,1])K.plank(o?M.trim:body,[x0,1.5,z+(z>Z?-1:1)*o*.03],[x1,1.5,z+(z>Z?-1:1)*o*.03],.024,.9);K.plank(M.brass,[x0,1.96,z],[x1,1.96,z],.05,.025)}
    sheet(B.x0,B.x1,B.z0+.03);sheet(B.x0,B.door.x0,B.z1-.03);sheet(B.door.x1,B.x1,B.z1-.03);for(const [x,z] of [[B.x0+.04,1.0],[B.x1-.04,1.0],[B.x0+.04,2.6],[B.x1-.04,2.6]])K.plank(body,[x,1.05,z],[x,3.02,z],.07,.07,V);for(const x of [B.door.x0-.02,B.door.x1+.02])K.rod(M.brass,x,1.1,2.62,x,2.3,2.62,.013,7)
    for(const f of [B.x1-.02]){K.box(body,f,1.45,Z,.03,.8,1.56);K.box(body,f,2.9,Z,.03,.26,1.56);for(const z of [1.02,1.8,2.58])K.box(body,f,2.32,z,.03,.95,z===1.8?.62:.14)}K.box(body,B.x0+.04,1.5,Z,.03,.9,1.56);K.plank(M.brass,[B.x0+.04,1.96,1],[B.x0+.04,1.96,2.6],.05,.025)
    const arc=u=>[3.05+.2*Math.cos((u-.5)*2.3)-.05,B.z0-.12+u*(B.z1-B.z0+.24)];K.surf(M.black,12,3,(u,v)=>{const [y,z]=arc(1-u);return[B.x0-.12+v*(B.x1-B.x0+.3),y+.03,z]});K.surf(M.cream,12,1,(u,v)=>{const [y,z]=arc(u);return[B.x0-.11+v*(B.x1-B.x0+.28),y,z]});for(const x of [B.x0-.12,B.x1+.18])K.tube(body,Array.from({length:9},(_,i)=>{const [y,z]=arc(i/8);return[x,y+.012,z]}),6,.024)
    // Backhead: fire door, gauges, valves, regulator; split wood in its box.
    const bx=B.x1-.05;spin(K,M.black,[bx-.13,1.78,Z],'x',[[.001,0],[.36,0],[.4,.03],[.4,.12]],30);K.box(M.black,bx-.06,1.33,Z,.14,.5,.72)
    const gauge=(y,z,r,q)=>{const m=board(128,128,later?'#8f8b78':'#ece4cc',later,c=>{c.strokeStyle=later?'#6b7355':'#a87f3c';c.lineWidth=60;c.beginPath();c.arc(64,64,93,0,7);c.stroke();c.strokeStyle='#2c2a24';for(let i=0;i<=10;i++){const a=-2.3+i*.46;c.lineWidth=i%5?2:5;c.beginPath();c.moveTo(64+Math.sin(a)*46,64-Math.cos(a)*46);c.lineTo(64+Math.sin(a)*56,64-Math.cos(a)*56);c.stroke()}c.strokeStyle='#a8321f';c.lineWidth=5;c.beginPath();c.moveTo(64-Math.sin(q)*12,64+Math.cos(q)*12);c.lineTo(64+Math.sin(q)*44,64-Math.cos(q)*44);c.stroke()},.12);K.surf(M.brass,20,3,(u,v)=>{const a=-u*TAU,R=[r*1.02,r*1.12,r*1.12,r*.74][Math.round(v*3)],d=[0,0,.07,.07][Math.round(v*3)];return[bx-.12-d,y+Math.cos(a)*R,z+Math.sin(a)*R].map((v,i)=>v)});const h=r*.76;K.quad(m,[bx-.177,y-h,z-h],[bx-.177,y-h,z+h],[bx-.177,y+h,z+h],[bx-.177,y+h,z-h])}
    gauge(2.28,1.62,.075,later?-2.3:.5);gauge(2.3,1.98,.095,later?-2.3:-.4);for(const z of [1.5,2.1]){K.rod(M.brass,bx-.15,1.95,z,bx-.15,2.15,z,.012,7);K.ball(M.brass,bx-.15,1.94,z,.022);K.ball(M.brass,bx-.15,2.16,z,.022)}
    for(const [y,z] of [[1.72,1.28],[1.72,2.32],[2.46,1.8]]){K.rod(M.iron,bx,y,z,bx-.13,y,z,.01,6);K.surf(M.red,14,6,(u,v)=>{const a=-u*TAU,b=v*TAU;return[bx-.13+Math.cos(b)*.007,y+Math.cos(a)*(.045+Math.sin(b)*.007),z+Math.sin(a)*(.045+Math.sin(b)*.007)]})}
    K.tube(M.iron,[[bx-.12,2.02,Z],[bx-.18,2.04,Z],[bx-.2,2.05,Z+.1],[bx-.19,2.03,Z+.26]],7,.014);K.ball(M.red,bx-.19,2.03,Z+.28,.022,.022,.035)
    for(let i=0;i<9;i++)K.trunk(M,[3.86+(i%3)*.13,1.17+(i/3|0)*.115,1.1],[3.86+(i%3)*.13,1.17+(i/3|0)*.115,1.52],.058,{n:8});K.box(M.wall,4.28,1.28,1.31,.03,.38,.46);ctx.obstacles.push([3.75,1.05,4.3,1.55,1.1,1.75])
    // Head lamp and number plate.
    spin(K,M.brass,[7.78,2.68,Z],'x',[[.001,0],[.1,0],[.13,.05],[.13,.26],[.145,.27],[.145,.3],[.12,.3]],22);spin(K,now?M.bulb:M.dead,[8.05,2.68,Z],'x',[[.12,.02],[.06,.035],[.001,.04]],18);K.box(M.black,7.88,2.5,Z,.12,.14,.1)
    const plate=board(330,130,later?'#5a4a34':'#6e1c14',later,(c,w,h)=>{c.strokeStyle=later?'#8f8768':'#e2b95e';c.lineWidth=7;c.strokeRect(9,9,w-18,h-18);drawText(c,'霧杉 七號',w/2,h/2+3,62,later?'#a49a7c':'#f0cf7c',{font:SERIF})});K.pic(plate,side('x',B.z1-.018,1),5.23,1.55,.004,.27,.11);K.pic(plate,side('x',B.z0+.018,-1),4.55,1.55,.004,.6,.24)
    {const s=side('z',E.x1,1);K.pic(plate,s,Z,.86,.006,.44,.17)}
    if(now){ctx.lamp(8.5,2.62,Z,0xffcf94,4.2,{dir:[1,-.16,0],range:13});ctx.lamp(4.5,2.88,Z,0xffa850,.7,{range:4.5});K.ball(M.dim,4.5,2.98,Z,.03,.04,.03,10,6)}
    parts.fire={at:[bx-.138,1.52,Z],lit:0,build:g=>{const m=paint(later?0x24211b:0xff7a26,.9,0,{glow:3.2}),b=paint(0x1c0e08,.9);box(g,m,0,0,0,.004,.2,.28);for(let i=0;i<5;i++)box(g,b,-.004,0,-.11+i*.055,.004,.2,.009)}}
    parts.hatch={at:[bx-.15,1.52,Z-.18],build:g=>{const m=paint(later?0x3a322a:0x1b1d20,.5,.4),b=paint(later?0x6b7355:0xb58a42,.3,.8);box(g,m,-.006,0,.18,.022,.27,.36);for(const y of [-.08,.08])box(g,m,-.02,y,.14,.012,.03,.3);tube(g,b,[[-.02,.03,.31],[-.05,.03,.31],[-.05,-.05,.31],[-.02,-.05,.31]],.008,10,6)}}
    solid(5.4,1.5,1.4,8,2.45,2.2);solid(5.3,1,1,5.5,2,2.6);solid(B.x0,3.3,1,B.x1,3.5,2.6);solid(B.x0,1,.9,B.x1,1.9,1.1);solid(5.4,.5,1.2,8.3,1,2.4)
  }
  const r=rig(ctx,parts),D=C.door,door={x:later?.8:0,goal:later?.8:0},sash={x:later?.45:0,goal:later?.45:0},fire={x:0,goal:0},width=D.x1-D.x0-.03,shut=[D.x0,2.58,D.x1,2.76,1.1,3.3],o=shut.slice(),w=()=>shared.walker
  const inWay=()=>{const p=w();return!!p&&Math.abs(p.y-1.1)<.8&&p.x>D.x0-.3&&p.x<D.x1+.3&&p.z>2.2&&p.z<3.05}
  if(now){ctx.obstacles.push(o);(shared.doors??={}).carriage={open:0,goal:0,box:o}}
  ctx.use({id:'forest-door',x:(D.x0+D.x1)/2,y:2.25,z:2.7,r:.6,reach:2.4,label:()=>later?'推推車門':door.goal?inWay()?null:'關上車門':'拉開車門',act(){
    if(later){door.goal=door.goal>.75?.62:.86;sound('door',-1,2.2,2.7,door.goal>.75);return}
    if(door.goal&&inWay())return;door.goal=door.goal?0:1;sound('door',-1,2.2,2.7,!!door.goal)}})
  ctx.use({id:'forest-window',x:1.28,y:2.4,z:2.6,r:.45,reach:2.1,when:()=>now,label:()=>sash.goal?'放下百葉窗':'拉起百葉窗',act(){sash.goal=sash.goal?0:1;sound('window',1.28,2.4,2.6,!!sash.goal)}})
  if(now)ctx.use({id:'forest-fire',x:5.2,y:1.52,z:Z,r:.28,reach:1.8,label:()=>fire.goal?'關上爐門':'打開爐門',act(){fire.goal=fire.goal?0:1;sound('lever',5.2,1.5,Z,!!fire.goal)}})
  const straps=Object.keys(parts).filter(k=>k.startsWith('strap')).map((k,i)=>({p:r[k],x:0,v:0,z:0,u:0,s:i*1.7})),L=sources[2];if(now)L.color(0xff7a2c,5)
  ctx.update((t,dt)=>{
    if(!(dt>0))return;dt=Math.min(dt,.05);const p=w()
    if(now&&!door.goal&&door.x>.45&&inWay())door.goal=1
    glide(door,dt,1.15,5);r.door.move(D.x0+width*door.x,1.1,2.71+(later?.012:0)).turn(0,0,later?.035:0)
    if(now){const d=shared.doors.carriage;d.open=door.x;d.goal=door.goal;if(door.x>.62)o[0]=o[2]=1e4;else{o[0]=shut[0];o[2]=shut[2]}}
    glide(sash,dt,.9,5);r.shutter.move(r.shutter.at[0],2.0-.8*sash.x+(sash.x>0?-.02:0),2.585)
    if(now){spring(fire,dt,26,6);const e=Math.min(1,Math.max(0,fire.x));r.hatch.turn(0,-1.9*fire.x,0);const b=.92+.05*Math.sin(t*1.1)+.03*Math.sin(t*1.9+1);r.fire.lit=(.12+.88*e)*b;L.set(4.95,1.55,Z,e*2.6*b)}
    // Straps hang still in a standing train until somebody walks past or a gust finds the door.
    for(const q of straps){const a=q.p.at,near=p&&Math.abs(p.y-1.1)<.6?Math.max(0,1-Math.hypot(p.x-a[0],p.z-a[2])/.75):0,g=(gust(t,a[0],3)-.22)*(now?.25+.75*door.x:1.1)*.9
      q.v+=((near*(p?.vx||0)*4+g*Math.sin(t*1.7+q.s)*2)-q.x*36-q.v*1.1)*dt;q.x+=q.v*dt;q.u+=((near*(p?.vz||0)*4-g)-q.z*36-q.u*1.1)*dt;q.z+=q.u*dt;q.p.turn(-q.z,0,q.x)}
  })
  ctx.scene.userData.forestTrain={tris:K.flush(ctx.root),ms:performance.now()-t0}
}
