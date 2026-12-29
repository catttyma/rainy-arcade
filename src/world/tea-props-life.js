// Bell on the lookout, the cat on its bench (and the stone cat of 2126), stools and baskets one can knock over.
import * as T from 'three/webgpu'
import {attribute,mix,positionLocal,uniform} from 'three/tsl'
import {box,group,mesh,paint,random,rod} from '../kit.js'
import {deeds} from '../deeds.js'
import {clearing} from '../engine/shared.js'
import {things} from './things.js'
import {mountain} from './things-tea.js'
import {area,bell as B,cat as C} from './tea-plan.js'
import {TAU,hull,lathe,lerp,skin,surf,tube} from './props_lib.js'
import {clamp,damp,ease,fuse,holder,moving,part} from './tea-props-kit.js'

export function buildBell(ctx){
  const {now,later,root,shared}=ctx,floor=area.top.y,wood=paint(later?0x67625a:0x54402e,.85,0,{finish:'wood'}),bronze=later?paint(0x4f7a68,.75,.35):paint(0x80602f,.38,.85),dark=later?paint(0x3f5f52,.85,.2):paint(0x4a3820,.5,.8),iron=paint(0x2c2824,.65,.5),rope=paint(later?0x6d6650:0x9b875c,.95)
  // Two pairs of crossed poles, lashed with rope, carry one beam.
  const f=group(root,B.x,floor,B.z,.14),y=B.y-floor+.24;if(later)f.rotation.z=.03
  for(const s of [-1,1]){
    for(const t of [-1,1])rod(f,wood,s*.56,-.12,t*.44,s*.43-t*.012,y+.36,-t*.085,.036,9)
    rod(f,wood,s*.52,.42,-.32,s*.52,.44,.32,.021,7);for(let k=0;k<5;k++){const o=mesh(f,new T.TorusGeometry(.062,.0085,5,16),rope,s*.445,y+.085+k*.016,0,Math.PI/2+.25*(k%2?1:-1),.2*s);o.scale.set(.9,1.15,1)}
    for(const t of [-1,1])mesh(f,new T.TorusGeometry(.036,.007,5,14),rope,s*.52,.43,t*.315,.2,0,0)
  }
  rod(f,wood,-.72,y+.115,.012,.7,y+.1,-.01,.05,10);rod(f,wood,-.53,.5,.27,.53,.47,.27,.019,7)
  for(const x of [0])mesh(f,new T.TorusGeometry(.056,.0075,6,22),iron,x,y+.107,0,0,Math.PI/2,0);for(const s of [-1,1])tube(f,iron,[[0,y+.05,s*.03],[0,y+.03,s*.02],[0,y+.005,s*.012],[0,y-.004,0]],.007,10,6)
  ctx.obstacles.push([B.x-.66,B.z-.4,B.x-.38,B.z+.44,floor,floor+1.9],[B.x+.38,B.z-.44,B.x+.66,B.z+.4,floor,floor+1.9],[B.x-.4,B.z-.16,B.x+.4,B.z+.3,floor+.6,floor+1.9])
  // Origin at the pin the bell swings on.
  const g=holder(ctx,B.x,floor+y,B.z,.14),body=part(ctx,fuse(p=>{
    mesh(p,lathe([[0,-.052],[.03,-.052],[.075,-.07],[.1,-.1],[.112,-.16],[.121,-.24],[.137,-.31],[.156,-.352],[.158,-.366],[.147,-.368],[.128,-.32],[.108,-.24],[.1,-.16],[.088,-.11],[0,-.075]],40),bronze)
    for(const [v,r,k] of [[-.115,.1035,.0035],[-.128,.107,.002],[-.262,.1245,.003],[-.275,.127,.002],[-.335,.1485,.0035]])mesh(p,new T.TorusGeometry(r,k,5,44),dark,0,v,0,Math.PI/2)
    for(let k=0;k<4;k++)for(let i=0;i<3;i++)for(let j=0;j<3;j++){const a=k*TAU/4+(j-1)*.2+.78,v=-.15-i*.026,r=.111+i*.0035;mesh(p,new T.SphereGeometry(.0062,7,5),dark,Math.cos(a)*r,v,Math.sin(a)*r)}
    mesh(p,new T.TorusGeometry(.026,.0085,7,18),dark,0,-.03,0);rod(p,iron,-.05,0,0,.05,0,0,.006,6)
  }),g),clap=part(ctx,fuse(p=>{rod(p,iron,0,0,0,0,-.24,0,.006,6);mesh(p,new T.SphereGeometry(.028,14,10),dark,0,-.255,0);tube(p,rope,[[0,-.27,0],[.006,-.42,.004],[-.004,-.6,-.004],[0,-.74,0]],.0062,14,6);mesh(p,lathe([[0,-.8],[.008,-.797],[.0145,-.765],[.011,-.74],[0,-.735]],10),rope)}),g,0,-.075,0)
  const s={a:0,v:0,c:0,w:0,hold:0,k:0,flock:0,last:9}
  ctx.use({id:'bell',x:B.x,y:B.y-.05,z:B.z,r:.45,reach:2.3,label:'搖銅鈴',act(){
    const w=shared.walker,side=w&&w.z<B.z?1:-1;s.v=clamp(s.v+side*2.3,-3.4,3.4);s.w=clamp(s.w-side*3.2,-4.5,4.5)
    if(now)s.hold=2.5+12;else s.flock=.55
  }})
  ctx.update((t,dt)=>{
    if(!(dt>0))return
    const n=Math.ceil(dt*240),h=dt/n;s.last+=dt
    for(let i=0;i<n;i++){
      s.v+=(-30*Math.sin(s.a)-.62*s.v+.06*Math.sin(t*.8))*h;s.a+=s.v*h;if(Math.abs(s.a)>.6){s.a=clamp(s.a,-.6,.6);s.v*=-.25}
      s.w+=(-22*Math.sin(s.c)-.9*s.w-s.v*.12)*h;s.c+=s.w*h;const d=s.c-s.a;if(Math.abs(d)>.34){const hit=(s.w-s.v)*Math.sign(d);s.c=s.a+Math.sign(d)*.34
        // It sounds when the clapper meets the bronze, and as loud as it meets it.
        if(hit>0){if(hit>.55&&s.last>.16){s.last=0;shared.audio?.use('bell',{x:B.x,y:B.y,z:B.z,force:Math.min(1,hit/4.6)})}s.w=s.v-(s.w-s.v)*.3}}
    }
    g.rotation.x=s.a;clap.rotation.x=s.c-s.a
    // Fog opens in 2.5 s, stays open, closes over 4 s; ringing again just prolongs it.
    if(now){s.hold-=dt;s.k=clamp(s.k+(s.hold>0?dt/2.5:-dt/4));clearing.value=ease(s.k)}
    else if(s.flock>0&&(s.flock-=dt)<=0){shared.flock=shared.time;shared.audio?.use('flock',{x:B.x,y:B.y,z:B.z})}
  })
}

// --- the cat: a grey tabby with a white bib. Facing -Z, lying on its belly ---
const egg=(x,y,z,a,b,c,nu=14,nv=9)=>skin((u,v)=>{const p=u*TAU,q=v*Math.PI;return[x+a*Math.sin(q)*Math.cos(p),y+b*Math.sin(q)*Math.sin(p),z-c*Math.cos(q)]}).geo(nu,nv)
function catParts(stone){
  const fur=stone||paint(0x8d8272,.93),dark=stone||paint(0x4b4238,.94),cream=stone||paint(0xe9e2d2,.92),nose=stone||paint(0xb0685c,.5),eye=paint(0xa9b83e,.06,0,{glow:.2}),slit=paint(0x070707,.2),pink=stone||paint(0xa8695e,.8),whisk=paint(0xefe9dc,.6)
  const body=g=>{
    const b=hull([[-.2,.034,.128,.09,.05],[-.165,.062,.156,.088,.012],[-.09,.074,.158,.08,0],[0,.082,.156,.075,0],[.09,.098,.166,.075,0],[.16,.094,.15,.068,0],[.215,.058,.108,.055,.004],[.24,.018,.07,.05,.02]],.95);mesh(g,b.geo(30,24),cream)
    mesh(g,b.patch((s,t)=>{const v=lerp(.1,.985,t),e=.03*Math.sin(v*21)+.02*Math.sin(v*47+1);return[lerp(-.02-e+.16*(1-v)**2,.52+e-.16*(1-v)**2,s),v]},.0022,24,24,.03),fur)
    for(let i=0;i<9;i++)for(const s of[0,1])mesh(g,b.patch((p,q)=>{const u=lerp(.238,.03+.03*(i%2),p),w=.011*Math.sin(Math.PI*Math.min(1,p*.9+.08));return[s?.5-u:u,.24+i*.075+.035*p+(q-.5)*w]},.0034,10,1,.05),dark)
    mesh(g,b.patch((p,q)=>[.25+(q-.5)*.03,lerp(.18,.93,p)],.0036,18,2,.05),dark)
    for(const s of[-1,1]){mesh(g,egg(s*.074,.058,.125,.036,.058,.088),fur);mesh(g,egg(s*.07,.016,.075,.02,.016,.045,10,7),cream);mesh(g,egg(s*.034,.017,-.215,.019,.017,.046,12,8),cream);mesh(g,egg(s*.05,.066,-.135,.03,.055,.045,12,8),fur)}
    mesh(g,egg(0,.085,-.178,.045,.056,.04),cream)
  },head=g=>{
    const h=skin((u,v)=>{const a=u*TAU,b=v*Math.PI,c=-Math.cos(b);return[.058*Math.sin(b)*Math.cos(a)*(1+.08*c),.05*Math.sin(b)*Math.sin(a),.052*c]});mesh(g,h.geo(26,18),fur)
    for(let i=-2;i<=2;i++)mesh(g,h.patch((s,t)=>[.25+i*.045+(s-.5)*.018,lerp(i%2?.27:.31,.56,t)],.0014,2,6,.15),dark)
    for(const s of[-1,1]){
      mesh(g,egg(s*.013,-.018,-.047,.0175,.0135,.0165,12,8),cream);mesh(g,egg(s*.024,-.02,-.018,.03,.027,.031,10,8),cream)
      const ear=(k,o)=>surf((u,v)=>{const a=(u-.5)*2,w=.023*(1-v)**.85*k;return[s*(.033+.01*v)+a*w,.03+.05*v*k,-.004+o+.012*a*a-.005*v]},8,6,{two:true});mesh(g,ear(1,0),fur);mesh(g,ear(.72,-.0035),pink)
      if(stone)mesh(g,egg(s*.0235,.007,-.04,.0125,.0085,.0085,12,8),stone);else{mesh(g,egg(s*.0235,.008,-.0405,.0108,.0093,.0085,12,8),eye);mesh(g,egg(s*.0235,.008,-.0405,.0028,.007,.0098,8,8),slit);for(let i=0;i<3;i++)tube(g,whisk,[[s*.026,-.014+i*.004,-.055],[s*.06,-.014+i*.008,-.058],[s*.088,-.022+i*.013,-.05]],.0005,5,3)}
    }
    mesh(g,egg(0,-.006,-.0625,.0062,.0045,.004,8,6),nose)
  },lids=g=>{for(const s of [-1,1])mesh(g,surf((u,v)=>{const a=u*TAU,q=v*Math.PI/2;return[s*.0235+.0122*Math.sin(q)*Math.cos(a),.0112*Math.cos(q),.0108*Math.sin(q)*Math.sin(a)]},14,7,{c:[s*.0235,-.02,0]}),fur)}
  const tail=pts=>g=>{const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),f=c.computeFrenetFrames(30,false)
    const s=skin((u,v)=>{const i=Math.round(v*30),p=c.getPoint(v),a=u*TAU,r=.0185*Math.sqrt(Math.max(0,1-v**9));p.addScaledVector(f.normals[i],Math.cos(a)*r).addScaledVector(f.binormals[i],Math.sin(a)*r);return[p.x,p.y,p.z]})
    const geo=surf(s.f,10,30,{raw:true,c:[0,0,0]}),uvs=geo.attributes.uv;mesh(g,geo,fur);return uvs}
  return{body,head,lids,tail}
}
export function buildCat(ctx){
  const {now,shared}=ctx,yb=C.y-.12                                            // the bench itself is part of tea-terrain.js
  const facing=-1.95
  if(!now){
    const p=catParts(paint(0x62615a,.95)),g=holder(ctx,C.x,yb,C.z,facing);g.scale.setScalar(1.12)
    const m=part(ctx,fuse(q=>{p.body(q);const h=group(q,0,.182,-.212);h.rotation.x=.1;p.head(h);const t=group(q,.03,.095,.2);p.tail(REST)(t);mesh(q,lathe([[0,.012],[.13,.01],[.15,-.004],[0,-.006]],20),paint(0x5a5952,.95)).scale.set(.9,1,1.9)}),g)
    m.visible=deeds.has('cat');deeds.on(k=>{if(k==='cat')m.visible=true});return
  }
  const p=catParts(),g=holder(ctx,C.x,yb,C.z,facing);g.scale.setScalar(1.1)
  const body=part(ctx,fuse(p.body),g),head=part(ctx,fuse(p.head),g,0,.186,-.212),lids=part(ctx,fuse(p.lids),head,0,.008,-.0405)
  head.userData.lit=1
  // The tail is one mesh between two shapes.
  const a=fuse(p.tail(REST)),b=fuse(p.tail(CURL)),curl=uniform(0);a.setAttribute('to',b.attributes.position);a.setAttribute('toN',b.attributes.normal)
  const m=moving('now').clone();m.colorNode=moving('now').colorNode;m.roughnessNode=moving('now').roughnessNode;m.metalnessNode=moving('now').metalnessNode;m.positionNode=mix(positionLocal,attribute('to','vec3'),curl)
  const tail=part(ctx,a,g,.03,.095,.2);tail.material=m
  const s={t:99,pet:0,side:1,lean:1,ph:0,purr:99,lid:.25,yaw:0,sleepy:0}
  ctx.use({id:'cat',x:C.x,y:C.y+.04,z:C.z,r:.5,reach:2.3,label:'摸貓',act(){// Every stroke counts: the head turns to the other side of the hand, and one purr runs on instead of piling up.
    if(s.t<.35)return;s.side*=-1;s.t=0;s.sleepy=14;deeds.set('cat')}})
  ctx.update((t,dt)=>{
    s.t+=dt;s.sleepy-=dt;s.purr+=dt;if(s.t<3&&s.purr>4.3){s.purr=0;shared.audio?.use('purr',{x:C.x,y:C.y,z:C.z})}
    s.pet=damp(s.pet,s.t<4.5?1:0,s.t<4.5?5.5:1.7,dt);s.lean=damp(s.lean,s.side,4,dt);s.yaw=damp(s.yaw,s.side*.2,2.6*s.pet+.02,dt);s.ph+=dt*s.pet
    const k=ease(s.pet),br=Math.sin(t*1.7),rub=Math.sin(s.ph*2.1)*k,blink=Math.max(0,Math.sin(t*.47)*30-29)
    s.lid=damp(s.lid,Math.max(k,blink,s.sleepy>0?.62:.22),6,dt)
    body.scale.set(1+.012*br,1+.016*br+.02*k,1);body.rotation.z=.035*rub
    const look=Math.tanh((Math.sin(t*.21)+.6*Math.sin(t*.37+2))*1.5)*.5*(1-k)
    head.position.set(.006*rub,.186+.0022*br+.021*k,-.212-.008*k);head.rotation.set((.06+.04*Math.sin(t*.31))*(1-k)+(.33+.05*Math.sin(s.ph*4.2))*k,look+s.yaw+.16*rub,.06*Math.sin(t*.17)*(1-k)+.2*rub+s.lean*.14*k)
    lids.rotation.x=lerp(.95,-1.42,clamp(s.lid));curl.value=ease(clamp(k*.92+.06*Math.sin(t*.8)+.05));tail.rotation.y=.07*Math.sin(t*.9)+.1*k*Math.sin(s.ph*1.9)
  })
}
const REST=[[0,0,0],[.07,-.02,.03],[.125,-.05,-.04],[.12,-.075,-.13],[.08,-.077,-.2]],CURL=[[0,0,0],[.055,.03,.05],[.085,.1,.05],[.07,.165,.015],[.015,.185,.0]]

// --- loose things ---
export const buildLoose=ctx=>things(ctx,mountain(ctx.later),{lost:(p,b)=>!b.h.moving&&!ctx.floors.some(f=>p.x>f[0]&&p.x<f[2]&&p.z>f[1]&&p.z<f[3]&&p.y>Math.min(f[4],f[5])-.1&&p.y<Math.max(f[4],f[5])+1.3)})
