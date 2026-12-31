// Modelling helpers for props: parametric skins, patches laid on them, and stampable prototypes.
import * as T from 'three/webgpu'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mesh,paint,box as kitBox,rod as kitRod} from '../kit.js'

// Segment multiplier: distant copies are built from the same functions with fewer facets.
let Q=1
export const detail=(q,f)=>{const o=Q;Q=q;try{return f()}finally{Q=o}},isLow=()=>Q<1,isFar=()=>Q<.3,level=()=>Q>=1?'full':Q>.5?'mid':Q>.3?'lo':'far'
const seg=(n,m=1)=>Math.max(m,Math.round(n*Q),n>=14?Math.round(n*.36):1)
export const rod=(p,m,a,b,c,d,e,f,r,n=r<.012?6:r<.03?8:12)=>kitRod(p,m,a,b,c,d,e,f,r,Math.max(4,seg(n)))
export const tube=(p,mat,pts,r,s=16,n=6)=>mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),seg(s,3),r,Q<1?Math.max(3,n-2):n),mat)

export const lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),TAU=Math.PI*2
export const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)}
const pw=(x,e)=>Math.sign(x)*Math.abs(x)**e

// Rows of [t, a, b, ...] -> smooth function t -> [a, b, ...] (monotone cubic, so profiles never overshoot).
export function track(rows){
  const n=rows.length,m=rows[0].length-1,s=[]
  for(let k=1;k<=m;k++){
    const d=[],q=[];for(let i=0;i<n-1;i++)d.push((rows[i+1][k]-rows[i][k])/(rows[i+1][0]-rows[i][0]))
    for(let i=0;i<n;i++)q.push(i===0?d[0]:i===n-1?d[n-2]:d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]));s.push(q)
  }
  return t=>{
    t=clamp(t,rows[0][0],rows[n-1][0]);let i=0;while(i<n-2&&t>rows[i+1][0])i++
    const h=rows[i+1][0]-rows[i][0],x=(t-rows[i][0])/h,x2=x*x,x3=x2*x,o=[]
    for(let k=0;k<m;k++)o.push((2*x3-3*x2+1)*rows[i][k+1]+(x3-2*x2+x)*h*s[k][i]+(3*x2-2*x3)*rows[i+1][k+1]+(x3-x2)*h*s[k][i+1])
    return o
  }
}
const rounds=new Map()
// Cheap soft-edged box (one bevel segment).
export function slab(p,mat,x,y,z,w,h,d,r=.01,rx=0,ry=0,rz=0){
  if(Q<.5)return kitBox(p,mat,x,y,z,w,h,d,rx,ry,rz);const k=[w,h,d,r].join();if(!rounds.has(k))rounds.set(k,new RoundedBoxGeometry(w,h,d,1,Math.min(r,w*.49,h*.49,d*.49)));return mesh(p,rounds.get(k),mat,x,y,z,rx,ry,rz)
}
const steps=(n,bevel)=>{n=seg(n);const a=[];if(bevel)a.push(0);for(let i=0;i<=n;i++)a.push(bevel?bevel+(1-2*bevel)*i/n:i/n);if(bevel)a.push(1);return a}

const range=n=>Array.from({length:n+1},(_,i)=>i/n)
// f(u,v)->[x,y,z] sampled to a mesh facing away from `c` (default: its own centroid, i.e. the convex side).
export function surf(f,nu,nv,{c,two=false,flip=false,raw=false,us,vs}={}){
  us??=raw?range(nu):steps(nu);vs??=raw?range(nv):steps(nv);nu=us.length-1;nv=vs.length-1
  const n=(nu+1)*(nv+1),pos=new Float32Array(n*3),uv=new Float32Array(n*2),idx=[],m=[0,0,0];let k=0
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++,k++){const p=f(us[i],vs[j]);pos.set(p,k*3);uv[k*2]=us[i];uv[k*2+1]=vs[j];m[0]+=p[0]/n;m[1]+=p[1]/n;m[2]+=p[2]/n}
  c??=m;let sum=0
  const P=i=>[pos[i*3],pos[i*3+1],pos[i*3+2]]
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
    const a=j*(nu+1)+i,b=a+1,d=a+nu+1,e=d+1
    for(const[x,y,z]of[[a,b,e],[a,e,d]]){
      const A=P(x),B=P(y),C=P(z),ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=C[0]-A[0],vy=C[1]-A[1],vz=C[2]-A[2]
      const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx
      if(nx*nx+ny*ny+nz*nz<1e-18)continue
      sum+=nx*(A[0]-c[0])+ny*(A[1]-c[1])+nz*(A[2]-c[2]);idx.push(x,y,z)
    }
  }
  if((sum<0)!==flip)for(let i=0;i<idx.length;i+=3)[idx[i],idx[i+1]]=[idx[i+1],idx[i]]
  let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
  // Weld normals across closed seams.
  const N=g.attributes.normal,near=(a,b)=>Math.abs(pos[a*3]-pos[b*3])+Math.abs(pos[a*3+1]-pos[b*3+1])+Math.abs(pos[a*3+2]-pos[b*3+2])<1e-5
  const weld=(a,b)=>{const x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}
  for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu;if(near(a,b))weld(a,b)}
  for(let i=0;i<=nu;i++){const b=nv*(nu+1)+i;if(near(i,b))weld(i,b)}
  g.userData.sign=sum<0!==flip?-1:1
  return two?twoSided(g):g
}
export function twoSided(g){
  const b=g.clone(),i=b.index.array,n=b.attributes.normal;for(let k=0;k<i.length;k+=3)[i[k],i[k+1]]=[i[k+1],i[k]]
  for(let k=0;k<n.array.length;k++)n.array[k]*=-1
  return mergeGeometries([g,b])
}
// A skin remembers its function so that lamps, grilles and stripes can be laid exactly on the panel.
export function skin(f,o={}){
  const s=surf(f,20,20,o).userData.sign,d=1e-3
  const normal=(u,v)=>{
    const a=f(clamp(u-d),v),b=f(clamp(u+d),v),p=f(u,clamp(v-d)),q=f(u,clamp(v+d))
    const x=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],y=[q[0]-p[0],q[1]-p[1],q[2]-p[2]]
    const n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],l=(Math.hypot(...n)||1)*s
    return[n[0]/l,n[1]/l,n[2]/l]
  }
  const at=(u,v,h=0)=>{const p=f(u,v);if(!h)return p;const n=normal(u,v);return[p[0]+n[0]*h,p[1]+n[1]*h,p[2]+n[2]*h]}
  return{f,at,normal,geo:(nu,nv,q)=>surf(f,nu,nv,{...o,...q}),
    // map(s,t)->[u,v]; raised by h with a bevelled border that sinks into the panel.
    patch(map,h=.004,nu=8,nv=4,bevel=.06){
      if(Q<.3)bevel=0
      const us=steps(nu,bevel),vs=steps(nv,bevel),e=x=>x===0||x===1
      const g=(a,b)=>{const[u,v]=map(a,b);return at(u,v,bevel&&(e(a)||e(b))?-.002:h)}
      const p=at(...map(.5,.5)),n=normal(...map(.5,.5))
      return surf(g,0,0,{us,vs,c:[p[0]-n[0]*5,p[1]-n[1]*5,p[2]-n[2]*5]})
    }}
}
export const quad=(u0,u1,v0,v1)=>(s,t)=>[lerp(u0,u1,s),lerp(v0,v1,t)]
export const quad4=(a,b,c,d)=>(s,t)=>[lerp(lerp(a[0],b[0],s),lerp(d[0],c[0],s),t),lerp(lerp(a[1],b[1],s),lerp(d[1],c[1],s),t)]
// Closed body along z. rows: [z, halfWidth, top, widestY, bottom]; e<1 is boxier.
export function hull(rows,e=.8,low=e){
  const k=track(rows),a=rows[0][0],b=rows.at(-1)[0]
  const o=skin((u,v)=>{const z=lerp(a,b,v),[w,t,y,l]=k(z),q=u*TAU,s=Math.sin(q);return[w*pw(Math.cos(q),s>0?e:low),s>0?y+(t-y)*pw(s,e):y-(y-l)*pw(-s,low),z]})
  // Closed ends.
  const cap=(u,v)=>{const p=o.f(u,clamp(v)),j=v<0?0:v>1?1:-1;if(j<0)return p;const[,t,,l]=k(j?b:a);return[0,(t+l)/2,p[2]]}
  o.geo=(nu,nv)=>surf(cap,nu,nv,{vs:[-1,...steps(nv),2]});return o
}
// Rounded rectangle ring; u quarters are front(-z), right, back, left so windows can be placed on faces.
export function rect(u,hw,zf,zb,n=9){
  const q=(u%1)*4,s=Math.floor(q),t=(q-s)*2-1,p=[[t,-1],[1,t],[-t,1],[-1,-t]][s],l=(Math.abs(p[0])**n+Math.abs(p[1])**n)**(1/n)
  return[p[0]/l*hw,(zf+zb)/2+p[1]/l*(zb-zf)/2]
}
export const lathe=(pts,n=24)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(Math.max(1e-5,p[0]),p[1])),seg(n,6))
export function extrude(pts,depth,{bevel=.004,holes=[],curve=6}={}){
  const mk=(C,a)=>{const s=new C();a.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));return s}
  const s=mk(T.Shape,pts);for(const h of holes)s.holes.push(mk(T.Path,h))
  const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:curve,steps:1});g.translate(0,0,-depth/2)
  const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,0,0);return g
}
export const circle=(r,n=20,x=0,y=0,a0=0,a1=TAU)=>Array.from({length:n},(_,i)=>{const a=lerp(a0,a1,i/(a1-a0>6.28?n:n-1));return[x+r*Math.cos(a),y+r*Math.sin(a)]})

function tidy(g,matrix){
  g=g.clone();if(!g.index)g.setIndex([...Array(g.attributes.position.count).keys()])
  for(const k of Object.keys(g.attributes))if(!['position','normal','uv','shade','tint'].includes(k))g.deleteAttribute(k)
  if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2))
  g.morphAttributes={};g.userData={}
  if(matrix){g.applyMatrix4(matrix);if(matrix.determinant()<0){const i=g.index.array;for(let k=0;k<i.length;k+=3)[i[k],i[k+1]]=[i[k+1],i[k]]}}
  return g
}
// Collapse a kit group to one geometry per material: [[geometry, material], ...].
export function proto(build){
  const g=new T.Group();build(g);g.updateMatrixWorld(true)
  const m=new Map();g.traverse(o=>{if(o.isMesh){
    if(Q<.3){o.geometry.computeBoundingSphere();if(o.geometry.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis()<.016)return}
    if(!m.has(o.material))m.set(o.material,[]);m.get(o.material).push(tidy(o.geometry,o.matrixWorld))}})
  // Carved parts bring the shade of their hollows and colours of their own (street-carved.js); plain neighbours are filled up.
  const fill=(l,k,n,f)=>{if(l.some(g=>g.attributes[k]))for(const g of l)if(!g.attributes[k]){const c=g.attributes.position.count,a=new Float32Array(c*n);for(let i=0;i<c;i++)for(let j=0;j<n;j++)a[i*n+j]=f[j];g.setAttribute(k,new T.BufferAttribute(a,n))}}
  return[...m].map(([mat,l])=>{fill(l,'shade',1,[1]);fill(l,'tint',3,mat.color?.toArray());return[mergeGeometries(l),mat]})
}
// swap: Map(placeholder material -> material, or null to omit).
export function stamp(parent,p,{x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1,swap}={}){
  const g=new T.Group();g.position.set(x,y,z);g.rotation.set(rx,ry,rz,'YXZ');g.scale.setScalar(s)
  for(const[geo,mat]of p){const m=swap&&swap.has(mat)?swap.get(mat):mat;if(m)g.add(new T.Mesh(geo,m))}
  parent.add(g);return g
}
export const flatten=(root,g)=>{const p=proto(q=>q.add(g));for(const[a,b]of p)root.add(new T.Mesh(a,b))}

const h3=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)}
export function noise(x,y,z){
  const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=t=>t*t*(3-2*t),a=f(x-X),b=f(y-Y),c=f(z-Z)
  const l=(i,j)=>lerp(h3(X,Y+i,Z+j),h3(X+1,Y+i,Z+j),a);return lerp(lerp(l(0,0),l(1,0),b),lerp(l(0,1),l(1,1),b),c)
}
// Century damage: buckle the sheet, eat holes, and split what is left into sound paint / rust / bare iron.
const oxide=[paint(0x6b3d24,.92,.1,{finish:'rust'}),paint(0x3a241b,.95,.1,{finish:'rust'})]
export function decay(p,seed,{holes=.5,rust=.5,bend=.02,keep=()=>false,both=()=>true}={}){
  const out=[]
  for(const[g0,mat]of p){
    if(keep(mat)){out.push([g0,mat]);continue}
    const g=g0.clone(),a=g.attributes.position,o=seed*7.3,f=[]
    for(let i=0;i<a.count;i++){
      const x=a.getX(i),y=a.getY(i),z=a.getZ(i),n=noise(x*7+o,y*7,z*7),m=noise(x*23+9,y*23+o,z*23)
      f.push(.55*n+.45*m);const k=(noise(x*3,y*3+o,z*3)-.5)*2*bend;a.setXYZ(i,x+k,y+(m-.5)*bend,z-k*.6)
    }
    const s=[[],[],[]],ix=g.index.array
    for(let i=0;i<ix.length;i+=3){const v=(f[ix[i]]+f[ix[i+1]]+f[ix[i+2]])/3;if(v>1-holes*.52)continue;s[v>.97-rust*.5?2:v>.9-rust*.5?1:0].push(ix[i],ix[i+1],ix[i+2])}
    g.computeVertexNormals()
    s.forEach((q,i)=>{if(!q.length)return;const h=g.clone();h.setIndex(q);const t=tidy(h);out.push([both(mat)?twoSided(t):t,i?oxide[i-1]:mat])})
  }
  return out
}
