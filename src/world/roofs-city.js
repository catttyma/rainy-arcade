// OWNER: roofs-living. The old town round the roofs: streets 13 m below, neighbours, blocks and towers into the haze, the night sky,
// and the glow of the sign in the air. 2126: the same town as green rock, with a wood in its streets.
import * as T from 'three/webgpu'
import {Fn,abs,attribute,cross,dot,exp,float,fract,length,max,mix,normalWorld,normalize,positionGeometry,positionLocal,positionWorld,smoothstep,step,uv,vec2,vec3} from 'three/tsl'
import {random} from '../kit.js'
import {seconds,sunDir} from '../engine/shared.js'
import {air,quads} from './atmosphere-light.js'
import {lerp,noise,scatter,smooth} from './nature-parts.js'
import {dawnSky,eye,hazed,n4,nightSky} from './roofs-city-air.js'
import {Town,house,lin,neon,townMaterial} from './roofs-city-town.js'
import {sign,street} from './roofs-plan.js'

const add=(ctx,g,m,name,order=0,shade=false)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=shade;o.matrixAutoUpdate=false;o.frustumCulled=false;o.renderOrder=order;o.userData.noReflect=true;o.name=name;ctx.scene.add(o);return o}
const R=(r,a,b)=>a+(b-a)*r()
// Close neighbours by hand, x0,z0,x1,z1,top. They stay low where the city should show, and rise where the roofs need a back.
export const near=[
  [-21,8,-12.3,17.6,-1.3],[-22,-.6,-12.3,8,-4.4],[-21,-8.2,-12.3,-.6,1.2],[-23,-18,-12.3,-8.2,-2.4],[-12.1,-18,-8.3,-12.6,.5],
  [9.3,-12,12,2.4,-2.8],[9.4,-18,12.2,-12.2,1.1],
  [-24,22.6,-14.5,32,-1.6],[-14.5,22.6,-6,31.5,3.7],[-6,22.6,3,32.5,.4],[3,22.6,12.4,31,-3],
  [21,-18,30,-9.5,-2.6],[21,-9.5,31,-1.5,2.7],[21,-1.5,30.5,6.4,-.6],[21,6.4,31,14.6,5.4],[21,14.6,30,22.5,.6],
  [-30,-43,-20.5,-33.5,-2],[-20.5,-43,-11.6,-33.5,1.6],[-11.6,-42,-2.4,-33.5,-3.6],[-2.4,-43,7,-33.5,-.8],[7,-42,16.4,-33.5,2.6],[21,-43,30.6,-33.5,-1.8]]
function blocks(){ // the rows behind them: narrow houses in blocks, a street after every few rows
  const r=random(4211),out=[],X=[],Z=[];for(let x=-150,i=0;x<150;i++){const w=8+r()*3;X.push([x,x+w]);x+=w+(i%4===3?8.5:0)}for(let z=-168,i=0;z<120;i++){const w=9+r()*2;Z.push([z,z+w]);z+=w+(i%3===2?9:0)}
  for(const [x0,x1] of X)for(const [z0,z1] of Z){
    if(x1>-31&&x0<31&&z1>-44&&z0<33||x1>12&&x0<21.2||z1>-33.6&&z0<-18)continue // the two streets run on through the town
    const cx=(x0+x1)/2,cz=(z0+z1)/2,d=Math.hypot(cx,cz);if(d>168||r()<.05)continue
    const tall=r()<.07&&d>62,top=tall?R(r,7,20):-13+3.1*(2+(r()*3.4|0)+(noise(cx*.03+5,cz*.03)>.6?1:0))+r()*.6
    out.push({x0,z0,x1,z1,top,d})}
  return out
}
const tone=[0x8a8f94,0x9a958c,0x737c86,0xa39c90,0x6c7072].map(lin)
function towers(later){ // clusters of high houses that stand in the haze: x, z, spread, number, height
  const r=random(977),out=[],nests=[[35,-205,55,20,62],[-60,-235,40,12,44],[120,-150,45,14,50],[-165,-120,45,12,36],[-190,40,50,10,34],[150,70,60,14,40],[60,-275,60,16,78],[-20,215,70,14,36],[-130,-240,50,10,40],[215,-40,45,9,46]]
  for(const [x,z,s,n,h] of nests)for(let i=0;i<n;i++){const a=r()*6.283,q=Math.sqrt(r())*s,w=R(r,9,17),d=R(r,9,16),cx=x+Math.cos(a)*q,cz=z+Math.sin(a)*q*.7,H=h*R(r,.45,1)*(1-q/s*.35),worn=R(r,.62,1),steps=r();if(Math.hypot(cx,cz)>322)continue
    out.push({x0:cx-w/2,x1:cx+w/2,z0:cz-d/2,z1:cz+d/2,top:street+H*(later?worn:1),col:tone[i%5],steps})}
  return out
}
export async function build(ctx){
  const {now,later,shared}=ctx,close=new Town(),wide=new Town(),t0=performance.now()
  near.forEach(([x0,z0,x1,z1,top],i)=>house(close,{x0,z0,x1,z1,top},{later,rich:2,seed:i+3}))
  const rows=blocks(),high=towers(later)
  rows.forEach((h,i)=>house(wide,h,{later,rich:h.d<70?1:0,seed:i+61}))
  high.forEach((h,i)=>{const id=(i*37+11)%997;wide.box(h.x0,street,h.z0,h.x1,h.top,h.z1,h.col,{kind:0,id,top:4,cells:1})
    if(h.steps<.6){const k=.18+h.steps*.2,w=h.x1-h.x0,d=h.z1-h.z0;wide.box(h.x0+w*k,h.top,h.z0+d*k,h.x1-w*k,h.top+3+6*h.steps,h.z1-d*k,h.col,{kind:0,id:id+1,top:4,cells:1})}})
  if(now)streetLife(close)
  add(ctx,close.geometry(),townMaterial(ctx.era,true),'neighbours',0,true);add(ctx,wide.geometry(),townMaterial(ctx.era,false),'town')
  ground(ctx)
  if(now){dome(ctx);lights(ctx,high,rows);signGlow(ctx);ctx.update(()=>{neon.value=shared.neon??1})}
  else{green(ctx,rows,high);ridges(ctx)}
  if(location.search.includes('natdebug'))console.warn('roofs-city '+ctx.era+' '+(performance.now()-t0|0)+' ms, '+(close.i.length/3|0)+' + '+(wide.i.length/3|0)+' triangles')
}
// Signs, parked cars and scooters, lamp posts: small, seen from thirteen metres above.
const lampPosts=(()=>{const o=[];for(let x=-60;x<=70;x+=15)o.push([x,-20.4,0,-1],[x+7,-31.6,0,1]);for(let z=-6;z<=60;z+=15)o.push([13,z,1,0]);for(let z=1;z<=16;z+=15)o.push([20.2,z,-1,0]);for(const x of[-20,-8,4])o.push([x,19,0,1]);return o})()
function streetLife(t){
  const r=random(88),grey=lin(0x2c2e30),cars=[0x8f9498,0x26282b,0x7a2a22,0x2f3f55,0xb9b6ac,0xd8a020].map(lin),neons=[[1,.16,.14],[.15,.75,1],[1,.72,.18],[.35,1,.5],[1,.35,.62],[1,.9,.75]]
  const car=(x,z,along)=>{const c=cars[r()*6|0],L=along?.86:2.1,W=along?2.1:.86;t.box(x-L,street+.25,z-W,x+L,street+.95,z+W,c);t.box(x-L*(along?.9:.5),street+.95,z-W*(along?.5:.9),x+L*(along?.9:.5),street+1.45,z+W*(along?.5:.9),grey,{topCol:c})}
  for(let x=-34;x<36;x+=5.6){if(r()<.75)car(x,-20.2,false);if(r()<.75)car(x+2,-31.8,false)}for(let z=-14;z<22;z+=5.4)if(r()<.8)car(19.8,z,true)
  for(let i=0;i<46;i++){const z=-16+i*.78+(i/9|0)*1.4;if(z<17)t.box(12.6,street+.3,z,14.1,street+1.05,z+.42,cars[r()*5|0])}
  for(const [x,z,dx,dz] of lampPosts){const X=x+dx*1.2,Z=z+dz*1.2,Y=street+6.88;t.box(x-.06,street,z-.06,x+.06,street+7,z+.06,grey);t.box(Math.min(x,x+dx*1.6)-.09,street+6.9,Math.min(z,z+dz*1.6)-.09,Math.max(x,x+dx*1.6)+.09,street+7,Math.max(z,z+dz*1.6)+.09,grey);t.quad([X-.3,Y,Z-.3],[X+.3,Y,Z-.3],[X+.3,Y,Z+.3],[X-.3,Y,Z+.3],[1,.6,.28],3,9)}
  // Boards over the shops and signs that stick out from the walls.
  const board=(x,z,nx,w)=>{const c=neons[r()*6|0],y=street+R(r,3,3.4),h=R(r,.7,1.1),k=R(r,.35,.9),lit=(...b)=>t.box(...b,{kind:3,id:k,topCol:grey,top:1})
    if(nx)lit(x-.25,y,z-w/2,x,y+h,z+w/2,c);else lit(x-w/2,y,z,x+w/2,y+h,z+.25,c)
    if(r()<.6){const H=R(r,1.6,3.6),q=neons[r()*6|0],Y=y+R(r,1.4,2.6);if(nx)lit(x-1,Y,z+w*.3,x,Y+H,z+w*.3+.2,q);else lit(x+w*.3,Y,z,x+w*.3+.2,Y+H,z+1,q)}}
  for(const [x0,z0,x1,z1] of near){if(z1===-33.5)board((x0+x1)/2,z1,0,(x1-x0)*.7);if(x0===21)board(x0,(z0+z1)/2,-1,(z1-z0)*.7)}
}
// --- the ground: dark asphalt with pools of lamp light; later water and meadow under trees ---------------------------------
function ground(ctx){
  const n=ctx.now?1:120,g=new T.PlaneGeometry(680,680,n,n).rotateX(-Math.PI/2).translate(0,street,-20),m=new T.MeshBasicNodeMaterial()
  if(ctx.later){const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),d=Math.hypot(x,z);p.setY(i,street+smooth(120,190,d)*(3+7*noise(x*.05,z*.05)))}g.computeVertexNormals()}
  m.colorNode=Fn(()=>{const p=positionWorld,n=n4(p.xz.mul(.045),1).r
    if(ctx.now){
      const near=smoothstep(120,40,length(p.xz)),lane=smoothstep(.10,.04,abs(p.z.add(26))).mul(step(.45,fract(p.x.div(6)))).add(smoothstep(.10,.04,abs(p.x.sub(16.6))).mul(step(.45,fract(p.z.div(6))))).mul(near)
      let pool=float(0);const every=(a,o)=>fract(a.sub(o).div(15).add(.5)).sub(.5).mul(15)
      for(const [z,o] of[[-21.6,0],[-30.4,7]]){const d=length(vec2(every(p.x,o),p.z.sub(z)));pool=pool.add(exp(d.mul(d).mul(-.045)))}
      for(const [x,o] of[[14.2,-6],[19,1]]){const d=length(vec2(p.x.sub(x),every(p.z,o)));pool=pool.add(exp(d.mul(d).mul(-.05)))}
      const shops=exp(p.z.add(33.5).abs().mul(-.55)).add(exp(float(21).sub(p.x).abs().mul(-.55))).clamp(0,1.4)
      return hazed('now',mix(vec3(.030,.029,.031),vec3(.045,.043,.042),n).add(lane.mul(.09)).mul(vec3(1,.56,.27).mul(pool.mul(1.7).add(.16)).add(vec3(1,.72,.48).mul(shops).mul(1.3))),p)}
    const k=n4(p.xz.mul(.013),1).b,wet=smoothstep(.40,.33,n),leaf=mix(vec3(.030,.058,.018),vec3(.085,.13,.035),k)
    const lit=leaf.mul(vec3(1.5,2.1,2.8).mul(.42).add(vec3(14,10,5.8).mul(normalWorld.y.mul(.18))))
    return hazed('later',mix(lit,dawnSky(p.sub(eye).mul(vec3(1,-1,1))).mul(.42),wet.mul(smoothstep(-9,-12.6,p.y))),p)})()
  add(ctx,g,m,'ground')
}
function dome(ctx){const m=new T.MeshBasicNodeMaterial({side:T.BackSide,depthWrite:false});m.colorNode=nightSky(positionLocal);const o=add(ctx,new T.SphereGeometry(392,48,24),m,'night sky',-20);o.matrixAutoUpdate=true;ctx.update(()=>o.position.copy(ctx.camera.position))}
// --- steady lights of the far city, 2026: soft discs that never get smaller than a few pixels ------------------------------
function lights(ctx,high,rows){
  const r=random(31),L=[],warm=[1,.56,.24],amber=[1,.70,.40],cool=[.70,.88,1],red=[1,.12,.07],put=(x,y,z,c,k,s)=>L.push([x,y,z,s,...c.map(v=>v*k),0])
  for(const h of high){const w=h.x1-h.x0,d=h.z1-h.z0,n=3+(r()*6|0),cx=(h.x0+h.x1)/2,cz=(h.z0+h.z1)/2,side=Math.abs(cx)>Math.abs(cz);for(let i=0;i<n;i++){const q=r()-.5,y=lerp(-6,h.top-2,r());put(side?(cx<0?h.x1+.3:h.x0-.3):cx+q*w,y,side?cz+q*d:cz<0?h.z1+.3:h.z0-.3,r()<.55?warm:r()<.6?amber:cool,R(r,.25,.9),R(r,.5,.9))}
    if(h.top>30)put(cx,h.top+(h.steps<.6?4.6+6*h.steps:1.6),cz,red,.9,.8)}
  for(const h of rows)if(h.d>58&&r()<.55)put(lerp(h.x0,h.x1,r()),h.top+R(r,.5,2.2),lerp(h.z0,h.z1,r()),r()<.7?warm:cool,R(r,.15,.6),R(r,.35,.6))
  for(const [x,z,dx,dz] of lampPosts)put(x+dx*1.2,street+6.8,z+dz*1.2,warm,1.5,.75)
  for(let i=0;i<40;i++)put(R(r,75,190)*(i%2?-1:1),street+6.8,i%4<2?-20.4:-31.6,warm,1.1,.7) // the avenue runs out of sight
  const n=L.length,site=new Float32Array(n*4),tint=new Float32Array(n*4);L.forEach((l,i)=>{site.set(l.slice(0,4),i*4);tint.set(l.slice(4),i*4)})
  const S=attribute('site','vec4'),C=attribute('tint','vec4'),m=air(),glow=vec3().toVarying('vCityLamp')
  m.positionNode=Fn(()=>{const p=S.xyz,d=p.sub(eye),l=length(d),right=normalize(vec3(d.z.negate(),0,d.x)),up=normalize(cross(right,d)),size=max(S.w,l.mul(.0042));glow.assign(C.rgb.mul(exp(l.div(-260))).mul(S.w.div(size).pow(1.2)));return p.add(right.mul(positionGeometry.x).add(up.mul(positionGeometry.y)).mul(size.mul(6)))})()
  m.colorNode=Fn(()=>{const q=length(uv().sub(.5).mul(2));return glow.mul(exp(q.mul(q).mul(-16)).mul(3.4).add(exp(q.mul(-4.5)).mul(.30)).mul(smoothstep(1,0,q)))})();m.opacityNode=float(0)
  ctx.scene.add(quads(n,{site,tint},m,4))
  cars(ctx)
}
// A few cars on the avenue and in the side street, slow and far below: pairs of lamps and the light they push ahead.
function cars(ctx){
  const r=random(12),n=9,data=Float32Array.from({length:n*4},(_,i)=>i%4===0?i/4:r()),e=attribute('seed','vec4'),dir=step(.5,fract(e.x.mul(.5))).mul(2).sub(1)
  const m=air(),tint=float().toVarying('vCarGlow'),way=float().toVarying('vCarWay')
  m.positionNode=Fn(()=>{const lane=step(5.5,e.x),go=fract(seconds.mul(e.y.mul(.006).add(.026)).add(e.z)).sub(.5).mul(230).mul(dir)
    const c=mix(vec3(go,street+.12,dir.mul(3.1).sub(26)),vec3(dir.mul(-1.9).add(16.6),street+.12,go),lane),q=positionGeometry,along=q.x.mul(11),side=q.y.mul(3.4)
    tint.assign(smoothstep(115,80,abs(go)));way.assign(dir);return c.add(mix(vec3(along,0,side),vec3(side,0,along),lane))})()
  m.colorNode=Fn(()=>{const u=uv().x.sub(.5).mul(way),v=uv().y.sub(.5).abs(),k=v.sub(.2).mul(9),two=exp(k.mul(k).negate()),b=u.add(.09).mul(26)
    const beam=exp(u.sub(.02).max(0).mul(-7)).mul(smoothstep(0,.05,u)).mul(two).mul(smoothstep(.5,.3,u)),tail=exp(b.mul(b).negate()).mul(two)
    return vec3(1,.88,.66).mul(beam).mul(1.1).add(vec3(1,.09,.05).mul(tail).mul(.8)).mul(tint)})();m.opacityNode=float(0)
  ctx.scene.add(quads(n,{seed:data},m,3))
}
// The sign lights the haze round itself. One card, steady, as strong as shared.neon says.
function signGlow(ctx){
  const m=air(),c=[(sign.x0+sign.x1)/2,(sign.y0+sign.y1)/2,sign.z-1.4],P=vec3().toVarying('vSignP'),near=float().toVarying('vSignNear')
  m.positionNode=Fn(()=>{const p=vec3(...c),d=p.sub(eye),right=normalize(vec3(d.z.negate(),0,d.x)),q=p.add(right.mul(positionGeometry.x.mul(44))).add(vec3(0,positionGeometry.y.mul(27),0));P.assign(q);near.assign(smoothstep(3,24,length(d)));return q})()
  m.colorNode=Fn(()=>{const q=uv().sub(.5).mul(2),r=length(vec2(q.x.abs().sub(.26).max(0).mul(1.35),q.y)),n=n4(P.xy.mul(.011).add(vec2(seconds.mul(.002),0)),2).r
    return mix(vec3(.30,.05,.075),vec3(.05,.14,.20),smoothstep(-.3,.6,q.x)).mul(exp(r.mul(-4.2)).sub(.015).max(0)).mul(n.mul(.8).add(.5)).mul(neon).mul(near).mul(.34)})();m.opacityNode=float(0)
  ctx.scene.add(quads(1,{seed:new Float32Array(4)},m,5))
}
// --- 2126 ----------------------------------------------------------------------------------------------------------------
function heads(){const g=new T.IcosahedronGeometry(1,1),q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),k=1+.5*(noise(x*2+4,y*2+z*2.3+5)-.5);q.setXYZ(i,x*k,y*k*.86,z*k)}g.deleteAttribute('uv');const n=g.attributes.normal,v=new T.Vector3();for(let i=0;i<n.count;i++){v.fromBufferAttribute(q,i).normalize();n.setXYZ(i,v.x,v.y,v.z)}g.setIndex([...Array(q.count).keys()]);return g}
function green(ctx,rows,high){
  const r=random(66),items=[],M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),put=(x,y,z,s,k=1)=>{const l=k*R(r,.75,1.2);items.push({m:M.clone().compose(new T.Vector3(x,y,z),Q.setFromEuler(E.set(r()*.5,r()*6.3,r()*.5)).clone(),new T.Vector3(s,s*R(r,.7,1.1),s)),c:[l*R(r,.8,1.12),l,l*R(r,.75,1.1)]})}
  // Crowns along the edges of roofs and hanging down the corners of towers; a wood in the streets.
  for(const h of high)for(let i=0;i<16;i++){const e=r()<.5,x=e?(r()<.5?h.x0:h.x1):lerp(h.x0,h.x1,r()),z=e?lerp(h.z0,h.z1,r()):r()<.5?h.z0:h.z1,y=i<9?h.top+.2:lerp(-8,h.top,r()**.6);put(x,y,z,R(r,1.5,3.1),.95)}
  for(const h of rows){if(h.d<72)continue;const n=6;for(let i=0;i<n;i++)if(r()<.8)put(lerp(h.x0,h.x1,r()),h.top+.2,lerp(h.z0,h.z1,r()),R(r,1.0,2.1))}
  for(let i=0;i<900;i++){const a=r()*6.283,q=lerp(74,190,Math.sqrt(r())),x=Math.cos(a)*q,z=Math.sin(a)*q;if(rows.some(h=>x>h.x0-1&&x<h.x1+1&&z>h.z0-1&&z<h.z1+1))continue;put(x,street+R(r,2,5),z,R(r,2.2,4.4),.9)}
  const m=new T.MeshBasicNodeMaterial();m.colorNode=Fn(()=>{const p=positionWorld,n=normalize(normalWorld),g=n4(p.xz.add(p.y.mul(.6)).mul(.12),1).b,sun=dot(n,sunDir).mul(.75).add(.25).clamp(0,1),leaf=mix(vec3(.030,.058,.018),vec3(.12,.165,.042),g.mul(.7).add(n.y.mul(.25)))
    return hazed('later',leaf.mul(vec3(1.5,2.1,2.8).mul(n.y.mul(.3).add(.40)).mul(.8).add(vec3(14,10,5.8).mul(sun).mul(.36))),p)})()
  const o=scatter(ctx.scene,heads(),m,items,{cast:false,receive:false,reflect:false,name:'far crowns'});o.frustumCulled=false
}
function ridges(ctx){ // hills round the basin
  const p=[],far=[],idx=[],fbm=(x,s)=>{let v=0,a=.5;for(let i=0;i<5;i++){v+=a*noise(x+i*17,s);x*=2.03;a*=.5}return v}
  for(const [R0,d,h,s] of[[384,2.6,46,3],[378,1.7,28,9.4]]){const n=200,o=p.length/3;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,k=smooth(0,.08,i/n)*smooth(1,.92,i/n),y=h*(.18+1.05*fbm(a*2.6+s,s)**1.2)*(.35+.65*k);p.push(Math.sin(a)*R0,y,Math.cos(a)*R0,Math.sin(a)*R0,-22,Math.cos(a)*R0);far.push(d,d);if(i){const b=o+i*2;idx.push(b-2,b-1,b,b,b-1,b+1)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('far',new T.Float32BufferAttribute(far,1));g.setIndex(idx)
  const m=new T.MeshBasicNodeMaterial({side:T.DoubleSide});m.colorNode=Fn(()=>{const q=positionWorld,h=dawnSky(q.sub(eye)),a=exp(attribute('far','float').negate().mul(smoothstep(40,-8,q.y).mul(.8).add(.5))).oneMinus();return mix(vec3(.05,.09,.10),h.mul(mix(vec3(.46,.66,.90),vec3(1),smoothstep(.55,1,a))),a)})()
  add(ctx,g,m,'hills')
}
