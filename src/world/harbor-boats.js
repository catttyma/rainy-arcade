// The boats: afloat and tugging at their ropes in 2026, lying dry on the seabed in 2126. Hulls: harbor-boats-hull.js.
// Each answers the swell at bow, stern and both sides through damped springs of its own weight, leans to the gusts, and is held by its lines.
import * as T from 'three/webgpu'
import {attribute,cameraWorldMatrix,cross,float,mix,normalGeometry,normalView,normalWorld,normalize,positionGeometry,positionViewDirection,positionWorld,renderGroup,roughness,transformNormalToView,uniform,uniformArray,vec3} from 'three/tsl'
import {boats} from './harbor-plan.js'
import {bed,swell} from './harbor-sea-form.js'
import {gust,windDir} from '../engine/wind.js'
import {clamp,ease,fuse} from './tea-props-kit.js'
import {join} from './harbor-carved.js'
import {boat,boatMaterial,fittings,lampRow,shape} from './harbor-boats-hull.js'
import {build as loose} from './harbor-things.js'
// 2126: where each hull lies: heel to one side, bow a little up. harbor-living plants by these.
export const wrecks=boats.map((b,i)=>{const s=shape(i),heel=[-.3,.36,-.42][i];return{...b,x:b.x+[.2,-.3,.5][i],z:b.z+[-.1,.7,.5][i],yaw:b.yaw+[.07,-.09,.5][i],heel,trim:[.03,-.035,.05][i],y:bed(b.x,b.z)+s.draft*[.72,.72,.8][i]+.06}})

// Light of the squid lamps: a soft row, not in the baked volume because it can be switched.
const power=uniform(0).setGroup(renderGroup),from=uniform(new T.Vector3()).setGroup(renderGroup),to=uniform(new T.Vector3(1,0,0)).setGroup(renderGroup)
class RowLight extends T.Light{constructor(){super(0xffffff,1);this.isRowLight=true}}
class RowLightNode extends T.AnalyticLightNode{
  static get type(){return'RowLightNode'}
  setup(b){
    const c=b.context,p=positionWorld,ab=to.sub(from),k=p.sub(from).dot(ab).div(ab.dot(ab)).clamp(0,1),q=from.add(ab.mul(k)),d=q.sub(p),r2=d.dot(d),l=normalize(d),tone=vec3(.80,1,.93)
    c.irradiance.addAssign(tone.mul(l.dot(normalWorld).mul(.8).add(.2).max(0)).mul(power).div(r2.mul(1).add(.5)))
    const r=positionViewDirection.negate().reflect(normalView).transformDirection(cameraWorldMatrix),s=roughness.pow(4).add(.006).reciprocal().mul(2).clamp(2,140);c.radiance.addAssign(tone.mul(power).mul(s.mul(.16)).mul(r.dot(l).max(0).pow(s)).div(r2.add(1.5)))
  }
}
RowLight.registerNode(RowLightNode)

export async function build(ctx){
  const {now,later,scene,shared}=ctx,mat=boatMaterial(ctx.era),part=(geo,parent)=>{const m=new T.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;m.userData.dynamic=true;m.userData.lit=0;parent.add(m);return m}
  const list=boats.map((b,i)=>{const w=later?wrecks[i]:b,g=new T.Group();g.rotation.order='YXZ';g.position.set(w.x,w.y||0,w.z);g.rotation.set(w.trim||0,w.yaw,w.heel||0);scene.add(g);const m=part(join([fuse(boat(i,later)),...fittings(i,later)]),g);const o={i,b,g,m,s:shape(i),y:0,vy:0,p:0,vp:0,r:0,vr:0,x:0,vx:0,z:0,vz:0,c:Math.cos(b.yaw),d:Math.sin(b.yaw)};if(i===1)o.lamps=part(fuse(lampRow(later)),g);return o})
  if(now)float_(ctx,list)
  await loose(ctx)
}
function float_(ctx,list){
  const {scene,shared}=ctx
  // Mooring lines: [boat, local point, shore point, length beyond the straight line].
  const lines=[[0,[0,.95,-3.05],[2.6,1.98,14.5],.5],[0,[.75,.75,3.2],[9.9,1.98,12.5],.32],[0,[.72,.72,-1.2],[5.2,1.98,12.5],.28],[1,[-.9,1.0,3.9],[4.2,1.98,14.5],.4],[1,[0,1.75,-3.9],[10.6,1.98,14.5],.5],[2,[0,.8,-2.1],[-1.45,1.98,17.6],.4],[2,[-.4,.45,2.0],[-1.45,1.98,22.2],.5]]
  const N=lines.length,A=Array.from({length:N},()=>new T.Vector4()),Bv=Array.from({length:N},()=>new T.Vector4()),ua=uniformArray(A,'vec4').setGroup(renderGroup),ub=uniformArray(Bv,'vec4').setGroup(renderGroup),seg=18,ring=6,g=new T.BufferGeometry(),pos=[],nor=[],idx=[]
  for(let l=0;l<N;l++)for(let j=0;j<=seg;j++)for(let k=0;k<ring;k++){const a=k/ring*Math.PI*2,o=pos.length/3;pos.push(j/seg,l,0);nor.push(Math.cos(a),Math.sin(a),0);if(j<seg){const n=l*(seg+1)*ring+j*ring,p=n+k,q=n+(k+1)%ring;idx.push(p,p+ring,q,q,p+ring,q+ring)}void o}
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setIndex(idx)
  const m=new T.MeshStandardNodeMaterial({color:0x8a7850,roughness:.9,side:T.DoubleSide}),u=positionGeometry.x,id=positionGeometry.y.add(.5).toInt(),a=ua.element(id),b=ub.element(id),d=b.xyz.sub(a.xyz),side=normalize(cross(d,vec3(0,1,0))),up=normalize(cross(side,d)),n=side.mul(normalGeometry.x).add(up.mul(normalGeometry.y))
  m.positionNode=mix(a.xyz,b.xyz,u).sub(vec3(0,u.mul(u.oneMinus()).mul(4).mul(a.w),0)).add(n.mul(.017));m.normalNode=transformNormalToView(n).toVarying().normalize()
  const ropes=new T.Mesh(g,m);ropes.frustumCulled=false;ropes.castShadow=false;ropes.receiveShadow=true;ropes.userData.dynamic=true;scene.add(ropes);void attribute;void float
  const v=new T.Vector3(),pose=o=>{o.g.position.set(o.b.x+o.x,o.y,o.b.z+o.z);o.g.rotation.set(o.p,o.b.yaw,o.r);o.g.updateMatrixWorld()}
  const base=lines.map(([i,p,s,extra])=>{pose(list[i]);v.set(...p).applyMatrix4(list[i].g.matrixWorld);return Math.hypot(v.x-s[0],v.y-s[1],v.z-s[2])+extra*.45})
  // Squid lamps.
  const lamp={on:0,goal:0,v:0};scene.add(new RowLight());const b1=list[1]
  ctx.use({id:'squidlamp',x:7.2,y:2.72,z:16.25,r:.5,reach:2.7,label:()=>lamp.goal?'熄掉集魚燈':'點亮集魚燈',act(){lamp.goal=lamp.goal?0:1;shared.audio?.use('squidlamp',{x:7.2,y:2.7,z:16.3,on:!!lamp.goal})}})
  ctx.use({id:'nudge',x:8.6,y:.85,z:11.1,r:.62,reach:3,label:'推一下船身',act(){const o=list[0];o.vz-=.32;o.vr+=.34;shared.audio?.knock?.('wood',.9,8.6,11.1)}})
  const glint=[{x:0,y:2.7,z:0,power:0,color:[.75,1,.92]},{x:0,y:2.7,z:0,power:0,color:[.75,1,.92]}];(shared.glints??=[]).push(...glint)
  let first=true
  const swim=(o,h,t)=>{
    const {b,s}=o,L=s.len*.36,W=s.beam*.4,X=b.x+o.x,Z=b.z+o.z,fx=-o.d,fz=-o.c,sx=o.c,sz=-o.d // forward and starboard
    const f=swell(X+fx*L,Z+fz*L,t),a=swell(X-fx*L,Z-fz*L,t),r=swell(X+sx*W,Z+sz*W,t),l=swell(X-sx*W,Z-sz*W,t),wind=gust(t,X,Z),across=(windDir[0]*sx+windDir[1]*sz)*wind,wp=[3.3,2.8,4.1][o.i],wr=[2.5,2.05,3.2][o.i]
    o.vy+=((f+a+r+l)/4-o.y)*wp*wp*h-o.vy*1.5*h;o.vp+=(Math.atan2(f-a,2*L)*1.5-o.p)*wp*wp*h-o.vp*1.25*h;o.vr+=(Math.atan2(r-l,2*W)*1.35-across*.035-o.r)*wr*wr*h-o.vr*.62*h
    // Drift: pushed by wind and the slope of the water, stopped softly by ropes and fenders.
    const px=windDir[0]*wind*.10-(f-a)*fx*.5,pz=windDir[1]*wind*.10-(r-l)*.4*sz;o.vx+=(px-o.x*.75)*h-o.vx*.5*h;o.vz+=(pz-o.z*.9)*h-o.vz*.55*h
    o.y+=o.vy*h;o.p+=o.vp*h;o.r+=o.vr*h;o.x+=o.vx*h;o.z+=o.vz*h
    const edge=o.i===0?[-.5,.13]:o.i===1?[-.12,.5]:[-.4,.4];if(o.z>edge[1]){o.z=edge[1];if(o.vz>.06)o.vr-=o.vz*.5;o.vz*=-.25}if(o.z<edge[0]){o.z=edge[0];if(o.vz<-.06)o.vr-=o.vz*.5;o.vz*=-.25}o.x=clamp(o.x,-.35,.35)
  }
  ctx.update((t,dt)=>{
    if(first){first=false;for(let k=0;k<600;k++)for(const o of list)swim(o,1/60,t-10+k/60)}
    if(dt>0){const n=Math.ceil(dt*60),h=dt/n;for(let k=0;k<n;k++)for(const o of list)swim(o,h,t-dt+(k+1)*h)}
    for(const o of list)pose(o)
    lines.forEach(([i,p,s],k)=>{v.set(...p).applyMatrix4(list[i].g.matrixWorld);const d=Math.hypot(v.x-s[0],v.y-s[1],v.z-s[2]),L=base[k];A[k].set(v.x,v.y,v.z,Math.sqrt(Math.max(.0004,(L*L-d*d)*.375)));Bv[k].set(...s,0)})
    // Gas needs a moment: faint at first, then the row fills with light. Going out it glows on a little.
    lamp.on+=clamp(lamp.goal-lamp.on,-dt/1.1,dt/2.6);const k=ease(lamp.on);b1.lamps.userData.lit=.16+k*.84;power.value=(.05+k*.95)*11
    from.value.set(0,2.6,-2.9).applyMatrix4(b1.g.matrixWorld);to.value.set(0,2.6,1.4).applyMatrix4(b1.g.matrixWorld)
    for(const [q,z] of [[glint[0],-2],[glint[1],1]]){v.set(-.92,2.6,z).applyMatrix4(b1.g.matrixWorld);q.x=v.x;q.y=v.y;q.z=v.z;q.power=.08+k*1.1}
  })
}
