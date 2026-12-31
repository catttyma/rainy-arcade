// OWNER: forest-train. Fittings modelled in Blender (tools/blender/forest-train-fittings.py) and wooden mouldings with grain along them.
import * as T from 'three/webgpu'
import {loadCarved} from './carve-load.js'
import {hash} from './tea-terrain-stone.js'
const PAINTS=['black','brass','iron','red','steel'],raw=await loadCarved([...PAINTS.map(k=>'bits-'+k),'cab-black','cab-red','cab-steel','bogie-black'].map(k=>'forest-train-'+k))
const UNITS=['lamp','strap','bracket','hanger','socket','post','lift','latch','foot','handle',null,'leg','coupling','link','railfoot','railhead','rivet','gauge','cock','valve','frame','hatch']
// The small things lie half a metre apart along x in one file per paint: cut them out, each round its own origin.
const bits={}
for(const p of PAINTS){
  const g=raw['forest-train-bits-'+p],P=g.attributes.position.array,N=g.attributes.normal.array,D=g.attributes.shade.array,I=g.index.array,at=i=>Math.floor(P[i*3]*2+.5),l=new Map()
  for(let i=0;i<I.length;i+=3){const u=at(I[i]);if(!l.has(u))l.set(u,[]);l.get(u).push(I[i],I[i+1],I[i+2])}
  for(const [u,tri] of l){const v=new Map(),pos=[],nor=[],dim=[],ix=tri.map(i=>{if(!v.has(i)){v.set(i,dim.length);pos.push(P[i*3]-u/2,P[i*3+1],P[i*3+2]);nor.push(N[i*3],N[i*3+1],N[i*3+2]);dim.push(D[i])}return v.get(i)})
    const o=new T.BufferGeometry(),set=(k,a,n)=>o.setAttribute(k,new T.BufferAttribute(new Float32Array(a),n));set('position',pos,3);set('normal',nor,3);set('uv',new Array(dim.length*2).fill(0),2);set('shade',dim,1);o.setIndex(new T.BufferAttribute(new Uint16Array(ix),1));(bits[UNITS[u]]??={})[p]=o}
}
const put=(root,g,m,[x,y,z],[rx,ry,rz]=[0,0,0],s=1)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz,'YXZ');Array.isArray(s)?o.scale.set(...s):o.scale.setScalar(s);root.add(o);return o}
// fit(root,'lamp',{brass:material,...},[x,y,z],[rx,ry,rz],scale). bare: for parts of the rig, whose meshes carry no shade.
export function fit(root,name,mats,at,turn,s,bare=false){for(const [p,g] of Object.entries(bits[name])){let q=g;if(bare){q=g.clone();q.deleteAttribute('shade')}put(root,q,mats[p],at,turn,s)}}
export const cabIron=(root,mats)=>{for(const [k,m] of Object.entries(mats))put(root,raw['forest-train-cab-'+k],m,[0,0,0])}
// One side of a truck: the file holds the half x > 0.
export const bogie=(root,m,x,y,z,ry,k)=>{for(const s of [-1,1])put(root,raw['forest-train-bogie-black'],m,[x,y,z],[0,ry,0],[s*k,1,1])}
// Rows of points along a moulding, each row the same cross-section: grain along the rows, every
// face flat across: a shared normal on a narrow corner would read as a worn edge (engine/bake.js) and glitter as a line of dots.
export function strip(K,m,rows,flip=1){
  const a=rows.length,b=rows[0].length,q=K.at(m,rows[a>>1][0][2]),sub=(p,o)=>[p[0]-o[0],p[1]-o[1],p[2]-o[2]],unit=v=>{const l=Math.hypot(...v)||1;return v.map(c=>c/l)}
  const along=[0];for(let i=1;i<a;i++)along.push(along[i-1]+Math.hypot(...sub(rows[i][0],rows[i-1][0])))
  const h=(k,j=0)=>hash(rows[0][0][0]*31+k,rows[0][0][2]*17+rows[0][0][1]*7,71+j),us=Math.min(1,along[a-1]/3.2),u0=h(1)*(1-us),face=[]
  for(let j=0;j<b-1;j++)face.push(rows.map((r,i)=>{const t=sub(rows[Math.min(a-1,i+1)][j],rows[Math.max(0,i-1)][j]),w=sub(r[j+1],r[j]);return unit([(t[1]*w[2]-t[2]*w[1])*flip,(t[2]*w[0]-t[0]*w[2])*flip,(t[0]*w[1]-t[1]*w[0])*flip])}))
  let v=0;const wide=rows[0].slice(1).reduce((s,p,j)=>s+Math.hypot(...sub(p,rows[0][j])),0),vs=Math.min(1,wide*2.5)/wide,v0=h(2)*(1-vs*wide)
  for(let j=0;j<b-1;j++){
    const w=Math.hypot(...sub(rows[0][j+1],rows[0][j]));q.room(a*2,(a-1)*6);const o=q.n
    for(let i=0;i<a;i++)for(const e of [0,1])q.v(...rows[i][j+e],...face[j][i],u0+along[i]/Math.max(3.2,along[a-1]),v0+(v+e*w)*vs)
    for(let i=0;i<a-1;i++){const k=o+i*2;if(flip>0){q.f(k,k+2,k+3);q.f(k,k+3,k+1)}else{q.f(k,k+3,k+2);q.f(k,k+1,k+3)}}
    v+=w
  }
}
// The same along x in boards no longer than the grain picture: section [[z,y],...].
export function mould(K,m,x0,x1,sec,flip=1,long=2.9){const n=Math.ceil((x1-x0)/long);for(let i=0;i<n;i++){const a=x0+(x1-x0)*i/n,b=x0+(x1-x0)*(i+1)/n;strip(K,m,[a,b].map(x=>sec.map(([z,y])=>[x,y,z])),flip)}}
// Leave out what no eye can reach: drop(centre, normal) for the triangles of one paint.
export function lean(K,m,drop){let n=0;for(const b of K.map.get(m)?.values()||[]){let w=0;const P=b.p,Q=b.q,X=b.x;for(let i=0;i<b.k;i+=3){const [s,t,u]=[X[i]*3,X[i+1]*3,X[i+2]*3],c=k=>(P[s+k]+P[t+k]+P[u+k])/3;if(drop([c(0),c(1),c(2)],[Q[s],Q[s+1],Q[s+2]])){n++;continue}X[w++]=X[i];X[w++]=X[i+1];X[w++]=X[i+2]}b.k=w}return n}
