// Ribbons of running water. A ribbon knows how long water has travelled to reach each point (tau, seconds), so one pattern
// moving through tau speeds up and stretches by itself wherever the water falls.
import * as T from 'three/webgpu'
import {attribute,texture} from 'three/tsl'
import {random} from '../kit.js'

// Tiling value noise without fine detail: u runs across the flow, v along it. r, b: strands; g: broad gaps; a: clumps.
export const flowNoise=(()=>{
  const W=256,H=64,R=random(619),out=new Uint8Array(W*H*4)
  const field=oct=>{
    const f=new Float32Array(W*H);let lo=9,hi=-9
    for(const [cu,cv,amp] of oct){
      const g=Float32Array.from({length:cu*cv},()=>R())
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        const u=x/W*cu,v=y/H*cv,i=u|0,j=v|0,a=u-i,b=v-j,s=a*a*(3-2*a),t=b*b*(3-2*b),k=(i+1)%cu,l=(j+1)%cv
        f[y*W+x]+=amp*((g[j*cu+i]*(1-s)+g[j*cu+k]*s)*(1-t)+(g[l*cu+i]*(1-s)+g[l*cu+k]*s)*t)
      }
    }
    for(const q of f){if(q<lo)lo=q;if(q>hi)hi=q}
    return f.map(q=>(q-lo)/(hi-lo))
  }
  const c=[field([[16,4,1],[32,5,.7],[64,6,.45]]),field([[4,2,1],[8,3,.6]]),field([[20,5,1],[40,6,.6],[64,7,.35]]),field([[8,8,1],[16,11,.6]])]
  for(let i=0;i<W*H;i++)for(let k=0;k<4;k++)out[i*4+k]=c[k][i]*255
  const t=new T.DataTexture(out,W,H,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true
  return q=>texture(t,q)
})()

// The outermost surface of everything already placed in ctx.root, seen from +c, over a grid in (a, b). `turn` maps a world
// point to [a, b, c]; limit may be a function of (a, b). Returns (a, b) -> c, or null where nothing is below `limit`.
export function relief(root,{a0,a1,b0,b1,cell=.04,limit=1e9,floor=-1e9,turn=(x,y,z)=>[x,z,y]}){
  const W=Math.ceil((a1-a0)/cell),H=Math.ceil((b1-b0)/cell),g=new Float32Array(W*H).fill(-1e9),v=new T.Vector3(),box=new T.Box3()
  const most=typeof limit==='function',lim=most?new Float32Array(W*H):null;if(most)for(let y=0;y<H;y++)for(let x=0;x<W;x++)lim[y*W+x]=limit(a0+(x+.5)*cell,b0+(y+.5)*cell)
  root.updateMatrixWorld(true)
  root.traverse(o=>{
    if(!o.isMesh||o.isInstancedMesh||!o.visible||o.userData.dynamic||o.material?.transparent)return
    const geo=o.geometry;if(!geo.boundingBox)geo.computeBoundingBox()
    box.copy(geo.boundingBox).applyMatrix4(o.matrixWorld);const p=turn(box.min.x,box.min.y,box.min.z),q=turn(box.max.x,box.max.y,box.max.z)
    if(Math.max(p[0],q[0])<a0||Math.min(p[0],q[0])>a1||Math.max(p[1],q[1])<b0||Math.min(p[1],q[1])>b1||!most&&Math.min(p[2],q[2])>limit||Math.max(p[2],q[2])<floor)return
    const P=geo.attributes.position,I=geo.index,n=I?I.count:P.count,V=new Float32Array(P.count*3)
    for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);const t=turn(v.x,v.y,v.z);V[i*3]=(t[0]-a0)/cell-.5;V[i*3+1]=(t[1]-b0)/cell-.5;V[i*3+2]=t[2]}
    for(let i=0;i<n;i+=3){
      const A=(I?I.getX(i):i)*3,B=(I?I.getX(i+1):i+1)*3,C=(I?I.getX(i+2):i+2)*3,ax=V[A],ay=V[A+1],bx=V[B],by=V[B+1],cx=V[C],cy=V[C+1]
      const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(W-1,Math.floor(Math.max(ax,bx,cx))),y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(H-1,Math.floor(Math.max(ay,by,cy)))
      if(x0>x1||y0>y1)continue
      const d=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);if(Math.abs(d)<1e-6)continue
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
        const s=((x-ax)*(cy-ay)-(cx-ax)*(y-ay))/d,t=((bx-ax)*(y-ay)-(x-ax)*(by-ay))/d;if(s<-.001||t<-.001||s+t>1.002)continue
        const c=V[A+2]+(V[B+2]-V[A+2])*s+(V[C+2]-V[A+2])*t,k=y*W+x;if(c<=(most?lim[k]:limit)&&c>=floor&&c>g[k])g[k]=c
      }
    }
  })
  return(a,b)=>{const x=Math.round((a-a0)/cell-.5),y=Math.round((b-b0)/cell-.5);if(x<0||y<0||x>=W||y>=H)return null;const c=g[y*W+x];return c<-1e8?null:c}
}

// rows: each an array of points {p:[x,y,z], a: metres across, tau, x, y} -> x,y two free channels. Several ribbons share one mesh.
export class Ribbons{
  constructor(){this.pos=[];this.nor=[];this.flow=[];this.info=[];this.idx=[]}
  add(rows,extra=()=>[0,0,0,0]){
    const w=rows[0].length,h=rows.length,o=this.pos.length/3
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const q=rows[j][i],l=rows[j][Math.max(0,i-1)].p,r=rows[j][Math.min(w-1,i+1)].p,u=rows[Math.max(0,j-1)][i].p,d=rows[Math.min(h-1,j+1)][i].p
      const ax=r[0]-l[0],ay=r[1]-l[1],az=r[2]-l[2],bx=d[0]-u[0],by=d[1]-u[1],bz=d[2]-u[2],n=[by*az-bz*ay,bz*ax-bx*az,bx*ay-by*ax],k=1/(Math.hypot(...n)||1)
      this.pos.push(...q.p);this.nor.push(n[0]*k,n[1]*k,n[2]*k);this.flow.push(q.a,q.tau,q.x??0,q.y??0);this.info.push(...extra(q,i/(w-1),j/(h-1)))
      if(i<w-1&&j<h-1){const a=o+j*w+i;this.idx.push(a,a+w,a+1,a+1,a+w,a+w+1)}
    }
  }
  mesh(m,order){
    const g=new T.BufferGeometry(),f=(a,n)=>new T.BufferAttribute(new Float32Array(a),n)
    g.setAttribute('position',f(this.pos,3));g.setAttribute('normal',f(this.nor,3));g.setAttribute('flow',f(this.flow,4));g.setAttribute('info',f(this.info,4));g.setIndex(this.idx)
    const o=new T.Mesh(g,m);o.renderOrder=order;o.castShadow=o.receiveShadow=false;o.userData.noReflect=true;o.matrixAutoUpdate=false;return o
  }
}
export const flowAt=()=>attribute('flow','vec4'),infoAt=()=>attribute('info','vec4')
