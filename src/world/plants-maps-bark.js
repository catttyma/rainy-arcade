// Bark in four kinds, one layer each: 0 banyan, 1 camphor and other broadleaves, 2 tree fern, 3 stalks and twigs.
// r, g slope of the relief, b tone, a dullness. A tile is about half a metre around a trunk and tiles both ways.
import * as T from 'three/webgpu'
import {random} from '../kit.js'

const N=512,clip=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),step=(a,b,x)=>{const t=clip((x-a)/(b-a));return t*t*(3-2*t)}
export const barks={banyan:0,camphor:1,fern:2,twig:3}
// Smooth value noise with nx by ny lattice points, tiling.
function field(r,nx,ny){
  const g=Float32Array.from({length:nx*ny},r),o=new Float32Array(N*N),I=new Uint16Array(N),J=new Uint16Array(N),F=new Float32Array(N),row=new Float32Array(N),next=new Float32Array(N)
  for(let x=0;x<N;x++){const u=x*nx/N,i=u|0,f=u-i;I[x]=i;J[x]=(i+1)%nx;F[x]=f*f*(3-2*f)}
  const fill=(d,j)=>{const b=j%ny*nx;for(let x=0;x<N;x++){const a=g[b+I[x]];d[x]=a+(g[b+J[x]]-a)*F[x]}}
  let was=-1
  for(let y=0,p=0;y<N;y++){const v=y*ny/N,j=v|0,f=v-j,s=f*f*(3-2*f);if(j!==was){fill(row,j);fill(next,j+1);was=j}for(let x=0;x<N;x++)o[p++]=row[x]+(next[x]-row[x])*s}
  return o
}
// Adds oval marks: f(d, angle-free offsets) is called for every pixel within the oval, d 0 at the middle, 1 at the rim.
function stamp(x,y,a,b,f){
  for(let j=Math.floor(-b);j<=b;j++)for(let i=Math.floor(-a);i<=a;i++){const d=Math.hypot(i/a,j/b);if(d<1)f(((y+j+N)%N|0)*N+((x+i+N)%N|0),d,i/a,j/b)}
}
const make=[
  (r,z,t,q)=>{ // banyan: smooth and grey, soft upright flutes, horizontal creases, corky dots
    const rib=field(r,6,2),fine=field(r,96,80),mid=field(r,22,14),crease=field(r,9,58),where=field(r,8,9),warp=field(r,14,8),low=field(r,4,4)
    for(let p=0;p<z.length;p++){const x=p%N,y=p/N|0,v=y+warp[p]*26,j=v|0,s=j%N*N+x,w=(j+1)%N*N+x,c=step(.55,1,1-Math.abs((crease[s]+(crease[w]-crease[s])*(v-j))*2-1))*step(.38,.72,where[p])
      z[p]=rib[p]*46+mid[p]*9+fine[p]*2.6-c*8;t[p]=.52+(rib[p]-.5)*.28+(mid[p]-.5)*.34+(low[p]-.5)*.26+(fine[p]-.5)*.2-c*.17;q[p]=.55+c*.2-(mid[p]-.5)*.3}
    for(let i=0;i<250;i++){const a=4+r()*8,b=1.8+r()*1.6;stamp(r()*N,r()*N,a,b,(p,d)=>{const k=1-d*d;z[p]+=k*5;t[p]+=k*.26;q[p]+=k*.25})}
  },
  (r,z,t,q)=>{ // camphor: upright plates parted by deep fissures that run into each other
    const gx=15,gy=4,P=Float32Array.from({length:gx*gy*2},()=>.1+.8*r()),wx=field(r,9,11),wy=field(r,7,5),fibre=field(r,110,16),grit=field(r,128,110),plate=field(r,20,9),raw=new Float32Array(N*N)
    for(let y=0,p=0;y<N;y++)for(let x=0;x<N;x++,p++){
      const u=x*gx/N+(wx[p]-.5)*.75,v=y*gy/N+(wy[p]-.5)*.9,i=Math.floor(u),j=Math.floor(v);let a=9,b=9,ax=0,ay=0,bx=0,by=0
      for(let n=-1;n<2;n++)for(let m=-2;m<3;m++){const o=((j+n+gy)%gy*gx+(i+m+gx*2)%gx)*2,e=i+m+P[o]-u,f=(j+n+P[o+1]-v)*.95,s=e*e+f*f;if(s<a){b=a;bx=ax;by=ay;a=s;ax=e;ay=f}else if(s<b){b=s;bx=e;by=f}}
      // Cracks across the trunk stay shallow, those along it are deep.
      const e=Math.sqrt(b)-Math.sqrt(a),X=Math.abs(ax-bx),Y=Math.abs(ay-by);raw[p]=1-(1-step(.02,.4,e+(fibre[p]-.5)*.05))*step(.1,.75,X/(X+Y+.01))
}
    for(let y=0,p=0;y<N;y++)for(let x=0;x<N;x++,p++){const u=(y+1)%N*N,v=(y+N-1)%N*N,R=(x+1)%N,L=(x+N-1)%N,k=(raw[p]*2+raw[u+x]+raw[v+x]+raw[y*N+R]+raw[y*N+L]+(raw[u+R]+raw[u+L]+raw[v+R]+raw[v+L])*.5)/8
      z[p]=k*38+fibre[p]*7*k+plate[p]*9+grit[p]*3;t[p]=.05+k*.56+(fibre[p]-.5)*.3*k+(plate[p]-.5)*.3+(grit[p]-.5)*.18;q[p]=.75-k*.2
    }
  },
  (r,z,t,q)=>{ // tree fern: matted dark fibres, and the oval scars of shed fronds in a spiral, pale with dots of the old bundles
    const a=field(r,120,9),b=field(r,64,14),low=field(r,7,6),grit=field(r,128,128)
    for(let p=0;p<z.length;p++){const f=1-Math.abs(a[p]*2-1),g=1-Math.abs(b[p]*2-1);z[p]=f*13+g*10+low[p]*12;t[p]=.05+f*.2+g*.16+(low[p]-.5)*.2+(grit[p]-.5)*.1;q[p]=.85}
    for(let i=0;i<5;i++)for(let j=0;j<4;j++){
      const x=(i+.5)*N/5+r()*22-11,y=(j+i*.4+.3)*N/4+r()*26-13,A=22+r()*9,B=31+r()*12,k=.55+r()*.5,tilt=r()*.5-.25,dots=Array.from({length:11},(_,n)=>{const g=n/10*4.6-2.3+r()*.2,o=.5+r()*.12;return[Math.sin(g)*o,Math.cos(g)*o-.05]})
      stamp(x,y,A*1.2,B*1.2,(p,d,e,f)=>{e+=f*tilt;const o=Math.hypot(e,f)*1.2+(low[p]-.5)*.35+(a[p]-.5)*.16,face=step(1,.8,o)*(.6+k*.4),rim=step(.6,.8,o)*step(1,.84,o);let dot=0;if(o<.9)for(const c of dots)dot=Math.max(dot,step(.12,.05,Math.hypot(e*1.2-c[0],f*1.2-c[1])))
        z[p]+=(16+rim*11-dot*6+f*5-z[p]*.75)*face;t[p]+=((.46+rim*.13-dot*.26+(grit[p]-.5)*.3+(low[p]-.5)*.3)*k-t[p])*face*.9;q[p]+=(.62-q[p])*face})}
  },
  (r,z,t,q)=>{ // stalks and twigs: fine ridges along, a few dots; quiet, because one tile goes round a finger's width
    const a=field(r,20,2),b=field(r,52,5),c=field(r,90,40),low=field(r,3,5)
    for(let p=0;p<z.length;p++){z[p]=a[p]*20+b[p]*9+c[p]*2;t[p]=.5+(a[p]-.5)*.3+(b[p]-.5)*.24+(c[p]-.5)*.14+(low[p]-.5)*.3;q[p]=.5}
    for(let i=0;i<40;i++)stamp(r()*N,r()*N,9+r()*9,4+r()*3,(p,d)=>{const k=1-d*d;z[p]+=k*6;t[p]+=k*.24})
  }
]
let maps
export function barkMaps(){
  if(maps)return maps
  const bytes=new Uint8Array(N*N*4*make.length),d=new Uint8ClampedArray(bytes.buffer),z=new Float32Array(N*N),t=new Float32Array(N*N),q=new Float32Array(N*N)
  make.forEach((f,l)=>{
    f(random(301+l*17),z,t,q);const b=l*N*N*4
    for(let y=0,p=0;y<N;y++){const u=((y+1)%N)*N,v=((y+N-1)%N)*N;for(let x=0;x<N;x++,p++){const o=b+p*4,R=x+1&N-1,L=x-1&N-1
      d[o]=128+(z[y*N+R]-z[y*N+L])*7;d[o+1]=128+(z[u+x]-z[v+x])*7;d[o+2]=t[p]*255;d[o+3]=q[p]*255}}
  })
  maps=new T.DataArrayTexture(bytes,N,N,make.length);maps.wrapS=maps.wrapT=T.RepeatWrapping;maps.magFilter=T.LinearFilter;maps.minFilter=T.LinearMipmapLinearFilter;maps.generateMipmaps=true;maps.anisotropy=8;maps.needsUpdate=true;return maps
}
