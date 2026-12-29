// The lighthouse: plastered stone, a gallery on corbels, the lantern room with its turning lens, and the clockwork one winds by hand.
import * as T from 'three/webgpu'
import {attribute,cameraPosition,clamp,dot,float,mix,normalView,normalize,positionViewDirection,positionWorld,pow,uniform,vec3} from 'three/tsl'
import {glass,mesh,paint,rod,ball,random} from '../kit.js'
import {deeds} from '../deeds.js'
import {tower as W} from './harbor-plan.js'
import {beamAngle} from './harbor-sea-form.js'
import {TAU,lathe} from './props_lib.js'
import {clamp as lim,ease,fuse,holder,part} from './tea-props-kit.js'

const Y=6.4,rad=y=>{const t=(y-Y)/(W.gallery-Y);return W.r-(W.r-1.42)*(t*1.25-.25*t*t)} // it narrows fast at the foot and hardly at the top
export function buildTower(K,ctx,M){
  const {now,later,shared,scene}=ctx,{x:cx,z:cz}=W,r=random(5),P=(a,q,y)=>[cx+Math.cos(a)*q,y,cz+Math.sin(a)*q]
  const white=paint(later?0xcfc7b2:0xd9d6cb,.72,0,{finish:'plaster'}),band=paint(later?0x5d6257:0x23302f,.6,0,{finish:'plaster'}),iron=M.iron,cop=paint(later?0x6f9a86:0x35463f,later?.8:.45,later?.25:.6),pale=M.kerb[0]
  const skin=(m,y0,y1,n,out=0)=>K.surf(m,48,n,(u,v)=>P(-u*TAU,rad(y0+(y1-y0)*v)+out,y0+(y1-y0)*v))
  // Plinth of dressed stone, shaft, black band.
  for(const [y0,y1,o] of [[Y-.1,Y+.34,.2],[Y+.34,Y+.7,.13]]){const n=18;for(let i=0;i<n;i++){const a=i/n*TAU+(o>.15?.09:0),q=rad(y0)+o;K.surf(M.wall[(i*7+(o>.15?2:0))%M.wall.length],5,4,(u,v)=>{const e=Math.min(1,Math.min(u,1-u)*9,1),f=Math.min(1,Math.min(v,1-v)*7);return P(a+(u-.5)*(TAU/n-.01)*-1,q-(1-e*f)*.03,y0+(y1-y0)*v)})}
    K.surf(pale,48,1,(u,v)=>P(-u*TAU,q0(y1,o)-v*.2,y1-.005+v*.012))}
  skin(white,Y+.7,11.2,14);skin(band,11.2,12.6,4,.004);skin(white,12.6,W.gallery-.42,4)
  for(const y of [11.2,12.6])K.lathe(white,cx,y,cz,[[rad(y)-.01,-.05],[rad(y)+.035,-.035],[rad(y)+.035,.035],[rad(y)-.01,.05]],48)
  // Corbels, gallery floor and railing.
  const g=W.gallery,ro=2.28;K.lathe(white,cx,g,cz,[[rad(g-.42),-.45],[rad(g)+.07,-.4],[rad(g)+.09,-.32],[rad(g)+.03,-.2]],48)
  for(let i=0;i<16;i++){const a=i/16*TAU,q=rad(g);for(const [d0,d1,y0,y1] of [[0,.62,-.2,-.06],[0,.38,-.36,-.2],[0,.18,-.5,-.36]])K.rbox(white,...P(a,q+(d0+d1)/2,g+(y0+y1)/2),d1-d0+.1,y1-y0,.15,0,-a,0)}
  K.lathe(pale,cx,g,cz,[[1.2,-.065],[ro,-.06],[ro+.045,-.03],[ro+.045,.02],[ro,.04],[.5,.045]],48)
  const posts=20;for(let i=0;i<posts;i++){const a=(i+.5)/posts*TAU,gone=later&&(i===6||i===7),t=later?(r()-.5)*.16:0;if(gone)continue;K.rod(iron,...P(a,ro-.1,g+.03),...P(a+t*.3,ro-.1+t,g+1.02),.02,6);K.ball(iron,...P(a+t*.3,ro-.1+t,g+1.05),.034,.034,.034,8,6)}
  for(const [h,q] of [[1,.018],[.68,.011],[.36,.011]])K.tube(iron,Array.from({length:later?39:49},(_,i)=>P((i+(later?17.5:0))/48*TAU,ro-.1,g+.03+h+(later?Math.sin(i*.9)*.012:0))),6,q)
  // Lantern room: low wall, glazing bars, dome, vent ball, vane.
  const lr=1.18,y0=g+.52,y1=g+2.12;K.lathe(white,cx,g,cz,[[lr+.05,.02],[lr+.05,.44],[lr+.1,.46],[lr+.1,.53],[lr-.06,.55]],40);K.surf(paint(0x2f322f,.9),40,1,(u,v)=>P(u*TAU,lr-.07,g+.02+v*.52))
  const bars=12;for(let i=0;i<bars;i++){const a=i/bars*TAU;K.rod(iron,...P(a,lr,y0),...P(a,lr,y1),.022,6);if(i%2)continue;K.rod(iron,...P(a,lr,y0),...P(a+TAU/bars,lr*1,y0+.8),.011,5);K.rod(iron,...P(a+TAU/bars,lr,y0+.8),...P(a,lr,y1),.011,5)}
  for(const y of [y0,y0+.8,y1])K.tube(iron,Array.from({length:41},(_,i)=>P(i/40*TAU,lr,y)),6,.02)
  for(let i=0;i<bars;i++){if(later&&i%4)continue;const a=(i+.5)/bars*TAU,h=(y1-y0)/2,p=[0,1].map(k=>P(i/bars*TAU+k*TAU/bars,lr-.005,0));K.quad(M.pane,[p[1][0],y0,p[1][2]],[p[0][0],y0,p[0][2]],[p[0][0],y0+h*2,p[0][2]],[p[1][0],y0+h*2,p[1][2]]);void a}
  const dome=[[lr+.2,-.03],[lr+.22,.02],[lr+.1,.1],[lr*.93,.34],[lr*.7,.62],[lr*.4,.82],[.2,.92],[.17,1.0]]
  K.surf(cop,40,dome.length-1,(u,v)=>{const [q,h]=dome[Math.round(v*(dome.length-1))];return P(-u*TAU,q,y1+h)},true,later?(a,b)=>!(Math.atan2(a[2]-cz,a[0]-cx)>.35&&Math.atan2(a[2]-cz,a[0]-cx)<1.35&&a[1]>y1+.05&&a[1]<y1+.8):undefined)
  for(let i=0;i<12;i++){const a=i/12*TAU;K.tube(cop,dome.slice(1,-1).map(([q,h])=>P(a,q+.012,y1+h+.01)),5,.016)}
  K.lathe(cop,cx,y1+1,cz,[[.17,0],[.12,.05],[.1,.1],[.19,.17],[.24,.27],[.19,.38],[.08,.46],[.03,.5],[.001,.52]],20);K.rod(iron,cx,y1+1.4,cz,cx,y1+2.35,cz,.016,6)
  for(const a of [0,TAU/4]){K.rod(iron,cx-Math.cos(a)*.24,y1+1.72,cz-Math.sin(a)*.24,cx+Math.cos(a)*.24,y1+1.72,cz+Math.sin(a)*.24,.009,5)}
  ctx.solid(cx,y1+.5,cz,2.3,.6,2.3)
  // Vane: a fish, follows the wind lazily.
  const vane=holder(ctx,cx,y1+2.08,cz),fish=new T.Shape([[-.36,.0],[-.28,.09],[-.05,.12],[.12,.05],[.3,.14],[.26,0],[.3,-.13],[.12,-.04],[-.05,-.1],[-.27,-.07]].map(p=>new T.Vector2(...p)));part(ctx,fuse(o=>{mesh(o,new T.ExtrudeGeometry(fish,{depth:.016,bevelEnabled:false}),paint(later?0x5c6f5f:0x2c3533,.6,.4),0,0,-.008);rod(o,paint(0x2c3533,.6,.4),0,-.12,0,0,.1,0,.018,6)}),vane)
  // Windows climb with the stair inside: +Z, +X, +Z side, each in a deep reveal.
  for(const [a,y,lit] of [[1.25,9.1,1],[.1,10.4,0],[1.72,13.2,1],[2.9,9.8,0]]){
    const q=rad(y),c=Math.cos(a),s=Math.sin(a),at=(u,v,d)=>[cx+c*(q+d)-s*u,y+v,cz+s*(q+d)+c*u],bx=(m,u,v,d,w,h,e)=>K.rbox(m,...at(u,v,d),e,h,w,0,-a,0)
    bx(pale,0,-.5,.03,.74,.12,.2);bx(pale,0,.52,.03,.72,.14,.18);for(const k of [-1,1])bx(pale,k*.3,0,.02,.12,.94,.15)
    K.quad(lit&&now?M.warm:M.dark,at(-.25,-.45,.035),at(.25,-.45,.035),at(.25,.46,.035),at(-.25,.46,.035));if(!(later&&lit)){bx(M.frame,0,0,.05,.035,.92,.03);bx(M.frame,0,.05,.05,.5,.035,.03)}
    if(lit&&now)ctx.lamp(...at(0,0,.45),0xffb060,.3,{range:4})
  }
  door(K,ctx,M,{white,pale,cx,cz})
  // The lens: brass frame, two bull's eyes and rings of prisms. It turns with the beam.
  const on=uniform(now?1:0),aim=uniform(new T.Vector3(1,0,0)),lm=new T.MeshStandardNodeMaterial({side:T.DoubleSide,metalness:0}),tint=attribute('color','vec3'),k=attribute('pbr','vec4')
  const face=pow(clamp(dot(normalize(cameraPosition.sub(positionWorld)),aim),0,1),18),edge=pow(clamp(dot(normalView,positionViewDirection).abs(),0,1),2)
  lm.colorNode=tint;lm.roughnessNode=k.x;lm.metalnessNode=k.y;lm.emissiveNode=mix(tint,vec3(1,.86,.6),.75).mul(k.z).mul(on).mul(edge.mul(.8).add(.35)).mul(face.mul(5).add(1))
  const brass=paint(later?0x5f6f52:0x9b7a3c,.38,.85),prism=paint(later?0x9fb5a4:0xbfd8c8,.09,0,{glow:1.1}),core=paint(0xfff0cc,.3,0,{glow:4}),geo=fuse(o=>{
    for(const s of [-1,1]){for(let i=0;i<6;i++){const q=.1+i*.062;const t=mesh(o,new T.TorusGeometry(q,.028,6,30),prism,s*(.44-q*q*.35),0,0,0,Math.PI/2,0);t.scale.set(1,1,.8)}ball(o,prism,s*.44,0,0,.05,.085,.085);mesh(o,new T.TorusGeometry(.48,.022,6,36),brass,s*.36,0,0,0,Math.PI/2,0)}
    for(let i=0;i<5;i++){for(const s of [-1,1]){const h=s*(.53+i*.05),q=.42-i*.055;mesh(o,new T.TorusGeometry(q,.021,5,32),prism,0,h,0,Math.PI/2)}}
    for(const s of [-1,1]){mesh(o,new T.TorusGeometry(.47,.018,5,36),brass,0,s*.5,0,Math.PI/2);for(let i=0;i<4;i++){const a=i*TAU/4+TAU/8;if(s>0)rod(o,brass,Math.cos(a)*.47,-.5,Math.sin(a)*.47,Math.cos(a)*.47,.5,Math.sin(a)*.47,.016,6)}}
    mesh(o,lathe([[.4,-.74],[.42,-.7],[.3,-.62],[.44,-.56],[.44,-.52],[.0,-.52]],24),brass);mesh(o,lathe([[0,-.13],[.05,-.1],[.07,0],[.05,.1],[0,.13]],14),core)
  })
  const lens=new T.Mesh(geo,lm);lens.position.set(cx,W.lamp+.08,cz);lens.castShadow=false;lens.userData.dynamic=true;scene.add(lens)
  if(now)ctx.lamp(cx,W.lamp+.1,cz,0xffe2ac,3.2,{range:13})
  else{ // a nest on the empty side of the gallery, inside the broken glass
    const sticks=[paint(0x6f6249,.95),paint(0x8a7c60,.95)],nx=cx+.72,nz=cz+.62;for(let i=0;i<90;i++){const a=r()*TAU,q=.3+r()*.16,h=r()*.2,l=.2+r()*.25,b=a+1.57+(r()-.5)*.9;K.rod(sticks[i&1],nx+Math.cos(a)*q-Math.cos(b)*l/2,y0+.04+h,nz+Math.sin(a)*q-Math.sin(b)*l/2,nx+Math.cos(a)*q+Math.cos(b)*l/2,y0+.05+h+(r()-.5)*.08,nz+Math.sin(a)*q+Math.sin(b)*l/2,.007+r()*.005,4)}
    K.lathe(paint(0x8f8468,.95),nx,y0,nz,[[.4,0],[.3,.06],[0,.05]],16)}
  clockwork(ctx,M,{on,aim,lens,vane,cx,cz})
}
const q0=(y,o)=>rad(y-.4)+o
function door(K,ctx,M,{pale,cx,cz}){
  const {now,later}=ctx,z=cz+rad(7)+.02,y=Y
  for(const s of [-1,1]){K.span(pale,cx+s*.62-.13,cx+s*.62+.13,y,y+2.22,z-.35,z+.16);K.span(pale,cx+s*.62-.17,cx+s*.62+.17,y,y+.3,z-.35,z+.2)}
  K.span(pale,cx-.86,cx+.86,y+2.2,y+2.5,z-.4,z+.2);K.prism(pale,[[-.8,0],[.8,0],[0,.36]],(a,b,c)=>[cx+a,y+2.5+b,z+c],.14,-.5);K.span(pale,cx-.95,cx+.95,y-.05,y+.09,z-.3,z+.42)
  const o=later?.75:0,C=Math.cos(o),S=Math.sin(o),h=cx-.48,at=(u,v,d)=>[h+u*C-d*S,y+.09+v,z-.06-u*S*1-d*C] // hinged on the left
  if(later){K.quad(M.dark,[cx-.5,y+.05,z-.32],[cx+.5,y+.05,z-.32],[cx+.5,y+2.2,z-.32],[cx-.5,y+2.2,z-.32])}
  for(let i=0;i<6;i++)K.plank(M.door,at(.08+i*.162,0,0),at(.08+i*.162,2.1,0),.158,.05,[S,0,C]);for(const v of [.35,1.05,1.75]){const a=at(.0,v,-.035),b=at(.94,v,-.035);K.plank(M.iron,a,b,.012,.07,[0,1,0])}
  if(!later){K.ball(M.brass,...at(.83,1.02,-.075),.035,.035,.035,10,7)
    K.box(M.iron,cx,y+2.95,z+.02,.12,.16,.1);K.tube(M.iron,[[cx,y+3,z],[cx,y+3.12,z+.16],[cx,y+3.1,z+.3]],6,.014);K.lathe(M.enamel,cx,y+2.99,z+.32,[[.15,0],[.13,.035],[.04,.1],[.001,.11]],16);K.ball(M.bulb,cx,y+2.97,z+.32,.035,.045,.035,10,6);ctx.lamp(cx,y+2.85,z+.42,0xffc07c,1.5,{range:9})}
}
// Weight-driven clockwork in an iron case beside the door: each pull adds speed, the wheel runs on and slows by itself.
function clockwork(ctx,M,{on,aim,lens,vane,cx,cz}){
  const {now,later,shared}=ctx,x=cx+1.42,z=cz+2.02,y=Y,body=paint(later?0x6b4a34:0x2e4a43,.5,.3,{finish:later?'rust':'plain'}),brass=paint(later?0x6b7a5a:0xa98544,.35,.85),steel=paint(later?0x6a4632:0x3c4245,.45,.6)
  part(ctx,fuse(o=>{mesh(o,lathe([[.24,0],[.24,.04],[.13,.08],[.1,.2],[.1,.62],[.14,.7]],20),body);const c=mesh(o,new T.CylinderGeometry(.23,.23,.2,28),body,0,.92,0,Math.PI/2);void c;mesh(o,new T.TorusGeometry(.23,.02,6,32),brass,0,.92,.1);mesh(o,new T.CylinderGeometry(.17,.17,.012,26),paint(0xd8d2be,.4),0,.92,.104,Math.PI/2);for(let i=0;i<12;i++){const a=i/12*TAU;ball(o,steel,Math.sin(a)*.145,.92+Math.cos(a)*.145,.112,.007,.007,.003)}}),holder(ctx,x,y,z,.35))
  const g=holder(ctx,x,y+.92,z,.35),wheel=part(ctx,fuse(o=>{mesh(o,new T.TorusGeometry(.27,.016,7,34),steel);for(let i=0;i<4;i++){const a=i*TAU/4;rod(o,steel,0,0,0,Math.cos(a)*.27,Math.sin(a)*.27,0,.012,6)}ball(o,brass,0,0,.02,.045);rod(o,brass,.27,0,0,.27,0,.15,.019,9);rod(o,steel,0,0,-.12,0,0,.03,.02,8)}),g,0,0,.2),hand=part(ctx,fuse(o=>{rod(o,paint(0x20302c,.5),0,0,0,0,.12,0,.007,6)}),g,0,0,.115,{cast:false})
  ctx.obstacles.push([x-.26,z-.24,x+.28,z+.36,y,y+1.25])
  const s={v:0,a:.6,wound:deeds.has('harbor.lamp')&&now?.3:0,turns:0,said:9},h=shared.harbor??={lampOn:1,door:0};shared.beamBoost??=0
  ctx.use({id:'crank',x,y:y+.95,z:z+.2,r:.36,reach:2.2,label:()=>now?'轉動燈塔的發條':'轉動生鏽的發條',act(){s.v=Math.min(now?9:4.5,s.v+(now?3.4:1.7));if(s.said>.5){s.said=0;shared.audio?.use('crank',{x,y:y+.95,z,on:true})}if(now)deeds.set('harbor.lamp')}})
  let turn=0
  ctx.update((t,dt)=>{
    s.said+=dt;s.v*=Math.exp(-(now?.75:1.5)*dt);if(s.v<.03)s.v=0;s.a-=s.v*dt;wheel.rotation.z=s.a
    s.wound=lim(s.wound+s.v*dt*.06-dt*.012);hand.rotation.z=-(s.wound*4.4-2.2)
    const mine=shared.age===undefined||(now?shared.age<.5:shared.age>=.5),k=ease(s.wound)
    if(now){on.value=.8+k*.75;if(mine){shared.beamBoost=k;h.lampOn=1}}
    else{const lit=deeds.has('harbor.lamp')?.16+k*.5:k*.12;on.value+=(lit-on.value)*Math.min(1,dt*1.2);if(mine){shared.beamBoost=deeds.has('harbor.lamp')?.25+k*.75:0;h.lampOn=on.value}}
    // 2026 it keeps its twelve seconds; a hundred years later only what one winds up, or what somebody once wound, moves it.
    const a=now?beamAngle(t):(turn+=dt*(deeds.has('harbor.lamp')?.12:0)+s.v*dt*.05);lens.rotation.y=-a;aim.value.set(Math.cos(a),0,Math.sin(a))
    vane.rotation.y=.4+.22*Math.sin(t*.31)+.1*Math.sin(t*.83+1)
  })
}
