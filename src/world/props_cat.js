// A ginger cat loafing on a warm scooter seat: body, head, lids and tail move separately. Carved by tools/blender/street-cat.py.
import * as T from 'three/webgpu'
import {attribute,float,mix,positionGeometry,sin,smoothstep,texture,vec2,vec3} from 'three/tsl'
import {paint} from '../kit.js'
import {noiseA,noiseB} from '../engine/shared.js'
import {proto,smooth,tube} from './props_lib.js'
import {part} from './street-carved.js'

const whisk=paint(0xe9e4d8,.6)
// Short fur: the carving says where it is white (a), striped (b) or bare skin (both); locks and tabby bars are finer than its
// triangles and are drawn here, in the cat's own space so that they move with it. bars(p,noise) -> 0..1
function fur(bars){
  const m=new T.MeshStandardNodeMaterial({roughness:.9,metalness:0}),p=positionGeometry,a=attribute('uv','vec2'),n=texture(noiseA,vec2(p.x.mul(1.9).add(p.y.mul(1.3)),p.z.mul(1.5).add(p.y.mul(.6)))).toVar()
  const lock=texture(noiseB,vec2(p.x.mul(9).add(p.y.mul(7)),p.z.mul(2.1).add(p.y.mul(2.6)))).b.toVar()
  const skin=smoothstep(.35,.8,a.x.mul(a.y)),white=a.x.mul(skin.oneMinus()),dark=bars(p,n,a.y).mul(a.y).mul(white.oneMinus()).mul(skin.oneMinus())
  const ginger=mix(vec3(.50,.185,.045),vec3(.74,.34,.1),n.b),coat=mix(mix(ginger,vec3(.27,.075,.016),dark.mul(.85)),vec3(.83,.77,.66),smoothstep(.3,.7,white.add(lock.sub(.5).mul(.35))))
  m.colorNode=mix(coat.mul(lock.mul(.55).add(.7)),vec3(.62,.27,.22),skin).mul(attribute('shade','float'));m.roughnessNode=lock.mul(.25).add(.72);return m
}
const line=(x,w)=>smoothstep(w,w+.35,sin(x))
let mats
const looks=()=>mats??={
  body:fur((p,n)=>line(p.z.mul(97).add(p.y.mul(18)).add(n.b.mul(5.2)).add(n.r.mul(2)),.05).mul(smoothstep(.0,.012,p.x.abs().add(n.b.sub(.5).mul(.01)))).max(smoothstep(.013,.006,p.x.abs().add(n.b.sub(.5).mul(.012))).mul(smoothstep(.1,.13,p.y)))),
  head:fur((p,n)=>line(p.x.abs().mul(400).add(p.y.mul(30)).add(n.b.mul(1.6)).add(.9),.1).mul(smoothstep(.021,.029,p.y)).max(line(p.y.mul(330).add(p.x.abs().mul(-90)).add(n.b.mul(2)),.2).mul(smoothstep(.034,.042,p.x.abs())).mul(smoothstep(.03,.018,p.y)))),
  tail:fur(()=>float(1)),
  nose:Object.assign(new T.MeshStandardNodeMaterial({color:0xb8645c,roughness:.45})),
  eye:(()=>{const m=new T.MeshStandardNodeMaterial({roughness:.07,metalness:0}),p=positionGeometry,e=vec2(p.x.abs().sub(.0235),p.y.sub(.0075)),r=e.length(),slit=smoothstep(1.15,.85,e.div(vec2(.0026,.0078)).length())
    const iris=mix(vec3(.62,.60,.10),vec3(.30,.42,.10),smoothstep(.002,.0085,r));m.colorNode=mix(iris.mul(smoothstep(.0108,.0088,r).mul(.9).add(.1)),vec3(.004),slit)
    const spark=smoothstep(.0021,.0012,vec2(p.x.sub(p.x.sign().mul(.0235)).sub(.003),p.y.sub(.0118)).length()).mul(smoothstep(-.04,-.046,p.z));m.emissiveNode=iris.mul(slit.oneMinus()).mul(.1).add(spark.mul(1.4));return m})(),
}
export function cat(ctx,x,y,z,ry){
  const k=looks(),root=new T.Group();root.position.set(x,y,z);root.rotation.y=ry;root.scale.setScalar(1.06)
  const group=(px,py,pz,list,on=root)=>{const g=new T.Group();g.position.set(px,py,pz);for(const[geo,m]of list){const q=new T.Mesh(geo,m);q.userData.dynamic=true;q.castShadow=true;g.add(q)}on.add(g);return g}
  const face=part('street-cat-head',{0:k.head,1:k.eye,2:k.nose,3:k.tail})
  const body=group(0,0,0,part('street-cat-body',{0:k.body})),head=group(0,.186,-.212,face.filter((_,i)=>i<3))
  for(const[geo,m]of proto(g=>{for(const s of[-1,1])for(let i=0;i<3;i++)tube(g,whisk,[[s*.022,-.0165+i*.003,-.056],[s*.056,-.014+i*.008,-.06],[s*.086,-.024+i*.014,-.05]],.0006,6,3)})){const q=new T.Mesh(geo,m);q.userData.dynamic=true;head.add(q)}
  // Eyelids: closed for a slow blink, out of sight otherwise.
  const lids=group(0,.0075,0,[face[3]],head),tail=group(.03,.095,.2,part('street-cat-tail',{0:k.tail}))
  ctx.root.add(root)
  ctx.update(t=>{
    const c=(t*.302)%1,b=c<.42?smooth(0,.42,c)*2-1:1-smooth(.42,1,c)*2;body.scale.set(1+.012*b,1+.016*b,1);head.position.y=.186+.0022*b
    const look=Math.sin(t*.21)+.6*Math.sin(t*.37+2);head.rotation.y=.55*Math.tanh(look*1.6);head.rotation.x=.08+.05*Math.sin(t*.31);head.rotation.z=.06*Math.sin(t*.17)
    const w=(t*.13+.2*Math.sin(t*.07))%1,shut=smooth(0,.035,w)*smooth(.1,.055,w);lids.visible=shut>.03;lids.scale.y=Math.max(.05,shut);tail.rotation.z=.03*b
    tail.rotation.y=.1*Math.sin(t*.9)+.12*Math.max(0,Math.sin(t*.43))**6*Math.sin(t*5)
  })
}
