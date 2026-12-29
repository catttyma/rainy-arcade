// The main tea table before the big window, brewing in three presses, two simpler tables; and what is left of them in 2126.
import * as T from 'three/webgpu'
import {Fn,If,abs,attribute,cameraPosition,cos,cross,dot,float,fract,length,mix,normalWorld,normalize,positionGeometry,positionViewDirection,positionWorld,sin,smoothstep,texture,uniform,uv,vec2,vec3,vec4} from 'three/tsl'
import {box,group,label,mesh,paint,random,rod} from '../kit.js'
import {deeds} from '../deeds.js'
import {irradiance,noiseA,seconds} from '../engine/shared.js'
import {table} from './tea-plan.js'
import {room} from './tea-air-kit.js'
import {TAU,circle,lathe,slab,surf,track,tube} from './props_lib.js'
import {clamp,damp,ease,fern,fuse,holder,keys,leafy,part} from './tea-props-kit.js'

const TOP=table.top,TRAY=TOP+.034,HOLE=[-.62,-.33,-.09,.2]                      // hole in the table: x0 x1 z0 z1
const STOVE=[-.475,.055],POT=[-.02,TRAY,-.02],JUG=[.125,TRAY,-.03],CUP=[.235,TRAY,-.115],TALL=[.3,TRAY,-.075]
const clay=paint(0x7d3f28,.72),clayDark=paint(0x5e2d1d,.75),china=paint(0xe6e4da,.22),celadon=paint(0x9fb5a2,.2),ironK=paint(0x2b2a29,.5,.55),bamboo=paint(0x8c7350,.55),bambooDark=paint(0x5f4830,.6),brass=paint(0xa37c3c,.35,.8)

function woodTop(later){
  return label(1280,720,(c,w,h)=>{
    const r=random(31);c.fillStyle=later?'#6b665d':'#5a3c26';c.fillRect(0,0,w,h)
    // Long grain that bends around three knots.
    const knots=[[.17,.8,36],[.63,.2,28],[.86,.66,44]],bend=(x,y)=>{let d=0;for(const [a,b,s] of knots){const u=(x-a*w)/s/2.6,v=y-b*h;d+=Math.sign(v||1)*s*.9*Math.exp(-u*u-Math.abs(v)/s/1.6)}return d}
    for(let i=0;i<250;i++){const y=r()*h,l=r();c.strokeStyle=later?(l<.55?`rgba(52,48,42,${.12+r()*.3})`:`rgba(160,154,142,${.1+r()*.2})`):(l<.6?`rgba(34,18,9,${.12+r()*.3})`:`rgba(150,100,58,${.07+r()*.17})`);c.lineWidth=.8+r()*(l<.1?7:2.6);c.beginPath()
      const p=r()*9;for(let x=-10;x<=w+20;x+=20){const Y=y+Math.sin(x*.004+p)*7+Math.sin(x*.013+y)*2;c.lineTo(x,Y+bend(x,Y))}c.stroke()}
    for(const [a,b,s] of knots){for(let k=6;k>0;k--){c.fillStyle=k<3?(later?'#4a453d':'#2c180d'):k%2?(later?'rgba(80,75,66,.5)':'rgba(62,36,20,.5)'):(later?'rgba(110,104,92,.5)':'rgba(92,60,37,.5)');c.beginPath();c.ellipse(a*w+k*1.6,b*h-k*.7,s*.17*k,s*(.075+.012*(k%3))*k,.12*k-.3,0,7);c.fill()}}
    for(let i=0;i<7;i++){const y=r()*h,x=r()*w*.7;c.strokeStyle='rgba(12,7,4,.75)';c.lineWidth=1.4+r()*1.6;c.beginPath();for(let k=0;k<9;k++)c.lineTo(x+k*w*.04,y+Math.sin(k+i)*4);c.stroke()}
    if(!later){for(const [x,y,s] of [[.74,.36,34],[.78,.4,34],[.5,.77,30],[.3,.3,40]]){c.strokeStyle='rgba(20,9,4,.3)';c.lineWidth=5;c.beginPath();c.arc(x*w,y*h,s,.4,6.1);c.stroke()}
      const g=c.createRadialGradient(w*.55,h*.4,60,w*.55,h*.4,w*.5);g.addColorStop(0,'rgba(190,130,78,.16)');g.addColorStop(1,'rgba(10,5,2,.28)');c.fillStyle=g;c.fillRect(0,0,w,h)}
  },0,later?.9:.42)
}
// Thick slab with a wavy live edge and the hole for the stove.
function bigTable(p,later){
  const W=table.w,D=table.d,r=random(12),out=[],wave=t=>.012*Math.sin(t*9+1)+.008*Math.sin(t*23)
  for(let i=0;i<=24;i++){const t=i/24;out.push([-W/2+W*t,-D/2+.012+wave(t)])}
  for(let i=0;i<=24;i++){const t=i/24;out.push([W/2-W*t,D/2-.012+wave(t+3)])}
  const s=new T.Shape(out.map(a=>new T.Vector2(a[0],-a[1]))),[x0,x1,z0,z1]=HOLE,h=new T.Path([[x0,-z0],[x0,-z1],[x1,-z1],[x1,-z0]].map(a=>new T.Vector2(...a)));s.holes.push(h)
  const top=new T.ShapeGeometry(s),u=top.attributes.uv,q=top.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,clamp(q.getX(i)/W+.5,.002,.998),clamp(q.getY(i)/D+.5,.002,.998))
  const old=paint(later?0x5f5a50:0x4a2f1d,.75,0,{finish:'wood'}),dark=paint(later?0x3c3a34:0x241610,.85)
  const side=new T.ExtrudeGeometry(s,{depth:.079,bevelEnabled:false});for(let i=0,U=side.attributes.uv;i<U.count;i++)U.setXY(i,0,0)
  mesh(p,side,old,0,TOP-.0805,0,-Math.PI/2);mesh(p,top,woodTop(later),0,TOP,0,-Math.PI/2)
  for(const x of [-.6,.58]){slab(p,old,x,.17,0,.1,.34,.62,.012);slab(p,old,x,.03,0,.15,.06,.72,.012)}
  slab(p,old,0,.11,0,1.16,.09,.05,.008);box(p,dark,.65,.11,0,.03,.05,.03)
  // Lined box that holds the stove.
  const lin=paint(later?0x5b4636:0x2a2725,.7,later?0:.3,{finish:later?'rust':'plain'}),cx=(x0+x1)/2,cz=(z0+z1)/2,w=x1-x0,d=z1-z0;for(const t of [-1,1]){box(p,lin,cx+t*w/2,.28,cz,.012,.27,d);box(p,lin,cx,.28,cz+t*d/2,w,.27,.012)}
  box(p,lin,cx,.146,cz,w,.012,d);for(const t of [-1,1]){box(p,brass,cx+t*w/2,TOP+.001,cz,.014,.004,d+.014);box(p,brass,cx,TOP+.001,cz+t*d/2,w,.004,.014)}
}
const cup=(p,m,x,y,z,k=1,tall=false)=>mesh(p,lathe(tall?[[0,0],[.013,0],[.0135,.003],[.0145,.05],[.0155,.056],[.0138,.055],[.0125,.004],[0,.004]]:[[0,0],[.013,0],[.0132,.004],[.022,.012],[.029,.03],[.0305,.032],[.0285,.031],[.021,.013],[0,.007]],22),m,x,y,z).scale.setScalar(k)
const kettleGeo=()=>fuse(g=>{
  mesh(g,lathe([[0,0],[.07,.002],[.088,.022],[.094,.048],[.086,.08],[.058,.1],[.052,.103]],32),ironK);mesh(g,lathe([[0,.128],[.008,.127],[.0105,.118],[.005,.112],[.02,.109],[.05,.105],[.056,.1],[0,.099]],24),ironK)
  for(const y of [.034,.045,.056])mesh(g,new T.TorusGeometry(.0935-.03*Math.abs(y-.046),.0014,4,36),ironK,0,y,0,Math.PI/2)
  const c=track([[0,.076,.045,.017],[.5,.112,.066,.0115],[.85,.128,.094,.008],[1,.137,.1,.0072]]);mesh(g,surf((u,v)=>{const [x,y,r]=c(v),[a,b]=c(Math.min(1,v+.05)),[a0,b0]=c(Math.max(0,v-.05)),l=Math.hypot(a-a0,b-b0),q=u*TAU;return[x-(b-b0)/l*Math.cos(q)*r,y+(a-a0)/l*Math.cos(q)*r,Math.sin(q)*r]},12,10),ironK)
  for(const s of [-1,1])mesh(g,new T.TorusGeometry(.009,.003,5,12),ironK,s*.06,.1,0);tube(g,ironK,[[-.06,.106,0],[-.074,.15,0],[-.045,.2,0],[0,.214,0],[.045,.2,0],[.074,.15,0],[.06,.106,0]],.0042,26,7)
  tube(g,bambooDark,[[-.034,.205,0],[0,.215,0],[.034,.205,0]],.0085,8,8)
})
const potGeo=()=>fuse(g=>{
  mesh(g,lathe([[0,0],[.02,0],[.021,.003],[.031,.01],[.0375,.024],[.035,.038],[.024,.047],[.0215,.0485],[.0205,.047],[.0225,.044],[.033,.036],[.034,.024],[.02,.006],[0,.005]],30),clay)
  const c=track([[0,.03,.02,.0085],[.55,.05,.031,.0058],[1,.063,.046,.0042]]);mesh(g,surf((u,v)=>{const [x,y,r]=c(v),q=u*TAU;return[x-.55*Math.cos(q)*r,y+.8*Math.cos(q)*r,Math.sin(q)*r]},10,8),clay)
  tube(g,clay,[[-.032,.036,0],[-.05,.043,0],[-.06,.032,0],[-.053,.016,0],[-.035,.014,0]],.0032,16,6)
})
const lidGeo=()=>fuse(g=>mesh(g,lathe([[0,.017],[.004,.0165],[.006,.013],[.003,.0095],[.006,.0075],[.018,.0045],[.0235,.001],[.0225,-.0005],[0,-.0005]],24),clay))
const poseTip=(tip,angle,x,y)=>{const c=Math.cos(angle),s=Math.sin(angle);return[x-(tip[0]*c-tip[1]*s),y-(tip[0]*s+tip[1]*c)]}
const KT=[.139,.1],PT=[.0645,.0465]                                             // spout tips in the local frames of kettle and pot

export function buildTea(ctx){
  const {now,later,root,shared}=ctx,at=[table.x,table.y,table.z],p=group(root,...at),A=(x,y,z)=>[at[0]+x,at[1]+y,at[2]+z]
  bigTable(p,later);ctx.obstacles.push([at[0]-table.w/2,at[2]-table.d/2,at[0]+table.w/2,at[2]+table.d/2,at[1],at[1]+TOP])
  // Round rush cushions and one low stool against the wall.
  const rush=paint(later?0x5d5a40:0x8f7a48,.95),rushD=paint(later?0x4a4a34:0x6d5a34,.95)
  for(const [x,z,s] of later?[[-.33,-.74,.8],[.9,.62,.7]]:[[-.33,-.74,1],[.36,-.77,1],[.52,.68,1]]){const g=group(p,x,.004,z,x*3);if(later){g.rotation.z=.1;g.position.y=.012}
    mesh(g,surf((u,v)=>{const a=u*TAU,q=v*Math.PI,R=(.21*Math.min(1,Math.sin(q)**.4))*(1+.006*Math.sin(a*30));return[Math.cos(a)*R,.032*s-.032*s*Math.cos(q)**3*1-.004*Math.sin(Math.min(R,.2)*150),Math.sin(a)*R]},60,24),rush);mesh(g,new T.TorusGeometry(.2,.007,5,40),rushD,0,.035*s,0,Math.PI/2)}
  {const g=group(p,-1.12,0,.02,.12),w=paint(later?0x5d574c:0x5b3a22,.8,0,{finish:'wood'});if(later){g.rotation.x=1.45;g.position.y=.15}slab(g,w,0,.265,0,.27,.035,.4,.01);for(const s of [-1,1]){slab(g,w,0,.125,s*.14,.22,.25,.03,.006,s*.06)}slab(g,w,0,.12,0,.03,.045,.28,.004);if(now)ctx.obstacles.push([at[0]-1.27,at[2]-.2,at[0]-.98,at[2]+.24,at[1],at[1]+.28])}
  simple(ctx,later)
  if(later){leftovers(ctx,p,A);return null}

  // --- things that never move ---
  const stove=group(p,STOVE[0],.153,STOVE[1]);mesh(stove,lathe([[0,.0],[.075,0],[.085,.02],[.108,.1],[.116,.2],[.118,.25],[.104,.252],[.1,.2],[.094,.17],[0,.16]],30),clayDark)
  for(let i=0;i<3;i++){const a=i*TAU/3+.5;slab(stove,clayDark,Math.cos(a)*.1,.262,Math.sin(a)*.1,.034,.034,.026,.006,0,-a,0)}
  const r=random(8),ember=paint(0xff5a1c,.8),ash=paint(0x191412,.95),hot=new T.Group();for(let i=0;i<26;i++){const a=r()*6.3,q=Math.sqrt(r())*.085;slab(i%2?hot:stove,i%2?ember:ash,Math.cos(a)*q,.172+r()*.016,Math.sin(a)*q,.026+r()*.014,.018,.02+r()*.014,.005,r(),r()*3,r())}
  { // The heat wanders slowly from piece to piece; their sum stays the same, so the light on the table does not pulse.
    const g=fuse(q=>{for(const o of [...hot.children])q.add(o)}),m=new T.MeshBasicNodeMaterial(),p=positionWorld,n=texture(noiseA,p.xz.mul(1.7).add(vec2(seconds.mul(.006),seconds.mul(-.004)))).level(float(0)),h=smoothstep(.25,.75,n.r.mul(.55).add(n.b.mul(.45))),up=normalWorld.y.mul(.5).add(.5)
    m.colorNode=mix(vec3(.32,.03,.006),vec3(4.6,1.25,.2),h.mul(h)).mul(up.mul(.35).add(.75))
    const o=new T.Mesh(g,m);o.position.set(...A(STOVE[0],.153,STOVE[1]));o.castShadow=false;ctx.scene.add(o)
  }
  ctx.lamp(...A(STOVE[0],.52,STOVE[1]),0xff6a2c,.1,{range:2})
  tray(p,bamboo,bambooDark)
  cup(p,china,...TALL,1,true);for(const [x,z] of [[.215,.045],[.29,.035],[.262,.105]])cup(p,china,x,TRAY,z);cup(p,china,...CUP)
  // Caddy with a paper band, scoop with leaves on its rest, folded towel, a lidded bowl.
  const caddy=group(p,.56,TOP,.17,.4),band=label(256,128,(c,w,h)=>{c.fillStyle='#cdbb92';c.fillRect(0,0,w,h);c.strokeStyle='#7c2f20';c.lineWidth=5;c.strokeRect(8,8,w-16,h-16);c.fillStyle='#2a1a12';c.font='52px "DFKai-SB","BiauKai","KaiTi",serif';c.textAlign='center';c.textBaseline='middle';c.fillText('山霧',w/2,h/2+2)},0,.8)
  mesh(caddy,lathe([[0,0],[.038,0],[.042,.006],[.043,.078],[.034,.09],[.031,.092],[0,.092]],28),celadon);mesh(caddy,lathe([[0,.122],[.029,.121],[.033,.117],[.034,.093],[0,.092]],24),paint(0x5a3a22,.5));mesh(caddy,surf((u,v)=>{const a=(u-.5)*1.7-Math.PI/2;return[Math.cos(a)*.0438,.018+v*.045,Math.sin(a)*.0438]},14,1,{c:[0,.04,0],raw:true}),band)
  const sc=group(p,.46,TOP+.004,-.2,.42);mesh(sc,surf((u,v)=>{const a=(u-.5)*2.7,w=.0165-.005*v*v;return[Math.sin(a)*w,.012-Math.cos(a)*w*.72+.012*v*v,(v-.5)*.16]},12,10,{two:true}),bamboo);const leaf=paint(0x23251a,.9);for(let i=0;i<34;i++){const o=mesh(sc,new T.IcosahedronGeometry(.0034,0),leaf,(r()-.5)*.017,.0045+r()*.004,-.06+r()*.062);o.scale.set(1,.8,1.4);o.rotation.set(r()*3,r()*3,0)}
  const towel=paint(0x7f7763,.98),tw=group(p,.4,TOP+.002,.235,-.12);for(let i=0;i<3;i++)mesh(tw,surf((u,v)=>[(u-.5)*(.125-.002*i),.006+i*.0085+.0045*(1-Math.abs(u*2-1)**8)*(1-Math.abs(v*2-1)**8)+.0012*Math.sin(u*9+i)+.001*Math.sin(v*7+i*2),(v-.5)*.09],14,10),i===1?paint(0x6f6856,.98):towel)
  rod(p,bambooDark,.6,TOP+.006,-.12,.63,TOP+.006,.03,.0022,6);slab(p,bambooDark,.615,TOP+.002,-.05,.03,.004,.02,.001)

  // A stick of incense in a small celadon dish, at the corner nobody reaches over.
  const INC=[.16,TOP,.3];mesh(p,lathe([[0,0],[.02,0],[.03,.007],[.028,.009],[.012,.005],[.005,.014],[0,.014]],22),celadon,...INC);rod(p,paint(0x4a2a1c,.95),INC[0],TOP+.01,INC[2],INC[0]+.012,TOP+.118,INC[2],.0011,5);mesh(p,new T.SphereGeometry(.0017,6,5),paint(0xff5a20,.8,0,{glow:2.2}),INC[0]+.0121,TOP+.119,INC[2])
  thread(ctx,[at[0]+INC[0]+.012,at[1]+TOP+.121,at[2]+INC[2]])
  // --- things that move ---
  const t=holder(ctx,...at),kettle=part(ctx,kettleGeo(),t),pot=part(ctx,potGeo(),t),lid=part(ctx,lidGeo(),pot),K0=[STOVE[0],.153+.279,STOVE[1]],LID=[0,.0485,0]
  // Glass pitcher with a strainer across its mouth; amber tea in pitcher and cup.
  const mode={k:0},glassM=new T.MeshStandardNodeMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,roughness:.06,color:0xcfdcd6});const nv=abs(dot(normalWorld,normalize(cameraPosition.sub(positionWorld))));glassM.opacityNode=mix(float(.62),float(.09),smoothstep(0,.75,nv))
  const jug=new T.Mesh(lathe([[0,.002],[.024,0],[.029,.005],[.0335,.03],[.031,.055],[.034,.074]],30),glassM);jug.position.set(...JUG);jug.renderOrder=4;t.add(jug)
  const rim=part(ctx,fuse(g=>{mesh(g,new T.TorusGeometry(.034,.0012,5,32),china,0,.074,0,Math.PI/2);tube(g,china,[[-.0,.066,.032],[0,.066,.05],[0,.04,.055],[0,.02,.034]],.0028,14,6)
    mesh(g,lathe([[.034,.079],[.031,.0795],[.024,.071],[.008,.062],[0,.061]],24),brass);rod(g,brass,.03,.079,0,.074,.081,0,.0021,6);tube(g,brass,[[-.032,.079,0],[-.043,.0775,0]],.002,3,5)}),t,...JUG)
  const tea=new T.MeshStandardNodeMaterial({transparent:true,roughness:.05,metalness:0});tea.colorNode=mix(vec3(.5,.17,.018),vec3(.3,.075,.006),smoothstep(.2,1,nv));tea.opacityNode=float(.9);tea.emissiveNode=irradiance('now',positionWorld,vec3(0,1,0)).mul(vec3(.045,.012,.001))
  const inJug=new T.Mesh(lathe([[0,.003],[.0225,.003],[.0275,.006],[.032,.03],[.0314,.042],[0,.042]],26),tea),inCup=new T.Mesh(new T.CircleGeometry(1,24).rotateX(-Math.PI/2),tea);inJug.position.set(...JUG);inJug.renderOrder=3;t.add(inJug,inCup);inCup.renderOrder=3;inCup.position.set(CUP[0],0,CUP[2])
  for(const m of [jug,inJug,inCup])m.castShadow=false
  const stream=pouring(ctx,t),steam=vapour(ctx,at)
  const st={stage:0,run:-1,t:0,rate:1,queue:false,from:null,blend:1,rock:[9,9],cup:0,jug:0,heat:0,pot:0,flow:0},sound=(k,q,o)=>shared.audio?.use(k,{x:at[0]+q[0],y:at[1]+TOP,z:at[2]+q[2],...o})
  const names=['溫壺','注水','倒茶'],length=[5.0,5.4,5.3]
  ctx.use({id:'tea',x:at[0]+.02,y:at[1]+TOP+.06,z:at[2],r:.42,reach:2.1,label:()=>st.run<0?names[st.stage]:st.run<2&&!st.queue?names[st.run+1]:null,act(){if(st.run<0)begin();else if(st.run<2)st.queue=true}})
  // Pressed during a step, the next one follows in the same movement. `held`: the kettle is still in the hand.
  const begin=(held=false)=>{st.run=st.stage;st.queue=false;st.said=0;st.t=held?.35:0;st.rate=1.3;st.from=held?[kettle.position.x,kettle.position.y,kettle.position.z,kettle.rotation.z]:null;st.blend=0;if(!held)sound(st.stage===2?'cup':'kettle',st.stage===2?POT:K0,{part:'lift'})}
  const say=(n,when,k,q,o)=>{if(st.said===n&&st.t>=when){st.said=n+1;sound(k,q,o)}}
  // Reaching and putting back go quicker than pouring: pours run at the speed of water.
  const slow=[[1.6,3.9],[1.7,4.3],[1.15,4.15]]
  // Kettle poses: at rest, lifted, over the pot with little and with full tilt.
  const over=(a,dx=0,h=.118)=>[...poseTip(KT,a,POT[0]-.004+dx,TRAY+h),POT[2],a],rest=[...K0,0],lift=[K0[0]+.02,K0[1]+.13,K0[2]*.7,.03]
  // Timed to the sounds: kettle 3.4 s, pour 2.8 s, cup .9 s.
  const kWarm=[[0,...rest],[.8,...lift],[1.35,...over(-.25,0,.15)],[1.7,...over(-.62,-.012)],[2.4,...over(-.66,.012)],[3.1,...over(-.64,-.01)],[3.7,...over(-.67,.006)],[4.0,...over(-.2,0,.15)],[4.4,...lift],[5.0,...rest]]
  const kFill=[[0,...rest],[.95,...lift],[1.45,...over(-.25,0,.17)],[1.8,...over(-.62,0,.135)],[2.4,...over(-.68,0,.155)],[3.3,...over(-.68,0,.135)],[4.1,...over(-.66,0,.12)],[4.4,...over(-.2,0,.16)],[4.8,...lift],[5.4,...rest]]
  const lids=[[0,...LID,0],[.3,...LID,0],[.75,-.01,.1,-.03,.1],[1.25,-.012,.004,-.082,.0],[4.35,-.012,.004,-.082,0],[4.8,-.004,.1,-.02,.08],[5.3,...LID,0],[5.4,...LID,0]]
  const pOver=(a,q,h)=>[...poseTip(PT,a,q[0]-.004,TRAY+h),q[2],a],pr=[...POT,0]
  const kPour=[[0,...pr],[.55,POT[0]-.015,TRAY+.1,POT[2],0],[1.05,...pOver(-.35,JUG,.125)],[1.3,...pOver(-1.0,JUG,.115)],[2.3,...pOver(-1.22,JUG,.118)],[2.55,...pOver(-.45,JUG,.13)],[2.95,...pOver(-.4,CUP,.092)],[3.2,...pOver(-1.12,CUP,.075)],[4.0,...pOver(-1.3,CUP,.078)],[4.3,...pOver(-.4,CUP,.1)],[4.75,POT[0]-.01,TRAY+.09,POT[2],0],[5.3,...pr]]
  const q=[],put=(o,a)=>{o.position.set(a[0],a[1],a[2]);o.rotation.z=a[3]},tip=(o,l)=>{const c=Math.cos(o.rotation.z),s=Math.sin(o.rotation.z);return[o.position.x+l[0]*c-l[1]*s,o.position.y+l[0]*s+l[1]*c,o.position.z]}
  const win=(t,a,b)=>clamp((t-a)/.22)*(t<b?1:0),clear=[.8,.9,.95],amber=[.75,.33,.06]
  ctx.update((time,dt)=>{
    let k=null,flow=null,hot=0
    if(st.run>=0){const n=st.run;st.rate=damp(st.rate,st.t<slow[n][0]?1.35:st.t<slow[n][1]?1:1.4,9,dt);st.t+=dt*st.rate;st.blend+=dt;const e=st.t
      if(n===0){k=keys(kWarm,e,q);put(kettle,k);flow=[1.7,3.85,kettle,KT,TRAY+.052,clear,.0021,POT[0]-.002,POT[2]];say(0,1.7,'pour',POT,{len:2.15});say(1,4.86,'kettle',K0,{part:'set'});st.cup=Math.min(st.cup,1-ease(e/1.6));st.jug=Math.min(st.jug,1-ease(e/1.6));if(e>1.8)pot.userData.wet=damp(pot.userData.wet,1,3,dt);hot=e>1.8?.55:0}
      if(n===1){k=keys(kFill,e,q);if(st.from&&st.blend<.6){const w=ease(st.blend/.6);for(let i=0;i<4;i++)k[i]=st.from[i]+(k[i]-st.from[i])*w}put(kettle,k);keys(lids,e,q);lid.position.set(q[0],q[1],q[2]);lid.rotation.z=q[3];flow=[1.8,4.25,kettle,KT,TRAY+.02,clear,.0023,POT[0],POT[2]];say(0,1.8,'pour',POT,{len:2.45});say(1,5.16,'cup',POT);say(2,5.28,'kettle',K0,{part:'set'});hot=e>2?1:0}
      if(n===2){k=keys(kPour,e,q);put(pot,k);flow=e<2.8?[1.22,2.42,pot,PT,TRAY+.066,amber,.0017,JUG[0],JUG[2]]:[3.12,4.12,pot,PT,TRAY+.008+.018*st.cup,amber,.0016,CUP[0],CUP[2]];say(0,1.22,'pour',JUG,{len:1.2,f:[620,1080]});say(1,3.12,'pour',CUP,{len:1,f:[820,1380]});say(2,5.16,'cup',POT)
        if(e>1.4)st.jug=Math.max(st.jug,ease((e-1.4)/1.2));if(e>3.27)st.cup=Math.max(st.cup,ease((e-3.27)/1))}
      if(n===0&&st.queue&&e>4.15){st.stage=1;begin(true)}
      else if(e>=length[n]){st.rock[n===2?1:0]=0;const next=st.queue;st.run=-1;st.stage=(n+1)%3;put(kettle,rest);put(pot,pr);lid.position.set(...LID);lid.rotation.z=0;flow=null;if(n===2)deeds.set('tea');if(next)begin()}
    }
    // Set down, the vessel rocks once on its foot.
    st.rock[0]+=dt;st.rock[1]+=dt;const rock=(t,a)=>t<.8?a*Math.exp(-8*t)*Math.sin(26*t):0;if(st.run<0||st.run===2)kettle.rotation.z=rock(st.rock[0],.03);if(st.run!==2)pot.rotation.z=rock(st.rock[1],.022)
    if(st.run<0||st.run!==0)pot.userData.wet=damp(pot.userData.wet,0,.09,dt)
    if(flow){const [a,b,o,l,y,c,w,x,z]=flow,e=st.t;stream.set(tip(o,l),[x,y,z],clamp((e-a)/.2),clamp((e-b)/.2),c,w)}else stream.hide()
    inJug.visible=st.jug>.01;inJug.scale.set(1,Math.max(.02,st.jug),1);inCup.visible=st.cup>.01;const lv=st.cup;inCup.position.y=TRAY+.0085+.0175*lv;inCup.scale.setScalar(.0105+.0165*Math.sqrt(lv))
    st.heat=damp(st.heat,st.cup>.5?1.5:0,1.4,dt);st.pot=damp(st.pot,Math.max(hot,st.stage===2&&st.run<0?.25:0),1.6,dt)
    const kt=tip(kettle,KT);steam.set(0,kt[0],kt[1],kt[2],st.run===0||st.run===1?.55:1);steam.set(1,POT[0],TRAY+.055,POT[2],st.pot);steam.set(2,CUP[0],TRAY+.03,CUP[2],st.heat);steam.set(3,JUG[0],TRAY+.075,JUG[2],st.heat*.3)
  })
  put(kettle,rest);put(pot,pr);lid.position.set(...LID)
  return st
}
function tray(p,a,b,f=1){
  const g=group(p,.14,TOP,-.005);for(const s of [-1,1]){slab(g,b,0,.014,s*.158,.52,.028,.016,.004);slab(g,b,s*.253,.014,0,.016,.028,.316,.004)}
  box(g,paint(0x2a1d13,.5),0,.004,0,.5,.004,.3);for(let i=0;i<21;i++)if(f===1||i%5!==2)slab(g,a,-.234+i*.0234,.0285,0,.0195,.011,.302,.003)
}
// Two square tables with stools. Clear ways: door (x 3..4.4, z 4.7) - bridge room (x 1.5, z 11..14) - stair head (x 8.3, z 7.5).
function simple(ctx,later){
  const {root}=ctx,r=random(44),w=paint(later?0x625d53:0x6a4529,.72,0,{finish:'wood'}),d=paint(later?0x56524a:0x4d311d,.78,0,{finish:'wood'})
  for(const [i,x,z,a,seats] of [[0,6.15,13.55,.02,[[-.62,.05],[.66,-.1],[-.05,-.68]]],[1,2.45,6.6,-.04,[[-.02,.68],[.06,-.68]]]]){
    const g=group(root,x,6.4,z,a);if(later){g.rotation.z=i?.05:-.2;g.position.y-=i?.02:.12}
    slab(g,w,0,.66,0,.8,.035,.8,.006);for(const s of [-1,1]){slab(g,d,s*.35,.6,0,.03,.08,.68,.004);slab(g,d,0,.6,s*.35,.68,.08,.03,.004);for(const t of [-1,1])slab(g,d,s*.35,.32,t*.35,.05,.645,.05,.006);slab(g,d,s*.35,.16,0,.026,.04,.66,.004)}
    ctx.obstacles.push([x-.41,z-.41,x+.41,z+.41,6.4,7.1])
    seats.forEach(([sx,sz],k)=>{const f=later&&(k+i)%2===0,q=group(root,x+sx,6.4,z+sz,r()*3);if(f){q.rotation.z=1.5;q.position.y+=.15}
      mesh(q,lathe([[0,.43],[.14,.43],[.152,.424],[.152,.402],[.14,.396],[0,.396]],24),w);for(let n=0;n<4;n++){const b=n*TAU/4+.4,c=Math.cos(b),s=Math.sin(b);rod(q,d,c*.1,.4,s*.1,c*.145,0,s*.145,.014,8)}for(let n=0;n<4;n++){const b=n*TAU/4+.4,e=b+TAU/4;rod(q,d,Math.cos(b)*.128,.15,Math.sin(b)*.128,Math.cos(e)*.128,.15,Math.sin(e)*.128,.0085,6)}
      if(!f)ctx.obstacles.push([x+sx-.13,z+sz-.13,x+sx+.13,z+sz+.13,6.4,6.83])})
    if(later)continue
    if(!i){const e=.6785;mesh(g,lathe([[0,0],[.045,0],[.062,.015],[.068,.045],[.055,.07],[.03,.08],[0,.094]],24),paint(0x3f5a60,.3),.05,e,.05);tube(g,paint(0x3f5a60,.3),[[.1,e+.03,.05],[.135,e+.05,.05],[.15,e+.075,.05]],.007,8,7);tube(g,bambooDark,[[0,e+.075,.05],[.01,e+.14,.05],[.09,e+.14,.05],[.1,e+.075,.05]],.0035,16,6);for(const [a,b] of [[-.2,.12],[.22,-.16],[-.12,-.2]])cup(g,celadon,a,e,b,1.25)}
    else{const e=.6785;cup(g,china,.12,e,-.1,1.3);const o=group(g,-.1,e,.08,.5);slab(o,paint(0x7b2f25,.7),0,.009,0,.13,.018,.185,.003);slab(o,paint(0xd8cfb8,.9),.003,.009,0,.128,.013,.18,.001)}
  }
}
// 2126: grey table, a cracked pot, the kettle on its side, and a fern in the cup that was once filled.
function leftovers(ctx,p,A){
  const rusty=paint(0x4d3a2e,.9,.2,{finish:'rust'}),dull=paint(0xb9b5a6,.6),earth=paint(0x3a2c1d,.98),stove=group(p,STOVE[0],.153,STOVE[1]);stove.rotation.z=.08
  mesh(stove,lathe([[0,.0],[.075,0],[.108,.1],[.118,.25],[.104,.252],[.094,.17],[0,.16]],22),paint(0x6a4a3a,.95));mesh(stove,lathe([[0,.2],[.06,.195],[.1,.17]],16),earth)
  tray(p,paint(0x6f6a5c,.9),paint(0x57534a,.9),0)
  const k=group(p,-.36,TOP+.088,.29,.9);k.rotation.set(1.5,.6,.3);const kg=kettleGeo();for(const n of ['color','pbr'])kg.deleteAttribute(n);mesh(k,kg,rusty,0,-.04,0)
  const q=group(p,...POT,.7);q.rotation.z=.14;const pg=potGeo();for(const n of ['color','pbr'])pg.deleteAttribute(n);mesh(q,pg,paint(0x7a4c3a,.9))
  cup(p,dull,.215,TRAY,.045);const o=group(p,.33,TRAY+.012,.1,.6);o.rotation.x=1.5;cup(o,dull,0,0,0);cup(p,dull,...CUP);cup(p,dull,...TALL,1,true)
  mesh(p,lathe([[0,.026],[.012,.027],[.026,.024]],14),earth,...CUP)
  mesh(p,lathe([[0,0],[.038,0],[.043,.006],[.043,.078],[.031,.092],[.028,.09],[0,.05]],20),paint(0x7f8f80,.8),.56,TOP,.17)
  const h=holder(ctx,...A(CUP[0],CUP[1]+.024,CUP[2]),.4),f=leafy(ctx,fern(17,{n:9,len:.135,droop:1.7,up:1.15,spread:.008}),h);f.visible=deeds.has('tea');deeds.on(k=>{if(k==='tea')f.visible=true})
  // A sprig that grew in the stove whatever anybody did.
  leafy(ctx,fern(23,{n:8,len:.22,droop:1.5,up:1.1,spread:.03}),holder(ctx,...A(STOVE[0],.35,STOVE[1])))
}
// Falling liquid: a thin tube whose ends travel along the parabola between spout and target.
function pouring(ctx,parent){
  const N=20,S=7,pos=[],idx=[];for(let j=0;j<=N;j++)for(let i=0;i<=S;i++){pos.push(i/S*TAU,j/N,0);if(j&&i){const a=(j-1)*(S+1)+i-1,b=a+S+1;idx.push(a,b,a+1,a+1,b,b+1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(pos.map((_,i)=>i%3===1?1:0),3));g.setIndex(idx)
  const a=uniform(new T.Vector3()),b=uniform(new T.Vector3()),run=uniform(new T.Vector2()),tint=uniform(new T.Color()),wide=uniform(.002),m=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false})
  const s=mix(run.y,run.x,positionGeometry.y),ang=positionGeometry.x,vN=vec3().toVarying('vPourN')
  m.positionNode=Fn(()=>{
    const drop=s.mul(.25).add(s.mul(s).mul(.75)),c=vec3(mix(a.x,b.x,s.mul(1.7).min(1).mul(float(2).sub(s.mul(1.7).min(1)))),mix(a.y,b.y,drop),mix(a.z,b.z,s)).toVar()
    const r=wide.mul(float(1).sub(s.mul(.42))).mul(sin(s.mul(17).sub(seconds.mul(9))).mul(.07).add(1)),n=vec3(cos(ang),0,sin(ang));vN.assign(n);return c.add(n.mul(r))
  })()
  const v=normalize(cameraPosition.sub(positionWorld)),edge=abs(dot(normalize(vN),v)),light=irradiance('now',positionWorld,vec3(0,1,0)).add(irradiance('now',positionWorld,v)).div(Math.PI*2)
  m.colorNode=light.mul(vec3(tint)).mul(mix(float(2.4),float(1.0),edge)).add(light.mul(smoothstep(.86,.97,dot(normalize(vN),normalize(vec3(.4,0,-.8))))).mul(2.2));m.opacityNode=mix(float(.85),float(.5),edge)
  const o=new T.Mesh(g,m);o.frustumCulled=false;o.castShadow=false;o.renderOrder=5;o.visible=false;o.userData.noReflect=true;parent.add(o)
  return{set(p,q,head,tail,c,w){o.visible=head>0&&tail<1;a.value.set(...p);b.value.set(...q);run.value.set(ease(head),ease(tail));tint.value.setRGB(...c);wide.value=w},hide(){o.visible=false}}
}
// The smoke of the incense: one straight thread that begins to waver, then curls and is gone. One narrow ribbon facing the eye.
function thread(ctx,at){
  const g=new T.PlaneGeometry(1,1,1,56),m=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:T.DoubleSide}),o=vec3(...at),h=float(positionGeometry.y).add(.5)
  const path=k=>{const loose=smoothstep(.22,1,k),f=k.mul(9).sub(seconds.mul(1.5)),slow=seconds.mul(.23);return o.add(vec3(sin(f).mul(.022).add(sin(f.mul(1.7).add(slow)).mul(.014)).mul(loose).add(sin(slow).mul(.02).mul(k.mul(k))),k.mul(.46),cos(f.mul(.83).add(1)).mul(.02).mul(loose).add(k.mul(k).mul(.03))))}
  m.positionNode=Fn(()=>{const c=path(h).toVar(),up=normalize(path(h.add(.02)).sub(c)),v=normalize(c.sub(cameraPosition)),r=normalize(cross(up,v));return c.add(r.mul(positionGeometry.x).mul(mix(float(.0035),float(.03),h.mul(h))))})()
  const k=uv().y,x=abs(uv().x.sub(.5)).mul(2),lit=irradiance('now',vec3(at[0],at[1]+.2,at[2]),vec3(0,1,0)).add(irradiance('now',vec3(at[0],at[1]+.2,at[2]),vec3(0,0,-1))).div(Math.PI*2)
  m.colorNode=lit.mul(1.5);m.opacityNode=smoothstep(1,.1,x).mul(smoothstep(1,.35,k)).mul(smoothstep(0,.02,k)).mul(mix(float(.5),float(.16),k)).mul(smoothstep(.2,.5,length(positionWorld.sub(cameraPosition))))
  const q=new T.Mesh(g,m);q.frustumCulled=false;q.castShadow=false;q.renderOrder=7;q.userData.noReflect=true;ctx.scene.add(q)
}
// Soft slow steam from four places (kettle, pot, cup, pitcher), one draw.
function vapour(ctx,at){
  const counts=[13,8,8,5],size=[1.15,.85,.8,.6],n=counts.reduce((x,y)=>x+y),who=new Float32Array(n*4),seed=new Float32Array(n*4),r=random(19);let k=0
  counts.forEach((c,i)=>{for(let j=0;j<c;j++,k++){who[k*4+i]=1;seed.set([(j+r()*.3)/c,r(),r(),size[i]],k*4)}})
  const q=new T.PlaneGeometry(),g=new T.InstancedBufferGeometry();g.index=q.index;for(const a of ['position','uv'])g.setAttribute(a,q.attributes[a]);g.instanceCount=n;g.setAttribute('who',new T.InstancedBufferAttribute(who,4));g.setAttribute('seed',new T.InstancedBufferAttribute(seed,4))
  const src=[0,1,2,3].map(()=>uniform(new T.Vector4())),w=attribute('who','vec4'),e=attribute('seed','vec4'),m=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:T.DoubleSide}),vA=vec4().toVarying('vTeaSteam'),vL=vec3().toVarying('vTeaSteamL')
  m.positionNode=Fn(()=>{
    const s=src[0].mul(w.x).add(src[1].mul(w.y)).add(src[2].mul(w.z)).add(src[3].mul(w.w)).toVar(),a=fract(seconds.mul(.17).add(e.x)).toVar(),z=e.w,h=a.mul(.42).mul(z)
    const c=s.xyz.add(vec3(sin(a.mul(4.2).add(seconds.mul(.45)).add(e.y)).mul(.035).mul(a).add(a.mul(a).mul(.03)),h,cos(a.mul(3.4).add(seconds.mul(.38)).add(e.z.mul(2))).mul(.028).mul(a).add(a.mul(a).mul(.05)))).toVar()
    const v=normalize(c.sub(cameraPosition)).toVar(),right=normalize(vec3(v.z.negate(),0,v.x)),up=cross(right,v),t=e.y.mul(6.28).add(a.mul(.8)),x=positionGeometry.x.mul(cos(t)).sub(positionGeometry.y.mul(sin(t))),y=positionGeometry.x.mul(sin(t)).add(positionGeometry.y.mul(cos(t)))
    const wide=a.mul(.17).add(.022).mul(z);vL.assign(irradiance('now',c,vec3(0,1,0)).add(irradiance('now',c,vec3(0,-1,0))).add(irradiance('now',c,v.negate())).div(Math.PI*3))
    vA.assign(vec4(a,e.y,e.z,s.w.mul(smoothstep(0,.1,a)).mul(smoothstep(1,.35,a)).mul(smoothstep(.25,.7,length(c.sub(cameraPosition))))));return c.add(right.mul(x).mul(wide)).add(up.mul(y).mul(wide).mul(1.35))
  })()
  const u=uv().sub(.5),d=length(u).mul(2),n1=texture(noiseA,u.mul(.17).add(vA.yz).add(vec2(0,seconds.mul(-.01)))).r,body=smoothstep(1,0,d)
  m.colorNode=vL.mul(1.25);m.opacityNode=body.mul(body).mul(smoothstep(.12,.8,n1)).mul(vA.w).mul(smoothstep(0,.05,room())).mul(.42)
  const o=new T.Mesh(g,m);o.frustumCulled=false;o.castShadow=false;o.renderOrder=7;o.userData.noReflect=true;ctx.scene.add(o)
  return{set(i,x,y,z,a){src[i].value.set(at[0]+x,at[1]+y,at[2]+z,a)}}
}
