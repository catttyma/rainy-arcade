// Batched modelling for the architecture: thousands of small parts are written straight into one
// geometry per finish and 15 m sector, so the scene graph and engine/bake.js see only a few hundred meshes.
import * as T from 'three/webgpu'

const FACES=[[1,0,0,0,1,0],[-1,0,0,0,1,0],[0,1,0,0,0,-1],[0,-1,0,0,0,1],[0,0,1,0,1,0],[0,0,-1,0,1,0]].map(([nx,ny,nz,ux,uy,uz])=>{
  const rx=uy*nz-uz*ny,ry=uz*nx-ux*nz,rz=ux*ny-uy*nx
  return{n:[nx,ny,nz],c:[[-1,-1,0,0],[1,-1,1,0],[1,1,1,1],[-1,1,0,1]].map(([a,b,u,v])=>[(nx+a*rx+b*ux)/2,(ny+a*ry+b*uy)/2,(nz+a*rz+b*uz)/2,u,v])}
})
// Face bits to leave out of a box when they can never be seen.
export const PX=1,NX=2,PY=4,NY=8,PZ=16,NZ=32

class Bucket{
  constructor(){this.p=new Float32Array(1536);this.q=new Float32Array(1536);this.t=new Float32Array(1024);this.x=new Uint32Array(1536);this.n=0;this.k=0}
  room(v,i){
    if((this.n+v)*3>this.p.length){const g=(a,s)=>{const b=new Float32Array(Math.max(a.length*2,(this.n+v)*s));b.set(a);return b};this.p=g(this.p,3);this.q=g(this.q,3);this.t=g(this.t,2)}
    if(this.k+i>this.x.length){const b=new Uint32Array(Math.max(this.x.length*2,this.k+i));b.set(this.x);this.x=b}
  }
  v(x,y,z,a,b,c,u,v){const n=this.n++,i=n*3;this.p[i]=x;this.p[i+1]=y;this.p[i+2]=z;this.q[i]=a;this.q[i+1]=b;this.q[i+2]=c;this.t[n*2]=u;this.t[n*2+1]=v;return n}
  f(a,b,c){this.x[this.k++]=a;this.x[this.k++]=b;this.x[this.k++]=c}
}
const E=new T.Euler(),Q=new T.Matrix4()

export class Builder{
  constructor(){this.map=new Map()}
  at(m,z){
    let s=this.map.get(m);if(!s)this.map.set(m,s=new Map())
    const k=Math.max(-6,Math.min(5,Math.floor(z/15)));let b=s.get(k);if(!b)s.set(k,b=new Bucket());return b
  }
  flush(root){
    let tris=0
    for(const [m,s] of this.map)for(const b of s.values()){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.BufferAttribute(b.p.slice(0,b.n*3),3));g.setAttribute('normal',new T.BufferAttribute(b.q.slice(0,b.n*3),3))
      g.setAttribute('uv',new T.BufferAttribute(b.t.slice(0,b.n*2),2));g.setIndex(new T.BufferAttribute(b.x.slice(0,b.k),1))
      root.add(new T.Mesh(g,m));tris+=b.k/3
    }
    this.map.clear();return tris
  }
  box(m,x,y,z,sx,sy,sz,hide=0){
    if(y-sy/2>2.6)hide|=PY // never seen: the walker's eye stays below
    const b=this.at(m,z);b.room(24,36)
    for(let i=0;i<6;i++){
      if(hide>>i&1)continue
      const {n,c}=FACES[i],o=b.n
      for(let j=0;j<4;j++){const q=c[j];b.v(x+q[0]*sx,y+q[1]*sy,z+q[2]*sz,n[0],n[1],n[2],q[3],q[4])}
      b.f(o,o+1,o+2);b.f(o,o+2,o+3)
    }
  }
  // Rotated box (Euler XYZ).
  rbox(m,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){
    const e=Q.makeRotationFromEuler(E.set(rx,ry,rz)).elements,b=this.at(m,z);b.room(24,36)
    for(let i=0;i<6;i++){
      const {n,c}=FACES[i],o=b.n,A=(v,k)=>v[0]*e[k]+v[1]*e[4+k]+v[2]*e[8+k],nx=A(n,0),ny=A(n,1),nz=A(n,2)
      for(let j=0;j<4;j++){const q=c[j],v=[q[0]*sx,q[1]*sy,q[2]*sz];b.v(x+A(v,0),y+A(v,1),z+A(v,2),nx,ny,nz,q[3],q[4])}
      b.f(o,o+1,o+2);b.f(o,o+2,o+3)
    }
  }
  // Flat bar between two points: w across, h along `ref` (default X, the facade normal). No end caps.
  bar(m,x1,y1,z1,x2,y2,z2,w,h=w,away=0){
    let tx=x2-x1,ty=y2-y1,tz=z2-z1;const l=Math.hypot(tx,ty,tz);if(l<1e-4)return;tx/=l;ty/=l;tz/=l
    let ax=1,ay=0;if(Math.abs(tx)>.9){ax=0;ay=1}
    // side = ref x t ; n = t x side
    let sx=ay*tz,sy=-ax*tz,sz=ax*ty-ay*tx;const k=Math.hypot(sx,sy,sz);sx/=k;sy/=k;sz/=k
    const nx=ty*sz-tz*sy,ny=tz*sx-tx*sz,nz=tx*sy-ty*sx,b=this.at(m,(z1+z2)/2);b.room(16,24)
    for(let i=0;i<4;i++){
      const o=b.n,c=[1,0,-1,0][i],s=[0,1,0,-1][i],u=c?w/2:h/2,q=c?h/2:w/2
      const fx=c*sx+s*nx,fy=c*sy+s*ny,fz=c*sz+s*nz,gx=-s*sx+c*nx,gy=-s*sy+c*ny,gz=-s*sz+c*nz
      if(away&&fx*away>.9)continue
      for(let j=0;j<4;j++){const e=j===1||j===2,g=j<2?-q:q;b.v((e?x2:x1)+fx*u+gx*g,(e?y2:y1)+fy*u+gy*g,(e?z2:z1)+fz*u+gz*g,fx,fy,fz,e?1:0,j<2?0:1)}
      b.f(o,o+2,o+1);b.f(o,o+3,o+2)
    }
  }
  rod(m,x1,y1,z1,x2,y2,z2,r,n=6,r2=r,caps=n>6){
    this.tube(m,[[x1,y1,z1],[x2,y2,z2]],n,k=>k?r2:r,caps)
  }
  // Round sweep through points; r is a number or r(t, angle). Smooth normals.
  tube(m,pts,n=6,r=.01,caps=false){
    const L=pts.length,b=this.at(m,pts[L>>1][2]),R=typeof r==='function'?r:()=>r;b.room((n+1)*L+2*(n+1),n*L*6+n*6)
    let sx,sy,sz;const base=b.n
    for(let i=0;i<L;i++){
      const a=pts[Math.max(0,i-1)],c=pts[Math.min(L-1,i+1)],p=pts[i];let tx=c[0]-a[0],ty=c[1]-a[1],tz=c[2]-a[2];const l=Math.hypot(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l
      if(!i){if(Math.abs(ty)<.9){sx=-tz;sy=0;sz=tx}else{sx=1;sy=0;sz=0}}
      const d=sx*tx+sy*ty+sz*tz;sx-=d*tx;sy-=d*ty;sz-=d*tz;const k=Math.hypot(sx,sy,sz)||1;sx/=k;sy/=k;sz/=k
      const nx=ty*sz-tz*sy,ny=tz*sx-tx*sz,nz=tx*sy-ty*sx
      for(let j=0;j<=n;j++){const a=j/n*Math.PI*2,q=Math.cos(a),w=Math.sin(a),u=q*sx+w*nx,v=q*sy+w*ny,o=q*sz+w*nz,f=R(i/(L-1),j%n,i);b.v(p[0]+u*f,p[1]+v*f,p[2]+o*f,u,v,o,j/n,i/(L-1))}
    }
    for(let i=0;i<L-1;i++)for(let j=0;j<n;j++){const o=base+i*(n+1)+j;b.f(o,o+1,o+n+2);b.f(o,o+n+2,o+n+1)}
    if(caps)for(const e of [0,1]){
      const i=e?L-1:0,a=pts[e?L-2:1],p=pts[i],l=Math.hypot(p[0]-a[0],p[1]-a[1],p[2]-a[2])||1,N=[(p[0]-a[0])/l,(p[1]-a[1])/l,(p[2]-a[2])/l],o=b.n
      for(let j=0;j<n;j++){const k=(base+i*(n+1)+j)*3;b.v(b.p[k],b.p[k+1],b.p[k+2],N[0],N[1],N[2],0,0)}
      for(let j=1;j<n-1;j++)e?b.f(o,o+j,o+j+1):b.f(o,o+j+1,o+j)
    }
  }
  // Quad from corners in counter-clockwise order seen from the front, starting bottom left.
  quad(m,a,b,c,d){
    const k=this.at(m,(a[2]+c[2])/2);k.room(4,6)
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2]
    let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l
    const o=k.v(...a,x,y,z,0,0);k.v(...b,x,y,z,1,0);k.v(...c,x,y,z,1,1);k.v(...d,x,y,z,0,1);k.f(o,o+1,o+2);k.f(o,o+2,o+3)
  }
  // Horizontal rectangle facing up.
  flat(m,x0,z0,x1,z1,y){this.quad(m,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0])}
  disc(m,x,y,z,r,n=16){this.fan(m,Array.from({length:n},(_,i)=>{const a=-i/n*Math.PI*2;return[x+Math.cos(a)*r,y,z+Math.sin(a)*r]}))}
  fan(m,p){
    const b=this.at(m,p[0][2]);b.room(p.length,p.length*3)
    const [a,c,d]=p,ux=c[0]-a[0],uy=c[1]-a[1],uz=c[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2]
    let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z)||1
    const o=b.n;for(const q of p)b.v(...q,x/l,y/l,z/l,0,0);for(let i=1;i<p.length-1;i++)b.f(o,o+i,o+i+1)
  }
  // Smooth surface f(u,v)->[x,y,z], u and v in 0..1. Front is du x dv; two=true adds the back.
  surf(m,nu,nv,f,two=false,keep){
    const w=nu+1,P=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(f(i/nu,j/nv))
    const b=this.at(m,P[P.length>>1][2])
    for(const s of two?[1,-1]:[1]){
      b.room(P.length,nu*nv*6);const o=b.n
      for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
        const p=P[j*w+i],a=P[j*w+Math.max(0,i-1)],c=P[j*w+Math.min(nu,i+1)],d=P[Math.max(0,j-1)*w+i],e=P[Math.min(nv,j+1)*w+i]
        const ux=c[0]-a[0],uy=c[1]-a[1],uz=c[2]-a[2],vx=e[0]-d[0],vy=e[1]-d[1],vz=e[2]-d[2]
        const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,h=Math.hypot(x,y,z),l=s*(h||1);b.v(p[0],p[1],p[2],x/l,h>1e-10?y/l:s,z/l,i/nu,j/nv)
      }
      for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
        const q=o+j*w+i;if(keep&&!keep(P[q-o],P[q-o+w+1]))continue
        if(s>0){b.f(q,q+1,q+w+1);b.f(q,q+w+1,q+w)}else{b.f(q,q+w+1,q+1);b.f(q,q+w,q+w+1)}
      }
    }
  }
  // Solid of revolution about a vertical axis; profile [[r,y],...] from bottom to top.
  lathe(m,x,y,z,prof,n=12,rx=1){
    this.surf(m,n,prof.length-1,(u,v)=>{const q=prof[Math.round(v*(prof.length-1))],a=-u*Math.PI*2;return[x+Math.cos(a)*q[0]*rx,y+q[1],z+Math.sin(a)*q[0]]})
  }
  ball(m,x,y,z,rx,ry=rx,rz=rx,n=10,k=6){
    const b=this.at(m,z);b.room((n+1)*(k+1),n*k*6);const o=b.n
    for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,e=j/k*Math.PI,s=Math.sin(e),q=-Math.cos(a)*s,c=Math.cos(e),w=Math.sin(a)*s,l=Math.hypot(q/rx,c/ry,w/rz);b.v(x+q*rx,y+c*ry,z+w*rz,q/rx/l,c/ry/l,w/rz/l,i/n,1-j/k)}
    for(let j=0;j<k;j++)for(let i=0;i<n;i++){const a=o+j*(n+1)+i;if(j)b.f(a,a+n+2,a+1);if(j<k-1)b.f(a,a+n+1,a+n+2)}
  }
  // Extruded polygon: poly in (a,b), map(a,b,c)->[x,y,z], c from c0 (front) to c1. ends: also draw c1.
  prism(m,poly,map,c0,c1,back=true){
    const V=poly.map(p=>new T.Vector2(...p));let P=poly
    if(T.ShapeUtils.isClockWise(V)){V.reverse();P=[...poly].reverse()}
    const o=map(0,0,0),e=[map(1,0,0),map(0,1,0),map(0,0,Math.sign(c1-c0))].map(q=>q.map((v,i)=>v-o[i]))
    const n=[e[0][1]*e[1][2]-e[0][2]*e[1][1],e[0][2]*e[1][0]-e[0][0]*e[1][2],e[0][0]*e[1][1]-e[0][1]*e[1][0]]
    const front=n[0]*e[2][0]+n[1]*e[2][1]+n[2]*e[2][2]<0 // (a,b) winding faces the c0 side
    const tri=T.ShapeUtils.triangulateShape(V,[]),z=map(...P[0],c0)[2],b=this.at(m,z);b.room(P.length*2,tri.length*6)
    for(const k of back?[0,1]:[0]){
      const s=(front?1:-1)*(k?-1:1),q=b.n;for(const p of P){const w=map(p[0],p[1],k?c1:c0);b.v(...w,n[0]*s,n[1]*s,n[2]*s,0,0)}
      for(const [i,j,l] of tri)s>0?b.f(q+i,q+j,q+l):b.f(q+i,q+l,q+j)
    }
    for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length],A=map(...a,c0),D=map(...c,c0),G=map(...c,c1),H=map(...a,c1);front?this.quad(m,H,G,D,A):this.quad(m,A,D,G,H)}
  }
}

// Facade frame for one side of the street: u along +Z from z0, v up, d depth from |x|=4 into the building.
export function frame(B,s,z0,x0=4){
  const X=d=>s*(x0+d),back=s>0?PX:NX,F={
    B,s,z0,P:(u,v,d)=>[X(d),v,z0+u],
    box:(m,u,v,d,su,sv,sd,nb)=>B.box(m,X(d),v,z0+u,sd,sv,su,nb||v>3.8?back:0),
    span:(m,u0,u1,v0,v1,d0,d1,nb)=>{if(u1-u0>.002&&v1-v0>.002)B.box(m,X((d0+d1)/2),(v0+v1)/2,z0+(u0+u1)/2,d1-d0,v1-v0,u1-u0,nb||v0>=3.5?back:0)},
    // ru: tilt about the street axis, rv: yaw, rd: roll within the facade plane
    rbox:(m,u,v,d,su,sv,sd,ru=0,rv=0,rd=0)=>B.rbox(m,X(d),v,z0+u,sd,sv,su,rd,rv*s,ru*s),
    bar:(m,u1,v1,d1,u2,v2,d2,w,h)=>B.bar(m,X(d1),v1,z0+u1,X(d2),v2,z0+u2,w,h,v1>3.8?s:0),
    line(m,p,d,w=.014,h=w){for(let i=1;i<p.length;i++)F.bar(m,p[i-1][0],p[i-1][1],d,p[i][0],p[i][1],d,w,h)},
    rod:(m,u1,v1,d1,u2,v2,d2,r,n,r2,c)=>B.rod(m,X(d1),v1,z0+u1,X(d2),v2,z0+u2,r,n,r2,c),
    tube:(m,p,r,n=5)=>{let q=p.map(a=>F.P(...a));if(q.length>2&&q.length<7&&(r===.009?q[0][1]-q[q.length-1][1]>1:true)&&r<.06)q=new T.CatmullRomCurve3(q.map(a=>new T.Vector3(...a))).getPoints((q.length-1)*3).map(a=>a.toArray());B.tube(m,q,n,r)},
    ball:(m,u,v,d,ru,rv=ru,rd=ru,n,k)=>B.ball(m,X(d),v,z0+u,rd,rv,ru,n,k),
    prism:(m,poly,d0,d1,bk=true)=>B.prism(m,poly,(a,b,c)=>F.P(a,b,c),d0,d1,bk),
    // Picture facing the road, or into the arcade ceiling space with out=-1.
    sheet(m,u,v,d,w,h,out=1){const k=s*out*w/2;B.quad(m,F.P(u-k,v-h/2,d),F.P(u+k,v-h/2,d),F.P(u+k,v+h/2,d),F.P(u-k,v+h/2,d))}
  }
  return F
}
// Filled glyph as merged rectangles in 0..1 (y down), for thick road paint and carved lettering.
export function glyph(ch,nx,ny,font='900 100px "Microsoft JhengHei",sans-serif'){
  const c=document.createElement('canvas');c.width=nx;c.height=ny;const g=c.getContext('2d',{willReadFrequently:true})
  g.scale(nx/108,ny/108);g.font=font;g.textAlign='center';g.textBaseline='middle';g.fillText(ch,54,58)
  const a=g.getImageData(0,0,nx,ny).data,out=[];let open=[]
  for(let y=0;y<=ny;y++){
    const row=[];if(y<ny)for(let x=0;x<nx;x++)if(a[(y*nx+x)*4+3]>120){let e=x;while(e<nx&&a[(y*nx+e)*4+3]>120)e++;row.push([x,e]);x=e}
    const next=[];for(const [s,e] of row){const o=open.find(q=>q[0]===s&&q[1]===e);if(o){open.splice(open.indexOf(o),1);next.push(o)}else next.push([s,e,y])}
    for(const [s,e,t] of open)out.push([s/nx,t/ny,e/nx,y/ny]);open=next
  }
  return out
}
