// Shapes of the land: the mountain the tea house stands on, and the coast across the valley. The same land serves both eras.
import * as T from 'three/webgpu'
import {random} from '../kit.js'
import {clip,lerp,noise,smooth} from './nature-parts.js'

export const fbm=(x,y,n=4)=>{let v=0,a=.5,s=0;for(let i=0;i<n;i++){v+=a*noise(x+i*17.3,y-i*9.1);s+=a;a*=.5;x*=2.03;y*=2.03}return v/s}
const line=(p,x)=>{let i=1;while(i<p.length-1&&x>p[i][0])i++;const [a,b]=[p[i-1],p[i]];return lerp(a[1],b[1],clip((x-a[0])/(b[0]-a[0])))}
const fall=[[-190,118],[-120,76],[-60,43],[-30,23],[-20,15.5],[-17,12.6],[-9.4,9.2],[-3,7.2],[4.6,6.6],[15,4.6],[21.6,2.4],[28,-.3],[34,-1],[50,-7.5],[75,-15],[130,-26]]
// The terrain module draws the ground for |x| < 48, z -50..70; this mountain carries it on outwards and dips under it.
const ground=await import('./tea-terrain-hill.js').then(m=>m.height,()=>null)
const inner=(x,z)=>ground?ground(clip(x,-47.5,47.5),clip(z,-49.5,69.5)):line(fall,z)
export function hill(x,z){
  const s=x<0?1:.62,a=Math.abs(x),out=smooth(16,70,a),spur=s*(34*out-24*smooth(110,230,a))+out*18*(fbm(x*.022+3,z*.012,3)-.5)
  const own=line(fall,z-spur)+smooth(18,40,a)*5*(Math.abs(noise(x*.055+9,z*.02)-.5)*2-.45)+30*smooth(58,165,a)*smooth(112,30,z),k=smooth(0,34,Math.max(a-46,-48-z,z-68))
  return k<1?lerp(inner(x,z),own,k):own
}
const covered=(x,z)=>Math.abs(x)<46&&z>-48&&z<68
export function hillGeometry(){
  const axis=(list)=>{const o=[];for(const [a,b,n] of list)for(let i=0;i<n;i++)o.push(lerp(a,b,i/n));o.push(list.at(-1)[1]);return o}
  const X=axis([[-250,-90,22],[-90,-45,18],[-45,-14,24],[-14,14,8],[14,45,24],[45,90,18],[90,250,22]]),Z=axis([[-190,-70,18],[-70,-20,22],[-20,38,38],[38,80,20],[80,130,12]]),nx=X.length,p=[],idx=[]
  for(const z of Z)for(const x of X){let y=hill(x,z);if(covered(x,z))y-=ground?4:0;p.push(x,y,z)}
  for(let j=0;j<Z.length-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i;idx.push(a,a+nx,a+1,a+1,a+nx,a+nx+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();return g
}
// Ranges across the valley as crest lines, [x, z, top] ... They leave the bearing of the port and of the sun open.
const ranges=[
  [[-86,178,-8],[-98,156,8],[-114,134,7],[-140,118,23],[-186,120,42]],[[-124,246,-7],[-134,240,12],[-150,230,29],[-172,214,24],[-232,210,46]],
  [[-34,338,-4],[-58,336,6],[-84,343,14],[-116,336,24],[-160,322,17],[-222,310,40]],[[-9,203,-7],[4,207,3],[15,214,-6]],
  [[50,121,-9],[66,113,4],[88,107,10],[120,100,29],[172,90,44]],[[56,222,-7],[80,215,12],[106,205,25],[150,200,29],[222,190,52]],
  [[8,336,-5],[34,331,10],[60,322,5],[92,315,24],[140,300,34],[232,290,52]],[[27,264,-7],[37,259,1],[43,256,-7]]]
export function coast(X,Z){
  const x=X+17*(noise(X*.031+3,Z*.031)-.5)+7*(noise(X*.09,Z*.09+8)-.5),z=Z+17*(noise(X*.031+40,Z*.031)-.5)+7*(noise(X*.09+20,Z*.09)-.5);let h=-30
  for(let i=0;i<ranges.length;i++){const c=ranges[i];for(let k=1;k<c.length;k++){
    const [ax,az,at]=c[k-1],[bx,bz,bt]=c[k],dx=bx-ax,dz=bz-az,t=clip(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)),px=x-ax-dx*t,pz=z-az-dz*t,d=Math.sqrt(px*px+pz*pz);if(d>85)continue
    // Spurs and gullies run down from the crest: the slope is measured longer in the hollows.
    const u=(ax+dx*t)*.8+(az+dz*t)*.6,rib=.5+.75*Math.abs(noise(u*.075+i*9,(pz>0?3:8)+d*.012)*2-1)+.35*noise(x*.07,z*.07)
    h=Math.max(h,lerp(at,bt,t*t*(3-2*t))+3.2*(noise(u*.12,i*7)-.5)-(Math.sqrt(d*d+7)-2.6)*rib*.8)}}
  return h
}
let cached
export function coastGeometry(){
  if(cached)return cached
  const x0=-240,x1=240,z0=36,z1=366,s=3.4,nx=Math.floor((x1-x0)/s)+1,nz=Math.floor((z1-z0)/s)+1,H=new Float32Array(nx*nz),p=[],id=new Int32Array(nx*nz).fill(-1),idx=[]
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)H[j*nx+i]=coast(x0+i*s,z0+j*s)
  const v=k=>{if(id[k]<0){id[k]=p.length/3;p.push(x0+k%nx*s,H[k],z0+(k/nx|0)*s)}return id[k]}
  for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,b=a+1,c=a+nx,d=c+1;if(Math.max(H[a],H[b],H[c],H[d])<-13)continue;idx.push(v(a),v(c),v(b),v(b),v(c),v(d))}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals()
  return cached=g
}
// Forest on the far peaks: rounded heads, larger than life so that each stays several pixels wide.
export function headGeometry(seed){const g=new T.IcosahedronGeometry(1,seed%2),q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),k=1+.42*(noise(x*2+seed,y*2+z*2.3+5)-.5);q.setXYZ(i,x*k,y*k*.86,z*k)}g.deleteAttribute('uv');g.computeVertexNormals();g.setIndex([...Array(q.count).keys()])
  const n=g.attributes.normal;for(let i=0;i<n.count;i++){const v=new T.Vector3(q.getX(i),q.getY(i),q.getZ(i)).normalize();n.setXYZ(i,v.x,v.y,v.z)}return g}
export function heads(n,seed,at,x0,x1,z0,z1,low,size){
  const r=random(seed),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),out=[]
  for(let i=0;i<n*8&&out.length<n;i++){const x=lerp(x0,x1,r()),z=lerp(z0,z1,r()),y=at(x,z);if(y<low)continue
    const s=size(x,z)*lerp(.65,1.35,r());out.push(M.clone().compose(new T.Vector3(x,y+s*.25,z),Q.setFromEuler(E.set(r()*.5,r()*6.3,r()*.5)).clone(),new T.Vector3(s,s*lerp(.8,1.35,r()),s)))}
  return out
}
// Long ridge silhouettes behind everything: rings of the horizon, [radius, virtual distance, height, seed].
export function ridgeGeometry(rows,cx=0,cz=eyeline){
  const p=[],far=[],idx=[]
  for(const [R,d,h,s,a0,a1] of rows){const n=220,o=p.length/3
    for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n),edge=smooth(0,.12,i/n)*smooth(1,.88,i/n),y=-14+(h+14)*(.35+.65*edge)*(.25+.95*Math.pow(fbm(a*5.2+s,s*3.1,5),1.15))
      for(const [Y] of[[Math.max(y,-14)],[-24]]){p.push(cx+Math.sin(a)*R,Y,cz+Math.cos(a)*R);far.push(d)}
      if(i){const b=o+i*2;idx.push(b-2,b-1,b,b,b-1,b+1)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('far',new T.Float32BufferAttribute(far,1));g.setIndex(idx);return g
}
const eyeline=-13
// Sheet for the cloud sea, fan-shaped: dense near the hill, always listed from far to near.
export function fanGeometry(rows,cols,r0,r1,spread,bed){
  const deep=[];const p=new Float32Array((rows+1)*(cols+1)*3),idx=new Uint32Array(rows*cols*6);let v=0,w=0
  for(let j=0;j<=rows;j++){const R=r1*Math.pow(r0/r1,j/rows);for(let i=0;i<=cols;i++){const a=lerp(-spread,spread,i/cols);p[v++]=Math.sin(a)*R;p[v++]=0;p[v++]=Math.cos(a)*R+eyeline;if(bed)deep.push(hill(p[v-3],p[v-1]))
    if(j&&i){const b=(j-1)*(cols+1)+i-1,c=b+cols+1;idx[w++]=b;idx[w++]=b+1;idx[w++]=c;idx[w++]=b+1;idx[w++]=c+1;idx[w++]=c}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));if(bed)g.setAttribute('bed',new T.Float32BufferAttribute(deep,1));g.setIndex(new T.BufferAttribute(idx,1));return g
}
