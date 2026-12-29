// Animals: birds on the lookout rail, the flock the bell startles, butterflies and dragonflies (2126), moths at a lantern (2026).
import * as T from 'three/webgpu'
import {attribute,cameraPosition,length,positionWorld,vec3} from 'three/tsl'
import {random} from '../kit.js'
import {dragonflies,flight} from './dragonfly.js'
import {hazed} from './tea-vista-air.js'
import {area,litLanterns,stream} from './tea-plan.js'
import {Mesher,clip,lerp,noise,smooth,tau,white} from './nature-parts.js'

const P=new T.Vector3(),Q=new T.Quaternion(),S=new T.Vector3(),E=new T.Euler(0,0,0,'YXZ'),M=new T.Matrix4()
const pose=(m,i,x,y,z,yaw,pitch,roll,s,sx=s)=>{P.set(x,y,z);E.set(pitch,yaw,roll);Q.setFromEuler(E);S.set(sx,s,s);m.setMatrixAt(i,M.compose(P,Q,S))}
function herd(ctx,geo,mat,n,colors,cast=false){
  const m=new T.InstancedMesh(geo,mat,n);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.castShadow=cast;m.receiveShadow=false;m.frustumCulled=false;m.userData.noReflect=true
  const c=new Float32Array(n*3).fill(1);if(colors)for(let i=0;i<n;i++)c.set(colors(i),i*3);m.instanceColor=new T.InstancedBufferAttribute(c,3);for(let i=0;i<n;i++)pose(m,i,0,-50,0,0,0,0,0);ctx.scene.add(m);return m
}
const solid={flute:0,solid:true},flat=c=>()=>[...c,0]
// Wing rooted at the origin along +X, leading edge towards -Z.
function wing(c,tip,chord){const m=new Mesher(),n=6;for(let i=0;i<=n;i++){const t=i/n,x=t,l=-.05-.12*Math.sin(t*2.5)+.24*t*t,w=lerp(chord,.04,Math.pow(t,2)),y=.05*Math.sin(t*2.6),k=c.map((v,j)=>lerp(v,tip[j],t*t));m.v(x,y,l,0,1,0,...white,...k,0);m.v(x,y-.012,l+w,0,1,0,...white,...k.map(v=>v*.8),0);if(i){const a=i*2-2;m.i.push(a,a+1,a+2,a+1,a+3,a+2)}}return m.geometry()}
function body(){const m=new Mesher();m.tube([[0,.02,-.30,.004],[0,.02,-.25,.028],[0,.03,-.20,.045],[0,.01,-.08,.07],[0,0,.08,.055],[0,0,.2,.022],[0,.004,.36,.03]],6,(t,w,x,y)=>y>.02?[.16,.17,.19,0]:[.5,.48,.44,0],solid);return m.geometry()}
function perched(){ // a bulbul, 19 cm, facing -Z, feet at the origin
  const m=new Mesher(),c=(t,w,x,y)=>y>.135?[.05,.05,.05,0]:y>.095?[.30,.32,.17,0]:[.58,.56,.48,0]
  m.tube([[0,.045,.15,.007],[0,.058,.085,.014],[0,.066,.05,.032],[0,.084,.008,.050],[0,.112,-.024,.047],[0,.139,-.040,.031],[0,.160,-.048,.026],[0,.180,-.042,.006]],8,c,solid)
  m.tube([[0,.152,-.068,.007],[0,.149,-.093,.001]],4,flat([.04,.04,.04]),solid);for(const s of[-1,1]){m.tube([[s*.012,.055,0,.004],[s*.013,0,-.004,.003]],3,flat([.08,.07,.06]),solid);m.tube([[s*.03,.115,-.015,.012],[s*.04,.088,.04,.014],[s*.016,.068,.12,.003]],5,flat([.20,.22,.09]),solid)}
  return m.geometry()
}
function insect(){const m=new Mesher(),o=(p,c)=>{const b=m.count;for(const q of p)m.v(q[0],0,q[1],0,1,0,...white,...c,0);for(let i=1;i<p.length-1;i++)m.i.push(b,b+i,b+i+1)}
  o([[0,-.004],[.018,-.030],[.040,-.034],[.044,-.016],[.030,0],[.036,.020],[.020,.032],[0,.012]],[1,1,1])
  return m.geometry()}

export function life(ctx,mats){
  const r=random(5150),R=(a,b)=>a+(b-a)*r(),mat=mats.leaf,{shared}=ctx
  if(ctx.now){ // moths round the lamp beside the lane
    const [lx,ly,lz]=litLanterns[2],n=5,w=herd(ctx,insect(),mat,n*2,i=>[.62,.54,.42]),ph=Array.from({length:n},()=>R(0,40))
    ctx.update(t=>{for(let i=0;i<n;i++){const q=t*.55+ph[i],d=.3+.16*Math.sin(q*.7+i),a=q*1.9+1.4*Math.sin(q*.9),x=lx+Math.cos(a)*d,z=lz+Math.sin(a)*d,y=ly+.1+.2*Math.sin(q*1.3+i*2),f=.25+.8*Math.abs(Math.sin(t*9+i));for(const s of[-1,1])pose(w,i*2+(s+1)/2,x,y,z,-a,0,s*f,.75,s*.75)}w.instanceMatrix.needsUpdate=true})
    return
  }
  // --- three bulbuls on the rail; they flit to the next place when somebody comes near
  const skin=new T.MeshStandardNodeMaterial({roughness:.75,side:T.DoubleSide});skin.colorNode=attribute('tint','vec4').rgb
  const seats=[[-4.2,9.6,-7.43],[3.1,9.6,-7.43],[5.2,9.6,-7.43],[-2.4,9.6,-7.43],[1.9,9.6,-7.43],[-5.6,9.6,-7.43]],birds=[0,1,2].map(i=>({at:i,to:i,k:1,wait:R(3,9),yaw:R(-1,1)})),sit=herd(ctx,perched(),skin,3,null,true),flap=herd(ctx,wing([.22,.24,.10],[.10,.11,.06],.34),skin,6)
  // --- distant pair of kites over the clouds, and the flock
  const N=44,dark=i=>{const k=.8+.4*((i*7%10)/10);return[k,k,k]},shade=(()=>{const m=new T.MeshBasicNodeMaterial({side:T.DoubleSide});m.colorNode=hazed(vec3(.035,.05,.075),positionWorld,length(positionWorld.sub(cameraPosition)).div(700));return m})(),far=herd(ctx,wing([.15,.17,.20],[.05,.06,.08],.42),shade,(N+5)*2,dark),hull=herd(ctx,body(),shade,N+5,dark)
  const way=[[7,-9,40],[8,2,46],[3,12,52],[-12,18,60],[-34,18,76],[-66,15,108],[-104,14,156]],crew=Array.from({length:N},(_,i)=>({late:R(0,1.1),a:r()*tau,o:Math.sqrt(r()),h:R(-1,1),s:R(1.0,1.45),p:R(0,9),w:R(8.5,11)}))
  const path=(t,out)=>{const n=way.length-1,f=clip(t,0,.999)*n,k=f|0,u=f-k,a=way[Math.max(0,k-1)],b=way[k],c=way[k+1],d=way[Math.min(n,k+2)];for(let j=0;j<3;j++)out[j]=.5*(2*b[j]+(c[j]-a[j])*u+(2*a[j]-5*b[j]+4*c[j]-d[j])*u*u+(3*b[j]-a[j]-3*c[j]+d[j])*u*u*u);return out}
  const A=[0,0,0],B=[0,0,0],where=(b,q,out)=>{path(q/10.5,out);const spread=lerp(3,11,smooth(0,.7,q/10)),a=b.a+q*.22;out[0]+=Math.cos(a)*b.o*spread*1.25+1.6*Math.sin(q*.9+b.p);out[1]+=b.h*spread*.42*smooth(0,2,q)+.8*Math.sin(q*1.1+b.p*2);out[2]+=Math.sin(a)*b.o*spread;return out}
  // --- insects near the water
  const spots=[[-2.6,3.75,16.6],[-5.2,3.7,17.2],[-7.6,3.8,17.6],[.6,4.6,11.4]],flies=dragonflies(ctx,[[.12,.34,.70],[.85,.08,.03],[.12,.34,.70],[.85,.08,.03]])
  const glades=[[-6.9,3.9,20.6],[4.6,3.8,20.8],[-5.6,7.1,1.5],[3.2,.7,29.4],[-2.6,3.9,21.2]],bf=herd(ctx,insect(),mat,10,i=>[[.95,.93,.80],[.98,.62,.10],[.35,.55,.95],[.95,.93,.80],[.98,.80,.20]][i>>1])
  let gone=true
  ctx.update((t,dt)=>{
    const w=shared.walker
    birds.forEach((b,i)=>{
      const a=seats[b.at],c=seats[b.to],near=w&&w.y>8&&Math.hypot(w.x-a[0],w.z-a[2])<2.9
      if(b.k>=1){b.at=b.to;b.wait-=dt;if(near||b.wait<0){const free=seats.map((_,j)=>j).filter(j=>!birds.some(q=>q.to===j)&&(!w||Math.hypot(w.x-seats[j][0],w.z-seats[j][2])> 3.1));if(free.length){b.to=free[(t*7+i*3|0)%free.length];b.k=0}b.wait=4+((t*13+i*5)%7)}}
      if(b.k<1){b.k=Math.min(1,b.k+dt/1.25);const e=smooth(0,1,b.k),x=lerp(a[0],c[0],e),z=lerp(a[2],c[2],e)+Math.sin(e*Math.PI)*1.5,y=lerp(a[1],c[1],e)+Math.sin(e*Math.PI)*.75,yaw=c[0]>a[0]?-Math.PI/2:Math.PI/2;pose(sit,i,x,y,z,yaw,-.5*Math.cos(e*Math.PI),0,1)
        for(const s of[-1,1])pose(flap,i*2+(s+1)/2,x,y+.12,z,yaw,0,s*.95*Math.sin(t*34),.13,s*.13);if(b.k>=1)b.yaw=yaw}
      else{const hop=.012*Math.max(0,Math.sin(t*2.3+i*2))**8;pose(sit,i,c[0],c[1]+hop,c[2],Math.PI+.7*Math.sin(Math.floor(t*.45+i*.37)*2.1+i),.16*smooth(.8,1,Math.sin(t*.7+i*2)),0,1);for(let k=0;k<2;k++)pose(flap,i*2+k,0,-50,0,0,0,0,0)}
    })
    sit.instanceMatrix.needsUpdate=flap.instanceMatrix.needsUpdate=true
    for(let i=0;i<5;i++){const a=t*.05+i*1.27,x=-34+Math.cos(a)*(22+i*4),z=104+Math.sin(a)*(18+i*3),y=13+i*2.2+Math.sin(t*.3+i),f=.12+.30*Math.sin(t*4.4+i*2)*smooth(.1,.7,Math.sin(t*.35+i*1.9)),k=N+i;pose(hull,k,x,y,z,-a+Math.PI,0,-.25,1.5);for(const s of[-1,1])pose(far,k*2+(s+1)/2,x,y,z,-a+Math.PI,0,-.25+s*f,1.15,s*1.15)}
    const q=shared.flock===undefined?99:t-shared.flock,on=q>=0&&q<12
    if(on||!gone){gone=!on;for(let i=0;i<N;i++){const b=crew[i],u=q-b.late;if(!on||u<0||u>10.4){pose(hull,i,0,-60,0,0,0,0,0);pose(far,i*2,0,-60,0,0,0,0,0);pose(far,i*2+1,0,-60,0,0,0,0,0);continue}
        where(b,u,A);where(b,u+.12,B);const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],yaw=Math.atan2(-dx,-dz),pitch=clip(Math.atan2(dy,Math.hypot(dx,dz)),-.6,.8),s=b.s*smooth(0,.5,u)*smooth(10.4,8.8,u),f=.12+lerp(.95,.55,smooth(1,4,u))*Math.sin(t*b.w+b.p*5)*lerp(1,.35+.65*smooth(-.3,.4,Math.sin(t*.9+b.p)),smooth(3,5,u))
        pose(hull,i,A[0],A[1],A[2],yaw,pitch,0,s*1.25);for(const d of[-1,1])pose(far,i*2+(d+1)/2,A[0],A[1]+.03,A[2],yaw,pitch,d*f,s,d*s)}}
    far.instanceMatrix.needsUpdate=hull.instanceMatrix.needsUpdate=true
    for(let i=0;i<4;i++){const f=flight(noise,i,t,spots[i],[1.6,.45,1.3],2.6+i*.22);flies.set(i,f.x,f.y,f.z,f.yaw,f.pitch,f.roll,t,1.25,f.effort)}
    flies.flush()
    for(let i=0;i<5;i++){const c=glades[i],q=t*.32+i*7,x=c[0]+1.1*Math.sin(q)+.35*Math.sin(q*3.1),z=c[2]+.5*Math.cos(q*.8)+.25*Math.sin(q*2.7),y=c[1]+.25*Math.sin(q*1.7)+.07*Math.sin(t*4.1+i),yaw=Math.atan2(-Math.cos(q),.6*Math.sin(q*.8)),f=.35+.85*Math.abs(Math.sin(t*5.2+i*2));for(const s of[-1,1])pose(bf,i*2+(s+1)/2,x,y,z,yaw,0,s*f,1.05,s*1.05)}
    bf.instanceMatrix.needsUpdate=true
  })
}
