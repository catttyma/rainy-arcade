// Walker for places with heights: stairs, stacked floors, edges. Same fields and methods as createMover in player.js,
// plus y (feet) and surface. Position and speed only, no DOM, so that tea-test.js can drive it.
//   world() -> {floors:[[x0,z0,x1,z1, yAtZ0,yAtZ1, surface]], obstacles:[[x0,z0,x1,z1, yLow,yHigh]]}
// One stands on the highest floor within reach of the feet; a drop of more than DROP cannot be walked over.
import {drive,gait,settle} from './player.js'
const {hypot,abs,min,max,exp,ceil,cos,sin,PI}=Math
const clamp=(v,a,b)=>v<a?a:v>b?b:v,damp=(a,b,k,dt)=>b+(a-b)*exp(-k*dt)
const EPS=1e-4,SUB=.08,UP=.3,DROP=.45,TALL=1.68
export function createClimber(world,start){
  const r=gait.radius,safe=[null,null],hit={y:0,floor:null}
  const m={x:start.x,z:start.z,y:start.y,floor:start.y,vx:0,vz:0,ax:0,az:0,rise:0,speed:0,wade:0,moved:0,jumpX:0,jumpZ:0,surface:'stone',grade:0}
  // Highest floor at (x, z) that feet at height y can step on.
  function ground(x,z,y,up=UP){
    hit.floor=null;hit.y=-1e9
    for(const f of world().floors){
      if(x<f[0]-EPS||x>f[2]+EPS||z<f[1]-EPS||z>f[3]+EPS)continue
      const h=f[4]+(f[5]-f[4])*clamp((z-f[1])/(f[3]-f[1]),0,1)
      if(h<=y+up&&h>hit.y){hit.y=h;hit.floor=f}
    }
    return hit.floor?hit.y:null
  }
  const near=(o,x,z,y)=>!(x<=o[0]-r||x>=o[2]+r||z<=o[1]-r||z>=o[3]+r||(o[5]??1e9)<=y+.12||(o[4]??-1e9)>=y+TALL)
  function clear(x,z,y){
    for(const o of world().obstacles)if(near(o,x,z,y)&&r-hypot(x-clamp(x,o[0],o[2]),z-clamp(z,o[1],o[3]))>.002)return false
    return true
  }
  const stand=(x,z,y,up)=>{const g=ground(x,z,y,up);return g!==null&&g>=y-DROP&&clear(x,z,g)?g:null}
  function slide(){
    for(let pass=0;pass<6;pass++){
      let touched=false
      for(const o of world().obstacles){
        if(!near(o,m.x,m.z,m.y))continue
        const dx=m.x-clamp(m.x,o[0],o[2]),dz=m.z-clamp(m.z,o[1],o[3]),d=hypot(dx,dz)
        if(d>=r-EPS||d===0)continue
        const k=r/d-1;m.x+=dx*k;m.z+=dz*k;touched=true
      }
      if(!touched)break
    }
    return stand(m.x,m.z,m.y)
  }
  // The place changed around the walker, or something went wrong: nearest spot on this level, then the last safe one.
  function rescue(k){
    const {x,z,y}=m
    for(let d=.05;d<9;d+=d<1.5?.05:.2)for(let i=0,n=max(12,ceil(d*14));i<n;i++){
      const a=i/n*2*PI,X=x+cos(a)*d,Z=z+sin(a)*d,g=ground(X,Z,y,.9)
      if(g!==null&&abs(g-y)<=.9&&clear(X,Z,g))return put(X,Z,g)
    }
    const s=safe[k];if(s&&stand(...s)!==null)return put(...s)
    put(start.x,start.z,start.y)
  }
  function put(x,z,y){m.x=x;m.z=z;m.y=y;m.vx=m.vz=m.ax=m.az=0}
  m.free=(x,z,y=m.y)=>stand(x,z,y)!==null
  m.ground=ground
  m.place=(x,z,y)=>{const g=ground(x,z,y??1e3);put(x,z,g??y??0);m.floor=m.y;m.rise=m.speed=m.jumpX=m.jumpZ=0}
  m.step=(dt,wx,wz,pace,later)=>{
    m.moved=0;if(!(dt>0))return
    const k0=later?1:0
    let g=stand(m.x,m.z,m.y)
    if(g===null){
      const x=m.x,z=m.z,y=m.y;g=slide()
      if(g===null||!Number.isFinite(g)){m.x=x;m.z=z;rescue(k0)}else m.y=g
      m.jumpX+=x-m.x;m.jumpZ+=z-m.z;if(abs(m.y-y)>.6){m.floor=m.y;m.rise=0}
    }else m.y=g
    ground(m.x,m.z,m.y)
    const f=hit.floor;m.surface=f?.[6]||'stone';m.grade=f?(f[5]-f[4])/(f[3]-f[1]):0
    m.wade=damp(m.wade,m.surface==='stream'?.35:0,3,dt)
    const moving=wx||wz,climb=m.grade*wz
    pace*=(1-m.wade*.5)*(climb>0?1-.42*climb:1+.2*climb)
    drive(m,dt,wx*pace,wz*pace,moving?9:12)
    const n=max(1,ceil(hypot(m.vx,m.vz)*dt/SUB)),sx=m.vx*dt/n,sz=m.vz*dt/n,x0=m.x,z0=m.z
    if(sx||sz)for(let i=0;i<n;i++){
      const x=m.x,z=m.z;let g=null
      // At an edge or a wedge, keep the part of the movement that still leads somewhere.
      for(const [a,b] of [[sx,sz],[sx,0],[0,sz]]){m.x=x+a;m.z=z+b;g=slide();if(g!==null)break}
      if(g===null){m.x=x;m.z=z;break}
      m.y=g;m.moved+=hypot(m.x-x,m.z-z)
    }
    m.lostX=m.vx-(m.x-x0)/dt;m.lostZ=m.vz-(m.z-z0)/dt // taken by walls and edges, felt in body.js
    m.vx=(m.x-x0)/dt;m.vz=(m.z-z0)/dt;m.speed=hypot(m.vx,m.vz)
    safe[k0]=[m.x,m.z,m.y]
    settle(m,'floor','rise',m.y,26,dt)
  }
  return m
}
