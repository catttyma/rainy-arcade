// OWNER: roofs-built. Things one uses on the roofs: washing (-wash), pigeon flag, watering can and the beds, wind chime. Loose bodies: -loose.
import * as T from 'three/webgpu'
import {positionLocal,positionWorld,renderGroup,sin,smoothstep,texture,uniform,uv,vec2,vec3} from 'three/tsl'
import {translate} from '../app/ui.js'
import {deeds} from '../deeds.js'
import {noiseA,seconds} from '../engine/shared.js'
import {gust,windDir} from '../engine/wind.js'
import {beds} from './roofs-plan.js'
import {Kit,palette,part,holder,blot,clamp,TAU} from './roofs-huts-kit.js'
import {keys,pendulum} from './tea-props-kit.js'
import {shade} from './roofs-huts-sheds.js'
import {washing} from './roofs-things-wash.js'
import {loose} from './roofs-things-loose.js'
import {things} from './things.js'
translate({'揮動鴿旗':'Wave the pigeon flag','再揮一下':'Wave it again','幫菜澆水':'Water the vegetables','輕撥風鈴':'Touch the wind chime'})
export async function build(ctx){
  const K=new Kit(52),M=palette(ctx);boxes(K,ctx,M);lights(K,ctx,M);washing(ctx,K,M);flag(K,ctx,M);can(K,ctx,M);chime(K,ctx,M);K.flush(ctx.root);things(ctx,loose(ctx.later))
}
// Foam boxes full of earth, on the grid agreed with roofs-nature: columns .62 m, rows .5 m, soil at .54, rims at .58.
function boxes(K,ctx,M){
  const {later}=ctx,y=.24,r=K.r;beds.forEach(([x0,z0,x1,z1],b)=>{for(let z=z0+.25,j=0;z<z1;z+=.5,j++)for(let i=0;i<5;i++){
    const x=x0+.3+i*.62,w=.29,d=.23,t=.032,blue=blot(i*1.9+b*7,j*1.3)>.66,m=blue?M.pvcBlue:M.foam,a=(r()-.5)*.03,top=.58+(r()-.5)*.012,gone=later&&r()<.22
    for(const s of [-1,1]){if(!(gone&&s>0))K.rbox(m,x,(y+top)/2,z+s*(d-t/2),w*2,top-y,t,0,a,0);K.rbox(m,x+s*(w-t/2),(y+top)/2,z,t,top-y,d*2-t*2,0,a,0);if(!blue)K.rbox(m,x+s*(w+.004),top-.05,z,.012,.035,.2,0,a,0)}
    K.surf(M.soil,5,4,(u,v)=>[x+(u-.5)*(w*2-t*1.6),.54+.03*(blot(x*5+u*3,z*5+v*3)-.5),z+(.5-v)*(d*2-t*1.6)])}})
}
// Two working lamps on bent pipes: over the vegetables and over the tea table.
function lights(K,ctx,M){
  for(const [x,y,z,X,Z,c,p] of [[4.75,.24,15.86,4.6,14.55,0xffc890,.7],[-1.12,0,16.85,-2.85,16.0,0xffb873,.6]]){const h=y+2.28,m=ctx.later?M.rust:M.iron;K.pipe(m,[[x,y,z],[x,h,z],[X,h+.12,Z],[X,h,Z]],.017);K.span(M.cement2,x-.09,x+.09,y,y+.07,z-.09,z+.09);shade(K,ctx,M,X,h-.12,Z,c,p,6.5);ctx.obstacles.push([x-.05,z-.05,x+.05,z+.05,y,h])}
}
// --- flag to call the pigeons: bamboo pole in a socket, red cloth as a small net of points ---
function flag(K,ctx,M){
  const {now,later,shared}=ctx,x=6.35,y=.24,z=8.1,len=4.5,U=11,V=7,W=1.55,H=.98
  K.span(M.cement2,x-.2,x+.2,y,y+.16,z-.2,z+.2);K.rod(M.iron,x,y+.1,z,x,y+.42,z,.05,10);ctx.obstacles.push([x-.12,z-.12,x+.12,z+.12,y,y+1.4])
  const g=holder(ctx,x,y+.3,z);part(ctx,k=>{const p=[];for(let i=0;i<=9;i++)p.push([0,i/9*len,0]);k.tube(M.cane,p,9,t=>.024-.011*t);for(let i=1;i<9;i++)k.rod(M.wood,0,i/9*len-.008,0,0,i/9*len+.008,0,.026-.011*i/9,9);k.lathe(M.steel,0,len,0,[[.02,0],[.022,.03],[.001,.05]],8);for(let i=0;i<9;i++)k.rod(M.cloth,0,1.05+i*.018,0,0,1.06+i*.018,0,.027,8)},g,0,0,0,{cast:true})
  const N=U*V,P=new Float32Array(N*3),O=new Float32Array(N*3),I=[],T0=len-.06,at=(i,j)=>j*U+i;for(let j=0;j<V;j++)for(let i=0;i<U;i++)P.set([x+i*W/(U-1),y+.3+T0-j*H/(V-1),z+.05*Math.sin(i)],at(i,j)*3);O.set(P)
  for(let j=0;j<V-1;j++)for(let i=0;i<U-1;i++){const a=at(i,j);I.push(a,a+U,a+U+1,a,a+U+1,a+1)}
  const geo=new T.BufferGeometry(),A=new T.BufferAttribute(P,3).setUsage(T.DynamicDrawUsage);geo.setAttribute('position',A);geo.setAttribute('normal',new T.BufferAttribute(new Float32Array(N*3),3).setUsage(T.DynamicDrawUsage));geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(Array.from({length:N},(_,q)=>[q%U/(U-1),1-(q/U|0)/(V-1)]).flat()),2));geo.setIndex(I);geo.computeVertexNormals()
  const m=new T.MeshStandardNodeMaterial({side:T.DoubleSide,roughness:.9}),band=smoothstep(.36,.39,uv().y).mul(smoothstep(.64,.61,uv().y)),old=texture(noiseA,uv().mul(.9)).r;let c=vec3(.52,.035,.03).mul(band.oneMinus()).add(vec3(.72,.62,.42).mul(band));if(later)c=c.mul(.6).add(vec3(.16,.13,.09)).mul(old.mul(.7).add(.65));m.colorNode=c.mul(texture(noiseA,uv().mul(vec2(7,5))).b.mul(.3).add(.8));m.emissiveNode=c.mul(later?.12:.015)
  const o=new T.Mesh(geo,m);o.frustumCulled=false;o.castShadow=false;o.receiveShadow=true;o.userData.dynamic=true;o.name='flag';ctx.scene.add(o)
  const rows=[];for(let j=0;j<V;j++)for(let i=0;i<U;i++){const a=at(i,j);if(i<U-1)rows.push([a,a+1,W/(U-1)]);if(j<V-1)rows.push([a,a+U,H/(V-1)]);if(i<U-1&&j<V-1)rows.push([a,a+U+1,Math.hypot(W/(U-1),H/(V-1))])}
  let left=0,w=0,phase=0;const e=new T.Euler(),q=new T.Vector3(),wave=()=>{if(left<.5)shared.audio?.use('flag',{x,y:4,z,on:true});left=Math.min(16,left+(later?11:6.5))}
  ctx.use({id:'flag',x,y:1.5,z,r:.34,reach:2.2,label:()=>left>0?'再揮一下':'揮動鴿旗',act:wave})
  ctx.update((t,dt)=>{
    if(!(dt>0))return;dt=Math.min(dt,.05);left=Math.max(0,left-dt);w+=((left>1.2?1:0)-w)*(1-Math.exp(-dt*(left>1.2?1.3:1.1)));if(w<.001&&!left)w=0;phase=w?phase+dt*2.35*(.45+.55*w):phase*Math.exp(-dt)
    if((shared.age<.5)===now)shared.flag=w
    const gs=gust(t,x,z),lean=.06+gs*.02;e.set(w*(.13+.07*Math.sin(phase*2)),0,-(lean+w*.47*Math.sin(phase)));g.rotation.copy(e)
    const S=Math.max(1,Math.round(dt*120)),h=dt/S,h2=h*h,drag=.988**(h*120),vx=windDir[0]*(1.3+gs*5.5),vz=windDir[1]*(1.3+gs*5.5)
    for(let s=0;s<S;s++){
      const k=(s+1)/S,rx=e.x*k+last_.x*(1-k),rz=e.z*k+last_.z*(1-k)
      for(let i=0;i<N;i++){const a=i*3;if(i%U===0)continue
        // Air pushes on the cloth where it stands across the flow; a travelling ripple keeps it alive.
        const ux=(P[a]-O[a])/h,uy=(P[a+1]-O[a+1])/h,uz=(P[a+2]-O[a+2])/h,rip=Math.sin(t*7.2-(i%U)*.95+(i/U|0)*.35)*(1+gs*2.2),fx=(vx-ux)*1.7,fz=(vz-uz)*1.7,X=P[a],Y=P[a+1],Z=P[a+2]
        P[a]+=(P[a]-O[a])*drag+(fx-windDir[1]*rip*2.4)*h2;P[a+1]+=(P[a+1]-O[a+1])*drag+(-6.2-uy*1.1)*h2;P[a+2]+=(P[a+2]-O[a+2])*drag+(fz+windDir[0]*rip*2.4)*h2;O[a]=X;O[a+1]=Y;O[a+2]=Z}
      for(let j=0;j<V;j++){q.set(.015,T0-j*H/(V-1),0).applyEuler(e2.set(rx,0,rz));const a=at(0,j)*3;P[a]=O[a]=x+q.x;P[a+1]=O[a+1]=y+.3+q.y;P[a+2]=O[a+2]=z+q.z}
      for(let n=0;n<4;n++)for(const [a,b,l] of rows){const A3=a*3,B3=b*3,dx=P[B3]-P[A3],dy=P[B3+1]-P[A3+1],dz=P[B3+2]-P[A3+2],d=Math.hypot(dx,dy,dz)||1e-6,wa=a%U?1:0,wb=b%U?1:0,c=(d-l)/d/((wa+wb)||1);P[A3]+=dx*c*wa;P[A3+1]+=dy*c*wa;P[A3+2]+=dz*c*wa;P[B3]-=dx*c*wb;P[B3+1]-=dy*c*wb;P[B3+2]-=dz*c*wb}
    }
    last_.copy(e);A.needsUpdate=true;geo.computeVertexNormals()
  })
  const e2=new T.Euler(),last_=new T.Euler()
}
// --- watering can: lifted, carried along the front row, set down again ---
function can(K,ctx,M){
  const {now,later,shared}=ctx,b=beds[0],home=[3.35,.24,12.72],shape=k=>{const m=later?M.rust:M.pvcBlue;k.lathe(m,0,0,0,[[.001,0],[.1,0],[.105,.01],[.1,.2],[.09,.215],[.06,.22],[.055,.205],[.001,.2]],18);k.tube(m,[[.09,.05,0],[.17,.12,0],[.25,.23,0],[.29,.255,0]],8,t=>.022-.007*t);k.lathe(M.galv,.0,0,0,[[.1025,.15],[.1045,.155],[.1025,.16]],18);k.surf(m,12,2,(u,v)=>{const a=u*TAU,q=.012+.03*v;return[.285+v*.03-Math.cos(a)*q*.35,.255+v*.018+Math.cos(a)*q,Math.sin(a)*q]},true);k.tube(m,Array.from({length:11},(_,i)=>{const a=i/10*Math.PI;return[-.02-Math.sin(a)*.13+.02,.12+.12*Math.cos(a)+.03,0]}),7,.011);k.tube(m,Array.from({length:9},(_,i)=>{const a=i/8*Math.PI;return[Math.cos(a)*.075,.215+Math.sin(a)*.08,0]}),7,.01)}
  if(later){const g=holder(ctx,home[0],home[1]+.09,home[2]);g.rotation.set(1.45,.6,0);part(ctx,shape,g);return}
  const g=holder(ctx,...home);part(ctx,shape,g);g.rotation.order='YXZ'
  // time, x, y, z, tilt, flow
  const track=[[0,...home,0,0],[1.1,3.1,1.12,12.95,.1,0],[1.9,3.12,1.1,13.12,.78,.9],[3.1,3.75,1.09,13.2,.82,1],[4.6,4.75,1.1,13.24,.82,1],[5.9,5.7,1.09,13.18,.8,.9],[6.6,5.75,1.12,13.05,.15,0],[8.3,4.3,.95,12.75,0,0],[9.5,...home,0,0]],p=[]
  // Water: thin threads from the rose to the soil, and the darkened earth they leave.
  const flow=uniform(0).setGroup(renderGroup),front=uniform(0).setGroup(renderGroup),k=new Kit(6),j=new T.Group();for(let i=0;i<13;i++){const a=i*2.4,q=.032*Math.sqrt(i/13);k.tube(M.white,Array.from({length:7},(_,s)=>{const t=s/6;return[Math.cos(a)*q*(1+t*1.6)+.17*t,-.56*t*t-.05*t,Math.sin(a)*q*(1+t*1.6)]}),4,.0028)}k.flush(j)
  const wm=new T.MeshStandardNodeMaterial({transparent:true,depthWrite:false,roughness:.1});wm.colorNode=vec3(.5,.58,.62);wm.emissiveNode=vec3(.05,.06,.07);wm.opacityNode=flow.mul(sin(positionLocal.y.mul(26).add(seconds.mul(7)).add(positionLocal.z.mul(90))).mul(.14).add(.42)).mul(smoothstep(-.61,-.5,positionLocal.y));const water=new T.Mesh(j.children[0].geometry,wm);water.userData.dynamic=true;water.castShadow=false;water.visible=false;ctx.scene.add(water)
  const wet=new T.MeshStandardNodeMaterial({transparent:true,depthWrite:false,roughness:.32,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});wet.colorNode=vec3(.012,.008,.005);wet.opacityNode=smoothstep(.16,-.16,positionWorld.x.sub(front).add(texture(noiseA,positionWorld.xz.mul(.9)).r.sub(.5).mul(.4))).mul(.62).mul(smoothstep(.02,.1,uv().y)).mul(smoothstep(.98,.9,uv().y))
  const plane=new T.Mesh(new T.PlaneGeometry(1,1),wet);{const quads=[];for(let r=0;r<2;r++)for(let i=0;i<5;i++){const q=new T.PlaneGeometry(.515,.385);q.rotateX(-Math.PI/2);q.translate(b[0]+.3+i*.62,.558,b[1]+.25+r*.5);quads.push(q)}const G=new T.BufferGeometry(),pos=[],nor=[],u=[],ix=[];for(const q of quads){const n=pos.length/3;pos.push(...q.attributes.position.array);nor.push(...q.attributes.normal.array);u.push(...q.attributes.uv.array);for(const i of q.index.array)ix.push(i+n)}G.setAttribute('position',new T.Float32BufferAttribute(pos,3));G.setAttribute('normal',new T.Float32BufferAttribute(nor,3));G.setAttribute('uv',new T.Float32BufferAttribute(u,2));G.setIndex(ix);plane.geometry=G}
  plane.userData.dynamic=true;plane.castShadow=false;plane.receiveShadow=true;ctx.scene.add(plane);front.value=deeds.has('roofs-water')?9:b[0]-1
  let time=-1,f=0
  ctx.use({id:'water',x:home[0]+.1,y:.6,z:home[2]+.15,r:.4,reach:2.3,label:()=>time<0?'幫菜澆水':null,act:()=>{if(time<0){time=0;if(front.value>8)front.value=b[0]-1;shared.audio?.use('water',{x:4.4,y:.8,z:13.1,on:true})}}})
  ctx.update((t,dt)=>{
    if(time<0)return;time+=dt;if(time>=9.5){time=-1;g.position.set(...home);g.rotation.set(0,0,0);water.visible=false;flow.value=0;front.value=9;return}
    keys(track,time,p);g.position.set(p[0],p[1],p[2]);g.rotation.set(Math.sin(t*2.1)*.02,-.25*clamp(p[1]-.3),-p[3]);f=clamp(p[4]);flow.value=f;water.visible=f>.01
    const c=Math.cos(-p[3]),s=Math.sin(-p[3]);water.position.set(p[0]+.31*c-.27*s,p[1]+.31*s+.27*c,p[2]);if(f>.3)front.value=Math.max(front.value,water.position.x+.22)
    if(time>4.2)deeds.set('roofs-water')
  })
}
// --- wind chime by the iron room: a glass bell with five tubes; in 2126 it still hangs there if somebody touched it ---
function chime(K,ctx,M){
  const {now,later,shared}=ctx,x=-3.05,y=6.3,z=-14.45,hook=[x,y+.32,z];K.pipe(M.iron,[[-3.42,y+.32,-14.86],[x+.02,y+.36,z-.02],hook],.011)
  const g=holder(ctx,...hook),tint=later?M.galv:M.steel,own=part(ctx,k=>{
    k.rod(M.cloth,0,0,0,0,-.2,0,.0035,5);k.lathe(M.wood2,0,-.215,0,[[.001,0],[.075,0],[.078,.008],[.075,.016],[.001,.016]],20)
    for(let i=0;i<5;i++){const a=i/5*TAU,cx=Math.cos(a)*.058,cz=Math.sin(a)*.058,l=.21+i*.035;k.rod(M.cloth,cx,-.21,cz,cx,-.25,cz,.0022,4);k.rod(tint,cx,-.25,cz,cx,-.25-l,cz,.0095,9)}
    k.rod(M.cloth,0,-.21,0,0,-.62,0,.0022,4);k.lathe(M.wood,0,-.375,0,[[.001,0],[.026,.003],[.03,.012],[.026,.021],[.001,.024]],14);k.rbox(later?M.cloth:M.red,0,-.7,0,.062,.17,.0025,0,.5,0)},g,0,0,0,{cast:false})
  const s=pendulum(.62,4,{wind:1.1,drag:.4});own.visible=now||deeds.has('roofs-chime');deeds.on(k=>{if(k==='roofs-chime')own.visible=true});K.rod(M.cloth,x,y+.32,z,x+.012,y+.2,z,.003,4)
  const has=()=>now||deeds.has('roofs-chime');let rung=0
  ctx.use({id:'chime',x,y:y-.1,z,r:.32,reach:2.3,label:()=>has()?'輕撥風鈴':null,act:()=>{if(!has())return;const w=shared.walker,dx=x-(w?.x??x-1),dz=z-(w?.z??z+1),d=Math.hypot(dx,dz)||1;s.push(dx/d*.95,dz/d*.95,1.4);shared.audio?.use('chime',{x,y,z,on:true});rung=5;if(now)deeds.set('roofs-chime')}})
  ctx.update((t,dt)=>{s.step(Math.min(dt,.05),t,x,y-.2,z,shared.walker);s.pose(g);own.rotation.y=s.tw;rung-=dt;if(has()&&rung<0&&Math.hypot(s.vx,s.vz)>.34){rung=7+blot(t,3)*8;shared.audio?.use('chime',{x,y,z,on:false})}})
}
