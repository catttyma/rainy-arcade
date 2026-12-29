// The brook: one ribbon of clear water over dark stones, quick and white on the bank, slow beside the yard.
import * as T from 'three/webgpu'
import {Fn,cameraPosition,float,length,mix,positionWorld,smoothstep,transformNormalToView,vec2,vec3} from 'three/tsl'
import {seconds} from '../engine/shared.js'
import {mesh,paint,random} from '../kit.js'
import {brook} from './forest-brook.js'
import {clip,lerp,noise,smooth} from './nature-parts.js'
import {Ribbons,flowAt,flowNoise,infoAt} from './tea-water-kit.js'

const course=(()=>{ // points every quarter metre: x,y,z, slope, metres run, seconds under way
  const out=[];let run=0,late=0
  for(let i=1;i<brook.length;i++){const a=brook[i-1],b=brook[i],l=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.ceil(l/.25),s=(a[1]-b[1])/l;for(let k=i>1?1:0;k<=n;k++){const t=k/n;out.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t),s,run+l*t,late+l*t/(.45+s*3)])}run+=l;late+=l/(.45+s*3)}
  for(let k=0;k<6;k++)for(let i=1;i<out.length-1;i++)for(const j of[0,1,2,3])out[i][j]=out[i][j]*.5+(out[i-1][j]+out[i+1][j])*.25
  return out})()
export function water(ctx){
  const R=new Ribbons(),rows=course.map(([x,y,z,s,run,late],i)=>{const a=course[Math.max(0,i-1)],b=course[Math.min(course.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[2]-a[2])||1,nx=(b[2]-a[2])/l,nz=-(b[0]-a[0])/l,w=.95+.12*Math.sin(run*.7),steep=smooth(.12,.4,s)
    return Array.from({length:9},(_,k)=>{const e=k/4-1;return{p:[x+nx*e*w,y+.015+steep*.10*(noise(run*1.5,e*2+3)-.5),z+nz*e*w],a:e*w,tau:late,x:steep,y:e}})})
  R.add(rows)
  const m=new T.MeshStandardNodeMaterial({transparent:true,depthWrite:false,metalness:0}),f=flowAt(),now=ctx.now,t=seconds
  const wave=(du,dv)=>flowNoise(vec2(f.x.add(du).mul(.34),f.y.sub(t).add(dv).mul(.30))).b.add(flowNoise(vec2(f.x.add(du).mul(.55).add(.4),f.y.sub(t.mul(.8)).add(dv).mul(.47))).r.mul(.6)),near=smoothstep(22,5,length(positionWorld.sub(cameraPosition)))
  const strand=flowNoise(vec2(f.x.mul(.5).add(.2),f.y.sub(t).mul(.42))),curl=flowNoise(vec2(f.x.mul(.9).add(.6),f.y.sub(t.mul(.9)).mul(1.5))),foam=Fn(()=>smoothstep(.60,1.0,strand.r.mul(.40).add(strand.b.mul(.2)).add(curl.r.mul(.28)).add(f.z.mul(.34))).mul(f.z.mul(.92).add(.04)))().toVar()
  m.normalNode=Fn(()=>{const c=wave(0,0),a=wave(.05,0).sub(c),b=wave(0,.06).sub(c);return transformNormalToView(vec3(a.mul(f.z.mul(1.1).add(.75).negate()).mul(near.mul(.8).add(.2)),1,b.mul(f.z.mul(.9).add(.6).negate()).mul(near.mul(.8).add(.2))).normalize())})()
  m.colorNode=mix(now?vec3(.006,.011,.012):vec3(.026,.045,.032),now?vec3(.22,.27,.32):vec3(.50,.56,.54),foam)
  m.roughnessNode=mix(float(.17),float(.55),foam)
  const edge=smoothstep(1,.72,f.w.abs());m.opacityNode=edge.mul(mix(float(now?.72:.55),float(.95),foam))
  ctx.scene.add(R.mesh(m,3));stones(ctx)
}
// Stones in the bed; the largest stand on the bank where the water breaks.
function stones(ctx){
  const r=random(404),q=(a,b)=>a+(b-a)*r(),kinds=[0,1,2].map(v=>{const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.55*(noise(x*1.6+v*9+4,y*1.6+z*1.9+7)-.5)+.16*(noise(x*4+v,y*4+z*3)-.5);p.setXYZ(i,x*k,y*k*.72,z*k)}
    // Shared corners get one normal each: water-worn, not cut.
    const n=g.attributes.normal,sum=new Map(),key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(e=>e.toFixed(3)).join();g.computeVertexNormals();for(let i=0;i<p.count;i++){const k=key(i),s=sum.get(k)||[0,0,0];s[0]+=n.getX(i);s[1]+=n.getY(i);s[2]+=n.getZ(i);sum.set(k,s)}for(let i=0;i<p.count;i++){const s=sum.get(key(i)),l=Math.hypot(...s);n.setXYZ(i,s[0]/l,s[1]/l,s[2]/l)}return g})
  const mats=[0x4b4d47,0x5b5a52,0x3f423e].map(c=>paint(c,.5,0,{finish:'stone'}))
  for(let i=0;i<86;i++){const c=course[r()*course.length|0],e=q(-1,1),s=q(.08,.22)*(1+smooth(.1,.4,c[3])*1.1),z=c[2]+q(-.2,.2);if(z>-1.9&&z<3.3)continue
    const o=mesh(ctx.root,kinds[i%3],mats[r()*3|0],c[0]+e*.95,c[1]-s*.28+clip(Math.abs(e)-.6)*.1,z,q(-.3,.3),q(0,6.3),q(-.3,.3));o.scale.setScalar(s)}
}
