// Fish, egrets, distant birds, dragonflies, falling leaves and seeds. All poses are written into fixed buffers.
import * as T from 'three/webgpu'
import {random} from '../kit.js'
import {dragonflies,flight} from './dragonfly.js'
import {Mesher,cell,clip,lerp,noise,smooth,tau,water} from './nature-parts.js'

const P=new T.Vector3(),Q=new T.Quaternion(),S=new T.Vector3(),E=new T.Euler(0,0,0,'YXZ'),M=new T.Matrix4(),solid={flute:0,solid:true}
const flat=(c,k=1)=>()=>[c[0]*k,c[1]*k,c[2]*k,0]
function flock(ctx,geo,mat,n,{cast=false,reflect=true,colors=null}={}){
  const m=new T.InstancedMesh(geo,mat,n);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.castShadow=cast;m.receiveShadow=true;m.frustumCulled=false;m.userData.noReflect=!reflect
  const c=new Float32Array(n*3).fill(1);colors?.forEach((q,i)=>c.set(q,i*3));m.instanceColor=new T.InstancedBufferAttribute(c,3);ctx.scene.add(m);return m
}
const pose=(m,i,x,y,z,yaw,pitch,roll,s,sx=s)=>{P.set(x,y,z);E.set(pitch,yaw,roll);Q.setFromEuler(E);S.set(sx,s,s);m.setMatrixAt(i,M.compose(P,Q,S))}
const tri=(m,a,b,c,col)=>{const n=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).cross(new T.Vector3(c[0]-a[0],c[1]-a[1],c[2]-a[2])).normalize(),o=m.count;for(const p of[a,b,c])m.v(...p,n.x,n.y,n.z,1-20/2048,20/1536,...col,0);m.i.push(o,o+1,o+2)}

function fishBody(){ // nose at -Z, unit length
  const m=new Mesher();m.tube([[0,0,-.5,.008],[0,0,-.44,.05],[0,.005,-.28,.105],[0,.008,-.08,.12],[0,.005,.12,.085],[0,0,.27,.038],[0,0,.32,.028]],8,(t,w,x,y)=>{const k=y>.045?.42:y<-.05?1.25:1;return[k,k,k,0]},solid)
  for(let i=0;i<m.p.length;i+=3)m.p[i]*=.62
  for(const s of[-1,1]){tri(m,[0,0,.29],[s*.10,.02,.5],[s*.02,0,.43],[.8,.8,.8]);tri(m,[s*.05,-.02,-.24],[s*.17,-.03,-.10],[s*.05,-.02,-.13],[.8,.8,.8])}
  tri(m,[0,.10,-.16],[0,.19,.02],[0,.08,.10],[.7,.7,.7]);return m.geometry()
}
const white=[.93,.93,.90],black=[.035,.035,.04],yellow=[.75,.55,.08]
function egretStanding(night){ // faces -Z, feet at y 0
  const m=new Mesher(),b=night?[.15,.075,.05]:white,leg=night?[.25,.24,.12]:black,h=night?.24:.33
  m.tube([[0,h-.04,.30,.008],[0,h+.0,.22,.045],[0,h+.05,.09,.088],[0,h+.09,-.05,.092],[0,h+.12,-.15,.055],[0,h+.15,-.19,.03]],10,(t,w)=>[b[0]*(1-.12*Math.sin(w*4+t*9)),b[1]*(1-.12*Math.sin(w*4+t*9)),b[2]*(1-.12*Math.sin(w*4+t*9)),0],solid)
  const neck=night?[[0,h+.12,-.15,.055],[0,h+.19,-.2,.05],[0,h+.25,-.19,.043],[0,h+.28,-.23,.036],[0,h+.275,-.28,.018]]:[[0,h+.12,-.15,.045],[0,h+.17,-.22,.028],[0,h+.24,-.21,.022],[0,h+.31,-.155,.02],[0,h+.38,-.155,.019],[0,h+.415,-.19,.025],[0,h+.405,-.235,.017]]
  m.tube(neck,8,flat(b),solid);const e=neck[neck.length-1]
  m.tube([[0,e[1],e[2]+.01,.012],[0,e[1]-.012,e[2]-.05,.007],[0,e[1]-.026,e[2]-(night?.07:.105),.0015]],5,flat(night?[.12,.14,.18]:black),solid)
  if(night)m.tube([[0,h+.30,-.2,.02],[0,h+.29,-.13,.012],[0,h+.25,-.08,.002]],5,flat([.05,.06,.09]),solid)
  for(const s of[-1,1]){m.tube([[s*.03,h+.02,.02,.012],[s*.033,h*.52,.045,.006],[s*.033,.01,.0,.006]],5,flat(leg),solid);for(const a of[-.5,0,.5])m.tube([[s*.033,.006,0,.005],[s*.033+Math.sin(a)*.06,.004,-Math.cos(a)*.065,.002]],3,flat(night?leg:yellow),solid)
    for(let k=0;k<5;k++)tri(m,[s*(.075-.01*k),h+.12-.02*k,-.06+.02*k],[s*(.092-.008*k),h+.0-.01*k,.1+.02*k],[s*.02,h+.01-.012*k,.3+.012*k],b.map(v=>v*(.94-.07*(k%2))))}
  return m.geometry()
}
function egretFlying(){
  const m=new Mesher();m.tube([[0,-.02,.34,.01],[0,0,.22,.05],[0,.0,.03,.085],[0,0,-.14,.075],[0,-.03,-.23,.05],[0,.005,-.27,.036],[0,.04,-.26,.028],[0,.045,-.33,.027],[0,.035,-.37,.014]],9,flat(white),solid)
  m.tube([[0,.036,-.36,.01],[0,.026,-.48,.001]],4,flat(black),solid);for(const s of[-1,1])m.tube([[s*.025,-.02,.25,.009],[s*.03,-.02,.5,.005],[s*.03,-.035,.62,.004]],4,flat(black),solid);return m.geometry()
}
function wing(c,span=1){ // root at origin along +X, leading edge -Z; tint alpha unused
  const m=new Mesher(),o=0,n=7,w1=1-20/2048,w2=20/1536
  for(let i=0;i<=n;i++){const t=i/n,x=t*span,lead=-.03-.09*Math.sin(t*Math.PI*.8)+.14*t*t,ch=lerp(.30,.05,Math.pow(t,2.4)),y=.05*Math.sin(t*2.6);m.v(x,y,lead,0,1,0,w1,w2,...c,0);m.v(x,y-.015,lead+ch*.5,0,1,0,w1,w2,...c,0);m.v(x+.02,y-.03,lead+ch*(i%2?.92:1),0,1,0,w1,w2,...c.map(v=>v*.85),0)
    if(i)for(let k=0;k<2;k++){const a=(i-1)*3+k;m.i.push(a,a+1,a+3,a+1,a+4,a+3)}}
  return m.geometry()
}
export function life(ctx,mats){
  const r=random(8812),R=(a,b)=>a+(b-a)*r(),mat=mats.leaf,cam=ctx.camera
  // --- fish in loose schools, lane by lane
  const fish=[];for(const [x,z,rz,n,koi] of[[-1.3,14,5,9,1],[1.2,4,4,8,0],[-1.6,-9,5,10,1],[1.5,-20,5,9,0],[0,29,6,10,1],[-1,-34,5,8,0]])for(let i=0;i<n;i++)fish.push({x,z,rz:rz*R(.55,1.1),rx:R(.5,1.5),ph:i*.13+R(0,.55),sp:(n%2?1:-1)*R(.05,.075),s:koi&&i<3?R(.24,.34):R(.09,.17),y:R(.075,.125),c:koi&&i<3?[[.95,.24,.04],[.95,.85,.72],[.9,.42,.07]][i]:[.13*R(.8,1.3),.15,.09]})
  const school=flock(ctx,fishBody(),mat,fish.length,{colors:fish.map(f=>f.c),reflect:false})
  // --- egrets
  const ground=[[-2.3,.10,8.6,-1.3],[2.1,.08,-10.5,1.35],[-2.4,.10,-23,-1.0]],stand=flock(ctx,egretStanding(false),mat,ground.length,{cast:true}),fly=flock(ctx,egretFlying(),mat,ground.length+1,{cast:true}),beat=flock(ctx,wing(white,.52),mat,(ground.length+1)*2,{cast:true})
  const heron=flock(ctx,egretStanding(true),mat,1,{cast:true});pose(heron,0,6.6,.2,11.6,1.9,0,0,1)
  const birds=ground.map(h=>({h,on:0,t:0,p:new T.Vector3(...h.slice(0,3)),v:new T.Vector3(),yaw:h[3],k:0})),way=[[0,5,-14],[1,12,-34],[-24,17,-62],[-30,19,-20],[-4,15,18]],G=new T.Vector3()
  const wings=(i,x,y,z,yaw,pitch,roll,flap)=>{for(const s of[-1,1])pose(beat,i*2+(s+1)/2,x,y+.03,z,yaw,pitch,roll+s*flap,1,s)}
  // --- far birds
  const far=flock(ctx,wing([.16,.18,.2],.5),mat,44,{reflect:false}),herd=Array.from({length:22},(_,i)=>({a:R(0,tau),d:R(12,34),y:R(24,40),s:R(.6,1.2),w:R(.05,.08),p:R(0,9)}))
  // --- dragonflies, leaves, seeds
  const drags=dragonflies(ctx,Array.from({length:10},(_,i)=>i%3?[.85,.07,.03]:[.12,.35,.75])),spots=[[-2.6,11],[2.5,15],[-2.4,2],[2.3,-4],[-2.2,-14],[2.6,24],[-2.8,20],[2.4,-18],[-2.5,-27],[2.6,33]]
  const q=new Mesher();q.leaf(-.5,0,0,0,0,1,.5,{id:cell.bits,quarter:0,bend:.5,seg:2,cross:2,s0:0,s1:0,ao:1});const leaves=flock(ctx,q.geometry(),mat,56,{reflect:false}),fall=Array.from({length:56},()=>({x:R(-3.6,4),z:R(-42,40),h:R(6,11),t:R(0,40),d:R(13,22),s:R(.06,.11),p:R(0,9)}))
  const f=new Mesher();f.leaf(0,-.5,0,0,Math.PI/2,1,1,{id:cell.bits,quarter:3,bend:0,fold:0,seg:1,cross:1,s0:0,s1:0,ao:1.3,roll:0});const seeds=flock(ctx,f.geometry(),mat,110,{reflect:false}),fluff=Array.from({length:110},()=>({x:R(-4,4),y:R(.4,6),z:R(-40,40),v:R(.05,.16),s:R(.012,.026),p:R(0,40)}))
  let primed=false
  ctx.update((t,dt)=>{
    const cx=cam.position.x,cz=cam.position.z
    for(let i=0;i<fish.length;i++){const f=fish[i],dash=.55*Math.sin(t*.37+f.ph*5)+.25*Math.sin(t*.83+i),a=f.ph+(t+dash*1.6)*f.sp*tau*.5+.3*Math.sin(t*.23+f.ph*3),d=Math.sign(f.sp);let x=f.x+f.rx*Math.sin(a),z=f.z+f.rz*Math.cos(a);const ex=x-cx,ez=z-cz,l=Math.hypot(ex,ez),k=l<1.3?(1.3-l)*.8/(l+.05):0;x+=ex*k;z+=ez*k
      pose(school,i,x,f.y,z,Math.atan2(-d*f.rx*Math.cos(a),d*f.rz*Math.sin(a))+(.13+.05*Math.cos(t*.37+f.ph*5))*Math.sin(t*6.2+i+dash*4),.05*Math.sin(t*.4+i),.12*Math.sin(a*2),f.s)}
    school.instanceMatrix.needsUpdate=true
    // One egret cruises along the street; the others stand until somebody wades too close.
    const u=t*.115,cxx=1.1*Math.sin(u*1.7),czz=-4-24*Math.cos(u),yaw=Math.atan2(-(1.1*1.7*Math.cos(u*1.7)),-(24*Math.sin(u))),fy=5.4+1.1*Math.sin(u*2.3)
    const glide=smooth(-.2,.5,Math.sin(t*.7)),fl=lerp(.12,.75*Math.sin(t*11),glide)
    pose(fly,0,cxx,fy-.05*Math.sin(t*11)*glide,czz,yaw,0,.12*Math.sin(u*1.7),1.15);wings(0,cxx,fy,czz,yaw,0,.12*Math.sin(u*1.7),fl)
    for(let i=0;i<birds.length;i++){const b=birds[i],h=b.h
      if(!b.on){const near=Math.hypot(cx-h[0],cz-h[2]);if(primed&&near<4.2){b.on=1;b.k=0;b.t=0;b.p.set(h[0],h[1]+.3,h[2]);b.v.set((h[0]-cx)*.4,2.4,(h[2]-cz)*.4)}
        // A slow step now and then, body first held still, then set down.
        const T0=8+i*1.7,u=t/T0+i*.4,k=Math.floor(u),e=smooth(.72,.9,u-k),w=n=>(noise(n*3.7+i*11,2)-.5)*.5,sx=lerp(w(k),w(k+1),e),sz=lerp(w(k+40),w(k+41),e),up=.025*Math.sin(Math.PI*e)
        pose(stand,i,h[0]+sx,h[1]+up,h[2]+sz,h[3]+.25*Math.sin(t*.13+i*2)+.12*smooth(.6,.9,Math.sin(t*.4+i)),.05*smooth(.7,.95,Math.sin(t*.31+i*3)),0,1.12);pose(fly,i+1,0,-9,0,0,0,0,0);wings(i+1,0,-9,0,0,0,0,0)}
      else{b.t+=dt;const last=b.k>=way.length;if(last)G.set(h[0],h[1]+.35,h[2]);else G.fromArray(way[b.k]);G.sub(b.p);const l=G.length();if(l<(last?.35:4)){if(last){b.on=0;continue}b.k++}
        G.multiplyScalar(clip(last?l*.9:5.5,.8,5.5)/l).sub(b.v);b.v.addScaledVector(G,Math.min(1,dt*(last?2.4:.9)));b.p.addScaledVector(b.v,dt);const y=Math.atan2(-b.v.x,-b.v.z),w=.85*Math.sin(b.t*12.5);pose(stand,i,0,-9,0,0,0,0,0);pose(fly,i+1,b.p.x,b.p.y,b.p.z,y,clip(b.v.y*.12,-.4,.5),0,1.12);wings(i+1,b.p.x,b.p.y,b.p.z,y,clip(b.v.y*.12,-.4,.5),0,w)}
    }
    primed=true;stand.instanceMatrix.needsUpdate=fly.instanceMatrix.needsUpdate=beat.instanceMatrix.needsUpdate=true
    for(let i=0;i<22;i++){const b=herd[i],a=b.a+t*b.w,x=-10+Math.cos(a)*b.d*1.6,z=-78+Math.sin(a)*b.d,y=b.y+Math.sin(t*.4+b.p),w=.5*Math.sin(t*7*b.s+b.p)*smooth(-.4,.3,Math.sin(t*.5+b.p))+.1;for(const s of[-1,1])pose(far,i*2+(s+1)/2,x,y,z,-a-Math.PI,0,s*w,b.s,s*b.s)}
    far.instanceMatrix.needsUpdate=true
    for(let i=0;i<10;i++){const c=spots[i],f=flight(noise,i,t,[c[0],.75,c[1]],[2,.8,3.4],2.3+i*.16);drags.set(i,f.x,f.y,f.z,f.yaw,f.pitch,f.roll,t,1.2,f.effort)}
    drags.flush()
    for(let i=0;i<56;i++){const f=fall[i],a=((t+f.t)%f.d)/f.d,y=lerp(f.h,water+.015,Math.min(1,a*1.25)),air=y>water+.02?1:0,w=t*1.9+f.p;pose(leaves,i,f.x+air*.45*Math.sin(w)+(1-a)*-1.2+.9,y,f.z+.4*Math.cos(w*.8)*air+a*1.6,f.p+t*.7*air,air*.9*Math.sin(w*1.1),air*.9*Math.cos(w),f.s*smooth(0,.03,a)*smooth(1,.95,a))}
    leaves.instanceMatrix.needsUpdate=true
    for(let i=0;i<110;i++){const f=fluff[i],z=((f.z+t*f.v*2.4+44)%84+84)%84-42;P.set(f.x+.5*Math.sin(t*.21+f.p),f.y+.35*Math.sin(t*.17+f.p*2),z);S.setScalar(f.s);seeds.setMatrixAt(i,M.compose(P,cam.quaternion,S))}
    seeds.instanceMatrix.needsUpdate=true
  })
}
