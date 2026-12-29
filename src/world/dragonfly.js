// Dragonflies for both places: banded body with compound eyes and legs, and four clear veined wings that beat on their own.
// Two draws however many there are. Nose at -Z, body about 8 cm.
import * as T from 'three/webgpu'
import {abs,attribute,cameraPosition,dot,mix,normalWorld,normalize,positionWorld,smoothstep,texture,uv,vec2,vec3} from 'three/tsl'
import {random} from '../kit.js'
import {Mesher,lerp,smooth,tau,white} from './nature-parts.js'

const P=new T.Vector3(),Q=new T.Quaternion(),B=new T.Quaternion(),W=new T.Quaternion(),S=new T.Vector3(),E=new T.Euler(0,0,0,'YXZ'),M=new T.Matrix4(),O=new T.Vector3()
const solid={flute:0,solid:true}

function ball(m,x,y,z,a,b,c,col,n=10,h=7){
  const o=m.count;for(let j=0;j<=h;j++)for(let i=0;i<=n;i++){const v=j/h*Math.PI,u=i/n*tau,nx=Math.sin(v)*Math.cos(u),ny=Math.cos(v),nz=Math.sin(v)*Math.sin(u);m.v(x+nx*a,y+ny*b,z+nz*c,nx,ny,nz,...white,...col(ny,nz),0);if(i&&j){const A=o+(j-1)*(n+1)+i-1,D=A+n+1;m.i.push(A,A+1,D,A+1,D+1,D)}}
}
function body(){
  const m=new Mesher(),dark=[.10,.09,.09]
  // Compound eyes meet on top of the head; the face below is pale.
  for(const s of[-1,1])ball(m,s*.0037,.0014,-.0305,.0052,.0053,.0052,(y,z)=>y>.72&&z<.2?[.9,.62,.5]:y>-.1?[.42,.26,.22]:[.22,.16,.14])
  ball(m,0,-.0012,-.0322,.0032,.003,.0034,()=>[.95,.85,.55],8,5)
  m.tube([[0,0,-.0275,.0016],[0,.0002,-.0252,.0018],[0,.0005,-.0242,.003]],6,()=>[...dark,0],solid)
  // Thorax: deep and slanted, two pale bands on each flank.
  m.tube([[0,.0006,-.0246,.0024],[0,.0010,-.0222,.0046],[0,.0010,-.0180,.0058],[0,.0014,-.0128,.0060],[0,.0014,-.0082,.0049],[0,.0010,-.0050,.0034]],12,(t,w,x,y)=>{const side=Math.abs(x)>.0026&&y<.0055,band=side&&(Math.abs(t-.34)<.11||Math.abs(t-.72)<.11);return band?[1.15,1.05,.62,0]:y>.006?[.42,.36,.34,0]:[.72,.66,.62,0]},solid)
  // Ten abdomen segments, pinched at every joint, a dark line along the back and dark last rings.
  const p=[];for(let i=0;i<=30;i++){const t=i/30,seg=t*10%1,fat=t<.12?lerp(.0034,.0024,t/.12):lerp(.0020,.0027,smooth(.3,.72,t))*lerp(1,.55,smooth(.86,1,t));p.push([0,.001-.0022*Math.sin(t*2.6)+.0016*t*t,-.0052+t*.055,fat*(1-.05*Math.max(0,1-Math.min(seg,1-seg)*7))])}
  m.tube(p,8,(t,w,x,y)=>{const seg=t*10%1,joint=Math.min(seg,1-seg)<.09,c=t>.83?.3:joint?.22:1,top=Math.abs(x)<.0007&&y>0?.6:1;return[c*top,c*top,c*top,0]},solid)
  for(const s of[-1,1])m.tube([[s*.0006,-.0002,.0492,.0006],[s*.0013,.0002,.0535,.0002]],4,()=>[...dark,0],solid)
  // Six legs folded into a basket under the thorax.
  for(const s of[-1,1])for(const [z,a]of[[-.021,-.005],[-.017,.001],[-.012,.006]])m.tube([[s*.003,-.003,z,.0006],[s*.0085,-.0075,z+a*.5,.00045],[s*.0055,-.0135,z+a,.0003],[s*.007,-.0165,z+a*1.5,.00015]],4,()=>[.07,.06,.06,0],solid)
  return m.geometry()
}
// Wing plan, x from root to tip 0..1: leading edge near y .16, trailing edge below. `hind` is broad at the root.
const lead=x=>.13+.05*Math.sin(x*3.1)*(x<.5?1:.8)+(x>.93?((x-.93)/.07)**2*.22:0)
const trail=(x,hind)=>{const k=hind?lerp(.86,.7,x):lerp(.5,.74,Math.sin(Math.min(1,x*1.25)*1.57));return lerp(.24,k,Math.min(1,(x/.09))**.6)-(x>.8?((x-.8)/.2)**2.2*(k-.36):0)}
function wingMap(){
  const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d'),r=random(77)
  for(const hind of[0,1]){
    const X=x=>6+x*500,Y=y=>hind*256+y*256;g.save();g.beginPath();for(let i=0;i<=60;i++)g.lineTo(X(i/60),Y(lead(i/60)));for(let i=60;i>=0;i--)g.lineTo(X(i/60),Y(trail(i/60,hind)));g.closePath()
    g.fillStyle='rgba(214,226,224,.13)';g.fill();g.lineJoin='round';g.strokeStyle='rgba(38,28,20,.9)';g.lineWidth=3.2;g.stroke();g.clip()
    const amber=g.createLinearGradient(X(0),0,X(.24),0);amber.addColorStop(0,'rgba(205,120,30,.6)');amber.addColorStop(1,'rgba(205,120,30,0)');g.fillStyle=amber;g.fillRect(0,hind*256,512,256)
    const at=(x,k)=>lerp(lead(x),trail(x,hind),k),long=[0,.09,.17,.36,.58,.8] // long veins, close together at the front edge
    g.lineCap='round';long.forEach((k,n)=>{g.lineWidth=n<3?6:4;g.beginPath();for(let i=0;i<=40;i++){const x=i/40;g.lineTo(X(x),Y(at(x,k*(n<3?1:lerp(.5,1,Math.min(1,x*3))))))}g.stroke()})
    g.strokeStyle='rgba(44,34,26,.7)';g.lineWidth=2.4
    for(let n=0;n<long.length;n++){const a=long[n],b=long[n+1]??1,N=[18,18,14,13,12,10][n];for(let i=1;i<N;i++){const x=(i+(r()-.5)*.5)/N;g.beginPath();g.moveTo(X(x),Y(at(x,a)));g.lineTo(X(x+(r()-.5)*.02),Y(at(x,b)));g.stroke()}}
    g.lineWidth=6;g.strokeStyle='rgba(38,28,20,.95)';g.beginPath();g.moveTo(X(.47),Y(at(.47,0)));g.lineTo(X(.5),Y(at(.5,.09)));g.stroke() // nodus
    g.fillStyle='rgba(120,34,14,.96)';g.beginPath();g.moveTo(X(.80),Y(at(.8,0)));g.lineTo(X(.885),Y(at(.885,0)));g.lineTo(X(.875),Y(at(.875,.1)));g.lineTo(X(.805),Y(at(.805,.1)));g.fill() // pterostigma
    g.restore()
  }
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;return t
}
// One wing along +X, unit length, pleated a little; uv picks fore or hind by the sign of the instance's `hind`.
function wingGeometry(n){
  const p=[],q=[],u=[],ix=[],nx=8,ny=4;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=i/nx,y=j/ny;p.push(x,.035*Math.sin(x*2.4)+(j%2?.006:-.006)*(1-x*.6),(y-.17)*.42);q.push(0,1,0);u.push(.012+x*.976,y);if(i&&j){const A=(j-1)*(nx+1)+i-1,D=A+nx+1;ix.push(A,D,A+1,A+1,D,D+1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(q,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals()
  g.setAttribute('hind',new T.InstancedBufferAttribute(Float32Array.from({length:n*4},(_,i)=>i%4>1?1:0),1));return g
}
let map
// colors: one [r,g,b] each. Returns set(i,x,y,z,yaw,pitch,roll,t,scale,lift) and flush().
export function dragonflies(ctx,colors){
  const n=colors.length,skin=new T.MeshStandardNodeMaterial({roughness:.42,side:T.DoubleSide});skin.colorNode=attribute('tint','vec4').rgb.mul(.32)
  const hull=new T.InstancedMesh(body(),skin,n);hull.instanceColor=new T.InstancedBufferAttribute(new Float32Array(colors.flat()),3)
  const clear=new T.MeshStandardNodeMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,roughness:.22,metalness:0}),w=uv(),c=texture(map??=wingMap(),vec2(w.x,w.y.add(attribute('hind','float')).mul(.5).oneMinus()))
  const face=abs(dot(normalWorld,normalize(cameraPosition.sub(positionWorld)))),sheen=smoothstep(.55,.05,face)
  clear.colorNode=c.rgb.mul(.3);clear.opacityNode=c.a.add(c.a.min(.17).mul(sheen).mul(.8))
  const fans=new T.InstancedMesh(wingGeometry(n),clear,n*4);fans.renderOrder=3
  for(const m of[hull,fans]){m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.castShadow=false;m.receiveShadow=false;m.frustumCulled=false;m.userData.noReflect=true;ctx.scene.add(m)}
  return{
    // Fore and hind pairs beat half a beat apart, slowly enough that a 60 Hz picture never strobes.
    set(i,x,y,z,yaw,pitch,roll,t,s=1,effort=1){
      Q.setFromEuler(E.set(pitch,yaw,roll));P.set(x,y,z);hull.setMatrixAt(i,M.compose(P,Q,S.setScalar(s)))
      for(let k=0;k<4;k++){const side=k%2?1:-1,hind=k>1,beat=.06+(.13+.12*effort)*Math.sin(t*31+i*1.9+(hind?2.6:0)),sweep=hind?-.13:.17
        W.setFromEuler(E.set(.12*Math.cos(t*31+i*1.9+(hind?2.6:0)),side*sweep,side*beat));O.set(side*.0025,.0064,hind?-.0095:-.0165).multiplyScalar(s).applyQuaternion(Q).add(P);B.copy(Q).multiply(W)
        const L=(hind?.046:.049)*s;fans.setMatrixAt(i*4+k,M.compose(O,B,S.set(side*L,L,L)))}
    },
    flush(){hull.instanceMatrix.needsUpdate=fans.instanceMatrix.needsUpdate=true}
  }
}
// Hover, dart, hover: place and heading at time t round [x,y,z]. The body turns before it darts and tips into the flight.
export function flight(noise,i,t,c,[rx,ry,rz],T0){
  const g=t/T0+i*.4,k=Math.floor(g),f=g-k,j=(n,o)=>noise(n*3.3+i*7,o)-.5,at=n=>[c[0]+j(n,1)*rx,c[1]+j(n,3)*ry,c[2]+j(n,2)*rz],a=at(k-1),b=at(k),p=at(k-2),head=(u,v)=>Math.atan2(-(v[0]-u[0]),-(v[2]-u[2]))
  const e=smooth(.16,.46,f),y0=head(p,a);let d=head(a,b)-y0;d-=Math.round(d/tau)*tau;const turn=smooth(0,.2,f),go=Math.sin(Math.PI*e)
  return{x:lerp(a[0],b[0],e)+.006*Math.sin(t*2.3+i),y:lerp(a[1],b[1],e)+.012*Math.sin(t*3.1+i*2),z:lerp(a[2],b[2],e),yaw:y0+d*turn,pitch:-.28*go+.05,roll:.5*Math.sin(Math.PI*turn)*Math.max(-1,Math.min(1,d)),effort:.35+.65*go}
}
