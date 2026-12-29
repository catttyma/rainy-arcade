// 榕線: a five-car metro gliding over the viaduct every 35 s (now), and its wreck on the broken span (later).
import * as T from 'three/webgpu'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {attribute,normalWorld,output,texture,vec3,vec4,vertexColor} from 'three/tsl'
import {car,pitch} from './transit-car.js'
import {wreck} from './transit-wreck.js'

const cars=5,floor=9.075+1.17,speed=17.5,period=35,first=.3,span=150
// Merge kit meshes into: painted bodies, pictures (own atlas) and glass. The train is then five draws or fewer.
function weld(root){
  root.updateMatrixWorld(true)
  const bins={paint:[],label:[],glass:[]},arts=[]
  root.traverse(o=>{if(o.isMesh){const k=o.material.userData.kind;if(k==='label'&&!arts.includes(o.material))arts.push(o.material);bins[k].push(o)}})
  const W=1024,sheet=document.createElement('canvas');let x=0,y=0,row=0;const at=new Map()
  for(const m of [...arts].sort((a,b)=>b.userData.canvas.height-a.userData.canvas.height)){const c=m.userData.canvas;if(x+c.width>W){x=0;y+=row+2;row=0}at.set(m,[x,y,c.width,c.height]);x+=c.width+2;row=Math.max(row,c.height)}
  sheet.width=W;sheet.height=y+row;const g2=sheet.getContext('2d');for(const [m,[a,b]]of at)g2.drawImage(m.userData.canvas,a,b)
  const out={}
  for(const [k,list]of Object.entries(bins)){
    const parts=list.map(o=>{
      const m=o.material,g=o.geometry.clone();for(const a of Object.keys(g.attributes))if(!['position','normal','uv'].includes(a))g.deleteAttribute(a)
      if(!g.index)g.setIndex([...Array(g.attributes.position.count).keys()])
      g.applyMatrix4(o.matrixWorld)
      const n=g.attributes.position.count,c=new Float32Array(n*3),p=new Float32Array(n*3)
      for(let i=0;i<n;i++){m.color.toArray(c,i*3);p[i*3]=m.roughness;p[i*3+1]=m.metalness;p[i*3+2]=m.userData.glow||0}
      if(k==='label'){const [a,b,w,h]=at.get(m),u=g.attributes.uv;for(let i=0;i<n;i++)u.setXY(i,(a+u.getX(i)*w)/sheet.width,1-(b+(1-u.getY(i))*h)/sheet.height)}
      g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('pbr',new T.BufferAttribute(p,3));return g
    })
    out[k]=mergeGeometries(parts)
  }
  const t=new T.CanvasTexture(sheet);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return{...out,map:t}
}

export async function build(ctx){
  if(ctx.later)return wreck(ctx)
  const root=new T.Group()
  for(let i=0;i<cars;i++){const g=new T.Group();g.position.x=(i-(cars-1)/2)*pitch;root.add(g);car(g,{index:i,cab:i===0?-1:i===cars-1?1:0,seed:i+3,people:[14,26,30,20,12][i]})}
  const w=weld(root),train=new T.Group(),p=attribute('pbr','vec3')
  const body=new T.MeshStandardNodeMaterial();body.colorNode=vertexColor();body.roughnessNode=p.x;body.metalnessNode=p.y;body.emissiveNode=vertexColor().mul(p.z.add(vec3(.030,.026,.034).mul(normalWorld.y.mul(.5).add(.75)))) // city glow on the paint, the viaduct is above the lamp grid
  const pics=new T.MeshStandardNodeMaterial({roughness:.5});pics.colorNode=texture(w.map).rgb;pics.emissiveNode=texture(w.map).rgb.mul(p.z)
  const pane=new T.MeshStandardNodeMaterial({color:0x7f979c,roughness:.08,metalness:.1,transparent:true,opacity:.2,depthWrite:false})
  // Alpha above 1 tells the anti-aliasing not to average these pixels with the last frames, which left only a pale smear.
  body.outputNode=pics.outputNode=vec4(output.rgb,1.85)
  for(const [g,m]of[[w.paint,body],[w.label,pics],[w.glass,pane]]){const o=new T.Mesh(g,m);o.castShadow=false;o.receiveShadow=false;o.frustumCulled=true;train.add(o)}
  train.visible=false;ctx.scene.add(train)
  ctx.update(t=>{
    const k=t-first,n=Math.floor(k/period),s=k-n*period,east=((n%2)+2)%2===0,x=-span+s*speed
    // The nearer track runs towards +X, the farther one back.
    const on=k>=0&&x<span
    train.visible=on;ctx.shared.trainX=on?(east?x:-x):null
    if(on){train.position.set(east?x:-x,floor,east?-50:-54);train.rotation.y=0
      train.position.y+=Math.sin(t*7.3)*.004}
  })
}
