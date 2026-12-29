// Terns and gulls. 2026: a few asleep on the outer rocks. 2126: a loose, slow ring round the tower and over the flats, some perched, one on its nest.
import * as T from 'three/webgpu'
import {Fn,attribute,cameraPosition,length,output,positionWorld,vec4} from 'three/tsl'
import {random} from '../kit.js'
import {tower} from './harbor-plan.js'
import {Mesher,lerp,smooth,white} from './nature-parts.js'
import {farAway} from './harbor-air-sky.js'
import {hazed} from './tea-vista-air.js'
const P=new T.Vector3(),Q=new T.Quaternion(),S=new T.Vector3(),E=new T.Euler(0,0,0,'YXZ'),M=new T.Matrix4(),solid={flute:0,solid:true}
const pose=(m,i,x,y,z,yaw,pitch,roll,s,sx=s)=>{P.set(x,y,z);E.set(pitch,yaw,roll);Q.setFromEuler(E);S.set(sx,s,s);m.setMatrixAt(i,M.compose(P,Q,S))}
const pale=[.80,.80,.78,0],grey=[.40,.43,.47,0],dark=[.05,.05,.055,0],beak=[.75,.42,.06,0]
// In flight, about 45 cm long, nose at -Z.
function body(){const m=new Mesher();m.tube([[0,.0,-.235,.006],[0,.008,-.205,.030],[0,.010,-.165,.038],[0,.0,-.10,.050],[0,-.004,0,.056],[0,0,.10,.036],[0,.004,.17,.018]],8,(t,w,x,y)=>y>.022?grey:pale,solid);m.tube([[0,-.002,-.232,.010],[0,-.008,-.268,.007],[0,-.014,-.285,.002]],5,()=>beak,solid)
  const o=m.count;for(const [x,z]of[[-.012,.12],[.012,.12],[.065,.26],[0,.235],[-.065,.26]])m.v(x,.006,z,0,1,0,...white,.8,.8,.78,0);m.i.push(o,o+1,o+3,o+1,o+2,o+3,o,o+3,o+4);return m.geometry()}
// One wing along +X, bent at the wrist, pointed and dark at the tip; length 1 = half the span.
function wing(){const m=new Mesher(),n=9;for(let i=0;i<=n;i++){const t=i/n,lead=-.10-.15*Math.sin(Math.min(1,t/.42)*1.57)+.42*Math.max(0,t-.42)**1.25,w=t<.45?lerp(.25,.22,t/.45):lerp(.22,.012,((t-.45)/.55)**1.15),y=.13*Math.sin(t*2.2)*(1-t*.35),k=smooth(.80,.93,t),c=[0,1,2].map(j=>lerp(grey[j],dark[j],k));m.v(t,y,lead,0,1,0,...white,...c,0);m.v(t,y+.018*(1-t),lead+w*.35,0,1,0,...white,...c,0);m.v(t,y-.006,lead+w,0,1,0,...white,...c.map((v,j)=>lerp(v,pale[j],.5*(1-k))),0);if(i){const a=i*3-3;m.i.push(a,a+1,a+3,a+1,a+4,a+3,a+1,a+2,a+4,a+2,a+5,a+4)}}return m.geometry()}
// Standing, 38 cm, feet at the origin.
function perched(){const m=new Mesher(),c=(t,w,x,y,z)=>y>.17&&z>-.07&&Math.abs(x)<.06?grey:pale
  m.tube([[0,.115,.23,.006],[0,.125,.15,.026],[0,.140,.06,.056],[0,.155,-.03,.068],[0,.190,-.085,.052],[0,.235,-.105,.034],[0,.268,-.115,.036],[0,.292,-.108,.022],[0,.300,-.10,.004]],10,c,solid);m.tube([[0,.264,-.145,.010],[0,.258,-.185,.008],[0,.250,-.202,.002]],5,()=>beak,solid)
  for(const s of[-1,1]){m.tube([[s*.024,.105,.0,.006],[s*.026,0,-.004,.005]],4,()=>[.62,.36,.14,0],solid);m.tube([[s*.045,.175,-.06,.014],[s*.062,.160,.02,.030],[s*.040,.145,.13,.020],[s*.012,.135,.27,.003]],6,(t)=>t>.8?dark:grey,solid);m.tube([[s*.034,.273,-.128,.001],[s*.037,.273,-.124,.0045],[s*.034,.273,-.120,.001]],4,()=>dark,solid)}
  return m.geometry()}
function herd(ctx,geo,mat,n,cast){const m=new T.InstancedMesh(geo,mat,n);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.castShadow=cast;m.receiveShadow=true;m.frustumCulled=false;m.userData.noReflect=true;m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);ctx.scene.add(m);return m}
export function birds(ctx){
  const mat=new T.MeshStandardNodeMaterial({roughness:.8,side:T.DoubleSide});mat.colorNode=attribute('tint','vec4').rgb.mul(ctx.now?.8:1)
  mat.outputNode=Fn(()=>vec4(ctx.now?farAway(output.rgb,positionWorld,900):hazed(output.rgb,positionWorld,length(positionWorld.sub(cameraPosition)).div(900)),output.a))()
  // Where they stand: rails and heads of rocks. The one in the lantern room sits on its nest.
  const stand=ctx.now?[[16.4,-6.2,2],[20.3,1.2,.5],[19.2,-3.6,1.1]]:[[16.4,-6.2,2],[20.3,1.2,.5],[15.8,-11.5,-1],[19.2,-3.6,1.1],[20.0,1.5,2.4]]
  const sit=herd(ctx,perched(),mat,stand.length+(ctx.later?1:0),ctx.later),ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),spots=[];ctx.root.updateMatrixWorld(true)
  const near=[];ctx.root.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.material?.transparent&&/terrain|rock|stone|reef|coast|land/i.test(o.name+(o.parent?.name||'')))near.push(o)})
  for(const [x,z,a]of stand){ray.set(new T.Vector3(x,9,z),down);ray.far=9.5;const h=(near.length?ray.intersectObjects(near,false):ray.intersectObjects(ctx.root.children,true).filter(q=>!q.object.material?.transparent))[0];if(h&&h.point.y>.8)spots.push([x,h.point.y-.006,z,a])}
  if(ctx.later)spots.push([ctx.shared.harbor?.nest?.x??tower.x+.55,(ctx.shared.harbor?.nest?.y??tower.gallery+.32)-.09,ctx.shared.harbor?.nest?.z??tower.z+.75,2.4])
  sit.count=spots.length
  const n=ctx.later?11:0,hull=n&&herd(ctx,body(),mat,n,false),flap=n&&herd(ctx,wing(),mat,n*2,false),r=random(77),R=(a,b)=>a+(b-a)*r()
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
