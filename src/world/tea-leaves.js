// Fallen leaves of the hill. Each is a thin body in the physics world; before every step the air acts on it as on a thin plate:
// pressure across the blade by angle of attack, attacking ahead of the middle, so that it flutters, side-slips and tumbles by itself.
// Real weights (dry about 75 g a square metre, wet 150) give the real fall of about one metre a second.
import * as T from 'three/webgpu'
import {attribute,float,output,positionLocal,positionView,select,smoothstep,uv,varying,vec3,vec4} from 'three/tsl'
import {random} from '../kit.js'
import {RAPIER} from '../engine/physics.js'
import {Mesher,cell,cellUV,leafMaterial,lerp,tau,white} from './nature-parts.js'
import {airflow,inside} from './tea-leaves-wind.js'
import {height} from './tea-terrain-hill.js'
import {stairs,stream} from './tea-plan.js'

const RHO=1.2,HEAVY=100                       // weights and forces times a hundred: same motion, kinder numbers
const GROUND=8<<16|1,TOUCH=8<<16|3
// Shapes: cell, width by length, lengthwise curl, fold along the midrib, cupping, twist, size range in metres.
const kinds=[
  {id:cell.oneBroad,w:.5,curl:.18,fold:.12,cup:.05,twist:.12,size:[.10,.155],stem:.2},
  {id:cell.oneDry,w:.5,curl:.36,fold:.22,cup:.3,twist:.5,size:[.09,.145],stem:.24},
  {id:cell.oneCamphor,w:.48,curl:.24,fold:.05,cup:-.14,twist:-.35,size:[.08,.115],stem:.3},
  {id:cell.oneBamboo,w:.13,curl:.22,fold:.10,cup:0,twist:.8,size:[.12,.17],stem:.04}]
// Unit leaf, stem at +z, tip at -z, upper side +y.
const bladeAt=(k,s,t)=>{const u=t-.5,q=k.twist*u,x=s*k.w*.5,y=k.fold*Math.abs(x)+k.cup*x*x*4-k.curl*(u*u*4-.33)*.32;return[x*Math.cos(q)-y*Math.sin(q),y*Math.cos(q)+x*Math.sin(q),-u]}
function shapes(){
  const m=new Mesher(),form=[],hulls=[]
  kinds.forEach((k,n)=>{
    const o=m.count,N=6,C=4
    for(let j=0;j<=N;j++)for(let i=0;i<=C;i++){const s=i/C*2-1,t=j/N,p=bladeAt(k,s,t),c=cellUV(k.id,i/C,t),a=lerp(.8,1.05,t)*(1-.12*(1-Math.abs(s)));m.v(...p,0,1,0,c[0],c[1],a,a,a,0);if(i&&j){const A=o+(j-1)*(C+1)+i-1,B=A+C+1;m.i.push(A,A+1,B,A+1,B+1,B)}}
    const b=bladeAt(k,0,0),e=k.stem;m.tube([[b[0],b[1],b[2]-.04,.011],[b[0]*.5,b[1]+e*.08,b[2]+e*.5,.011],[0,b[1]+e*.3,b[2]+e,.014]],3,()=>[.42,.34,.16,0],{flute:0,solid:true})
    while(form.length<m.count)form.push(n)
    // Hull: the outline at five places along the blade, a millimetre or so thick.
    const h=[];for(const t of[.03,.25,.5,.75,.97]){const w=.3+.6*Math.sin(Math.PI*Math.min(1,.12+t*.86));for(const s of[-w,w]){const p=bladeAt(k,s,t);h.push(p[0],p[1]-.012,p[2],p[0],p[1]+.012,p[2])}}
    hulls.push(h)
  })
  const o=m.count;for(let i=0;i<9;i++){const a=i*2.4,e=lerp(-.3,1.35,i/8),c=Math.cos(e),x=Math.cos(a)*c,y=Math.sin(e),z=Math.sin(a)*c,b=m.count,w=.07;m.v(0,0,0,0,1,0,...white,1,.96,.86,0);m.v(x-z*w,y,z+x*w,x,y,z,...white,1.2,1.15,1,0);m.v(x+z*w,y+.05,z-x*w,x,y,z,...white,1.2,1.15,1,0);m.i.push(b,b+1,b+2)}
  m.tube([[0,-.5,0,.02],[0,-.25,0,.06],[0,.02,0,.02]],4,()=>[.45,.32,.18,0],{flute:0,solid:true});while(form.length<m.count)form.push(4)
  const g=m.geometry();g.computeVertexNormals();g.setAttribute('form',new T.Float32BufferAttribute(form,1));return{g,hulls}
}
const Q=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3(),X=new T.Vector3(),M=new T.Matrix4(),S=new T.Vector3()

export function leaves(ctx){
  const {later,now}=ctx,r=random(later?641:640),R=(a,b)=>a+(b-a)*r(),phys=ctx.physics,blow=airflow(ctx,later?3.3:2.9)
  const COUNT=later?230:170,SEEDS=later?14:0,MOST=later?34:11,sigma=later?.046:.11,SPARE=24
  const {g:geo,hulls}=shapes(),wind={x:0,y:0,z:0},imp={x:0,y:0,z:0},vel={x:0,y:0,z:0},spin={x:0,y:0,z:0},cam=ctx.camera
  // --- where a leaf may lie: tops of floors, treads, walls and benches under a point
  const top=(x,z,y)=>{let h=-99
    for(const [x0,z0,x1,z1,a,b] of ctx.floors)if(x>x0&&x<x1&&z>z0&&z<z1){let k=a;if(Math.abs(b-a)>.02){const rise=Math.abs(b-a),n=Math.round(rise/(rise/(z1-z0)>.55?.2:.16)),i=Math.floor((z-z0)/(z1-z0)*n);k=Math.min(a,b)+((b>a?i:n-1-i)+1)*rise/n}if(k<=y+.05&&k>h)h=k}
    for(const o of ctx.solids)if(x>o[0]&&x<o[3]&&z>o[2]&&z<o[5]&&o[4]<=y+.05&&o[4]>h)h=o[4]
    for(const o of ctx.obstacles)if(x>o[0]&&x<o[2]&&z>o[1]&&z<o[3]&&o[5]<=y+.05&&o[5]>h)h=o[5]
    return h}
  const free=(x,y,z,e=.06)=>!ctx.obstacles.some(o=>x>o[0]-e&&x<o[2]+e&&z>o[1]-e&&z<o[3]+e&&y>(o[4]??0)-e&&y<(o[5]??2.6)-.01)&&!ctx.solids.some(o=>x>o[0]-e&&x<o[3]+e&&z>o[2]-e&&z<o[5]+e&&y>o[1]-e&&y<o[4]-.01)
  // --- first leaves: most at wall feet, in corners and at the sides of the treads, as the wind left them
  const near=(a,b,w)=>r()<.5?a+r()*r()*w:b-r()*r()*w,step=s=>{const i=r()*20|0;return[near(s.x0+.08,s.x1-.08,.7),s.y+3,s.z-(i+R(.25,.9))*.32]}
  const beds=[[26,()=>[R(-6.8,8.8),7,4.52-r()*r()*.9]],[12,()=>[R(6.6,8.85),7,R(2.6,4.5)]],[20,()=>[R(-6.8,8.8),7,R(-2.9,4.4)]],[14,()=>[R(-8.7,8.7),3.4,15.08+r()*r()*1.1]],[14,()=>[R(-8.7,8.7),3.4,21.4-r()*r()*.9]],[16,()=>[R(-7,8),3.4,R(15.4,21)]],
    [20,()=>step(stairs.one)],[10,()=>step(stairs.two)],[12,()=>step(stairs.three)],[8,()=>[near(-1.4,1.4,.5),3.4,R(11,15)]],[16,()=>[R(-4.7,4.7),.3,R(28.2,33.6)]],[12,()=>[R(-4.6,4.6),9.8,R(-16.8,-9.6)]],[later?14:3,()=>later?[R(1.8,8.6),6.6,R(4.9,14.7)]:[R(3,4.4),6.6,R(4.8,6)]]]
  const sum=beds.reduce((a,b)=>a+b[0],0),site=()=>{let k=r()*sum;for(const [w,f] of beds)if((k-=w)<0)return f();return beds[2][1]()}
  // Later: leaves in the brook ride on it and leave over the end of the lane.
  const brook=(x,z,y)=>{for(let i=1;i<stream.length;i++){const a=stream[i-1],b=stream[i],dx=b[0]-a[0],dz=b[2]-a[2],l2=dx*dx+dz*dz,u=((x-a[0])*dx+(z-a[2])*dz)/l2;if(u<0||u>1)continue;const l=Math.sqrt(l2),d=((x-a[0])*dz-(z-a[2])*dx)/l;if(Math.abs(d)<.42&&y<lerp(a[1],b[1],u)+.03){wind.x=dx/l*.4-dz/l*-d*.2;wind.z=dz/l*.4+dx/l*-d*.2;wind.y=lerp(a[1],b[1],u);return true}}return false}
  // Colours for the green drawings: gold, straw, rust, and some that came down still green.
  const tints=[[6,1.9,1.1],[5.2,1.75,1.3],[5.2,1.05,.8],[2.6,1.5,1],[1.1,1.05,1]]
  // --- the bodies
  const list=[]
  for(let i=0;i<COUNT;i++){
    const q=r(),kind=q<.26?1:q<.58?0:q<.87?2:3,k=kinds[kind],L=R(...k.size),A=L*L*k.w*.72,spare=i<SPARE;let p,y=-99
    if(!spare)for(let n=0;n<30;n++){p=site();y=top(p[0],p[2],p[1]);if(y>-50&&free(p[0],y+.02,p[2]))break;y=-99}
    const up=r()<.6?0:Math.PI;Q.setFromEuler(E.set(up,r()*tau,0))
    const pts=hulls[kind],h=new Float32Array(pts.length);let low=9;for(let j=0;j<h.length;j++)h[j]=pts[j]*L;for(let j=1;j<h.length;j+=3)low=Math.min(low,up?-h[j]:h[j])
    const at=y<-50?[i*.5-20,-45,60]:[p[0],y-low+.0015,p[2]],mass=sigma*R(.8,1.25)*A*HEAVY,view={position:new T.Vector3(...at),quaternion:Q.clone()}
    const body=phys.body({kind:'leaf',at,turn:Q.toArray(),shapes:[{hull:h}],mass,friction:later?.55:.85,bounce:.02,drag:0,spinDrag:.15,group:TOUCH,view,asleep:true})
    list.push({b:body,view,L,W:L*k.w,A:A*HEAVY,m:mass,shape:kind,camber:R(.10,.24)*(k.cup<0?-1:1),hold:later?R(1.25,2.3):R(1.9,3),parked:y<-50,awake:false,air:false,calm:0,touch:0,h:0,floor:y,px:0,py:0,pz:0,grow:1,age:0,turn:i})
    const c=tints[r()*tints.length|0],e=R(.8,1.15)*(later?1:2.7);list[i].c=kind===1?[e*R(1,1.7),e*R(.85,1.25),e*.8]:kind===3?[e*3.6,e*1.45,e]:c.map((v,j)=>v*e*(now?[.95,1.3,1.1][j]:1))
  }
  // --- aerodynamics, before every step of a sixtieth of a second
  let tick=0;const ray=new RAPIER.Ray({x:0,y:0,z:0},{x:0,y:-1,z:0}),clear=new RAPIER.Ray({x:0,y:0,z:0},{x:0,y:0,z:0})
  const under=(x,y,z)=>{ray.origin.x=x;ray.origin.y=y+.02;ray.origin.z=z;const h=phys.world.castRay(ray,5,true,undefined,GROUND);return h?Math.max(0,h.timeOfImpact-.02):5}
  // Outside the boxes that stand for the terraces the drawn slope itself is the ground: there a leaf just comes to lie.
  const rest={x:0,y:0,z:0},wild=(x,z)=>x>13.6||x<-13.6||z>34.25||z<-19
  const wake=l=>{l.b.rb.wakeUp();l.awake=true;l.calm=0;l.b.still=false}
  phys.force((dt,t)=>{
    tick++
    for(const l of list){
      if(l.parked)continue
      const rb=l.b.rb,p=l.b.pos
      if(!l.awake){if(l.wild)continue // lying: now and then ask whether the wind is strong enough to take it
        if((tick+l.turn)%8)continue
        blow(p.x,p.y,p.z,t,.03,wind);if(Math.hypot(wind.x,wind.z)+Math.max(0,wind.y)>l.hold)wake(l);else continue}
      rb.linvel(vel);rb.angvel(spin);l.age+=dt
      if(vel.x**2+vel.y**2+vel.z**2>20){const k=1.5/Math.hypot(vel.x,vel.y,vel.z);vel.x*=k;vel.y*=k;vel.z*=k;rb.setLinvel(vel,false)} // squeezed out between two boxes
      // What the last step did beyond air and weight was a touch of the ground.
      l.touch=Math.abs(vel.x-l.px)+Math.abs(vel.y-l.py)+Math.abs(vel.z-l.pz)>.03?8:Math.max(0,l.touch-1)
      const v2=vel.x**2+vel.y**2+vel.z**2,w2=spin.x**2+spin.y**2+spin.z**2
      if((tick+l.turn)%4===0){if(!l.wild&&wild(p.x,p.z)){l.wild=true;rb.collider(0).setCollisionGroups(0)}
        if(l.wild){l.h=p.y-height(p.x,p.z)-.012;l.floor=p.y-l.h;if(l.h<=0){rb.setLinvel(rest,false);rb.setAngvel(rest,false);rb.sleep();l.awake=l.air=false;continue}}else{l.h=under(p.x,p.y,p.z);l.floor=p.y-l.h}}
      const afloat=later&&l.touch&&brook(p.x,p.z,p.y)
      if(afloat){const k=l.m*.12;imp.x=(wind.x-vel.x)*k;imp.z=(wind.z-vel.z)*k;imp.y=l.m*(9.81*dt+Math.max(-.05,Math.min(.1,(wind.y+.004-p.y)*2))-vel.y*.5);rb.applyImpulse(imp,false);imp.x=-spin.x*.1;imp.y=-spin.y*.1;imp.z=-spin.z*.1;spin.x+=imp.x;spin.y+=imp.y;spin.z+=imp.z;rb.setAngvel(spin,false);l.px=l.py=l.pz=9;continue}
      blow(p.x,p.y,p.z,t,l.h,wind)
      // On the ground it holds until the wind beats its grip, and comes to rest within half a second: the solver alone would let
      // so light a thing rock for ever.
      if(l.touch&&v2<.16&&Math.hypot(wind.x,wind.z)+Math.max(0,wind.y)<l.hold*.85){
        const k=Math.max(.45,.94-l.calm*.016),f=(k-1)*l.m;spin.x*=k;spin.y*=k;spin.z*=k;rb.setAngvel(spin,false);imp.x=vel.x*f;imp.y=0;imp.z=vel.z*f;rb.applyImpulse(imp,false);l.px=vel.x*k;l.py=vel.y-9.81*dt;l.pz=vel.z*k
        if(++l.calm>36&&v2<.03||l.calm>100){rb.sleep();l.awake=l.air=false}continue}
      l.calm=0
      const q=l.b.quat,x=q.x,y=q.y,z=q.z,w=q.w
      // Axes of the blade: a across, n through it, c along towards the stem.
      const ax=1-2*(y*y+z*z),ay=2*(x*y+w*z),az=2*(x*z-w*y),nx=2*(x*y-w*z),ny=1-2*(x*x+z*z),nz=2*(y*z+w*x),cx=2*(x*z+w*y),cy=2*(y*z-w*x),cz=1-2*(x*x+y*y)
      const ux=wind.x-vel.x,uy=wind.y-vel.y,uz=wind.z-vel.z,ua=ux*ax+uy*ay+uz*az,uc=ux*cx+uy*cy+uz*cz,along=Math.hypot(ua,uc)+1e-4
      const lying=l.touch>0,bow=lying?Math.abs(l.camber)*(ny>0?1:-1):l.camber
      const un=ux*nx+uy*ny+uz*nz+bow*along,U=Math.hypot(un,along),sa=Math.abs(un)/U,ca=along/U,press=.5*RHO*l.A*U
      const oa=spin.x*ax+spin.y*ay+spin.z*az,on=spin.x*nx+spin.y*ny+spin.z*nz,oc=spin.x*cx+spin.y*cy+spin.z*cz
      let N=press*1.3*(1+1.1*ca)*un
      const most=Math.abs(un)*l.m*.65/dt;N=Math.max(-most,Math.min(most,N))
      // Centre of pressure: a fifth of the chord ahead at small angles, in the middle when broadside. The stem pulls the weight back.
      const chord=(Math.abs(ua)*l.W+Math.abs(uc)*l.L)/along,off=.2*chord*(1-sa),ra=-ua/along*off,rc=-uc/along*off-.045*l.L
      let ta=-rc*N,tc=ra*N,tn=0
      ta-=.5*RHO*l.A*l.L*l.L*oa*(.12*U+.045*l.L*Math.abs(oa));tc-=.5*RHO*l.A*l.W*l.W*oc*(.12*U+.045*l.W*Math.abs(oc));tn-=.5*RHO*l.A*l.L*l.L*on*.05*U
      // Turning blade: lift across the flight, as on a spinning ball.
      const turn=Math.min(.5*RHO*.75*l.A*(l.W+l.L)*.5,.25*l.m/dt/(Math.sqrt(w2)+1)),fa=turn*oc*un,fc=-turn*oa*un;N+=turn*(oa*uc-oc*ua)
      // Air that has to move with the blade makes it slower to start across itself.
      if(!lying)N-=(N-l.m*9.81*ny)*.05/(l.m/l.A+.05)
      const skin=Math.min(press*(.06+.05*Math.max(0,U-1.5)),.4*l.m/dt),fx=N*nx+(fa+skin*ua)*ax+(fc+skin*uc)*cx,fy=N*ny+(fa+skin*ua)*ay+(fc+skin*uc)*cy,fz=N*nz+(fa+skin*ua)*az+(fc+skin*uc)*cz
      const fast=Math.min(.3,Math.max(0,Math.sqrt(v2)-2.4)*.2)*l.m // a real leaf seldom goes faster: it turns broadside
      imp.x=fx*dt-vel.x*fast;imp.y=fy*dt-vel.y*fast;imp.z=fz*dt-vel.z*fast;rb.applyImpulse(imp,false)
      l.px=vel.x+imp.x/l.m;l.py=vel.y+imp.y/l.m-9.81*dt;l.pz=vel.z+imp.z/l.m
      const j=dt*.72;imp.x=(ta*ax+tn*nx+tc*cx)*j;imp.y=(ta*ay+tn*ny+tc*cy)*j;imp.z=(ta*az+tn*nz+tc*cz)*j;rb.applyTorqueImpulse(imp,false)
      if(w2>900){const k=30/Math.sqrt(w2);spin.x*=k;spin.y*=k;spin.z*=k;rb.setAngvel(spin,false)}
    }
  })
  // --- who is seen, and where new ones let go
  const ahead=new T.Vector3()
  const seen=(x,y,z,far=26)=>{
    V.set(x,y,z).sub(cam.position);const d=V.length();if(d<.5)return true;if(d>far||V.dot(ahead)<.05)return false
    const n=1/d;X.copy(V).multiplyScalar(n);V.set(x,y,z).project(cam);if(Math.abs(V.x)>1.1||Math.abs(V.y)>1.12)return false
    clear.origin.x=cam.position.x;clear.origin.y=cam.position.y;clear.origin.z=cam.position.z;clear.dir.x=X.x;clear.dir.y=X.y;clear.dir.z=X.z
    const h=phys.world.castRay(clear,d-.15,true,undefined,GROUND);return!h}
  // Real foliage over the ways: a leaf that lets go there is born among others.
  const twigs=[[-3.7,5.1,29.2],[-2.5,5.5,29.4],[-1.7,5.4,29.6],[-4.4,4.6,29.3],[8.6,8.7,-1.4],[7,9.2,-.9],[5.9,9.1,-.5],[8,8.9,-1.2]]
  ctx.scene.updateMatrixWorld()
  const move=(l,x,y,z,vx,vy,vz,grow)=>{
    Q.setFromEuler(E.set(R(-1.2,1.2)+(r()<.3?Math.PI:0),r()*tau,R(-1.2,1.2)));const b=l.b,rb=b.rb
    rb.setTranslation(V.set(x,y,z),true);rb.setRotation(Q,true);rb.setLinvel(V.set(vx,vy,vz),true);rb.setAngvel(V.set(R(-4,4),R(-2,2),R(-4,4)),true)
    b.pos.set(x,y,z);b.p0.set(x,y,z);b.quat.copy(Q);b.q0.copy(Q);l.view.position.set(x,y,z);l.view.quaternion.copy(Q);b.still=false
    if(l.wild)rb.collider(0).setCollisionGroups(TOUCH);l.wild=false;l.parked=false;l.awake=l.air=true;l.touch=l.calm=0;l.h=2;l.px=vx;l.py=vy;l.pz=vz;l.grow=grow;l.age=0;l.shown=true}
  const out=l=>l.wild&&(!l.awake||Math.abs(l.b.pos.x)>26)||l.b.pos.y<-12||l.b.pos.z>52||l.age>90&&l.h>4
  const pick=()=>{ // a spare one, else the farthest of a few that lie unseen; those indoors mostly stay
    let best=null,far=5;for(const l of list)if(l.parked)return l
    for(let i=0;i<10;i++){const l=list[r()*COUNT|0],p=l.b.pos,d=Math.hypot(p.x-cam.position.x,p.y-cam.position.y,p.z-cam.position.z);if(l.awake||d<far||inside(p.x,p.y,p.z)&&(now||r()<.8)||seen(p.x,p.y,p.z))continue;best=l;far=d}
    return best}
  function release(t,first){
    const l=pick();if(!l)return
    for(let n=0;n<9;n++){
      let x=0,y=0,z=0,vx=0,vy=-.1,vz=0,grow=1
      const p=twigs[r()*twigs.length|0];X.set(...p)
      if(n<2){blow(p[0],p[1]-1.5,p[2],t,2,wind);if(!seen(p[0]+wind.x*1.6,p[1]-1.7,p[2]+wind.z*1.6,14))continue
        x=p[0]+R(-.5,.5);y=p[1]+R(-.4,.1);z=p[2]+R(-.4,.4)}
      else{ // from the trees up the wind: pick a free spot before the eye, go back along the wind and up until out of sight
        const f=Math.atan2(ahead.x,ahead.z)+R(-.7,.7),d=R(1.3,first||r()<.7?3.6:9),gx=cam.position.x+Math.sin(f)*d,gz=cam.position.z+Math.cos(f)*d,gy=cam.position.y+R(-1.1,.7);if(!free(gx,gy,gz,.2)||inside(gx,gy,gz)||!seen(gx,gy,gz))continue
        let k=first?R(1,6)|0:18,clearAt=false;x=gx;y=gy;z=gz
        while(k-->0){blow(x,y,z,t,2,wind);const X0=x,Z0=z;x-=wind.x*.3;z-=wind.z*.3;y+=.3;if(!free(x,y,z,.12)||inside(x,y,z)){x=X0;z=Z0;if(!free(x,y,z,.12)||inside(x,y,z)){clearAt=false;break}}clearAt=first||!seen(x,y,z,9);if(clearAt&&!first)break}
        if(!clearAt||Math.abs(x)>18||z<-20||z>36)continue
        vx=wind.x*.7;vy=-.6;vz=wind.z*.7;grow=0}
      if(under(x,y,z)<.6||!free(x,y,z,.15))continue
      move(l,x,y,z,vx,vy,vz,grow);return}
  }
  // --- drawing: one draw for all leaves and seeds, one for the soft dark under those on the ground
  const mat=leafMaterial(ctx,{wet:now});mat.positionNode=select(attribute('form','float').sub(attribute('pick','vec2').x).abs().lessThan(.5),positionLocal,vec3(0,-90,0))
  // Alpha above 1 tells the smoothing over time to trust this frame (see post.js): without it a leaf in flight is smeared away.
  mat.outputNode=vec4(output.rgb,varying(attribute('pick','vec2').y).add(1))
  const total=COUNT+SEEDS,mesh=new T.InstancedMesh(geo,mat,total),pickA=new Float32Array(total*2),col=new Float32Array(total*3);list.forEach((l,i)=>{pickA[i*2]=l.shape;col.set(l.c,i*3)})
  const flock=Array.from({length:SEEDS},(_,i)=>{pickA[(COUNT+i)*2]=4;pickA[(COUNT+i)*2+1]=.6;col.set([1.1,1.02,.86],(COUNT+i)*3);return{x:0,y:-50,z:0,vx:0,vy:0,vz:0,a:r()*tau,s:0,life:0,size:R(.016,.024)}})
  const picks=new T.InstancedBufferAttribute(pickA,2);picks.setUsage(T.DynamicDrawUsage);geo.setAttribute('pick',picks);mesh.instanceColor=new T.InstancedBufferAttribute(col,3)
  const plane=new T.PlaneGeometry(2,2);plane.rotateX(-Math.PI/2);const spot=new Float32Array(COUNT*4),spots=new T.InstancedBufferAttribute(spot,4);spots.setUsage(T.DynamicDrawUsage);plane.setAttribute('spot',spots)
  const dark=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false});dark.fog=false;dark.colorNode=vec3(0);dark.positionNode=positionLocal.mul(attribute('spot','vec4').w.abs().mul(.13)).add(attribute('spot','vec4').xyz)
  dark.opacityNode=smoothstep(1,.15,uv().mul(2).sub(1).length()).mul(attribute('spot','vec4').w).mul(float(later?.5:.6)).mul(smoothstep(9,5,positionView.z.negate()))
  const shade=new T.InstancedMesh(plane,dark,COUNT);for(let i=0;i<COUNT;i++)shade.setMatrixAt(i,M.identity());shade.renderOrder=1
  for(const m of[mesh,shade]){m.frustumCulled=false;m.castShadow=false;m.receiveShadow=m===mesh;m.userData.noReflect=true;ctx.scene.add(m)}
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.name='leaves'
  const put=(l,i)=>{const v=l.view;S.setScalar(l.parked?0:l.L*l.grow);const mx=v.position.x-spot[i*4],my=v.position.z-spot[i*4+2];pickA[i*2+1]=l.awake?Math.max(l.air?.8:0,Math.min(.8,(Math.abs(mx)+Math.abs(my))*60)):0;mesh.setMatrixAt(i,M.compose(X.copy(v.position),v.quaternion,S))
    const h=v.position.y-l.floor,k=l.parked||l.floor<-50?0:Math.max(0,1-h/.11)*Math.min(1,l.grow);spot[i*4]=v.position.x;spot[i*4+1]=l.floor+.005;spot[i*4+2]=v.position.z;spot[i*4+3]=k*(.6+l.L*4)}
  list.forEach(put)
  function drift(t,dt){ // seeds have no weight to speak of: they show the wind itself
    for(let i=0;i<SEEDS;i++){const s=flock[i];s.life-=dt
      if(s.life<=0||V.set(s.x,s.y,s.z).distanceTo(cam.position)>11){if(s.s>.02&&s.life>0){s.life=Math.min(s.life,1.2)}else{const f=Math.atan2(ahead.x,ahead.z)+R(-.8,.8),d=R(2.5,7);s.x=cam.position.x+Math.sin(f)*d;s.z=cam.position.z+Math.cos(f)*d;s.y=cam.position.y+R(-.6,1.6);s.life=R(9,18);s.s=0;if(inside(s.x,s.y,s.z)||!free(s.x,s.y,s.z,.2))s.life=.01}}
      blow(s.x,s.y,s.z,t,1,wind);const k=1-Math.exp(-dt*5);s.vx+=(wind.x-s.vx)*k;s.vy+=(wind.y-.12-s.vy)*k;s.vz+=(wind.z-s.vz)*k
      if(!free(s.x+s.vx*.12,s.y+s.vy*.12,s.z+s.vz*.12,.05)){s.vx*=-.2;s.vz*=-.2;s.vy=.15}
      s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;s.a+=dt*.5;s.s+=((s.life<1.5?0:1)-s.s)*(1-Math.exp(-dt*1.6))
      mesh.setMatrixAt(COUNT+i,M.compose(X.set(s.x,s.y,s.z),Q.setFromEuler(E.set(.35*Math.sin(s.a*1.7+i),s.a,.3*Math.sin(s.a*1.3+i*2))),S.setScalar(s.size*s.s)))}
  }
  let due=0,begun=false,sweep=0
  const state={flying:0,awake:0,list,flock}
  ctx.update((t,dt)=>{
    if(!phys.world||!(dt>0))return
    cam.getWorldDirection(ahead)
    if(!begun){begun=true
      // Railings of open pipe stop people, not leaves.
      phys.world.forEachCollider(c=>{const h=c.halfExtents?.(),p=c.translation();if(h&&!c.parent()&&Math.abs(h.y-.525)<.01&&h.z<.06&&(p.z<-9||p.z>21&&p.x<0))c.setCollisionGroups(1<<16|4)})
      for(let i=0;i<MOST*.4;i++)release(t,true)}
    let fly=0,up=0,shown=0;for(let i=0;i<COUNT;i++){const l=list[i],b=l.b;if(l.parked)continue
      const m=!b.rb.isSleeping();if(m&&!l.awake){l.awake=true;l.calm=0}else if(!m)l.awake=l.air=false
      if(l.grow<1)l.grow=Math.min(1,l.grow+dt*2.5)
      if(m){up++;l.air=l.h>.12;if(l.air){fly++;if((sweep+i)%6===0){const p=l.b.pos;l.shown=seen(p.x,p.y,p.z,15)}if(l.shown)shown++}}
      if(m||l.moved)put(l,i);l.moved=m}
    // One a frame: those blown out of the place go back among the spare ones once nobody sees them.
    const l=list[sweep=(sweep+1)%COUNT];if(!l.parked&&out(l)&&(l.b.pos.y<-12||!seen(l.b.pos.x,l.b.pos.y,l.b.pos.z,40))){l.parked=true;l.awake=l.air=false;l.b.rb.setTranslation(V.set(sweep*.5-20,-45,60),false);l.b.pos.copy(V);l.b.p0.copy(V);l.view.position.copy(V);l.b.rb.sleep();put(l,sweep)}
    due-=dt;if(due<=0){const g=blow(cam.position.x,cam.position.y+2,cam.position.z,t,3,wind);due=R(.6,1.4)/(later?2.4+6*g:1+2.6*g);if(fly<MOST&&shown<(later?5+9*g:2+4.5*g))release(t,false)}
    if(SEEDS)drift(t,dt)
    state.flying=fly;state.shown=shown;state.awake=up;mesh.instanceMatrix.needsUpdate=spots.needsUpdate=picks.needsUpdate=true
  })
  return state
}
