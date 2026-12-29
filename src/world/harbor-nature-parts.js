// Plants of the shore, near and far forms: screw pine, sea lettuce shrub, yellow sea daisy, weed; and skeletons of coral.
import {random} from '../kit.js'
import * as T from 'three/webgpu'
import {Mesher,cell,lerp,tau,white} from './nature-parts.js'
const made=new Map(),keep=(k,seed,f)=>{if(!made.has(k)){const m=new Mesher(),r=random(seed);f(m,r,(a,b)=>a+(b-a)*r());made.set(k,m.geometry())}return made.get(k)}
// Long leaf with a keel: two halves that meet in a groove. It rises, arches and, if long, breaks over.
function sword(m,x,y,z,yaw,pitch,len,w,bend,n,lo,hi,s1,{fold=.45,late=1.6,own=0,flat=false}={}){
  const cy=Math.cos(yaw),sy=Math.sin(yaw),o=m.count,K=flat?[-1,1]:[-1,0,1];let q=pitch
  for(let j=0;j<=n;j++){const t=j/n;if(j){x+=Math.cos(q)*cy*len/n;y+=Math.sin(q)*len/n;z+=Math.cos(q)*sy*len/n;q-=bend/n*(1+late)*Math.pow(t,late)}
    const e=w*.5*(j===n?.04:(1-Math.pow(t,3)*.75)),ux=-Math.sin(q)*cy,uy=Math.cos(q),uz=-Math.sin(q)*sy
    for(const k of K){const l=Math.abs(k)*fold*e;m.v(x-sy*e*k+ux*l,y+uy*l,z+cy*e*k+uz*l,ux+sy*k*fold,uy,uz-cy*k*fold,white[0],white[1],...lo.map((c,i)=>lerp(c,hi[i],t)*(k?1:.72)),own+s1*t*t)}
    if(j){const c=K.length,a=o+(j-1)*c;for(let k=0;k<c-1;k++)m.i.push(a+k,a+k+1,a+c+k,a+k+1,a+c+k+1,a+c+k)}}
}
// Crown of a screw pine, unit about 1 m, origin at the end of the bough. Old leaves hang below as a brown skirt.
export const rosette=(v,near)=>keep('ros'+v+near,900+v*7,(m,r,R)=>{
  const n=near?42:22;for(let i=0;i<n;i++){const t=i/n,a=i*2.3999+R(-.12,.12),k=R(.82,1.15),L=R(.95,1.3)*lerp(1.05,.62,t),up=lerp(.35,1.42,Math.pow(t,.8));sword(m,Math.cos(a)*.045,t*.16,Math.sin(a)*.045,a,up,L,near?.068:.105,lerp(1.75,.55,t)*R(.8,1.2),near?6:3,[.13*k,.19*k,.06*k],[.24*k,.33*k,.115*k],.075,{own:i%8,flat:!near})}
  for(let i=0,N=near?16:7;i<N;i++){const a=i*2.3999+1,k=R(.7,1.2);sword(m,Math.cos(a)*.05,-.03-r()*.12,Math.sin(a)*.05,a,R(-.9,-.2),R(.5,.85),near?.055:.1,R(.6,1.1),near?6:2,[.30*k,.21*k,.11*k],[.40*k,.30*k,.17*k],.03,{own:i%8,flat:!near,late:.5})}
})
// Fruit like a pineapple, a hand and a half across, orange when ripe.
export const fruit=()=>keep('fruit',77,(m,r)=>{
  const n=13,rows=8;m.tube([[0,.16,0,.012],[0,0,0,.016]],5,()=>[.2,.24,.09,0],{flute:0,solid:true})
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const e=(j+.5)/rows*Math.PI,a=(i+j%2*.5)/n*tau,q=Math.sin(e)*.085,y=-.09+Math.cos(e)*.105,k=.75+r()*.5,o=m.count,s=.024*Math.sin(e)+.005,N=[Math.sin(e)*Math.cos(a),Math.cos(e),Math.sin(e)*Math.sin(a)],U=[-Math.sin(a),0,Math.cos(a)],V=[-Math.cos(e)*Math.cos(a),Math.sin(e),-Math.cos(e)*Math.sin(a)],c=[.72*k,.24*k,.035*k]
    m.v(Math.cos(a)*q+N[0]*.018,y+N[1]*.018,Math.sin(a)*q+N[2]*.018,...N,...white,...c,0)
    for(let g=0;g<5;g++){const b=g/5*tau,d=[0,1,2].map(h=>U[h]*Math.cos(b)+V[h]*Math.sin(b));m.v(Math.cos(a)*q+d[0]*s,y+d[1]*s,Math.sin(a)*q+d[2]*s,N[0]+d[0]*.8,N[1]+d[1]*.8,N[2]+d[2]*.8,...white,...c.map(v=>v*.55),0);m.i.push(o,o+1+g,o+1+(g+1)%5)}}
})
// Sea lettuce: a cushion of rosettes with thick, bright, spoon-shaped leaves and small white half flowers. Radius about .6, height .55.
export const lettuce=(v,near)=>keep('let'+v+near,300+v*11,(m,r,R)=>{
  const N=near?30:16;for(let i=0;i<N;i++){const t=(i+.5)/N,a=i*2.3999+R(-.2,.2),e=Math.acos(1-t*1.02),x=Math.sin(e)*Math.cos(a)*.52,z=Math.sin(e)*Math.sin(a)*.52,y=Math.cos(e)*.40+.08+R(-.05,.05),k=lerp(1.1,.5,t)*R(.85,1.15),out=[x*1.3,.55+Math.cos(e)*.5,z*1.3]
    if(near)m.tube([[x*.15,.0,z*.15,.012],[x*.7,y*.62,z*.7,.009],[x,y,z,.006]],3,()=>[.20,.17,.11,.01],{flute:0,solid:true})
    const n=near?9:4;for(let j=0;j<n;j++){const b=j*2.3999+r(),up=lerp(.25,1.25,j/n),L=(near?R(.12,.17):.27)*lerp(1,.6,j/n),dy=Math.sin(up),yaw=Math.atan2(out[2]*.55+Math.sin(b),out[0]*.55+Math.cos(b));m.leaf(x,y,z,yaw,lerp(up,1.1,.2),L,L*(near?.52:.85),{id:near?cell.oneBroad:cell.banyan2,bend:R(.3,.9),fold:.1,seg:near?2:1,cross:near?2:1,rgb:[k*1.05,k*1.12,k*.8],s0:.012,s1:.03,ao:.72})}
    if(i%5===2&&t<.7)for(let j=0;j<(near?5:2);j++){const b=lerp(-1,1,j/4)+a;m.leaf(x,y+.035,z,b,.75,.034,.016,{id:cell.bits,quarter:3,bend:.3,seg:1,cross:1,fold:0,s0:.012,s1:.014,rgb:[2,2,2]})}}
})
// Sea daisy: a mat of toothed leaves on creeping stems, yellow heads above it. Radius about .35.
export const daisy=(v,near)=>keep('dai'+v+near,500+v*5,(m,r,R)=>{
  const N=near?46:15;for(let i=0;i<N;i++){const a=i*2.3999,q=Math.sqrt((i+.5)/N)*.36,k=R(.65,1.1),L=near?R(.07,.11):.2;m.leaf(Math.cos(a)*q,R(.0,.05),Math.sin(a)*q,a+R(-1.2,1.2),R(.15,1.0),L,L*.5,{id:near?cell.oneBroad:cell.banyan,bend:.7,fold:.12,seg:near?2:1,cross:near?2:1,rgb:[k*.8,k*.85,k*.55],s0:.003,s1:.012,ao:.7})}
  const F=near?9:7;for(let i=0;i<F;i++){const a=i*2.3999+.5,q=Math.sqrt(r())*.32,x=Math.cos(a)*q,z=Math.sin(a)*q,h=R(.10,.19),s=near?.021:.026,o0=.02
    if(near)m.tube([[x*.9,0,z*.9,.0022],[x,h,z,.0018]],3,()=>[.14,.2,.06,.02],{flute:0,solid:true})
    const p=near?11:6,tx=R(-.25,.25),tz=R(-.25,.25);for(let j=0;j<p;j++){const b=j/p*tau,o=m.count,w=near?.24:.45;for(const [d,e] of[[.25,-w],[.25,w],[1,w*.5],[1,-w*.5]]){const X=Math.cos(b+e)*s*d,Z=Math.sin(b+e)*s*d;m.v(x+X,h+X*tx+Z*tz-(d>.5?.002:0),z+Z,-tx,1,-tz,...white,.98,d>.5?.62:.42,.02,o0)}m.i.push(o,o+2,o+1,o,o+3,o+2)}
    const o=m.count;m.v(x,h+.006,z,0,1,0,...white,.45,.2,.02,o0);for(let j=0;j<7;j++){const b=j/7*tau;m.v(x+Math.cos(b)*s*.36,h+.001,z+Math.sin(b)*s*.36,Math.cos(b),.6,Math.sin(b),...white,.62,.33,.02,o0);m.i.push(o,o+1+(j+1)%7,o+1+j)}}
})
// Weed: a tuft of crinkled ribbons. v 0 lies over a rock and hangs down, 1 stands in still water.
export const weed=v=>keep('weed'+v,700+v,(m,r,R)=>{for(let i=0;i<(v?9:14);i++){const a=i*2.3999+R(-.3,.3),k=R(.6,1.3),L=v?R(.14,.26):R(.16,.34);sword(m,Math.cos(a)*.02,0,Math.sin(a)*.02,a,v?R(1.0,1.5):R(.1,.5),L,R(.014,.034),v?R(-.2,.9):R(.7,1.3),5,[.6*k,.6*k,.5*k],[1.1*k,1.05*k,.8*k],v?.05:.008,{fold:.3*Math.sin(i),own:i%8,late:.6})}})
// --- coral skeletons, dead for a century: chalk white, worn round. kinds: 0 staghorn thicket, 1 brain, 2 table, 3 fingers
export const coral=k=>keep('coral'+k,1100+k*3,(m,r,R)=>{
  const tone=(y,h)=>{const s=lerp(.62,1.06,Math.min(1,y/h));return[s,s*.97,s*.9,0]}
  if(k===0||k===3){const grow=(x,y,z,yaw,up,len,w,d)=>{const p=[[x,y,z,w]];for(let i=1;i<=3;i++){up+=R(-.18,.28);yaw+=R(-.3,.3);x+=Math.cos(yaw)*Math.cos(up)*len/3;y+=Math.sin(up)*len/3;z+=Math.sin(yaw)*Math.cos(up)*len/3;p.push([x,Math.max(.01,y),z,w*(1-i*.13)])}
      p.push([x+Math.cos(yaw)*Math.cos(up)*w*.5,y+Math.sin(up)*w*.5,z+Math.sin(yaw)*Math.cos(up)*w*.5,w*.15]);m.tube(p,5,(t,a,X,Y)=>tone(Y,.4),{flute:.1,solid:true});if(d)for(let i=0,n=2+(r()<.45);i<n;i++)grow(x,y,z,yaw+R(-1.3,1.3),Math.min(1.45,up+R(-.35,.45)),len*R(.6,.85),w*.72,d-1)}
    const n=k?11:7;for(let i=0;i<n;i++){const a=i*2.3999,q=k?Math.sqrt(i/n)*.2:.06;grow(Math.cos(a)*q,-.04,Math.sin(a)*q,a,k?R(1.1,1.5):R(.35,1.1),k?R(.16,.3):R(.15,.24),k?R(.026,.04):.021,k?0:2)}}
  if(k===1){const n=26,q=14,o=m.count;for(let j=0;j<=q;j++)for(let i=0;i<=n;i++){const e=j/q*1.75,a=i%n/n*tau,c=[Math.sin(e)*Math.cos(a),Math.cos(e),Math.sin(e)*Math.sin(a)],f=Math.sin(c[0]*9+Math.sin(c[2]*7)*1.8)*Math.sin(c[2]*9+Math.sin(c[1]*8)*1.8),w=.3*(1+.055*f+.1*Math.sin(a*2+1)),s=.78+.24*f;m.v(c[0]*w,c[1]*w*.72,c[2]*w,...c,...white,s,s*.97,s*.88,0);if(j&&i){const A=o+(j-1)*(n+1)+i-1,B=A+n+1;m.i.push(A,A+1,B,A+1,B+1,B)}}}
  if(k===2){m.tube([[0,-.05,0,.1],[0,.1,0,.05],[.01,.19,0,.09],[.02,.23,0,.2]],9,(t,a,X,Y)=>tone(Y,.25),{flute:.12,solid:true});const n=30,o=m.count;for(let s=0;s<2;s++)for(let j=0;j<=5;j++)for(let i=0;i<=n;i++){const a=i%n/n*tau,q=j/5*.44*(1+.13*Math.sin(a*3+1)+.06*Math.sin(a*7)),h=.235+q*q*.22+.012*Math.sin(q*60+a*5)*(1-s)-s*.022*(j<5?1:0),g=s?.55:.86+.2*Math.sin(q*60+a*5);m.v(Math.cos(a)*q,h,Math.sin(a)*q,0,s?-1:1,0,...white,g,g*.97,g*.88,0);if(j&&i){const A=o+s*6*(n+1)+(j-1)*(n+1)+i-1,B=A+n+1;s?m.i.push(A,B,A+1,A+1,B,B+1):m.i.push(A,A+1,B,A+1,B+1,B)}}}
})
