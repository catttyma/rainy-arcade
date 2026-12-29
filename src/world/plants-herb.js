// Near forms of the small plants: stems, petioles and single leaves in the arrangement of the species. Each replays the dice of
// its light form (nature-plants.js, tea-nature-parts.js), so that both have the same fronds, heights and outline.
import {random} from '../kit.js'
import {Mesher,atlas,cell,cellUV,clip,lerp,tau,white} from './nature-parts.js'
import {curve} from './nature-tree.js'

// Mean colour (linear) and outline width of an atlas cell, measured once: near leaves keep the tone of the cards whatever is painted there.
let cells
export function look(id){
  if(!cells){cells=[];const n=48,c=document.createElement('canvas');c.width=n*4;c.height=n*6;const g=c.getContext('2d');g.imageSmoothingQuality='medium';g.drawImage(atlas().image,0,0,c.width,c.height)
    const d=g.getImageData(0,0,c.width,c.height).data
    for(let i=0;i<24;i++){const s=[0,0,0];let k=0,w=0;for(let y=0;y<n;y++){let a=n,b=-1;for(let x=0;x<n;x++){const o=(((i>>2)*n+y)*n*4+i%4*n+x)*4;if(d[o+3]<120)continue;a=Math.min(a,x);b=x;k++;for(let j=0;j<3;j++)s[j]+=(d[o+j]/255)**2.2}w=Math.max(w,(b-a+1)/n)}
      cells.push({rgb:s.map(v=>Math.max(.004,v/Math.max(1,k))),wide:clip(w,.12,1)})}}
  return cells[id]
}
// Tint that shows colour c (linear) on cell id.
export const dye=(id,c)=>{const q=look(id).rgb;return[c[0]/q[0],c[1]/q[1],c[2]/q[2]]}
export const mean=(id,rgb=[1,1,1],k=1)=>look(id).rgb.map((v,i)=>v*rgb[i]*k)

const norm=(a,b,c)=>{const l=Math.hypot(a,b,c)||1;return[a/l,b/l,c/l]}
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export const mixv=(...q)=>{const o=[0,0,0];for(let i=0;i<q.length;i+=2)for(let j=0;j<3;j++)o[j]+=q[i][j]*q[i+1];return norm(...o)}
export const move=(p,...q)=>{const o=[p[0],p[1],p[2]];for(let i=0;i<q.length;i+=2)for(let j=0;j<3;j++)o[j]+=q[i][j]*q[i+1];return o}
// Upper side of a leaf that points along d and would like to face u.
export const face=(d,u)=>{const k=d[0]*u[0]+d[1]*u[1]+d[2]*u[2];return norm(u[0]-d[0]*k,u[1]-d[1]*k,u[2]-d[2]*k)}

// The centre line that Mesher.leaf takes, as n steps of {p,f forward,u upper side,r right}. seg: steps of the light form.
export function axis(x,y,z,yaw,pitch,len,bend,roll=0,seg=5,n=seg){
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cr=Math.cos(roll),sr=Math.sin(roll),out=[];let px=x,py=y,pz=z
  for(let j=0;j<=n;j++){
    if(j){const q=pitch-bend*((j-.5)/n-.5/seg);px+=Math.cos(q)*cy*len/n;py+=Math.sin(q)*len/n;pz+=Math.cos(q)*sy*len/n}
    const q=pitch-bend*(j/n-.5/seg),f=[Math.cos(q)*cy,Math.sin(q),Math.cos(q)*sy],ux=-Math.sin(q)*cy,uy=Math.cos(q),uz=-Math.sin(q)*sy
    out.push({p:[px,py,pz],f,u:[ux*cr+sy*sr,uy*cr,uz*cr-cy*sr],r:[-sy*cr+ux*sr,uy*sr,cy*cr+uz*sr]})}
  return out
}
export function along(ax,t){const g=clip(t)*(ax.length-1),i=Math.min(ax.length-2,g|0),k=g-i,a=ax[i],b=ax[i+1],o={};for(const q of['p','f','u','r'])o[q]=a[q].map((v,j)=>lerp(v,b[q][j],k));return o}

export class Herb extends Mesher{
  // Thin round stem through [x,y,z,radius]; sway w is one weight or a function of t. Whole part of the weight = its rhythm.
  stem(path,c,w,sides=3){this.tube(path,sides,typeof w==='function'?t=>[...(c.call?c(t):c),w(t)]:t=>[...(c.call?c(t):c),w],{flute:0,solid:true})}
  // Flat fine twig, two triangles, for parts that leaves hide.
  sprig(a,b,n,w0,w1,c,w){const d=mixv(b,1,a,-1),r=cross(d,n),o=this.count;for(const [p,k] of[[a,w0],[b,w1]])for(const e of[-1,1])this.v(p[0]+r[0]*k*e,p[1]+r[1]*k*e,p[2]+r[2]*k*e,...n,white[0],white[1],...c,w);this.i.push(o,o+1,o+2,o+1,o+3,o+2)}
  // One leaf from p along d, upper side n, visible width W, on atlas cell id; its corners follow the painted outline.
  // seg 0: two triangles, 1: four, both folded at a straight midrib; 2: eight, curved as well; more: even rows. foot: broad from the
  // stem on, as a pinna or a heart. w0,w1: sway at foot and tip.
  blade(id,p,d,n,L,W,{bend=.4,fold=.22,seg=2,rgb,w0=0,w1=w0,ao=.8,foot=false,curl=0,wave=0}={}){
    const wide=look(id).wide,h=Math.min(.5,wide*.52),hw=h*W/wide,r=cross(d,n),o=this.count
    const put=(x,y,z,N,e,k,v,s,w)=>{const c=cellUV(id,.5+h*e,v),a=N[0]-r[0]*e*k,b=N[1]-r[1]*e*k,g=N[2]-r[2]*e*k,m=Math.hypot(a,b,g);this.v(x,y,z,a/m,b/m,g/m,c[0],c[1],rgb[0]*s,rgb[1]*s,rgb[2]*s,w)}
    if(seg<2){
      const at=(t,e)=>{const q=bend*.5*t*t*L-(e?fold*hw:0),g=e*hw,l=t*L,a=bend*(t-.5)*.7;put(p[0]+d[0]*l+r[0]*g-n[0]*q,p[1]+d[1]*l+r[1]*g-n[1]*q,p[2]+d[2]*l+r[2]*g-n[2]*q,[n[0]+d[0]*a,n[1]+d[1]*a,n[2]+d[2]*a],e,fold*1.5,t,lerp(ao,1.08,t),lerp(w0,w1,t*t))}
      const rows=seg?foot?[.02,.6]:[.24,.7]:[foot?.3:.45],k=rows.length;at(0,0);for(const t of rows){at(t,-1);at(t,1)}at(1,0)
      const T=o+k*2+1;if(k>1)this.i.push(o,o+2,o+4,o,o+3,o+1);this.i.push(o,o+k*2,T,o,T,o+k*2-1);return}
    const rows=seg===2?foot?[0,.38,1]:[0,.25,.68,1]:Array.from({length:seg+1},(_,j)=>j/seg),end=rows.length-1;let x=p[0],y=p[1],z=p[2],last=-1
    for(let j=0;j<=end;j++){
      const t=rows[j],q=bend*t,c=Math.cos(q),s=Math.sin(q),D=[d[0]*c-n[0]*s,d[1]*c-n[1]*s,d[2]*c-n[2]*s],N=[n[0]*c+d[0]*s,n[1]*c+d[1]*s,n[2]*c+d[2]*s]
      if(j){const g=L*(t-rows[j-1]),a=bend*(t+rows[j-1])/2,ca=Math.cos(a)*g,sa=Math.sin(a)*g;x+=d[0]*ca-n[0]*sa;y+=d[1]*ca-n[1]*sa;z+=d[2]*ca-n[2]*sa}
      const S=lerp(ao,1.08,t),w=lerp(w0,w1,t*t),a=this.count
      if(j===end||!j&&!foot){put(x,y,z,N,0,0,t,S,w);if(j)this.i.push(last,last+1,a,last+1,last+2,a);last=a;continue}
      const f=fold+curl*t
      for(const e of[-1,0,1]){const k=e?f*hw+wave*hw*Math.sin(t*11+e*2+L*90):0,g=hw*e*(f>.6?.8:1);put(x+r[0]*g+N[0]*k,y+r[1]*g+N[1]*k,z+r[2]*g+N[2]*k,N,e,f*1.5,t,S*(e?1:.93),w)}
      if(j===1&&!foot)this.i.push(last,a+2,a+1,last,a+1,a);else if(j)for(let k=0;k<2;k++)this.i.push(last+k,last+k+1,a+k,last+k+1,a+k+1,a+k)
      last=a}
  }
  // Petal or bract with its true outline in one colour: ovate, four triangles, cupped.
  petal(p,d,n,L,W,c,w,{cup=.25,bend=.3,dim=.8}={}){
    const r=cross(d,n),o=this.count,P=[[0,0,0],[.38,-1,1],[.38,1,1],[.76,-.72,.9],[.76,.72,.9],[1,0,1]]
    for(const [t,e,s] of P){const y=(Math.abs(e)*cup*W*.5)-bend*t*t*L*.5,a=n[0]-r[0]*e*cup+d[0]*bend*t,b=n[1]-r[1]*e*cup+d[1]*bend*t,g=n[2]-r[2]*e*cup+d[2]*bend*t,m=Math.hypot(a,b,g),k=lerp(dim,1,s)
      this.v(p[0]+d[0]*L*t+r[0]*e*W*.5+n[0]*y,p[1]+d[1]*L*t+r[1]*e*W*.5+n[1]*y,p[2]+d[2]*L*t+r[2]*e*W*.5+n[2]*y,a/m,b/m,g/m,white[0],white[1],c[0]*k,c[1]*k,c[2]*k,w)}
    this.i.push(o,o+2,o+1,o+1,o+2,o+4,o+1,o+4,o+3,o+3,o+4,o+5)
  }
  // Undo a stretch of the instance: built in metres, stored so that a height of h comes out undistorted.
  squash(h){if(h!==1)for(let i=1;i<this.p.length;i+=3){this.p[i]/=h;const a=this.n[i-1],b=this.n[i]*h,c=this.n[i+1],l=Math.hypot(a,b,c);this.n[i-1]=a/l;this.n[i]=b/l;this.n[i+1]=c/l}}
}

// Pinnate frond on an axis: stalk, alternating pinnae that lean to the tip and droop, a few lost or brown. bare: length of the naked stalk.
function pinnate(m,q,ax,{id,pairs,L,wid,rgb,s1,sway=t=>s1*t*t,rad=.006,wood=[.17,.15,.05],bare=.09,lift=.12,age=.06}){
  const own=m.leaves++%8,n=ax.length-1,G=lerp(bare,.98,1/pairs)-bare
  m.stem(ax.map((a,i)=>[...a.p,rad*(1-.82*i/n)]),t=>wood.map(v=>v*lerp(.55,1.15,t)),t=>own+sway(t))
  for(let i=0;i<pairs;i++)for(const e of[-1,1]){
    if(q()<age*.5)continue
    const t=bare+G*(i+.5+e*.2),a=along(ax,t),k=Math.pow(Math.sin(Math.PI*Math.min(1,.2+t*.8)),.8)*(1-t*.25),l=wid*.5*(k*.98+.03)*lerp(.92,1.06,q()),g=.34+t*.5+(q()-.5)*.14,w=own+sway(t),old=q()<age
    const d=mixv(a.r,e*Math.cos(g),a.f,Math.sin(g),a.u,lift-.1*q()),u=face(d,mixv(a.u,1,a.r,-e*.22,a.f,(q()-.5)*.3)),s=lerp(.62,1.1,t)*lerp(.86,1.14,q())
    m.blade(id,a.p,d,u,l,Math.min(l*.42,G*L*1.12),{bend:.35+q()*.45,fold:.12,seg:i<pairs*.68?1:0,foot:true,rgb:old?[rgb[0]*2.3,rgb[1]*1.05,rgb[2]*.7]:rgb.map(v=>v*s),w0:w,w1:w+.012*l/.2,ao:.82})}
  const e=along(ax,.955),w=own+sway(1);m.blade(id,e.p,e.f,e.u,L*.075,L*.035,{seg:0,foot:true,rgb,w0:w,w1:w})
}
// Young frond still rolled up: hairy stalk with a coil at the top.
function crozier(m,x,z,a,h,s0,rad,c,n=12){const p=[];for(let k=0;k<=n;k++){const t=k/n,q=t*9.5,s=s0*Math.pow(1-t,.8),o=.4*h*Math.min(1,t*2);p.push([x+Math.cos(a)*(o*.35+s*Math.sin(q)),t<.4?t*h*2.2:h*.88+s*Math.cos(q)*1.1,z+Math.sin(a)*(o*.35+s*Math.sin(q)),rad*(1-t*.55)])}m.stem(p,t=>c.map(v=>v*lerp(.7,1.25,t)),t=>.012*t)}

const near={
  // Ground fern of walls and banks (Christella): tufted fronds, simply pinnate, the pinnae themselves lobed.
  fern(m,r,R,v,q){for(let i=0;i<11;i++){const a=i*2.4+R(-.3,.3),L=R(.55,.95),k=R(.8,1.2),pitch=R(.65,1.25),bend=R(1.1,1.8),roll=R(-.3,.3)
      pinnate(m,q,axis(0,.02,0,a,pitch,L,bend,roll,5,4),{id:cell.oneFern,pairs:16,L,wid:L*.44,rgb:dye(cell.oneFern,mean(cell.fern,[k,k*1.05,k*.8])),s1:.05,age:v===1?.12:.04})}
    for(let i=0;i<2;i++)crozier(m,.02*i,.03,i*2.6+v,.17+.07*i,.028,.0045,[.24,.24,.09],9)},
  // Bird's-nest fern (Asplenium): straps in a funnel with a raised dark midrib and wavy edges, old brown ones hanging below.
  nest(m,r,R,v,q){for(let i=0;i<15;i++){const a=i*2.4,L=R(.65,1.05),k=R(.85,1.25),pitch=lerp(1.35,.6,i/15)+R(-.1,.1),bend=R(.7,1.3),roll=R(-.15,.15);strap(m,q,axis(Math.cos(a)*.04,0,Math.sin(a)*.04,a,pitch,L,bend,roll,5,11),L*.24,mean(cell.strap,[k*1.05,k*1.15,k*.8]),.03)}
    for(let i=0;i<4;i++){const a=i*1.65+q();strap(m,q,axis(Math.cos(a)*.05,-.02,Math.sin(a)*.05,a,-.25-q()*.5,.3+q()*.2,1.1,q()-.5,5,5),.10,[.17,.095,.04],.012)}
    m.tube([[0,-.16,0,.02],[0,-.05,0,.085],[0,.03,0,.075],[0,.05,0,.02]],7,(t,w)=>[.11+.04*Math.sin(w*3),.075,.045,0],{solid:true})},
  crown(m,r,R,v,q){for(let i=0;i<15;i++){const a=i*2.4+R(-.12,.12),L=R(1.7,2.35),k=R(.8,1.2),up=lerp(1.2,.15,i/15),bend=lerp(1.15,1.5,i/15),roll=R(-.2,.2);treeFrond(m,q,axis(0,0,0,a,up,L,bend,roll,8,5),L,mean(cell.fern,[k,k*1.08,k*.8]),.11)}
    for(let i=0;i<4;i++)crozier(m,Math.cos(i*1.7)*.04,Math.sin(i*1.7)*.04,i*1.7,.5,.09,.016,[.26,.17,.055],10)},
  // Young shrub: a few woody stems from the ground that branch, leaves alternating on the twigs.
  shrub(m,r,R,v,q){for(let i=0;i<17;i++){const a=i*2.4,p=R(.3,1.4),h=R(.02,.3),L=R(.4,.62),W=R(.4,.56),bend=R(.2,.8);R(-.8,.8)
      const own=m.leaves++%8,x=Math.cos(a),z=Math.sin(a),ax=axis(x*.05,h,z*.05,a,p,L*.8,bend,0,2,3),w=t=>own+.04*t*t,c=dye(cell.oneBanyan,mean(i%2?cell.banyan:cell.banyan2)),leaf=(p,d,u,t,s)=>{const k=lerp(.6,1.1,t)*lerp(.8,1.2,q()),y=q()<.07;m.blade(cell.oneBanyan,p,d,face(d,u),s,s*.5,{seg:q()<.55?1:0,bend:.2+q()*.4,fold:.25,rgb:y?[c[0]*k*2.2,c[1]*k*1.3,c[2]*k]:c.map(v=>v*k),w0:w(t),w1:w(t)+.004})}
      m.stem([[x*.02,-.03,z*.02,.0075],...ax.map((e,j)=>[...e.p,lerp(.006,.0022,j/3)])],t=>[lerp(.10,.13,t),lerp(.075,.12,t),lerp(.05,.045,t)],t=>w(clip(t*1.33-.33)))
      let e=i%2?1:-1;for(const t of[.3,.52,.72,.88]){const b=along(ax,t),s=(1-t*.45)*W*.55,d=mixv(b.f,.75,b.r,e*.9,b.u,.1+q()*.35),n=face(d,b.u),c=cross(d,n),end=move(b.p,d,s)
        m.sprig(b.p,end,n,.0036,.002,[.12,.11,.045],w(t));for(let k=0;k<4;k++){const g=.24+k*.2;leaf(move(b.p,d,s*g),mixv(d,.6,c,k%2?.9:-.9,n,.1+q()*.5),mixv(b.u,1,[0,1,0],.7),t,.112*lerp(.85,1.2,q()))}
        leaf(end,mixv(d,1,n,q()*.5-.2),mixv(b.u,1,[0,1,0],.7),t,.12);e=-e}
      const b=ax[3];leaf(b.p,b.f,b.u,1,.125);leaf(b.p,mixv(b.f,.6,b.r,-e),b.u,1,.105)}},
  // Creeping fig: thin stems run over the wall, small leaves in two rows pressed flat to it.
  mat(m,r,R,v,q){const c=dye(cell.oneFig,mean(cell.fig)),run=(x,y,a,len,rad,sub)=>{const n=Math.max(3,len/.075|0),p=[[x,y,.004,rad]];let e=1
      for(let i=1;i<=n;i++){a+=(q()-.5)*.75;const X=x+Math.sin(a)*len/n,Y=y+Math.cos(a)*len/n;if(Math.hypot(X,Y)>.47){a+=2.2;continue}
        for(let k=0;k<3;k++){const t=(k+q()*.6)/3,g=a+e*(.5+q()*.95),d=mixv([Math.sin(g),Math.cos(g),0],1,[0,0,1],.02+q()*.3),s=lerp(.056,.082,q())*(sub?1:.9),up=q(),y=lerp(.55,1.45,up)*lerp(.85,1.15,q()),o=q()<.05;e=-e
          m.blade(cell.oneFig,[lerp(x,X,t),lerp(p[p.length-1][1],Y,t),.006+up*.024],d,face(d,[(q()-.5)*.6,(q()-.5)*.5+.12,1]),s,s*.68,{seg:up>.5?1:0,foot:true,fold:.2,bend:.15,rgb:o?[c[0]*y*2.4,c[1]*y*1.3,c[2]*y]:c.map(v=>v*y),w0:.003,ao:.45})}
        x=X;y=Y;p.push([x,y,.004+q()*.004,rad*(1-.6*i/n)]);if(!sub&&i>1)run(x,y,a+(i%2?1:-1)*(.8+q()*.5),len*.55*(1-.4*i/n),rad*.6,1)}
      for(let i=1;i<p.length;i++)m.sprig(p[i-1],p[i],[0,0,1],p[i-1][3],p[i][3],[.13,.095,.06],.003)}
    for(let i=0;i<9;i++){const a=i*2.4,o=.36*Math.sqrt(i/9);run(Math.sin(a)*o,Math.cos(a)*o,a+Math.PI+q()*2.4-1.2,.4,.0055,0)}},
  // Pothos hanging from an edge: a leaf on its own petiole at every node, heart-shaped with a drip tip, larger towards the root.
  pothos(m,r,R,v,q,h){let x=0,z=0;const nodes=[[0,0,0,.0055]],L=[];for(let i=1;i<=15;i++){x+=R(-.03,.03);z+=R(-.03,.03);nodes.push([x,-i/15*h,z,.005]);R(.75,1.3);L.push(R(.10,.17)*(1.25-i/22));R(-.35,.25);R(1,1.7);R(-.5,.5)}
    const n=clip(Math.round(15*h),7,24),c=dye(cell.onePothos,mean(cell.pothos,[1.1,1.12,.7])),at=t=>{const g=t*15,i=Math.min(14,g|0);return nodes[i].map((a,k)=>lerp(a,nodes[i+1][k],g-i))},w=t=>.05*t
    m.stem(nodes.filter((_,i)=>i%3===0),[.19,.24,.08],w,4)
    for(let i=1;i<=n;i++){const t=i/n,p=at(t),a=i*2.2+q()*.6,s=L[Math.min(14,t*14|0)]*lerp(.9,1.1,q()),k=lerp(.75,1.3,q()),o=[Math.cos(a),0,Math.sin(a)],e=move(p,o,s*.42,[0,1,0],s*(.16+q()*.16)),d=mixv(o,1,[0,-1,0],.35+q()*.8,[-o[2],0,o[0]],(q()-.5)*.7),b=w(t)
      m.stem([[...p,.0028],[...move(p,o,s*.2,[0,1,0],s*.2),.0024],[...e,.002]],[.22,.28,.09],b);m.blade(cell.onePothos,e,d,face(d,mixv([0,1,0],1,o,.45)),s*.95,s*.72,{foot:true,seg:3,bend:.7+q()*.5,fold:.24,rgb:q()<.05?[c[0]*k*2.4,c[1]*k*1.3,c[2]*k*.8]:c.map(v=>v*k),w0:b,w1:b+.010,ao:.85})}
    for(let i=2;i<n;i+=3){const p=at(i/n),a=i*4.1;m.stem([[...p,.0013],[p[0]+Math.cos(a)*.02,p[1]-.05,p[2]+Math.sin(a)*.02,.0007]],[.2,.14,.08],w(i/n))}},
  // Twining climber with opposite leaves (Paederia), several strands from one root on the edge.
  liana(m,r,R,v,q,h){R(-.03,.03);const turn=[R(-.3,.3)];R(-.12,.12);R(-.03,.03);turn.push(1.57+R(-.3,.3));const c=dye(cell.oneBroad,mean(cell.liana))
    for(let k=0;k<6;k++){const s=(k%3-1)*(k<3?1:.8)+(q()-.5)*.3,a=turn[k<3?0:1],n=clip(Math.round(h*(17-Math.abs(s)*2)),4,24),l=h*(1.02-Math.abs(s)*.13-q()*.06),f=q()*9,own=k,pt=t=>{const o=s*(.06+.2*t)+.02*Math.sin(t*6+f),g=.03*Math.sin(t*5+f*2);return[Math.sin(a)*o+Math.cos(a)*g,.03-l*t,-Math.cos(a)*o+Math.sin(a)*g]},w=t=>own+.10*t*t
      const p=[];for(let i=0;i<=6;i++)p.push([...pt(i/6),.0036*(1-.6*i/6)]);m.stem(p,[.12,.115,.045],w)
      for(let i=0;i<n;i++){const t=(i+.6)/n,p=pt(t),g=i*1.57+f;for(const e of[-1,1]){if(q()<.06)continue;const o=[Math.cos(g)*e,0,Math.sin(g)*e],s=lerp(.112,.078,t)*lerp(.8,1.2,q()),y=lerp(.9,1.3,t)*lerp(.85,1.15,q()),d=mixv(o,1,[0,-1,0],.25+q()*.8),b=w(t)
          m.blade(cell.oneBroad,move(p,o,.004),d,face(d,mixv([0,1,0],1,o,.4)),s,s*.52,{seg:t<.25?2:1,bend:.5,fold:.2,rgb:q()<.05?[c[0]*y*2,c[1]*y*1.3,c[2]*y]:c.map(v=>v*y),w0:b,w1:b+.006})}}}},
  // Aerial roots of the banyan: thin tapering threads, some forked, with pale growing tips.
  fringe(m,r,R,v,q){const c=mean(cell.fringe);for(let i=0;i<46;i++){const a=(i%2)*1.4+(q()-.5)*.3,s=(q()-.5)*.86,L=lerp(.35,1,q()),b=q()<.2?.0085:lerp(.0028,.0052,q()),k=lerp(.95,1.6,q()),f=q()*9,own=i%8,n=3,p=[];let o=s
      for(let j=0;j<=n;j++){const t=j/n;o+=(q()-.5)*.045;p.push([-Math.sin(a)*o+.02*Math.sin(t*4+f),.02-L*t,Math.cos(a)*o+.02*Math.cos(t*5+f),b*(1-t*.65)])}
      m.stem(p,t=>c.map((v,j)=>v*k*(t>.9?[1.9,1.7,1.3][j]:1)),t=>own+.07*L*L*t*t)
      if(i%3===0){const e=p[1],l=lerp(.12,.25,q());m.stem([[...e.slice(0,3),b*.5],[e[0]+(q()-.5)*.08,e[1]-l,e[2]+(q()-.5)*.08,b*.25]],c.map(v=>v*k*1.15),t=>own+.07*L*L*lerp(.25,.5,t))}}},
  // Bougainvillea: arching thorny twigs, leaves below, towards the end threes of papery bracts, each round a small cream flower.
  drape(m,r,R,v,q){for(let i=0;i<6;i++){const a=i*2.4+R(-.5,.5),k=R(.75,1.15),x=R(-.12,.12),y=R(-.15,.15),z=R(-.12,.12),pitch=R(-1.1,.7),L=R(.42,.75),W=R(.4,.6),bend=R(.2,1.5),own=m.leaves++%8,ax=axis(x,y,z,a,pitch,L*.95,bend,0,3,4),w=t=>own+.07*t*t,g=dye(cell.oneBanyan,[.075*k,.13*k,.03*k])
      m.stem(ax.map((e,j)=>[...e.p,.0042*(1-j*.18)]),[.13,.09,.05],w)
      for(let j=0;j<7;j++){const b=along(ax,.08+j*.12),e=j%2?1:-1,d=mixv(b.f,.6,b.r,e,b.u,.3),s=.05+q()*.022;m.blade(cell.oneBanyan,b.p,d,face(d,[0,1,0]),s,s*.56,{seg:1,rgb:g.map(v=>v*lerp(.8,1.25,q())),w0:w(.08+j*.12)})}
      for(let j=0;j<14;j++){const t=Math.min(1,.2+.82*Math.sqrt((j+.5)/14)),b=along(ax,t),e=j%2?1:-1,out=mixv(b.r,e*(.3+q()),b.u,q()*1.6-.6,b.f,.35),l=W*.42*q()*lerp(1,.6,t),p=move(b.p,out,l),d0=mixv(out,1,[0,1,0],.25,b.f,.4),n0=face(d0,b.u),r0=cross(d0,n0),f=q()*tau,s=lerp(.044,.058,q()),hue=q(),c=[lerp(.6,.88,q())*k,lerp(.014,.05,hue)*k,lerp(.28,.48,q())*k],B=w(t)
        if(l>.05)m.sprig(b.p,p,b.u,.0024,.0014,[.13,.13,.05],B)
        for(let h=0;h<3;h++){const g=f+h*tau/3,s1=mixv(n0,Math.cos(g),r0,Math.sin(g)),d=mixv(d0,.62,s1,.8);m.petal(p,d,face(d,mixv(d0,1,s1,-.7)),s,s*.74,c.map(v=>v*lerp(.85,1.15,q())),B,{cup:.3,bend:.35,dim:.72})}
        const e1=mixv(n0,1,r0,.3),t0=move(p,d0,s*.62),o=m.count;for(let h=0;h<3;h++){const g=h*tau/3,u=move(t0,n0,Math.cos(g)*.006,r0,Math.sin(g)*.006);m.v(...u,...d0,white[0],white[1],.9,.82,.55,B)}m.i.push(o,o+1,o+2)}}},
  // White ginger lily: stalks sheathed by the leaf feet, leaves in two ranks, white flowers out of a green cone.
  ginger(m,r,R,v,q){const c=dye(cell.oneGinger,mean(cell.strap));for(let i=0;i<6;i++){const a=i*2.4,o=R(.03,.2),h=R(.75,1.3),lx=R(-.14,.14),lz=R(-.14,.14),x=Math.cos(a)*o,z=Math.sin(a)*o,at=t=>[x+lx*t*t,h*t,z+lz*t*t],own=m.leaves++%8,w=t=>own+.03*t*t
      const p=[];for(let k=0;k<=6;k++){const t=k/6;p.push([...at(t),lerp(.0125,.0065,t)*(k%2?1.13:1)])}p.push([x+lx*1.25,h+.12,z+lz*1.25,.0008]);m.stem(p,t=>[lerp(.20,.17,t),lerp(.20,.30,t),.085],w,3)
      const f=r()*tau;for(let k=0;k<8;k++){const t=.2+k*.1,g=R(.8,1.15),y=f+k*Math.PI+R(-.2,.2),e=R(.5,.85),L=R(.28,.42),bend=R(.7,1.2),d=[Math.cos(y)*Math.cos(e),Math.sin(e),Math.sin(y)*Math.cos(e)],n=[-Math.sin(e)*Math.cos(y),Math.cos(e),-Math.sin(e)*Math.sin(y)],s=lerp(.8,1.08,t)
        m.blade(cell.oneGinger,move(at(t),d,.004),d,n,L,.052,{seg:4,bend,fold:.3,wave:.12,rgb:[c[0]*.8*g*s,c[1]*g*s,c[2]*.7*g*s],w0:w(t),w1:w(t)+.045,ao:.72})}
      if(i<(v?3:1))lily(m,q,[x+lx,h-.03,z+lz],w(1))}},
  // Beggar-ticks (Bidens): forked thin stems, opposite small leaves, white rays round a yellow disc.
  daisy(m,r,R,v,q){const c=dye(cell.oneTea,[.10,.18,.045]);for(let i=0;i<5;i++){const a=i*1.26,x=Math.cos(a)*.1,z=Math.sin(a)*.1,y=a+1.5,H=.26+q()*.14,s=[-Math.sin(y),0,Math.cos(y)],own=m.leaves++%8
      for(let j=0;j<5;j++){const e=(j-2)*.055+(q()-.5)*.04,h=H*lerp(.42,.88,q()),t0=[x+Math.cos(y)*h*.16+s[0]*e+(q()-.5)*.06,h,z+Math.sin(y)*h*.16+s[2]*e+(q()-.5)*.06],mid=[lerp(x,t0[0],.4),h*.55,lerp(z,t0[2],.4)],w=t=>own+.03*t*t*h/H
        m.stem([[x,-.01,z,.0032],[...mid,.0024],[...t0,.0016]],[.12,.17,.05],w)
        for(const b of[-1,1]){const g=j*1.7+(b>0?Math.PI:0),d=mixv([Math.cos(g),0,Math.sin(g)],1,[0,1,0],.45),l=.05+q()*.035;m.blade(cell.oneTea,mid,d,face(d,[0,1,0]),l,l*.42,{seg:1,rgb:c.map(v=>v*lerp(.8,1.2,q())),w0:w(.55)})}
        const n=mixv([0,1,0],1,[q()-.5,0,q()-.5],1.3),u=face(n,[1,0,.2]),k=cross(n,u),l=.033+q()*.007,o=m.count,W=w(1),f=q()*tau
        for(let b=0;b<7;b++){const g=f+b*tau/7,d=mixv(u,Math.cos(g),k,Math.sin(g),n,-.08+q()*.2),r=cross(d,n),p=m.count;for(const [t,e] of[[.15,-.12],[.15,.12],[.85,-.30],[.85,.30]])m.v(...move(t0,d,l*t,r,l*e,n,.004),...n,white[0],white[1],.92,.92,.86,W);m.v(...move(t0,d,l,n,.004),...n,white[0],white[1],.86,.86,.8,W);m.i.push(p,p+1,p+2,p+1,p+3,p+2,p+2,p+3,p+4)}
        const t=m.count;m.v(...move(t0,n,.010),...n,white[0],white[1],.95,.56,.03,W);for(let b=0;b<=6;b++){const g=b*tau/6,d=mixv(u,Math.cos(g),k,Math.sin(g));m.v(...move(t0,d,.0095,n,.004),...mixv(d,1,n,.6),white[0],white[1],.72,.36,.02,W);if(b)m.i.push(t,t+b,t+b+1)}}}},
  // Fallen leaves, each curled in its own way.
  litter(m,r,R,v,q){for(let i=0;i<9;i++){const a=r()*tau,o=Math.sqrt(r())*.6,y=r()*tau,L=R(.07,.12),W=R(.035,.055),gold=r()<.6,id=q()<.75?cell.oneDry:cell.oneBroad,c=dye(id,gold?[.42,.26,.045]:[.17,.085,.03]),k=lerp(.7,1.2,q())
      const d=[Math.cos(y),.03+q()*.10,Math.sin(y)],D=norm(...d);m.blade(id,[Math.cos(a)*o,.003,Math.sin(a)*o],D,face(D,[(q()-.5)*.5,1,(q()-.5)*.5]),L,W,{seg:4,bend:-.2-q()*.9,fold:.15+q()*.35,curl:q()*.9-.1,rgb:c.map(v=>v*k),ao:.95});}},
  // Taro and elephant ear: fleshy stalks out of a common sheath, blades with raised veins that hang from the joint.
  taro(m,r,R,v,q){const n=5+r()*3|0;for(let i=0;i<n;i++){const a=i*2.4+R(-.4,.4),h=R(.5,1.05),o=R(.12,.38),x=Math.cos(a)*o,z=Math.sin(a)*o,k=R(.8,1.15),own=m.leaves++%8
      const L=R(.34,.56),pitch=R(-.15,.25),bend=R(.7,1.3),roll=R(-.45,.45),rgb=r()<.16?[k*2.1,k*1.12,k*.7]:[k*R(.8,1.25),k*R(.8,.98),k*.85],stalk=[.17*k,.27*k,.085]
      const ax=axis(x-Math.cos(a)*L*.22,h+.05-Math.sin(pitch)*L*.22,z-Math.sin(a)*L*.22,a,pitch,L*1.12,bend,roll,7,9),J=along(ax,.225),e=move(J.p,J.u,-.004)
      m.stem(curve([[Math.cos(a)*.02,-.03,Math.sin(a)*.02,.03],[x*.16,h*.16,z*.16,.021],[x*.5,h*.6,z*.5,.0135],[...move(e,[0,1,0],-.12,[x,0,z],-.07),.0095],[...e,.0085]],7),t=>stalk.map((s,j)=>s*lerp(j?.5:.75,1.1,t)),t=>own+.012*t*t,5)
      ear(m,ax,L*1.1,rgb,own,stalk)}},
  // Grass tuft: channelled blades with a keel, dry ones among them, seed heads on the tall kinds.
  grass(m,r,R,v,q){const tall=v>1,id=cell.oneGrass,C=look(id).rgb,U=look(id).wide*.24
    const strip=(x,y,z,yaw,pitch,len,w,bend,c,n)=>{const own=m.leaves++%8,ax=axis(x,y,z,yaw,pitch,len,bend,(q()-.5)*.5,n<3?1.6:2.5,n),o=m.count
      ax.forEach((e,j)=>{const t=j/n,s=lerp(.38,1.12,t),W=w*.5*Math.min(1,.62+t*1.5)*Math.pow(1-t,.55)*1.12,a=own+.07*t*t*Math.min(1,len),g=(k,b)=>{const u=cellUV(id,.5+k*U,.06+t*.86),N=mixv(e.u,1,e.r,-k*.5);m.v(...move(e.p,e.r,k*W,e.u,Math.abs(k)*W*.45),...N,u[0],u[1],c[0]*s*b/C[0],c[1]*s*b/C[1],c[2]*s*b/C[2],a)}
        if(j===n){g(0,1);m.i.push(o+j*3-3,o+j*3-2,o+j*3,o+j*3-2,o+j*3-1,o+j*3);return}g(-1,1.06);g(0,.8);g(1,1.06);if(j)for(let k=0;k<2;k++){const A=o+j*3-3+k;m.i.push(A,A+1,A+3,A+1,A+4,A+3)}});return ax}
    for(let i=0;i<(tall?15:20);i++){const a=r()*tau,p=Math.sqrt(r())*.16,h=R(.35,1)*(tall?1.15:.6),dry=r()<.13,k=R(.75,1.15);strip(Math.cos(a)*p,0,Math.sin(a)*p,a+R(-.7,.7),R(1.05,1.5),h,R(.012,.022),R(.5,1.5),dry?[.62,.5,.24]:[.21*k,.36*k,.055*k],h>.5?4:3)}
    if(tall)for(let i=0;i<3;i++){const a=r()*tau,x=Math.cos(a)*.05,z=Math.sin(a)*.05,pitch=R(1.2,1.55),L=1.45,ax=axis(x,0,z,a,1.45,pitch,.45,0,5,5),own=m.leaves++%8,w=t=>own+.07*t*t
      m.stem(ax.map((e,j)=>[...e.p,.0032-.0004*j]),t=>[lerp(.18,.4,t),lerp(.24,.36,t),.13],w);for(let k=0;k<9;k++){const t=.66+k*.04,e=along(ax,Math.min(1,t)),g=k*2.4,d=mixv(e.f,.8,e.r,Math.cos(g)*.7,e.u,Math.sin(g)*.7),l=.08*(1.15-k*.05);m.petal(e.p,d,face(d,e.u),l,.010,[.74,.6,.34],w(t),{bend:.7,cup:.4,dim:.7})}}}
}
// Two-fold frond of a tree fern.
const treeFrond=(m,q,ax,L,c,s1)=>pinnate(m,q,ax,{id:cell.oneFern,pairs:17,L,wid:L*.42,rgb:dye(cell.oneFern,c),s1,rad:.016,wood:[.16,.115,.045],bare:.07,lift:.06,age:.03})
// Strap with the true outline of the bird's-nest leaf; the atlas gives only its veins.
function strap(m,q,ax,wid,c,s1){
  const own=m.leaves++%8,n=ax.length-1,o=m.count,f=q()*9,rgb=dye(cell.strap,c),W=t=>16+150*Math.pow(Math.sin(Math.PI*Math.min(1,t*.86+.05)),.8)
  ax.forEach((e,j)=>{const t=j/n,h=W(t)*Math.min(1,.05+Math.sqrt((1-t)*4.5)),s=lerp(.42,1.08,t),w=own+s1*t*t;for(const k of[-1,0,1]){const y=k?(.13+.09*Math.sin(j*1.9+k*2+f))*h/512*wid*1.6:0,u=cellUV(cell.strap,.5+k*h*.88/512,.02+t*.93);m.v(...move(e.p,e.r,k*h/512*wid,e.u,y),...mixv(e.u,1,e.r,-k*(.35+.2*Math.sin(j*1.9+k*2+f)),e.f,.25*Math.cos(j*1.9+k*2+f)*Math.abs(k)),u[0],u[1],rgb[0]*s,rgb[1]*s,rgb[2]*s,w)}
    if(j)for(let k=0;k<2;k++){const A=o+j*3-3+k;m.i.push(A,A+1,A+3,A+1,A+4,A+3)}})
  // Dark midrib, as a strip just above the blade.
  for(let j=1;j<=n;j++){const t=j/n,a=ax[j-1],b=ax[j];m.sprig(move(a.p,a.u,.0025),move(b.p,b.u,.0025),b.u,.006*(1.05-t+1/n),.006*(1.05-t),[.075,.055,.032].map(v=>v*lerp(1,1.7,t)),own+s1*t*t)}
}
// Arrow-shaped blade; its pleats follow the side veins, the joint and the midrib are thick.
function ear(m,ax,wid,rgb,own,stalk){
  const n=ax.length-1,K=8,o=m.count;for(let j=0;j<=n;j++)for(let k=0;k<=K;k++){const e=k/K*2-1,A=Math.abs(e),t=clip(j/n+.17*A*Math.sin(Math.PI*j/n)),b=along(ax,t),up=(j%2?1:-1)*(k===K/2?0:1)*Math.sin(Math.PI*Math.min(1,A*1.3)),y=A*.17*wid+A*A*Math.sin(t*9+e*2.3)*.055*wid+up*.0045,s=lerp(.84,1.08,t)*(1+up*.05),u=cellUV(cell.taro,k/K,t)
    m.v(...move(b.p,b.r,e*wid*.5,b.u,y),...mixv(b.u,1,b.r,-e*.34,b.f,up*-.22*(j%2?1:-1)*Math.cos(j*Math.PI)),u[0],u[1],rgb[0]*s,rgb[1]*s,rgb[2]*s,own+lerp(.012,.045,t*t));if(j&&k){const p=o+(j-1)*(K+1)+k-1,q=p+K+1;m.i.push(p,p+1,q,p+1,q+1,q)}}
  const rib=[];for(const t of[.2,.4,.65,.92]){const b=along(ax,t);rib.push([...move(b.p,b.u,-.002),.0085*(1.02-t)])}m.stem(rib,stalk.map(v=>v*1.15),t=>own+lerp(.012,.04,t*t))
}
// Flower head of the ginger lily: overlapping green bracts, and flowers with one broad cleft lip, two wide and three narrow parts on a long tube.
function lily(m,q,p,w){
  for(let i=0;i<9;i++){const a=i*2.4,o=[Math.cos(a),0,Math.sin(a)],d=mixv([0,1,0],1,o,.35);m.petal(move(p,[0,1,0],i*.010,o,.006),d,face(d,o),.05,.034,[.10,.19,.05],w,{cup:.7,bend:-.2})}
  for(let i=0;i<6;i++){const a=i*1.9+q(),e=.35+q()*.75,o=[Math.cos(a),0,Math.sin(a)],d=mixv([0,1,0],e,o,1),b=move(p,[0,1,0],.05+i*.009),t=move(b,d,.062,[0,1,0],.014),W=[.93,.93,.86],n=mixv(d,1,[0,1,0],.25),u=face(n,[0,1,0]),s=cross(n,u)
    m.stem([[...b,.0026],[...t,.0034]],[.62,.68,.42],w)
    for(const [g,L,B] of[[2.65,.046,.034],[-2.65,.046,.034],[1.05,.048,.032],[-1.05,.048,.032]]){const c=mixv(u,Math.cos(g),s,Math.sin(g),n,.55);m.petal(t,c,face(c,mixv(n,1,u,-.2*Math.cos(g))),L,B,W,w,{cup:.22,bend:.55,dim:.86})}
    const k=mixv(n,1,u,.55);m.stem([[...t,.0014],[...move(t,k,.042),.0011]],[.9,.62,.28],w)}
}

const cache=new Map()
function made(key,seed,f){if(!cache.has(key)){const m=new Herb(),r=random(seed);f(m,r,(a,b)=>a+(b-a)*r(),random(seed*7+1));cache.set(key,m.geometry())}return cache.get(key)}
// Real form of a kind, or null where the light form already is one (moss, pads, lotus, duckweed, water flowers).
export const herb=(kind,v=0,h=1)=>near[kind]?made(kind+v+'/'+h,kind.length*991+v*37+kind.charCodeAt(1),(m,r,R,q)=>{near[kind](m,r,R,v,q,h);m.squash(h)}):null
// Instances of hanging plants are drawn longer or shorter than wide. The ratio, in few steps, so that their leaves keep their shape.
export const nearStretch=(kind,m)=>{if(kind!=='pothos'&&kind!=='liana')return 1;const e=m.elements,q=Math.hypot(e[4],e[5],e[6])/(Math.hypot(e[0],e[1],e[2])||1);return q<.55?.4:q<1?.75:q<1.7?1.3:2.2}

// --- the hill of the tea house: near forms of `frond`, `crown` and `trail` in tea-nature-parts.js, with their dice ------------------
const tea=(k,f)=>made(k,k.length*77+k.charCodeAt(k.length-1)*13,f)
const lit=c=>dye(cell.oneFern,c)
export const frondNear=v=>tea('frond'+v,(m,r,R,q)=>{for(let i=0;i<8;i++){const a=i*2.4+R(-.3,.3),L=R(.62,1.02),k=R(.8,1.2),pitch=R(.6,1.3),bend=R(1.1,1.9)
    pinnate(m,q,axis(0,.02,0,a,pitch,L,bend,0,24,4),{id:cell.oneFern,pairs:20,L,wid:L*.38,rgb:lit([.13*k,.24*k,.05*k]),s1:.06,age:v===1?.10:.04})}
  for(let i=0;i<2;i++)crozier(m,.02*i,.03,i*2.6+v,.16+.07*i,.028,.0045,[.24,.24,.09],9)})
export const crownNear=v=>tea('crown'+v,(m,r,R,q)=>{for(let i=0;i<15;i++){const a=i*2.4+R(-.12,.12),L=R(1.7,2.4),k=R(.8,1.2);treeFrond(m,q,axis(0,0,0,a,lerp(1.15,.1,i/15),L,lerp(1.2,1.55,i/15),0,38,5),L,[.13*k,.25*k,.05*k],.13)}
  for(let i=0;i<4;i++)crozier(m,Math.cos(i*1.7)*.04,Math.sin(i*1.7)*.04,i*1.7,.5,.09,.016,[.26,.17,.055],10)})
const trailLength=[1,1.8,2.7]
export const trailNear=v=>tea('trail'+v,(m,r,R,q)=>{const L=trailLength[v],id=cell.onePothos,C=dye(id,mean(cell.pothos))
  const run=(x,y,len,drift,w,k)=>{const n=Math.max(3,Math.round(len/.14)),p=[[x,y,.03,w*.7]],f=r()*9,sw=y=>.012+.075*(y/L)**2;let g=drift
    for(let i=1;i<=n;i++){g=g*.8+Math.sin(i*.9+f)*.16+R(-.14,.14);x+=Math.sin(g)*len/n;y-=Math.cos(g)*len/n;const z=.035+.03*Math.sin(i*.7+f)+.05*i/n*k;p.push([x,y,z,w*.7*(1-.7*i/n)])
      const s=R(.09,.15)*(1.12-i/n*.35),c=R(.7,1.2),yaw=Math.PI/2+R(-1.25,1.25),e=R(-1.1,-.15);R(.3,1.1);R(-.5,.5)
      for(let j=0;j<(q()<.3?2:1);j++){const Y=yaw+j*(1.6+q()),o=[Math.cos(Y),0,Math.max(.12,Math.sin(Y))],d=mixv(o,Math.cos(e),[0,1,0],Math.sin(e)-j*.2),b=[x,y+j*len/n*.5,z],h=move(b,o,s*.32,[0,1,0],s*.14),W=sw(y),S=s*(j?.7:.88)
        m.sprig(b,h,[0,0,1],.0026,.0018,[.2,.22,.08],W);m.blade(id,h,d,face(d,mixv([0,1,0],.8,[0,0,1],.8)),S,S*.74,{foot:true,seg:2,bend:.6+q()*.5,fold:.2,rgb:q()<.05?[C[0]*c*2.2,C[1]*c*1.25,C[2]*c*.7]:[C[0]*c*.85,C[1]*c,C[2]*c*.8],w0:W,w1:W+.008,ao:.85})}
      if(k&&i>1&&i%4===(f*3|0)%4&&i<n-1)run(x,y,len*(1-i/n)*R(.5,.95)+.12,R(.5,1.1)*(r()<.5?-1:1),w*.6,0)}
    m.tube(p.filter((_,i)=>i%2===0||i===n),4,(t,a,X,Y)=>[.17,.13,.075,sw(Y)],{flute:0,solid:true})}
  for(let i=0;i<v+1;i++)run((i-v/2)*.17,0,L*[1,.72,.5][i],R(-.35,.35),.009,1)})
