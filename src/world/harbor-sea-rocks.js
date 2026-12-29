// Rocks standing off the coast: the swell breaks on them in 2026, in 2126 they rise out of the sand.
import * as T from 'three/webgpu'
import {Fn,cameraPosition,dot,float,length,max,mix,normalWorldGeometry,output,positionWorld,smoothstep,texture,vec2,vec3,vec4} from 'three/tsl'
import {noiseA,noiseB} from '../engine/shared.js'
import {farAway,moon,moonLight} from './harbor-air-sky.js'
import {hazed} from './tea-vista-air.js'
import {random} from '../kit.js'
import {noise} from './nature-parts.js'
import {bed} from './harbor-sea-form.js'
export const stacks=[{x:29.5,z:-9,r:3.4,h:3.6},{x:35,z:-5.5,r:2.1,h:1.5},{x:25,z:-18,r:2.4,h:1.9},{x:41,z:-24,r:5,h:6.4},{x:37,z:27,r:2.6,h:1.7},{x:41.5,z:30.5,r:1.6,h:.9},{x:-6,z:41,r:3.2,h:1.9}]
export function rockGeometry(list=stacks){
  const p=[],idx=[]
  list.forEach((s,k)=>{
    const R=random(300+k*7),n=30,m=16,o=p.length/3,low=bed(s.x,s.z)-.7,H=s.h-low,seed=R()*50,lean=R()*6.28
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      // Layered sandstone, tilted: ledges step in and out with height, corners are kept.
      const t=j/m,a=i%n/n*Math.PI*2,y=low+H*Math.pow(t,.9),tilt=y+(Math.cos(a-lean))*s.r*.22,ledge=Math.pow(Math.abs(Math.sin(tilt*2.6+seed)),.5)*.10,body=Math.pow(1-Math.pow(t,3.2),.55)
      const q=s.r*body*(1.05-.22*t+ledge+(noise(Math.cos(a)*1.7+seed,Math.sin(a)*1.7+t*1.4)-.5)*.62+(noise(Math.cos(a)*5+seed,Math.sin(a)*5+t*5)-.5)*.2)
      p.push(s.x+Math.cos(a)*q,y+(noise(Math.cos(a)*q*1.1+seed,Math.sin(a)*q*1.1)-.5)*.5*t*Math.min(1,s.h),s.z+Math.sin(a)*q)
      if(i<n&&j<m){const b=o+j*(n+1)+i;idx.push(b,b+n+1,b+1,b+1,b+n+1,b+n+2)}
    }
  })
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g=g.toNonIndexed();g.computeVertexNormals();return g
}
// Wet dark foot, dry top with lichen; own moonlight, because the baked light ends before them.
export function rockMaterial(ctx){
  const m=new T.MeshStandardNodeMaterial({roughness:.9}),p=positionWorld,n=normalWorldGeometry
  const a=texture(noiseA,p.xz.mul(.13).add(p.y.mul(vec2(.05,.31)))),b=texture(noiseB,p.xz.add(p.zy).mul(.41)),layer=texture(noiseA,vec2(p.x.add(p.z).mul(.02),p.y.mul(.42).add(p.x.mul(.05)))).r
  const dry=mix(ctx.now?vec3(.17,.14,.10):vec3(.33,.24,.15),ctx.now?vec3(.42,.34,.23):vec3(.66,.50,.32),a.r.mul(.5).add(layer.mul(.4)).add(b.b.mul(.25)).sub(.08)),band=ctx.now?smoothstep(1.3,.3,p.y.add(a.b.sub(.5).mul(.7))):smoothstep(.6,-.4,p.y.add(a.b.sub(.5).mul(.6))) // the old tide mark
  const weed=mix(vec3(.028,.032,.024),vec3(.06,.055,.032),b.b),green=ctx.later?smoothstep(.55,.8,a.r.mul(.7).add(n.y.mul(.35))).mul(smoothstep(.6,1.6,p.y)):float(0)
  const c=mix(mix(dry,ctx.now?weed:mix(vec3(.16,.14,.09),vec3(.46,.42,.34),smoothstep(.5,.7,b.b)),band.mul(.85)),vec3(.09,.12,.03),green.mul(.8))
  m.colorNode=c;m.roughnessNode=ctx.now?mix(float(.8),float(.28),band):float(.92)
  if(ctx.now)m.emissiveNode=c.mul(moonLight).mul(max(dot(n,moon),0).mul(.055)).mul(smoothstep(17,26,length(p.xz)))
  m.outputNode=Fn(()=>vec4(ctx.now?farAway(output.rgb,p,900):hazed(output.rgb,p,length(p.sub(cameraPosition)).div(700)),output.a))()
  return m
}
export function rocks(ctx){const o=new T.Mesh(rockGeometry(),rockMaterial(ctx));o.castShadow=ctx.later;o.receiveShadow=true;o.matrixAutoUpdate=false;o.userData.noReflect=true;o.name='stacks';ctx.scene.add(o)}
