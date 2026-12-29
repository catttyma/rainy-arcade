// Fried-snack cart, its awning and food, folding tables and stools. Local +Z is the serving side, x is the long axis.
import * as T from 'three/webgpu'
import {ball,box,drawText,drawVertical,glass,group,label,mesh,paint,random,sheet} from '../kit.js'
import {TAU,circle,decay,extrude,lathe,lerp,noise,proto,rod,slab,surf,tube} from './props_lib.js'

const inox=paint(0xb4babd,.3,.35),inoxDark=paint(0x868d90,.42,.35),pipe=paint(0x959c9e,.38,.4),black=paint(0x1c1c1d,.7),redP=paint(0xb3201c,.42),white=paint(0xece8dc,.6),wood=paint(0x8b5e36,.7,0,{finish:'wood'}),
  oil=paint(0x6b3a0c,.06,.1),bulb=paint(0xffd59a,.3,0,{glow:7}),socket=paint(0x222222,.6),gas=paint(0x8c9298,.45,.35),gasRed=paint(0xa62a20,.5),rubber=paint(0x151515,.85),orangeHose=paint(0xd0641c,.5)
const crust=[paint(0xa8641f,.75),paint(0xc07c2a,.78),paint(0x8a4a16,.75)],sausage=paint(0x8f2d18,.35),tofu=paint(0xd6ad62,.7),tempura=paint(0xc58d4c,.55),greens=[paint(0x3f7a2c,.6),paint(0x2c5c22,.6)],corn=paint(0xe6b52c,.45),squid=paint(0xc98a72,.45),mushroom=paint(0xd9c3a0,.6),blood=paint(0x2c1a1c,.5),egg=paint(0x7d4a24,.35),radish=paint(0xeadfc8,.5)

function lump(seed,r){ // battered chicken
  const g=new T.IcosahedronGeometry(r,1),a=g.attributes.position
  for(let i=0;i<a.count;i++){const x=a.getX(i)/r,y=a.getY(i)/r,z=a.getZ(i)/r,k=.72+.55*noise(x*2.1+seed,y*2.1+7,z*2.1);a.setXYZ(i,a.getX(i)*k*1.15,a.getY(i)*k*.8,a.getZ(i)*k)}
  g.computeVertexNormals();return g
}
const lumps=[1,5,9,14].map(s=>lump(s,.021)),fleck=new T.IcosahedronGeometry(.021,0)
function pile(g,x,y,z,w,d,n,rnd,make){for(let i=0;i<n;i++){const u=rnd()-.5,v=rnd()-.5,h=(1-Math.max(Math.abs(u),Math.abs(v))*1.7)*.05*rnd();make(g,x+u*w,y+.012+h,z+v*d,rnd,i)}}
const foods=[
  (g,x,y,z,r,i)=>mesh(g,lumps[i%4],crust[i%3],x,y,z,r()*6,r()*6,r()*6),
  (g,x,y,z,r)=>{const a=(r()-.5)*.5;rod(g,sausage,x-.045,y,z-a*.04,x+.045,y+.004,z+a*.04,.012,8);for(const s of[-1,1])mesh(g,lumps[0],sausage,x+s*.043,y+(s>0?.004:0),z+s*a*.04).scale.setScalar(.6)},
  (g,x,y,z,r)=>slab(g,tofu,x,y,z,.045,.02,.045,.005,r()*.3,r()*3,r()*.3),
  (g,x,y,z,r)=>rod(g,tempura,x-.03,y,z-(r()-.5)*.04,x+.03,y,z+(r()-.5)*.04,.011,6),
  (g,x,y,z,r,i)=>{rod(g,greens[0],x,y-.01,z,x+.01,y+.02,z+.01,.006,5);for(let k=0;k<4;k++)mesh(g,lumps[(i+k)%4],greens[k%2],x+(r()-.5)*.028,y+.02+r()*.008,z+(r()-.5)*.028,r()*6,r()*6)},
  (g,x,y,z,r)=>{const a=(r()-.5);rod(g,corn,x-.035,y+.004,z-a*.03,x+.035,y+.004,z+a*.03,.021,9);rod(g,radish,x-.0365,y+.004,z-a*.0305,x+.0365,y+.004,z+a*.0305,.009,6)},
  (g,x,y,z,r)=>{mesh(g,new T.TorusGeometry(.017,.0065,5,10),squid,x,y,z,1.2+r()*.7,0,r()*3).scale.z=1.3},
  (g,x,y,z,r)=>{slab(g,blood,x,y,z,.05,.018,.06,.003,r()*.2,(r()-.5)*.5);rod(g,wood,x,y,z,x,y+.004,z+.09,.0017,4)},
  (g,x,y,z)=>ball(g,egg,x,y+.006,z,.02,.018,.024),
  (g,x,y,z)=>{ball(g,mushroom,x,y+.01,z,.021,.012,.021);rod(g,radish,x,y-.012,z,x,y+.008,z,.006,6)},
]
const names=['鹽酥雞','香腸','豆腐','甜不辣','花椰菜','玉米','魷魚圈','米血糕','滷蛋','香菇'],price=[70,35,20,30,40,40,60,20,15,40]
const signs={}
function art(){
  if(signs.front)return signs
  signs.front=label(1024,300,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#c71f17');g.addColorStop(1,'#8f110f');c.fillStyle=g;c.fillRect(0,0,w,h)
    c.strokeStyle='#ffd34d';c.lineWidth=8;c.strokeRect(12,12,w-24,h-24);c.lineWidth=2;c.strokeRect(24,24,w-48,h-48)
    c.fillStyle='#ffcf3f';c.beginPath();c.arc(130,150,86,0,7);c.fill();c.fillStyle='#b01813';c.beginPath();c.arc(158,128,72,0,7);c.fill()
    drawText(c,'月娘鹽酥雞',610,126,142,'#fff3c4',{weight:900});drawText(c,'現點現炸 · 蒜香九層塔 · 四十年老攤',610,236,38,'#ffd96b')
  },.85)
  signs.menu=label(420,640,(c,w,h)=>{
    c.fillStyle='#fff6dc';c.fillRect(0,0,w,h);c.fillStyle='#b81c16';c.fillRect(0,0,w,92);drawText(c,'今 日 炸 物',w/2,48,50,'#ffe89a',{weight:900})
    names.forEach((n,i)=>{const y=130+i*50;drawText(c,n,34,y,36,'#3a1a12',{align:'left'});drawText(c,String(price[i]),w-36,y,38,'#c01f17',{align:'right',weight:900});c.strokeStyle='#d8bd8a';c.setLineDash([3,6]);c.beginPath();c.moveTo(170,y+6);c.lineTo(w-110,y+6);c.stroke()})
  },.7)
  signs.side=label(200,480,(c,w,h)=>{c.fillStyle='#ffe9a8';c.fillRect(0,0,w,h);c.strokeStyle='#b81c16';c.lineWidth=8;c.strokeRect(8,8,w-16,h-16);drawVertical(c,'酥脆多汁',w/2,24,h-24,92,'#b81c16',{weight:900})},.75)
  signs.tags=names.map((n,i)=>label(128,72,(c,w,h)=>{c.fillStyle='#fffbe8';c.fillRect(0,0,w,h);c.strokeStyle='#c22';c.lineWidth=5;c.strokeRect(3,3,w-6,h-6);drawText(c,n,w/2,26,30,'#222',{max:112});drawText(c,price[i]+'元',w/2,54,24,'#c01f17')}))
  signs.box=label(128,128,(c,w,h)=>{c.fillStyle='#e9d9b8';c.fillRect(0,0,w,h);drawText(c,'月娘',w/2,54,46,'#b01813',{weight:900});drawText(c,'趁熱吃',w/2,96,24,'#7a4a2a')})
  return signs
}
const tubShape=()=>lathe([[0,0],[.085,0],[.11,.05],[.118,.052],[.118,.056],[.107,.054],[.083,.005],[0,.005]],20)

export function cart(root,ctx,{x,z,ry=0},air){
  const rnd=random(88),g=group(root,x,0,z,ry),L=2.1,D=.84,H=.86
  if(ctx.later){g.rotation.y=ry+.16;g.position.y=.06;return oldCart(g,rnd)}
  const s=art()
  // Trolley: angle frame, stainless skins with folded edges, two pneumatic wheels and prop legs.
  box(g,inox,0,H,0,L,.03,D);for(const k of[-1,1]){box(g,inox,0,H-.02,k*D/2,L+.02,.05,.022);box(g,inox,k*L/2,H-.02,0,.022,.05,D+.02);box(g,inoxDark,k*(L/2-.02),.56,0,.018,.56,D-.06);for(const d of[-1,1])box(g,pipe,k*(L/2-.02),.48,d*(D/2-.02),.04,.74,.04)}
  box(g,inoxDark,0,.3,0,L-.06,.02,D-.04);box(g,inoxDark,0,.56,-D/2+.04,L-.08,.54,.012)
  sheet(g,s.front,0,.56,D/2+.008,1.76,.515);box(g,inoxDark,0,.56,D/2-.004,L-.06,.56,.014);for(const k of[-1,1])box(g,inox,k*.94,.56,D/2+.006,.1,.55,.012)
  for(const k of[-1,1]){
    const w=group(g,.42,0,k*(D/2-.1))
    mesh(w,new T.TorusGeometry(.235,.028,8,30),rubber,0,.262,0);mesh(w,new T.TorusGeometry(.208,.011,6,30),pipe,0,.262,0);rod(w,pipe,0,.262,-.04,0,.262,.035,.022,10);for(let i=0;i<20;i++){const a=i/20*TAU;rod(w,pipe,.02*Math.cos(a+.8),.262+.02*Math.sin(a+.8),(i%2-.5)*.04,.205*Math.cos(a),.262+.205*Math.sin(a),0,.0016,3)}
    rod(g,pipe,-.86,.3,k*.34,-.86,.02,k*.34,.018);slab(g,rubber,-.86,.012,k*.34,.07,.024,.07,.006)
  }
  for(const k of[-1,1])tube(g,pipe,[[-L/2,.8,k*.33],[-L/2-.2,.83,k*.33],[-L/2-.26,.84,k*.3],[-L/2-.26,.84,0]],.015,14,8)
  // Glass display case with a stepped tray rack.
  const cx=-.36,cw=1.2,cy=H+.015,ch=.5,cd=.6,pane=glass(0xcfe3e2,.13)
  for(const a of[-1,1])for(const b of[-1,1])box(g,inox,cx+a*cw/2,cy+(b>0?ch*.32:ch/2),b*cd/2+.06,.016,b>0?ch*.64:ch,.016)
  for(const a of[-1,1])mesh(g,extrudeSide(cd,ch),pane,cx+a*cw/2,cy,.06)
  box(g,inox,cx,cy+ch,-cd/2+.06+.13,cw+.03,.016,.29)
  const run=cd-.28,rise=ch*.36;sheet(g,pane,cx,cy+ch*.82,cd/2+.06-run/2,cw,Math.hypot(rise,run),-Math.atan2(run,rise));sheet(g,pane,cx,cy+ch*.32,cd/2+.06,cw,ch*.64);box(g,inox,cx,cy+ch*.64,cd/2+.06,cw+.02,.014,.014)
  rod(g,paint(0xfff0cf,.4,0,{glow:6}),cx-.54,cy+ch-.025,-.05,cx+.54,cy+ch-.025,-.05,.011,8);box(g,inox,cx,cy+ch-.012,-.05,1.12,.014,.05)
  for(let r=0;r<2;r++)for(let i=0;i<5;i++){
    const tx=cx-.475+i*.2375,ty=cy+.05+(1-r)*.12,tz=.2-(1-r)*.27,k=(1-r)*5+i,t=group(g,tx,ty,tz);t.rotation.x=.16
    box(t,inoxDark,0,0,0,.22,.006,.24);for(const q of[-1,1]){box(t,inox,q*.11,.014,0,.005,.034,.245);box(t,inox,0,.014,q*.12,.225,.034,.005)}
    pile(t,0,.012,0,.17,.18,[34,13,20,24,10,11,18,9,14,14][k],rnd,foods[k]);sheet(t,s.tags[k],0,.052,.128,.085,.048,-.2);box(g,inoxDark,tx,ty-.03-.05*(1-r),tz,.2,.02,.2)
  }
  // Fryer: twin oil wells, a lifted basket, burner knobs.
  const fx=.66
  box(g,inox,fx,cy+.09,.02,.66,.18,.62);box(g,black,fx,cy+.05,.334,.5,.05,.006);for(const k of[-1,1]){rod(g,redP,fx+k*.16,cy+.12,.33,fx+k*.16,cy+.12,.36,.02,12);box(g,white,fx+k*.16,cy+.125,.362,.004,.018,.003)}
  for(const k of[-1,1]){
    const wx=fx+k*.155;box(g,black,wx,cy+.181,0,.27,.004,.46);box(g,oil,wx,cy+.186,0,.25,.003,.44);for(const q of[-1,1]){box(g,inox,wx+q*.135,cy+.192,0,.012,.02,.48);box(g,inox,wx,cy+.192,q*.235,.28,.02,.012)}
    pile(g,wx,cy+.176,-.02,.19,.32,k<0?26:12,rnd,foods[0]);for(let i=0;i<34;i++){const a=rnd()*TAU,q=rnd(),m=mesh(g,fleck,tofu,wx+Math.cos(a)*q*.11,cy+.19,Math.sin(a)*q*.2);m.scale.setScalar(.2+.2*rnd())}
  }
  const bk=group(g,fx+.155,cy+.29,.02);bk.rotation.x=-.12
  for(let i=0;i<=8;i++){const u=-.1+i*.025;rod(bk,inox,u,0,-.15,u,0,.15,.0016,3);for(const q of[-1,1])rod(bk,inox,u,0,q*.15,u,.09,q*.155,.0016,3)}for(let i=0;i<=10;i++){const w=-.15+i*.03;rod(bk,inox,-.1,0,w,.1,0,w,.0016,3);for(const q of[-1,1])rod(bk,inox,q*.1,0,w,q*.105,.09,w,.0016,3)}
  for(const q of[-1,1]){rod(bk,inox,q*.105,.09,-.155,q*.105,.09,.155,.004);rod(bk,inox,-.105,.09,q*.155,.105,.09,q*.155,.004)}rod(bk,inox,0,.09,.155,0,.13,.4,.006);rod(bk,wood,0,.115,.32,0,.142,.48,.013,8);pile(bk,0,0,0,.16,.24,30,rnd,foods[0])
  // Paper boxes, tongs, squeeze bottles, pepper shakers, skewers.
  for(let i=0;i<5;i++)slab(g,white,.27,cy+.012+i*.018,.34,.13,.016,.13,.004,0,.05*i);sheet(g,s.box,.27,cy+.0935,.34,.11,.11,-Math.PI/2)
  const squeeze=lathe([[0,0],[.028,0],[.031,.01],[.031,.1],[.024,.125],[.012,.132],[.008,.16],[.003,.178],[0,.178]],14)
  ;[0xb5211a,0x3b1c12,0xe0a92c,0xf0ead8,0x7d1512].forEach((c,i)=>{const X=-.9+i*.07,Z=-.12+(i%2)*.05,Y=cy+ch+.008;mesh(g,squeeze,paint(c,.35),X,Y,Z);rod(g,paint(i%2?0xe8e2d4:0xa31a15,.4),X,Y+.13,Z,X,Y+.142,Z,.014,10)})
  const shaker=lathe([[0,0],[.026,0],[.026,.075],[.028,.078],[.028,.095],[.02,.104],[0,.106]],14);for(let i=0;i<4;i++)mesh(g,shaker,[inox,paint(0x9c3a1a,.5),paint(0x33291f,.5),inox][i],-.5+i*.068,cy+ch+.008,-.1)
  slab(g,redP,-.08,cy+ch+.045,-.12,.2,.075,.16,.008);for(let i=0;i<22;i++){const X=-.15+rnd()*.14,Z=-.18+rnd()*.12;rod(g,wood,X,cy+ch+.06,Z,X+.01,cy+ch+.17+rnd()*.03,Z+.01,.0016,4)}
  // Baskets for choosing food, stacked with a slight wobble.
  const tub=tubShape();for(let i=0;i<7;i++)mesh(g,tub,paint([0x1f8a5a,0xc33a2a,0x2a68a8][i%3],.45),-.98+(rnd()-.5)*.012,H+.016+i*.018,.31+(rnd()-.5)*.012).scale.setScalar(.8)
  // Canopy on four poles: striped cloth sagging between ribs, scalloped valance.
  const top=2.32,hx=1.42,hz=1,arch=(u,v)=>{const zz=lerp(-hz,hz,v),k=Math.abs(zz)/hz;return[lerp(-hx,hx,u),top-.17*k-.02*Math.sin(u*Math.PI*3)**2*(1-k)-.018*Math.sin(k*Math.PI),zz]},stripe=[paint(0xb8231d,.75),paint(0xeee6d3,.8)],N=18
  const hem=[group(g),group(g)],bags=group(g)
  for(let i=0;i<N;i++){const a=i/N,b=(i+1)/N,w=hx*2/N;mesh(g,surf((u,v)=>arch(lerp(a,b,u),v),2,16,{two:true}),stripe[i%2])
    for(const k of[0,1]){const e=arch((a+b)/2,k);mesh(hem[k],surf((u,v)=>[e[0]+(u-.5)*w,e[1]-v*(.13+.05*Math.sqrt(Math.max(0,1-(u*2-1)**2))),e[2]+(k?1:-1)*(.006+.012*v*Math.sin(i*1.7))],6,2,{two:true}),stripe[i%2])}}
  for(const a of[-1,1]){for(const b of[-1,1]){rod(g,pipe,a,H-.1,b*.36,a,2.14,b*.36,.016,8);rod(g,pipe,a,1.95,b*.36,a,2.13,b*.96,.01,6);rod(g,pipe,a,2.135,b*.97,a,2.285,0,.012,6)}rod(g,pipe,-hx,2.14,a*.98,hx,2.14,a*.98,.012,6)}rod(g,pipe,-hx,2.285,0,hx,2.285,0,.013,6)
  // String of bulbs along the front edge.
  const drop=t=>2.09-.05*Math.abs(Math.sin(t*Math.PI*4)),wire=[];for(let i=0;i<=24;i++){const t=i/24;wire.push([lerp(-hx+.05,hx-.05,t),drop(t),.9])}tube(g,black,wire,.0045,48,4)
  const bg=lathe([[0,-.095],[.018,-.09],[.03,-.07],[.032,-.055],[.024,-.034],[.014,-.02],[.013,0]],14)
  for(let i=0;i<8;i++){const t=(i+.5)/8,X=lerp(-hx+.05,hx-.05,t),Y=drop(t);rod(g,socket,X,Y,.9,X,Y-.045,.9,.0155,8);mesh(g,bg,bulb,X,Y-.04,.9)}
  // Two enamel work lamps over the counter.
  for(const X of[-.4,.66]){rod(g,black,X,2.27,.05,X,1.86,.05,.004,4);mesh(g,lathe([[.02,.1],[.028,.07],[.15,0],[.153,-.004],[.146,-.002],[.026,.062],[0,.062]],22),paint(0x1f5e46,.35),X,1.78,.05);ball(g,bulb,X,1.785,.05,.034,.042)}
  // Menu, side sign, plastic bags, towel.
  const mb=group(g,1.12,1.5,.4);mb.rotation.y=.18;sheet(mb,s.menu,0,.12,.012,.42,.62);box(mb,wood,0,.12,0,.45,.65,.018);for(const k of[-1,1])rod(mb,black,k*.17,.44,0,k*.17,.66,-.02,.003,4)
  const sd=group(g,-1.16,1.66,.38);sheet(sd,s.side,0,0,.011,.2,.48);box(sd,redP,0,0,0,.22,.5,.018)
  for(let i=0;i<6;i++)mesh(bags,surf((u,v)=>[1.02+(u-.5)*(.05+.11*v),1.5-v*.24,-.28+i*.012+.012*Math.sin(u*9+i+v*4)],8,6,{two:true}),paint(i%2?0xd84a43:0xe9e6df,.45))
  mesh(g,surf((u,v)=>[-L/2-.26+.02*Math.sin(v*TAU),.86-Math.abs(v-.5)*.46,.06+u*.2],6,14,{two:true}),paint(0x6fa2a6,.95))
  // Gas cylinders behind, with regulator and hose.
  gasBottle(g,.72,-.72,gas);gasBottle(g,.36,-.76,gasRed);tube(g,orangeHose,[[.72,.93,-.72],[.8,1,-.62],[.95,.8,-.5],[.9,.55,-.42]],.009,18,6)
  // Bucket, flour sacks and oil tins.
  mesh(g,lathe([[0,0],[.12,0],[.15,.27],[.156,.275],[.146,.27],[.116,.01],[0,.01]],20),paint(0x2a6fb0,.45),-.05,0,-.68);slab(g,white,-.55,.13,-.72,.42,.26,.28,.07);slab(g,white,-.52,.36,-.71,.38,.2,.26,.07,0,.2)
  for(let i=0;i<2;i++){slab(g,inox,-.98,.18+i*.36,-.62,.24,.345,.24,.012);for(const k of[-1,1])box(g,redP,-.98,.18+i*.36,-.62+k*.1205,.18,.18,.002)}
  for(const q of hem)air.add(q,.3,{cloth:true});air.add(bags,.22,{cloth:true})
  g.updateMatrixWorld(true);const w=(a,b,c)=>g.localToWorld(new T.Vector3(a,b,c)).toArray()
  for(const a of[-.75,.75])ctx.lamp(...w(a,1.96,.75),'#ffbf73',1.2,{range:8});for(const a of[-.4,.66])ctx.lamp(...w(a,1.72,.2),'#ffd6a0',.8,{range:6});ctx.lamp(...w(0,.56,.56),'#ff5a3a',.4,{range:3})
  const q=Math.abs(Math.sin(ry))>.7;ctx.solid(...w(0,.45,0),q?D:L,.9,q?L:D)
  return{steam:[w(fx-.155,cy+.25,0),w(fx+.155,cy+.36,.02),w(cx,cy+ch,.1)]}
}
function extrudeSide(d,h){const g=new T.ShapeGeometry(new T.Shape([[-d/2,0],[d/2,0],[d/2,h],[d/2-.28,h],[-d/2,h*.64]].map(a=>new T.Vector2(...a))));g.rotateY(Math.PI/2);return g}
export function gasBottle(g,x,z,mat,old=false){
  const q=group(g,x,0,z);mesh(q,lathe([[0,.03],[.12,.035],[.158,.075],[.165,.14],[.165,.62],[.155,.71],[.11,.78],[.045,.805],[0,.806]],24),mat);mesh(q,lathe([[.13,0],[.142,0],[.142,.07],[.13,.07]],20),mat)
  mesh(q,surf((u,v)=>{const a=.5+u*5.2;return[.105*Math.sin(a),.8+v*.13,.105*Math.cos(a)]},20,1,{two:true}),mat);rod(q,paint(0xb08a45,.4,.7),0,.8,0,0,.9,0,.018,8);rod(q,redP,0,.905,0,0,.925,0,.033,10);if(!old)rod(q,inox,0,.86,0,0,.86,.07,.012,8)
  for(const y of[.3,.58])mesh(q,new T.TorusGeometry(.1655,.004,5,24),mat,0,y,0,Math.PI/2);return q
}
// ---- 2126: the trolley lies on its side in the water, canopy ribs bare.
function oldCart(g,rnd){
  const dull=paint(0x74776f,.8,.2,{finish:'rust'}),rust=paint(0x6a3b22,.93,.12,{finish:'rust'}),pale=paint(0x9d9076,.95)
  const faded=signs.old??=label(512,150,(c,w,h)=>{c.fillStyle='#8c5a4a';c.fillRect(0,0,w,h);c.fillStyle='#b99a5c';c.beginPath();c.arc(65,75,43,0,7);c.fill();c.fillStyle='#84503f';c.beginPath();c.arc(79,64,36,0,7);c.fill();drawText(c,'月娘鹽酥雞',305,72,70,'#c9b892',{weight:900});const r=random(5);for(let i=0;i<260;i++){c.fillStyle=i%3?'rgba(74,48,34,.35)':'rgba(150,140,110,.3)';c.fillRect(r()*w,r()*h,3+r()*26,2+r()*r()*40)}},0,.92)
  const p=proto(q=>{
    const w=group(q,0,.44,.62);w.rotation.x=-1.3
    mesh(w,surf((u,v)=>[(u-.5)*2.1,.86,(v-.5)*.84],24,12,{two:true}),dull);mesh(w,surf((u,v)=>[(u-.5)*2.1,.28+v*.58,.42],24,10,{two:true}),paint(0x7d3a2c,.9,0,{finish:'rust'}));mesh(w,surf((u,v)=>[(u-.5)*1.76,.56+(v-.5)*.515,.428],22,8,{c:[0,.5,0]}),faded);mesh(w,surf((u,v)=>[(u-.5)*2.1,.3,(v-.5)*.84],20,10,{two:true}),dull)
    for(const a of[-1,1]){mesh(w,surf((u,v)=>[a*1.05,.28+v*.58,(u-.5)*.84],10,10,{two:true}),dull);for(const b of[-1,1])rod(w,rust,a*1.03,.05,b*.4,a*1.03,b>0?1.9:1.3,b*.4,.018);mesh(w,new T.TorusGeometry(.235,.028,7,24),rubber,.42,.262,a*.48);mesh(w,new T.TorusGeometry(.2,.012,5,24),rust,.42,.262,a*.48);for(let i=0;i<10;i++){const t=i/10*TAU;rod(w,rust,.42,.262,a*.48,.42+.2*Math.cos(t),.262+.2*Math.sin(t),a*.48,.003,3)}}
    rod(w,rust,-1.03,1.9,.4,1.03,1.88,.4,.015);rod(w,rust,-1.03,1.3,-.4,.4,1.5,.1,.013)
    for(let i=0;i<7;i++){const a=-1+i*.3,l=.25+.3*rnd();mesh(w,surf((u,v)=>[a+u*.17+.03*Math.sin(v*5+i),1.89-v*l,.42+.05*Math.sin(v*4+i+u*3)],5,10,{two:true}),i%2?pale:paint(0x7b4338,.95))}
  })
  for(const[geo,m]of decay(p,6,{holes:.42,rust:.3,bend:.04,keep:m=>m===rubber}))g.add(new T.Mesh(geo,m))
  const b=gasBottle(g,.95,.75,rust,true);b.rotation.set(1.45,.6,0);b.position.y=.17
  mesh(g,tubShape(),paint(0x9b6a5c,.9),-.6,.05,.85,.5,0,.3);return{steam:[]}
}

// ---- seating
export const RED=paint(0xb51f1c,.4),FADED=paint(0xa8695a,.93),BLUE=paint(0x245f9e,.42)
export const stoolProto=()=>proto(g=>{
  const r=(u,k)=>{const a=u*TAU,n=5,c=Math.cos(a),s=Math.sin(a),l=(Math.abs(c)**n+Math.abs(s)**n)**(1/n);return[c/l*k,s/l*k]}
  const holes=[circle(.014,8).reverse()];for(const[a,b]of circle(.062,8))holes.push(circle(.01,6,a,b).reverse())
  mesh(g,extrude(Array.from({length:32},(_,i)=>r(i/32,.128)),.008,{bevel:.004,holes}),RED,0,.448,0,-Math.PI/2)
  mesh(g,surf((u,v)=>{const k=lerp(.131,.143,v),[a,b]=r(u,k);return[a,.45-v*.055,b]},36,2,{two:true,c:[0,.42,0]}),RED)
  for(let i=0;i<4;i++){const q=group(g);q.rotation.y=i*Math.PI/2+Math.PI/4
    mesh(q,surf((u,v)=>{const w=lerp(.062,.03,v**.7),b=(u-.5)*2;return[b*w,.42-.42*v,lerp(.168,.212,v)-Math.abs(b)**1.5*w*.95]},6,5,{two:true,c:[0,.2,0]}),RED)}
  for(const k of[-1,1]){box(g,RED,k*.135,.2,0,.007,.028,.23);box(g,RED,0,.2,k*.135,.23,.028,.007)}
})
export const tableProto=()=>proto(g=>{
  mesh(g,lathe([[0,.72],[.4,.72],[.412,.727],[.412,.738],[.4,.745],[0,.745]],36),paint(0xc5cbcc,.22,.75));mesh(g,new T.TorusGeometry(.41,.009,6,40),inoxDark,0,.733,0,Math.PI/2)
  for(const s of[-1,1]){for(const k of[-1,1]){rod(g,pipe,s*.27,.715,k*.24,-s*.27,.015,k*.24,.0115);rod(g,rubber,s*.27,0,k*.24,s*.264,.03,k*.24,.0145)}rod(g,pipe,s*.27,.03,-.24,s*.27,.03,.24,.0095);rod(g,pipe,s*.27,.7,-.24,s*.27,.7,.24,.0095)}rod(g,black,0,.367,-.25,0,.367,.25,.008)
})
export function tableware(g,seed){
  const r=random(seed),y=.745,bowl=lathe([[0,.004],[.032,0],[.036,.008],[.062,.05],[.066,.052],[.06,.05],[.034,.014],[0,.012]],18)
  mesh(g,bowl,white,-.15,y,.1);ball(g,crust[0],-.15,y+.036,.1,.05,.006,.05);for(let i=0;i<7;i++)foods[[0,8,3][i%3]](g,-.15+(r()-.5)*.06,y+.04,.1+(r()-.5)*.06,r,i)
  slab(g,white,.12,y+.025,-.06,.13,.05,.13,.006,0,.4);pile(g,.12,y+.045,-.06,.09,.09,18,r,foods[0]);for(const k of[0,1])rod(g,wood,.05+k*.01,y+.006,.16,.24+k*.02,y+.008,.24,.0022,4)
  rod(g,paint(0xd9e7e2,.1,.1),.2,y,.05,.2,y+.1,.05,.03,14);rod(g,paint(0x9c5b1c,.12),.2,y+.101,.05,.2,y+.102,.05,.026,14)
  rod(g,paint(0x1f7a3c,.35),-.02,y,-.2,-.02,y+.075,-.2,.035,16);for(let i=0;i<16;i++)rod(g,wood,-.02+(r()-.5)*.03,y+.04,-.2+(r()-.5)*.03,-.02+(r()-.5)*.055,y+.2,-.2+(r()-.5)*.055,.002,4)
  slab(g,paint(0xe7a7ae,.8),-.23,y+.03,-.12,.12,.06,.1,.01,0,.3)
}
