// OWNER: engine agent. Merges static meshes by material class and 15 m sector, writing straight into the final buffers.
import * as T from 'three/webgpu'
import {place} from '../place.js'
import {waterLevel} from './shared.js'
const rig=new URLSearchParams(location.search).has('rig')?await import('./rig.js'):null
const box=new T.Box3(),nm=new T.Matrix3()
const flat=(a,k)=>{if(!a)return null;if(!a.isInterleavedBufferAttribute&&!a.normalized&&a.itemSize===k)return a.array;const o=new Float32Array(a.count*k);for(let i=0;i<a.count;i++)for(let j=0;j<k;j++)o[i*k+j]=a.getComponent(i,j);return o}
const path=o=>{const s=[];for(let p=o;p;p=p.parent)s.push(p.name||p.type);return s.reverse().join('/')}
// Where a surface is touched and where dirt collects, for engine/material.js, two numbers per vertex and no new vertices.
// A rectangle (flat quad: boxes, planks) stores metres from its centre and packs its half sizes in millimetres into the whole
// part of roughness and metalness, so the shader knows the distance to every edge. Anything else stores how sharply it bends
// (x, 1 = a radius of 2.5 cm) and how near the rim of its patch is (y, the joint of a stone).
const pack=v=>.1+v*.6
function edges(pos,nor,pbr,out,k,seed,v,n,idx,w0,w1,grid){
  const val=new Uint8Array(n),sum=new Float32Array(n),L=(a,b)=>Math.hypot(pos[a*3]-pos[b*3],pos[a*3+1]-pos[b*3+1],pos[a*3+2]-pos[b*3+2])
  const same=(a,b)=>nor[a*3]*nor[b*3]+nor[a*3+1]*nor[b*3+1]+nor[a*3+2]*nor[b*3+2]>.9999
  for(let i=w0;i<w1;i++)if(val[idx[i]-v]<255)val[idx[i]-v]++
  const bend=(a,b)=>{const x=pos[b*3]-pos[a*3],y=pos[b*3+1]-pos[a*3+1],z=pos[b*3+2]-pos[a*3+2],c=((nor[b*3]-nor[a*3])*x+(nor[b*3+1]-nor[a*3+1])*y+(nor[b*3+2]-nor[a*3+2])*z)/(x*x+y*y+z*z+1e-9);if(c>sum[a-v])sum[a-v]=c;if(c>sum[b-v])sum[b-v]=c}
  let part=0,px=1e9,py=0,pz=0,reach=0
  for(let i=w0;i<w1;i+=3){
    const a0=idx[i],a1=idx[i+1],a2=idx[i+2]
    if(i+5<w1&&val[a0-v]+val[a1-v]+val[a2-v]===5){
      const b0=idx[i+3],b1=idx[i+4],b2=idx[i+5],one=j=>val[j-v]===1,A=one(a0)?a0:one(a1)?a1:a2,B=A===a0?a1:a0,D=A===a2?a1:a2,C=one(b0)?b0:one(b1)?b1:b2
      if(val[b0-v]+val[b1-v]+val[b2-v]===5&&(B===b0||B===b1||B===b2)&&(D===b0||D===b1||D===b2)&&same(A,C)&&same(A,B)&&same(A,D)){
        const a=L(A,B)/2,b=L(A,D)/2,x=Math.abs(L(A,C)-L(B,D))
        if(x<.2*Math.min(a,b)){
          // Faces that follow each other around one plank share its tone.
          const mx=(pos[A*3]+pos[C*3])/2,my=(pos[A*3+1]+pos[C*3+1])/2,mz=(pos[A*3+2]+pos[C*3+2])/2;if(Math.hypot(mx-px,my-py,mz-pz)>reach+Math.max(a,b)*.2+.01)part++
          px=mx;py=my;pz=mz;reach=Math.hypot(a,b)
          const tone=(Math.imul(part+seed*31,2654435761)>>>8&1023)/1023
          for(const [q,g,h] of [[A,-a,-b],[B,a,-b],[C,a,b],[D,-a,b]]){out[q*k]=g;out[q*k+1]=h;if(k===3)out[q*k+2]=tone;pbr[q*4]=pack(pbr[q*4])+Math.min(9000,Math.max(1,Math.round(a*1000)));pbr[q*4+1]=pack(pbr[q*4+1])+Math.min(9000,Math.max(1,Math.round(b*1000)))}
          i+=3;continue
        }
      }
    }
    bend(a0,a1);bend(a1,a2);bend(a2,a0)
  }
  for(let i=0;i<n;i++){const q=v+i;if(pbr[q*4]>=1)continue;out[q*k]=Math.min(1,sum[i]/40);out[q*k+1]=!grid||val[i]>4?-1:val[i]<4?1:0;if(k===3)out[q*k+2]=.5;pbr[q*4]=pack(pbr[q*4]);pbr[q*4+1]=pack(pbr[q*4+1])}
}
// Sorts triangles by what the planar mirror needs, so that it can draw only the front of the same index buffer: first what always
// shows, then outdoor detail under 6 cm (near the walker only), last what never does: below the mirror, facing straight up or
// away from the street (its eye is under the ground, between the houses), and small unlit goods deep in the shops.
function forMirror(idx,count,pos,nor,pbr,level){
  const kind=new Uint8Array(count/3),n=[0,0,0]
  for(let i=0;i<count;i+=3){
    const a=idx[i],b=idx[i+1],c=idx[i+2],A=a*3,B=b*3,C=c*3,X=pos[A],s=X<0?-1:1;let k=0
    if(Math.max(pos[A+1],pos[B+1],pos[C+1])<level+.003||Math.min(nor[A+1],nor[B+1],nor[C+1])>.999||Math.abs(X)>7.5&&Math.min(nor[A]*s,nor[B]*s,nor[C]*s)>.999)k=2
    else if(pbr[a*4+2]<.05){
      const x=pos[A]-pos[B],y=pos[A+1]-pos[B+1],z=pos[A+2]-pos[B+2],u=pos[A]-pos[C],v=pos[A+1]-pos[C+1],w=pos[A+2]-pos[C+2]
      if(x*x+y*y+z*z<.0036&&u*u+v*v+w*w<.0036)k=Math.abs(X)>7.5&&pos[A+1]<3?2:1
    }
    kind[i/3]=k;n[k]+=3
  }
  const out=new Uint32Array(count),at=[0,n[0],n[0]+n[1]]
  for(let i=0;i<count;i+=3){const k=kind[i/3],o=at[k];out[o]=idx[i];out[o+1]=idx[i+1];out[o+2]=idx[i+2];at[k]=o+3}
  return{index:out,far:n[0],near:n[0]+n[1]}
}
export async function bake(root,materials){
  rig?.rigMeshes(root)
  root.updateMatrixWorld(true)
  const out=new T.Group(),bins=new Map(),labels=new Set(),dead=[]
  root.traverse(o=>{
    const kind=o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&o.material.userData?.kind
    if(!kind||o.userData.dynamic)return
    dead.push(o);if(kind==='label')labels.add(o.material)
  })
  const atlas=materials.atlas([...labels])
  for(const o of dead){
    const m=o.material,u=m.userData,g=o.geometry,r=u.kind==='label'?atlas.get(m):null,mat=r?r.material:u.kind==='paint'?materials.uber:materials.glass(m)
    if(!g.attributes.normal)g.computeVertexNormals()
    if(!g.boundingBox)g.computeBoundingBox()
    box.copy(g.boundingBox).applyMatrix4(o.matrixWorld)
    const z=(box.min.z+box.max.z)/2,key=mat.uuid+'/'+Math.floor(z/15)
    let b=bins.get(key);if(!b)bins.set(key,b={mat,kind:u.kind,z,list:[],verts:0,index:0})
    const n=g.attributes.position.count;b.list.push([o,r]);b.verts+=n;b.index+=g.index?g.index.count:n
  }
  let bad=0;const names=new Set()
  for(const b of bins.values()){
    const pos=new Float32Array(b.verts*3),nor=new Float32Array(b.verts*3),uv=new Float32Array(b.verts*2),col=new Float32Array(b.verts*3),pbr=new Float32Array(b.verts*4),idx=new Uint32Array(b.index)
    let v=0,w=0,seed=0
    for(const [o,r] of b.list){
      const g=o.geometry,m=o.material,P=flat(g.attributes.position,3),N=flat(g.attributes.normal,3),U=flat(g.attributes.uv,2),D=g.attributes.shade?.array,H=g.attributes.tint?.array,n=g.attributes.position.count,e=o.matrixWorld.elements,q=nm.getNormalMatrix(o.matrixWorld).elements
      const R=m.color.r,G=m.color.g,B=m.color.b,glow=m.userData.glow||0,fin=m.userData.finish??(place.tea&&m.userData.boards!==undefined?12:0);let broken=0;const clear=b.kind==='glass'
      for(let i=0;i<n;i++){
        const a=i*3,c=(v+i)*3,x=P[a],y=P[a+1],z=P[a+2],s=N[a],t=N[a+1],h=N[a+2]
        const X=e[0]*x+e[4]*y+e[8]*z+e[12],Y=e[1]*x+e[5]*y+e[9]*z+e[13],Z=e[2]*x+e[6]*y+e[10]*z+e[14]
        let k=q[0]*s+q[3]*t+q[6]*h,l=q[1]*s+q[4]*t+q[7]*h,p=q[2]*s+q[5]*t+q[8]*h;const d=Math.sqrt(k*k+l*l+p*p)
        if(d>0){k/=d;l/=d;p/=d}else{k=p=0;l=1}
        if(!Number.isFinite(X+Y+Z)){broken++;pos[c]=NaN}else{pos[c]=X;pos[c+1]=Y;pos[c+2]=Z}
        const dim=D?D[i]:1;nor[c]=k;nor[c+1]=l;nor[c+2]=p;col[c]=(H?H[a]:R)*dim;col[c+1]=(H?H[a+1]:G)*dim;col[c+2]=(H?H[a+2]:B)*dim
        const f=(v+i)*4;pbr[f]=m.roughness;pbr[f+1]=m.metalness;pbr[f+2]=clear?m.opacity:glow;pbr[f+3]=fin
        if(U){const j=(v+i)*2;uv[j]=r?r.x+U[i*2]*r.w:U[i*2];uv[j+1]=r?r.y+U[i*2+1]*r.h:U[i*2+1]}
      }
      const w0=w,I=g.index?.array,len=I?I.length:n,flip=o.matrixWorld.determinant()<0
      for(let i=0;i+2<len;i+=3){
        let x=v+(I?I[i]:i),y=v+(I?I[i+1]:i+1);const z=v+(I?I[i+2]:i+2)
        if(broken&&(pos[x*3]!==pos[x*3]||pos[y*3]!==pos[y*3]||pos[z*3]!==pos[z*3])){bad++;continue}
        if(flip){const t=x;x=y;y=t}
        idx[w++]=x;idx[w++]=y;idx[w++]=z
      }
      if(broken){for(let i=0;i<n;i++){const c=(v+i)*3;if(pos[c]!==pos[c])pos[c]=pos[c+1]=pos[c+2]=0}names.add(path(o))}
      // Pictures of timber (tea house) keep their uv; their unused vertex colour carries the edges.
      const board=place.tea&&b.kind==='label'&&m.userData.boards!==undefined
      if(b.kind!=='glass'){if(b.kind==='paint'||board)edges(pos,nor,pbr,board?col:uv,board?3:2,seed++,v,n,idx,w0,w,!!I);else for(let i=0;i<n;i++){const f=(v+i)*4;pbr[f]=pack(pbr[f]);pbr[f+1]=pack(pbr[f+1])}}
      v+=n;o.removeFromParent()
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('color',new T.BufferAttribute(col,3));g.setAttribute('pbr',new T.BufferAttribute(pbr,4))
    const sorted=place.mirror&&b.kind!=='glass'?forMirror(idx,w,pos,nor,pbr,materials.uber.era==='now'?0:waterLevel):null
    if(sorted)g.userData={near:sorted.near,far:sorted.far}
    g.setIndex(new T.BufferAttribute(sorted?sorted.index:w===idx.length?idx:idx.slice(0,w),1));g.computeBoundingSphere();g.computeBoundingBox()
    // The hazy skyline must not shade the street.
    const m=new T.Mesh(g,b.mat);m.castShadow=b.kind!=='glass'&&Math.abs(b.z)<66;m.receiveShadow=true;m.matrixAutoUpdate=false;out.add(m)
  }
  if(bad)console.warn('bake: dropped '+bad+' NaN triangles in '+[...names].slice(0,6).join(', '))
  root.add(out)
  root.traverse(o=>{if(o.isMesh&&o.userData.dynamic&&o.material.userData?.kind)o.material=materials.single(o.material)})
}
