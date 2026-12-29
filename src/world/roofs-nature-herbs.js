// Plants that only these roofs have: vegetables of the foam boxes (2026), wild flowers of the meadow and the garden gone wild (2126).
import {random} from '../kit.js'
import {cell,lerp,tau,white} from './nature-parts.js'
import {Herb,cross,dye,face,mixv,move} from './plants-herb.js'

const made=new Map(),keep=(k,seed,f)=>{if(!made.has(k)){const m=new Herb(),r=random(seed);f(m,r,(a,b)=>a+(b-a)*r());made.set(k,m.geometry())}return made.get(k)}
const up=[0,1,0],around=(a,e)=>[Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e)]
const fruit=(m,x,y,z,s,c,w,h=1)=>{const o=m.count,n=6,k=4;for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){const a=i/n*tau,e=j/k*Math.PI,N=[Math.cos(a)*Math.sin(e),Math.cos(e),Math.sin(a)*Math.sin(e)],l=.75+.35*N[1];m.v(x+N[0]*s,y+N[1]*s*h,z+N[2]*s,...N,white[0],white[1],c[0]*l,c[1]*l,c[2]*l,w);if(i&&j){const A=o+(j-1)*(n+1)+i-1,B=A+n+1;m.i.push(A,A+1,B,A+1,B+1,B)}}}
// Flower on a stem end: a ring of petals round a domed disc.
function bloom(m,p,n,petals,L,W,c,mid,w,{cup=.25,lift=.15,disc=.22,bend=.25}={}){
  const u=face(n,Math.abs(n[1])>.9?[1,0,0]:up),k=cross(n,u)
  for(let i=0;i<petals;i++){const g=i/petals*tau+(i%2)*.05,d=mixv(u,Math.cos(g),k,Math.sin(g),n,lift*(i%2?1.3:.8));m.petal(move(p,d,L*disc*.6),d,face(d,n),L,W,c.map(v=>v*(i%3?1:.88)),w,{cup,bend,dim:.7})}
  const o=m.count,R=L*disc,q=petals>10?10:7;m.v(...move(p,n,R*(disc>.4?.12:.6)),...n,white[0],white[1],...mid,w)
  for(let i=0;i<=q;i++){const g=i/q*tau,d=mixv(u,Math.cos(g),k,Math.sin(g));m.v(...move(p,d,R,n,R*.1),...mixv(d,.8,n,1),white[0],white[1],mid[0]*.55,mid[1]*.5,mid[2]*.5,w);if(i)m.i.push(o,o+i,o+i+1)}
}
// Seed head: florets on a sunflower spiral, brown in the middle, golden at the rim.
function seeds(m,p,n,R0,w){const u=face(n,up),k=cross(n,u);for(let i=0;i<120;i++){const t=(i+.5)/120,g=i*2.39996,d=mixv(u,Math.cos(g),k,Math.sin(g)),r=R0*Math.sqrt(t),q=move(p,d,r,n,.012*(1-t*t)),s=R0*.115,o=m.count,c=t<.35?[.15,.085,.010]:t<.78?[.075,.026,.004]:[.40,.17,.006],l=.8+.4*((i*7%5)/4)
  m.v(...move(q,n,s*.8),...n,white[0],white[1],...c.map(v=>v*l*1.5),w);for(let j=0;j<4;j++){const a=g+j*1.5708,e=mixv(u,Math.cos(a),k,Math.sin(a));m.v(...move(q,e,s,n,-s*.3),...mixv(e,.9,n,.6),white[0],white[1],...c.map(v=>v*l*.6),w)}for(let j=0;j<4;j++)m.i.push(o,o+1+j,o+1+(j+1)%4)}}
// Kinds: 0 pink cosmos, 1 orange sulphur cosmos, 2 violet clusters, 3 white. near: thin leaves and full petals.
const hues=[[[.86,.23,.44],[.93,.52,.66],[.74,.10,.32]],[[.98,.42,.035],[1,.58,.06],[.95,.30,.03]],[[.36,.20,.70],[.46,.30,.80],[.30,.16,.62]],[[.92,.92,.88],[.95,.90,.80],[.88,.90,.92]]]
export const flower=(v,near)=>keep('flower'+v+near,71+v,(m,r,R)=>{
  const q=random(9+v),leaf=dye(cell.oneTea,[.10,.19,.05])
  for(let i=0;i<6;i++){
    const a=i*2.4+R(-.4,.4),o=R(.03,.16),H=R(.42,.78)*(v===2?.8:1),lean=R(.05,.22),x=Math.cos(a)*o,z=Math.sin(a)*o,e=[x+Math.cos(a)*lean,H,z+Math.sin(a)*lean],hue=hues[v][r()*3|0],own=i,W=own+.065,n=mixv(up,1,[Math.cos(a),0,Math.sin(a)],R(.1,.7),[0,0,-1],.25),L=R(.032,.044)*(v===2?.62:1)
    const mid=[lerp(x,e[0],.4),H*.55,lerp(z,e[2],.4)],way=t=>t<.55?[lerp(x,mid[0],t/.55),H*t,lerp(z,mid[2],t/.55)]:[lerp(mid[0],e[0],(t-.55)/.45),H*t,lerp(mid[2],e[2],(t-.55)/.45)]
    if(near){
      m.stem([[x,-.01,z,.0032],[...mid,.0024],[...e,.0016]],[.12,.18,.05],t=>own+.065*t*t)
      for(let k=0;k<7;k++){const t=.12+k*.12,p=way(t),w=own+.065*t*t
        for(const b of[0,Math.PI]){const g=k*1.57+b+i,d=around(g,.5),l=.09*(1.15-t*.6)*(.8+q()*.5);m.blade(cell.oneTea,p,d,face(d,up),l,l*(v===1?.3:.16),{seg:1,rgb:leaf.map(c=>c*(.75+q()*.5)),w0:w})
          if(v!==1&&k<5)for(const s of[-1,1]){const d2=around(g+s*.7,.4);m.blade(cell.oneTea,move(p,d,l*.4),d2,face(d2,up),l*.5,l*.1,{seg:0,rgb:leaf,w0:w})}}}
      if(v===2)for(let k=0;k<5;k++){const g=k*2.4;bloom(m,move(e,around(g,.7),k?.035:0),mixv(n,1,around(g,.2),.4),12,L*.6,L*.22,hue,[.55,.35,.75],W,{lift:.9,disc:.3})}
      else bloom(m,e,n,8,L,L*.86,hue,[.95,.62,.06],W)
      continue}
    const s=[-Math.sin(a)*.005,0,Math.cos(a)*.005],b0=m.count;for(const [p,w,k] of[[[x,0,z],1,0],[e,.6,.065]])for(const b of[-1,1])m.v(p[0]+s[0]*b*w,p[1],p[2]+s[2]*b*w,0,1,0,white[0],white[1],.12,.19,.05,own+k);m.i.push(b0,b0+1,b0+2,b0+1,b0+3,b0+2)
    for(let k=0;k<4;k++){const d=around(k*2.1+i,.6);m.blade(cell.oneTea,way(.1+k*.17),d,face(d,up),.085,.032,{seg:0,rgb:leaf,w0:own+.01*k})}
    const u=face(n,[1,0,.1]),k2=cross(n,u),c=m.count,S=L*(v===2?1.35:1.15);m.v(...move(e,n,.004),...n,white[0],white[1],...(v===2?hue:[.95,.6,.08]),W)
    for(let k=0;k<=6;k++){const g=k/6*tau;m.v(...move(e,u,Math.cos(g)*S,k2,Math.sin(g)*S,n,S*.2),...n,white[0],white[1],...hue,W);if(k)m.i.push(c,c+k,c+k+1)}
  }
})
// --- vegetables, one box each (.58 x .46), foot at the soil --------------------------------------------------------------------
const green=[.115,.215,.05],pale=[.40,.47,.27]
export const veg=k=>keep('veg'+k,300+k.length*7+k.charCodeAt(0),(m,r,R)=>({
  choy(){for(let i=0;i<5;i++){const X=[-.18,0,.18,-.09,.1][i],Z=[-.1,-.11,-.09,.1,.11][i],s=R(.8,1.1);for(let j=0;j<8;j++){
    const a=j*2.4+i,d=around(a,lerp(1.35,.55,j/8)),b=move([X,0,Z],d,.075*s),c=dye(cell.oneBroad,green.map(v=>v*R(.8,1.25)));m.stem([[X+Math.cos(a)*.008,-.01,Z+Math.sin(a)*.008,.011],[...b,.007]],pale,j%8+.004)
    m.blade(cell.oneBroad,move(b,d,-.012),d,face(d,mixv(up,1,around(a,0),-.8)),.15*s,.092*s,{seg:3,foot:true,bend:R(.4,.9),fold:.16,wave:.14,rgb:c,w0:j%8+.004,w1:j%8+.02})}}},
  lettuce(){for(let i=0;i<4;i++){const X=[-.15,.15,-.14,.15][i],Z=[-.11,-.1,.11,.11][i],red=i%2;for(let j=0;j<13;j++){
    const a=j*2.4+i,d=around(a,lerp(1.3,.18,j/13)),s=lerp(.09,.15,j/13),c=dye(cell.onePothos,(red?[.24,.10,.055]:[.23,.33,.07]).map(v=>v*R(.8,1.2)));m.blade(cell.onePothos,[X,.01,Z],d,face(d,mixv(up,1,around(a,0),-.6)),s,s*.95,{seg:3,foot:true,bend:-.5,fold:.1,wave:.3,rgb:c,w0:j%8+.002,w1:j%8+.008})}}},
  onion(){for(let i=0;i<20;i++){const X=-.24+(i%7)*.08,Z=[-.12,.01,.13][i/7|0]+R(-.01,.01);for(let j=0;j<4;j++){
    const a=R(0,tau),h=R(.24,.40),l=R(.03,.12),k=R(.8,1.2),w=i%8;m.stem([[X,-.01,Z,.006],[X+Math.cos(a)*l*.25,h*.55,Z+Math.sin(a)*l*.25,.0055],[X+Math.cos(a)*l,h,Z+Math.sin(a)*l,.0012]],t=>t<.25?[.55,.58,.42]:[.10*k,.22*k,.085*k],t=>w+.035*t*t)}}},
  yam(){for(let i=0;i<7;i++){const a=i/7*tau+R(-.3,.3),L=R(.34,.58),w=t=>i+.03*t,at=t=>[Math.cos(a)*L*t,.10*Math.sin(Math.min(1,t*1.7)*2.2)-Math.max(0,t-.6)*.42,Math.sin(a)*L*t*.85];m.stem([0,.3,.6,.8,1].map(t=>[...at(t),.0035]),[.20,.13,.10],w)
    for(let j=0;j<8;j++){const t=.1+j*.12,g=a+(j%2?1.2:-1.2),p=at(t),e=move(p,around(g,.7),.055),d=around(g,-.1),c=dye(cell.onePothos,green.map(v=>v*R(.75,1.3)));m.stem([[...p,.0018],[...e,.0014]],[.18,.22,.08],w(t));m.blade(cell.onePothos,e,d,face(d,up),R(.075,.11),R(.07,.095),{foot:true,seg:3,bend:.6,fold:.2,rgb:c,w0:w(t),w1:w(t)+.012,ao:.8})}}},
  tomato(){for(const X of[-.15,.15]){const H=R(.95,1.15),b=X>0?.04:-.03;m.stem([[X,-.02,b,.009],[X*.8,H+.18,b,.007]],[.33,.26,.13],0,5);m.stem([[X+.03,0,b,.006],[X-.02,H*.35,b+.03,.005],[X+.02,H*.7,b-.02,.004],[X,H,b,.002]],[.14,.20,.07],t=>1+.02*t,4)
    for(let j=0;j<11;j++){const t=.12+j*.082,a=j*2.4+X*9,p=[X,H*t,b],d=around(a,.25),l=R(.15,.22)*(1.1-t*.4),w=j%8+.012+.03*t,c=dye(cell.oneBroad,green.map(v=>v*R(.7,1.15))),e=move(p,d,l,up,-l*.25);m.stem([[...p,.003],[...e,.0015]],[.15,.21,.07],w)
      for(let k=0;k<5;k++){const s=(k+1)/5,o=k===4?0:(k%2?1:-1),q=mixv(d,.7,[-Math.sin(a),0,Math.cos(a)],o,up,-.25);m.blade(cell.oneBroad,[lerp(p[0],e[0],s),lerp(p[1],e[1],s),lerp(p[2],e[2],s)],q,face(q,up),.085,.045,{seg:1,bend:.5,rgb:c,w0:w,w1:w+.01})}
      if(j%3===1)for(let k=0;k<3;k++)fruit(m,p[0]+Math.cos(a+1.4)*(.045+k*.012),p[1]-.03-k*.035,p[2]+Math.sin(a+1.4)*.05,R(.019,.026),r()<.7?[.72,.055,.02]:[.40,.42,.09],w)}}},
  chilli(){for(const X of[-.14,.14]){const stem=[.13,.17,.06];m.stem([[X,-.01,0,.006],[X,.2,0,.005]],stem,0,4);for(let i=0;i<9;i++){
    const a=i*2.4,d=around(a,R(.4,1)),L=R(.14,.24),p=[X,.14+i*.012,0],e=move(p,d,L),w=i%8+.018;m.stem([[...p,.003],[...e,.0016]],stem,w)
    for(let k=0;k<4;k++){const q=around(a+k*1.9,-.05),c=dye(cell.oneTea,green.map(v=>v*R(.7,1.15)));m.blade(cell.oneTea,move(p,d,L*(.35+k*.2)),q,face(q,up),.075,.032,{seg:1,bend:.6,rgb:c,w0:w,w1:w+.006})}
    if(i%2)for(let k=0;k<2;k++){const x=move(p,d,L*(.6+k*.3));m.stem([[...x,.0045],[x[0]+.004,x[1]-.028,x[2],.005],[x[0]+.01,x[1]-.062,x[2]+.004,.0008]],r()<.75?[.74,.045,.018]:[.10,.24,.04],w,4)}}}},
  // 2126, watered: sunflowers, and squash that runs over the rims.
  sun(){for(let i=0;i<2;i++){const X=i?.14:-.13,Z=R(-.08,.08),H=R(1.15,1.75),a=R(-.6,.6)-.75,lean=.12,e=[X+Math.cos(a)*lean,H,Z+Math.sin(a)*lean],w=t=>i*3+.05*t*t;m.stem([[X,-.02,Z,.014],[X,H*.5,Z,.011],[X,H*.93,Z,.009],[...e,.008]],[.16,.24,.07],w,5)
    for(let j=0;j<11;j++){const t=.14+j*.075,g=j*2.4,s=lerp(.24,.13,t)*R(.85,1.15),p=[X,H*t,Z],q=move(p,around(g,.45),s*.6),d=around(g,-.25);m.stem([[...p,.005],[...q,.0035]],[.17,.25,.07],w(t));m.blade(cell.onePothos,q,d,face(d,up),s,s*.84,{foot:true,seg:4,bend:.7,fold:.16,wave:.08,rgb:dye(cell.onePothos,[.10,.19,.045].map(v=>v*R(.8,1.25))),w0:w(t),w1:w(t)+.012,ao:.8})}
    const N=mixv(around(a,.12),1,[.62,.2,-.7],.8);bloom(m,e,N,21,.125,.036,[.88,.38,.010],[.20,.10,.03],w(1),{lift:.12,disc:.52,cup:.2,bend:.3});bloom(m,move(e,N,-.006),N,17,.118,.036,[.76,.27,.008],[.2,.1,.03],w(1),{lift:-.05,disc:.4});seeds(m,move(e,N,.010),N,.066,w(1))
    for(let k=0;k<9;k++){const g=k/9*tau,u=face(N,up),d=mixv(u,Math.cos(g),cross(N,u),Math.sin(g),N,-.25);m.petal(move(e,N,-.014),d,face(d,mixv(N,-1,d,.1)),.075,.03,[.10,.18,.04],w(1))}}},
  squash(){for(let i=0;i<6;i++){const a=i/6*tau+R(-.3,.3),L=R(.45,.95),at=t=>[Math.cos(a)*L*t,.13*Math.sin(Math.min(1,t*1.6)*2.4)-Math.max(0,t-.45)*.75*L,Math.sin(a)*L*t],w=t=>i+.02*t;m.stem([0,.25,.5,.75,1].map(t=>[...at(t),.0065*(1.1-t*.6)]),[.18,.26,.08],w,4)
    for(let j=0;j<6;j++){const t=.1+j*.17,g=a+(j%2?1:-1),p=at(t),q=move(p,around(g,1),R(.09,.2)),d=around(g,.02),s=R(.17,.27)*(1.1-t*.35);m.stem([[...p,.004],[...q,.003]],[.2,.28,.09],w(t));m.blade(cell.onePothos,q,d,face(d,up),s,s*1.02,{foot:true,seg:4,bend:.6,fold:.12,wave:.16,rgb:dye(cell.onePothos,[.11,.20,.05].map(v=>v*R(.8,1.3))),w0:w(t),w1:w(t)+.012,ao:.8})
      if(j%3===1)bloom(m,move(p,up,.10),mixv(up,1,around(g,0),.6),5,.075,.055,[1,.55,.03],[.95,.5,.02],w(t),{lift:.6,cup:.5,disc:.14})}}
    fruit(m,.2,.05,.12,.10,[.62,.24,.03],0,.72);fruit(m,-.16,.045,-.08,.085,[.24,.30,.07],0,.75)}
})[k]())
