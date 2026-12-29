// Leaves of the two sliding doors and the big window, wavy glass, sign boards, the clock's pendulum.
import * as T from 'three/webgpu'
import {cameraViewMatrix,float,frontFacing,fract,mix,normalView,positionLocal,positionWorld,select,smoothstep,texture,uv,vec2,vec3,abs,sin} from 'three/tsl'
import {group,label,random,drawText,drawVertical,glass} from '../kit.js'
import {deeds} from '../deeds.js'
import {noiseA,noiseB} from '../engine/shared.js'
import {house as H,bridge as BR,doors as D,windows as W} from './tea-plan.js'
import {Kit,boxOn} from './tea-house-mesh.js'
import {S,holes,lattice} from './tea-house-shell.js'
const V=[0,0,1],SERIF='"DFKai-SB","BiauKai","KaiTi","Microsoft JhengHei",serif'

// Old drawn glass: the surface swims a little. From outside, at night, it is lit from the room; from inside one looks through.
function oldGlass(){
  const g=new T.MeshStandardNodeMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,metalness:0,roughness:.06}),q=vec2(positionWorld.x.add(positionWorld.z),positionWorld.y)
  const a=texture(noiseB,q.mul(.17)).level(float(2)).rg.sub(.5),b=texture(noiseA,q.mul(vec2(.5,.13))),dirt=texture(noiseA,q.mul(vec2(1.7,.4))).b,out=select(frontFacing,float(1),float(0))
  g.normalNode=normalView.add(cameraViewMatrix.mul(vec3(a.x.add(b.r.sub(.5).mul(.6)),a.y,0).toVec4(0)).xyz.mul(.22)).normalize()
  g.colorNode=vec3(.05,.05,.045);g.emissiveNode=mix(vec3(.02,.012,.006),vec3(.78,.33,.1).mul(b.r.mul(.5).add(.72)).mul(dirt.mul(.35).add(.8)),out)
  g.opacityNode=mix(float(.08),float(.36),out).add(smoothstep(.55,.95,dirt).mul(.12));g.userData={surface:true};return g
}
const woodSkin=l=>{const t=new T.CanvasTexture(l.userData.canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return new T.MeshStandardNodeMaterial({map:t,color:0x9c948c,roughness:.58})}

export function doors(K,ctx,M,{hang}){
  const {now,later,shared,scene,root}=ctx,r=random(77)
  // Every leaf stands on its origin: x 0..w, y 0..h, front towards +Z.
  const leafFront=k=>{const w=.72,h=2.2,P=(u,v)=>[u,v,0];for(const u of [.035,w-.035])k.plank(M.wall,[u,0,0],[u,h,0],.07,.042,V);for(const [v,q] of [[.06,.12],[.74,.08],[h-.05,.1]])k.plank(M.wall,[0,v,0],[w,v,0],.04,q)
    for(let i=0;i<4;i++)k.plank(M.floor,[.07+(i+.5)*.145,.1,0],[.07+(i+.5)*.145,.72,0],.141,.02,V);lattice(k,M.wall,P,.07,w-.07,.78,h-.1,{n:5,rows:5,seed:2,w:.022,t:.028});k.span(M.beam,.1,.13,1.02,1.2,.02,.04)
    return[[.07,w-.07,.78,h-.1]]}
  const leafCoal=k=>{const w=1.28,h=2.12;for(let i=0;i<7;i++)k.plank(i===4?M.fresh:M.wall,[(i+.5)*w/7,0,0],[(i+.5)*w/7,h-(i%3)*.006,0],w/7-.006,.035,V);for(const v of [.3,1.05,1.86])k.plank(M.beam,[.02,v,.032],[w-.02,v,.032],.03,.13);k.plank(M.beam,[.06,.38,.032],[w-.08,.98,.032],.028,.1)
    for(const x of [.2,w-.2]){k.span(M.iron,x-.025,x+.025,h-.36,h+.1,.045,.055);k.tube(M.iron,Array.from({length:11},(_,i)=>[x+Math.cos(i*.6283)*.05,h+.11+Math.sin(i*.6283)*.05,.03]),5,.014)}k.tube(M.iron,[[w-.16,.98,-.02],[w-.16,1.0,-.07],[w-.16,1.14,-.07],[w-.16,1.16,-.02]],6,.011);return[]}
  const leafSash=k=>{const w=1.095,h=1.46,P=(u,v)=>[u,v,0];for(const u of [.03,w-.03])k.plank(M.wall,[u,0,0],[u,h,0],.06,.045,V);for(const [v,q] of [[.035,.07],[h-.03,.06]])k.plank(M.wall,[0,v,0],[w,v,0],.045,q)
    // Clear in the middle, where one looks out; rain above and below.
    const a=.42,b=1.13;for(const v of [a,b])k.plank(M.wall,[.05,v,0],[w-.05,v,0],.034,.032);lattice(k,M.wall,P,.06,w-.06,.07,a,{n:9,rows:2,seed:1});lattice(k,M.wall,P,.06,w-.06,b,h-.06,{n:9,rows:2,seed:3});k.plank(M.wall,[w/2,a,0],[w/2,b,0],.028,.026,V)
    return[[.06,w-.06,.07,h-.06]]}
  const make=build=>{const k=new Kit(9),g=new T.Group(),panes=build(k);k.flush(g);return{g,panes}}

  if(now){
    const skin={wall:woodSkin(M.wall),floor:woodSkin(M.floor)},pane=oldGlass(),iron=new T.MeshStandardNodeMaterial({color:0x26262a,roughness:.5,metalness:.6})
    // A moving leaf: its timbers in one mesh, its panes in another.
    const live=build=>{
      const {g,panes}=make(build),o=new T.Group(),by=new Map()
      for(const m of [...g.children]){const k=m.material===M.iron?iron:skin.wall;by.set(k,[...(by.get(k)||[]),m.geometry])}
      for(const [m,l] of by){const e=new T.Mesh(merge(l),m);e.castShadow=false;e.receiveShadow=true;o.add(e)}
      if(panes.length){const e=new T.Mesh(quads(panes.map(([a,b,c,d])=>[[a,c,-.014],[b,c,-.014],[b,d,-.014],[a,d,-.014]])),pane);e.castShadow=false;e.renderOrder=2;o.add(e)}
      scene.add(o);return o
    }
    const L=[live(leafFront),live(leafFront)],C=live(leafCoal),B=[live(leafSash),live(leafSash)],f=D.front,c=D.coal,w=W.big
    for(const o of L)o.rotation.y=Math.PI;C.rotation.y=Math.PI/2 // front of the entrance leaves faces the forecourt
    B[0].position.set(w.x0+.005,w.y0+.03,15.0);B[1].position.set(w.x1-.005,w.y0+.03,15.0);B[1].scale.x=-1
    let last=''
    ctx.update(()=>{
      const p=shared.doors;if(!p)return;const key=p.front.open+'/'+p.coal.open+'/'+p.window.open;if(key===last)return;last=key
      const q=p.front.open*.69,m=(f.x0+f.x1)/2;L[0].position.set(m+.005-q,f.y0+.012,4.805);L[1].position.set(m+.715+q,f.y0+.012,4.805)
      C.position.set(1.835,c.y0+.02,c.z1+.04-p.coal.open*1.24)
      const a=p.window.open*1.82;B[0].rotation.y=-a;B[1].rotation.y=a
    })
    // Fixed panes of the two smaller windows, all in one mesh.
    const fixed=holes.south.flatMap(([a,b,c,d])=>[0,1,2].map(i=>{const s=(b-a)/3;return[[a+i*s+.03,c+.04,14.95],[a+(i+1)*s-.03,c+.04,14.95],[a+(i+1)*s-.03,d-.04,14.95],[a+i*s+.03,d-.04,14.95]]}))
    const e=new T.Mesh(quads(fixed),pane);e.castShadow=false;e.renderOrder=1;scene.add(e)
    // Pendulum.
    const g=new T.Group(),k=new Kit(3);k.rod(M.brass,0,0,0,0,-.2,0,.004,5);k.lathe(M.brass,0,-.235,0,[[.001,-.03],[.03,-.012],[.03,.012],[.001,.03]],14);k.flush(g);const pd=new T.Mesh(merge(g.children.map(m=>m.geometry)),new T.MeshStandardNodeMaterial({color:0xa98544,roughness:.35,metalness:.8}));pd.position.set(...hang);scene.add(pd);ctx.update(t=>{pd.rotation.x=Math.sin(t*Math.PI)*.13})
    // Tracks, and the handrail of light: what the lamps send through the openings.
    K.span(M.beam,2.18,5.22,8.62,8.7,4.75,4.86);K.span(M.iron,1.78,1.8,5.42,5.47,10.95,13.6);for(const z of [11.1,12.2,13.5])K.span(M.iron,1.7,1.8,5.43,5.46,z-.02,z+.02)
    ctx.lamp(0,7.78,15.55,0xff9c48,1.05,{dir:[0,-.12,1],size:[2.2,1.5],range:15});for(const s of W.south)ctx.lamp((s.x0+s.x1)/2,7.75,15.25,0xff9c48,.3,{dir:[0,-.2,1],size:[2,1.3],range:8})
    ctx.lamp(3.7,7.7,3.95,0xff9c48,.85,{dir:[0,-.25,-1],size:[1.3,1.4],range:9});ctx.lamp(5.4,5.3,15.2,0xff8c3c,.07,{dir:[0,-.3,1],size:[1.3,.5],range:4})
  }else{
    // Gone, or lying aside. One sash still hangs on its lower hinge, swung out.
    const lay=(build,x,y,z,rx,ry,rz)=>{const {g,panes}=make(build);g.position.set(x,y,z);g.rotation.set(rx,ry,rz,'YXZ');root.add(g);return[g,panes]}
    lay(leafCoal,1.98,3.21,12.0,-.12,Math.PI/2,0);lay(leafFront,5.0,6.43,3.55,-Math.PI/2+.02,.35,0);lay(leafFront,1.95,6.41,6.95,-.13,Math.PI/2,0);lay(leafSash,W.big.x0+.01,W.big.y0-.02,15.05,0,-2.05,-.07)
    K.span(M.beam,2.18,3.6,8.62,8.7,4.75,4.86)
    // The window was never opened: under it the boards stayed dry and clean.
    const t=new T.CanvasTexture(M.clean.userData.canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping
    const m=new T.MeshStandardNodeMaterial({transparent:true,depthWrite:false,roughness:.6,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),p=positionWorld,z=p.z.sub(11.08).div(.1683),row=z.floor(),j=abs(fract(z).sub(.5)).mul(2)
    m.colorNode=texture(t,vec2(p.x.mul(.31).add(row.mul(.37)),fract(z).mul(.2).add(row.mul(.23)))).rgb.mul(smoothstep(.97,.9,j).mul(.75).add(.25)).mul(1.15)
    const e=uv().sub(.5).abs().mul(2),n=texture(noiseA,p.xz.mul(.6)).r.sub(.5).mul(.7).add(sin(row.mul(12.9)).mul(.05));m.opacityNode=smoothstep(1,.72,e.x.max(e.y).add(n)).mul(.95)
    const o=new T.Mesh(new T.PlaneGeometry(2.5,1.75),m);o.rotation.x=-Math.PI/2;o.position.set(0,6.404,14.02);o.receiveShadow=true;o.castShadow=false;o.userData.dynamic=true;o.visible=!deeds.has('window');scene.add(o);deeds.on(k=>{if(k==='window')o.visible=false})
  }
  // Timbers of the smaller windows.
  for(const [i,[a,b,c,d]] of holes.south.entries()){const s=(b-a)/3,P=(u,v)=>[u,v,14.965]
    for(let k=0;k<3;k++){if(later&&(k+i)%3===1)continue;const u=a+k*s;for(const x of [u+.03,u+s-.03])K.plank(M.wall,[x,c+.02,14.965],[x,d-.03,14.965],.055,.04,V);for(const y of [c+.05,d-.06])K.plank(M.wall,[u,y,14.965],[u+s,y,14.965],.04,.06);lattice(K,M.wall,P,u+.05,u+s-.05,c+.08,c+.5,{n:5,rows:2,seed:k});lattice(K,M.wall,P,u+.05,u+s-.05,d-.3,d-.08,{n:5,rows:1,seed:k+1});K.plank(M.wall,[u+.05,c+.5,14.965],[u+s-.05,c+.5,14.965],.03,.03);K.plank(M.wall,[u+.05,d-.3,14.965],[u+s-.05,d-.3,14.965],.03,.03)}}

  // --- names: carved over the door, and a small board hanging at the passage ---
  const board=(w,h,draw)=>label(w,h,(c)=>{const k=M.beam.userData.canvas;c.drawImage(k,0,0,700,h>w?256:180,0,0,w,h);if(h>w){c.save();c.translate(w/2,h/2);c.rotate(Math.PI/2);c.drawImage(k,0,0,900,200,-h/2,-w/2,h,w);c.restore()}c.fillStyle=later?'rgba(110,105,90,.35)':'rgba(30,16,8,.35)';c.fillRect(0,0,w,h);draw(c,w,h);if(later)for(let i=0;i<260;i++){c.fillStyle=`rgba(96,90,76,${r()*.6})`;c.fillRect(r()*w,r()*h,2+r()*24,1+r()*4)}},0,.6)
  const gold=later?'#a49a7c':'#d2aa62',cut=later?'#3b382f':'#160c07',word=(c,s,x,y,q)=>{drawText(c,s,x+2,y+3,q,cut,{font:SERIF});drawText(c,s,x,y,q,gold,{font:SERIF})}
  const sign=board(840,230,(c,w,h)=>{c.strokeStyle=gold;c.globalAlpha=.55;c.lineWidth=4;c.strokeRect(16,16,w-32,h-32);c.globalAlpha=1;[...'候雨茶屋'].forEach((q,i)=>word(c,q,w*(.155+i*.23),h*.52,140))})
  const g=group(root,5.12,later?6.62:7.98,later?4.36:4.545,0);g.rotation.set(later?.22:.03,Math.PI,later?.06:0);{const k=new Kit(5);k.plank(M.beam,[-.66,0,-.02],[.66,0,-.02],.04,.37);k.quad(sign,[-.63,-.17,.004],[.63,-.17,.004],[.63,.17,.004],[-.63,.17,.004]);k.flush(g)}
  const tall=board(150,420,(c,w,h)=>{[...'候雨茶屋'].forEach((q,i)=>word(c,q,w/2,h*(.15+i*.235),88))}),hx=1.95,hz=15.52
  {const k=new Kit(6),b=group(root,hx,5.62,hz,0);if(later)b.rotation.set(0,.25,.5);for(const s of [0,1]){k.rod(M.iron,0,0,0,0,-.13,0,.004,4)}k.plank(M.beam,[0,-.96,0],[0,-.12,0],.3,.036,V)
    for(const s of [-1,1])k.quad(tall,[s*-.14*1,-.95,s*.0195],[s*.14,-.95,s*.0195],[s*.14,-.13,s*.0195],[s*-.14,-.13,s*.0195]);k.flush(b);K.rod(M.iron,hx,5.62,14.98,hx,5.62,15.75,.012,6);K.tube(M.iron,[[hx,5.25,15],[hx,5.32,15.3],[hx,5.6,15.5]],5,.009)}
  if(now){K.tube(M.iron,[[5.12,8.3,4.55],[5.12,8.5,4.35],[5.12,8.45,4.2]],6,.009);K.lathe(M.enamel,5.12,8.38,4.2,[[.085,0],[.07,.03],[.025,.07],[.001,.075]],14);K.ball(M.bulbDim,5.12,8.37,4.2,.024,.03,.024,10,6);ctx.lamp(5.12,8.3,4.1,0xffc080,.6,{range:6})}
  if(now)ctx.lamp(2.3,5.5,15.75,0xffb060,.16,{range:3.2}),K.lathe(M.enamel,2.25,5.62,15.55,[[.1,0],[.085,.03],[.03,.07],[.001,.075]],14),K.ball(M.bulbDim,2.25,5.61,15.55,.026,.032,.026,10,6),K.tube(M.iron,[[2.25,5.69,15.55],[2.25,5.78,15.4],[2.25,5.74,15.0]],5,.008)
}
const quads=q=>{const g=new T.BufferGeometry(),p=[],n=[],x=[];q.forEach((c,i)=>{const [a,b,,d]=c,u=b.map((v,j)=>v-a[j]),w=d.map((v,j)=>v-a[j]),m=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...m);for(const v of c){p.push(...v);n.push(...m.map(k=>k/l))}x.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)})
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(x);return g}
function merge(list){const g=new T.BufferGeometry(),x=[];let n=0;for(const k of ['position','normal','uv']){const s=k==='uv'?2:3,a=new Float32Array(list.reduce((t,q)=>t+q.attributes[k].array.length,0));let o=0;for(const q of list){a.set(q.attributes[k].array,o);o+=q.attributes[k].array.length}g.setAttribute(k,new T.BufferAttribute(a,s))}for(const q of list){for(const i of q.index.array)x.push(i+n);n+=q.attributes.position.count}g.setIndex(x);return g}
