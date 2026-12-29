// Houses of the old town in one vertex format: a builder for boxes, walls and roof clutter, and the two materials that light them.
// info per vertex: x windows along the wall, y storeys above the street, z kind, w number of the house.
// Kinds: 0 wall with windows, 1 plain, 2 corrugated sheet (x in metres), 3 lamp, 4 roof floor.
import * as T from 'three/webgpu'
import {Fn,abs,attribute,clamp,dot,exp,float,floor,fract,fwidth,length,max,mix,normalWorld,normalize,output,positionWorld,property,sin,smoothstep,step,uniform,vec2,vec3,vec4} from 'three/tsl'
import {sunDir} from '../engine/shared.js'
import {random} from '../kit.js'
import {hazed,n4} from './roofs-city-air.js'
import {sign,street} from './roofs-plan.js'

export const storey=3.1,neon=uniform(1)
export const lin=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]}
export class Town{
  constructor(){this.p=[];this.n=[];this.c=[];this.f=[];this.i=[]}
  // Corners counter-clockwise seen from the front, starting bottom left. info: four [x,y] pairs.
  quad(a,b,c,d,col,kind=1,id=0,uv=null){
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z)||1,o=this.p.length/3
    ;[a,b,c,d].forEach((q,k)=>{this.p.push(...q);this.n.push(x/l,y/l,z/l);this.c.push(...col);this.f.push(...(uv?uv[k]:[0,(q[1]-street)/storey]),kind,id)});this.i.push(o,o+1,o+2,o,o+2,o+3)
  }
  // Box with faces to leave out: string of + - marks, e.g. '-y'.
  box(x0,y0,z0,x1,y1,z1,col,{kind=1,id=0,top=kind,skip='',topCol=col,cells=0}={}){
    const S=(y)=>(y-street)/storey
    const wall=(k,a,b,len)=>{if(skip.includes(k))return;const n=cells?Math.max(1,Math.round(len/2.7)):len;this.quad([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],col,kind,id,[[0,S(y0)],[n,S(y0)],[n,S(y1)],[0,S(y1)]])}
    wall('+z',[x0,z1],[x1,z1],x1-x0);wall('-z',[x1,z0],[x0,z0],x1-x0);wall('+x',[x1,z1],[x1,z0],z1-z0);wall('-x',[x0,z0],[x0,z1],z1-z0)
    if(!skip.includes('+y'))this.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],topCol,top,id,[[x0,z1],[x1,z1],[x1,z0],[x0,z0]])
    if(skip.includes('u'))this.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],col,1,id)
  }
  tube(x,y0,z,r,h,col,n=12,cone=0){
    const o=this.p.length/3;for(const [y,q] of[[y0,r],[y0+h,r]])for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;this.p.push(x+Math.cos(a)*q,y,z+Math.sin(a)*q);this.n.push(Math.cos(a),0,Math.sin(a));this.c.push(...col);this.f.push(0,(y-street)/storey,1,0)}
    for(let i=0;i<n;i++){const a=o+i,b=a+n+1;this.i.push(a,b,a+1,a+1,b,b+1)}
    const t=this.p.length/3;this.p.push(x,y0+h+cone,z);this.n.push(0,1,0);this.c.push(...col);this.f.push(0,0,1,0);for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;this.p.push(x+Math.cos(a)*r,y0+h,z+Math.sin(a)*r);this.n.push(Math.cos(a)*.4,.9,Math.sin(a)*.4);this.c.push(...col);this.f.push(0,0,1,0);if(i)this.i.push(t,t+i+1,t+i)}
  }
  geometry(){const g=new T.BufferGeometry();for(const [k,a,s] of[['position',this.p,3],['normal',this.n,3],['color',this.c,3],['info',this.f,4]])g.setAttribute(k,new T.Float32BufferAttribute(a,s));g.setIndex(this.i.length>65535*3?new T.Uint32BufferAttribute(this.i,1):this.i);return g}
}
const walls=[0x8d8478,0x9a8f7e,0x7b8280,0xa39a8c,0x86756a,0x6f7a78,0xa08d80,0x8f9088].map(lin),sheets=[0x46605c,0x5a4a42,0x4f5b66,0x6b5548,0x3f4c48].map(lin),steel=lin(0x9aa0a2),dark=lin(0x3b3a38),pale=lin(0xb4b0a6)
// One house with what stands on its roof. rich: 0 far, 1 middle, 2 close by; face(nx,nz) says which walls are looked at.
export function house(t,h,{later,rich=0,seed=1}){
  const r=random(seed*7919+13),R=(a,b)=>a+(b-a)*r(),{x0,z0,x1,z1}=h,id=seed%997,col=h.col||walls[r()*walls.length|0],w=x1-x0,d=z1-z0
  const y=h.top,floorCol=later?lin(0x7d7f70):lin(0x5b5a57)
  t.box(x0,street,z0,x1,y,z1,col,{kind:0,id,top:4,cells:1,topCol:floorCol})
  const items=[r(),r(),r(),r(),r()]
  if(rich){const e=.14,H=.75;for(const [a,b,c,q] of[[x0,z0,x1,z0+e],[x0,z1-e,x1,z1],[x0,z0+e,x0+e,z1-e],[x1-e,z0+e,x1,z1-e]])t.box(a,y,b,c,y+H,q,col,{topCol:pale})}
  // Stair head, sheds of corrugated iron, tanks, aerials.
  const bw=Math.min(3,w*.35),bx=x0+(items[0]<.5?.3:w-bw-.3),bz=z0+items[1]*(d-3.2)+.2;t.box(bx,y,bz,bx+bw,y+2.5,bz+2.9,col,{id:id+1,top:4})
  if(items[2]<.62){const sw=w*R(.4,.6),sd=d*R(.35,.6),sx=items[0]<.5?x1-sw-.2:x0+.2,sz=z0+R(.2,d-sd-.2),c=sheets[r()*5|0],H=R(2.1,2.7);if(!later||r()<.45){t.box(sx,y,sz,sx+sw,y+H,sz+sd,c,{kind:2,id,skip:'+y'})
      t.quad([sx-.25,y+H-.05,sz+sd+.25],[sx+sw+.25,y+H-.05,sz+sd+.25],[sx+sw+.25,y+H+.6,sz+sd/2],[sx-.25,y+H+.6,sz+sd/2],c,2,id,[[0,0],[sw,0],[sw,0],[0,0]]);t.quad([sx+sw+.25,y+H-.05,sz-.25],[sx-.25,y+H-.05,sz-.25],[sx-.25,y+H+.6,sz+sd/2],[sx+sw+.25,y+H+.6,sz+sd/2],c,2,id,[[0,0],[sw,0],[sw,0],[0,0]])
      if(rich&&!later&&r()<.5){const q=sx+R(.6,sw-1.4);t.quad([q,y+.9,sz+sd+.02],[q+1.1,y+.9,sz+sd+.02],[q+1.1,y+1.8,sz+sd+.02],[q,y+1.8,sz+sd+.02],[.55,.33,.15],3,1)}}}
  const n=1+(r()*3|0);for(let i=0;i<n;i++){const tx=x0+R(.9,w-.9),tz=z0+R(.9,d-.9);if(tx>bx-.8&&tx<bx+bw+.8&&tz>bz-.8&&tz<bz+3.7)continue;const H=rich?R(.6,1.4):.9;if(rich)for(const [a,b] of[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]])t.box(tx+a-.04,y,tz+b-.04,tx+a+.04,y+H,tz+b+.04,dark,{skip:'+y'});t.tube(tx,y+(rich?H:.4),tz,R(.5,.68),R(1.1,1.7),later?lin(0x7c6a55):steel,rich?14:7,.14)}
  if(rich&&!later)for(let i=0;i<2;i++){const ax=x0+R(.5,w-.5),az=z0+R(.5,d-.5),H=R(1.8,3.4);t.box(ax-.02,y,az-.02,ax+.02,y+H,az+.02,dark,{skip:'+y'});for(let k=0;k<4;k++)t.box(ax-.5+k*.04,y+H-.1-k*.16,az-.012,ax+.5-k*.04,y+H-.085-k*.16,az+.012,steel)}
  if(rich<2)return
  // Walls close by: sills, awnings, iron cages, coolers.
  const cx=-(x0+x1)/2,cz=-(z0+z1)/2
  for(const [nx,nz,len,at] of[[0,1,w,u=>[x0+u,z1]],[0,-1,w,u=>[x1-u,z0]],[1,0,d,u=>[x1,z1-u]],[-1,0,d,u=>[x0,z0+u]]]){
    if(nx*cx+nz*cz<4)continue
    const n=Math.max(1,Math.round(len/2.7)),s=len/n,ux=nx?0:nz,uz=nx?-nx:0
    const put=(u0,u1,y0,y1,o0,o1,c,kind=1,o={})=>{const a=at(u0),b=at(u1),q=[a[0]+nx*o0,b[0]+nx*o0,a[0]+nx*o1,b[0]+nx*o1],g=[a[1]+nz*o0,b[1]+nz*o0,a[1]+nz*o1,b[1]+nz*o1];t.box(Math.min(...q),y0,Math.min(...g),Math.max(...q),y1,Math.max(...g),c,{kind,id,...o})}
    for(let j=1;j*storey+street+2.6<y;j++)for(let i=0;i<n;i++){
      const fy=street+j*storey,a=(i+.18)*s,b=(i+.82)*s,k=r();put(a-.08,b+.08,fy+.78,fy+.86,0,.14,pale)
      if(later&&k<.5)continue
      if(k<.3){const [p,q]=[at(a-.1),at(b+.1)],o=.75,Y=fy+2.62;const c=sheets[r()*5|0];t.quad([p[0]+nx*o,Y-.3,p[1]+nz*o],[q[0]+nx*o,Y-.3,q[1]+nz*o],[q[0],Y,q[1]],[p[0],Y,p[1]],c,2,id,[[0,0],[b-a,0],[b-a,0],[0,0]])}
      else if(k<.62){for(let e=0;e<=7;e++){const u=a+(b-a)*e/7;put(u-.012,u+.012,fy+.7,fy+2.5,.42,.445,dark)}for(const Y of[.7,1.6,2.5])put(a,b,fy+Y-.015,fy+Y+.015,.41,.45,dark);put(a,b,fy+.66,fy+.7,0,.45,dark)}
      if(r()<.38){const u=a+(b-a)*r()*.5;put(u,u+.82,fy+.1,fy+.62,.08,.42,pale);put(u+.1,u+.62,fy+.16,fy+.56,.421,.43,dark)}
    }
    if(!later&&r()<.8){const u=len*R(.1,.9);put(u-.05,u+.05,street,y,.02,.12,dark,1,{skip:'+y'})}
  }
}
// ------------------------------------------------------------------------------------------------------------------------
const hash=v=>fract(sin(dot(v,vec3(127.1,311.7,74.7))).mul(43758.5453))
// Colour and glow of a point; surface(era) -> {albedo, emit}
const lampAt=p=>{const y=p.y.sub(street),n=n4(p.xz.mul(.013),3).r;return vec3(1,.53,.235).mul(exp(y.mul(-.20)).mul(.30).add(exp(y.mul(-.75)).mul(.55))).mul(n.mul(1.1).add(.45))}
function surface(era){
  const info=attribute('info','vec4'),p=positionWorld,n=normalWorld,kind=info.z,is=k=>step(abs(kind.sub(k)),.5),col=attribute('color','vec3')
  const uv=info.xy,px=fwidth(uv).max(1e-5).toVar(),c=floor(uv),f=fract(uv).toVar(),far=smoothstep(.22,.7,max(px.x,px.y)).toVar(),wall=is(0).toVar()
  const edge=(v,a,b,w)=>smoothstep(float(a).sub(w),float(a).add(w),v).mul(smoothstep(float(b).add(w),float(b).sub(w),v))
  const pane=edge(f.x,.2,.8,px.x).mul(edge(f.y,.28,.8,px.y)).toVar(),mull=edge(f.x,.485,.515,px.x.mul(.7)).mul(smoothstep(.06,.02,px.x)),glass=pane.mul(mull.oneMinus())
  const stain=n4(vec2(p.x.add(p.z).mul(.11),p.y.mul(.035)),1).r,fine=n4(vec2(p.x.add(p.z).mul(.45),p.y.mul(.3)),1).b,top=step(.7,n.y)
  const rib=mix(sin(info.x.mul(38)).mul(.5).add(.5),float(.5),smoothstep(.02,.08,px.x)).mul(is(2))
  const id=floor(info.w.add(.5)),h1=hash(vec3(c,id)).toVar(),h2=hash(vec3(c.yx,id.add(7))).toVar(),shop=step(uv.y,1).mul(wall)
  const albedo=col.mul(stain.mul(.55).add(fine.mul(.3)).add(.5)).mul(mix(float(1),rib.mul(.5).add(.72),is(2))).toVar()
  if(era==='now'){
    albedo.mulAssign(.62);const lit=step(.70,h1),kindOf=vec3(1,.60,.27)
    const tone=mix(mix(kindOf,vec3(1,.78,.50),step(.45,h2)),vec3(.66,.88,.95),step(.78,h2)),power=h2.mul(7.3).fract().mul(.75).add(.22)
    // Curtains, and the lamp on the ceiling: brighter at the top; the lower third stands full of things.
    const inside=smoothstep(.2,.8,f.y).mul(.65).add(.4).mul(mix(float(1),sin(f.x.mul(70).add(h1.mul(40))).mul(.12).add(.88),smoothstep(.02,.008,px.x))).mul(mix(float(1),.45,step(f.y,h2.mul(.2).add(.32))))
    const room=tone.mul(power).mul(inside).mul(lit).mul(glass),mean=vec3(1,.68,.38).mul(.30*.36*.45*.8)
    const front=mix(vec3(1,.66,.36),vec3(.85,.95,1),step(.6,h2)).mul(h1.mul(.55).add(.12)).mul(edge(f.y,.05,.78,px.y)).mul(edge(f.x,.04,.96,px.x))
    const windows=mix(mix(room,mean,far),mix(front,vec3(.26,.19,.13),far),shop).mul(wall)
    albedo.assign(mix(albedo,vec3(.012,.014,.018),glass.mul(wall).mul(far.oneMinus().mul(.9).add(.1)).mul(shop.oneMinus())))
    const to=vec3((sign.x0+sign.x1)/2,(sign.y0+sign.y1)/2,sign.z-.4).sub(p).toVar(),d2=dot(to,to),pink=vec3(1,.24,.33).mul(neon).mul(clamp(dot(normalize(to),n).add(.25),0,1)).mul(smoothstep(sign.z+1,sign.z-6,p.z)).mul(26).div(d2.add(60))
    const emit=windows.add(albedo.mul(lampAt(p).mul(mix(float(1),.35,top)).add(pink))).add(col.mul(info.w).mul(is(3)))
    return{albedo,emit}
  }
  // A century later: bleached concrete, empty windows, green from every ledge and most of all from above.
  const grown=n4(vec2(p.x.mul(.9).add(p.z),p.y.mul(.8)).mul(.027).add(id.mul(.013)),1).r.mul(.62).add(n4(vec2(p.x.sub(p.z),p.y).mul(.09),1).b.mul(.38))
  const ledge=smoothstep(.72,1,f.y).add(smoothstep(.3,.0,f.y).mul(.5)).mul(wall).mul(far.oneMinus()),green=clamp(smoothstep(.40,.56,grown.add(ledge.mul(.10)).add(top.mul(.3)).add(smoothstep(2,-12,p.y).mul(.10))),0,1).toVar()
  const leaf=mix(vec3(.030,.060,.018),vec3(.115,.165,.040),n4(vec2(p.x.add(p.z),p.y.add(p.z.mul(.5))).mul(.21),1).b)
  albedo.assign(mix(mix(albedo.mul(1.05).add(.05),vec3(.022,.028,.026),glass.mul(wall).mul(far.oneMinus().mul(.75).add(.25))),leaf,green))
  return{albedo,emit:vec3(0)}
}
export function townMaterial(era,near){
  const m=near?new T.MeshStandardNodeMaterial({roughness:.85}):new T.MeshBasicNodeMaterial()
  if(near){
    const glowing=property('vec3','townGlow');m.colorNode=Fn(()=>{const q=surface(era);glowing.assign(q.emit);return vec4(q.albedo,1)})();m.emissiveNode=glowing
    m.outputNode=Fn(()=>vec4(hazed(era,output.rgb,positionWorld),1))()
  }else m.colorNode=Fn(()=>{const q=surface(era),n=normalize(normalWorld)
    const light=era==='now'?mix(vec3(.013,.011,.011),vec3(.018,.020,.030),n.y.mul(.5).add(.5)):vec3(1.5,2.1,2.8).mul(n.y.mul(.3).add(.42)).mul(.62).add(vec3(14,10,5.8).mul(clamp(dot(n,sunDir),0,1)).mul(.36))
    return hazed(era,q.albedo.mul(light).add(q.emit),positionWorld)})()
  return m
}
