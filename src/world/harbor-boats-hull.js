// Three wooden fishing boats, modelled in one piece each. Local space: bow towards -Z, y 0 is the waterline.
import * as T from 'three/webgpu'
import {attribute,abs,float,fract,fwidth,mix,normalWorld,positionGeometry,select,smoothstep,texture,uniform,uv,vec2,vec3} from 'three/tsl'
import {ball,box,mesh,paint,rod,tube} from '../kit.js'
import {noiseA,noiseB} from '../engine/shared.js'
import {TAU,lathe,surf} from './props_lib.js'
import {hash} from './tea-terrain-stone.js'

// --- shape: t 0 stern .. 1 bow, u 0 keel .. 1 sheer ---
const forms=[
  {len:7,beam:2.15,draft:.5,free:.62,bow:.62,rake:.75,deck:.24,top:[0x2f7f86,0xe6e0cd,0xa83a26]},
  {len:8.6,beam:2.55,draft:.62,free:.78,bow:.95,rake:1.1,deck:.34,top:[0xd9d8cc,0x2a5e8a,0xb4452a]},
  {len:4.6,beam:1.45,draft:.24,free:.4,bow:.36,rake:.5,deck:-.06,top:[0x3c6f4c,0xd8b04a,0x8f3422]}
]
export const shape=i=>{
  const f=forms[i],half=t=>f.beam/2*(t<.42?.8+.2*Math.sin(t/.42*1.5708):Math.max(.015,1-((t-.42)/.58)**2.5)),sheer=t=>f.free+f.bow*Math.max(0,(t-.25)/.75)**2.2+.12*Math.max(0,(.2-t)/.2)**2,keel=t=>-f.draft+f.draft*.55*Math.max(0,(t-.72)/.28)**2+.08*Math.max(0,(.15-t)/.15)
  const P=(t,u,s=1,o=0)=>{const w=half(t),k=keel(t),h=sheer(t),e=.34+.62*Math.max(0,t-.35),q=Math.min(1,u);return[s*Math.max(.004,w*q**e*(1+.1*Math.max(0,t-.5)*q*q)-o),k+(h-k)*u,f.len*(.5-t)-f.rake*Math.max(0,t-.6)/.4*u*u*.9]}
  // u at which the side reaches height y
  const uAt=(t,y)=>Math.min(1,Math.max(0,(y-keel(t))/(sheer(t)-keel(t))))
  return{...f,half,sheer,keel,P,uAt}
}
const P=(c,l,later,r=.6,m=0,o={})=>{const p=paint(later?l:c,later?Math.max(.8,r):r,m,o);return p}
// Paint that shows planks: kind 1 hull, 2 deck.
const kinds=new Map(),wood=(c,kind,r=.55)=>{const k=c+'/'+kind+'/'+r;if(!kinds.has(k)){const m=new T.MeshStandardMaterial({color:c,roughness:r,metalness:0});m.userData={kind:'paint',glow:0,paper:kind};kinds.set(k,m)}return kinds.get(k)}
const fade=(c,later)=>later?new T.Color(c).lerp(new T.Color(0x9a9686),.62).getHex():c

export function boat(i,later){return g=>{
  const S=shape(i),{P:H,uAt,len:L,deck}=S,NT=40,[c0,c1,c2]=S.top.map(c=>fade(c,later)),red=fade(0x7c3426,later),lost=(t,u,s)=>later&&(Math.hypot((t-[.36,.58,.3][i])*6,(u-.62)*2.4)<.55&&s===[1,-1,1][i]&&hash(t*40|0,u*9|0,i)<.93||hash(t*21|0,u*11|0,50+i)<.03)
  const band=(a,b,m,nu,s)=>{ // strip of the outer skin between two heights functions
    const k=(v,t)=>{const A=a(t),B=b(t);return A+(B-A)*v},f=(p,q)=>H(p,k(q,p),s);let geo=surf(f,NT,nu,{raw:true,c:[0,.25,0]})
    const uvs=geo.attributes.uv;for(let j=0;j<uvs.count;j++){const p=uvs.getX(j),q=uvs.getY(j);uvs.setXY(j,p*L,k(q,p)*(S.free+S.draft)*1.05)}
    if(later){const ix=geo.index.array,out=[];for(let j=0;j<ix.length;j+=3){const t=(uvs.getX(ix[j])+uvs.getX(ix[j+1])+uvs.getX(ix[j+2]))/3/L,u=(uvs.getY(ix[j])+uvs.getY(ix[j+1])+uvs.getY(ix[j+2]))/3/((S.free+S.draft)*1.05);if(!lost(t,u,s))out.push(ix[j],ix[j+1],ix[j+2])}geo.setIndex(out)}
    mesh(g,geo,m)
  }
  for(const s of [-1,1]){
    const wl=t=>uAt(t,.05),st=t=>uAt(t,.1),up=t=>.82+.02*t
    band(()=>0,wl,wood(red,1,.7),7,s);band(wl,st,wood(c1,1,.5),1,s);band(st,up,wood(c0,1,.42),7,s);band(up,()=>.93,wood(c2,1,.45),1,s);band(()=>.93,()=>1,wood(c1,1,.45),1,s)
    // Inside of the bulwark.
    const low=t=>Math.min(.98,uAt(t,deck)),geo=surf((t,v)=>{const u=low(t)+(1-low(t))*v;return H(t,u,s,.05)},NT,3,{raw:true,c:[0,.25,0],flip:true});mesh(g,geo,wood(fade(0xcfc6ae,later),1,.6))
    tube(g,wood(fade(0x6a4a2e,later),0,.6),Array.from({length:26},(_,j)=>{const p=H(j/25,1,s,.02);p[1]+=.015;return p}),.042,60,7);tube(g,wood(fade(0x2a2724,later),0,.8),Array.from({length:22},(_,j)=>H(j/21*.985,.83,s,-.018)),.026,50,6)
    for(let j=1;j<11;j++){const t=j/11.5;if(later&&j%4===1)continue;const a=H(t,uAt(t,deck),s,.06),b=H(t,.98,s,.07);rod(g,wood(fade(0x8a7a5c,later),0),...a,...b,.026,6)}
    // Eye on the bow: she finds her way home with it.
    const e=.86,p=H(e,.62,s,-.02),q=H(e+.03,.62,s,-.02),a=Math.atan2(q[0]-p[0],q[2]-p[2]),o=new T.Group();o.position.set(...p);o.rotation.y=a+(s>0?Math.PI/2:-Math.PI/2)+(s>0?Math.PI:Math.PI);g.add(o);const z=i===2?.7:1;for(const [r,m,d] of [[.1,0xe9e2cf,.004],[.052,0x17191a,.01],[.018,0xe9e2cf,.016]]){const c=ball(o,paint(fade(m,later),.5),0,0,0,r*z*1.25,r*z,d+.006);void c}
  }
  // Transom, stem, keel.
  const tr=surf((u,v)=>{const p=H(0,v,1);return[p[0]*(u*2-1),p[1],p[2]+.0]},8,6,{raw:true,two:true});mesh(g,tr,wood(c0,1,.45));box(g,wood(c1,0),0,S.free*.55,L/2+.012,S.beam*.5,.16,.02)
  tube(g,wood(fade(0x6a4a2e,later),0),Array.from({length:9},(_,j)=>{const p=H(.995,j/8,1);return[0,p[1]+(j===8?.12:0),p[2]-.03]}),.05,20,7);rod(g,wood(red,0),0,S.keel(.05)-.03,L*.46,0,S.keel(.7)-.03,-L*.2,.045,6)
  // Deck and hatch.
  const dk=surf((u,t)=>{const p=H(t*.965,uAt(t*.965,deck),1,.03);return[p[0]*(u*2-1),deck+.03*(1-(u*2-1)**2)+(t>.86?(t-.86)*.6:0),p[2]]},10,30,{raw:true,c:[0,-9,0]});{const w=dk.attributes.uv,p=dk.attributes.position;for(let j=0;j<w.count;j++)w.setXY(j,p.getZ(j),p.getX(j))}mesh(g,dk,wood(fade(i===2?0x7a5c3a:0x7f9a94,later),2,.75))
  if(i===2)row(g,S,later);else work(g,S,i,later)
}}
function row(g,S,later){ // the small one: thwarts, oars, a baler and a net bag
  const w=wood(fade(0x9c7748,later),2,.65);for(const z of [-.75,.35,1.45])if(!(later&&z===.35))box(g,w,0,.2,z,1.24,.04,.24);if(!later)for(const s of [-1,1]){rod(g,w,s*.3,.27,1.9,s*.22,.33,-1.25,.021,8);box(g,w,s*.215,.335,-1.5,.13,.02,.55)}
  mesh(g,lathe([[.0,0],[.11,0],[.135,.2],[.125,.2],[.1,.02]],16),paint(fade(0xb0492f,later),.5),.3,-.03,.9);ball(g,paint(fade(0xc7652a,later),.6),-.3,.05,-1.2,.13)
}
function work(g,S,i,later){
  const {deck:d}=S,big=i===1,white=wood(fade(big?0xdcdad0:0xd9cfae,later),1,.5),plain=wood(fade(big?0xdcdad0:0xd9cfae,later),0,.5),trim=wood(fade(big?0x2a5e8a:0x2f7f86,later),0,.5),dark=paint(later?0x24221c:0x14181a,.15),lit=paint(0xffb968,.4,0,{glow:big?.85:.7}),steel=paint(later?0x7a4a30:0x9aa1a2,.4,.6),rust=paint(later?0x6b4128:0x53402f,.7,.3)
  const cz=big?1.55:1.75,cw=big?1.55:1.25,cl=big?2.1:1.45,ch=big?1.85:1.55,y=d,tilt=later?(big?.09:-.12):0
  const h=new T.Group();h.position.set(0,y,cz);h.rotation.z=tilt;g.add(h)
  // Wheelhouse: panels between window posts, roof with a brow.
  const sill=ch*.52,head=ch*.86;box(h,white,0,sill/2,0,cw,sill,cl);box(h,white,0,(head+ch)/2,0,cw,ch-head,cl);for(const s of [-1,1]){for(const z of [-1,-.32,.36,1])box(h,plain,s*(cw/2-.035),(sill+head)/2,z*(cl/2-.04),.07,head-sill,.08);box(h,trim,s*cw/2,sill,0,.03,.05,cl+.03)}for(const x of [-.17,.17])box(h,plain,x*cw,(sill+head)/2,-cl/2+.035,.06,head-sill,.07);box(h,white,0,(sill+head)/2,cl/2-.03,cw,head-sill,.06);box(h,trim,0,sill,-cl/2,cw+.03,.05,.03)
  if(!later){box(h,lit,0,(sill+head)/2,0,cw-.12,head-sill-.02,cl-.12);const mid=(sill+head)/2;for(const f of [-1,1]){mesh(h,new T.TorusGeometry(.15,.016,6,26),dark,0,sill+.1,f*(cl/2-.052));for(let k=0;k<3;k++)box(h,dark,0,sill+.1,f*(cl/2-.052),.3,.014,.01,0,0,k*Math.PI/3)}for(const s of [-1,1]){const x=s*(cw/2-.055);box(h,dark,x,mid-.02,cl*.3,.01,(head-sill)*.8,.2);box(h,dark,x,head-.06,-cl*.1,.01,.1,.14);box(h,dark,x,sill+.07,-cl*.3,.01,.14,.09)}}else box(h,dark,0,(sill+head)/2,.05,cw-.2,head-sill-.02,cl-.2)
  box(h,white,0,ch+.03,-.1,cw+.24,.055,cl+.42);box(h,trim,0,ch+.065,-.1,cw+.18,.03,cl+.36);box(h,rust,cw*.22,ch+.25,cl*.2,.16,.36,.16);rod(h,rust,cw*.22,ch+.4,cl*.2,cw*.22,ch+.68,cl*.26,.05,10)
  if(!later){mesh(h,new T.TorusGeometry(.2,.05,8,24),paint(0xd9d4c4,.6),cw/2+.055,sill*.5,-.1,0,Math.PI/2,0);for(let k=0;k<4;k++){const a=k*TAU/4+.78;box(h,paint(0xb8432c,.6),cw/2+.055,sill*.5+Math.sin(a)*.2,-.1+Math.cos(a)*.2,.108,.11,.075,-a,0,0)}}
  // Hatch, winch, crates, coils.
  box(g,white,0,d+.13,-.35,1.0,.22,.9);box(g,trim,0,d+.25,-.35,1.08,.035,.98);const hz=-1.75;for(const s of [-1,1])box(g,rust,s*.32,d+.22,hz,.05,.42,.3);{const m=mesh(g,new T.CylinderGeometry(.11,.11,.86,14),steel,0,d+.32,hz,0,0,Math.PI/2);void m;for(const s of [-1,1])mesh(g,new T.CylinderGeometry(.17,.17,.05,18),steel,s*.42,d+.32,hz,0,0,Math.PI/2)}
  if(!later)for(let k=0;k<3;k++){const c=paint([0x2d6f92,0xb0492f,0x2d6f92][k],.6),x=[-.55,-.52,.5][k],z=[.42,.42,.35][k],q=d+(k===1?.27:.02)+.03;for(const s of [-1,1]){box(g,c,x,q+.12,z+s*.16,.42,.22,.02);box(g,c,x+s*.2,q+.12,z,.02,.22,.33)}box(g,c,x,q+.02,z,.4,.02,.32)}
  // Mast, stays, side lamps.
  const mz=big?.32:.9,mh=big?4.1:3.1;if(!later||big){const l=later?.18:0;rod(g,wood(fade(0xb59460,later),0,.5),0,d,mz,l*mh,mh,mz,.05,10);if(!later)for(const e of [[-S.beam*.42,S.free,mz+1.2],[S.beam*.42,S.free,mz+1.2],[0,S.sheer(.97),-S.len*.5]])rod(g,steel,0,mh-.12,mz,...e,.006,4)}
  if(!later){for(const [s,c] of [[-1,0xb52d20],[1,0x1f8a58]]){box(h,dark,s*(cw/2+.03),ch-.12,-cl/2+.1,.05,.14,.16);ball(h,paint(c,.3,0,{glow:1.4}),s*(cw/2+.045),ch-.12,-cl/2+.02,.032)}ball(g,paint(0xfff0d0,.3,0,{glow:big?3:2}),0,mh-.02,mz,.04)}
  // Bollard posts and rails at bow and stern.
  for(const [t,s] of [[.9,0],[.03,-1],[.03,1]]){const p=S.P(t,.96,1,.12),x=s*p[0];rod(g,rust,x,d,p[2]+(s?-.1:.35),x,S.sheer(t)+.16,p[2]+(s?-.1:.35),.035,8)}
}
// Squid lamps: rails carried by the mast, white glass globes hung in brackets. `order` runs 0..1 along the row.
export function lampRow(later){return g=>{
  const steel=paint(later?0x7a4a30:0x8d9495,.4,.6),y=2.62;for(const s of [-1,1]){rod(g,steel,s*.92,y+.2,-3.1,s*.92,y+.2,1.7,.021,7);for(const z of [-2.6,-.4,1.5]){rod(g,steel,s*.92,y+.2,z,s*1.0,.7,z,.017,6)}}for(const z of [-2.9,-1.2,.4,1.6])rod(g,steel,-.92,y+.2,z,.92,y+.2,z,.017,6)
  for(let k=0;k<9;k++)for(const s of [-1,1]){if(later&&hash(k,s+3,9)<.55)continue;const z=-2.95+k*.55,m=new T.MeshStandardMaterial({color:later?0x9aa198:0xe9fff4,roughness:.12});m.userData={kind:'paint',glow:later?0:4.2,paper:10+k};rod(g,steel,s*.92,y+.2,z,s*.92,y+.09,z,.022,7);mesh(g,lathe([[.001,-.13],[.05,-.115],[.078,-.06],[.075,0],[.045,.05],[.03,.09],[.001,.09]],14),m,s*.92,y,z)}
}}

const own=k=>uniform(0).onObjectUpdate(({object})=>object.userData[k]??0)
const mats=new Map()
export function boatMaterial(era){
  if(mats.has(era))return mats.get(era)
  const m=new T.MeshStandardNodeMaterial({side:T.DoubleSide}),later=era==='later',p=positionGeometry,k=attribute('pbr','vec4'),w=uv(),is=a=>smoothstep(.45,.3,abs(k.w.sub(a)))
  const st=vec2(p.x.add(p.z.mul(.83)),p.y.add(p.x.mul(.31))),a=texture(noiseA,st.mul(.33)).toVar(),n=texture(noiseB,st.mul(1.9)).toVar(),run=texture(noiseA,vec2(p.z.mul(.55).add(p.x.mul(.2)),p.y.mul(.09))).toVar(),fib=texture(noiseA,vec2(w.y.mul(3.1),w.x.mul(.22))).toVar()
  const hull=is(1),deck=is(2),v=w.y.div(select(k.w.greaterThan(1.5),.105,.135)),px=fwidth(v),seam=smoothstep(float(.05).add(px),.015,fract(v).sub(.5).abs().oneMinus().sub(.5)).mul(smoothstep(.6,.2,px)).mul(hull.add(deck))
  let c=attribute('color','vec3').mul(a.b.mul(.34).add(n.b.mul(.2)).add(.72)),rough=k.x.add(n.b.sub(.5).mul(.16))
  // Paint worn through to the wood along the planks, rust weeping from the fittings.
  const worn=smoothstep(later?.42:.62,later?.6:.76,fib.b.mul(.5).add(a.r.mul(.4)).add(n.b.mul(.18))).mul(hull.add(deck.mul(.8))),bare=mix(vec3(.17,.125,.08),vec3(.34,.27,.185),fib.b)
  c=mix(c,later?bare.mul(1.05):bare,worn.mul(later?.85:.7));c=mix(c,vec3(.2,.08,.03),smoothstep(.62,.8,run.b.mul(.75).add(a.g.mul(.3))).mul(hull).mul(.45));c=c.mul(seam.mul(.62).oneMinus())
  rough=mix(rough,float(.85),worn)
  if(later){const g=a.r.mul(.55).add(a.b.mul(.38)).add(normalWorld.y.mul(.16)),moss=smoothstep(.5,.68,g).mul(k.y.mul(.6).oneMinus());c=mix(c,mix(vec3(.05,.075,.02),vec3(.17,.2,.055),n.b),moss.mul(.85));const shell=smoothstep(.62,.7,n.a.mul(.5).add(a.b.mul(.5))).mul(smoothstep(.12,-.05,p.y)).mul(hull);c=mix(c,vec3(.52,.49,.42),shell.mul(.75));rough=mix(rough,float(.96),moss)}
  else{const slime=smoothstep(.16,-.02,p.y.add(a.b.sub(.5).mul(.12))).mul(hull);c=mix(c,vec3(.03,.045,.02),slime.mul(.75));rough=mix(rough.mul(.8),float(.3),slime)}
  // Lamps come on one after the other along the rail.
  const lit=own('lit'),step=k.w.sub(10).div(9),on=select(k.w.greaterThan(9.5),smoothstep(0,.35,lit.mul(1.35).sub(step)),float(1))
  m.colorNode=c;m.roughnessNode=rough.clamp(.08,1);m.metalnessNode=k.y.mul(later?.4:1);m.emissiveNode=attribute('color','vec3').mul(k.z).mul(on).mul(mix(a.b.mul(1.5).add(.1),float(1),smoothstep(1,1.3,k.z)));mats.set(era,m);return m
}
void surf
