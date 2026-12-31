// OWNER: forest-built. Forest floor, line, platform, steps, walls, rock, decks, logs and the small lights along the way.
// The shape of the ground: forest-terrain-hill.js. Stonework helpers come from the tea house.
import * as T from 'three/webgpu'
import {attribute,cameraPosition,cameraViewMatrix,clamp,float,fract,length,max,mix,normalView,normalWorldGeometry,positionWorld,smoothstep,texture,vec2,vec3} from 'three/tsl'
import {noiseA,noiseB} from '../engine/shared.js'
import {car,deck,engine,giant,platform,sapling,station,steps,trail} from './forest-plan.js'
import {brookAt} from './forest-brook.js'
import {edge,ledge,soil,wallTop} from './forest-terrain-hill.js'
import {backing,dryWall,ground as level,hash,noise,smooth,stone,upright} from './tea-terrain-stone.js'
import {Frame,mats} from './forest-station-mats.js'
import {loadCarved} from './carve-load.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {carvedRock,dress,loadWood,occluded,stand} from './forest-carve.js'
const wooden=await loadWood(['forest-log0','forest-log1','forest-stump0','forest-stump1']),stones=await loadCarved(['forest-boulder0','forest-boulder1','forest-boulder2','forest-boulder3','forest-boulder4','forest-bits0','forest-bits1','forest-bits2','forest-chip0','forest-chip1','forest-chip2','forest-face0','forest-face1','forest-face2'])
const rest=()=>new Promise(r=>setTimeout(r)),mixz=(a,b,k)=>a+(b-a)*k

// Humus, needles, moss and trodden earth. Vertex mask: x trodden, y ballast, z damp.
function humus(later){
  const m=new T.MeshStandardNodeMaterial({metalness:0}),up=normalWorldGeometry.y,q=mix(vec2(positionWorld.x.add(positionWorld.z),positionWorld.y),positionWorld.xz,smoothstep(.45,.55,up)).toVar(),k=attribute('mask','vec3'),far=smoothstep(34,12,length(cameraPosition.sub(positionWorld)))
  const a=texture(noiseA,q.mul(.047)).toVar(),b=texture(noiseA,vec2(q.x.mul(.8).sub(q.y.mul(.6)),q.x.mul(.6).add(q.y.mul(.8))).mul(.29)).toVar(),n=texture(noiseB,q.mul(.77)).toVar(),grit=texture(noiseB,q.mul(1.9)).toVar(),straw=texture(noiseA,vec2(q.x.mul(1.1).add(q.y.mul(.5)),q.y.mul(5.2).sub(q.x.mul(2.1)))).b,straw2=texture(noiseA,vec2(q.y.mul(1.2).sub(q.x.mul(.4)),q.x.mul(5.4).add(q.y.mul(1.7)))).b
  const steep=smoothstep(.9,.62,up),needle=mix(vec3(.045,.03,.018),vec3(.125,.08,.045),straw.mul(.5).add(straw2.mul(.5))),earth=mix(vec3(.04,.029,.019),vec3(.1,.075,.05),b.r.mul(.6).add(n.b.mul(.4)))
  const moss=smoothstep(.44,.66,a.b.mul(.5).add(b.r.mul(.42)).add(n.b.sub(.5).mul(.22)).add(steep.mul(.05)).add(k.z.mul(.2)).add(later?.1:0)).mul(k.x.mul(.9).oneMinus()).mul(k.y.mul(.8).oneMinus()).toVar()
  let c=mix(mix(needle,earth,smoothstep(.35,.7,b.b).mul(.7).max(steep)),mix(vec3(.022,.04,.012),vec3(.075,.1,.028),n.b.mul(.6).add(b.b.mul(.4))),moss)
  const path=mix(vec3(.085,.066,.047),vec3(.16,.128,.092),b.r.mul(.5).add(n.b.mul(.5)));c=mix(c,path,k.x.mul(smoothstep(.2,.6,b.b.mul(.7).add(k.x.mul(.6)))).mul(.9))
  const peb=grit.a.mul(far).add(far.oneMinus().mul(.4)),stones=mix(vec3(.035,.032,.028),mix(vec3(.12,.115,.105),vec3(.21,.2,.18),fract(b.a.mul(5))),smoothstep(.12,.5,peb));c=mix(c,stones,k.y.mul(.92))
  c=c.mul(k.z.mul(.45).oneMinus()).mul(a.r.mul(.5).add(.75));m.colorNode=clamp(c.mul(later?mix(vec3(.5,.47,.42),vec3(.85,.82,.76),max(k.x,k.y)):1),0,1);m.roughnessNode=mix(float(.96),float(.5),k.z.mul(moss.oneMinus())).sub(later?0:k.x.mul(.12))
  const s=mix(n.rg,grit.rg,k.y).sub(.5).mul(mix(float(.8),float(1.5),k.y)).mul(far.mul(.7).add(.3));m.normalNode=normalView.sub(cameraViewMatrix.mul(vec3(s.x,0,s.y).toVec4(0)).xyz).normalize();return m
}
function floor(ctx){
  const cuts=(from,to,d,grow,start,hard)=>{const o=[];for(let x=0;x<=start;x+=d)for(const s of x?[-1,1]:[1])o.push(s*x);let x=start,e=d;while(x<Math.max(-from,to)){e*=grow;x+=e;o.push(x,-x)}for(const h of hard)o.push(h);return[...new Set(o.map(v=>+v.toFixed(3)))].filter(v=>v>=from&&v<=to).sort((a,b)=>a-b).filter((v,i,l)=>hard.includes(v)||!hard.some(h=>Math.abs(h-v)<.07))}
  const X=cuts(-60,60,.36,1.17,18,[-14.06,-13.94,-9.35,-9.33,-7.67,-7.65,5.85,5.87,7.53,7.55,13.94,14.06]),Z=cuts(-60,50,.34,1.17,20,[-9.88,-9.84,-1.88,-1.84,2.94,3.06,6.94,7.06]),w=X.length,n=w*Z.length
  const p=new Float32Array(n*3),k=new Float32Array(n*3),x_=[]
  Z.forEach((z,j)=>X.forEach((x,i)=>{
    const o=(j*w+i)*3,h=soil(x,z),b=brookAt(x,z);p[o]=x;p[o+1]=h;p[o+2]=z
    const yard=smooth(3.4,1.2,Math.abs(x+noise(z*.3,1,9)*1.1))*smooth(7.4,8.8,z)*smooth(24,19,z)+smooth(1.6,.4,Math.abs(z-10.6-noise(x*.4,3,2)*.4))*smooth(9,7,Math.abs(x)),up=smooth(1.35,.6,Math.abs(z+7.9+noise(x*.35,5,4)*.35))*smooth(13,11,Math.abs(x)),side=smooth(.9,.4,Math.abs(z+.75))*smooth(19,15,Math.abs(x))*.6
    k[o]=Math.min(1,yard+up+side);k[o+1]=smooth(1.5,.75,Math.abs(z-1.8)+noise(x*.8,z,7)*.16);k[o+2]=smooth(2.1,.5,b.d+noise(x,z,8)*.3)
  }))
  for(let j=0;j<Z.length-1;j++)for(let i=0;i<w-1;i++){const a=j*w+i;x_.push(a,a+w,a+w+1,a,a+w+1,a+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('mask',new T.BufferAttribute(k,3));g.setIndex(x_);g.computeVertexNormals()
  const m=new T.Mesh(g,humus(ctx.later));m.receiveShadow=m.castShadow=true;m.name='forest floor';ctx.scene.add(m);return x_.length/3
}
// What the ground hides from the light: columns of one metre, joined along x.
function shade(ctx){
  for(let z=-22;z<20;z++){let from=-22,was=null;for(let x=-22;x<=22;x++){let t=null;if(x<22){t=1e9;for(const u of [.1,.5,.9])for(const v of [.1,.5,.9])t=Math.min(t,soil(x+u,z+v));t=Math.max(-.9,Math.round((t-.12)*4)/4)}
    if(t!==was){if(was!==null)ctx.solid((from+x)/2,(was-1.2)/2,z+.5,x-from,was+1.2,1);from=x;was=t}}}
}

// Worn block that lies on its bed: x0..x1, z0..z1, top at y. The faces are one grid, hollowed by feet, edges rounded off unevenly.
function block(K,m,x0,x1,z0,z1,y,deep,seed,{gap=.004,e=.024,dip=.007,cell=.24,ta=0,tb=0}={}){
  x0+=gap;x1-=gap;z0+=gap;z1-=gap;const U=(a,b)=>{const l=b-a,n=Math.max(2,Math.round(l/cell)),o=[[a,1],[a,.62],[a+e*.3,.22],[a+e,0]];for(let i=1;i<n;i++)o.push([a+e+(l-2*e)*i/n,0]);return[...o,[b-e,0],[b-e*.3,.22],[b,.62],[b,1]]},A=U(x0,x1),B=U(z0,z1),n=A.length,q=B.length,P=[],cx=(x0+x1)/2,cz=(z0+z1)/2
  const drop=(k,i,l)=>i===0||i===l-1?2:k===0?0:k*e
  for(let j=0;j<q;j++)for(let i=0;i<n;i++){const [x,k]=A[i],[z,h]=B[j],f=Math.max(drop(k,i,n),drop(h,j,q)),u=(x-cx)/(x1-x0)*2,w=(z-cz)/(z1-z0)*2,c=k&&h?e*.22:0
    P.push([x-Math.sign(u)*c+noise(z*7,y*5,seed)*.004*(k?1:0),y-(f===2?deep:f)-(k&&h&&f<2?e*.35:0)-dip*Math.exp(-u*u*1.6)*(1-w*w*.6)+noise(x*4.3,z*4.3,seed)*.006+noise(x*13,z*13,seed+1)*.0022+ta*(x-cx)-tb*(z-cz),z-Math.sign(w)*c+noise(x*5,y*5,seed+2)*.007*(h?1:0)])}
  const b=K.at(m,cz);b.room(n*q,(n-1)*(q-1)*6);const o=b.n,G=(i,j)=>P[Math.min(q-1,Math.max(0,j))*n+Math.min(n-1,Math.max(0,i))]
  for(let j=0;j<q;j++)for(let i=0;i<n;i++){const a=G(i-1,j),c=G(i+1,j),d=G(i,j-1),f=G(i,j+1),X=c[0]-a[0],Y=c[1]-a[1],Z=c[2]-a[2],u=f[0]-d[0],v=f[1]-d[1],w=f[2]-d[2],nx=v*Z-w*Y,ny=w*X-u*Z,nz=u*Y-v*X,l=Math.hypot(nx,ny,nz)||1,p=G(i,j);b.v(p[0],p[1],p[2],nx/l,ny/l,nz/l,0,0)}
  for(let j=1;j<q;j++)for(let i=1;i<n;i++){const d=o+j*n+i;b.f(d-n-1,d-1,d-n);b.f(d-n,d-1,d)}
}
function stonework(K,M,later){
  const o={rough:later?1.3:.8,lost:later?.03:0},wall=(x0,z0,x1,z1,y,top,bot,q={})=>{const F=upright(x0,z0,x1,z1,y,q.lean??.05),t=a=>top(a)-y,b=a=>bot(a)-y;backing(K,M.dark,F,F.L,t,b);dryWall(K,M.stone,F,F.L,{...o,...q,top:t,bot:b})}
  // North of the line.
  for(const [a,b,s,kind,ends] of [[-15.2,-9.32,1,'course','01'],[-7.68,-2.6,2,'tail','0'],[-2.6,3.4,3,'course',''],[3.4,9.2,4,'tail',''],[9.2,14.6,5,'course',''],[14.6,20,6,'tail','1']])wall(a,-1.68,b,-1.68,-.1,t=>wallTop(a+t)+.05-(later?Math.max(0,noise((a+t)*.6,3,s)-.35)*.9:0),()=>-.1,{seed:60+s,kind,ends,row:.3,w:.24})
  // Cheeks of the steps up to the trail.
  wall(-9.27,-1.7,-9.27,-6.4,-.1,a=>soil(-9.6,-1.7-a)+.06,a=>a*.5-.25,{seed:67,kind:'course',row:.26,lean:0,cap:.1,capDeep:.24});wall(-7.73,-6.4,-7.73,-1.7,-.1,a=>soil(-7.4,-6.4+a)+.06,a=>(4.7-a)*.5-.25,{seed:68,kind:'course',row:.26,lean:0,cap:.1,capDeep:.24})
  // Platform: towards the line, both ends, steps at its western end.
  wall(14,3.02,-12.2,3.02,-.1,()=>.8,()=>-.1,{seed:71,kind:'course',row:.27,cap:0,lean:.02,ends:'01'});wall(-13.6,3.02,-14,3.02,-.1,()=>.8,()=>-.1,{seed:72,kind:'course',row:.27,cap:0,lean:0,ends:'0'})
  wall(-14,3,-14,7,-1.1,()=>.8,()=>-1.1,{seed:73,kind:'course',row:.3,cap:0,lean:.02,ends:'01'});wall(14,7,14,3,-.1,()=>.8,()=>-.1,{seed:74,kind:'course',row:.3,cap:0,lean:.02,ends:'01'})
  wall(-12.2,3,-12.2,4.5,-.1,()=>.8,a=>a*.6-.1,{seed:75,kind:'course',row:.27,cap:0,lean:0});wall(-13.6,4.5,-13.6,3,-.1,()=>.8,a=>.8-a*.6,{seed:76,kind:'course',row:.27,cap:0,lean:0})
  // The bank towards the yard is held by a low wall of field stones.
  for(const [a,b,s] of [[-14,-2.06,81],[2.06,3.9,82]])wall(a,8.4,b,8.4,-.08,t=>.36+noise((a+t)*.7,4,s)*.07,()=>-.08,{seed:s,kind:'course',row:.2,lean:.08,ends:'01',capDeep:.26,cap:.1})
  // Steps of stone.
  for(const [k,n,seed] of [['yard',6,1],['track',6,2]]){
    const [x0,x1,a,b,ya,yb]=steps[k],s=Math.sign(b-a),d=Math.abs(b-a)/n
    for(let i=0;i<n;i++){const y=ya+(i+1)*(yb-ya)/n,z0=a+s*i*d,z1=z0+s*(d+.05);let x=x0,j=0;while(x<x1-.05){const l=Math.min(x1-x,.7+hash(i,j,seed)*.75),e=x1-x-l<.35?x1:x+l,q=(hash(i*9+j,k.length,seed+j)-.5)*.02;block(K,M.step[hash(i,j,seed+3)*3|0],x,e,Math.min(z0,z1)+(s<0?-q:0),Math.max(z0,z1)+(s<0?0:q),y,.24,i*31+j*7+seed,{ta:later?(hash(i,j,seed+5)-.5)*.05:0,tb:later?(hash(i,j,seed+6)-.5)*.05:0});x=e;j++}}
  }
  for(const s of [-1,1])for(let i=0;i<5;i++){const z=9.7-i*.55,y=.05+i*.18;block(K,M.stone[(i+s+1)%5],s*2.2-.17,s*2.2+.17,z-.27,z+.27,y+.16,.55,i*3+s+90,{e:.032,ta:(hash(i,s,4)-.5)*.05})}
  // Culvert: the brook passes under the line.
  {const c=-16.6,half=.62,bot=x0=>a=>Math.abs(x0(a)-c)<half+.12?-.2:-1.15
    wall(-18.3,3.12,-14.9,3.12,-1.1,()=>.03,bot(a=>-18.3+a),{seed:91,kind:'course',row:.28,lean:0,cap:.14,ends:'01'});wall(-14.9,-1.72,-18.3,-1.72,-1.1,()=>.03,bot(a=>-14.9-a),{seed:92,kind:'course',row:.28,lean:0,cap:.14,ends:'01'})
    for(const s of [-1,1])K.quad(M.stone[1],...(s>0?[[c+half,-1.2,3],[c+half,-1.2,-1.7],[c+half,-.18,-1.7],[c+half,-.18,3]]:[[c-half,-1.2,-1.7],[c-half,-1.2,3],[c-half,-.18,3],[c-half,-.18,-1.7]]))
    K.quad(M.dark,[c-half,-.18,3],[c-half,-.18,-1.7],[c+half,-.18,-1.7],[c+half,-.18,3])
    for(let i=0;i<9;i++)for(let j=0;j<5;j++){const x=-18.15+j*.66+hash(i,j,95)*.05,z=-1.55+i*.53;if(z>.7&&z<2.8)continue;block(K,M.step[hash(i,j,96)*3|0],x,x+.64,z,z+.5,-.005-hash(i,j,97)*.015,.2,i*5+j+200,{gap:.01,cell:.4})}
    K.box(M.gravel[1],c-.05,-.09,1.75,3.1,.1,2.2)
  }
}
// Stone carved in Blender (tools/blender/forest-rock.py). `rock`: its colour with the shade of its hollows, and where moss sits.
const tone=new T.Color(),nm=new T.Matrix3(),vn=new T.Vector3(),vp=new T.Vector3()
function rockAt(ctx,M,model,m,seed,{moss=.5,mats:list=M.rock}={}){
  const g=new T.BufferGeometry(),s=stones[model],P=s.attributes.position,N=s.attributes.normal,D=s.attributes.shade,n=P.count,t=new Float32Array(n*4),A=list[hash(seed,1,7)*list.length|0].color,B=list[hash(seed,2,7)*list.length|0].color;nm.getNormalMatrix(m)
  g.setAttribute('position',P.clone());g.setAttribute('normal',N.clone());g.setIndex(s.index.clone())
  for(let i=0;i<n;i++){vp.fromBufferAttribute(P,i).applyMatrix4(m);vn.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();const q=noise(vp.x*1.1+vp.y*.7,vp.z*1.1-vp.y*.6,seed)*.5+.5,d=D?D.getX(i):1;tone.copy(A).lerp(B,q);t[i*4]=tone.r*d;t[i*4+1]=tone.g*d;t[i*4+2]=tone.b*d;t[i*4+3]=smooth(.3,.95,vn.y*.6+(noise(vp.x*1.9+vp.y,vp.z*1.9+vp.y*.8,31)*.5+.5)*.45+moss*.3-.14)*(ctx.later?1:.8)}
  g.setAttribute('rock',new T.BufferAttribute(t,4));g.applyMatrix4(m);(ctx.rocks??=[[],[],[]])[m.elements[14]>-6.5&&!model.includes('face')?2:model.includes('face')?+(model>'forest-face0'):+(m.elements[12]>-3)].push(g) // by area, so that what lies behind one is not drawn
}
const pose=(x,y,z,sx,sy=sx,sz=sx,rx=0,ry=0,rz=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz))
function rocks(ctx,M){
  for(let i=0;i<3;i++)rockAt(ctx,M,'forest-face'+i,pose(0,0,0,1),40+i,{moss:.35})
  // Boulders where slopes meet level ground, in the brook's banks and between the ferns.
  const put=(x,z,r,i,s=.7)=>rockAt(ctx,M,r<.43||Math.abs(x)>13.8||z>16?'forest-bits'+(hash(i,9,5)*3|0):'forest-boulder'+(hash(i,9,5)*5|0),pose(x,soil(x,z)+r*.16,z,r*1.12,r*1.18*s,r*1.12,(hash(i,6,5)-.5)*.3,hash(i,7,5)*6.28,(hash(i,8,5)-.5)*.3),600+i)
  const at=[[-9.75,-2.1,.42],[-7.3,-2,.36],[-9.8,-4.4,.5],[-7.2,-4.9,.34],[-12.6,-6.9,.6],[-12.5,-9.1,.8],[12.6,-7,.55],[12.5,-9,.75],[5.6,-10.3,.45],[7.8,-10.6,.5],[5.5,-12.6,.4],[7.9,-13,.38],[-3.4,-14.2,.6],[-3.6,-17.8,.7],[13.6,-14.6,.6],[13.7,-17.6,.65],[-15.2,-3,.6],[-18.4,-2.8,.7],[-15,-6.2,.65],[-18.9,-6.7,.8],[-16.6,-10,.7],[-14.8,4,.4],[-17.9,4.4,.55],[-15.7,8.4,.5],[-13.3,9.4,.42],[-12.9,12.6,.6],[-9.9,11.2,.35],[-10,16.7,.5],[9.9,12.9,.55],[10.4,16,.7],[15.4,4.4,.5],[17.6,3.9,.65],[14.9,-2.6,.42],[-20.3,3.6,.6],[20,-2.8,.6],[-8.6,19.6,.45],[8.3,19.9,.55],[11.6,9,.4]]
  at.forEach(([x,z,r],i)=>put(x,z,r,i,.62+hash(i,1,5)*.25))
  for(let i=0;i<46;i++){const u=hash(i,1,140),v=hash(i,2,140),x=i%3?(u<.5?-1:1)*(9.6+v*10):-12+u*24,z=i%3?-1+hash(i,3,140)*21:-9.9-hash(i,3,140)*4;if(z<3.6&&z>-1.7||i%3&&z<8&&Math.abs(x)<14.6||Math.abs(x-6.7)<1.1)continue;put(x,z,.08+hash(i,4,140)**2*.24,60+i)}
  const stuff=carvedRock(ctx);for(const l of ctx.rocks){const o=new T.Mesh(mergeGeometries(l),stuff);o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false;o.name='rocks';o.renderOrder=-1;ctx.scene.add(o)}delete ctx.rocks
}
function line(K,M,ctx){
  const {later}=ctx,P=new T.Matrix4()
  for(let i=0;i<=104;i++){
    const x=-32+i*.615,h=hash(i,1,150),y=Math.abs(x)>19?soil(x,1.8)+.04:0;if(later&&h<.09)continue
    const t=later?(hash(i,2,150)-.5)*.16:(hash(i,2,150)-.5)*.04,L=.66+hash(i,3,150)*.05,d=later?-.02-hash(i,4,150)*.03:0,z=1.8+(hash(i,5,150)-.5)*.06
    K.plank(h<.5?M.beam:M.plat2,[x-t,y-.035+d,z-L],[x+t,y-.035+d,z+L],.17+hash(i,6,150)*.03,.12);if(Math.abs(x)<19)for(const r of [1.42,2.18])for(const s of [-1,1])K.box(M.iron,x+s*.03,y+.03+d,r+s*.052,.022,.028,.03)
  }
  for(const z of [1.42,2.18])for(let i=0;i<16;i++){
    const a=-32+i*4,b=a+3.99,q=later?(hash(i,z*9,151)-.5)*.05:0,Y=x=>Math.abs(x)>19?Math.max(soil(x,1.8)+.04,0):0,y0=Y(a)+.025,y1=Y(b)+.025
    K.plank(M.railside,[a,y0+.006,z+q],[b,y1+.006,z-q],.075,.012);K.plank(M.railside,[a,y0+.04,z+q],[b,y1+.04,z-q],.016,.06);K.plank(M.rail,[a,y0+.078,z+q],[b,y1+.078,z-q],.042,.022)
    for(const s of [-1,1])K.box(M.railside,b,y1+.04,z-q+s*.013,.34,.045,.01)
  }
  const chip=(i,x,y,z,r,q)=>{if(Math.abs(x)>16)return;const o=new T.Mesh(stones['forest-chip'+i%3],M.gravel[(i*7)%3]);o.position.set(x,y,z);o.rotation.set(q,q*2,q*3);o.scale.set(r,r*.7,r*.85);ctx.root.add(o)}
  for(let i=0;i<430;i++){const x=(hash(i,1,152)-.5)*37,z=1.8+(hash(i,2,152)-.5)*2.3,r=.025+hash(i,3,152)*.035;if(Math.abs(x+16.6)<1.6)continue;const q=hash(i,4,152)*6;chip(i,x,r*.3,z,r*1.3,q)}
}
// Boards laid side by side; gone(x,z) leaves holes, broken ends stay.
function boards(K,m,{x0,x1,z0,z1,y,along='z',w=.19,seed=1,later,gone=()=>false}){
  const long=along==='z',a0=long?x0:z0,a1=long?x1:z1,b0=long?z0:x0,b1=long?z1:x1,n=Math.round((a1-a0)/w),d=(a1-a0)/n
  for(let i=0;i<n;i++){
    const a=a0+(i+.5)*d;let from=null;const lay=(p,q)=>{const e=hash(i,p*7,seed)*(later?.02:.004),f=later?(hash(i,p*7,seed+1)-.5)*.03:0,g=t=>long?[a,y-.02-e+(t?f:0),t?q:p]:[t?q:p,y-.02-e+(t?f:0),a];K.plank(m[hash(i,p*7,seed+2)<.3?1:0],g(0),g(1),d-.006,.04)}
    const N=Math.ceil((b1-b0)/.1);for(let k=0;k<=N;k++){const b=b0+(b1-b0)*k/N,off=k===N||gone(long?a:b+.05,long?b+.05:a);if(!off&&from===null)from=b;if(off&&from!==null){if(b-from>.12){const r=k===N?0:(hash(i,k,seed+3)-.5)*.1;
      if(!long&&b-from>4.4){const c=from+(b-from)*(.35+hash(i,1,seed+4)*.3);lay(from,c-.004);lay(c,b+r)}else lay(from,b+r)}from=null}}
  }
}
function decks(K,M,ctx){
  const {later}=ctx,P=platform,tree=(x,z)=>Math.hypot(x-sapling.x,z-sapling.z),rot=(x,z)=>later&&(tree(x,z)<.86+noise(Math.atan2(z-sapling.z,x-sapling.x)*2,1,3)*.18||Math.abs(x-1.3)<.17&&z>4.7&&z<6.1||Math.abs(x+4.9)<.11&&z<4.6||Math.abs(x-10.2)<.14&&z>5.4&&z<6.9)
  boards(K,[M.plat,M.plat2],{x0:-12.2,x1:P.x1,z0:3,z1:P.z1,y:.9,w:.205,seed:1,later,gone:rot});boards(K,[M.plat,M.plat2],{x0:P.x0,x1:-12.2,z0:4.5,z1:P.z1,y:.9,w:.205,seed:2,later});boards(K,[M.plat,M.plat2],{x0:P.x0,x1:-13.6,z0:3,z1:4.5,y:.9,w:.2,seed:3,later})
  for(let i=0;i<7;i++){const a=-14+i*4;for(const z of [6.96,...(i?[3.05]:[])])K.plank(M.beam,[Math.max(a,z<4?-12.2:-14),.78,z],[a+3.99,.78,z],.1,.17)}
  K.plank(M.cream,[-12.1,.904,3.32],[-1.7,.904,3.32],.07,.006);K.plank(M.cream,[-.3,.904,3.32],[13.9,.904,3.32],.07,.006) // line one waits behind
  // Bridge plates from the platform into the carriage and the driver's stand.
  for(const [a,b] of [[car.door.x0,car.door.x1],[4.2,5.05]]){boards(K,[M.plat2,M.plat],{x0:a+.02,x1:b-.02,z0:2.62,z1:3.12,y:1.1,w:.17,seed:9,later,along:'x'});K.plank(M.beam,[a+.02,1.02,3.08],[b-.02,1.02,3.08],.06,.14)}
  // Deck round the giant.
  const D=deck,hole=(x,z)=>Math.hypot(x-giant.x,(z-giant.z)*1.05)<giant.r+.2+noise(Math.atan2(z-giant.z,x-giant.x)*1.6,2,8)*.1
  boards(K,[M.plat2,M.plat],{x0:D.x0,x1:D.x1,z0:D.z0,z1:D.z1,y:D.y??4.8,w:.21,seed:5,later,along:'x',gone:(x,z)=>hole(x,z)||later&&(Math.abs(z+15.35)<.11&&x>8.1&&x<9.4||Math.abs(z+16.8)<.11&&x>-2.6&&x<-1.2)})
  for(const z of [D.z1-.05,-16.4])for(let i=0;i<4;i++){const a=D.x0+i*4;if(z<-15&&i<2)continue;K.plank(M.beam,[a,4.66,z],[a+3.98,4.66,z],.1,.2)}
  for(let i=0;i<9;i++){const x=D.x0+.1+i*1.98,z=D.z1-.08,g=soil(x,z);if(Math.abs(x-6.7)<.6)continue;K.trunk(M,[x,g-.3,z],[x,4.6,z],.085)}
  // Timber steps: strings, treads, a log rail on one side.
  for(const [k,sd] of [['trail',11],['deck',12]]){
    const [x0,x1,a,b,ya,yb]=steps[k],n=15,d=(b-a)/n,h=(yb-ya)/n
    for(const x of [x0+.03,x1-.03])K.plank(M.beam,[x,ya-.12,a-.02],[x,yb-.12,b],.07,.26)
    for(let i=0;i<n;i++){const y=ya+(i+1)*h,z=a+(i+.5)*d,t=later?(hash(i,1,sd)-.5)*.03:0;K.plank(hash(i,2,sd)<.3?M.plat2:M.plat,[x0+.05,y-.022+t,z],[x1-.05,y-.022-t,z],Math.abs(d)+.03,.044);K.plank(M.beam,[x0+.06,y-.1,z+.13],[x1-.06,y-.1,z+.13],.025,h-.03)}
    const x=k==='trail'?x1+.1:x0-.1,top=[];for(let i=0;i<4;i++){const z=a+(b-a)*(i*.31+.02),y=ya+(yb-ya)*(i*.31+.02),q=later?(hash(i,3,sd)-.5)*.16:0;if(later&&i===2)continue;K.trunk(M,[x,y-.5,z],[x+q,y+.95,z],.045,{n:8});top.push([x+q,y+.92,z])}
    K.tube(M.fresh,top,8,.036,true)
  }
  // Rails along trail and deck: posts with a peeled log on top and rope below.
  const fence=(x0,x1,z,y,seed)=>{const n=Math.round((x1-x0)/1.7),P=[];for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,l=later?(hash(i,1,seed)-.5)*.3:(hash(i,1,seed)-.5)*.03,gone=later&&hash(i,2,seed)<.2;P.push(gone?null:[x+l*.3,y+.97,z+l]);if(!gone)K.trunk(M,[x,y-.35,z],[x+l*.3,y+1.02,z+l],.05,{n:8})}
    for(let i=1;i<=n;i++){const a=P[i-1],b=P[i];if(!a||!b||later&&hash(i,3,seed)<.25){if(a&&later)K.trunk(M,a,[a[0]+1.3,y+.08,a[2]-.3],.035,{bark:false,n:7});continue}K.trunk(M,[a[0]-.05,a[1],a[2]],[b[0]+.05,b[1],b[2]],.04,{bark:false,n:8});const s=later?.16:.05,m=[(a[0]+b[0])/2,y+.5-s,(a[2]+b[2])/2];K.tube(M.rope,[[a[0],y+.52,a[2]],[(a[0]+m[0])/2,y+.51-s*.72,a[2]],m,[(b[0]+m[0])/2,y+.51-s*.72,b[2]],[b[0],y+.52,b[2]]],6,.014)}}
  fence(-12,-9.35,trail.z1-.06,2.4,21);fence(-7.6,12,trail.z1-.06,2.4,22);fence(-2.95,5.85,D.z1-.05,4.8,23);fence(7.55,12.95,D.z1-.05,4.8,24)
}
function wood(K,M,ctx){
  const {later}=ctx,block=(x0,z0,x1,z1,y0,y1)=>{ctx.obstacles.push([x0,z0,x1,z1,y0,y1]);ctx.solid((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0)}
  // Logs and stumps carved in Blender (tools/blender/forest-wood.py): one mesh, bark and end grain by forest-carve.js.
  const timber=[],up=new T.Vector3(0,1,0),bole=(a,b,r,i,moss=.45)=>{K.r();const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length(),q=new T.Quaternion().setFromUnitVectors(up,d.normalize()).multiply(new T.Quaternion().setFromAxisAngle(up,hash(i,3,190)*6.28)),m=new T.Matrix4().compose(new T.Vector3(...a),q,new T.Vector3(r/.205,l/3.4,r/.205)),model=wooden['forest-log'+(i&1)],e=m.elements
    timber.push(dress(model,(x,y,z,j,M)=>{const ny=M.nor[j*3]*e[1]+M.nor[j*3+1]*e[5]+M.nor[j*3+2]*e[9];return[(M.flow[j*4+3]>.5?.8+.2*M.shade[j]:occluded(M,j)*(.75+.25*Math.max(0,ny))),moss*(later?1.25:.45),.35+hash(i,5,190)*.5]},m))}
  // Two stacks of cedar logs: in the yard, and on the bank beyond the points.
  const stack=(cx,z0,z1,y,rows,r,seed)=>{let j=0;for(let k=rows;k>0;k--,j++)for(let i=0;i<k;i++){if(later&&j===rows-1)continue;const x=cx+(i-(k-1)/2)*r*2.02,h=y+r+j*r*1.74,q=r*(.88+hash(i,j,seed)*.14),e=hash(i,j,seed+1)*.3;bole([x,h-(r-q),z0+e],[x,h-(r-q),z1+e-.2],q,seed+j*7+i)}
    for(const s of [-1,1])for(const z of [z0+.6,z1-.6]){const x=cx+s*(rows/2*r*2.02+.06);K.trunk(M,[x,y-.3,z],[x+s*.05,y+.85,z],.05,{n:8})}}
  stack(-6.9,12.4,16,0,4,.21,160);block(-7.85,12.3,-5.95,16.2,0,later?1.05:1.35)
  if(later){bole([-5.3,.2,12.2],[-5.1,.2,15.4],.2,181);block(-5.5,12.1,-4.9,15.5,0,.4)}
  stack(17.6,4.6,8.2,soil(17.6,6)-.05,3,.24,170)
  // Chopping block, stumps cut long ago, one fallen trunk above the trail.
  const stump=(x,z,r,h,y=soil(x,z))=>{const i=timber.length,k=r/.47;timber.push(dress(wooden['forest-stump'+(i&1)],(X,Y,Z,j,M)=>[occluded(M,j),(later?.85:.62)-(M.flow[j*4+3]>.5?.25:0)-Y*.3,.5],pose(x,y,z,k,h/.5,k,0,hash(i,4,191)*6.28)))}
  stump(5.9,14.6,.27,.46);ctx.obstacles.push([5.65,14.35,6.15,14.85,0,.46]);for(const [x,z,r,h] of [[-10.6,14,.52,.55],[10.9,14.6,.62,.5],[-10.8,-10.8,.7,.6],[9.9,-11.4,.55,.45],[-4.4,-11.6,.6,.5],[11.3,8.2,.4,.4],[3.2,-3.4,.42,.35],[-3.7,-4,.5,.4],[14.8,-3.4,.5,.42]])stump(x,z,r,h)
  bole([8.2,soil(8.2,-4.6)+.2,-4.8],[2.4,soil(2.4,-3.2)+.18,-3.1],.25,182,.75);bole([-14.4,soil(-14.4,-8.8)+.25,-8.8],[-18.6,soil(-18.6,-5)+.55,-5.2],.28,183,.75);stand(ctx,timber,'logs')
  // Gate where the forest road arrives.
  for(const s of [-1,1]){const x=s*2.6;K.trunk(M,[x,-.4,19.15],[x+(later?s*.05:0),3.05-(later&&s>0?.5:0),19.15],.14,{n:12});ctx.obstacles.push([x-.15,19,x+.15,19.3,0,3])}
  if(!later)K.trunk(M,[-3.1,2.92,19.15],[3.1,2.92,19.15],.12,{n:12});else K.trunk(M,[-3,2.95,19.15],[2.9,2.2,19.3],.12,{n:12})
  // Low rails left and right of the yard.
  for(const s of [-1,1])for(let i=0;i<4;i++){const x=s*9.25,z=10.2+i*2.3+(s>0?2.2:0);if(z>18.6)continue;K.trunk(M,[x,-.3,z],[x+(later?s*.1:0),.72,z],.055,{n:8});if(i<3&&z<16.5&&!(later&&i===1))K.trunk(M,[x,.62,z-.1],[x,.6,z+2.35],.042,{n:8,bark:false})}
}
// Small hooded lights that lead up to the giant, and moonlight falling through gaps in the crowns.
function lights(K,M,ctx){
  const {now,later}=ctx,post=(x,z,y,power,h=.95,reach=7)=>{
    const t=later?(hash(x*10,z*10,3)-.5)*.4:0,X=x+t*h;K.trunk(M,[x,y-.35,z],[X,y+h,z],.05,{n:8});K.lathe(M.enamel,X,y+h+.02,z,[[.125,-.02],[.12,0],[.05,.06],[.001,.085]],14);K.lathe(M.iron,X,y+h-.19,z,[[.06,0],[.066,.012],[.03,.02]],10);for(let i=0;i<4;i++){const a=i*1.571+.4;K.rod(M.iron,X+Math.cos(a)*.06,y+h-.18,z+Math.sin(a)*.06,X+Math.cos(a)*.062,y+h+.01,z+Math.sin(a)*.062,.004,4)}
    K.ball(now?M.dim:M.dead,X,y+h-.1,z,.03,.046,.03,9,6);if(now)ctx.lamp(X,y+h-.08,z,0xffa552,power,{range:reach})}
  post(-7.45,-1.35,0,.85);post(-9.6,-6.75,2.4,.8);post(-2.2,-6.55,2.4,.7);post(5.6,-9.25,2.4,.95);post(7.75,-14.2,4.8,.8);post(-2.75,-14.65,4.8,.75);post(12.7,-14.65,4.8,.55);post(7.8,-17.65,4.8,.95);post(-2.45,10.1,0,.8);post(3.1,18.7,0,.5);post(-13.9,2.7,0,.6)
  if(!now)return
  for(const [x,y,z,p,r,s] of [[-9,14.2,14,26,22,3],[5,14.4,16.5,22,20,2.6],[-13.5,14.2,.5,24,20,2.4],[14.5,14.4,1,24,20,2.6],[-4,14.4,-9,24,19,2.4],[9,14.6,-13,26,18,2.6]])ctx.lamp(x,y,z,0x8fb0e8,p*.75,{range:r,size:[s,s]})
}
export async function build(ctx){
  const t0=performance.now(),M=mats(ctx),K=new Frame(77),{later}=ctx;let tris=floor(ctx);shade(ctx);await rest()
  stonework(K,M,later);await rest();rocks(ctx,M);line(K,M,ctx);await rest();decks(K,M,ctx);wood(K,M,ctx);lights(K,M,ctx)
  tris+=K.flush(ctx.root);ctx.scene.userData.forestTerrain={tris,ms:performance.now()-t0};if(new URLSearchParams(location.search).has('parts'))console.info('terrain',tris)
}
