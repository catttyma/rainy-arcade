// Shared by the water of both years: a grid that is fine near the quay and wide far out, and the map of the shore.
import * as T from 'three/webgpu'
import {pier,quay,reef,terrace,plan} from './harbor-plan.js'
import {relief} from './tea-water-kit.js'
export const sheet=(cx,cz,reach,n,fine,y=null)=>{
  let k=.5;for(let i=0;i<30;i++)k=Math.asinh(k*reach*2/n/fine) // spacing `fine` in the middle
  const line=c=>Array.from({length:n+1},(_,i)=>c+Math.sinh((i/n*2-1)*k)/Math.sinh(k)*reach),X=line(cx),Z=line(cz),p=new Float32Array((n+1)**2*3),idx=new Uint32Array(n*n*6);let o=0
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const a=(j*(n+1)+i)*3;p[a]=X[i];p[a+1]=y?y(X[i],Z[j]):0;p[a+2]=Z[j];if(i<n&&j<n){const q=j*(n+1)+i;idx.set([q,q+n+1,q+1,q+1,q+n+1,q+n+2],o);o+=6}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(new T.BufferAttribute(idx,1));return g
}
export const add=(ctx,g,m,order=0,name='')=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=false;o.matrixAutoUpdate=false;o.frustumCulled=false;o.renderOrder=order;o.userData.noReflect=true;o.name=name;ctx.scene.add(o);return o}
// How far the nearest land is from a point of the water: r distance (0..12 m), as a texture over x, z. Land is what the
// other modules have put above the waterline, or what the plan says while they have not.
export const area={x0:-26,z0:-34,x1:46,z1:46,cell:.25}
export function shore(ctx,level,extra=()=>false){
  const {x0,z0,x1,z1,cell}=area,W=(x1-x0)/cell,H=(z1-z0)/cell,d=new Float32Array(W*H).fill(1e6),top=relief(ctx.root,{a0:x0,a1:x1,b0:z0,b1:z1,cell,limit:9,floor:-3})
  const solid=[quay,pier,reef,terrace,{x0:-.8,x1:1,z0:6,z1:12},...plan.rocks.map(r=>({x0:r[0],x1:r[3],z0:r[2],z1:r[5]}))]
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=x0+(i+.5)*cell,z=z0+(j+.5)*cell,h=top(x,z);if(h!==null&&h>level||solid.some(a=>x>a.x0&&x<a.x1&&z>a.z0&&z<a.z1)||extra(x,z))d[j*W+i]=0}
  const D=Math.SQRT2,near=(k,o,w)=>{if(d[o]+w<d[k])d[k]=d[o]+w}
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i;if(i)near(k,k-1,1);if(j){near(k,k-W,1);if(i)near(k,k-W-1,D);if(i<W-1)near(k,k-W+1,D)}}
  for(let j=H-1;j>=0;j--)for(let i=W-1;i>=0;i--){const k=j*W+i;if(i<W-1)near(k,k+1,1);if(j<H-1){near(k,k+W,1);if(i)near(k,k+W-1,D);if(i<W-1)near(k,k+W+1,D)}}
  const px=new Uint8Array(W*H*4);for(let k=0;k<W*H;k++){px[k*4]=Math.min(255,d[k]*cell/12*255);px[k*4+3]=255}
  const t=new T.DataTexture(px,W,H);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t
}
