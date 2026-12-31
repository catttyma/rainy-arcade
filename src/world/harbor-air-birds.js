// Terns and gulls. 2026: a few asleep on the outer rocks. 2126: a loose, slow ring round the tower and over the flats, some perched, one on its nest.
import * as T from 'three/webgpu'
import {Fn,attribute,cameraPosition,length,output,positionWorld,vec4} from 'three/tsl'
import {random} from '../kit.js'
import {tower} from './harbor-plan.js'
import {smooth} from './nature-parts.js'
import {carved} from './harbor-carved.js'
import {farAway} from './harbor-air-sky.js'
import {hazed} from './tea-vista-air.js'
const P=new T.Vector3(),Q=new T.Quaternion(),S=new T.Vector3(),E=new T.Euler(0,0,0,'YXZ'),M=new T.Matrix4()
const pose=(m,i,x,y,z,yaw,pitch,roll,s,sx=s)=>{P.set(x,y,z);E.set(pitch,yaw,roll);Q.setFromEuler(E);S.set(sx,s,s);m.setMatrixAt(i,M.compose(P,Q,S))}
// Carved in Blender (tools/blender/harbor-tetra.py): standing bird 32 cm high, feet at the origin; body in flight, nose at -Z; one wing along +X,
// bent at the wrist, length 1 = half the span. Colours and shade go into one attribute.
const shaped=n=>{const g=carved(n).clone(),t=g.attributes.tint.array,s=g.attributes.shade.array,c=new Float32Array(s.length*4);for(let i=0;i<s.length;i++)c.set([t[i*3]*s[i],t[i*3+1]*s[i],t[i*3+2]*s[i],0],i*4);g.setAttribute('tint',new T.BufferAttribute(c,4));g.deleteAttribute('shade');return g}
function herd(ctx,geo,mat,n,cast){const m=new T.InstancedMesh(geo,mat,n);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.castShadow=cast;m.receiveShadow=true;m.frustumCulled=false;m.userData.noReflect=true;m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);ctx.scene.add(m);return m}
export function birds(ctx){
  const mat=new T.MeshStandardNodeMaterial({roughness:.8,side:T.DoubleSide});mat.colorNode=attribute('tint','vec4').rgb.mul(ctx.now?.8:1)
  mat.outputNode=Fn(()=>vec4(ctx.now?farAway(output.rgb,positionWorld,900):hazed(output.rgb,positionWorld,length(positionWorld.sub(cameraPosition)).div(900)),output.a))()
  // Where they stand: rails and heads of rocks. The one in the lantern room sits on its nest.
  const stand=ctx.now?[[16.4,-6.2,2],[20.3,1.2,.5],[19.2,-3.6,1.1]]:[[16.4,-6.2,2],[20.3,1.2,.5],[15.8,-11.5,-1],[19.2,-3.6,1.1],[20.0,1.5,2.4]]
  const sit=herd(ctx,shaped('gull'),mat,stand.length+(ctx.later?1:0),ctx.later),ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),spots=[];ctx.root.updateMatrixWorld(true)
  const near=[];ctx.root.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.material?.transparent&&/terrain|rock|stone|reef|coast|land/i.test(o.name+(o.parent?.name||'')))near.push(o)})
  for(const [x,z,a]of stand){ray.set(new T.Vector3(x,9,z),down);ray.far=9.5;const h=(near.length?ray.intersectObjects(near,false):ray.intersectObjects(ctx.root.children,true).filter(q=>!q.object.material?.transparent))[0];if(h&&h.point.y>.8)spots.push([x,h.point.y-.006,z,a])}
  if(ctx.later)spots.push([ctx.shared.harbor?.nest?.x??tower.x+.55,(ctx.shared.harbor?.nest?.y??tower.gallery+.32)-.09,ctx.shared.harbor?.nest?.z??tower.z+.75,2.4])
  sit.count=spots.length
  const n=ctx.later?11:0,hull=n&&herd(ctx,shaped('glide'),mat,n,false),flap=n&&herd(ctx,shaped('wing'),mat,n*2,false),r=random(77),R=(a,b)=>a+(b-a)*r()
  const crew=Array.from({length:n},(_,i)=>({cx:i<5?tower.x+R(-3,3):R(14,38),cz:i<5?tower.z+R(-2,3):R(-6,34),q:i<5?R(8,17):R(10,24),y:i<5?R(16,24):R(7,15),w:(i<5?1:-1)*R(.13,.19),a:R(0,6.28),h:R(0,20),s:R(.62,.74)}))
  ctx.update(t=>{
    // Resting birds turn their heads and bodies a little, seldom and slowly.
    spots.forEach(([x,y,z,a],i)=>pose(sit,i,x,y,z,a+.5*Math.sin(t*.11+i*2.1)*smooth(.2,.9,Math.sin(t*.17+i)),.05*Math.sin(t*.6+i),0,1));sit.instanceMatrix.needsUpdate=true
    if(!n)return
    crew.forEach((b,i)=>{
      // The path breathes in and out; the bird looks where it goes and leans into the turn. Wings: long glides, now and then some slow strokes.
      const a=b.a+t*b.w,q=b.q*(1+.22*Math.sin(t*.07+b.h)),dq=b.q*.22*.07*Math.cos(t*.07+b.h),x=b.cx+Math.cos(a)*q,z=b.cz+Math.sin(a)*q,y=b.y+1.4*Math.sin(t*.16+b.h),vx=-Math.sin(a)*q*b.w+Math.cos(a)*dq,vz=Math.cos(a)*q*b.w+Math.sin(a)*dq,yaw=Math.atan2(-vx,-vz),lean=-Math.sign(b.w)*.30
      const work=smooth(.15,.75,Math.sin(t*.33+b.h*1.7)),f=.10+.02*Math.sin(t*.9+b.h)+.42*work*Math.sin(t*6.2+b.h)
      pose(hull,i,x,y,z,yaw,.05*work,lean,b.s*1.25);for(const s of[-1,1])pose(flap,i*2+(s+1)/2,x,y+.02,z,yaw,.05*work,lean+s*f,b.s,s*b.s)
    });hull.instanceMatrix.needsUpdate=flap.instanceMatrix.needsUpdate=true
  })
}
