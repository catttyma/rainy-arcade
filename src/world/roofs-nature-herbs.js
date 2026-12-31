// Plants that only these roofs have: vegetables of the foam boxes (2026), wild flowers of the meadow and the garden gone wild (2126).
import {random} from '../kit.js'
import {cell,cellUV,lerp,tau,white} from './nature-parts.js'
import {model} from './roofs-carved.js'
import {Herb,cross,dye,look,face,mixv,move} from './plants-herb.js'

const made=new Map(),keep=(k,seed,f)=>{if(!made.has(k)){const m=new Herb(),r=random(seed);f(m,r,(a,b)=>a+(b-a)*r());made.set(k,m.geometry())}return made.get(k)}
const up=[0,1,0],around=(a,e)=>[Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e)]
// A plant modelled in Blender set into the box; w(height, reach) is how far it sways.
const grown=(m,name,x,y,z,ry,s,w,hue=[1,1,1])=>{const a=model(name).attributes,P=a.position.array,N=a.normal.array,C=a.tint.array,D=a.shade.array,I=model(name).index.array,o=m.count,c=Math.cos(ry),e=Math.sin(ry);for(let i=0;i<D.length;i++){const q=i*3,X=P[q],Y=P[q+1],Z=P[q+2],k=N[q],l=N[q+2];m.v(x+(X*c+Z*e)*s,y+Y*s,z+(Z*c-X*e)*s,k*c+l*e,N[q+1],l*c-k*e,white[0],white[1],...[0,1,2].map(j=>C[q+j]*D[i]*hue[j]),w(Y,Math.hypot(X,Z)))}for(const i of I)m.i.push(i+o)}
// Bent leaf skin: points, cell uv, colours; normals come from the faces, `up` is the side that shall be the upper one.
function skin(m,P,U,C,F,up,w){
  const N=P.map(()=>[0,0,0]);let s=0;for(const [a,b,c] of F){const u=P[b].map((v,i)=>v-P[a][i]),v=P[c].map((q,i)=>q-P[a][i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];s+=n[0]*up[0]+n[1]*up[1]+n[2]*up[2];for(const i of[a,b,c])for(let q=0;q<3;q++)N[i][q]+=n[q]}
  const o=m.count,g=s<0?-1:1;P.forEach((p,i)=>{const n=N[i],l=(Math.hypot(...n)||1)*g;m.v(...p,n[0]/l,n[1]/l,n[2]/l,...U[i],...C[i],w(p))});for(const [a,b,c] of F)g<0?m.i.push(o+a,o+c,o+b):m.i.push(o+a,o+b,o+c)
}
const strip=(rows,cols)=>{const F=[];for(let j=0;j<rows-1;j++)for(let i=0;i<cols-1;i++){const a=j*cols+i;F.push([a,a+1,a+cols+1],[a,a+cols+1,a+cols])}return F}
const own=(a,b)=>{const x=Math.sin(a*12.99+b*78.2)*43758.5;return x-Math.floor(x)}
// Pak choi: thick pale stalks that clasp each other at the foot, round spoon blades with the veins of the leaf picture, taken from
// inside its outline, so that the edge is the smooth one of the skin.
function pakchoi(m,X,Z,turn,s,seed,far){
  const n=far?8:9,wide=look(cell.oneBroad).wide*.5,E=far?[-1,0,1]:[-1,-.55,0,.55,1],T=far?[[0,.42],[.34,1],[.72,.93],[1,.36]]:[[0,.40],[.13,.76],[.33,.99],[.57,1],[.78,.83],[.92,.54],[1,.20]],sr=far?[0,1]:[0,.45,1]
  for(let j=0;j<n;j++){
    const k=j/(n-1),a=turn+j*2.39996,o=[Math.cos(a),0,Math.sin(a)],r=[-Math.sin(a),0,Math.cos(a)],q=own(seed,j),lean=lerp(.98,.12,k**.85)*lerp(.9,1.1,q),H=lerp(.082,.074,k)*s,L=lerp(.108,.074,k)*lerp(.92,1.08,own(j,seed+3))*s,W=L*.47,sway=p=>j%8+.004+.10*Math.max(0,p[1])*Math.hypot(p[0]-X,p[2]-Z)
    // Walks along the leaf: angle from upright grows from foot to tip.
    let x=lerp(.015,.004,k)*s,y=-.006,last=0;const at=(len,phi)=>{x+=Math.sin(phi)*len;y+=Math.cos(phi)*len},put=(e,h,wd,phi)=>[X+o[0]*(x-h*Math.cos(phi))+r[0]*e*wd,y+h*Math.sin(phi),Z+o[2]*(x-h*Math.cos(phi))+r[2]*e*wd],inner=phi=>[-o[0]*Math.cos(phi),Math.sin(phi),-o[2]*Math.cos(phi)]
    let P=[],U=[],C=[];for(const t of sr){const phi=lean*(.35+.6*t);at(H*(t-last),phi);last=t;const w=lerp(.0225,.0125,t**.7)*s;for(const e of E){P.push(put(e,(e*e-.6)*w*.55,w,phi));U.push(white);const l=lerp(.62,1.04,t)*(e?1:1.08);C.push([lerp(.50,.40,t)*l,lerp(.59,.56,t)*l,lerp(.40,.24,t)*l])}}
    skin(m,P,U,C,strip(sr.length,E.length),inner(lean*.7),sway)
    P=[];U=[];C=[];last=0;const c=dye(cell.oneBroad,[.105,.225,.045].map((v,i)=>v*lerp(.86,1.16,q)*(1+(1-i)*.10*k))),M=[];
    for(const [t,w] of T){const phi=lean+t*t*lerp(1.0,.35,k)+.10*t;at(L*(t-last),phi);last=t;for(const e of E){const h=W*(.26*e*e*(1-t*.6)+(e?.085*Math.sin(t*10+e*2.2+seed+j*2)*Math.abs(e):0));P.push(put(e,h,W*w,phi));U.push(cellUV(cell.oneBroad,.5+wide*.66*w*e,.14+.56*t));const l=lerp(.80,1.08,t)*(1-.06*Math.abs(e));C.push(c.map(v=>v*l))}
      if(!far&&t<.95){const w=lerp(.0034,.0008,t)*s;M.push(put(-1,.0010,w,phi),put(0,.0022,w,phi),put(1,.0010,w,phi))}}
    skin(m,P,U,C,strip(T.length,E.length),inner(lean+.3),sway)
    if(M.length)skin(m,M,M.map(()=>white),M.map((_,i)=>{const t=i/M.length;return[lerp(.42,.22,t),lerp(.48,.36,t),lerp(.24,.10,t)]}),strip(M.length/3,3),inner(lean+.3),sway)
  }
}
// Lettuce: a loose rosette, each leaf a round fan whose margin runs in soft frills. Every other one is red.
function salad(m,X,Z,turn,s,seed,far){
  const n=far?8:11,red=seed%2,K=far?8:16,rings=far?[.55,1]:[.42,.78,1],waves=far?2:4
  for(let j=0;j<n;j++){
    const k=j/(n-1),a=turn+j*2.39996,o=[Math.cos(a),0,Math.sin(a)],r=[-Math.sin(a),0,Math.cos(a)],phi=lerp(1.28,.16,k**.8),L=lerp(.112,.074,k)*lerp(.93,1.07,own(seed,j))*s,W=L*lerp(.56,.60,k),d=[o[0]*Math.sin(phi),Math.cos(phi),o[2]*Math.sin(phi)],u=[-o[0]*Math.cos(phi),Math.sin(phi),-o[2]*Math.cos(phi)],b=[X+o[0]*.006,.002,Z+o[2]*.006]
    const P=[b],U=[cellUV(cell.oneBroad,.5,.1)],base=(red?[.215,.070,.045]:[.20,.33,.065]).map(v=>v*lerp(.88,1.14,own(j,seed))),C=[dye(cell.oneBroad,[.36,.42,.20])],F=[]
    rings.forEach((g,q)=>{for(let i=0;i<=K;i++){const f=(i/K*2-1)*2.62,ph=f*waves/2.62*Math.PI+j,fr=g*g,mx=W*Math.sin(f)*(1+.03*Math.sin(ph))*g,my=L*(.54+.46*Math.cos(f))*(1+.025*Math.cos(ph))*g,h=L*(.30*(my/L)**2+.34*(mx/W)**2*.5)*lerp(.8,1.2,k)+(far?.03:.055)*L*fr*fr*Math.sin(ph)
      P.push(b.map((v,c)=>v+d[c]*my+r[c]*mx+u[c]*h));U.push(cellUV(cell.oneBroad,.5+look(cell.oneBroad).wide*.29*mx/W,.12+.56*my/L));const l=lerp(.72,1.1,g)*(1+.10*fr*Math.sin(ph+.6));C.push(dye(cell.oneBroad,base.map((v,c)=>lerp(red?[.26,.24,.10][c]:[.32,.40,.17][c],v,Math.min(1,g*1.15))*l)))
      if(i){const A=1+q*(K+1)+i;q?F.push([A-K-2,A-1,A],[A-K-2,A,A-K-1]):F.push([0,A-1,A])}}})
    skin(m,P,U,C,F,u,p=>j%8+.002+.05*Math.max(0,p[1]))
  }
}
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
export const veg=(k,far=false)=>keep('veg'+k+(far?'/far':''),300+k.length*7+k.charCodeAt(0),(m,r,R)=>({
  choy(far){for(let i=0;i<5;i++)pakchoi(m,[-.17,.01,.18,-.09,.1][i],[-.1,-.11,-.09,.1,.11][i],i*1.9,R(.92,1.12),i,far)},
  lettuce(far){for(let i=0;i<4;i++)salad(m,[-.15,.15,-.14,.15][i],[-.11,-.1,.11,.11][i],i*2.1,R(.95,1.12),i,far)},
  onion(){for(let i=0;i<20;i++){const X=-.24+(i%7)*.08,Z=[-.12,.01,.13][i/7|0]+R(-.01,.01);for(let j=0;j<4;j++){
    const a=R(0,tau),h=R(.24,.40),l=R(.03,.12),k=R(.8,1.2),w=i%8;m.stem([[X,-.01,Z,.006],[X+Math.cos(a)*l*.25,h*.55,Z+Math.sin(a)*l*.25,.0055],[X+Math.cos(a)*l,h,Z+Math.sin(a)*l,.0012]],t=>t<.25?[.55,.58,.42]:[.10*k,.22*k,.085*k],t=>w+.035*t*t)}}},
  yam(){for(let i=0;i<7;i++){const a=i/7*tau+R(-.3,.3),L=R(.34,.58),w=t=>i+.03*t,at=t=>[Math.cos(a)*L*t,.10*Math.sin(Math.min(1,t*1.7)*2.2)-Math.max(0,t-.6)*.42,Math.sin(a)*L*t*.85];m.stem([0,.3,.6,.8,1].map(t=>[...at(t),.0035]),[.20,.13,.10],w)
    for(let j=0;j<8;j++){const t=.1+j*.12,g=a+(j%2?1.2:-1.2),p=at(t),e=move(p,around(g,.7),.055),d=around(g,-.1),c=dye(cell.onePothos,green.map(v=>v*R(.75,1.3)));m.stem([[...p,.0018],[...e,.0014]],[.18,.22,.08],w(t));m.blade(cell.onePothos,e,d,face(d,up),R(.075,.11),R(.07,.095),{foot:true,seg:3,bend:.6,fold:.2,rgb:c,w0:w(t),w1:w(t)+.012,ao:.8})}}},
  tomato(far){for(const X of[-.15,.15]){const H=R(.95,1.15),b=X>0?.04:-.03;m.stem([[X,-.02,b,.009],[X*.8,H+.18,b,.007]],[.33,.26,.13],0,5);m.stem([[X+.03,0,b,.006],[X-.02,H*.35,b+.03,.005],[X+.02,H*.7,b-.02,.004],[X,H,b,.002]],[.14,.20,.07],t=>1+.02*t,4)
    for(let j=0;j<11;j++){const t=.12+j*.082,a=j*2.4+X*9,p=[X,H*t,b],d=around(a,.25),l=R(.15,.22)*(1.1-t*.4),w=j%8+.012+.03*t,c=dye(cell.oneBroad,green.map(v=>v*R(.7,1.15))),e=move(p,d,l,up,-l*.25);m.stem([[...p,.003],[...e,.0015]],[.15,.21,.07],w)
      for(let k=0;k<5;k++){const s=(k+1)/5,o=k===4?0:(k%2?1:-1),q=mixv(d,.7,[-Math.sin(a),0,Math.cos(a)],o,up,-.25);m.blade(cell.oneBroad,[lerp(p[0],e[0],s),lerp(p[1],e[1],s),lerp(p[2],e[2],s)],q,face(q,up),.085,.045,{seg:1,bend:.5,rgb:c,w0:w,w1:w+.01})}
      if(j%3===1)grown(m,far?'truss-far':'truss',p[0],p[1]+.01,p[2],a+1.4,R(.95,1.15),(h,q)=>w+.03*q)}}},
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
    grown(m,'squash',.2,-.01,.12,.4,1.05,()=>0);grown(m,'squash',-.16,-.01,-.08,2.2,.88,()=>0,[.55,1.3,1.4])}
})[k](far))
