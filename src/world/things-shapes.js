// Loose things: what each kind looks like, what it is made of and what it touches. Origin: middle of the base, or the middle
// of things that lie. Colliders are built from the same numbers as the picture; a shape that carries `mass` sets the centre of mass.
//   kind(name,later) -> {geo:[[geometry,material]], shapes, mass, friction, bounce, area, sound, r, float?:[[x,y,z,litres,halfHeight]]}
import * as T from 'three/webgpu'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {ball,box,drawText,mesh,paint,random,rod,sheet} from '../kit.js'
import {TAU,clamp,lathe,lerp,noise,proto,slab,surf,tube} from './props_lib.js'
import {BLUE,FADED,RED,stoolProto} from './props_cart.js'
import {ORANGE,coneProto} from './props_street.js'
import {CRATE,FABRIC,crateProto,umbrellaProto} from './props_small.js'

// --- colliders ---
const ring=(r,y,n=12,rz=r)=>Array.from({length:n},(_,i)=>[r*Math.cos(i/n*TAU),y,rz*Math.sin(i/n*TAU)])
const hull=(pts,mass)=>({hull:new Float32Array(pts.flat()),mass})
// Round things as twelve-sided prisms: a true cylinder never quite comes to rest on its side, more corners make light things rock.
const drum=(r,y0,y1,mass,x=0)=>hull([...ring(r,y0),...ring(r,y1)].map(([a,b,c])=>[a+x,b,c]),mass)
const post=([x0,y0,z0],[x1,y1,z1],r,mass)=>hull([[x0,y0,z0],[x1,y1,z1]].flatMap(([x,y,z])=>[-1,1].flatMap(a=>[-1,1].map(b=>[x+a*r,y,z+b*r]))),mass)

// Upright wall pieces around a hollow, leaning out from r0 to r1.
const wall=(n,r0,r1,y0,y1,t,mass)=>Array.from({length:n},(_,i)=>{const a=(i-.5)/n*TAU,b=(i+.5)/n*TAU;return hull([a,b].flatMap(q=>[[r0,y0],[r1,y1]].flatMap(([r,y])=>[[Math.cos(q)*r,y,Math.sin(q)*r],[Math.cos(q)*(r-t),y,Math.sin(q)*(r-t)]])),mass/n)})

// --- painted surfaces, neutral grey where a colour tints them ---
const art=new Map(),pic=(k,w,h,draw)=>{if(!art.has(k)){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h,random(k.length*31+w));art.set(k,c)}return art.get(k)}
const skinOf=(canvas,color,rough=.8,finish=0)=>{const m=new T.MeshStandardMaterial({color,roughness:rough});m.userData={kind:'label',canvas,finish};return m}
const lines=(c,w,h,r,n,rgb,a,wave,fat=2)=>{for(let i=0;i<n;i++){const x=r()*w,p=r()*9;c.strokeStyle=`rgba(${rgb},${a*(.3+r()*.7)})`;c.lineWidth=.5+r()*fat;c.beginPath();for(let y=-8;y<=h+8;y+=8)c.lineTo(x+Math.sin(y*.013+p)*wave+Math.sin(y*.047+p*2)*wave*.3,y);c.stroke()}}
const grain=()=>pic('grain',160,480,(c,w,h,r)=>{c.fillStyle='#c4c0b8';c.fillRect(0,0,w,h);lines(c,w,h,r,90,'60,52,44',.4,5);lines(c,w,h,r,50,'255,250,240',.35,5);for(let i=0;i<3;i++){const x=w*(.2+.6*r()),y=h*(.15+.7*r());for(let k=5;k>0;k--){c.fillStyle=k%2?'rgba(70,56,44,.5)':'rgba(130,112,92,.5)';c.beginPath();c.ellipse(x,y,k*2,k*4.2,0,0,7);c.fill()}}for(let i=0;i<6;i++){const x=r()*w,y=r()*h*.8;c.strokeStyle='rgba(20,15,10,.8)';c.lineWidth=1+r();c.beginPath();c.moveTo(x,y);c.lineTo(x+(r()-.5)*5,y+30+r()*70);c.stroke()}})
const bark=()=>pic('bark',192,256,(c,w,h,r)=>{c.fillStyle='#9a9184';c.fillRect(0,0,w,h);for(let i=0;i<150;i++){const x=r()*w,y=r()*h,l=18+r()*46,b=5+r()*9,t=130+r()*90|0;c.fillStyle='rgba(26,20,15,.7)';c.beginPath();c.ellipse(x+1.5,y+2,b,l/2,(r()-.5)*.25,0,7);c.fill();c.fillStyle=`rgb(${t},${t*.93|0},${t*.84|0})`;c.beginPath();c.ellipse(x,y,b*.78,l*.44,(r()-.5)*.25,0,7);c.fill()}lines(c,w,h,r,60,'24,18,14',.5,4,1.5);for(let i=0;i<26;i++){c.fillStyle='rgba(205,212,190,.35)';c.beginPath();c.ellipse(r()*w,r()*h,3+r()*9,3+r()*7,0,0,7);c.fill()}})
const rings=()=>pic('rings',128,128,(c,w,h,r)=>{c.fillStyle='#d9cdb8';c.fillRect(0,0,w,h);for(let i=0;i<22;i++){c.strokeStyle=`rgba(96,66,40,${.25+r()*.4})`;c.lineWidth=.6+r()*1.8;c.beginPath();c.ellipse(w*.53,h*.48,i*2.9+2,i*2.8+2,.3,0,7);c.stroke()}for(let i=0;i<9;i++){const a=r()*7,l=.25+r()*.24;c.strokeStyle='rgba(38,24,14,.8)';c.lineWidth=1+r();c.beginPath();c.moveTo(w*.53,h*.48);c.lineTo(w*(.53+l*Math.cos(a)),h*(.48+l*Math.sin(a)));c.stroke()}c.strokeStyle='#4b3a2a';c.lineWidth=7;c.beginPath();c.arc(w/2,h/2,w*.49,0,7);c.stroke()})
const weave=()=>pic('weave',256,128,(c,w,h,r)=>{c.fillStyle='#3d3226';c.fillRect(0,0,w,h);const s=8;for(let y=0;y<h/s;y++)for(let x=0;x<w/s;x++){const up=(x+y*2)%4<2,t=170+r()*70|0;c.fillStyle=`rgb(${t},${t*.95|0},${t*.84|0})`;up?c.fillRect(x*s-1,y*s+1,s+2,s-2):c.fillRect(x*s+1,y*s-1,s-2,s+2);c.fillStyle='rgba(30,20,10,.3)';up?c.fillRect(x*s-1,y*s+s-2,s+2,1):c.fillRect(x*s+s-2,y*s-1,1,s+2)}})
const canArt=i=>pic('can'+i,192,128,(c,w,h)=>{const [a,b,t]=[['#1d7a4a','#0e4f30','山泉茶'],['#d9a21d','#a5650e','冬瓜露']][i],g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,w,h);for(const x of [w*.25,w*.75]){c.fillStyle='rgba(255,250,232,.93)';c.beginPath();c.ellipse(x,h*.5,24,44,0,0,7);c.fill();[...t].forEach((q,k)=>drawText(c,q,x,h*(.27+k*.23),25,b,{weight:900}))}c.fillStyle='#e9e4d4';c.fillRect(0,4,w,3);c.fillRect(0,h-7,w,3)})
const beer=()=>pic('beer',192,80,(c,w,h)=>{c.fillStyle='#efe3bd';c.fillRect(0,0,w,h);c.fillStyle='#1b7a43';c.fillRect(0,6,w,h-12);for(const x of [w*.25,w*.75])drawText(c,'福榕生啤',x,h/2,21,'#fff2c4',{weight:900,max:88})})
const boxArt=k=>pic('carton'+k,k?160:224,160,(c,w,h,r)=>{c.fillStyle='#b48a5a';c.fillRect(0,0,w,h);for(let x=0;x<w;x+=4){c.fillStyle=x%8?'rgba(255,226,180,.10)':'rgba(70,40,15,.09)';c.fillRect(x,0,2,h)}
  if(k===1){c.fillStyle='rgba(214,190,140,.85)';c.fillRect(w*.41,0,w*.18,h);c.fillStyle='rgba(60,36,16,.75)';c.fillRect(w*.497,0,1.5,h)}
  else{drawText(c,'茶王',w*.3,h*.42,46,'#7e2119',{weight:900});drawText(c,'罐裝 24 入',w*.3,h*.74,18,'#5c3a20');c.strokeStyle='#5c3a20';c.lineWidth=2.5;for(const x of [w*.68,w*.84]){c.strokeRect(x-13,h*.3,26,34);c.beginPath();c.moveTo(x-7,h*.3+28);c.lineTo(x,h*.3+7);c.lineTo(x+7,h*.3+28);c.stroke()}drawText(c,'小心輕放',w*.76,h*.74,16,'#5c3a20')}
  c.strokeStyle='rgba(62,38,18,.5)';c.lineWidth=3;c.strokeRect(1,1,w-2,h-2);for(let i=0;i<14;i++){c.fillStyle=`rgba(72,44,20,${r()*.13})`;c.beginPath();c.ellipse(r()*w,h*(.7+r()*.3),8+r()*28,5+r()*12,0,0,7);c.fill()}})

// --- bodies of revolution, limbs and broken stone ---
const metal=paint(0xa9afb1,.32,.8),glassGreen=paint(0x1c4526,.1),glassBrown=paint(0x4a2912,.1)
// A limb through points, r0 to r1, with closed ends.
function limb(pts,r0,r1,n=9,seg=14,seed=1){
  const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),f=c.computeFrenetFrames(seg,false),g=surf((u,v)=>{const i=Math.round(clamp(v)*seg),p=c.getPoint(i/seg),a=u*TAU,r=v<0||v>1?0:lerp(r0,r1,v)*(1+.22*(noise(Math.cos(a)*1.3+seed,v*6,Math.sin(a)*1.3)-.5));p.addScaledVector(f.normals[i],Math.cos(a)*r).addScaledVector(f.binormals[i],Math.sin(a)*r);return[p.x,p.y,p.z]},0,0,{us:Array.from({length:n+1},(_,i)=>i/n),vs:[-1,...Array.from({length:seg+1},(_,i)=>i/seg),2]})
  const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,clamp(uv.getY(i)));return g
}
const limbs=(list,mass)=>list.flatMap(([pts,r0,r1,share])=>pts.slice(1).map((p,i)=>{const n=pts.length-1,a=lerp(r0,r1,i/n)*.94,b=lerp(r0,r1,(i+1)/n)*.94,o=pts[i],d=new T.Vector3(p[0]-o[0],p[1]-o[1],p[2]-o[2]).normalize(),u=new T.Vector3(0,1,0).cross(d).normalize(),w=u.clone().cross(d);return hull([[o,a],[p,b]].flatMap(([q,r])=>Array.from({length:8},(_,k)=>{const t=k/8*TAU;return[q[0]+(u.x*Math.cos(t)+w.x*Math.sin(t))*r,q[1]+(u.y*Math.cos(t)+w.y*Math.sin(t))*r,q[2]+(u.z*Math.cos(t)+w.z*Math.sin(t))*r]})),mass*share/n)}))
// Broken stone: what a handful of planes leave of a lump, edges worn. Convex, so the collider is the picture.
function rubble(seed,a,b,c){
  const r=random(seed),planes=[[0,-1,0,.62],[0,1,0,.55+r()*.2]];for(let i=0;i<8;i++){const t=i*2.4+r(),y=(r()-.5)*1.1,l=Math.hypot(1,y);planes.push([Math.cos(t)/l,y/l,Math.sin(t)/l,.62+r()*.26])}
  const at=(d,k)=>{let s=0;for(const [x,y,z,e] of planes){const q=Math.max(0,d.x*x+d.y*y+d.z*z)/e;s+=q**k}return s**(-1/k)},make=(n,k,soft)=>{let g=new T.IcosahedronGeometry(1,n);g.deleteAttribute('normal');g.deleteAttribute('uv');g=mergeVertices(g,1e-4);const p=g.attributes.position,v=new T.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();const q=at(v,k)*(1-soft*noise(v.x*5+seed,v.y*5,v.z*5));p.setXYZ(i,v.x*q*a,v.y*q*b,v.z*q*c)}g.computeVertexNormals();return g}
  const g=make(9,18,.035),h=make(2,30,0).attributes.position,pts=[];let low=0;for(let i=0;i<h.count;i++)low=Math.min(low,h.getY(i));for(let i=0;i<h.count;i++){const y=h.getY(i);pts.push([h.getX(i),y<low*.9?low:y,h.getZ(i)])} // lies on a flat side
  return{g,shape:hull(pts),mass:Math.round(a*b*c*4.2*.55*24000)/10,r:Math.max(a,c)}
}
// A length of firewood: whole, or split with one or two raw faces. Axis along x.
function logOf(seed,L,R,cut){
  const n=20,w=cut?TAU*(cut===2?.3:.5):TAU,rr=a=>R*(1+.14*(noise(Math.cos(a)*1.4+seed,seed,Math.sin(a)*1.4)-.5)),off=cut===2?[.55*R*Math.cos(w/2),.55*R*Math.sin(w/2)]:cut?[0,.42*R]:[0,0]
  const arc=(u,v)=>{const a=u*w,r=rr(a)*(1+.05*(noise(v*7,a*2,seed)-.5));return[(v-.5)*L,r*Math.sin(a)-off[1],r*Math.cos(a)-off[0]]},face=(a,b)=>(u,v)=>{const p=arc(a,v),q=arc(b,v),k=.006*(noise(u*9,v*5,seed+3)-.5);return[p[0],lerp(p[1],q[1],u)+k,lerp(p[2],q[2],u)+k]}
  const mid=[0,-off[1],-off[0]],hub=v=>[(v-.5)*L,mid[1],mid[2]],end=v=>(s,t)=>{const p=arc(s,v),h=cut===1?arc(.5,v).map((x,i)=>i?x*0+(arc(0,v)[i]+arc(1,v)[i])/2:x):hub(v);return[p[0]+(v?.002:-.002)*(1-t),lerp(h[1],p[1],t),lerp(h[2],p[2],t)]}
  const raw=skinOf(grain(),0xb98a58,.85),skin=skinOf(bark(),0x6b5947,.95),cap=skinOf(rings(),0xc99a66,.88)
  const geo=proto(g=>{
    mesh(g,surf(arc,n,8,{raw:true,c:[0,0,0]}),skin)
    if(cut===1)mesh(g,surf(face(1,0),4,8,{raw:true,c:[0,R,0]}),raw);if(cut===2)for(const [a,b] of [[1,-1],[-1,0]]){const f=(u,v)=>{const p=a<0?hub(v):arc(1,v),q=b<0?hub(v):arc(0,v);return[p[0],lerp(p[1],q[1],u)+.004*(noise(u*9,v*6,seed)-.5),lerp(p[2],q[2],u)]};mesh(g,surf(f,4,8,{raw:true,c:[0,R*Math.sin(w/2)*.3,R*Math.cos(w/2)*.3]}),raw)}
    for(const v of [0,1]){const e=surf(end(v),n,1,{raw:true,c:[0,0,0]}),q=e.attributes.uv,p=e.attributes.position;for(let i=0;i<q.count;i++)q.setXY(i,.5+(p.getZ(i)+off[0])/R*.46,.5+(p.getY(i)+off[1])/R*.46);mesh(g,e,cap)}
  })
  const pts=[];for(const v of [0,1]){for(let i=0;i<=(cut?7:9);i++)pts.push(arc(i/(cut?7:10),v));if(cut===2)pts.push(hub(v))}
  return{geo,shapes:[hull(pts)],mass:Math.round(L*R*R*(cut===2?.94:cut?1.57:3.14)*720*100)/100,friction:.65,bounce:.05,sound:'log',r:L/2}
}
const lip=(pts,n)=>lathe(pts,n)

// --- the kinds ---
const make={
  // 2026 plastic, 2126 the same, bleached and brittle; polypropylene is a little lighter than water.
  stool:later=>({geo:swap(stoolProto(),later?[[RED,FADED]]:[]),shapes:[{box:[.14,.027,.14],at:[0,.428,0],mass:.54},...[0,1,2,3].map(i=>{const a=i*TAU/4+TAU/8,c=Math.cos(a),s=Math.sin(a);return post([c*.205,0,s*.205],[c*.17,.41,s*.17],.022,.14)})],mass:1.1,friction:.42,bounce:.22,area:.045,sound:'stool',r:.22,float:[[0,.43,0,.48,.03],[.13,.2,.13,.12,.12],[-.13,.2,.13,.12,.12],[-.13,.2,-.13,.12,.12],[.13,.2,-.13,.12,.12]]}),
  blueStool:later=>({...kind('stool',later),geo:swap(stoolProto(),[[RED,later?FADED:BLUE]])}),
  cone:later=>({geo:swap(coneProto(),later?[[ORANGE,paint(0xb08268,.95)]]:[]),shapes:[{box:[.18,.015,.18],at:[0,.015,0],mass:1.55},hull([...ring(.132,.03),...ring(.026,.7)],1.05)],mass:2.6,friction:.7,bounce:.2,area:.09,sound:'cone',r:.2,float:[[0,.015,0,1.2,.015],[0,.3,0,.8,.1]]}),
  crate:later=>({geo:swap(crateProto(false),later?[[CRATE,paint(0x9d8a58,.95)]]:[]),shapes:[{box:[.21,.012,.16],at:[0,.012,0],mass:.5},...[-1,1].flatMap(s=>[{box:[.21,.135,.017],at:[0,.135,s*.149],mass:.32},{box:[.017,.135,.13],at:[s*.193,.135,0],mass:.23}])],mass:1.6,friction:.4,bounce:.18,area:.06,sound:'crate',r:.27,float:[[.14,.1,.1,.42,.12],[-.14,.1,.1,.42,.12],[.14,.1,-.1,.42,.12],[-.14,.1,-.1,.42,.12]]}),
  redCrate:later=>({...kind('crate',later),geo:swap(crateProto(false),[[CRATE,paint(later?0x99705a:0xb23a22,later?.95:.55)]])}),
  can:()=>can(0),can2:()=>can(1),
  bottle:later=>{const m=later?paint(0x3e5f45,.42):glassGreen;return{geo:proto(g=>{mesh(g,lip([[0,.006],[.024,.001],[.031,.004],[.0325,.012],[.0325,.135],[.029,.158],[.0155,.19],[.0135,.2],[.0135,.226],[.0162,.228],[.0162,.24],[.012,.24],[.011,.2],[0,.19]],18),m);if(!later)mesh(g,surf((u,v)=>[Math.cos(u*TAU)*.0331,.045+v*.07,-Math.sin(u*TAU)*.0331],18,1,{raw:true,c:[0,.08,0]}),skinOf(beer(),0xffffff,.45))}),shapes:[drum(.0325,.07-.069,.07+.069,.27),hull([...ring(.0325,.138,10),...ring(.015,.19,10)],.05),drum(.0162,.215-.025,.215+.025,.04)],mass:.36,friction:.35,bounce:.12,sound:'glass',r:.05,spinDrag:.7,float:[[0,.04,0,.17,.03],[0,.1,0,.2,.03],[0,.18,0,.13,.022]]}},
  brownBottle:later=>({...kind('bottle',later),geo:kind('bottle',later).geo.map(([g,m],i)=>[g,i?m:later?paint(0x7d5f3c,.45):glassBrown])}),
  paleBottle:later=>({...kind('bottle',later),geo:kind('bottle',later).geo.map(([g,m],i)=>[g,i?m:paint(0x9db7b4,.3)])}),
  carton:()=>carton(.38,.27,.28,.5),smallCarton:()=>carton(.28,.19,.2,.32),
  umbrella:()=>({geo:swap(umbrellaProto(false),[[FABRIC,paint(0x7c1f24,.42)]]),shapes:[hull([...ring(.012,.05,8),...ring(.033,.36,8),...ring(.031,.46,8),...ring(.014,.61,8)],.36),drum(.006,.7-.1,.7+.1,.04),{box:[.04,.036,.0105],at:[.036,.822,0],mass:.06}],mass:.46,friction:.5,bounce:.1,sound:'stick',r:.45}),
  pot:()=>{const r=random(5),clay=paint(0x9c4f30,.82),soil=paint(0x2a1f17,.98),green=[paint(0x4d7a45,.5),paint(0x5f8a4c,.5)];return{geo:proto(g=>{mesh(g,lip([[0,.004],[.058,0],[.062,.004],[.082,.118],[.093,.12],[.095,.125],[.095,.15],[.09,.154],[.084,.15],[.08,.125],[0,.128]],22),clay);mesh(g,lip([[.079,.126],[.04,.132],[0,.135]],14),soil);for(let i=0;i<13;i++){const a=i*2.4,l=.17-.007*i+.02*r(),q=.35+.07*i;mesh(g,surf((u,v)=>{const s=(u-.5)*2,w=.017*(1-v)**.7*(.7+.6*v),R=l*v*Math.cos(q)*(1-.12*v),y=.13+l*(v*Math.sin(q)+.18*v*v),X=s*w;return[Math.cos(a)*R-Math.sin(a)*X,y+Math.abs(s)*w*.55,Math.sin(a)*R+Math.cos(a)*X]},4,6,{two:true,raw:true}),green[i%2])}}),shapes:[hull([...ring(.062,0),...ring(.095,.125),...ring(.095,.152)])],mass:1.9,friction:.6,bounce:.06,sound:'pot',r:.1}},
  // Tea house.
  woodStool:later=>woodStool(later,later?0x686256:0x74502f,later?0x5b554b:0x4f3521),redWoodStool:later=>woodStool(later,later?0x6d5a50:0x6e3324,later?0x5b554b:0x4f3521),
  basket:later=>basket(later,.36,.12,.18,.62),flatBasket:later=>basket(later,.2,.15,.21,.55),
  hat:later=>{const w=skinOf(weave(),later?0x8b8470:0xc2a468,.8),rim=paint(later?0x716850:0x9c7c44,.7),R=.215,H=.135,f=v=>[lerp(.004,R,v),H*(1-v)**1.12];return{geo:proto(g=>{mesh(g,surf((u,v)=>{const [r,y]=f(v);return[Math.cos(u*TAU)*r,y+.0022*Math.cos(u*TAU*24)*v,Math.sin(u*TAU)*r]},48,9,{two:true,raw:true}),w);for(const v of [.35,.7])mesh(g,new T.TorusGeometry(f(v)[0]+.001,.0022,5,40),rim,0,f(v)[1],0,Math.PI/2);mesh(g,new T.TorusGeometry(R,.0055,6,44),rim,0,.002,0,Math.PI/2);ball(g,rim,0,H+.002,0,.011,.007)}),shapes:Array.from({length:10},(_,i)=>{const a=(i-.5)/10*TAU,b=(i+.5)/10*TAU;return hull([a,b].flatMap(q=>[[R,0],[.02,H*.92]].flatMap(([r,y])=>[[Math.cos(q)*r,y,Math.sin(q)*r],[Math.cos(q)*r,y-.008+(r>.1?.004:0),Math.sin(q)*r]])))}),mass:.16,friction:.6,bounce:.1,area:.1,sound:'bamboo',r:.22,drag:.2}},
  broom:later=>{const r=random(12),stick=paint(later?0x8a816c:0xa98a52,.6),twig=[paint(later?0x5f5646:0x7a5c34,.9),paint(later?0x6e6552:0x94713f,.9)],cord=paint(0x241d18,.8);return{geo:proto(g=>{rod(g,stick,0,.3,0,.004,1.3,0,.0125,9);for(let k=0;k<5;k++)mesh(g,new T.TorusGeometry(.0132,.0018,5,12),stick,.0007*k,.42+k*.19,0,Math.PI/2);for(let i=0;i<64;i++){const a=i*2.4,k=Math.sqrt(i/64),x=Math.cos(a)*k,z=Math.sin(a)*k,b=(r()-.5)*.03;tube(g,twig[i%2],[[x*.018,.4-.05*k,z*.018],[x*.045,.2,z*.024],[x*.125+b,.004+.02*r(),z*.045]],.0021,4,3)}for(const y of [.27,.33])mesh(g,new T.TorusGeometry(.027,.0045,6,16),cord,0,y,0,Math.PI/2).scale.set(1.05,.85,1)}),shapes:[drum(.0125,.83-.47,.83+.47,.34,.002),hull([[.12,.02],[.025,.36]].flatMap(([q,y])=>[-1,1].flatMap(a=>[-1,1].map(b=>[a*q,y,b*Math.min(q,.042)]))).concat([[.11,0,0],[-.11,0,0]]),.36)],mass:.7,friction:.7,bounce:.05,sound:'stick',r:.65}},
  log0:()=>logOf(3,.36,.052,0),log1:()=>logOf(8,.35,.066,1),log2:()=>logOf(14,.37,.085,2),log3:()=>logOf(21,.34,.046,0),
  coal0:()=>coal(2,.055,.017),coal1:()=>coal(5,.036,.021),
  tray:later=>({geo:proto(g=>{const m=skinOf(weave(),later?0x827a64:0xa9854c,.6),rim=paint(later?0x6b6250:0x7a5a30,.55);mesh(g,surf((u,v)=>[Math.cos(u*TAU)*v*.138,.012,Math.sin(u*TAU)*v*.138],32,3,{raw:true,two:true}),m);mesh(g,lip([[0,0],[.138,0],[.147,.004],[.149,.03],[.144,.031],[.139,.013]],36),rim)}),shapes:[{box:[.125,.006,.125],at:[0,.006,0]}],mass:.22,friction:.6,bounce:.08,sound:'bamboo',r:.15}),
  cup:()=>({geo:proto(g=>{mesh(g,lip([[0,.003],[.014,0],[.016,.004],[.026,.014],[.032,.036],[.0335,.045],[.0305,.045],[.029,.036],[.022,.015],[0,.011]],22),paint(0xd8dfd4,.18));mesh(g,lip([[.0268,.027],[0,.027]],16),paint(0x7a4a17,.08))}),shapes:[hull([...ring(.022,0,8),...ring(.033,.045,8)])],mass:.075,friction:.5,bounce:.1,sound:'cup',r:.035}),
  // 2126.
  tin:()=>({geo:proto(g=>{const m=paint(0x6b3c23,.93,.12,{finish:'rust'});mesh(g,surf((u,v)=>{const a=u*TAU,d=1-.16*Math.exp(-(((a-1.2)/.5)**2)-((v-.55)/.28)**2),q=.049*d*(1+.018*Math.sin(v*TAU*6));return[Math.cos(a)*q,v*.13,Math.sin(a)*q]},26,18,{two:true,raw:true}),m);mesh(g,lip([[0,.003],[.049,.003],[.0505,0],[.0505,.004],[0,.005]],24),m);mesh(g,new T.TorusGeometry(.049,.002,5,26),m,0,.13,0,Math.PI/2)}),shapes:[drum(.0505,.066-.066,.066+.066)],mass:.12,friction:.55,bounce:.2,sound:'can',r:.07,spinDrag:.9,float:[[0,.065,0,.02,.05]]}),
  plank0:()=>plank(1.15,.16,.024,1),plank1:()=>plank(.72,.13,.022,2),
  drift0:()=>drift([[-.55,-.01,.05],[-.2,.012,-.02],[.18,-.005,.03],[.56,.01,-.05]],.034,.017,[[.05,0,.01],[.18,.05,.11],[.27,.075,.2]]),
  drift1:()=>drift([[-.32,0,-.04],[-.05,.01,.02],[.3,0,-.02]],.026,.012,[[-.08,.005,.01],[-.13,.03,.09],[-.13,.03,.17]]),
  stone0:()=>stone(4,.17,.12,.14),stone1:()=>stone(9,.12,.09,.13),stone2:()=>stone(17,.09,.065,.08),stone3:()=>stone(23,.21,.11,.15),
  pebble0:()=>stone(31,.055,.04,.05),pebble1:()=>stone(37,.075,.05,.06)
}
const swap=(p,list)=>p.map(([g,m])=>[g,list.find(l=>l[0]===m)?.[1]||m])
const can=i=>({geo:proto(g=>{mesh(g,surf((u,v)=>[Math.cos(u*TAU)*.0326,.012+v*.093,-Math.sin(u*TAU)*.0326],24,1,{raw:true,c:[0,.06,0]}),skinOf(canArt(i),0xffffff,.32));mesh(g,lip([[0,.007],[.02,.006],[.0245,0],[.027,.002],[.0326,.012]],24),metal);mesh(g,lip([[.0326,.105],[.028,.116],[.0275,.119],[.026,.119],[.0245,.114],[0,.114]],24),metal);ball(g,paint(0x0c0d0e,.6),.012,.1142,0,.008,.0006,.006);ball(g,metal,-.004,.1152,0,.011,.001,.007)}),shapes:[drum(.0326,.0595-.0595,.0595+.0595)],mass:.05,friction:.35,bounce:.3,sound:'can',r:.05,spinDrag:.9})
const carton=(w,h,d,mass)=>({geo:proto(g=>{const s=skinOf(boxArt(0),0xffffff,.9),t=skinOf(boxArt(1),0xffffff,.9),e=.0035,pt=[];for(const x of [-1,1])for(const z of [-1,1])pt.push([x,z])
  for(const k of [-1,1]){sheet(g,s,0,h/2,k*d/2,w-e,h-e,0,k<0?Math.PI:0,0);sheet(g,t,k*w/2,h/2,0,d-e,h-e,0,k*Math.PI/2,0);sheet(g,t,0,k<0?0:h,0,d-e,w-e,-k*Math.PI/2,0,Math.PI/2)}
  slab(g,paint(0x9a744a,.92),0,h/2,0,w-.0012,h-.0012,d-.0012,.004)}),shapes:[{box:[w/2,h/2,d/2],at:[0,h/2,0]}],mass,friction:.45,bounce:.03,area:w*h,sound:'carton',r:w*.6})
const woodStool=(later,a,b)=>{const top=paint(a,later?.92:.6,0,{finish:'wood'}),leg=paint(b,.8,0,{finish:'wood'});return{geo:proto(g=>{mesh(g,lathe([[0,.3],[.135,.3],[.145,.297],[.148,.29],[.148,.272],[.143,.266],[.134,.264],[0,.264]],32),top);for(let n=0;n<4;n++){const q=n*TAU/4+.4,c=Math.cos(q),s=Math.sin(q),e=q+TAU/4;rod(g,leg,c*.095,.268,s*.095,c*.13,0,s*.13,.014,10);rod(g,leg,c*.118,.1,s*.118,Math.cos(e)*.118,.1,Math.sin(e)*.118,.008,7)}}),shapes:[drum(.148,.282-.018,.282+.018,1),...[0,1,2,3].map(n=>{const q=n*TAU/4+.4,c=Math.cos(q),s=Math.sin(q);return post([c*.13,0,s*.13],[c*.095,.265,s*.095],.0115,.15)})],mass:1.6,friction:.5,bounce:.14,area:.04,sound:'woodStool',r:.17}}
const basket=(later,h,r0,r1,mass)=>{const c1=paint(later?0x7a7058:0x9a7b48,.8),c2=paint(later?0x625a46:0x6f5530,.8);return{geo:proto(g=>{
  const R=v=>lerp(r0,r1,v**.7),n=36;mesh(g,surf((u,v)=>{const a=u*TAU,k=R(v)+.0035*Math.sin(u*n*Math.PI)*Math.sin(v*17*Math.PI);return[Math.cos(a)*k,.006+v*(h-.012),Math.sin(a)*k]},n*3,34,{two:true,raw:true}),c1)
  for(let i=0;i<18;i++){const a=i/18*TAU,p=[];for(let k=0;k<=4;k++)p.push([Math.cos(a)*(R(k/4)+.0045),.006+(h-.012)*k/4,Math.sin(a)*(R(k/4)+.0045)]);tube(g,c2,p,.0036,6,4)}
  mesh(g,lathe([[0,.006],[r0,.006],[r0,.012],[0,.012]],24),c1);for(const [y,r,k] of [[h-.006,r1,.009],[h-.022,r1-.002,.006],[.01,r0+.002,.008]])mesh(g,new T.TorusGeometry(r,k,6,40),c2,0,y,0,Math.PI/2)
  for(const s of [-1,1])tube(g,c2,[[s*r1,h-.02,-.045],[s*(r1+.02),h+.035,-.028],[s*(r1+.022),h+.042,0],[s*(r1+.02),h+.035,.028],[s*r1,h-.02,.045]],.006,12,5)}),
  shapes:[drum(r0,.006-.006,.006+.006,mass*.25),...wall(12,r0+.004,r1+.006,0,h,.012,mass*.75)],mass,friction:.6,bounce:.12,area:r1*h*1.5,sound:'basket',r:r1+.03,drag:.1}}
const coal=(seed,l,r)=>{const f=(u,v)=>{const a=u*TAU,k=r*(1+.3*(noise(Math.cos(a)*2+seed,1,Math.sin(a)*2)-.5));return[(v-.5)*2*l+.007*(noise(u*8,v*9,seed)-.5),k*Math.sin(a),k*Math.cos(a)]},c=paint(0x1d1b1a,.62);return{geo:proto(g=>{mesh(g,surf(f,9,1,{raw:true,c:[0,0,0]}),c);for(const v of [0,1])mesh(g,surf((u,t)=>{const p=f(u,v);return[p[0]*(t<.5?.93:1),p[1]*t,p[2]*t]},9,2,{raw:true,c:[0,0,0]}),c)}),shapes:[hull([0,1].flatMap(v=>Array.from({length:8},(_,i)=>f(i/8,v))))],mass:.03+l*r*18,friction:.7,bounce:.1,sound:'coal',r:l}}
const plank=(L,w,t,seed)=>{const m=skinOf(grain(),seed>1?0x8a8272:0x8f7f66,.93),iron=paint(0x4c2c1c,.95,.1,{finish:'rust'});return{geo:proto(g=>{mesh(g,surf((u,v)=>{const a=u*4,k=Math.floor(a)%4,s=a-Math.floor(a),X=w/2*(1-.05*noise(v*5,seed,1)),Y=t/2,p=[[lerp(-X,X,s),Y],[X,lerp(Y,-Y,s)],[lerp(X,-X,s),-Y],[-X,lerp(-Y,Y,s)]][k];const jag=v<=0||v>=1?.03*(noise(p[0]*40,seed,v*9)-.5):0;return[(v-.5)*L+jag,p[1],p[0]]},0,0,{c:[0,0,0],us:[0,.0001,.2499,.25,.2501,.4999,.5,.5001,.7499,.75,.7501,1],vs:[0,.2,.4,.6,.8,1]}),m)
  for(const e of [-1,1]){box(g,m,e*(L/2-.004),0,0,.012,t*.96,w*.94);for(const s of [-1,1])ball(g,iron,e*(L/2-.07),t/2,s*w*.28,.007,.003)}}),shapes:[{box:[L/2,t/2,w/2]}],mass:Math.round(L*w*t*560*100)/100,friction:.6,bounce:.06,sound:'plank',low:true,r:L/2,float:[-1,1].flatMap(a=>[-1,1].map(b=>[a*L*.3,0,b*w*.28,L*w*t*250,t/2]))}}
const drift=(a,r0,r1,b)=>{const m=skinOf(grain(),0x9c9484,.93),mass=.55;return{geo:proto(g=>{mesh(g,limb(a,r0,r1,11,18,3),m);mesh(g,limb(b,r1,r1*.4,8,8,5),m)}),shapes:limbs([[a,r0,r1,.8],[b,r1*.95,r1*.45,.2]],mass),mass,friction:.6,bounce:.08,sound:'log',r:.5,float:[...a.map((p,i)=>[...p,.24*lerp(1.25,.6,i/(a.length-1)),.028]),[...b[2],.09,.012]]}}
const stone=(seed,a,b,c)=>{const s=rubble(seed,a,b,c),m=paint([0x7d7a70,0x8a8272,0x6d6c66][seed%3],.92,0,{finish:'stone'});return{geo:[[s.g.setAttribute('uv',new T.BufferAttribute(new Float32Array(s.g.attributes.position.count*2),2)),m]],shapes:[s.shape],mass:s.mass,friction:.75,bounce:.04,sound:'stone',r:s.r}}

// Kinds that only one place has: addKinds({name:later=>({geo,shapes,mass,...})}) before the first use. Prefix the names with the place.
export const addKinds=o=>{for(const k in o){if(make[k]&&make[k]!==o[k])throw Error('thing already exists: '+k);make[k]=o[k]}}
export {drum,hull,post,ring,skinOf,wall}
const made=new Map()
export function kind(name,later=false){const k=name+later;if(!made.has(k)){if(!make[name])throw Error('unknown thing '+name);made.set(k,make[name](later))}return made.get(k)}
// Lowest point of a kind once turned by q: what it stands on.
export function lowest(shapes,q){
  let low=1e9;const v=new T.Vector3(),t=new T.Quaternion(),see=(s,x,y,z)=>{v.set(x,y,z);if(s.turn)v.applyQuaternion(t.set(...s.turn));if(s.at)v.add({x:s.at[0],y:s.at[1],z:s.at[2]});low=Math.min(low,v.applyQuaternion(q).y)}
  for(const s of shapes){
    if(s.hull)for(let i=0;i<s.hull.length;i+=3)see(s,s.hull[i],s.hull[i+1],s.hull[i+2])
    else if(s.box)for(const a of [-1,1])for(const b of [-1,1])for(const c of [-1,1])see(s,a*s.box[0],b*s.box[1],c*s.box[2])
  }
  return low
}
