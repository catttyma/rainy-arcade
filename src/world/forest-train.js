// OWNER: forest-built. The last train of the evening: a timber carriage one can enter and a small geared engine with an open cab.
import {paint,box,mesh,drawText,glass} from '../kit.js'
import {translate} from '../app/ui.js'
import {gust} from '../engine/wind.js'
import {lathe} from './props_lib.js'
import {car as C,cab as B,engine as E,track} from './forest-plan.js'
import {Frame,mats} from './forest-station-mats.js'
import {board} from './forest-station-room.js'
import {glide,rig,spring} from './forest-station-rig.js'
import {sources} from './forest-station-glow.js'
import {side} from './tea-house-mesh.js'
import {hash} from './tea-terrain-stone.js'
import {loadCarved} from './carve-load.js'
import {bogie,cabIron,fit,lean,mould,strip} from './forest-train-carved.js'
// Iron modelled in Blender (tools/blender/forest-engine.py), one file per paint.
const iron=await loadCarved(['engine-black','engine-brass','engine-copper','engine-green','engine-red','engine-steel','wheel-black','wheel-steel'].map(k=>'forest-'+k))
translate({'拉開車門':'Open the carriage door','關上車門':'Close the carriage door','推推車門':'Push the carriage door','拉起百葉窗':'Raise the shutter','放下百葉窗':'Lower the shutter','打開爐門':'Open the fire door','關上爐門':'Close the fire door'})
const V=[0,0,1],TAU=Math.PI*2,Z=(C.z0+C.z1)/2,SERIF='"DFKai-SB","BiauKai","KaiTi","Microsoft JhengHei",serif'
// Round bodies: profile [[radius, along], ...] from the back centre over the rim to the front centre.
const spin=(K,m,[x,y,z],axis,prof,n=24)=>K.surf(m,n,prof.length-1,(u,v)=>{const [r,d]=prof[Math.round(v*(prof.length-1))],a=u*TAU,c=Math.cos(a)*r,s=Math.sin(a)*r;return axis==='x'?[x+d,y+c,z+s]:[x+c,y+s,z+d]})
const wheel=(root,M,x,z,r,out)=>{for(const [k,m] of [['black',M.black],['steel',M.railside]]){const o=mesh(root,iron['forest-wheel-'+k],m,x,.112+r,z,0,out>0?0:Math.PI,x*1.7);o.scale.set(r,r,.27)}}
// gears: the platform side of the engine carries bevel gears where a truck has its frame.
function truck(root,K,M,cx,r,d,gears=false){
  for(const s of [-1,1]){for(const z of track.rails)wheel(root,M,cx+s*d,z,r,z>Z?1:-1);K.rod(M.iron,cx+s*d,.112+r,1.2,cx+s*d,.112+r,2.4,.032,9)}
  for(const z of [1.27,2.33]){for(let i=0;i<5;i++)K.r();if(gears&&z>Z)continue;bogie(root,M.black,cx,.112+r,z,z>Z?0:Math.PI,d/.42)}
  K.plank(M.beam,[cx,.62,1.2],[cx,.62,2.4],.2,.14)
}
export async function build(ctx){
  const t0=performance.now(),{now,later,shared}=ctx,M=mats(ctx),K=new Frame(53),parts={},solid=(x0,y0,z0,x1,y1,z1)=>ctx.solid((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0),sound=(k,x,y,z,on)=>shared.audio?.use(k,{x,y,z,on})
  const metal={black:M.black,brass:M.brass,iron:M.iron,red:M.red,steel:M.railside},bit=(k,at,turn,s)=>fit(ctx.root,k,metal,at,turn,s),spend=n=>{while(n-->0)K.r()} // spend: grain numbers of timbers that are gone
  carriage();await new Promise(r=>setTimeout(r));loco()
  function carriage(){
    const x0=C.x0,x1=C.x1,D=C.door,top=3.06,pane=glass(0xcfe0dc,later?.3:.1)
    truck(ctx.root,K,M,-4.15,.27,.42);truck(ctx.root,K,M,1.75,.27,.42);for(const z of [1.05,2.55]){K.plank(M.beam,[x0,.93,z],[x1,.93,z],.1,.24);K.rod(M.iron,-3.2,.78,z,-2,.6,z,.012,6);K.rod(M.iron,-2,.6,z,-.4,.6,z,.012,6);K.rod(M.iron,-.4,.6,z,.8,.78,z,.012,6)}
    for(let i=0;i<9;i++){const z=1.05+(i+.5)*1.5/9;for(const [a,b] of [[x0+.08,-2.1+(i%3)*.8],[-2.097+(i%3)*.8,x1-.08]])K.plank(M.floor,[a,1.08,z],[b,1.08,z],1.5/9-.005,.04)}
    // One long side: posts, panels below, windows, letter board above.
    const wall=(z,o,wins,skip)=>{
      const S=side('x',z,o),inS=side('x',z-o*.1,-o),P=S.P,u=(a,b,f)=>skip&&a<skip.x1&&b>skip.x0?[[a,skip.x0],[skip.x1,b]].forEach(q=>q[1]-q[0]>.02&&f(...q)):f(a,b)
      const n=Math.round((x1-x0)/.14);for(let i=0;i<n;i++){const a=x0+(i+.5)*(x1-x0)/n;if(skip&&a>skip.x0&&a<skip.x1)continue;if(later&&hash(i,z*10,61)<.09)continue;K.plank(M.car,P(a,.98,-.02),P(a,1.94,-.02),(x1-x0)/n-.007,.028,V)}
      u(x0,x1,(a,b)=>{K.plank(M.beam,P(a,1.97,-.01),P(b,1.97,-.01),.1,.07);K.plank(M.cream,P(a,2.93,-.02),P(b,2.93,-.02),.03,.24);K.plank(M.beam,P(a,2.81,-.03),P(b,2.81,-.03),.08,.04);K.plank(M.car,P(a,3.04,0),P(b,3.04,0),.05,.05);K.plank(M.car,P(a,1.02,.005),P(b,1.02,.005),.03,.08)
        for(let i=0;i<5;i++)K.plank(M.bench,inS.P(a,1.19+i*.165,.0),inS.P(b,1.19+i*.165,.0),.02,.16);K.plank(M.cream,inS.P(a,2.93,0),inS.P(b,2.93,0),.02,.26)})
      for(const [a,b,k] of wins){for(const x of [a-.05,b+.05])K.plank(M.car,P(x,1.96,-.05),P(x,2.82,-.05),.1,.1,V);if(k==='shutter')continue
        for(const x of [a+.02,b-.02])K.plank(M.bench,P(x,2,-.05),P(x,2.8,-.05),.04,.04,V);for(const v of [2.02,2.42,2.78])K.plank(M.bench,P(a,v,-.05),P(b,v,-.05),.04,.035)
        for(const [c,d] of [[2.03,2.41],[2.43,2.77]])if(!later||hash(a*9,c*9,62)<.4)K.quad(pane,P(a+.03,c,-.05),P(b-.03,c,-.05),P(b-.03,d,-.05),P(a+.03,d,-.05))
        // Brass on the sashes, on the side of the passengers: a cup to lift by, a latch where the two sashes meet.
        const x=(a+b)/2,q=o<0?0:Math.PI;if(!later||hash(a*9,z*9,63)>.25)bit('lift',[x,2.021,z-o*.07],[0,q,0]);if(!later||hash(a*9,z*9,64)>.4)bit('latch',[x,2.4375,z-o*.052],[0,q,0])}
      // Window board with a rounded nose.
      const n0=z-o*.055,sill=o<0?[[1.062,1.931],[1.077,1.932],[1.088,1.939],[1.088,1.950],[1.077,1.958],[n0,1.958]]:[[n0,1.957],[2.545,1.957],[2.538,1.951],[2.538,1.940],[2.545,1.934]];for(const [a,b] of skip?[[x0+.11,skip.x0-.07],[skip.x1+.07,x1-.11]]:[[x0+.11,x1-.11]])mould(K,M.bench,a,b,sill)
    }
    const N=Array.from({length:7},(_,i)=>[-5.2+i*1.157,-5.2+i*1.157+1.02]),SW=[...Array.from({length:3},(_,i)=>[-5.2+i*1.17,-5.2+i*1.17+1.04]),...Array.from({length:3},(_,i)=>[-.2+i*1.03,-.2+i*1.03+.9,i===1?'shutter':0])]
    wall(C.z0,-1,N);wall(C.z1,1,SW,D);for(const x of [D.x0-.03,D.x1+.03])K.plank(M.car,[x,1.05,2.6],[x,3.05,2.6],.08,.12,V)
    for(const [x,o] of [[x0,-1],[x1,1]]){const S=side('z',x,o),I=side('z',x-o*.1,-o);for(let i=0;i<11;i++){const z=1.02+(i+.5)*1.56/11;if(later&&o<0&&(i===2||i===7))continue;const w=i>2&&i<8;for(const [a,b] of w?[[.98,2],[2.7,3.2]]:[[.98,3.15]]){K.plank(M.car,S.P(z,a,-.02),S.P(z,b,-.02),1.56/11-.006,.028,[1,0,0]);K.plank(M.bench,I.P(z,Math.max(a,1.1),0),I.P(z,b,0),1.56/11-.006,.02,[1,0,0])}}
      for(const z of [1.0,2.6,1.4,2.2])K.plank(M.car,S.P(z,.95,-.05),S.P(z,3.06,-.05),.09,.1,V);for(const v of [2,2.7])K.plank(M.car,S.P(1.42,v,-.05),S.P(2.18,v,-.05),.1,.05);if(!later||o>0)K.quad(pane,...(o>0?[2.18,1.42,1.42,2.18]:[1.42,2.18,2.18,1.42]).map((z,i)=>S.P(z,i<2?2.02:2.68,-.05)))}
    // Roof: boards bent over hoops, tarred canvas outside, a clerestory rib.
    const arc=t=>[3.07+.29*Math.cos((t-.5)*2.5)-.0914+.0,C.z0-.13+t*(C.z1-C.z0+.26)],skin=paint(later?0x5b5a4a:0x353a38,.85);K.surf(skin,14,later?9:1,(u,v)=>{const [y,z]=arc(1-u);return[x0-.16+(x1-x0+.32)*v,y+.03+(later?-.03*Math.sin(v*9)*Math.sin(u*Math.PI):0),z]});K.surf(M.cream,14,1,(u,v)=>{const [y,z]=arc(u);return[x0+.02+(x1-x0-.04)*v,y,z]})
    spend(10)
    // Moulded eaves that close the slot under the roof boards, bent boards at both ends, bent ribs inside and a cove over the end walls.
    for(const o of [-1,1]){const z=o<0?C.z0-.13:C.z1+.13,sec=[[-.015,3.07],[-.015,2.957],[.013,2.955],[.016,2.962],[.016,3.03],[.024,3.043],[.030,3.066],[.039,3.080],[.040,3.106],[-.02,3.113]].map(([d,y])=>[z+o*d,y]);mould(K,M.car,x0-.17,x1+.17,sec,o)}
    const bent=(m,n,t0,t1,sec,flip)=>strip(K,m,Array.from({length:n+1},(_,i)=>{const [y,z]=arc(t0+(t1-t0)*i/n);return sec.map(([x,d])=>[x,y+d,z])}),flip)
    for(const [x,o] of [[x0-.16,-1],[x1+.16,1]])bent(M.car,11,0,1,[[-.02,-.004],[-.02,-.062],[.006,-.068],[.014,-.058],[.014,-.012],[.026,.004],[.026,.036],[-.02,.044]].map(([d,h])=>[x+o*d,h]),-o)
    for(let i=0;i<7;i++){const x=x0+.3+i*1.3;bent(M.bench,8,.06,.94,[[x-.024,.004],[x-.024,-.018],[x-.015,-.028],[x+.015,-.028],[x+.024,-.018],[x+.024,.004]],-1)}
    for(const [x,o] of [[x0+.108,1],[x1-.108,-1]])bent(M.cream,12,.115,.885,[[x,-.135],[x+o*.016,-.132],[x+o*.018,-.058],[x+o*.030,-.036],[x+o*.034,.006]],-o)
    for(const x of [-3.6,1.2])K.lathe(skin,x,3.272,Z,[[.09,0],[.09,.058],[.13,.068],[.1,.118],[.001,.138]],14)
    // Long bench on the wood side, rack above it, a rail for the straps.
    spend(later?90:95);for(let i=0;i<4;i++)if(!(later&&i===2)){const z=1.1+i*.105,e=i===3?.02:.007;mould(K,M.bench,x0+.13,x1-.13,[[z+.0475-(i===3?.004:0),1.515],[z+.0475,1.545-e*1.1],[z+.0475-e*.3,1.545-e*.3],[z+.0475-e*1.1,1.545],[z-.0405,1.545],[z-.0475,1.538],[z-.0475,1.516]])}
    mould(K,M.bench,x0+.14,x1-.14,[[1.476,1.452],[1.496,1.450],[1.502,1.456],[1.502,1.478],[1.498,1.484],[1.498,1.516]]);for(let i=0;i<7;i++)bit('leg',[x0+.25+i*1.31,1.1,1.06],undefined,[1,1.09,1])
    ctx.obstacles.push([x0,C.z0,x1,1.5,1.1,2]);for(let i=0;i<5;i++)K.rod(M.brass,x0+.108,2.86+(i?0:.05),1.1+i*.07,x1-.108,2.86+(i?0:.05),1.1+i*.07,.0062,6);for(let i=0;i<5;i++)bit('bracket',[x0+.4+i*1.9,2.86,1.06])
    K.rod(M.brass,x0+.11,2.96,2.25,x1-.11,2.96,2.25,.012,10);for(let i=0;i<4;i++)bit('hanger',[x0+.6+i*2.4,2.96,2.25]);for(const [x,q] of [[x0+.11,0],[x1-.11,Math.PI]])bit('socket',[x,2.96,2.25],[0,q,0])
    for(const [a,b] of [[-5.2,-1.85],[-.15,2.75]]){K.rod(M.brass,a,1.93,2.52,b,1.93,2.52,.012,8);for(const x of [a,(a+b)/2,b])bit('post',[x,1.93,2.52],undefined,[1,1,.66])}
    // Grab rails: the one on the side where the door slides stands clear of it, above its panel.
    for(const [x,a,b,k] of [[D.x0-.15,1.5,2.35,1],[D.x1+.13,2.07,2.62,1.75]]){bit('foot',[x,a,2.65],undefined,[1,1,k]);bit('foot',[x,b,2.65],[0,0,Math.PI],[1,1,k]);K.rod(M.brass,x,a+.03,2.65+.07*k,x,b-.03,2.65+.07*k,.0118,10)}
    // Letters, class number, enamel plate inside.
    const S=side('x',C.z1,1),k=later?'#8f8768':'#5b2b20',l1=board(700,100,later?'#928a73':'#c6b48c',later,(c,w,h)=>drawText(c,'森林鐵道　霧杉—雲坪',w/2,h/2,58,k,{font:SERIF})),l2=board(180,100,later?'#5f5146':'#5a2f22',later,(c,w,h)=>drawText(c,'客三',w/2,h/2,58,later?'#a49a7c':'#dcc48a',{font:SERIF}));K.pic(l1,S,-3.5,2.93,.0,1.4,.2);K.pic(l2,S,1.3,1.5,.004,.42,.23)
    const note=board(420,120,later?'#8f8b78':'#2f4d44',later,(c,w,h)=>{drawText(c,'車廂內請放低聲音',w/2,42,36,later?'#4c483a':'#ece4cc');drawText(c,'蛙與貓頭鷹正在上班',w/2,86,30,later?'#4c483a':'#d9cfae')});K.pic(note,side('z',x0+.1,1),1.8,2.86,.014,.62,.18)
    for(const x of [-3.6,1.2])parts['cabin'+(x<0?0:1)]={at:[x,3.24,Z],lit:now?1:0,build:g=>{const m=paint(later?0x6b7355:0xa98544,.35,.75),b=paint(0xffb566,.3,0,{glow:5}),p=paint(later?0x8d9684:0xe9dcc0,.25,0,{glow:.7});fit(g,'lamp',{brass:m,steel:p,red:b},[0,0,0],[0,x,0],1,true)}}
    if(now)for(const x of [-3.6,1.2])ctx.lamp(x,2.9,Z,0xffb468,1.9,{range:7})
    for(let i=0;i<8;i++){const x=x0+.75+i*1.02;if(later&&i%3===1)continue;parts['strap'+i]={at:[x,2.95,2.25],build:g=>{const l=paint(later?0x5b5042:0x5a3322,.6),w=paint(later?0x8a8068:0xd0b88a,.45);fit(g,'strap',{red:l,steel:w,brass:paint(later?0x6b7355:0xb58a42,.3,.8)},[0,0,0],[0,0,0],1,true)}}}
    parts.door={at:[D.x0,1.1,2.7],build:g=>{const m=paint(later?0x6d5648:0x5a2f22,.6,0,{finish:'wood'}),e=paint(later?0x5b554a:0x3c2119,.6,0,{finish:'wood'}),i=paint(later?0x6b7355:0xb58a42,.3,.8),w=D.x1-D.x0
      for(let j=0;j<8;j++)box(g,m,.075+j*.15,.44,0,.146,.86,.03);for(const x of [.04,w-.04])box(g,e,x,.98,0,.08,1.92,.045);for(const y of [.05,.9,1.9])box(g,e,w/2,y,.002,w,.09,.045);box(g,e,w/2,1.38,.002,.05,.92,.03);for(const y of [1.62])box(g,e,w/2,y,.002,w,.03,.03)
      fit(g,'handle',{brass:i},[.042,1.0,.0225],[0,0,0],1,true);fit(g,'lift',{brass:i},[.042,1.12,-.0225],[0,Math.PI,Math.PI/2],1,true);for(const x of [.2,w-.2])mesh(g,lathe([[.001,-.012],[.05,-.012],[.05,.012],[.001,.012]],10),i,x,1.985,.01,Math.PI/2)}}
    K.plank(M.iron,[D.x0,3.1,2.71],[D.x1+1.25,3.1,2.71],.012,.03);
    const [a,b]=SW[4];parts.shutter={at:[(a+b)/2,2.0,2.6],build:g=>{const m=paint(later?0x7d705a:0x91653b,.55,0,{finish:'wood'}),i=paint(later?0x6b7355:0xb58a42,.3,.8),w=b-a;for(const x of [-w/2+.025,w/2-.025])box(g,m,x,.39,0,.05,.78,.03);for(const y of [.025,.755])box(g,m,0,y,0,w,.05,.03);for(let j=0;j<16;j++)box(g,m,0,.075+j*.042,0,w-.08,.04,.007,.6);fit(g,'lift',{brass:i},[0,.027,-.015],[0,Math.PI,0],1,true)}}
    solid(x0,1,.75,x1,2,1);solid(x0,2.75,.75,x1,3,1);for(const [p,q] of [[x0,D.x0],[D.x1,x1]]){solid(p,1,2.5,q,2,2.75)}solid(x0,2.75,2.5,x1,3,2.75);solid(x0-.1,1,.75,x0+.15,2.9,2.75);solid(x1-.15,1,.75,x1+.1,2.9,2.75);solid(x0,3.3,.75,x1,3.5,2.75);solid(x0,.5,1.25,x1,1,2.25)
  }
  function loco(){
    truck(ctx.root,K,M,4.55,.25,.4,true);truck(ctx.root,K,M,7.4,.25,.4,true)
    for(const z of [1.3,2.3])K.plank(M.black,[B.x0+.05,.83,z],[E.x1-.1,.83,z],.1,.2);for(const x of [B.x0+.06,E.x1-.05])K.plank(M.red,[x,.86,1.0],[x,.86,2.6],.1,.24);K.plank(M.black,[5.4,1.0,1.8],[8.3,1.0,1.8],1.62,.035)
    spend(5)
    // End beams of the carriage, link and pin between it and the engine, a loose link at the rear, the brake hose.
    for(const x of [C.x0+.03,C.x1-.03]){const o=x<0?-1:1;strip(K,M.beam,[1,2.6].map(z=>[[x-o*.05,.80],[x+o*.042,.80],[x+o*.05,.808],[x+o*.05,.96]].map(([a,b])=>[a,b,z])),-o)}
    for(const [x,q] of [[C.x1+.02,0],[B.x0+.01,Math.PI],[C.x0-.02,Math.PI]])bit('coupling',[x,.86,Z],[0,q,0]);bit('link',[3.365,.86,Z],undefined,[1.68,1,1]);bit('link',[C.x0-.187,.733,Z],[0,0,1.13]);K.tube(M.black,[[3.02,.9,2.14],[3.09,.9,2.14],[3.16,.86,2.14],[3.26,.75,2.14],[3.37,.71,2.14],[3.48,.75,2.14],[3.58,.86,2.14],[3.65,.9,2.14],[3.71,.9,2.14]],7,.021)
    const cy=2.02,body=later?M.black:M.green
    spin(K,body,[5.36,cy,Z],'x',[[.001,0],[.4,0],[.405,.02],[.405,1.86]],36);spin(K,M.black,[7.2,cy,Z],'x',[[.405,0],[.435,.0],[.435,.72],[.42,.75],[.33,.76],[.32,.785],[.12,.8],[.001,.805]],36);
    for(const [k,m] of Object.entries({black:M.black,brass:M.brass,copper:M.copper,green:body,red:M.red,steel:M.railside}))mesh(ctx.root,iron['forest-engine-'+k],m)
    // Engine unit on the platform side: two standing cylinders, crankshaft, shaft along the wheels, bevel gears.
    const sz=2.5;    const Y=.6;K.rod(M.railside,4.0,Y-.02,sz,7.95,Y-.02,sz,.03,9);for(const x of [5.0,5.4,6.75,7.0]){K.lathe(M.black,x,Y-.09,sz,[[.001,0],[.06,.01],[.07,.07],[.06,.13],[.001,.14]],10)}
    for(const x of [4.15,4.95,7.0,7.8]){const w=.112+.25;spin(K,M.railside,[x,w,2.37],'z',[[.001,0],[.21,0],[.21,.03],[.13,.07],[.001,.07]],22);for(let i=0;i<20;i++){const a=i*TAU/20;K.rbox(M.railside,x+Math.cos(a)*.205,w+Math.sin(a)*.205,2.395,.035,.022,.045,0,0,a)}spin(K,M.railside,[x+.17,Y-.02,sz],'x',[[.03,-.05],[.085,-.03],[.1,.03],[.03,.03]],14)}
    // Cab: waist-high sides, posts, roof, spectacle plate with two round-topped windows.
    for(let i=0;i<8;i++)K.plank(M.floor,[B.x0+.05,1.08,1.05+(i+.5)*.19],[B.x1,1.08,1.05+(i+.5)*.19],.185,.04)
    const sheet=(x0,x1,z)=>{for(const o of [0,1])K.plank(o?M.trim:body,[x0,1.5,z+(z>Z?-1:1)*o*.03],[x1,1.5,z+(z>Z?-1:1)*o*.03],.024,.9);K.plank(M.brass,[x0,1.96,z],[x1,1.96,z],.05,.025)}
    sheet(B.x0,B.x1,B.z0+.03);sheet(B.x0,B.door.x0,B.z1-.03);sheet(B.door.x1,B.x1,B.z1-.03);for(const [x,z] of [[B.x0+.04,1.0],[B.x1-.04,1.0],[B.x0+.04,2.6],[B.x1-.04,2.6]])K.plank(body,[x,1.05,z],[x,3.02,z],.07,.07,V);for(const x of [B.door.x0-.02,B.door.x1+.02]){K.rod(M.brass,x,1.13,2.62,x,2.29,2.62,.013,9);bit('railfoot',[x,1.1,2.62]);bit('railhead',[x,2.3,2.62])}
    for(const f of [B.x1-.02]){K.box(body,f,1.45,Z,.03,.8,1.56);K.box(body,f,2.9,Z,.03,.26,1.56);for(const z of [1.02,1.8,2.58])K.box(body,f,2.32,z,.03,.95,z===1.8?.62:.14)}K.box(body,B.x0+.04,1.5,Z,.03,.9,1.56);K.plank(M.brass,[B.x0+.04,1.96,1],[B.x0+.04,1.96,2.6],.05,.025)
    const arc=u=>[3.05+.2*Math.cos((u-.5)*2.3)-.05,B.z0-.12+u*(B.z1-B.z0+.24)];K.surf(M.black,12,3,(u,v)=>{const [y,z]=arc(1-u);return[B.x0-.12+v*(B.x1-B.x0+.3),y+.03,z]});K.surf(M.cream,12,1,(u,v)=>{const [y,z]=arc(u);return[B.x0-.11+v*(B.x1-B.x0+.28),y,z]});for(const x of [B.x0-.12,B.x1+.18])K.tube(body,Array.from({length:9},(_,i)=>{const [y,z]=arc(i/8);return[x,y+.012,z]}),6,.024)
    // Backhead: fire door, gauges, valves, regulator; split wood in its box.
    const bx=B.x1-.05,px=5.365;cabIron(ctx.root,{black:M.black,red:M.red,steel:M.railside})
    // Rivets along the flange of the backhead and the seams of the plate, nuts of the stays, brass frames in the look-outs.
    const W=[0,-Math.PI/2,0],riv=(x,y,z,s=.95,m=M.black)=>fit(ctx.root,'rivet',{brass:m},[x,y,z],W,s);for(let i=0;i<11;i++){const a=(i/10-.5)*2.8;riv(5.345,2.02+Math.cos(a)*.400,Z+Math.sin(a)*.400)}for(const y of [1.3,1.6,1.9])for(const o of [-1,1])riv(5.345,y,Z+o*.400)
    for(const [y,z] of [[1.80,.25],[1.98,.27],[2.13,.24],[1.30,.28],[1.55,.28]])for(const o of [-1,1])riv(5.226,y,Z+o*z,1.5)
    for(const z of [1.29,2.31])bit('frame',[px,2.31,z]);for(let i=0;i<9;i++)for(const z of [1.045,2.555])riv(px,1.24+i*.2,z,1,body);for(let i=0;i<7;i++)riv(px,2.87,1.2+i*.2,1,body)
    const gauge=(y,z,r,q)=>{const m=board(128,128,later?'#8f8b78':'#ece4cc',later,c=>{c.strokeStyle=later?'#6b7355':'#a87f3c';c.lineWidth=60;c.beginPath();c.arc(64,64,93,0,7);c.stroke();c.strokeStyle='#2c2a24';for(let i=0;i<=10;i++){const a=-2.3+i*.46;c.lineWidth=i%5?2:5;c.beginPath();c.moveTo(64+Math.sin(a)*46,64-Math.cos(a)*46);c.lineTo(64+Math.sin(a)*56,64-Math.cos(a)*56);c.stroke()}c.strokeStyle='#a8321f';c.lineWidth=5;c.beginPath();c.moveTo(64-Math.sin(q)*12,64+Math.cos(q)*12);c.lineTo(64+Math.sin(q)*44,64-Math.cos(q)*44);c.stroke()},.12);bit('gauge',[px,y,z],undefined,[1,r*10,r*10]);const h=r*.76;K.quad(m,[px-.174,y-h,z-h],[px-.174,y-h,z+h],[px-.174,y+h,z+h],[px-.174,y+h,z-h])}
    gauge(2.28,1.62,.075,later?-2.3:.5);gauge(2.3,1.98,.095,later?-2.3:-.4);for(const z of [1.5,2.1]){K.rod(M.white,bx-.15,1.945,z,bx-.15,2.155,z,.0085,8);for(const y of [1.925,2.175])bit('cock',[bx-.15,y,z],[0,0,0],[1,y<2?1:-1,z<Z?-1:1]);for(const o of [-1,1])K.rod(M.brass,bx-.166,1.945,z+o*.015,bx-.166,2.155,z+o*.015,.003,5)}
    // Siphons under the gauges, feed pipes, the whistle's pipe.
    const pipe=(r,...p)=>K.tube(M.copper,p,7,r);pipe(.0078,[5.265,2.23,1.62],[5.265,2.15,1.62],[5.268,2.125,1.63],[5.275,2.115,1.655],[5.275,2.115,1.69]);pipe(.0088,[5.262,2.23,1.98],[5.262,2.14,1.98],[5.265,2.112,1.97],[5.272,2.1,1.945],[5.272,2.1,1.905]);for(const [z,o] of [[1.28,-1],[2.32,1]])pipe(.011,[5.338,1.71,z],[5.338,1.5,z],[5.338,1.42,z+o*.008],[5.338,1.36,z+o*.02],[5.338,1.1,z+o*.02]);pipe(.01,[5.338,2.46,1.82],[5.338,2.46,1.9],[5.338,2.467,1.925],[5.338,2.49,1.94],[5.338,2.78,1.94])
    for(const [y,z] of [[1.72,1.28],[1.72,2.32],[2.46,1.8]])bit('valve',[px,y,z])
    for(let i=0;i<9;i++)K.trunk(M,[3.86+(i%3)*.13,1.17+(i/3|0)*.115,1.1],[3.86+(i%3)*.13,1.17+(i/3|0)*.115,1.52],.058,{n:8});K.box(M.wall,4.28,1.28,1.31,.03,.38,.46);ctx.obstacles.push([3.75,1.05,4.3,1.55,1.1,1.75])
    // Head lamp and number plate.
    spin(K,now?M.bulb:M.dead,[8.04,2.72,Z],'x',[[.121,.02],[.06,.035],[.001,.04]],20)
    const plate=board(330,130,later?'#5a4a34':'#6e1c14',later,(c,w,h)=>{c.strokeStyle=later?'#8f8768':'#e2b95e';c.lineWidth=7;c.strokeRect(9,9,w-18,h-18);drawText(c,'霧杉 七號',w/2,h/2+3,62,later?'#a49a7c':'#f0cf7c',{font:SERIF})});K.pic(plate,side('x',B.z1-.018,1),5.23,1.55,.004,.27,.11);K.pic(plate,side('x',B.z0+.018,-1),4.55,1.55,.004,.6,.24)
    {const s=side('z',E.x1,1);K.pic(plate,s,Z,.86,.006,.44,.17)}
    if(now){ctx.lamp(8.5,2.62,Z,0xffcf94,4.2,{dir:[1,-.16,0],range:13});ctx.lamp(4.5,2.88,Z,0xffa850,.7,{range:4.5});K.ball(M.dim,4.5,2.98,Z,.03,.04,.03,10,6)}
    parts.fire={at:[bx-.138,1.52,Z],lit:0,build:g=>{const m=paint(later?0x24211b:0xff7a26,.9,0,{glow:3.2}),b=paint(0x1c0e08,.9);box(g,m,0,0,0,.004,.2,.28);for(let i=0;i<5;i++)box(g,b,-.004,0,-.11+i*.055,.004,.2,.009)}}
    parts.hatch={at:[bx-.15,1.52,Z-.18],build:g=>{const m=paint(later?0x3a322a:0x1b1d20,.5,.4),b=paint(later?0x6b7355:0xb58a42,.3,.8);fit(g,'hatch',{black:m,brass:b},[0,0,0],[0,0,0],1,true)}}
    solid(5.4,1.5,1.4,8,2.45,2.2);solid(5.3,1,1,5.5,2,2.6);solid(B.x0,3.3,1,B.x1,3.5,2.6);solid(B.x0,1,.9,B.x1,1.9,1.1);solid(5.4,.5,1.2,8.3,1,2.4)
  }
  // Ends of boards behind rails and mouldings, backs of the gear teeth and of the split wood: nobody can see them.
  const at=(y,l)=>l.some(v=>Math.abs(v-y)<.003);lean(K,M.car,(c,n)=>Math.abs(n[1])>.99&&at(c[1],[.98,1.94,2,2.7,3.15,3.2]));lean(K,M.bench,(c,n)=>Math.abs(n[1])>.99&&at(c[1],[1.1,2,2.7,3.15,3.2]))
  lean(K,M.cut,(c,n)=>c[2]<1.2&&n[2]<0);lean(K,M.railside,(c,n)=>c[2]>2.3&&c[2]<2.45&&(n[2]<-.9&&c[2]>2.371||Math.abs(n[2])<.1&&[4.15,4.95,7,7.8].some(x=>{const u=c[0]-x,v=c[1]-.362,l=Math.hypot(u,v);return l>.17&&l<.196&&(u*n[0]+v*n[1])/l<-.8})))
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
