// Stonework of the hill: single chamfered stones on any plane, the herringbone "horsetail" wall, coursed walls, paving,
// steps and fractured natural rock. Everything is written into a Builder (buildings-mesh.js), so it bakes to a few draws.
import {random} from '../kit.js'

export const hash=(i,j,k=0)=>{let h=Math.imul(i|0,374761393)^Math.imul(j|0,668265263)^Math.imul(k|0,1274126177);h=Math.imul(h^h>>>13,1103515245);h=Math.imul(h^h>>>16,2246822519);return((h^h>>>15)>>>0)/4294967296}
const fade=t=>t*t*(3-2*t)
export const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
// Smooth value noise, -1..1.
export function noise(x,y,s=0){
  const i=Math.floor(x),j=Math.floor(y),u=fade(x-i),v=fade(y-j)
  return((hash(i,j,s)*(1-u)+hash(i+1,j,s)*u)*(1-v)+(hash(i,j+1,s)*(1-u)+hash(i+1,j+1,s)*u)*v)*2-1
}
// Plane: a along the wall (to the right for the viewer), b up, d out of it. lean: metres it falls back per metre of height.
export function plane(o,u,v,n){const P=(a,b,d)=>[o[0]+u[0]*a+v[0]*b+n[0]*d,o[1]+u[1]*a+v[1]*b+n[1]*d,o[2]+u[2]*a+v[2]*b+n[2]*d];return{o,u,v,n,P}}
export function upright(x0,z0,x1,z1,y,lean=.06){
  const l=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/l,uz=(z1-z0)/l,c=1/Math.hypot(1,lean);const F=plane([x0,y,z0],[ux,0,uz],[uz*lean,1,-ux*lean],[-uz*c,lean*c,ux*c]);F.L=l;return F
}
export const ground=y=>plane([0,y,0],[1,0,0],[0,0,-1],[0,1,0]) // a = x, b = -z

// Keeps the side of a convex polygon where p*a+q*b <= c.
export function clip(P,p,q,c){
  const out=[]
  for(let i=0;i<P.length;i++){
    const A=P[i],B=P[(i+1)%P.length],s=p*A[0]+q*A[1]-c,t=p*B[0]+q*B[1]-c
    if(s<=0)out.push(A);if(s<0&&t>0||s>0&&t<0){const k=s/(s-t);out.push([A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k])}
  }
  return out
}
const tidy=P=>P.filter((p,i)=>{const q=P[(i+1)%P.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>.02})
const area=P=>{let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];s+=a[0]*b[1]-b[0]*a[1]}return s/2}
export const middle=P=>{let x=0,y=0;for(const p of P){x+=p[0];y+=p[1]}return[x/P.length,y/P.length]}
function inset(P,g){
  const n=P.length,E=P.map((p,i)=>{const q=P[(i+1)%n],x=q[0]-p[0],y=q[1]-p[1],l=Math.hypot(x,y)||1;return[-y/l,x/l]})
  return P.map((p,i)=>{const a=E[(i+n-1)%n],b=E[i],k=g/Math.max(.45,1+a[0]*b[0]+a[1]*b[1]);return[p[0]+(a[0]+b[0])*k,p[1]+(a[1]+b[1])*k]})
}
// One stone: convex counter-clockwise outline, sharp arrises between its sides, a worn chamfer and a slightly swollen face.
export function stone(B,m,F,poly,{gap=.008,bev=.018,front=0,deep=.1,swell=.01,round=.14,ta=0,tb=0}={}){
  poly=tidy(poly);const n=poly.length;if(n<3)return
  const A=area(poly);if(A<.0035)return
  let per=0;for(let i=0;i<n;i++){const p=poly[i],q=poly[(i+1)%n];per+=Math.hypot(p[0]-q[0],p[1]-q[1])}
  const fat=2*A/per;if(gap+bev>fat*.6){const k=fat*.6/(gap+bev);gap*=k;bev*=k}
  const P=inset(poly,gap),Q=inset(P,bev),c=middle(Q),{u,v,n:N}=F,H=(a,b)=>front+ta*(a-c[0])+tb*(b-c[1])
  const C=F.P(c[0],c[1],front+swell),b=B.at(m,C[2]);b.room(n*8+1,n*15)
  const put=(a,k,d,x,y,z)=>{const p=F.P(a,k,d),X=u[0]*x+v[0]*y+N[0]*z,Y=u[1]*x+v[1]*y+N[1]*z,Z=u[2]*x+v[2]*y+N[2]*z,l=Math.hypot(X,Y,Z)||1;return b.v(p[0],p[1],p[2],X/l,Y/l,Z/l,0,0)}
  const o=put(c[0],c[1],front+swell,-ta,-tb,1)
  for(let i=0;i<n;i++){
    const j=(i+1)%n,p=P[i],q=P[j],r=Q[i],s=Q[j],x=q[0]-p[0],y=q[1]-p[1],l=Math.hypot(x,y)||1,e=y/l,f=-x/l,h=H(...p),k=H(...q)
    const a0=put(p[0],p[1],h-deep,e,f,0);put(q[0],q[1],k-deep,e,f,0);put(q[0],q[1],k-bev*.7,e,f,.8);put(p[0],p[1],h-bev*.7,e,f,.8)
    put(r[0],r[1],H(...r),e*.35,f*.35,1);put(s[0],s[1],H(...s),e*.35,f*.35,1)
    b.f(a0,a0+1,a0+2);b.f(a0,a0+2,a0+3);b.f(a0+3,a0+2,a0+5);b.f(a0+3,a0+5,a0+4)
    const g=(w)=>{const X=w[0]-c[0],Y=w[1]-c[1],L=Math.hypot(X,Y)||1;return put(w[0],w[1],H(...w),X/L*round-ta,Y/L*round-tb,1)}
    const g0=g(r),g1=g(s);b.f(o,g0,g1)
  }
}
const pick=(M,h)=>M[h*M.length|0]

// Dry wall between bot(a) and top(a). kind 'tail': long stones leaning left and right by turns, their ends nested into each
// other. kind 'course': rough courses. Corner blocks at the ends listed in `ends`, cap stones on top.
export function dryWall(B,M,F,L,{seed=1,kind='tail',top,bot=()=>0,cap=.13,ends='',rough=1,lost=0,row=.42,w=.27,near=true,capDeep=.34,joint=.006}){
  const S=(a,b,k=0)=>hash(a,b,seed*31+k),bulge=(a,b)=>noise(a*.55,b*.6,seed)*.035*rough
  let hi=0,lo=1e9;for(let a=0;a<=L;a+=.25){hi=Math.max(hi,top(Math.min(a,L)));lo=Math.min(lo,bot(Math.min(a,L)))}
  const lay=(poly,i,j)=>{
    const c=middle(poly);if(c[0]<-.2||c[0]>L+.2)return
    const x=Math.max(0,Math.min(L,c[0])),t=top(x)-cap+.01,b=bot(x)-.12;if(c[1]>t+.5||c[1]<b-.3)return
    poly=clip(clip(clip(clip(poly,1,0,L),-1,0,0),0,1,t),0,-1,-b);if(poly.length<3)return
    const q=S(i,j,9);if(q<lost)return
    stone(B,pick(M,S(i,j,3)),F,poly,{gap:joint*(.6+S(i,j,4)*.9),bev:near?.011+S(i,j,5)*.012:.014,front:bulge(c[0],c[1])+(S(i,j,6)-.5)*.034*rough,deep:.13,swell:.006+S(i,j,7)*.018,ta:(S(i,j,8)-.5)*.1*rough,tb:(S(i,j,10)-.5)*.1*rough})
  }
  if(kind==='tail'){
    let off=S(0,0,1)*w;const r0=Math.floor(lo/row)-1,r1=Math.ceil(hi/row),e=.042
    const wave=a=>noise(a*.35,3.3,seed+5)*.09
    const V=(r,off,k)=>{const o=(S(r,k,20)-.5),q=(S(r,k,21)-.5),a=off+k*w/2+o*.036;return[a,r*row+(k&1?-e:e)+q*.03+wave(a)]}
    for(let r=r0;r<=r1;r++){
      // Corners of row r on its lower line: even k are the notches between stones; on the upper line odd ones are.
      const s=(r&1?1:-1)*row*.88,k0=-Math.ceil((Math.abs(off)+2)/w)*2,next=off+s-w/2
      for(let k=k0;off+k*w/2<L+1;k+=2)lay([V(r,off,k),V(r,off,k+1),V(r,off,k+2),V(r+1,next,k+3),V(r+1,next,k+2),V(r+1,next,k+1)],r,k)
      off=next
    }
  }else{
    const r=random(seed*977+5);let y=lo-.15,j=0
    while(y<hi){
      const h=row*(.45+r()*.55);let a=-r()*.4,i=0
      while(a<L){const l=h*(1+r()*1.7),q=()=>(r()-.5)*.05;lay([[a+q(),y+q()],[a+l*.5,y-r()*.03],[a+l+q(),y+q()],[a+l+q(),y+h+q()],[a+l*.45,y+h+r()*.03],[a+q(),y+h+q()]],j,i++);a+=l}
      y+=h;j++
    }
  }
  for(const s of ends){
    const x=s==='0'?0:L,t=top(x)-cap,b=bot(x)-.1;let y=b,i=0
    while(y<t-.06){const h=Math.min(t-y,.24+S(i,7,30)*.14),l=i&1?.3+S(i,1,31)*.1:.5+S(i,1,31)*.16,g=t-y-h<.1?t-y:h;stone(B,pick(M,S(i,2,32)),F,s==='0'?[[-.03,y],[l,y],[l,y+g],[-.03,y+g]]:[[L-l,y],[L+.03,y],[L+.03,y+g],[L-l,y+g]],{gap:.006,bev:.022,front:.05+S(i,3,33)*.015,deep:.24});y+=g;i++}
  }
  if(cap>0){
    let a=-.02,i=0;const G=plane([0,0,0],F.u,[-F.n[0],0,-F.n[2]],[0,1,0])
    while(a<L){
      const l=Math.min(L+.02-a,.4+S(i,0,40)*.55),e=L-a-l<.25?L+.02-a:l,c=a+e/2,t=top(Math.max(0,Math.min(L,c))),p=F.P(c,t,0)
      if(t-bot(Math.max(0,Math.min(L,c)))>.12&&S(i,1,41)>=lost*2){
        const f=plane([F.o[0]+(p[0]-F.P(c,0,0)[0]),F.o[1]+t+(S(i,2,42)-.5)*.02,F.o[2]+(p[2]-F.P(c,0,0)[2])],F.u,G.v,G.n),o=-.05-S(i,3,43)*.03
        stone(B,pick(M,S(i,4,44)),f,[[a,o+S(i,8,45)*.02],[a+e*.5,o-.012],[a+e,o+S(i,9,45)*.02],[a+e,capDeep+S(i,5,46)*.08],[a,capDeep+S(i,6,46)*.08]],{gap:.006,bev:.026,deep:cap+.03,swell:.012,ta:(S(i,7,47)-.5)*.05*rough})
      }
      a+=e;i++
    }
  }
}
// Dark earth behind the open joints of a wall.
export function backing(B,m,F,L,top,bot,d=-.07){const n=Math.max(1,Math.round(L/.8));for(let i=0;i<n;i++){const a=L*i/n,c=L*(i+1)/n,t=Math.min(top(a),top(c))-.03;B.quad(m,F.P(a,bot(a)-.2,d),F.P(c,bot(c)-.2,d),F.P(c,t,d),F.P(a,t,d))}}

// Irregular convex cells over a rectangle; `flat` squashes them.
function cells(a0,a1,b0,b1,size,flat,S,lay){
  const h=size*flat,p=(i,j)=>[(i+.5+(S(i,j,1)-.5)*.78)*size,(j+.5+(S(i,j,2)-.5)*.78)*h],R=size*1.6
  for(let j=Math.floor(b0/h)-1;j*h<b1+h;j++)for(let i=Math.floor(a0/size)-1;i*size<a1+size;i++){
    const c=p(i,j);let P=[[c[0]-R,c[1]-R],[c[0]+R,c[1]-R],[c[0]+R,c[1]+R],[c[0]-R,c[1]+R]]
    for(let b=-2;b<3&&P.length;b++)for(let a=-2;a<3;a++)if(a||b){const q=p(i+a,j+b);P=clip(P,q[0]-c[0],q[1]-c[1],(q[0]*q[0]+q[1]*q[1]-c[0]*c[0]-c[1]*c[1])/2)}
    lay(P,i,j)
  }
}
// Jointed bedrock: big blocks standing out by different amounts, each split once or twice. at(a,b): depth of the face.
export function bedrock(B,F,L,H,{seed=1,size=1.1,flat=.55,mat,at=()=>0,top=()=>H,out=.3,max=9,skew=.12,dip=0,parts:split=2,soft=1}){
  const S=(a,b,k)=>hash(a,b,seed*43+k)
  cells(-size,L+size,-.2-size,H+size,size,flat,S,(P,i,j)=>{
    P=P.map(([a,b])=>[a+b*skew*.4,b-(a-L/2)*dip+noise(a*.25,1,seed)*.25])
    const c=middle(P),t=top(Math.max(0,Math.min(L,c[0])));P=clip(clip(clip(P,1,0,L),-1,0,0),0,1,t);if(P.length<3)return
    const base=(S(i,j,3)-.55)*out,parts=[];let rest=P
    for(let k=0;k<(S(i,j,4)<.6?split:split-1);k++){const e=k&1?1.2+S(i,j,6)*.5:S(i,j,5)*.5-.25,p=Math.cos(e),q=Math.sin(e),m=p*c[0]+q*c[1]+(S(i,j,7+k)-.5)*size*(k&1?.2:.45);parts.push(clip(rest,p,q,m));rest=clip(rest,-p,-q,-m)}
    parts.push(rest);parts.forEach((Q,k)=>{if(Q.length<3)return;const m=middle(Q),d=base+(S(i,j,10+k)-.5)*out*.5
      stone(B,mat(m[0],m[1],S(i,j,14+k)),F,Q,{gap:.001,bev:(.014+S(i,j,18+k)*.03)*soft,front:Math.min(max,at(m[0],m[1])+d),deep:out*1.5+.12,swell:.004,round:.1,ta:(S(i,j,22+k)-.5)*.34,tb:(S(i,j,26+k)-.6)*.34})})
  })
}

// Worn slabs over a rectangle at height y. kind 'crazy' (irregular) or 'course' (rows along x). hole(x,z) leaves stones out.
export function pave(B,M,bed,{x0,x1,z0,z1,y},{seed=1,kind='crazy',size=.72,shift=0,hole}={}){
  const F=ground(y),S=(a,b,k)=>hash(a,b,seed*57+k)
  const lay=(P,i,j)=>{
    P=clip(clip(clip(clip(P,1,0,x1),-1,0,-x0),0,1,-z0),0,-1,z1);if(P.length<3)return
    const c=middle(P);if(hole?.(c[0],-c[1]))return
    const o={gap:.003+S(i,j,4)*.006,bev:.007+S(i,j,5)*.008,front:-.003-S(i,j,6)*.012-shift*S(i,j,12)*.012,deep:.09,swell:-.002-S(i,j,7)*.004,round:.035,ta:(S(i,j,8)-.5)*(.014+shift*.03),tb:(S(i,j,9)-.5)*(.014+shift*.03)}
    if(S(i,j,10)<shift*.22){ // cracked across
      const a=S(i,j,11)*3.14,p=Math.cos(a),q=Math.sin(a),k=p*c[0]+q*c[1];stone(B,pick(M,S(i,j,3)),F,clip(P,p,q,k),o);o.ta*=-1;o.front-=.008;stone(B,pick(M,S(i,j,3)),F,clip(P,-p,-q,-k),o)
    }else stone(B,pick(M,S(i,j,3)),F,P,o)
  }
  if(kind==='crazy'){
    cells(x0,x1,-z1,-z0,size,.8,S,lay)
  }else{
    let b=-z1,j=0;const line=(a,j)=>noise(a*.6,j*3.7,seed)*.045
    while(b<-z0){
      const h=size*(.62+S(j,0,20)*.5),e=-z0-b-h<size*.4?-z0-b:h;let a=x0-S(j,1,21)*.6,i=0
      while(a<x1){const l=size*(.8+S(j,i,22)*1.1),s=(S(j,i,23)-.5)*.05,t=(S(j,i+1,23)-.5)*.05,B0=j?line:()=>0,T0=e===h?line:()=>0;lay([[a+s,b+B0(a,j)],[a+l+t,b+B0(a+l,j)],[a+l-t,b+e+T0(a+l,j+1)],[a-s,b+e+T0(a,j+1)]],j,i++);a+=l}
      b+=e;j++
    }
  }
  if(bed)B.flat(bed,x0,z0,x1,z1,y-.03)
}

// Blocky fracture noise: every cell of a jittered lattice is a tilted plane, like jointed sandstone.
export function crag(x,y,z,s,seed){
  x/=s;y/=s*.62;z/=s;const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);let best=9,a=0,b=0,c=0,p=0,q=0,r=0
  for(let m=-1;m<2;m++)for(let n=-1;n<2;n++)for(let o=-1;o<2;o++){
    const I=i+m,J=j+n,K=k+o,h=hash(I,J+K*57,seed),u=(h*1024)%1,v=(h*65536)%1,X=I+.1+h*.8-x,Y=J+.1+u*.8-y,Z=K+.1+v*.8-z,d=X*X+Y*Y+Z*Z
    if(d<best){best=d;a=h;b=u;c=v;p=X;q=Y;r=Z}
  }
  return(a-.5)*1.1+(b-.5)*p*.9+(c-.5)*r*.9+((a*7.3)%1-.35)*q*.7
}
// Grid of points P(i,j) with one material per cell. Normals smooth, or flat when `facet`. Front is du x dv.
export function lattice(B,nu,nv,P,mat,{facet=false,keep}={}){
  const w=nu+1,V=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)V.push(P(i,j))
  const N=facet?null:V.map((_,k)=>{
    const i=k%w,j=k/w|0,a=V[j*w+Math.max(0,i-1)],b=V[j*w+Math.min(nu,i+1)],c=V[Math.max(0,j-1)*w+i],d=V[Math.min(nv,j+1)*w+i],ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-c[0],vy=d[1]-c[1],vz=d[2]-c[2]
    const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=Math.hypot(x,y,z)||1;return[x/l,y/l,z/l]
  })
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
    const q=[j*w+i,j*w+i+1,(j+1)*w+i+1,(j+1)*w+i],a=V[q[0]],c=V[q[2]];if(keep&&!keep((a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2))continue
    const m=mat((a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2,i,j)
    if(facet){B.quad(m,V[q[0]],V[q[1]],V[q[2]],V[q[3]]);continue}
    const b=B.at(m,a[2]);b.room(4,6);const o=b.n;for(const k of q)b.v(...V[k],...N[k],0,0);b.f(o,o+1,o+2);b.f(o,o+2,o+3)
  }
}
// Loose boulder: a fractured ball.
export function boulder(B,mats,x,y,z,r,seed,sy=.7){
  const n=r>.35?14:9,k=r>.35?9:6,h=hash(seed,3)*6.28
  lattice(B,n,k,(i,j)=>{const a=-(i%n)/n*Math.PI*2+h,e=j/k*Math.PI,s=Math.sin(e),c=-Math.cos(e),X=Math.cos(a)*s,Z=Math.sin(a)*s,q=r*(1+crag(X*r+seed*3.1,c*r,Z*r,r*.75,seed)*.42);return[x+X*q,y+c*q*sy,z+Z*q]},(a,b,c)=>pick(mats,hash(seed,1)*.999),{facet:true})
}
