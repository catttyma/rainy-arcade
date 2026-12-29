// Banyans: a trunk braided from fused aerial roots, grown limbs, crawling and hanging roots.
import * as T from 'three/webgpu'
import {random} from '../kit.js'
import {Mesher,barks,cell,clip,lerp,noise,smooth,tau} from './nature-parts.js'

const M=new T.Matrix4(),X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3()
export const place=(x,y,z,ry=0,s=1,sy=s,rx=0,rz=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(s,sy,s))
// Card whose stem direction is d, rolled by a around it.
export function aim(x,y,z,dx,dy,dz,roll,sx,sy){
  Y.set(dx,dy,dz).normalize();X.set(-dz,0,dx);if(X.lengthSq()<1e-4)X.set(1,0,0);X.normalize();Z.crossVectors(X,Y)
  const c=Math.cos(roll),s=Math.sin(roll),m=new T.Matrix4(),ax=X.x*c+Z.x*s,ay=X.y*c+Z.y*s,az=X.z*c+Z.z*s;X.set(ax,ay,az);Z.crossVectors(X,Y)
  return m.makeBasis(X.multiplyScalar(sx),Y.multiplyScalar(sy),Z.multiplyScalar(sx)).setPosition(x,y,z)
}
// Catmull-Rom resampling of [x,y,z,r] control points.
export function curve(c,n){
  const out=[],m=c.length-1
  for(let i=0;i<=n;i++){const f=i/n*m,k=Math.min(m-1,f|0),t=f-k,a=c[Math.max(0,k-1)],b=c[k],d=c[k+1],e=c[Math.min(m,k+2)],q=[]
    for(let j=0;j<4;j++)q.push(j===3?lerp(b[3],d[3],t):.5*(2*b[j]+(d[j]-a[j])*t+(2*a[j]-5*b[j]+4*d[j]-e[j])*t*t+(3*b[j]-a[j]-3*d[j]+e[j])*t*t*t))
    out.push(q)}
  return out
}
export function createForest(seed=5,kind='banyan'){
  const r=random(seed),R=(a,b)=>a+(b-a)*r(),wood=new Mesher(),out={wood,sprays:[[],[]],hangs:[],fringe:[],ferns:[],anchors:[]}
  const base=barks[kind],barkTint=(ao,moss,tone=.5)=>(t,w,x,y)=>[ao,moss,base+tone,0]
  const limbTint=(moss,tone)=>(t,w,x,y,z)=>[.72+.28*smooth(-1,.6,Math.sin(w)),moss*(1-t*.5),base+tone,0]

  function spray(p,d,size,o){
    const dx=p[0]-o.c[0],dy=(p[1]-o.c[1])*1.25,dz=p[2]-o.c[2],l=Math.hypot(dx,dy,dz)||1,depth=clip(l/o.reach),k=r()<.6?0:1
    const lum=lerp(.5,1.12,depth*depth)*R(.82,1.18),warm=R(-.1,.16)+(r()<.05?.4:0)
    out.sprays[k].push({m:aim(p[0],p[1],p[2],d[0],d[1],d[2],R(-1.3,1.3),size*R(.8,1.15),size),c:[lum*(1+warm),lum,lum*(.92-warm*.5)],a:[dx/l,dy/l+.25,dz/l],edge:depth})
  }
  function tuft(p,d,size,n,o){
    // Pockets without leaves let the sun through the crown.
    if(o.gap&&noise(p[0]*.6+p[1]*.45+40,p[2]*.6+40)<o.gap)return
    const s=r()*tau
    for(let i=0;i<n;i++){const a=s+i*2.4,w=R(.5,1.15);spray(p,[d[0]*.6+Math.cos(a)*w,d[1]*.5+R(-.35,.5),d[2]*.6+Math.sin(a)*w],size*R(.7,1.15),o)}
  }
  function grow(p,d,len,rad,depth,o){
    const n=Math.max(3,Math.ceil(len/(depth?.5:.34))),path=[[p[0],p[1],p[2],rad]],dir=[...d],kids=[]
    for(let i=1;i<=n;i++){
      const t=i/n;dir[0]+=R(-.26,.26);dir[1]+=R(-.2,.2)+.05*(1-Math.abs(dir[1]));dir[2]+=R(-.26,.26)
      const l=Math.hypot(...dir);for(let k=0;k<3;k++)dir[k]/=l
      const q=path[i-1],nx=[q[0]+dir[0]*len/n,q[1]+dir[1]*len/n,q[2]+dir[2]*len/n,Math.max(.007,rad*Math.pow(1-t,.8))]
      if(o.clear&&o.clear(nx)){dir[0]*=-.5;dir[1]=Math.abs(dir[1])+.4;dir[2]*=.8;nx[0]=q[0];nx[1]=q[1]+len/n;nx[2]=q[2]}
      path.push(nx)
      if(depth&&i>n*.22)kids.push([nx,[...dir],t])
      else if(!depth&&i>n*.4)tuft(nx,dir,o.leaf,o.dense>r()?3:2,o)
    }
    wood.tube(path,depth>1?7:depth?5:3,limbTint(.55,.45),{flute:.08,phase:r()*9})
    kids.forEach(([q,e,t],i)=>{const a=i*2.4+R(-.5,.5),s=R(.7,1.15),u=[e[0]*.55+Math.cos(a)*s,e[1]*.4+R(-.15,.55),e[2]*.55+Math.sin(a)*s],l=Math.hypot(...u)
      grow(q,u.map(v=>v/l),len*lerp(.62,.4,t)*R(.8,1.2),Math.max(.012,q[3]*.62),depth-1,o)})
    tuft(path[n],dir,o.leaf,depth?5:3,o)
  }
  // Roots hanging free from a branch; long ones become new pillars.
  function hang(p,len,thick=1){out.hangs.push({m:place(p[0],p[1],p[2],r()*tau,thick,len),c:[1,1,1]})}
  function pillar(x,y,z,rad,o={}){
    const g=o.ground??0,n=Math.max(7,Math.ceil((y-g)/.45)),path=[],ph=r()*9;let dx=0,dz=0
    for(let i=0;i<=n;i++){const t=i/n;dx+=R(-.03,.03);dz+=R(-.03,.03);path.push([x+dx+.09*Math.sin(t*7+ph)*t,lerp(y,g-.05,t),z+dz+.09*Math.cos(t*6+ph)*t,rad*lerp(.55,1,t)+rad*.7*Math.pow(t,9)])}
    wood.tube(path,7,(t,w)=>[lerp(.7,.95,t),lerp(.15,.6,t),.62,0],{flute:.16,phase:ph})
    for(let i=0;i<3;i++){const q=path[Math.max(2,n-3-i*2)],a=r()*tau;wood.tube(curve([[...path[Math.max(0,n-7-i)].slice(0,3),rad*.3],[q[0]+Math.cos(a)*rad*1.2,q[1],q[2]+Math.sin(a)*rad*1.2,rad*.36],[path[n][0]+Math.cos(a)*rad*2.4,g-.03,path[n][2]+Math.sin(a)*rad*2.4,rad*.3]],8),5,barkTint(.85,.6,.6))}
    const m=o.spread??4;for(let i=0;i<m;i++)creep(path[n][0],g,path[n][2],i/m*tau+R(-.4,.4),R(.7,1.9),rad*R(.4,.7))
  }
  // Root running over the ground.
  function creep(x,y,z,a,len,rad,o={}){
    const n=Math.ceil(len/.28)+3,path=[];let q=a
    for(let i=0;i<=n;i++){const t=i/n;path.push([x,y+rad*lerp(.9,.1,t)+(o.rise||0)*Math.pow(1-t,3.2)+.02*Math.sin(i*1.4),z,rad*Math.pow(1-t,.75)+.006]);q+=R(-.34,.34);q=lerp(q,a,.12);x+=Math.cos(q)*len/n;z+=Math.sin(q)*len/n
      if(o.stay&&o.stay(x,z)){q=a=a+Math.PI*.55}
      if(i>2&&i<n-2&&rad>.05&&r()<.22)creep(x,y,z,q+(r()<.5?-1:1)*R(.5,1),len*(1-t)*.7,rad*(1-t)*.6,{stay:o.stay})}
    wood.tube(path,rad>.12?7:4,(t,w,px,py)=>[lerp(.95,.7,t),.5,base+.55,0],{flute:.12,phase:r()*9})
  }
  // Root crawling down a wall. map(a,h,o) turns wall coordinates (along, height, out) into world space.
  // Takes the corners out of a crawling root; both ends stay where they are.
  const soften=p=>{for(let k=0;k<3;k++){const q=p.map(v=>[...v]);for(let i=1;i<p.length-1;i++)for(let j=0;j<3;j++)p[i][j]=q[i][j]*.5+(q[i-1][j]+q[i+1][j])*.25}return p}
  function crawl(a,h,rad,o){
    const pts=[],ph=r()*20,edge=o.edge,col=o.column?.(a),stop=o.foot??0;let y=h,q=a,tilt=R(-.6,.6)*(o.wild??1)
    pts.push([...o.map(a,h+.5,-.25),rad])
    while(y>edge){
      const t=clip((h-y)/(h-edge)),rr=rad*(1-.35*t);tilt+=(noise(y*.9+ph,ph)-.5)*.9;tilt*=.86;if(col!=null)tilt+=clip((col-q)*.5,-.5,.5)*t
      q+=tilt*.34;y-=.34;pts.push([...o.map(q,y,rr*.35+.05*noise(y*1.7,ph)),rr])
      if(rad>.06&&r()<(o.fork??.1)&&y>edge+.8)crawl(q,y,rr*R(.45,.7),{...o,fork:.05,wild:2})
    }
    const target=col!=null&&Math.abs(col-q)<1.6?col+R(-.2,.2):q,on=target!==q,e=on?-.09:.02
    if(!on&&r()<.35){hang(o.map(q,edge+.1,.05),R(.8,edge-.6),1.6);const e=pts[pts.length-1];e[3]*=.12;pts[pts.length-2][3]*=.6;wood.tube(soften(pts),7,(t)=>[lerp(.75,.95,t),.55,.5,0],{flute:.16,phase:ph});return}
    const m=8,w0=q;for(let i=1;i<=m;i++){const t=i/m,rr=rad*(.65+.45*Math.pow(t,6));pts.push([...o.map(lerp(w0,target,smooth(0,.45,t))+.07*Math.sin(t*8+ph),lerp(edge,stop+rr*.5,t),lerp(rr*.35,e+rr*.4,t)+(on?0:.06*Math.sin(t*5+ph))),rr])}
    wood.tube(soften(pts),rad>.12?8:rad>.07?6:5,(t,w,x,y)=>[lerp(.7,1,smooth(0,.3,t)),.42,.5+.2*Math.sin(ph),0],{flute:.16,phase:ph})
    const f=pts[pts.length-1],s=rad>.07?3:2;for(let i=0;i<s;i++)creep(f[0],stop,f[2],o.away+R(-1.15,1.15),R(1,2.6)*(rad*5+.5),rad*R(.5,.8),{stay:o.stay})
  }
  function banyan(o){
    const s=o.scale||1,at=p=>[o.at[0]+p[0]*s,o.at[1]+p[1]*s,o.at[2]+p[2]*s,(p[3]||0)*s*(o.thin||1)]
    const trunk=curve(o.trunk.map(at),18),top=trunk[18],limbs=o.limbs.map(l=>curve([top,...l.map(at)],16))
    const c=[0,0,0];let far=0;for(const l of limbs)for(let k=0;k<3;k++)c[k]+=l[14][k]/limbs.length;c[1]-=1.2*s
    for(const l of limbs)far=Math.max(far,Math.hypot(l[16][0]-c[0],l[16][1]-c[1],l[16][2]-c[2]))
    const env={c,reach:far+2.2*s,leaf:o.leaf||1,dense:o.dense??.4,clear:o.clear,gap:o.gap??.36}
    wood.tube(trunk.map(q=>[q[0],q[1],q[2],q[3]*.78]),14,barkTint(.5,.4))
    limbs.forEach((l,k)=>wood.tube(l,9,limbTint(.55,.5),{flute:.13,phase:k*2}))
    // Fused strands follow the trunk, then share out among the limbs.
    const strands=o.strands||18
    for(let k=0;k<strands;k++){
      const l=limbs[k%limbs.length],a0=k*2.399,tw=R(-.9,.9)*(o.twist??1),ph=r()*20,path=[],f=R(.2,.42)
      for(let i=0;i<=18;i++){const q=trunk[i],t=i/18,a=a0+tw*t+(noise(t*4+ph,k)-.5)*1.3,e=q[3]*(.72+.24*noise(t*3+ph,9)+(o.flare||0)*Math.pow(1-t,4));path.push([q[0]+Math.cos(a)*e,q[1],q[2]+Math.sin(a)*e,q[3]*f*(1+.5*(1-t))])}
      // Strands of a tree without ground contact run on down as pillars.
      if(o.feet){const q=path[0],[x,z]=o.feet(q,a0),g=q[3],w=r()*9;for(let i=1;i<=7;i++){const t=i/7;path.unshift([lerp(q[0],x,smooth(0,1,t))+.07*Math.sin(t*5+w),lerp(q[1],-.05,t),lerp(q[2],z,smooth(0,1,t))+.09*Math.sin(t*4+w),g*(lerp(.92,.62,Math.min(1,t*1.4))+.5*Math.pow(t,6))])}
        const e=path[0];for(let i=0;i<2;i++)creep(e[0],0,e[2],Math.PI+R(-1.3,1.3),R(1.2,3),g*R(.35,.6),{stay:o.stay})}
      const stop=6+(r()*9|0);for(let i=2;i<=stop;i++){const q=l[i],t=i/stop,a=a0+tw+t*1.4;path.push([q[0]+Math.cos(a)*q[3]*.6,q[1]+Math.sin(a*1.7)*q[3]*.5-q[3]*.1,q[2]+Math.sin(a)*q[3]*.6,q[3]*lerp(.5,.18,t)])}
      wood.tube(path,8,(t,w)=>[.78+.22*Math.sin(w*2+k),.38,.35+.5*((k*7%10)/10),0],{flute:.15,phase:ph})
      if(o.root)o.root(o.feet?path[7]:path[0],a0,k,{creep,crawl,pillar,hang,R,r})
    }
    limbs.forEach((l,k)=>{for(let i=3;i<=16;i++){const q=l[i],b=l[i-1],d=[q[0]-b[0],q[1]-b[1],q[2]-b[2]],g=Math.hypot(...d)
      for(let j=0;j<(i>12?2:1);j++){const a=i*2.4+j*3+k,u=[d[0]/g*.6+Math.cos(a),R(-.1,.75),d[2]/g*.6+Math.sin(a)],m=Math.hypot(...u);grow(q,u.map(v=>v/m),R(1.7,2.9)*s*(o.bough||1),Math.max(.02,q[3]*.42),o.order??1,env)}
      if(o.aerial&&q[1]>3.4){const n=o.aerial*R(.3,2.2)|0;for(let j=0;j<n;j++){const x=q[0]+R(-.35,.35),z=q[2]+R(-.35,.35),free=q[1]-1.9;hang([x,q[1]-q[3]*.5,z],clip(R(.16,.9)*free,.5,o.drop||7),R(.7,1.7))}
        if(r()<.75)out.fringe.push([q[0],q[1]-q[3]*.7,q[2],Math.atan2(d[0],d[2]),R(.8,1.5),R(1,2.6)])}
      if(q[3]>.14&&r()<.4)out.ferns.push([q[0],q[1]+q[3]*.6,q[2],R(.4,.8)])
    }
    grow(l[16],[l[16][0]-l[15][0],.3,l[16][2]-l[15][2]].map((v,_,z)=>v/Math.hypot(...z)),2*s*(o.bough||1),Math.max(.02,l[16][3]*.8),1,env)})
    return{trunk,limbs}
  }
  return{...out,banyan,pillar,creep,crawl,hang,grow,tuft,R,r}
}
// Bundle of three fine roots, unit length downward, origin at the branch.
export function hangingRoot(seed){
  const r=random(seed),m=new Mesher()
  for(let k=0;k<2;k++){const l=k?.5+r()*.45:1,a=r()*tau,path=[],ph=r()*9,rad=k?.007:.013
    for(let i=0;i<=6;i++){const t=i/6;path.push([Math.cos(a)*.03*(1+t)+.035*Math.sin(t*9+ph)*t,-t*l,Math.sin(a)*.03*(1+t)+.035*Math.cos(t*8+ph)*t,rad*(1-t*.55)*(i===6?.2:1)])}
    m.tube(path,3,t=>[lerp(.75,1.05,t),.12,.75,.16*t*t],{flute:0})}
  return m.geometry()
}
