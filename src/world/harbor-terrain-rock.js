// Natural ground of the harbour: cliffs, reef pavement with its pools, boulders, mushroom rocks, tetrapods.
// `land(x,z)` is the height of whatever is not built. One node material, `coast`, draws all of it.
import * as T from 'three/webgpu'
import {abs,cameraViewMatrix,clamp,float,max,mix,normalView,normalWorldGeometry,positionWorld,select,smoothstep,texture,vec2,vec3} from 'three/tsl'
import {noiseA,noiseB,openSky} from '../engine/shared.js'
import {pools} from './harbor-plan.js'
import {bed} from './harbor-sea-form.js'
import {bedrock,crag,hash,lattice,noise,smooth,upright} from './tea-terrain-stone.js'

const mixn=(a,b,k)=>a+(b-a)*k,{max:mx,min:mn,hypot,abs:ab}=Math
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
  return mixn(y-(1-smooth(.015,.13,e))*(.13+free*.16),-.06+noise(x*1.3,z*1.3,13)*.05,k)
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
  const side=vec2(select(abs(g.x).greaterThan(abs(g.z)),p.z,p.x),p.y),q=mix(side,p.xz,smoothstep(.55,.7,abs(up))).toVar()
  const a=texture(noiseA,q.mul(.057)).toVar(),b=texture(noiseA,vec2(q.x.mul(.8).sub(q.y.mul(.6)),q.x.mul(.6).add(q.y.mul(.8))).mul(.33)).toVar(),n=texture(noiseB,q.mul(.9)).toVar(),f=texture(noiseB,q.mul(3.1)).toVar()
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
  m.colorNode=clamp(c,0,1);m.roughnessNode=rough
  // The slope lies in the plane of the texture: level ground x,z; walls their run and y.
  const wall=vec3(select(abs(g.x).greaterThan(abs(g.z)),0,slope.x),slope.y,select(abs(g.x).greaterThan(abs(g.z)),slope.x,0)),tilt=mix(wall,vec3(slope.x,0,slope.y),smoothstep(.55,.7,abs(up)))
  m.normalNode=normalView.sub(cameraViewMatrix.mul(tilt.toVec4(0)).xyz).normalize();return m
}

// --- meshes ---
export function heights(B,m){ // tops and backs of the rocks; sand and the hill west of x -20 are drawn by harbor-living
  const s=.48,x0=-20.6,x1=22,z0=-33,z1=30,nx=Math.round((x1-x0)/s),nz=Math.round((z1-z0)/s)
  lattice(B,nx,nz,(i,j)=>{const x=x0+i*s,z=z1-j*s;return[x,land(x,z),z]},()=>m,{keep:(x,y,z)=>!(x>-.9&&x<16.8&&z>-8.8&&z<8.6)&&!(x>-15.6&&x<-1.8&&z>-8.6&&z<22)&&!(x>-1.5&&x<13&&z>12.6&&z<14.4)&&y>bed(x,z)-.2})
}
export function reef(B,m){
  const x0=-1,x1=17,z0=-9,z1=8.8,s=.125,nx=Math.round((x1-x0)/s),nz=Math.round((z1-z0)/s)
  for(let k=0;k<2;k++){const a=k?z0+(z1-z0)/2:z0,n=nz>>1;lattice(B,nx,n,(i,j)=>{const x=x0+i*s,z=a+(z1-z0)/2*(1-j/n);return[x,reefY(x,z)-(mn(x1-x,z1-z)<.3?.06:0),z]},()=>m,{keep:(x,y,z)=>x>-.9||z<7})}
}
// Weathered block: a lump with a few broken planes, edges rounded by the sea.
function boulder(B,[m],x,y,z,r,seed,sy=.7){
  const big=r>.4,n=big?22:14,k=big?13:9,h=hash(seed,3)*6.28,cuts=Array.from({length:7},(_,i)=>{const a=i*2.4+h,c=(hash(seed,i,7)-.45)*1.3,l=hypot(1,c);return[Math.cos(a)/l,c/l,Math.sin(a)/l,.6+hash(seed,i,8)*.3]})
  lattice(B,n,k,(i,j)=>{const a=-(i%n)/n*Math.PI*2+h,e=j/k*Math.PI,s=mx(.012,Math.sin(e)),c=-Math.cos(e),X=Math.cos(a)*s,Z=Math.sin(a)*s;let q=0;for(const p of cuts){const d=mx(0,X*p[0]+c*p[1]+Z*p[2])/p[3];q+=d**10}q=mn(1.15,q**-.1);q*=r*(1+noise(X*2.3+seed,c*2.3+Z*1.7,seed)*.09+noise(X*6+seed,c*6+Z*5,seed)*.03);return[x+X*q,y+c*q*sy,z+Z*q]},()=>m)
}
// Faces of jointed rock in front of the plateaus: [x0,z0,x1,z1,foot,top,seed]; seen from the front x0,z0 is on the left.
const faces=[[-8.7,-4.02,-4.95,-4.02,3.6,6.34,3,.18],[-3.1,-4.02,1.05,-4.02,3.2,6.32,4,.2],[1.02,-3.98,1.02,-9.3,-.4,6.36,5],[.7,-8.8,4.3,-8.8,-.3,6.38,6,.55],[-15.02,3.3,-15.02,-4.1,3.7,6.22,7,.1],[-1.02,-.7,-1.02,-4.1,-.4,3.94,8],[-2.03,3.25,-2.03,-.9,-.4,3.94,9],[-1,8.1,-1,3.1,-.4,3.86,10],[-2.1,-.78,-.95,-.78,-.4,3.92,11]]
export function cliffs(B,m){
  for(const [x0,z0,x1,z1,y0,y1,seed,free] of faces){
    const F=upright(x0,z0,x1,z1,y0,0),L=F.L,H=y1-y0
    bedrock(B,F,L,H,{seed,size:free>.3?1.7:free?.85:1.3,flat:free?.42:.5,out:free>.3?.7:free?free*2.2:.26,max:free||.1,soft:free?2.2:1.6,dip:.09,parts:free?1:2,top:a=>H+noise(a*1.1,seed,21)*.07,at:(a,b)=>-.1-smooth(.75,1,b/H)*.12+noise(a*.7,b*.9,seed)*.1,mat:()=>m})
    B.quad(m,F.P(0,-.2,-.3),F.P(L,-.2,-.3),F.P(L,H-.05,-.3),F.P(0,H-.05,-.3))
    B.quad(m,F.P(0,H-.03,-.05),F.P(L,H-.03,-.05),F.P(L,H-.02,-.9),F.P(0,H-.02,-.9))
  }
  // The headland east of the tower: broken steps down to the gully, open to the sea.
  const F=upright(3.9,-9.3,14.2,-9.3,-.4,.1);bedrock(B,F,F.L,5.5,{seed:15,size:1.7,flat:.42,out:.6,max:.45,soft:1.6,dip:.07,parts:2,top:a=>5.45-smooth(7,10.3,a)*1.6+noise(a*.6,2,22)*.35,at:(a,b)=>-b*.16+noise(a*.5,b*.5,16)*.4,mat:()=>m})
  const E=upright(14,-9.1,14,-26,-.6,.16);bedrock(B,E,E.L,5.2,{seed:16,size:2,flat:.42,out:.7,max:.5,soft:1.6,dip:.05,parts:2,top:a=>4.3+noise(a*.4,2,23)*.7,at:(a,b)=>-b*.15+noise(a*.4,b*.5,17)*.45,mat:()=>m})
}
export function boulders(B,m){
  // The hollow stone that may hold a glass float (nook in harbor-things.js).
  boulder(B,[m],7.75,.46,4.95,.44,77,.62);for(let i=0;i<7;i++){const a=i*.9;boulder(B,[m],7.75+Math.cos(a)*.2,.735,4.95+Math.sin(a)*.2,.075+hash(i,1,7)*.035,90+i,.8)}
  const put=(x,z,r,i,sy=.72,y=reefY(x,z))=>boulder(B,[m],x,y+r*sy*.35,z,r,600+i,sy)
  // The gully is choked with fallen blocks; their first row stands where the level reef ends.
  for(let i=0;i<13;i++)put(1.6+i*.98+hash(i,1,81)*.3,-4.75-hash(i,2,81)*.35,.52+hash(i,3,81)*.3,i)
  for(let i=0;i<34;i++)put(1.8+hash(i,4,82)*12.5,-5.6-hash(i,5,82)*2.9,.3+hash(i,6,82)**2*.95,20+i,.75,.35+hash(i,7,82)*.5)
  for(let i=0;i<10;i++)put(-.75+hash(i,1,83)*1.35,-3.6+i*.98,.26+hash(i,2,83)*.32,60+i,.7,-.05)
  for(let i=0;i<30;i++){const a=hash(i,1,84),x=i%2?13.7+hash(i,2,84)*3.4:2+a*13,z=i%2?-4+a*11:7.6+hash(i,2,84)*1.1;if(z>7&&x<2.4)continue;put(x,z,.2+hash(i,3,84)**2*.6,80+i,.6)}
}
// Mushroom rocks: a hard cap the weather left on a waisted neck.
export function mushrooms(B,m){
  for(const [x,z,h,r,s] of [[16.4,-6.2,2.9,.95,1],[20.3,1.2,2.2,.8,2],[15.8,-11.5,2.4,.75,3],[19.2,-3.6,1.5,.62,4]]){
    const y=mx(-.9,land(x,z)-.3),lean=(hash(s,1,91)-.5)*.25,prof=[[1.5,0],[1.05,.12],[.62,.3],[.42,.5],[.46,.62],[.84,.7],[1.06,.77],[1.1,.85],[.86,.95],[.4,1.02],[.02,1.03]]
    lattice(B,26,(prof.length-1)*3,(i,j)=>{const v=j/3,k=mn(prof.length-2,v|0),t=v-k,e=t*t*(3-2*t),q=mixn(prof[k][0],prof[k+1][0],e)*r,c=mixn(prof[k][1],prof[k+1][1],t)*h,a=-(i%26)/26*Math.PI*2,w=1+noise(Math.cos(a)*1.4+s*5,c*1.3+Math.sin(a)*1.4,s)*.24+crag(Math.cos(a)*q,c,Math.sin(a)*q,.5,s)*.07;return[x+Math.cos(a)*q*w+lean*c,y+c+noise(Math.cos(a)*2,Math.sin(a)*2,s)*.1*(c/h),z+Math.sin(a)*q*w*.88]},()=>m)
  }
}
// Four-legged concrete blocks heaped around the head of the pier. Legs point to the corners of a tetrahedron.
const legs=[[0,1,0],[.943,-.333,0],[-.471,-.333,.816],[-.471,-.333,-.816]].map(v=>new T.Vector3(...v))
export const blocks=[];{const e=new T.Euler();let i=0
  for(const [n,z0,x0,dx,y] of [[8,8.2,15.2,0,-.35],[7,8.6,16.9,.15,-.55],[6,9.2,18.7,.2,-.8],[7,8.9,15.9,.1,.75],[5,9.9,17.6,.1,.45],[4,10.7,16.3,.2,1.55]])for(let k=0;k<n;k++,i++)
    blocks.push({x:x0+(hash(i,1,95)-.5)*.5+dx*(k%2),y:y+(hash(i,2,95)-.5)*.25,z:z0+k*1.5+(hash(i,3,95)-.5)*.35,r:.95+hash(i,4,95)*.12,e:e.set(hash(i,5,95)*6.28,hash(i,6,95)*6.28,hash(i,7,95)*6.28).clone()})
  for(const [x,z,y] of [[3.4,16.2,-.75],[12.6,16.4,-.6],[14.9,20.2,-.8]])blocks.push({x,y,z,r:.9,e:e.set(x,z,y).clone(),low:true})}
export function tetrapods(B,paints,later){
  const v=new T.Vector3(),u=new T.Vector3(),w=new T.Vector3()
  blocks.forEach((b,i)=>{
    if(b.low&&!later)return
    const sink=later?-.12:0,q=new T.Quaternion().setFromEuler(b.e),m=paints[i%paints.length]
    for(const l of legs){v.copy(l).applyQuaternion(q);u.set(ab(v.y)<.9?0:1,ab(v.y)<.9?1:0,0).cross(v).normalize();w.crossVectors(v,u)
      const rows=[[0,.36],[.3,.34],[.88,.25],[.96,.215],[1,.13]]
      B.surf(m,12,rows.length-1,(s,t)=>{const [d,r]=rows[Math.round(t*(rows.length-1))],a=s*Math.PI*2,c=Math.cos(a)*r*b.r,n=Math.sin(a)*r*b.r;return[b.x+v.x*d*b.r+u.x*c+w.x*n,b.y+sink+v.y*d*b.r+u.y*c+w.y*n,b.z+v.z*d*b.r+u.z*c+w.z*n]})
      B.fan(m,Array.from({length:12},(_,k)=>{const a=k/12*Math.PI*2,c=Math.cos(a)*.13*b.r,n=Math.sin(a)*.13*b.r;return[b.x+v.x*b.r+u.x*c+w.x*n,b.y+sink+v.y*b.r+u.y*c+w.y*n,b.z+v.z*b.r+u.z*c+w.z*n]}))}
  })
}
