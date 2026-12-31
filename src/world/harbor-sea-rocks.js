// Rocks standing off the coast: the swell breaks on them in 2026, in 2126 they rise out of the sand.
import * as T from 'three/webgpu'
import {Fn,attribute,cameraPosition,dot,float,length,max,mix,normalWorldGeometry,output,positionWorld,smoothstep,texture,vec2,vec3,vec4} from 'three/tsl'
import {noiseA,noiseB} from '../engine/shared.js'
import {farAway,moon,moonLight} from './harbor-air-sky.js'
import {hazed} from './tea-vista-air.js'
import {loadCarved} from './carve-load.js'
import {bed} from './harbor-sea-form.js'
const C=await loadCarved(['harbor-stack0','harbor-stack1','harbor-stack2'])
export const stacks=[{x:29.5,z:-9,r:3.4,h:3.6},{x:35,z:-5.5,r:2.1,h:1.5},{x:25,z:-18,r:2.4,h:1.9},{x:41,z:-24,r:5,h:6.4},{x:37,z:27,r:2.6,h:1.7},{x:41.5,z:30.5,r:1.6,h:.9},{x:-6,z:41,r:3.2,h:1.9}]
// Which of the three carvings (tools/blender/harbor-stand.py) stands where, and how it is turned. Radius 1; y runs from FOOT to its height.
const form=[[0,.6],[1,2.2],[2,4.1],[0,3.6],[1,5.4],[2,1.2],[1,3.4]],high=[1.3,.75,.9],FOOT=.6
export function rockGeometry(list=stacks){
  let n=0,k=0;list.forEach((s,i)=>{const g=C['harbor-stack'+form[i][0]];n+=g.attributes.position.count;k+=g.index.count})
  const p=new Float32Array(n*3),q=new Float32Array(n*3),d=new Float32Array(n),x=new Uint32Array(k);let o=0,w=0
  list.forEach((s,i)=>{
    const [f,yaw]=form[i],g=C['harbor-stack'+f],P=g.attributes.position.array,N=g.attributes.normal.array,m=g.attributes.position.count,c=Math.cos(yaw),e=Math.sin(yaw),sy=(s.h-bed(s.x,s.z)+.6)/(high[f]+FOOT),y=s.h-high[f]*sy
    for(let j=0;j<m;j++){const a=P[j*3],b=P[j*3+2],u=N[j*3]/s.r,v=N[j*3+1]/sy,t=N[j*3+2]/s.r,l=Math.hypot(u,v,t)||1,z=(o+j)*3;p[z]=s.x+(a*c+b*e)*s.r;p[z+1]=y+P[j*3+1]*sy;p[z+2]=s.z+(b*c-a*e)*s.r;q[z]=(u*c+t*e)/l;q[z+1]=v/l;q[z+2]=(t*c-u*e)/l}
    d.set(g.attributes.shade.array,o);const I=g.index.array;for(let j=0;j<I.length;j++)x[w++]=I[j]+o;o+=m
  })
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(q,3));g.setAttribute('shade',new T.BufferAttribute(d,1));g.setIndex(new T.BufferAttribute(x,1));return g
}
// Wet dark foot, dry top with lichen; own moonlight, because the baked light ends before them.
export function rockMaterial(ctx){
  const m=new T.MeshStandardNodeMaterial({roughness:.9}),p=positionWorld,n=normalWorldGeometry
  const a=texture(noiseA,p.xz.mul(.13).add(p.y.mul(vec2(.05,.31)))),b=texture(noiseB,p.xz.add(p.zy).mul(.41)),layer=texture(noiseA,vec2(p.x.add(p.z).mul(.02),p.y.mul(.42).add(p.x.mul(.05)))).r
  const dry=mix(ctx.now?vec3(.17,.14,.10):vec3(.33,.24,.15),ctx.now?vec3(.42,.34,.23):vec3(.66,.50,.32),a.r.mul(.5).add(layer.mul(.4)).add(b.b.mul(.25)).sub(.08)),band=ctx.now?smoothstep(1.3,.3,p.y.add(a.b.sub(.5).mul(.7))):smoothstep(.6,-.4,p.y.add(a.b.sub(.5).mul(.6))) // the old tide mark
  const weed=mix(vec3(.028,.032,.024),vec3(.06,.055,.032),b.b),green=ctx.later?smoothstep(.55,.8,a.r.mul(.7).add(n.y.mul(.35))).mul(smoothstep(.6,1.6,p.y)):float(0)
  const c=mix(mix(dry,ctx.now?weed:mix(vec3(.16,.14,.09),vec3(.46,.42,.34),smoothstep(.5,.7,b.b)),band.mul(.85)),vec3(.09,.12,.03),green.mul(.8)).mul(attribute('shade','float'))
  m.colorNode=c;m.roughnessNode=ctx.now?mix(float(.8),float(.28),band):float(.92)
  if(ctx.now)m.emissiveNode=c.mul(moonLight).mul(max(dot(n,moon),0).mul(.055)).mul(smoothstep(17,26,length(p.xz)))
  m.outputNode=Fn(()=>vec4(ctx.now?farAway(output.rgb,p,900):hazed(output.rgb,p,length(p.sub(cameraPosition)).div(700)),output.a))()
  return m
}
export function rocks(ctx){const o=new T.Mesh(rockGeometry(),rockMaterial(ctx));o.castShadow=ctx.later;o.receiveShadow=true;o.matrixAutoUpdate=false;o.userData.noReflect=true;o.name='stacks';ctx.scene.add(o)}
