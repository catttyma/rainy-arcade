// Wood carved in Blender (tools/blender/forest_kit.py -> models/forest-*.bin): the giant, the young cedar, feet of trunks, logs, stumps, rocks.
// Bark is laid on by the shader along the body under the bark, so it has one scale everywhere: no uv is stored and nothing stretches.
import * as T from 'three/webgpu'
import {Fn,If,abs,atan,attribute,cameraViewMatrix,clamp,cos,cross,dFdx,dFdy,dot,faceDirection,float,length,log2,max,min,mix,normalLocal,normalWorldGeometry,positionView,positionWorld,pow,round,sign,sin,smoothstep,texture,transformNormalToView,varying,vec2,vec3,vec4} from 'three/tsl'
import {noiseA,noiseB,sunVector} from '../engine/shared.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {cedarBark,trunk} from './forest-nature-cedar.js'
import {clip,lerp,smooth} from './nature-parts.js'

async function load(name){
  const a=await fetch(new URL('../../models/'+name+'.bin',import.meta.url));if(!a.ok)throw Error('model '+name+' '+a.status)
  const b=await a.arrayBuffer(),d=new DataView(b),n=d.getUint32(4,true),t=d.getUint32(8,true),box=new Float32Array(b,12,6),q=new Uint16Array(b,36,n*3),at=36+n*6+(n&1)*2
  const N=new Int8Array(b,at,n*4),W=new Int8Array(b,at+n*4,n*4),U=new Uint8Array(b),pos=new Float32Array(n*3),nor=new Float32Array(n*3),flow=new Float32Array(n*4),shade=new Float32Array(n),wide=new Float32Array(n),bare=new Float32Array(n)
  for(let i=0;i<n;i++){for(let k=0;k<3;k++){pos[i*3+k]=box[k]+q[i*3+k]/65535*box[k+3];nor[i*3+k]=N[i*4+k]/127;flow[i*4+k]=W[i*4+k]/127}shade[i]=U[at+i*4+3]/255;wide[i]=U[at+n*4+i*4+3]/255;bare[i]=U[at+n*8+i*2]/255;flow[i*4+3]=U[at+n*8+i*2+1]/255}
  return{n,pos,nor,flow,shade,wide,bare,index:new Uint16Array(b.slice(at+n*10,at+n*10+t*6))}
}
export const loadWood=async names=>Object.fromEntries(await Promise.all(names.map(async k=>[k,await load(k)])))

// Geometry in place: `at` is a point or a matrix. tint(x,y,z,i,model) -> [occlusion, moss, tone]. The bark is laid in the figure's own frame.
export function dress(m,tint,at=[0,0,0]){
  const {n}=m,g=new T.BufferGeometry(),t=new Float32Array(n*4),w=at.isMatrix4?at:new T.Matrix4().makeTranslation(...at),set=(k,v,s)=>g.setAttribute(k,new T.BufferAttribute(v,s))
  for(let i=0;i<n;i++){const q=tint(m.pos[i*3],m.pos[i*3+1],m.pos[i*3+2],i,m);t[i*4]=q[0];t[i*4+1]=q[1];t[i*4+2]=q[2];t[i*4+3]=m.bare[i]}
  set('position',m.pos.slice(),3);set('normal',m.nor.slice(),3);g.applyMatrix4(w);set('own',m.pos,3);set('tint',t,4);set('flow',m.flow,4);g.setIndex(new T.BufferAttribute(m.index,1));return g
}
export const occluded=(m,i)=>m.shade[i]*lerp(.12,1,m.wide[i])
// Foot of a near cedar, carved, with the stem of forest-nature-cedar.js above it.
export function footed(m,v){
  const g=dress(m,(x,y,z,i)=>[occluded(m,i)*lerp(.6,1,smooth(-.3,.4,y)),clip(.86-y*.17-(1-m.wide[i])*.2,.12,.9),.5+.2*Math.sin(v*3)]),u=trunk(v,true,2.36),n=u.attributes.position.count,f=new Float32Array(n*4),N=u.attributes.normal
  for(let i=0;i<n;i++){f[i*4]=N.getX(i);f[i*4+1]=N.getY(i)*.2;f[i*4+2]=N.getZ(i)}u.deleteAttribute('uv');u.setAttribute('own',u.attributes.position.clone());u.setAttribute('flow',new T.BufferAttribute(f,4));return mergeGeometries([g,u])
}
// The point of the skin in direction a at height h (upright stems), with its normal: where ferns and moss sit.
export function onSkin(m,a,h,far=9){
  const c=Math.cos(a),s=Math.sin(a);let best=1e9,o=0;for(let i=0;i<m.n;i++){const x=m.pos[i*3],z=m.pos[i*3+2],u=x*c+z*s;if(u<.1||u>far)continue;const v=x*s-z*c,y=m.pos[i*3+1]-h,d=v*v+y*y-u*.02;if(d<best){best=d;o=i}}
  return{p:[m.pos[o*3],m.pos[o*3+1],m.pos[o*3+2]],n:[m.flow[o*4],m.flow[o*4+1],m.flow[o*4+2]]}
}

// The mip level by hand: a read with gradients costs an Intel GPU several times a plain one. Between the long and the short side of
// the pixel's footprint, so that slanting faces do not blur; `size` = texels to one unit of the coordinate.
const NOISE=512,fine=(x,y,size)=>{const a=dot(x,x),b=dot(y,y);return max(log2(max(max(a,b),1e-12)).mul(.375).add(log2(max(min(a,b),1e-12)).mul(.125)).add(Math.log2(size)),0)}
const made=new WeakMap()
export function carvedWood(ctx){
  if(made.has(ctx.scene))return made.get(ctx.scene)
  const wet=ctx.now,m=new T.MeshStandardNodeMaterial(),a=attribute('tint','vec4'),flow=attribute('flow','vec4'),pg=attribute('own','vec3'),p=positionWorld,g=normalWorldGeometry,map=cedarBark()
  const rel=pg.xz.toVar(),w=flow.xyz.normalize().toVar(),turns=atan(w.z,w.x).div(Math.PI/4).toVar()
  // Eight upright planes round the body, never more than 22 degrees off; on the backs of roots the grain runs away from the stem.
  // Only the nearest plane is always read, its neighbour where the two meet and the root's back where there is one. The gradients
  // are worked out by hand: they stay whole where the plane changes.
  const gx=dFdx(pg).toVar(),gy=dFdy(pg).toVar(),r=length(rel).toVar(),qc=vec2(atan(rel.x,rel.y.add(1e-5)).mul(12/Math.PI/2),r.div(2.5)).toVar(),top=smoothstep(.62,.86,w.y.abs()).toVar()
  const near=round(turns).toVar(),off=turns.sub(near).toVar(),beside=smoothstep(.4,.6,off.abs()).toVar(),turnTo=k=>{const t=k.mul(Math.PI/4);return vec2(cos(t),sin(t))}
  const plane=k=>{const c=turnTo(k).toVar(),along=g=>vec2(g.z.mul(c.x).sub(g.x.mul(c.y)).add(g.y.mul(.05)),g.y.div(2.5));return texture(map,vec2(rel.y.mul(c.x).sub(rel.x.mul(c.y)).add(c.x.mul(.37)).add(c.y.mul(.71)).add(pg.y.mul(.05)),pg.y.div(2.5).add(c.x.mul(.23)))).level(fine(along(gx),along(gy),512))}
  const s=Fn(()=>{const s=vec4(0).toVar()
    If(top.lessThan(.98),()=>{s.assign(plane(near));If(beside.greaterThan(.01),()=>{s.assign(mix(s,plane(near.add(sign(off))),beside))})})
    If(top.greaterThan(.02),()=>{const across=g=>vec2(g.x.mul(rel.y).sub(g.z.mul(rel.x)).div(r.mul(r).add(1e-4)).mul(12/Math.PI/2),g.x.mul(rel.x).add(g.z.mul(rel.y)).div(r.add(1e-4)).div(2.5));s.assign(mix(s,texture(map,qc).level(fine(across(gx),across(gy),512)),top))})
    return s})().toVar()
  const n=texture(noiseA,vec2(p.x.add(p.y.mul(.23)),p.z.sub(p.y.mul(.31))).mul(.41)).toVar(),f=texture(noiseA,vec2(p.x.add(p.z),p.y).mul(1.7)).toVar(),bare=a.a,cut=smoothstep(.4,.6,flow.w).toVar()
  let tone=mix(mix(vec3(.028,.017,.012),vec3(.21,.118,.074),s.b),vec3(.27,.225,.185).mul(s.b.mul(.8).add(.25)),smoothstep(.35,.75,n.b).mul(.62)).mul(a.b.mul(.7).add(.65))
  tone=mix(tone,mix(vec3(.075,.046,.03),vec3(.27,.185,.125),s.b.mul(.75).add(n.b.mul(.25))),bare.mul(.85))
  // End grain: rings of uneven years, checks that run to the heart, grey from the weather.
  const uncut=tone;tone=Fn(()=>{const c=vec3(uncut).toVar();If(cut.greaterThan(.004),()=>{const wob=r.add(f.b.sub(.5).mul(.02)).add(sin(atan(rel.x,rel.y.add(1e-5)).mul(3)).mul(r).mul(.05)).toVar(),years=texture(noiseA,vec2(wob.mul(4.2),.37)).level(float(1)).b,check=smoothstep(.70,.86,texture(noiseA,vec2(qc.x.mul(.31),r.mul(.12).add(.21))).level(float(1)).b.mul(.9).add(r.mul(.1))),face=mix(wet?vec3(.34,.22,.13):vec3(.16,.135,.10),wet?vec3(.70,.50,.31):vec3(.33,.29,.225),smoothstep(.3,.7,years)).mul(check.mul(.7).oneMinus()).mul(n.b.mul(.4).add(.75))
  c.assign(mix(c,face,cut))});return c})()
  const side=g.x.mul(-sunVector.x).add(g.z.mul(-sunVector.z)).mul(.16),moss=smoothstep(.5,.74,n.r.mul(.42).add(f.b.mul(.2)).add(a.g.mul(.62)).add(g.y.mul(.3)).add(side).add(s.a.mul(.07)).sub(cut.mul(.34))).mul(clamp(a.g.mul(3),0,1)).toVar()
  const crust=smoothstep(.58,.68,f.r.mul(.5).add(n.b.mul(.5))).mul(moss.oneMinus()).mul(.38).mul(bare.mul(.6).oneMinus()),green=mix(vec3(.022,.038,.010),vec3(.115,.155,.036),clamp(f.b.mul(.9).add(s.b.mul(.3)).sub(.15),0,1))
  m.colorNode=mix(mix(tone,vec3(.27,.31,.25).mul(f.b.mul(.7).add(.4)),crust),green.mul(s.b.mul(.75).add(.5)),moss).mul(a.r).mul(wet?.62:1)
  m.roughnessNode=mix(float(wet?.58:.88).sub(s.b.mul(.12)),wet?.8:.96,moss)
  // One frame for the bump: along the grain (up the stem, outward on a root's back) and across it.
  m.normalNode=Fn(()=>{
    const X0=dFdx(positionView).toVar(),Y0=dFdy(positionView).toVar(),N=cross(X0,Y0).toVar(),X=cross(Y0,N),Y=cross(N,X0),base=varying(transformNormalToView(normalLocal)).normalize().mul(faceDirection).toVar()
    const out=vec2(rel.x,rel.y).div(r.add(1e-4)),rise=g=>mix(g.y,g.x.mul(out.x).add(g.z.mul(out.y)),top),V=X.mul(rise(gx)).add(Y.mul(rise(gy))).add(vec3(0,1e-12,0)).normalize().toVar(),h=s.xy.sub(.502).mul(2)
    return base.sub(cross(base,V).mul(h.x).add(V.mul(h.y)).mul(mix(1.0,.4,moss)).mul(bare.mul(.45).oneMinus()).mul(cut.mul(.8).oneMinus()).mul(smoothstep(26,8,length(positionView)))).normalize()})()
  made.set(ctx.scene,m);return m
}
// Stone, laid on from three sides that blend into each other, so a round boulder has no seam. `rock`: colour (occluded), moss 0..1.
export function carvedRock(ctx){
  const wet=ctx.now,m=new T.MeshStandardNodeMaterial({metalness:0}),c=attribute('rock','vec4'),p=positionWorld,g=normalWorldGeometry,far=smoothstep(24,6,length(positionView))
  // A side is read only where it shows: weights under 4 % are cut off and the rest made whole again.
  const e=pow(abs(g),vec3(5)).toVar(),e1=max(e.div(e.x.add(e.y).add(e.z)).sub(.04),0).toVar(),w=e1.div(e1.x.add(e1.y).add(e1.z)).toVar(),px=dFdx(p).toVar(),py=dFdy(p).toVar(),bump=vec3(0).toVar()
  const both=Fn(()=>{const m_=vec2(0).toVar(),gr=float(0).toVar(),lean=vec3(0).toVar(),side=(k,q,o,put)=>If(k.greaterThan(0),()=>{const u=q(p),x=q(px),y=q(py),c=texture(noiseA,u.mul(.83).add(.37*o)).level(fine(x,y,.83*NOISE)),d=texture(noiseB,u.mul(1.7).add(.21*o)).level(fine(x,y,1.7*NOISE)).toVar();m_.addAssign(c.rb.mul(k));gr.addAssign(d.b.mul(k));lean.addAssign(put(d.rg.sub(.5).mul(k)))})
    side(w.x,v=>v.zy,1,v=>vec3(0,v.y,v.x));side(w.y,v=>v.xz,1.7,v=>vec3(v.x,0,v.y));side(w.z,v=>v.xy,2.3,v=>vec3(v.x,v.y,0));bump.assign(lean);return vec3(m_,gr)})().toVar()
  const big=texture(noiseA,vec2(p.x.add(p.y.mul(.41)),p.z.sub(p.y.mul(.53))).mul(.21)).toVar(),mid={r:both.x,b:both.y},grain={b:both.z},side=w.y.oneMinus(),run=texture(noiseA,vec2(p.x.add(p.z.mul(.6)).mul(1.1),p.y.mul(.09))).r
  const crust=smoothstep(.60,.70,mid.r.mul(.6).add(grain.b.mul(.4))).mul(.34),moss=smoothstep(.44,.66,c.a.mul(.72).add(mid.b.mul(.3)).add(big.r.mul(.22)).add(grain.b.mul(.14)).sub(.12)).mul(smoothstep(.02,.2,c.a)).toVar()
  const tone=c.rgb.mul(big.b.mul(.55).add(mid.b.mul(.5)).add(grain.b.mul(.75)).add(wet?.12:-.18)).mul(smoothstep(.46,.72,run).mul(side).mul(.45).oneMinus()),lichen=mix(tone,vec3(.30,.32,.26).mul(c.rgb.g.mul(3.2).add(.25)),crust),green=mix(vec3(.022,.038,.010),vec3(.115,.150,.036),clamp(mid.b.mul(.8).add(grain.b.mul(.5)).sub(.2),0,1)).mul(c.rgb.g.mul(3).add(.35).min(1.1))
  m.colorNode=mix(lichen,green,moss).mul(wet?.66:1);m.roughnessNode=mix(float(wet?.6:.9).sub(grain.b.mul(.1)),wet?.82:.97,moss)
  m.normalNode=Fn(()=>{both.toVar();return cameraViewMatrix.mul(vec4(g.sub(bump.mul(mix(.55,.9,moss)).mul(far)).normalize(),0)).xyz.normalize()})()
  return m
}
// One carved thing that stands where it is. Drawn before the ground and the trees, which it hides.
// They are gathered first: `settle` makes two meshes of all of them, north and south of the line, since on a weak GPU each draw counts.
const gathered=new WeakMap()
// The logs of forest-terrain.js wait for the trees; those are all given in one go, and right after that everything is merged.
export function stand(ctx,geo,name){
  let l=gathered.get(ctx.scene);if(!l)gathered.set(ctx.scene,l=[]);l.push(...[geo].flat())
  if(name!=='logs'&&!l.due){l.due=true;queueMicrotask(()=>settle(ctx))}
}
function settle(ctx){
  const l=gathered.get(ctx.scene)||[];gathered.delete(ctx.scene)
  for(const south of [false,true]){const q=l.filter(g=>{g.computeBoundingBox();return g.boundingBox.min.z>0===south}).sort((a,b)=>b.index.count-a.index.count);if(!q.length)continue
    const o=new T.Mesh(mergeGeometries(q),carvedWood(ctx));o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false;o.name='carved wood';o.renderOrder=-1;ctx.scene.add(o)}
}
