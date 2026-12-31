// Natural ground of the harbour: reef pavement with its pools, and where the carved cliffs, boulders, mushroom rocks and tetrapods stand.
// `land(x,z)` is the height of whatever is not built. One node material, `coast`, draws all of it.
import * as T from 'three/webgpu'
import {abs,attribute,cameraViewMatrix,clamp,cross,dFdx,dFdy,float,max,mix,normalView,normalWorldGeometry,positionWorld,select,smoothstep,texture,vec2,vec3} from 'three/tsl'
import {noiseA,noiseB,openSky} from '../engine/shared.js'
import {pools} from './harbor-plan.js'
import {bed} from './harbor-sea-form.js'
import {crag,hash,lattice,noise,smooth} from './tea-terrain-stone.js'
import {loadCarved} from './carve-load.js'
// Carved in Blender (tools/blender/harbor-*.py). The cliffs stand in their true place; boulders, mushroom rocks and blocks are turned and scaled.
const lumps=[0,1,2,3,4].map(i=>'harbor-boulder'+i),C=await loadCarved(['harbor-cliff','harbor-head','harbor-ledge','harbor-bank','harbor-stair-left','harbor-stair-right','harbor-mushroom0','harbor-mushroom1','harbor-nook','harbor-tetra0','harbor-tetra1',...lumps,...lumps.map(n=>n+'s')])

const mixn=(a,b,k)=>a+(b-a)*k,{max:mx,min:mn,hypot}=Math
// --- heights ---
const rise=(x,z)=>smooth(-19,-46,x)*8.5+noise(x*.13,z*.13,6)*1.5*smooth(-17,-27,x)
// Plateaus [x0,z0,x1,z1,top,slope of their sides,share of the hill's rise]. Sides that a wall or cliff of their own covers stand back from it.
const plates=[[-70,-26,-10.5,-4.5,7.86,6,1],[-70,-5,-15.45,8,6.06,6,1],[-70,8,-22,27,5.2,2.2,1],[-22,7,-16.4,27,1.45,1.3,0],[-11,-26,3.6,-20.3,7.45,6,0],[-10.5,-21,3.4,-9.2,6.12,6,0],[3,-26,13.2,-10.6,4.85,2.3,0],[-15,-9,-2.5,7.5,3.3,6,0],[-16,8,-1.5,22.4,1,6,0],[-1.6,12.5,13.4,14.5,.8,6,0]]
// Reef: joints of the pavement cut the rock into blocks; pools are hollows.
export const pool=(x,z)=>{let k=0;for(const [a,b,c,d] of pools){const q=hypot((x-a)/c,(z-b)/d)*(1+noise(x*1.7,z*1.7,31)*.16);k=mx(k,smooth(1.12,.55,q))}return k}
function joints(x,z){ // [distance to the nearest joint, cell noise]
  const s=1.75,X=(x*.94+z*.34)/s,Z=(z*.94-x*.34)/s*1.5,i=Math.floor(X),j=Math.floor(Z);let a=9,b=9,h=0
  for(let m=-1;m<2;m++)for(let n=-1;n<2;n++){const u=hash(i+m,j+n,71),v=hash(i+m,j+n,72),d=hypot(i+m+.16+u*.68-X,j+n+.16+v*.68-Z);if(d<a){b=a;a=d;h=u*7.3%1}else if(d<b)b=d}
  return[(b-a)*s*.5,h]
}
export function reefY(x,z){
  const out=mx(0,x-13,z-7,1-x),up=mx(0,-4-z),[e,h]=joints(x+noise(x*.6,z*.6,8)*.25,z+noise(x*.6,z*.6,9)*.25),k=pool(x,z)
  const free=smooth(.1,1.2,mx(out,up)),y=.405+(h-.5)*(.05+free*.5)-out*.2-mx(0,out-3)*.16+up*.05+noise(x*.5,z*.5,11)*.03+noise(x*2.3,z*2.3,12)*.014
  return mixn(y-(1-smooth(.015,.13+free*.2,e))*(.13+free*.16),-.06+noise(x*1.3,z*1.3,13)*.05,k)
}
export function land(x,z){
  const w=noise(x*.45,z*.45,3)*.35+noise(x*.15,z*.15,4)*.5;let h=-9
  for(const [x0,z0,x1,z1,top,s,r] of plates){
    const d=hypot(mx(x0-x,0,x-x1),mx(z0-z,0,z-z1)),far=d>0&&(x>14||z>27||z<-26||x<-16&&z>8)?w*smooth(0,2,d):0
    h=mx(h,top+r*rise(x,z)-d*s*(far?.62:1)+far*2+(d>0?crag(x,top-d*s,z,1.3,5)*.5*smooth(0,1,d):r*noise(x*.5,z*.5,14)*.16*smooth(-16,-22,x)))
  }
  if(x>-1.6&&x<21&&z>-10.5&&z<10.5)h=mx(h,reefY(x,z))
  return mx(h,bed(x,z)-.25)
}

// --- surface ---
export function coast(later){
  const m=new T.MeshStandardNodeMaterial({metalness:0}),p=positionWorld,g=normalWorldGeometry,up=g.y,flat=smoothstep(.62,.84,up).toVar()
  // Drawn from above or from one side, whichever a face looks to more; a mixture of the two would smear on worn ledges. The slopes of the
  // coordinates are taken before the choice, so that no wrong (blurred) level of the textures shows along the seam.
  // The true face counts, not the rounded normal.
  const px=dFdx(p).toVar(),py=dFdy(p).toVar(),face=abs(cross(px,py)).toVar(),lies=face.y.greaterThan(max(face.x,face.z).mul(.8)),east=face.x.greaterThan(face.z),lay=v=>select(lies,v.xz,vec2(select(east,v.z,v.x),v.y)).toVar(),q=lay(p),qx=lay(px),qy=lay(py)
  const turn=v=>vec2(v.x.mul(.8).sub(v.y.mul(.6)),v.x.mul(.6).add(v.y.mul(.8))),tex=(t,k,w=v=>v)=>texture(t,w(q).mul(k)).grad(w(qx).mul(k),w(qy).mul(k)).toVar()
  const a=tex(noiseA,.057),b=tex(noiseA,.33,turn),n=tex(noiseB,.9),f=tex(noiseB,3.1)
  // Beds of sandstone, tilted a little, with rusty seams.
  const s=p.y.add(p.x.mul(.07)).add(p.z.mul(.045)).add(a.b.mul(.5)),bedd=texture(noiseA,vec2(s.mul(.31),p.x.add(p.z).mul(.012))).toVar()
  let c=mix(vec3(.185,.16,.125),vec3(.325,.27,.19),bedd.r.mul(.75).add(b.b.mul(.35)))
  c=mix(c,vec3(.27,.115,.045),smoothstep(.56,.72,bedd.b.mul(.7).add(b.r.mul(.4))).mul(.55));c=c.mul(b.g.mul(.42).oneMinus()).mul(n.b.mul(.5).add(.72)).mul(f.a.mul(.25).add(.82))
  // Grass on what is high and level, short and salt-burnt.
  const high=smoothstep(2.4,3.4,p.y),grass=smoothstep(.34,.52,a.r.mul(.4).add(b.b.mul(.5)).add(flat.mul(.12))).mul(flat).mul(high).toVar()
  const sward=mix(later?vec3(.075,.1,.024):vec3(.045,.06,.02),later?vec3(.2,.2,.065):vec3(.12,.115,.045),b.r.mul(.5).add(n.b.mul(.5))).mul(f.b.mul(.5).add(.72))
  c=mix(c,sward,grass);let rough=float(.93),slope=n.rg.sub(.5).mul(.95).add(f.rg.sub(.5).mul(.5))
  if(later){
    // What the sea left: a chalky crust of old coral and barnacles below the old tide line, sand in the joints.
    const crust=smoothstep(.95,.35,p.y.add(b.r.mul(.5)).sub(.2)).mul(smoothstep(.4,.62,b.b.mul(.6).add(n.b.mul(.45)))).toVar()
    c=mix(c,vec3(.5,.46,.38).mul(f.b.mul(.5).add(.62)),crust.mul(.62))
    const low=smoothstep(.3,.1,p.y.add(b.b.sub(.5).mul(.35))).mul(smoothstep(.5,.8,up)).toVar()
    c=mix(c,mix(vec3(.4,.32,.2),vec3(.56,.47,.32),a.b).mul(f.b.mul(.22).add(.86)),low.mul(.8));slope=mix(slope,f.rg.sub(.5).mul(.3),low)
    const moss=smoothstep(.6,.78,b.r.mul(.55).add(a.b.mul(.5)).add(up.mul(.06))).mul(smoothstep(.5,1.5,p.y)).mul(smoothstep(-.2,.4,up)).mul(grass.oneMinus());c=mix(c,vec3(.075,.1,.025).mul(n.b.mul(.8).add(.6)),moss.mul(.75))
  }else{
    // Black weed and barnacles where the tide goes, then rock that spray keeps dark.
    const t=p.y.add(b.r.sub(.5).mul(.9)),tide=smoothstep(.85,.15,t),spray=smoothstep(2.6,.4,t).toVar()
    const weed=smoothstep(.45,.6,b.b.mul(.6).add(a.g.mul(.3)).add(n.b.mul(.2)));c=mix(c.mul(spray.mul(.42).oneMinus()),mix(vec3(.022,.03,.014),vec3(.05,.062,.02),f.b),tide.mul(weed).mul(.8))
    c=mix(c,vec3(.33,.31,.27),smoothstep(.62,.7,f.a.mul(.5).add(b.b.mul(.5))).mul(smoothstep(.05,.3,t)).mul(smoothstep(.95,.5,t)).mul(.45))
    const wet=max(spray.mul(.85),openSky('now',p.add(vec3(0,.2,0))).mul(flat).mul(.6)).mul(grass.oneMinus().mul(.8).add(.2));rough=mix(rough,mix(float(.5),float(.27),smoothstep(.45,.62,a.r.add(b.b.sub(.5).mul(.4)))),wet);c=c.mul(1.25)
  }
  m.colorNode=clamp(c,0,1).mul(attribute('shade','float'));m.roughnessNode=rough // shade: hollows of the carved rocks, 1 elsewhere
  // The slope lies in the plane of the texture: level ground x,z; walls their run and y.
  const wall=vec3(select(east,0,slope.x),slope.y,select(east,slope.x,0)),tilt=select(lies,vec3(slope.x,0,slope.y),wall)
  m.normalNode=normalView.sub(cameraViewMatrix.mul(tilt.toVec4(0)).xyz).normalize();return m
}

// --- meshes ---
export function heights(B,m){ // tops and backs of the rocks; sand and the hill west of x -20 are drawn by harbor-living
  const s=.48,x0=-20.6,x1=22,z0=-33,z1=30,nx=Math.round((x1-x0)/s),nz=Math.round((z1-z0)/s)
  lattice(B,nx,nz,(i,j)=>{const x=x0+i*s,z=z1-j*s;return[x,land(x,z),z]},()=>m,{keep:(x,y,z)=>!(x>-.9&&x<16.8&&z>-8.8&&z<8.6)&&!(x>-15.6&&x<-1.8&&z>-8.6&&z<22)&&!(x>-1.5&&x<13&&z>12.6&&z<14.4)&&!(x>3.6&&x<16.8&&z>-10.4&&z<-8.7)&&!(x>-.9&&x<=3.6&&z>-9.3&&z<-8.7)&&!(x>13&&x<16.8&&z>-25&&z<-10.3&&y>.4)&&y>bed(x,z)-.2})
}
export function reef(B,m){
  const x0=-1,x1=17,z0=-9,z1=8.8,s=.125,nx=Math.round((x1-x0)/s),nz=Math.round((z1-z0)/s)
  for(let k=0;k<2;k++){const a=k?z0+(z1-z0)/2:z0,n=nz>>1;lattice(B,nx,n,(i,j)=>{const x=x0+i*s,z=a+(z1-z0)/2*(1-j/n);return[x,reefY(x,z)-(mn(x1-x,z1-z)<.3?.06:0),z]},()=>m,{keep:(x,y,z)=>x>-.9||z<7})}
}
// Collects carved rocks, each with its own matrix, into one mesh for the surface material.
export class Carvings{
  constructor(){this.list=[];this.n=this.k=0}
  put(name,m=null){const g=C[name];this.list.push([g,m]);this.n+=g.attributes.position.count;this.k+=g.index.count}
  geometry(){
    const p=new Float32Array(this.n*3),q=new Float32Array(this.n*3),s=new Float32Array(this.n),x=new Uint32Array(this.k),N=new T.Matrix3();let o=0,w=0
    for(const [g,m] of this.list){
      const P=g.attributes.position.array,Q=g.attributes.normal.array,n=g.attributes.position.count;s.set(g.attributes.shade.array,o)
      if(!m){p.set(P,o*3);q.set(Q,o*3)}else{const e=m.elements,h=N.getNormalMatrix(m).elements
        for(let i=0;i<n*3;i+=3){const a=P[i],b=P[i+1],c=P[i+2],u=Q[i],v=Q[i+1],t=Q[i+2],k=o*3+i,X=h[0]*u+h[3]*v+h[6]*t,Y=h[1]*u+h[4]*v+h[7]*t,Z=h[2]*u+h[5]*v+h[8]*t,l=Math.hypot(X,Y,Z)||1;p[k]=e[0]*a+e[4]*b+e[8]*c+e[12];p[k+1]=e[1]*a+e[5]*b+e[9]*c+e[13];p[k+2]=e[2]*a+e[6]*b+e[10]*c+e[14];q[k]=X/l;q[k+1]=Y/l;q[k+2]=Z/l}}
      const I=g.index.array;for(let i=0;i<I.length;i++)x[w++]=I[i]+o;o+=n
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(q,3));g.setAttribute('shade',new T.BufferAttribute(s,1));g.setIndex(new T.BufferAttribute(x,1));return g
  }
}
const E=new T.Euler(),Q=new T.Quaternion(),V=new T.Vector3(),S=new T.Vector3(),at=(x,y,z,s,yaw=0,rx=0,rz=0,sy=s,sz=s)=>new T.Matrix4().compose(V.set(x,y,z),Q.setFromEuler(E.set(rx,yaw,rz,'YXZ')),S.set(s,sy,sz))
export function cliffs(K){for(const n of ['cliff','head','ledge','bank'])K.put('harbor-'+n)}
// The faces beside the stair to the lighthouse, in a mesh of their own (one stands close to them, and from elsewhere they are not drawn),
// and what has dropped off them: stones against the foot, clear of the way.
export function stair(K){
  K.put('harbor-stair-left');K.put('harbor-stair-right')
  for(const [x,z,r,i] of [[-9.1,-3.86,.15,1],[-8.72,-3.80,.09,2],[-7.5,-3.88,.17,3],[-7.2,-3.78,.08,4],[-6.92,-3.85,.12,5],[-5.55,-3.88,.14,6],[-5.28,-3.80,.07,7],[-2.86,-3.84,.10,8],[-2.52,-3.88,.16,9],[-2.22,-3.8,.08,10]])boulder(K,x,3.985+r*.42,z,r*1.35,740+i,.68,false)
}
// A fallen block: one of five, turned, tipped, some of them upside down. Those one walks beside keep all their triangles.
function boulder(K,x,y,z,r,seed,sy=.7,near=r>.62){
  const v=hash(seed,1,31)*5|0,over=hash(seed,2,31)<.4?Math.PI:0,s=r*1.04
  K.put(lumps[v]+(near?'':'s'),at(x,y,z,s,hash(seed,3,31)*6.283,over+(hash(seed,4,31)-.5)*.5,(hash(seed,5,31)-.5)*.5,s*sy/.68))
}
// In two meshes, the gully and the side towards the sea, so that neither is drawn when only the other is in sight.
const strew=(K,x,z,r,i,sy=.72,y=reefY(x,z),near)=>boulder(K,x,y+r*sy*.35,z,r,600+i,sy,near)
const rim=(K,side)=>{for(let i=0;i<30;i++){if(i%2!==side)continue;const a=hash(i,1,84),x=i%2?13.7+hash(i,2,84)*3.4:2+a*13,z=i%2?-4+a*11:7.6+hash(i,2,84)*1.1;if(z>7&&x<2.4)continue;strew(K,x,z,.2+hash(i,3,84)**2*.6,80+i,.6)}}
export function boulders(K){
  rim(K,0)
  // The hollow stone that may hold a glass float (nook in harbor-things.js).
  K.put('harbor-nook',at(7.75,.36,4.95,1,.6))
  const put=(...a)=>strew(K,...a)
  // The gully is choked with fallen blocks; their first row stands where the level reef ends.
  for(let i=0;i<13;i++)put(1.6+i*.98+hash(i,1,81)*.3,-4.75-hash(i,2,81)*.35,.52+hash(i,3,81)*.3,i,.72,undefined,true)
  for(let i=0;i<34;i++)put(1.8+hash(i,4,82)*12.5,-5.6-hash(i,5,82)*2.9,.3+hash(i,6,82)**2*.95,20+i,.75,.35+hash(i,7,82)*.5)
  for(let i=0;i<10;i++)put(-.75+hash(i,1,83)*1.35,-3.6+i*.98,.26+hash(i,2,83)*.32,60+i,.7,-.05,i%2===0)
}
export function shore(K){
  mushrooms(K);rim(K,1)
}
// Mushroom rocks: a hard cap the weather left on a waisted neck. Two carvings, one tall, one squat.
function mushrooms(K){
  for(const [x,z,h,r,v,yaw] of [[16.4,-6.2,2.9,.95,0,.4],[20.3,1.2,2.2,.8,1,2.1],[15.8,-11.5,2.4,.75,0,3.3],[19.2,-3.6,1.5,.62,1,5]]){const s=r/[.95,.8][v];K.put('harbor-mushroom'+v,at(x,mx(-.9,land(x,z)-.3),z,s,yaw,0,0,h/[2.9,2.2][v]))}
}
// Four-legged concrete blocks heaped around the head of the pier.
export const blocks=[];{const e=new T.Euler();let i=0
  for(const [n,z0,x0,dx,y] of [[8,8.2,15.2,0,-.35],[7,8.6,16.9,.15,-.55],[6,9.2,18.7,.2,-.8],[7,8.9,15.9,.1,.75],[5,9.9,17.6,.1,.45],[4,10.7,16.3,.2,1.55]])for(let k=0;k<n;k++,i++)
    blocks.push({x:x0+(hash(i,1,95)-.5)*.5+dx*(k%2),y:y+(hash(i,2,95)-.5)*.25,z:z0+k*1.5+(hash(i,3,95)-.5)*.35,r:.95+hash(i,4,95)*.12,e:e.set(hash(i,5,95)*6.28,hash(i,6,95)*6.28,hash(i,7,95)*6.28).clone()})
  for(const [x,z,y] of [[3.4,16.2,-.75],[12.6,16.4,-.6],[14.9,20.2,-.8]])blocks.push({x,y,z,r:.9,e:e.set(x,z,y).clone(),low:true})}
export function tetrapods(root,paints,later){
  blocks.forEach((b,i)=>{
    if(b.low&&!later)return
    const o=new T.Mesh(C['harbor-tetra'+(hash(i,8,95)<(later?.4:.12)?1:0)],paints[i%paints.length]);o.position.set(b.x,b.y+(later?-.12:0),b.z);o.rotation.copy(b.e);o.scale.setScalar(b.r);root.add(o)
  })
}
