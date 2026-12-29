// Woody plants as they look from close by: twigs with single leaves, tea bushes, trees with real limbs, trunks with roots, knots
// and stubs. Each near form has the size, place and mass of the light form it stands in for (see plants-lod.js).
import * as T from 'three/webgpu'
import {random} from '../kit.js'
import {Mesher,atlas,barks,cell,cellUV,leafAspect as as,clip,lerp,noise,smooth,tau} from './nature-parts.js'
import {curve} from './nature-tree.js'

// What is painted in the atlas, read once at low resolution: mean colour of each cell and the outline of its leaf. Single leaves
// are then cut to their outline, and as a mass they get the colour of the card that they replace.
let sheet
function look(){
  if(sheet)return sheet
  const n=64,im=atlas().image,cols=4,rows=Math.round(im.height/im.width*cols),cv=document.createElement('canvas');cv.width=n*cols;cv.height=n*rows
  const g=cv.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(im,0,0,cv.width,cv.height);const d=g.getImageData(0,0,cv.width,cv.height).data
  return sheet=Array.from({length:cols*rows},(_,c)=>{
    const mean=[0,0,0],half=new Float32Array(n);let sum=0
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){const o=(((c/cols|0)*n+y)*cv.width+c%cols*n+x)*4,a=d[o+3]/255;if(a<.45||x<1||x>n-2)continue
      sum++;for(let k=0;k<3;k++)mean[k]+=Math.pow(d[o+k]/255,2.2);half[n-1-y]=Math.max(half[n-1-y],Math.abs(x+.5-n/2)/n)}
    return{mean:mean.map(v=>Math.max(.004,v/Math.max(1,sum))),cover:sum/n/n,half}
  })
}
const match=(one,card)=>{const L=look();return L[card].mean.map((v,k)=>Math.min(6,v/L[one].mean[k]))}
// Half width of the leaf around t (0 stem, 1 tip), as a part of the cell, and its widest place.
const widths=new Map(),T1=.32,T2=.70
function shape(id){
  if(!widths.has(id)){const h=look()[id].half,at=(a,b)=>{let m=0;for(let i=a*64|0;i<b*64;i++)m=Math.max(m,h[i]||0);return Math.min(.5,m+.012)};widths.set(id,[at(.12,.52),at(.55,.84),at(0,1)])}
  return widths.get(id)
}
const unit=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;v[0]/=l;v[1]/=l;v[2]/=l;return v}
// One leaf of six triangles: folded along its midrib, curved down towards the tip. D direction, N upper side.
export function leaf(m,x,y,z,D,N,len,wid,id,c,{curl=.3,fold=.3,w0=0,w1=0,dark=.8}={}){
  unit(D);const k=N[0]*D[0]+N[1]*D[1]+N[2]*D[2];N[0]-=k*D[0];N[1]-=k*D[1];N[2]-=k*D[2];unit(N)
  const sx=D[1]*N[2]-D[2]*N[1],sy=D[2]*N[0]-D[0]*N[2],sz=D[0]*N[1]-D[1]*N[0],[h1,h2,hm]=shape(id),o=m.count,own=m.leaves++%37
  const put=(t,e)=>{ // e: offset from the midrib, part of the cell
    const f=len*t*(1-.18*curl*t),q=e/hm*wid*.5,u=Math.abs(q)*fold-len*curl*t*t*.55,b=curl*1.1*t,s=Math.sign(e)*fold*1.1,uv=cellUV(id,.5+e,t),l=lerp(dark,1.08,t)
    let a=N[0]+D[0]*b-sx*s,d=N[1]+D[1]*b-sy*s,g=N[2]+D[2]*b-sz*s;const r=Math.hypot(a,d,g)
    m.v(x+D[0]*f+sx*q+N[0]*u,y+D[1]*f+sy*q+N[1]*u,z+D[2]*f+sz*q+N[2]*u,a/r,d/r,g/r,uv[0],uv[1],c[0]*l,c[1]*l,c[2]*l,own+Math.max(0,lerp(w0,w1,t*t)))}
  put(0,0);put(T1,-h1);put(T1,0);put(T1,h1);put(T2,-h2);put(T2,h2);put(1,0)
  m.i.push(o,o+3,o+2, o,o+2,o+1, o+1,o+2,o+4, o+2,o+5,o+4, o+2,o+3,o+5, o+4,o+5,o+6)
}
// Thin wood in the leaf material. p: [x,y,z,radius]; w: flexibility at both ends.
export function twig(m,p,c,w0=0,w1=0,sides=3){
  const n=p.length-1,M=look()[cell.oneTwig].mean,b=c.map((v,k)=>v/M[k])
  let ox=0,oy=0,oz=0;const o=m.count
  for(let i=0;i<=n;i++){
    const a=p[Math.max(0,i-1)],e=p[Math.min(n,i+1)],d=unit([e[0]-a[0],e[1]-a[1],e[2]-a[2]])
    if(!i){if(Math.abs(d[1])<.8)oy=1;else ox=1}
    const k=ox*d[0]+oy*d[1]+oz*d[2],u=unit([ox-k*d[0],oy-k*d[1],oz-k*d[2]]);[ox,oy,oz]=u;const v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],t=i/n,uv=[]
    for(let s=0;s<=sides;s++){const q=s/sides*tau,ca=Math.cos(q),sa=Math.sin(q),nx=u[0]*ca+v[0]*sa,ny=u[1]*ca+v[1]*sa,nz=u[2]*ca+v[2]*sa,r=p[i][3],U=cellUV(cell.oneTwig,.1+.8*s/sides,.05+.9*(i%2)),l=.8+.25*ny
      m.v(p[i][0]+nx*r,p[i][1]+ny*r,p[i][2]+nz*r,nx,ny,nz,U[0],U[1],b[0]*l,b[1]*l,b[2]*l,lerp(w0,w1,t*t))
      if(i&&s){const A=o+(i-1)*(sides+1)+s-1,B=A+sides+1;m.i.push(A,A+1,B,A+1,B+1,B)}}
  }
}
const made=new Map(),keep=(k,seed,f)=>{if(!made.has(k)){const m=new Mesher(),r=random(seed);f(m,r,(a,b)=>a+(b-a)*r());const g=m.geometry();if(m.away)g.setAttribute('away',new T.Float32BufferAttribute(m.away,3));made.set(k,g)}return made.get(k)}

// ---------------------------------------------------------------- leaf spray of a crown, in place of a card of one unit
// The card rises along y, bends towards +x and spreads along z; its upper side looks to -x.
const sorts={
  banyan:{id:cell.oneBanyan,len:.135,ratio:as.oneBanyan,n:[11,9,9],curl:.35,wood:[.12,.105,.07]},
  crown:{id:cell.oneBanyan,len:.158,ratio:as.oneBanyan,n:[10,8,8],curl:.35,wood:[.12,.105,.07],light:true}, // for thousands overhead
  camphor:{id:cell.oneCamphor,len:.16,ratio:as.oneCamphor,n:[9,8,8],curl:.5,wood:[.10,.12,.05]}
}
export const spray=(kind,v=0)=>keep('spray'+kind+v,401+v*17+kind.length,(m,r,R)=>{
  const S=sorts[kind],tone=match(S.id,v?cell.banyan2:cell.banyan)
  const weight=y=>.018+.034*clip(y)**2,seg=S.light?3:5
  const shoot=(p,a,out,len,n,rad,deep)=>{ // a: angle in the plane of the card, out: lean out of it
    const path=[],q=[...p];let b=a
    for(let i=0;i<=seg;i++){const t=i/seg;path.push([q[0],q[1],q[2],rad*(1-t*.72)]);b+=R(-.09,.09);const bend=.75*q[1]
      const d=unit([Math.sin(bend)+out*(1-t*.6),Math.cos(b)*Math.cos(bend),Math.sin(b)]);for(let k=0;k<3;k++)q[k]+=d[k]*len/seg}
    twig(m,path,S.wood,weight(path[0][1]),weight(path[seg][1]))
    for(let i=0;i<n;i++){
      const t=lerp(deep?.12:.2,1,(i+.6)/n),f=Math.min(seg-1,t*seg|0),u=t*seg-f,A=path[f],B=path[f+1]||A,x=lerp(A[0],B[0],u),y=lerp(A[1],B[1],u),z=lerp(A[2],B[2],u),d=unit([B[0]-A[0],B[1]-A[1],B[2]-A[2]])
      const e=i%2?1:-1,tip=i===n-1,s=[0,-d[2],d[1]],w=tip?.1:R(.6,1.15),young=t>.86,L=S.len*(young?R(.6,.9):R(.85,1.18)),lift=R(-.55,.35)
      const D=[d[0]+lift*w-.1,d[1]+e*s[1]*w*1.2,d[2]+e*s[2]*w*1.2],N=[-1+R(-.35,.35),.35+R(-.3,.5),R(-.45,.45)]
      const old=r(),k=(young?1.35:1)*R(.72,1.25),c=old<.035?[2.3,1.25,.55]:young?[1.12,1.05,.8]:[1,1,1]
      leaf(m,x,y,z,D,N,L,L*S.ratio*R(.88,1.1),S.id,tone.map((q,j)=>q*c[j]*k*lerp(.74,1.1,clip(y))),{curl:S.curl*R(.4,1.6),fold:R(.12,.4),w0:weight(y),w1:weight(y)+.014})
      if(deep&&(S.light?i===3:i>0&&i%2===0&&i<n-1))shoot([x,y,z],b+e*R(.55,.95),R(-.45,.4),len*R(.3,.42),S.light?3:4,rad*.5,false)
    }
  }
  const o=R(-.1,.1);shoot([0,0,0],o,R(-.2,.2),.86,S.n[0],.0085,true);shoot([0,.02,0],o+.62,R(.05,.4),.72,S.n[1],.007,v===0);shoot([0,.02,0],o-.62,R(-.5,-.1),.72,S.n[2],.007,v===0)
  if(S.light)return
  // A dead twig that nobody broke off.
  const a=R(-.9,.9);twig(m,[[0,.1,0,.004],[-.05,.3,Math.sin(a)*.2,.003],[-.04,.44,Math.sin(a)*.36,.0015]],[.2,.17,.13],.02,.03)
})

// ---------------------------------------------------------------- tea bush, half a metre high like the light form
export const teaBush=(v,shaggy)=>keep('tea'+v+shaggy,911+v*31+(shaggy?7:0),(m,r,R)=>{
  const tone=match(cell.oneTea,v?cell.banyan2:cell.banyan),bark=[.105,.085,.06]
  // Dark inside, so that neither ground nor sky shows through the leaves.
  for(let i=0;i<18;i++){const a=i*2.4,e=Math.acos(1-(i+.5)/18),q=.24,k=R(.3,.46);m.leaf(Math.sin(e)*Math.cos(a)*q,.06+Math.cos(e)*q*1.2,Math.sin(e)*Math.sin(a)*q,a+R(-.5,.5),R(.2,1.2),.23,.27,{id:i%2?cell.banyan:cell.banyan2,bend:.3,fold:0,seg:1,cross:1,roll:R(-.6,.6),rgb:[k*.9,k,k*.9],s0:.004,s1:.012,ao:.7})}
  const N=shaggy?40:48
  for(let i=0;i<N;i++){
    // The plucked table is even; run wild, some shoots reach far out and others are gone.
    const t=(i+.5)/N,a=i*2.4+R(-.25,.25),e=Math.acos(1-t*1.02),far=shaggy?R(.72,1.12)*(r()<.2?1.28:1):R(.95,1.06),q=.55*far
    const x=Math.sin(e)*Math.cos(a)*q,z=Math.sin(e)*Math.sin(a)*q,y=.085+Math.min(shaggy?9:.6,Math.cos(e)*q*(shaggy?1.26:1.16)),b=[x*.10,t>.5?.05:-.03,z*.10],j0=shaggy?.08:.03,mid=[x*.62+R(-j0,j0),y*.5+.05,z*.62+R(-j0,j0)]
    const p=curve([[...b,.011],[...mid,.0065],[x,y,z,.0022]],4),dead=shaggy&&r()<.07;twig(m,p,dead?[.22,.19,.15]:bark,0,.022);if(dead)continue
    const n=shaggy?7:7,d=unit([x-mid[0],y-mid[1]+.05,z-mid[2]])
    for(let j=0;j<n;j++){
      const u=lerp(.52,1,j/(n-1)),f=Math.min(3,u*4|0),g=u*4-f,A=p[f],B=p[f+1],h=j*2.4+i,bud=j>=n-2,w=bud?.35:R(.7,shaggy?1.7:1.25),L=(bud?R(.06,.085):R(.09,.13))*(shaggy?1.08:1)
      // Around the shoot, but turned to the light: leaves on the shaded side lean over.
      const s=unit([d[1]*Math.cos(h)+.01,-d[0]*Math.cos(h)-d[2]*Math.sin(h)+.25,d[1]*Math.sin(h)]),k=(bud?2:lerp(1,1.6,u))*lerp(1.18,.72,t)*R(.8,1.2)
      leaf(m,lerp(A[0],B[0],g),lerp(A[1],B[1],g),lerp(A[2],B[2],g),[d[0]+s[0]*w,d[1]+s[1]*w,d[2]+s[2]*w],[d[0]*.8+R(-.3,.3),1,d[2]*.8+R(-.3,.3)],L,L*as.oneTea*R(.94,1.1),cell.oneTea,tone.map((q,c)=>q*k*(bud?[1.12,1.08,.7][c]:1)),{curl:R(.1,.5),fold:R(.2,.5),w0:.018*u,w1:.018*u+.012})
    }
  }
})

// ---------------------------------------------------------------- trees of the slope, 10 to 25 m away: limbs, branches, small sprays
function builder(m,R,r){
  const away=m.away=[],mark=(x,y,z)=>{while(away.length<m.count*3)away.push(x,y,z)}
  return{mark,
    wood(p,sides,c=[.105,.08,.055]){const b=m.count;m.tube(p,sides,(t,w)=>{const k=.7+.3*Math.sin(w*2+t*9);return[c[0]*k,c[1]*k,c[2]*k,0]},{flute:sides>4?.1:0,solid:true});for(let i=b;i<m.count;i++)away.push(m.n[i*3]*.6,m.n[i*3+1]*.6+.1,m.n[i*3+2]*.6)},
    card(x,y,z,a,e,s,k,n,{id=r()<.5?cell.banyan:cell.banyan2,wide=.95,bend=.6}={}){m.leaf(x,y,z,a,e,s,s*wide,{id,bend,fold:.05,seg:2,cross:1,roll:R(-.9,.9),rgb:[k*.96,k,k],s0:.02,s1:.05,ao:.68});mark(...n)}}
}
const bow=(a,b,lift,r0,r1,R,n=4)=>curve([[...a,r0],[lerp(a[0],b[0],.5)+R(-.06,.06),lerp(a[1],b[1],.5)+lift,lerp(a[2],b[2],.5)+R(-.06,.06),lerp(r0,r1,.55)],[...b,r1]],n)
// Broadleaf tree over the same lobes as the light form: [x,y,z,radius].
export const treeNear=(v,H,lobes)=>keep('tree'+v,1201+v*13,(m,r,R)=>{
  const {wood,card}=builder(m,R,r),stem=curve([[0,-.4,0,.17],[.03,0,.01,.125],[.07,H*.3,.03,.095],[.03,H*.62,.03,.066],[0,H*.95,0,.03]],8);wood(stem,7)
  for(const [x,y,z,q] of lobes){
    const f=clip((y-H*.55)/H+.35,.3,.8),s=stem[Math.round(f*8)],c=[x*.8,y-q*.25,z*.8];wood(bow(s,c,-.05,s[3]*.62,.022,R,5),5)
    for(let i=0;i<9;i++){
      const a=i*2.4+R(-.4,.4),e=lerp(.95,-.5,(i+.5)/9),h=Math.sqrt(1-e*e),d=[Math.cos(a)*h,e,Math.sin(a)*h],p=[x+d[0]*q*.72,y+d[1]*q*.62,z+d[2]*q*.72];wood(bow(c,p,.05,.016,.006,R,2),3)
      for(let k=0;k<4;k++){const t=lerp(.5,1.02,k/3),w=a+(k%2?1:-1)*R(.3,1.1);card(lerp(c[0],p[0],t),lerp(c[1],p[1],t),lerp(c[2],p[2],t),w,R(-.1,.75)+e*.45,q*R(.56,.76),lerp(.56,1.1,(e+.6)/1.6)*R(.82,1.18)*lerp(.8,1.05,k/3),[d[0],d[1]+.25,d[2]])}
    }
  }
})
export const woodNear=v=>keep('wood'+v,1301+v*13,(m,r,R)=>{
  const {wood,card,mark}=builder(m,R,r)
  if(v===0){ // cedar: tiers of drooping branches around a straight stem
    wood([[0,-.4,0,.15],[.01,.3,0,.105],[.02,2,0,.082],[.01,3.8,0,.045],[0,5.75,0,.012]],7,[.13,.075,.05])
    for(let i=0;i<46;i++){const t=(i+R(0,.5))/46,a=i*2.4+R(-.25,.25),y=lerp(.75,5.55,t),q=lerp(1.18,.16,t**.9)*R(.72,1.08),drop=lerp(.24,-.12,t)*q,b=[Math.cos(a)*q,y-drop,Math.sin(a)*q];wood(bow([0,y,0],b,.05,.016*(1.2-t),.004,R,2),3,[.12,.075,.05])
      const n=t>.8?2:4;for(let k=0;k<n;k++){const u=lerp(.42,.95,k/Math.max(1,n-1)),e=k%2?1:-1;card(b[0]*u,lerp(y,b[1],u)+.02,b[2]*u,a+(k===n-1?0:e*R(.5,.95)),R(-.35,.15)+t*.45,q*R(.52,.68)+.18,lerp(.5,1.02,t)*R(.82,1.16)*lerp(.75,1.08,u),[Math.cos(a)*.9,.4,Math.sin(a)*.9],{wide:.78})}}
    for(let k=0;k<4;k++)card(0,5.3+k*.09,0,k*1.6,1.15,.36,1.05,[Math.cos(k*1.6)*.5,.8,Math.sin(k*1.6)*.5],{wide:.5})}
  if(v===1){ // bamboo: jointed culms that nod under their own leaves
    const tone=match(cell.oneBamboo,cell.banyan)
    for(let i=0;i<10;i++){const a=i*2.4,q=R(.05,.42),H=R(2.6,4.5),lean=R(.5,1.5),at=t=>[Math.cos(a)*(q+lean*t**2.6),H*(t-.16*t**4),Math.sin(a)*(q+lean*t**2.6)],p=[];for(let k=0;k<=9;k++)p.push([...at(k/9),.032*(1-k/10)*(k%2?1.12:.95)]);wood(p,5,[.16,.2,.065])
      for(let k=0;k<11;k++){const t=.36+k*.064,o=at(Math.min(1,t)),b=a+k*2.4,L=R(.3,.6),e=[o[0]+Math.cos(b)*L,o[1]+R(-.12,.2),o[2]+Math.sin(b)*L];twig(m,bow(o,e,.05,.006,.002,R,2),[.16,.2,.07],.02,.05);mark(Math.cos(b)*.5,.5,Math.sin(b)*.5)
        for(let j=0;j<5;j++){const u=lerp(.35,1,j/4),c=b+(j%2?1:-1)*R(.2,.8),s=R(.7,1.2)*lerp(.75,1.12,k/10);leaf(m,lerp(o[0],e[0],u),lerp(o[1],e[1],u),lerp(o[2],e[2],u),[Math.cos(c),R(-.75,-.05),Math.sin(c)],[0,1,0],R(.24,.36),R(.036,.05),cell.oneBamboo,tone.map(h=>h*s),{curl:.4,fold:.2,w0:.05,w1:.066});mark(Math.cos(b)*.7,.45,Math.sin(b)*.7)}}}}
  if(v===2){ // tall tree with storeys of leaves
    const stem=curve([[0,-.4,0,.16],[.03,0,.01,.12],[.1,2,.05,.085],[.03,3.4,0,.055],[0,4.7,0,.018]],9);wood(stem,7,[.16,.13,.1])
    for(let j=0;j<4;j++){const y=[2.7,3.5,4.1,4.7][j],w=[1.35,1.05,1.2,.6][j],o=j*2.1,cx=Math.cos(o)*.45*(j<3),cz=Math.sin(o)*.45*(j<3)
      for(let i=0;i<9;i++){const a=i*2.4+j,q=Math.sqrt((i+.7)/9)*w,b=[cx+Math.cos(a)*q,y+.16*(1-q)+R(-.08,.1),cz+Math.sin(a)*q],s=stem[Math.min(9,Math.round((y-.75+.4)/5.1*9))];wood(bow(s,b,.12,.026,.006,R,3),3,[.15,.12,.09])
        for(let k=0;k<4;k++){const t=lerp(.55,1.02,k/3);card(lerp(s[0],b[0],t),lerp(s[1],b[1],t)+.06,lerp(s[2],b[2],t),a+(k%2?1:-1)*R(.2,1.1),R(.05,.8),R(.44,.6),lerp(.62,1.05,j/3)*R(.82,1.16)*lerp(.8,1.05,k/3),[Math.cos(a)*.7,.6,Math.sin(a)*.7])}}}}
})

// ---------------------------------------------------------------- wood that one stands beside
// Trunk along the control points c ([x,y,z,r]): flare and roots at the foot, burrs, scars of lost branches, broken stubs.
// f: the forest of nature-tree.js, tint(t,angle)->[light,moss,tone,sway].
export function trunk(f,c,{n=26,sides=14,flare=.5,roots=5,knots=3,stubs=2,moss=.4,tone=.4,kind='banyan',ground=null,flute=.12}={}){
  tone+=barks[kind];const r=random(Math.abs(c[0][0]*131+c[0][2]*17)|0),R=(a,b)=>a+(b-a)*r(),ph=r()*9,knob=Array.from({length:knots},()=>[R(.12,.8),r()*tau,R(.18,.34)]),p=curve(c,n).map((q,i)=>{const t=i/n;return[q[0],q[1],q[2],q[3]*(1+flare*Math.pow(1-t,9)+.05*(noise(t*9+ph,ph)-.5))]})
  const o=f.wood.count;f.wood.tube(p,sides,(t,w)=>[.62+.3*Math.sin(w*2+ph)*.5+.2*smooth(.02,.12,t),moss*(1.2-t*.6),tone,0],{flute,phase:ph})
  // Push burrs out of the finished tube.
  const P=f.wood.p,N=f.wood.n;for(let j=0;j<=n;j++)for(let s=0;s<=sides;s++){let k=0;for(const [t,a,h] of knob){const da=Math.abs(((s/sides*tau-a)%tau+tau*1.5)%tau-Math.PI),dt=(j/n-t)*n*.6;k+=h*Math.exp(-dt*dt-da*da*2.2)}if(k<.01)continue
    const i=(o+j*(sides+1)+s)*3;for(let q=0;q<3;q++)P[i+q]+=N[i+q]*p[j][3]*k}
  for(let i=0;i<stubs;i++){const j=Math.round(R(.3,.85)*n),q=p[j],a=r()*tau,l=q[3]*R(1.6,3),w=q[3]*R(.16,.28),d=[Math.cos(a),R(.1,.7),Math.sin(a)],x=k=>[q[0]+d[0]*k,q[1]+d[1]*k,q[2]+d[2]*k]
    f.wood.tube([[...x(q[3]*.5),w*1.7],[...x(q[3]*1.05),w*1.15],[...x(l*.75),w*.9],[...x(l),w*.55]],6,t=>[.8,moss*.4,tone+(barks[kind]+.8-tone)*t*t,0],{flute:.18,phase:i,cap:true})}
  if(ground!=null)for(let i=0;i<roots;i++)f.creep(p[0][0],ground,p[0][2],i/roots*tau+R(-.35,.35),p[0][3]*R(3.2,6),p[0][3]*R(.24,.38),{rise:p[0][3]*1.1})
  return p
}
// Tree fern: a stem wrapped in black rootlets, with the stumps of old fronds in spirals and a skirt of dry ones under the crown.
export function fernStem(f,p,moss=.25){
  const r=random(Math.abs(p[0][0]*131+p[0][2]*17)|0),R=(a,b)=>a+(b-a)*r(),n=p.length-1,q=p.map((v,i)=>[v[0],v[1],v[2],v[3]*(i?1:1.35)]);f.wood.tube(q,11,(t,w)=>[.8+.14*Math.sin(w*7+t*46),moss*(1-t*.6),barks.fern+.45,0],{flute:.22,uw:2})
  const at=t=>{const k=Math.min(n-1,t*n|0),u=t*n-k;return[0,1,2,3].map(j=>lerp(p[k][j],p[k+1][j],u))}
  const len=p[n][1]-p[0][1],m=Math.min(70,len*20|0)
  for(let i=0;i<m;i++){const t=.1+.88*i/m,b=at(t),a=i*2.4,l=lerp(.025,.09,t*t)*R(.7,1.4),c=Math.cos(a),s=Math.sin(a),w=lerp(.011,.017,t)
    f.wood.tube([[b[0]+c*b[3]*.85,b[1],b[2]+s*b[3]*.85,w*1.3],[b[0]+c*(b[3]+l*.6),b[1]+l*.55,b[2]+s*(b[3]+l*.6),w],[b[0]+c*(b[3]+l*.8),b[1]+l*1.2,b[2]+s*(b[3]+l*.8),w*.5]],3,k=>[.5+.4*k,moss*.5,barks.fern+lerp(.4,.8,k),0],{flute:0})}
  for(let i=0;i<26;i++){const t=R(.05,.95),b=at(t),a=r()*tau,h=Math.min(R(.15,.5),b[1]-p[0][1]),e=at(Math.max(0,t-h/len)),c=Math.cos(a),s=Math.sin(a),k=a+R(-.4,.4);f.wood.tube([[b[0]+c*b[3]*1.02,b[1],b[2]+s*b[3]*1.02,.004],[lerp(b[0],e[0],.5)+Math.cos(k)*(b[3]*1.1+.014),b[1]-h*.5,lerp(b[2],e[2],.5)+Math.sin(k)*(b[3]*1.1+.014),.005],[e[0]+Math.cos(k)*e[3]*1.05,b[1]-h,e[2]+Math.sin(k)*e[3]*1.05,.002]],3,()=>[.55,moss,barks.fern+.4,0],{flute:0})}
}
