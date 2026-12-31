// Roots of a cedar that stands on the edge of the rock face. Where a root of the carved foot comes out over the edge it is cut open and
// goes on from that very outline: over the lip, down the stone, forking into finer ones that keep to the hollows and end in a crack or the soil.
import * as T from 'three/webgpu'
import {footed} from './forest-carve.js'
import {clip,lerp,noise,smooth,tau} from './nature-parts.js'

const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)],smin=(a,b,k)=>Math.min(a,b)-Math.max(k-Math.abs(a-b),0)**2/(4*k)

// The stone round x0 as it is drawn. at(x,u): the way over it, u metres from the lip (below 0 on top, above 0 down the face): place and normal.
function stoneAt(faces,x0,edge){
  const tri=[];for(const g of faces){const p=g.attributes.position,ix=g.index;for(let i=0;i<ix.count;i+=3){const t=[0,1,2].map(k=>{const j=ix.getX(i+k);return[p.getX(j),p.getY(j),p.getZ(j)]});if(t.some(q=>Math.abs(q[0]-x0)<2.4)){t.lo=Math.min(t[0][0],t[1][0],t[2][0]);t.hi=Math.max(t[0][0],t[1][0],t[2][0]);tri.push(t)}}}
  // Furthest hit from o in the direction d, which has no x.
  const hit=(o,d)=>{let best=null,w=[d[2],-d[1]];for(const t of tri){if(t.lo>o[0]||t.hi<o[0])continue
    const q=t.map(p=>[p[0]-o[0],(p[1]-o[1])*w[0]+(p[2]-o[2])*w[1]]),c=(a,b)=>a[0]*b[1]-a[1]*b[0],a=c(q[1],q[2]),b=c(q[2],q[0]),e=c(q[0],q[1]);if(!(a>=0&&b>=0&&e>=0||a<=0&&b<=0&&e<=0)||!(a+b+e))continue
    const s=a+b+e,y=(t[0][1]*a+t[1][1]*b+t[2][1]*e)/s,z=(t[0][2]*a+t[1][2]*b+t[2][2]*e)/s,l=(y-o[1])*d[1]+(z-o[2])*d[2];if(l>0&&(best===null||l>best))best=l}return best}
  const zp=edge-.14,R=.30,top=hit([x0,0,zp],[0,1,0])??3.6,yp=top-R,arc=R*Math.PI/2
  const raw=(x,u)=>{const a=clip(u/arc+.5)*Math.PI/2,d=[0,Math.cos(a),Math.sin(a)],o=[x,yp-Math.max(0,u-arc/2),zp+Math.min(0,u+arc/2)];return add(o,d,hit(o,d)??R)}
  const at=(x,u)=>{const e=.05,a=raw(x-e,u),b=raw(x+e,u),c=raw(x,u-e),d=raw(x,u+e),m=raw(x,u),p=[x,(a[1]+b[1]+c[1]+d[1]+m[1]*2)/6,(a[2]+b[2]+c[2]+d[2]+m[2]*2)/6];return{p,n:unit(cross(add(d,c,-1),add(b,a,-1)))}}
  return{at,top}
}

// One root on the stone: from u0 at x, r0 thick; lean: metres sideways per metre; seek: how much it keeps to the hollows; sink: ends in the stone.
function creep(stone,{x,u0,u1,r0,r1,lean,seek,bend,seed,sink,n,from,thick}){
  const o=[];let X=x;for(let i=0;i<=n;i++){
    const t=i/n,u=lerp(u0,u1,t)+(seek?0:.13*smooth(0,.3,t)*(noise(t*3.6+seed*3.3,seed)-.5)),du=(u1-u0)/n,h=stone.at(X,u),r=(thick?thick(u):lerp(r0,r1,t**.8))*(1+.16*(noise(u*7+seed*3,seed)-.5)),dive=sink?smooth(.55,1,t)*(r*2+.012):0
    let p=add(h.p,h.n,r*lerp(.34,.2,t)-dive);if(from)p=mix(from,p,smooth(0,.22,t));o.push({p,n:h.n,r,u})
    const l=stone.at(X-.09,u+.06),g=stone.at(X+.09,u+.06),slope=dot(add(g.p,l.p,-1),h.n)/.18
    X+=du*clip(lean*lerp(1,.35,t)*(from&&!thick&&seek?1.25*smooth(-.04,.22,t):1)-clip(slope,-1,1)*seek*smooth(.1,.5,t)+(noise(u*6.1+seed*7.7,seed*1.9)-.5)*bend,seek?-1.3:-9,seek?1.3:9)
  }
  return o
}
const along=(l,t)=>{const k=clip(t)*(l.length-1),i=Math.min(l.length-2,k|0),f=k-i;return{p:mix(l[i].p,l[i+1].p,f),r:lerp(l[i].r,l[i+1].r,f)}}

// The foot of a cedar in the place `at` on the edge z = edge of a rock face that looks to +z. faces: the geometries of that rock.
export function gripping(m,v,at,edge,faces){
  const g=footed(m,v);g.applyMatrix4(at);const e=at.elements,scale=Math.hypot(e[0],e[2]),stone=stoneAt(faces,e[12],edge),stem=g.attributes.position.count
  const names=['position','normal','own','tint','flow'],A=names.map(k=>g.attributes[k]),size=A.map(a=>a.itemSize),out=A.map(a=>Array.from(a.array)),V=(k,i)=>out[k].slice(i*size[k],i*size[k]+size[k])
  let index=Array.from(g.index.array),count=stem
  // Outline of the foot in the plane z = c, joined to bodies that lie side by side in x.
  const outline=c=>{const s=[];for(let i=0;i<index.length;i+=3){const t=index.slice(i,i+3);if(t.some(j=>j>=m.n))continue;const h=[];for(let k=0;k<3;k++){const a=t[k],b=t[(k+1)%3],za=out[0][a*3+2]-c,zb=out[0][b*3+2]-c;if(za<0!==zb<0){const f=za/(za-zb);h.push(names.map((_,q)=>{const x=V(q,a),y=V(q,b);return x.map((n,w)=>lerp(n,y[w],f))}))}}if(h.length===2)s.push(h)}
    s.sort((a,b)=>Math.min(a[0][0][0],a[1][0][0])-Math.min(b[0][0][0],b[1][0][0]));const l=[];let end=-1e9;for(const h of s){const a=Math.min(h[0][0][0],h[1][0][0]),b=Math.max(h[0][0][0],h[1][0][0]);if(a>end+.02)l.push({x0:a,x1:b,s:[]});const w=l.at(-1);w.s.push(h);end=w.x1=Math.max(w.x1,b)}
    for(const w of l){w.top=-9;for(const h of w.s)for(const p of h)if(p[0][1]>w.top){w.top=p[0][1];w.x=p[0][0]}w.over=w.top-stone.at(w.x,Math.min(-.24,c-edge-.1)).p[1]}return l}
  // Each root is taken as far out as it still stands well above the stone.
  const roots=[];for(let c=-.06;c>-.5;c-=.03)for(const w of outline(edge+c))if(w.over>.10*scale&&w.x1-w.x0<.75&&!roots.some(r=>w.x0<r.x1+.1&&w.x1>r.x0-.1))roots.push({...w,c:edge+c})
  for(const w of roots){
    // What lies beyond the plane goes.
    const keep=[],born=new Map(),cutAt=(a,b)=>{const k=a<b?a+'/'+b:b+'/'+a;if(!born.has(k)){const za=out[0][a*3+2]-w.c,zb=out[0][b*3+2]-w.c,f=za/(za-zb);for(let q=0;q<5;q++){const x=V(q,a),y=V(q,b);out[q].push(...x.map((n,i)=>lerp(n,y[i],f)))}born.set(k,count++)}return born.get(k)}
    for(let i=0;i<index.length;i+=3){const t=index.slice(i,i+3),x=t.map(j=>out[0][j*3]),beyond=t.map(j=>out[0][j*3+2]>=w.c),n=beyond.filter(Boolean).length
      if(!n||t.some(j=>j>=m.n)||Math.max(...x)<w.x0-.12||Math.min(...x)>w.x1+.12){keep.push(...t);continue}if(n===3)continue
      const k=n===1?beyond.indexOf(true):beyond.indexOf(false),a=t[k],b=t[(k+1)%3],d=t[(k+2)%3],p=cutAt(a,b),q=cutAt(a,d);if(n===1)keep.push(p,b,d,p,d,q);else keep.push(a,p,q)}
    index=keep
    // The outline seen from a point just above the stone: how far it is, and all it carries, in each direction (0 = up).
    const half=clip((w.x1-w.x0)/2,.07,.24),cx=lerp((w.x0+w.x1)/2,w.x,.5),cy=Math.min(w.top-half*.9,stone.at(cx,w.c-edge-.08).p[1]+half*.35),ray=f=>{const d=[Math.sin(f),Math.cos(f)];let best=null;for(const [a,b] of w.s){const p=[a[0][0]-cx,a[0][1]-cy],q=[b[0][0]-cx,b[0][1]-cy],s=[q[0]-p[0],q[1]-p[1]],D=d[0]*s[1]-d[1]*s[0];if(Math.abs(D)<1e-9)continue;const l=(p[0]*s[1]-p[1]*s[0])/D,k=(p[0]*d[1]-p[1]*d[0])/D;if(l>0&&k>=-.02&&k<=1.02&&(!best||l>best.l))best={l,at:a.map((x,i)=>x.map((n,j)=>lerp(n,b[i][j],k)))}}return best}
    // The skeleton: one goes over the edge, finer ones part from it, two thin ones keep to the top edge.
    const first_=w===roots[0],seed=Math.abs(cx*3.7)%5+1,u0=w.c-edge-.10,side=cx<e[12]+.1?-1:1,U=first_?1.42:1.12,R=Math.min(half*.86,w.over*(first_?.72:.60))
    const uAt=t=>lerp(u0,U,t),tAt=u=>(u-u0)/(U-u0),part=(l,t,k,o)=>{const q=along(l,t);return creep(stone,{x:q.p[0],r0:q.r*k,from:q.p,...o})}
    const thick=u=>lerp(R,R*(first_?.52:.50),smooth(-.12,.34,u))*lerp(1,.16,clip((u-.2)/(U-.2))**1.3)
    const trunk=creep(stone,{x:cx,u0,u1:U,thick,lean:(first_?.10:-.12)*side,seek:first_?.35:.15,bend:first_?1.3:1,seed,n:27,from:[cx,cy,w.c]}),off=(u,k,len,o)=>part(trunk,tAt(u),k,{u0:u,u1:u+len,...o})
    const limbs=first_?[trunk,off(.34,.74,1.08,{r1:.018,lean:.95*side,seek:.4,bend:2.2,seed:seed+2,n:19}),off(.12,.50,.86,{r1:.010,lean:-1.05*side,seek:.4,bend:2.6,seed:seed+3,sink:true,n:16})]
      :[trunk,off(.10,.58,.50,{r1:.009,lean:.8*side,seek:.4,bend:2.2,seed:seed+2,sink:true,n:15})]
    if(first_)limbs.push(part(limbs[1],.45,.8,{u0:.83,u1:1.24,r1:.008,lean:1.3*side,seek:.4,bend:2,seed:seed+4,sink:true,n:10}))
    limbs.push(off(-.13,.27,first_?.17:.12,{r1:.006,lean:(first_?6.5:5)*side,seek:0,bend:3,seed:seed+5,sink:true,n:13}))
    if(first_)limbs.push(off(-.02,.24,.10,{r1:.006,lean:-5.5*side,seek:0,bend:3,seed:seed+6,sink:true,n:11}))
    // One skin round all of them: the forks grow into each other.
    const seg=[];limbs.forEach((l,k)=>{for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],s=add(b.p,a.p,-1);seg.push([...a.p,...s,dot(s,s)+1e-9,a.r,b.r-a.r,k])}})
    let close=seg;const F=p=>{let d=9,own=9,k=0;for(const s of close){if(s[9]!==k){d=smin(d,own,.05);own=9;k=s[9]}const x=p[0]-s[0],y=p[1]-s[1],z=p[2]-s[2],t=clip((x*s[3]+y*s[4]+z*s[5])/s[6]),l=Math.sqrt((x-s[3]*t)**2+(y-s[4]*t)**2+(z-s[5]*t)**2)-s[7]-s[8]*t;if(l<own)own=l}return smin(d,own,.05)+.010*(noise(p[0]*17+p[2]*9+40,p[1]*6+40)-.5)}
    const slope=p=>{const h=.006;return unit([0,1,2].map(k=>{const a=[...p],b=[...p];a[k]+=h;b[k]-=h;return F(a)-F(b)}))}
    const o0=ray(0)?.at??w.s[0][0],own0=o0[2],far=Math.hypot(own0[0],own0[2]),D=[own0[0]/far,own0[2]/far],tone=o0[3][2]
    limbs.forEach((l,k)=>{
      const S=k===0?22:l[0].r>.03?11:7,first=count,len=[0];for(let i=1;i<l.length;i++)len.push(len[i-1]+Math.hypot(...add(l[i].p,l[i-1].p,-1)))
      const rows=l.map((c,i)=>{close=c.near=seg.filter(s=>Math.hypot(s[0]-c.p[0],s[1]-c.p[1],s[2]-c.p[2])<.5)
        let t=unit(add(l[Math.min(l.length-1,i+1)].p,l[Math.max(0,i-1)].p,-1)),up=c.n;const own=k===0?smooth(0,.34,len[i]):1;if(k===0){t=unit(mix([0,0,1],t,smooth(0,.12,len[i])));up=unit(mix([0,1,0],up,smooth(0,.2,len[i])))}
        const x=unit(cross(up,t)),y=cross(t,x),row=[];for(let j=0;j<=S;j++){
          const f=(j/S-.5)*tau,d=add(x.map(q=>q*Math.sin(f)),y,Math.cos(f));let a=0,b=c.r*1.7;if(F(add(c.p,d,b))<0)a=k?c.r:b;else for(let s=0;s<9;s++){const q=(a+b)/2;F(add(c.p,d,q))<0?a=q:b=q}
          const h=k===0&&len[i]<.5?ray(f):null;let q=add(c.p,d,a);if(h){const n=h.at[1],e=[Math.sin(f),Math.cos(f),0],s=len[i],fall=clip(-n[2]/Math.max(.25,dot(n,e)),-.9,.3);q=mix(add(add([cx,cy,w.c],e,Math.min(h.l,.4)+fall*s),[0,0,1],s),q,own)}row.push({p:q,f,h,own,c,d,s:len[i]})}return row})
      // The old edge is laid onto the straight sides of the first ring, so that nothing gapes.
      if(k===0)for(const i of born.values()){const p=out[0].slice(i*3,i*3+3);let best=.13,to=null;for(let j=1;j<rows[0].length;j++){const a=rows[0][j-1].p,s=add(rows[0][j].p,a,-1),q=add(a,s,clip(dot(add(p,a,-1),s)/(dot(s,s)+1e-9))),d=Math.hypot(...add(p,q,-1));if(d<best){best=d;to=q}}if(to)for(let z=0;z<3;z++)out[0][i*3+z]=to[z]}
      // A hem inside the old skin closes what the straight sides of the first ring leave open.
      if(k===0)rows.unshift(rows[0].map(q=>({...q,p:add(add(q.p,q.d,-.02),[0,0,1],-.03)})))
      // What lies deep in the stone gets no triangles.
      rows.forEach((row,i)=>row.forEach((q,j)=>{close=q.c.near
        const a=rows[Math.max(0,i-1)][j].p,b=rows[Math.min(rows.length-1,i+1)][j].p,c=row[j?j-1:S-1].p,d=row[j<S?j+1:1].p;let n=unit(cross(add(b,a,-1),add(d,c,-1)));if(dot(n,q.d)<0)n=n.map(z=>-z);n=unit(mix(n,slope(q.p),q.own));if(i<2&&k===0&&q.h)n=unit(q.h.at[1])
        // The bark is laid as if the root lay straight out from the stem: always along it.
        const s=(q.s+(k?.7+k*.4:0))/scale,wide=Math.sin(q.f*.5)*2*q.c.r/scale+k*.31+.07*noise(q.s*4+k*3.1,seed)+.03*noise(q.s*11+k,q.f*1.3+9),up=dot(n,q.c.n),low=clip((q.c.u+.1)/1.3),shade=lerp(.22,.80,smooth(-.35,.8,up))*lerp(1,.82,low)*lerp(.8,1.1,noise(q.p[0]*9+q.p[1]*5,q.p[1]*8)),fade=k===0?smooth(0,.48,q.s):1,h=q.h?.at[3]
        out[0].push(...q.p);out[1].push(...n);let lay=[D[0]*(far+s)-D[1]*wide,own0[1],D[1]*(far+s)+D[0]*wide],flow=[0,1,0];if(q.h&&k===0){lay=mix(add(q.h.at[2],[D[0],0,D[1]],s),lay,fade);flow=mix(q.h.at[4],flow,fade)}out[2].push(...lay)
        out[3].push(lerp(h?.[0]??shade,shade,fade),lerp(h?.[1]??.8,lerp(.72,.42,low)+.22*(noise(q.p[0]*5+3,q.p[1]*5+q.p[2]*4)-.5),fade),tone,0);out[4].push(...flow,0);count++
        if(i&&j&&Math.max(Math.cos(q.f),Math.cos(row[j-1].f))>-.75){const B=first+i*(S+1)+j,C=B-S-1;index.push(C-1,B-1,C,C,B-1,B)}}))
    })
  }
  const r=new T.BufferGeometry();names.forEach((k,q)=>r.setAttribute(k,new T.BufferAttribute(new Float32Array(out[q]),size[q])));r.setIndex(index);return r
}
