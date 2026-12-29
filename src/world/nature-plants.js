// Understorey: ferns, taro, grasses, ginger, lilies, climbers and flower drapes.
import * as T from 'three/webgpu'
import {random} from '../kit.js'
import {Mesher,cell,clip,lerp,noise,smooth,tau,white} from './nature-parts.js'
import {curve} from './nature-tree.js'
import {herb} from './plants-herb.js'
export {crownNear,frondNear,nearStretch,trailNear} from './plants-herb.js'

const cache=new Map()
// Plant archetypes, each a few merged variants growing up from the origin.
const kinds={
  grass(m,r,R,v){
    const tall=v>1;for(let i=0;i<(tall?15:20);i++){const a=r()*tau,q=Math.sqrt(r())*.16,h=R(.35,1)*(tall?1.15:.6),dry=r()<.13,k=R(.75,1.15)
      const c=dry?[.62,.5,.24]:[.21*k,.36*k,.055*k];blade(m,Math.cos(a)*q,0,Math.sin(a)*q,a+R(-.7,.7),R(1.05,1.5),h,R(.012,.022),R(.5,1.5),c)}
    if(tall)for(let i=0;i<3;i++){const a=r()*tau,w=blade(m,Math.cos(a)*.05,0,Math.sin(a)*.05,a,1.45,R(1.2,1.55),.013,.45,[.42,.42,.16],5);for(let k=0;k<6;k++){const t=k/6*2,j=3+(t|0),f=t-(t|0),A=w[j],B=w[j+1];blade(m,lerp(A[0],B[0],f),lerp(A[1],B[1],f),lerp(A[2],B[2],f),a+(k%2?.9:-.9),.9,.10,.012,1.2,[.78,.64,.36])}}
  },
  taro(m,r,R){
    const n=5+r()*3|0;for(let i=0;i<n;i++){const a=i*2.4+R(-.4,.4),h=R(.5,1.05),o=R(.12,.38),x=Math.cos(a)*o,z=Math.sin(a)*o,k=R(.8,1.15)
      stalk(m,[0,-.02,0],[x*.5,h*.6,z*.5],[x,h,z],.018,[.2*k,.32*k,.1])
      const L=R(.34,.56);m.leaf(x-Math.cos(a)*L*.22,h+.05,z-Math.sin(a)*L*.22,a,R(-.15,.25),L*1.12,L*1.1,{id:cell.taro,bend:R(.7,1.3),fold:.2,roll:R(-.45,.45),seg:7,cross:6,ruffle:.07,rgb:r()<.16?[k*2.1,k*1.12,k*.7]:[k*R(.8,1.25),k*R(.8,.98),k*.85],s0:.012,s1:.045,ao:.86})}
  },
  fern(m,r,R){const n=11;for(let i=0;i<n;i++){const a=i*2.4+R(-.3,.3),L=R(.55,.95),k=R(.8,1.2);m.leaf(0,.02,0,a,R(.65,1.25),L,L*.44,{id:cell.fern,bend:R(1.1,1.8),fold:-.12,roll:R(-.3,.3),seg:5,rgb:[k,k*1.05,k*.8],s1:.05,ao:.5})}},
  nest(m,r,R){const n=15;for(let i=0;i<n;i++){const a=i*2.4,L=R(.65,1.05),k=R(.85,1.25);m.leaf(Math.cos(a)*.04,0,Math.sin(a)*.04,a,lerp(1.35,.6,i/n)+R(-.1,.1),L,L*.24,{id:cell.strap,bend:R(.7,1.3),fold:.16,roll:R(-.15,.15),seg:5,rgb:[k*1.05,k*1.15,k*.8],s1:.03,ao:.42})}
    m.tube([[0,-.14,0,.02],[0,-.03,0,.1],[0,.05,0,.05]],6,()=>[.12,.08,.05,0],{solid:true})},
  crown(m,r,R){const n=15;for(let i=0;i<n;i++){const a=i*2.4+R(-.12,.12),L=R(1.7,2.35),k=R(.8,1.2),up=lerp(1.2,.15,i/n);m.leaf(0,0,0,a,up,L,L*.42,{id:cell.fern,bend:lerp(1.15,1.5,i/n),fold:-.11,roll:R(-.2,.2),seg:8,rgb:[k,k*1.08,k*.8],s1:.11,ao:.6})}
    for(let i=0;i<4;i++){const a=i*1.7,p=[];for(let k=0;k<=12;k++){const t=k/12,q=t*8,s=.09*(1-t);p.push([Math.cos(a)*(.06+.1*Math.min(1,t*2)+s*Math.sin(q)),t<.4?t*1.1:.44+s*Math.cos(q)*1.1,Math.sin(a)*(.06+.1*Math.min(1,t*2)+s*Math.sin(q)),.016*(1-t*.6)])}m.tube(p,5,()=>[.3,.22,.07,.01],{flute:0,solid:true})}},
  ginger(m,r,R,v){const n=6;for(let i=0;i<n;i++){const a=i*2.4,o=R(.03,.2),h=R(.75,1.3),lx=R(-.14,.14),lz=R(-.14,.14),x=Math.cos(a)*o,z=Math.sin(a)*o;stalk(m,[x,0,z],[x+lx*.4,h*.5,z+lz*.4],[x+lx,h,z+lz],.012,[.26,.36,.1])
      const f=r()*tau;for(let k=0;k<8;k++){const t=.2+k*.1;const g=R(.8,1.15);m.leaf(x+lx*t*t,h*t,z+lz*t*t,f+k*Math.PI+R(-.2,.2),R(.5,.85),R(.28,.42),.075,{id:cell.strap,bend:R(.7,1.2),fold:.12,seg:3,cross:2,rgb:[g*.8,g,g*.7],s0:.02*t,s1:.05,ao:.7})}
      if(i<(v?3:1)){m.leaf(x+lx,h-.05,z+lz,f,1.45,.2,.18,{id:cell.ginger,bend:.1,seg:2,s0:.03,s1:.05,ao:.8});m.leaf(x+lx,h-.05,z+lz,f+1.57,1.45,.2,.18,{id:cell.ginger,bend:.1,seg:2,s0:.03,s1:.05,ao:.8})}}},
  // Water margin flowers: 0 violet pickerelweed, 1 orange canna.
  spike(m,r,R,v){const n=v?4:6;for(let i=0;i<n;i++){const a=i*2.4,o=R(.04,.17),x=Math.cos(a)*o,z=Math.sin(a)*o,h=R(.5,.8)*(v?1.35:1),X=x*1.5,Z=z*1.5,k=R(.7,1.05);stalk(m,[x,0,z],[x*1.2,h*.5,z*1.2],[X,h,Z],.008,[.2,.3,.1])
      for(let j=0;j<(v?4:2);j++)m.leaf(x*1.1,h*(v?.15+j*.17:.05),z*1.1,a+j*2.5,R(.8,1.25),R(.34,.55),v?.17:.11,{id:cell.strap,bend:R(.5,1.1),fold:.14,seg:3,ruffle:.04,rgb:[k*.8,k,k*.75],s0:.01,s1:.05,ao:.6})
      if(i%2&&!v)continue;const c=v?[[.88,.16,.03],[.95,.42,.05]][i%2]:[.25,.16,.62];for(let j=0;j<(v?7:16);j++){const t=j/(v?7:16),g=j*2.4;blade(m,X,h-.03+t*(v?.14:.17),Z,g,v?.7:.3,(v?.085:.034)*(1.15-t*.5),v?.04:.017,v?.9:.4,c.map(q=>q*R(.8,1.25)))}}},
  shrub(m,r,R){for(let i=0;i<17;i++){const a=i*2.4,q=R(.3,1.4),h=R(.02,.3);m.leaf(Math.cos(a)*.05,h,Math.sin(a)*.05,a,q,R(.4,.62),R(.4,.56),{id:i%2?cell.banyan:cell.banyan2,bend:R(.2,.8),roll:R(-.8,.8),seg:2,s1:.04,ao:.4})}},
  daisy(m,r,R){for(let i=0;i<5;i++){const a=i*1.26,o=.1;m.leaf(Math.cos(a)*o,0,Math.sin(a)*o,a+1.5,1.4,R(.26,.4),R(.24,.34),{id:cell.bits,quarter:2,bend:.2,seg:2,s1:.03,ao:.8})}},
  pads(m,r,R){const put=[];for(let i=0;i<60&&put.length<13;i++){const a=r()*tau,o=Math.sqrt(r())*.95,s=R(.06,.175),x=Math.cos(a)*o,z=Math.sin(a)*o;if(put.some(q=>Math.hypot(q[0]-x,q[1]-z)<(q[2]+s)*.97))continue;put.push([x,z,s]);pad(m,r,R,x,z,s)}},
  lotus(m,r,R,v){pad(m,r,R,.22,.05,.2);pad(m,r,R,-.16,.19,.17);pad(m,r,R,-.08,-.24,.15);const c=v?[.95,.92,.86]:[.92,.30,.46],y=.07;for(let g=0;g<3;g++)for(let i=0;i<8;i++){const a=(i+g*.5)/8*tau,L=lerp(.13,.085,g/2),e=lerp(.25,1.15,g/2);petal(m,a,e,L,L*.42,c,y)}
    for(let i=0;i<14;i++){const a=i*2.4;blade(m,Math.cos(a)*.008,y,Math.sin(a)*.008,a,1.25,.05,.006,.2,[1,.62,.08])}stalk(m,[0,-.2,0],[0,-.05,0],[0,y,0],.008,[.2,.25,.08])},
  duck(m,r,R){for(let i=0;i<54;i++){const a=r()*tau,o=Math.pow(r(),.7)*.6,x=Math.cos(a)*o,z=Math.sin(a)*o,s=R(.01,.024),k=R(.7,1.25),c=m.count,q=r()*tau;for(let j=0;j<6;j++)m.v(x+Math.cos(q+j*1.047)*s,.002,z+Math.sin(q+j*1.047)*s,0,1,0,white[0],white[1],.27*k,.46*k,.08*k,0);for(let j=1;j<5;j++)m.i.push(c,c+j+1,c+j)}},
  litter(m,r,R){for(let i=0;i<9;i++){const a=r()*tau,o=Math.sqrt(r())*.6;m.leaf(Math.cos(a)*o,0,Math.sin(a)*o,r()*tau,.03,R(.07,.12),R(.035,.055),{id:cell.bits,quarter:r()<.6?0:1,bend:-.25,seg:2,cross:2,fold:.1,s0:0,s1:0,ao:1})}},
  liana(m,r,R){for(let i=0;i<2;i++)m.leaf(R(-.03,.03),.03,0,i*1.57+R(-.3,.3),-1.45,1,.62,{id:cell.liana,flip:true,bend:R(-.12,.12),fold:.05,seg:4,s1:.10,ao:.8})},
  drape(m,r,R){for(let i=0;i<6;i++){const a=i*2.4+R(-.5,.5),k=R(.75,1.15);m.leaf(R(-.12,.12),R(-.15,.15),R(-.12,.12),a,R(-1.1,.7),R(.42,.75),R(.4,.6),{id:cell.bougain,bend:R(.2,1.5),roll:R(-1.2,1.2),seg:3,rgb:[k,k,k],s1:.07,ao:.6})}},
  pothos(m,r,R){let x=0,z=0;const p=[[0,0,0,.009]];for(let i=1;i<=15;i++){x+=R(-.03,.03);z+=R(-.03,.03);p.push([x,-i/15,z,.008]);const k=R(.75,1.3),L=R(.10,.17)*(1.25-i/22),a=i*2.2;m.leaf(x,-i/15,z,a,R(-.35,.25),L,L*.8,{id:cell.pothos,bend:R(1,1.7),fold:.1,roll:R(-.5,.5),seg:2,rgb:[k*1.1,k*1.12,k*.7],s0:.05*i/15,s1:.06*i/15+.01,ao:.85})}
    m.tube(p,3,t=>[.2,.26,.08,.05*t],{flute:0,solid:true})},
  mat(m,r,R){m.leaf(-.5,0,0,0,0,1,1,{id:cell.fig,bend:0,fold:-.05,roll:-Math.PI/2,seg:3,cross:3,s0:.003,s1:.003,ao:1})},
  fringe(m,r,R){for(let i=0;i<2;i++)m.leaf(0,.02,0,i*1.4,-1.5,1,1,{id:cell.fringe,flip:true,bend:.05,fold:.04,seg:4,s1:.07,ao:.9})},
  moss(m,r,R){ // a cushion of tufts: ragged rim, mottled crown, short blades that break the outline
    const n=16,b=m.count,g=(a,j)=>1+.42*(noise(Math.cos(a)*2.6+5,j*.7+Math.sin(a)*2.6+5)-.5)+.16*Math.sin(a*7+j*2),tone=(a,t)=>.45+.95*noise(a*3.1+t*4,t*6.3)
    for(let j=0;j<=5;j++)for(let i=0;i<=n;i++){const t=j/5*1.6,a=i%n/n*tau,q=g(a,j),k=tone(a,t);m.v(Math.sin(t)*Math.cos(a)*q,Math.cos(t)*.62*q,Math.sin(t)*Math.sin(a)*q,Math.sin(t)*Math.cos(a),Math.cos(t),Math.sin(t)*Math.sin(a),white[0],white[1],.11*k,.17*k,.025*k,0);if(i&&j){const A=b+(j-1)*(n+1)+i-1,B=A+n+1;m.i.push(A,A+1,B,A+1,B+1,B)}}
    for(let i=0;i<90;i++){const t=Math.acos(1-(i+.5)/90*1.02),a=i*2.4,q=.97*g(a,t/1.6*5),k=tone(a,t)*R(1,1.7),x=Math.sin(t)*Math.cos(a),y=Math.cos(t),z=Math.sin(t)*Math.sin(a),l=R(.10,.22),w=R(.03,.05),o=r()*tau,c=Math.cos(o)*w,d=Math.sin(o)*w,X=x*q,Y=y*.62*q,Z=z*q,f=m.count
      m.v(X-c,Y,Z-d,x,y,z,white[0],white[1],.10*k,.16*k,.02*k,0);m.v(X+c,Y,Z+d,x,y,z,white[0],white[1],.10*k,.16*k,.02*k,0);m.v(X+x*l+R(-.05,.05),Y+y*l+.05,Z+z*l+R(-.05,.05),x,y,z,white[0],white[1],.17*k,.24*k,.04*k,0);m.i.push(f,f+1,f+2)}}
}
function blade(m,x,y,z,yaw,pitch,len,w,bend,c,seg){
  const cy=Math.cos(yaw),sy=Math.sin(yaw),o=m.count,own=m.leaves++%8,n=seg||(len>.2?2+(len>.8):1),way=[[x,y,z]];let q=pitch
  for(let j=0;j<=n;j++){const t=j/n,e=w*(1-t*t)*.5,s=lerp(.38,1.12,t);if(j){x+=Math.cos(q)*cy*len/n;y+=Math.sin(q)*len/n;z+=Math.cos(q)*sy*len/n;q-=bend/n;way.push([x,y,z])}
    const nx=-Math.sin(q)*cy,ny=Math.cos(q),nz=-Math.sin(q)*sy;for(const k of j<n?[-1,1]:[0])m.v(x-sy*e*k,y,z+cy*e*k,nx,ny,nz,white[0],white[1],c[0]*s,c[1]*s,c[2]*s,own+.07*t*t*Math.min(1,len))
    if(j&&j<n){const a=o+j*2-2;m.i.push(a,a+1,a+2,a+1,a+3,a+2)}else if(j){const a=o+j*2-2;m.i.push(a,a+1,a+2)}}
  return way
}
function stalk(m,a,b,c,rad,col){m.tube(curve([[...a,rad*1.3],[...b,rad],[...c,rad*.7]],5),4,t=>[col[0]*lerp(.5,1,t),col[1]*lerp(.5,1,t),col[2],.012*t],{flute:0,solid:true})}
function petal(m,a,e,L,w,c,y){const o=m.count,ca=Math.cos(a),sa=Math.sin(a);let q=e,u=.012,h=y;const n=4
  for(let j=0;j<=n;j++){const t=j/n,s=w*Math.sin(Math.PI*Math.min(.97,.16+t*.84))*.5,k=lerp(1.05,.78,t);if(j){u+=Math.cos(q)*L/n;h+=Math.sin(q)*L/n;q+=.24}
    for(const d of[-1,0,1])m.v(ca*u-sa*s*d,h+Math.abs(d)*w*.13,sa*u+ca*s*d,-Math.sin(q)*ca-sa*d*-.4,Math.cos(q),-Math.sin(q)*sa+ca*d*-.4,white[0],white[1],lerp(1,c[0],k),lerp(.9,c[1],k*(.5+t*.5)),lerp(.8,c[2],k*(.5+t*.5)),0)
    if(j)for(let d=0;d<2;d++){const A=o+(j-1)*3+d;m.i.push(A,A+1,A+3,A+1,A+4,A+3)}}
}
function pad(m,r,R,x,z,s){
  const n=s>.11?20:12,g=r()*tau,k=R(.75,1.2),c=r()<.12?[.44,.22,.09]:r()<.3?[.30*k,.42*k,.09*k]:[.13*k,.31*k,.07*k],y=R(0,.006),o=m.v(x,y+.002,z,0,1,0,white[0],white[1],c[0]*1.7,c[1]*1.35,c[2]*1.4,0)
  for(let i=0;i<=n;i++){const a=g+(.05+.9*i/n)*tau,q=s*(1+.03*Math.sin(a*5)),e=y+s*(.035+.04*Math.sin(a*2+g)),f=i%2?.7:1.1;m.v(x+Math.cos(a)*q*.7,y+.001,z+Math.sin(a)*q*.7,0,1,0,white[0],white[1],c[0]*f,c[1]*f,c[2]*f,0);m.v(x+Math.cos(a)*q,e,z+Math.sin(a)*q,-Math.cos(a)*.35,.93,-Math.sin(a)*.35,white[0],white[1],c[0]*(i%2?.85:1.2),c[1]*(i%2?.8:1.12),c[2],0)
    if(i){const a=o+i*2+1;m.i.push(o,a,a-2,a-2,a,a-1,a-1,a,a+1)}}
}
export function plant(kind,v=0){
  const k=kind+v;if(!cache.has(k)){const m=new Mesher(),r=random(kind.length*991+v*37+kind.charCodeAt(1));kinds[kind](m,r,(a,b)=>a+(b-a)*r(),v);cache.set(k,m.geometry())}
  return cache.get(k)
}
// Same plant built from real stems and single leaves, for use near the walker; null where `plant` already is that. h: nearStretch.
export const plantNear=(kind,v=0,h=1)=>herb(kind,v,h)
