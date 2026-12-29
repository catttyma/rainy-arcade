// Shops: batched geometry builder, canvas sheets and drawing helpers shared by the shops* files.
import * as T from 'three/webgpu'
import {paint,label,random} from '../kit.js'

export const HEI='"Noto Sans TC","Microsoft JhengHei","PingFang TC",sans-serif'
export const KAI='"DFKai-SB","BiauKai","Kaiti TC","Microsoft JhengHei",serif'
export const MING='"Noto Serif TC","PMingLiU","Songti TC",serif'
export const LAT='Georgia,serif'

const M4=T.Matrix4,V=T.Vector3
const e=new T.Euler(),q=new T.Quaternion(),one=new V(1,1,1),p0=new V(),tmp=new M4(),nm=new T.Matrix3(),a=new V(),up=new V(0,1,0),d=new V()
const FACES=[ // normal, then corners as signs in uv order (0,0)(1,0)(1,1)(0,1)
  [[0,0,1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[0,0,-1],[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]],
  [[1,0,0],[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]],[[-1,0,0],[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]],
  [[0,1,0],[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]],[[0,-1,0],[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]]

// Collects geometry per material so that a shop with thousands of parts costs a handful of meshes.
// A `skin` is a material or a sheet cell {mat,u0,v0,u1,v1}.
export class Builder{
  constructor(){this.bins=new Map();this.m=new M4();this.fx=[0,0];this.q=1}
  at(x,y,z,ry,f,rx=0,rz=0){const old=this.m;this.m=old.clone().multiply(new M4().compose(p0.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),one));f();this.m=old}
  bin(skin){const m=skin.mat||skin;let b=this.bins.get(m);if(!b)this.bins.set(m,b={p:[],n:[],u:[],i:[],f:[]});return b}
  mat(x,y,z,rx,ry,rz){
    if(rx||ry||rz)tmp.compose(p0.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),one).premultiply(this.m)
    else{tmp.copy(this.m);const t=tmp.elements;t[12]+=t[0]*x+t[4]*y+t[8]*z;t[13]+=t[1]*x+t[5]*y+t[9]*z;t[14]+=t[2]*x+t[6]*y+t[10]*z}
    return tmp.elements
  }
  put(b,t,x,y,z,nx,ny,nz,u,v){
    b.p.push(t[0]*x+t[4]*y+t[8]*z+t[12],t[1]*x+t[5]*y+t[9]*z+t[13],t[2]*x+t[6]*y+t[10]*z+t[14])
    const a=t[0]*nx+t[4]*ny+t[8]*nz,c=t[1]*nx+t[5]*ny+t[9]*nz,s=t[2]*nx+t[6]*ny+t[10]*nz,l=1/(Math.hypot(a,c,s)||1)
    b.n.push(a*l,c*l,s*l);b.u.push(u,v);if(this.dyn)b.f.push(this.fx[0],this.fx[1])
  }
  // faces: how many of front, back, right, left, top, bottom to emit (goods skip back and bottom).
  box(s,x,y,z,w,h,dd,rx=0,ry=0,rz=0,goods=false){
    const b=this.bin(s),t=this.mat(x,y,z,rx,ry,rz),{u0=0,v0=0,u1=1,v1=1}=s,du=(u1-u0)*.06,dv=(v1-v0)*.06
    for(let k=0;k<6;k++){
      if(goods&&(k===1||k===5))continue
      const F=FACES[k],[nx,ny,nz]=F[0],o=b.p.length/3
      const U0=u0,V0=k>3?v1-dv:v0,U1=k===2||k===3?u0+du:u1,V1=v1
      for(let c=1;c<5;c++)this.put(b,t,F[c][0]*w/2,F[c][1]*h/2,F[c][2]*dd/2,nx,ny,nz,c===1||c===4?U0:U1,c<3?V0:V1)
      b.i.push(o,o+1,o+2,o,o+2,o+3)
    }
  }
  quad(s,x,y,z,w,h,rx=0,ry=0,rz=0){
    const b=this.bin(s),t=this.mat(x,y,z,rx,ry,rz),{u0=0,v0=0,u1=1,v1=1}=s,o=b.p.length/3
    for(let c=1;c<5;c++){const r=c===2||c===3,h2=c>2;this.put(b,t,r?w/2:-w/2,h2?h/2:-h/2,0,0,0,1,r?u1:u0,h2?v1:v0)}
    b.i.push(o,o+1,o+2,o,o+2,o+3)
  }
  // Tube or cone between two points; a cell wraps round it once.
  cyl(s,x1,y1,z1,x2,y2,z2,r,n=8,r2=r,caps=true){
    if(this.q<1){n=Math.max(4,Math.round(n*this.q));if(r<.012)n=3}
    const b=this.bin(s),{u0=0,v0=0,u1=1,v1=1}=s,L=d.set(x2-x1,y2-y1,z2-z1).length()
    q.setFromUnitVectors(up,d.divideScalar(L||1));const t=tmp.compose(p0.set(x1,y1,z1),q,one).premultiply(this.m).elements,o=b.p.length/3
    for(let i=0;i<=n;i++){const g=i/n*Math.PI*2+Math.PI,c=Math.sin(g),k=Math.cos(g),u=u0+(u1-u0)*i/n
      this.put(b,t,r*c,0,r*k,c,(r-r2)/L,k,u,v0);this.put(b,t,r2*c,L,r2*k,c,(r-r2)/L,k,u,v1)}
    for(let i=0;i<n;i++){const j=o+i*2;b.i.push(j,j+2,j+3,j,j+3,j+1)}
    if(caps)for(const [y,R,ny] of [[0,r,-1],[L,r2,1]]){if(R<.001)continue
      const c=b.p.length/3,cu=u0+(u1-u0)*.03,cv=v1-(v1-v0)*.03;this.put(b,t,0,y,0,0,ny,0,cu,cv)
      for(let i=0;i<=n;i++){const g=i/n*Math.PI*2;this.put(b,t,R*Math.sin(g),y,R*Math.cos(g),0,ny,0,cu,cv)}
      for(let i=1;i<=n;i++)ny>0?b.i.push(c,c+i,c+i+1):b.i.push(c,c+i+1,c+i)}
  }
  // Round picture or lid facing +Z.
  disc(s,x,y,z,r,n=24,rx=0,ry=0,rz=0,r0=0){
    n=Math.max(6,Math.round(n*this.q))
    const b=this.bin(s),t=this.mat(x,y,z,rx,ry,rz),{u0=0,v0=0,u1=1,v1=1}=s,o=b.p.length/3
    for(let i=0;i<=n;i++){const g=i/n*Math.PI*2,c=Math.cos(g),k=Math.sin(g);for(const R of [r0,r])this.put(b,t,R*c,R*k,0,0,0,1,u0+(u1-u0)*(.5+.5*c*R/r),v0+(v1-v0)*(.5+.5*k*R/r))}
    for(let i=0;i<n;i++){const j=o+i*2;b.i.push(j,j+1,j+3,j,j+3,j+2)}
  }
  ring(s,x,y,z,r,w,n=24,rx=0,ry=0,rz=0){this.at(x,y,z,ry,()=>{const g=new T.TorusGeometry(r,w,w<.006?3:this.q<1?4:6,Math.max(8,Math.round(n*this.q)));this.geo(s,g)},rx,rz)}
  // Ellipsoid; a cell is projected from the front, which puts faces on plush toys.
  ball(s,x,y,z,rx,ry=rx,rz=rx,n=9,h=6,rot=0){
    if(this.q<1){n=Math.max(5,Math.round(n*this.q));h=Math.max(3,Math.round(h*this.q))}
    const b=this.bin(s),t=this.mat(x,y,z,0,rot,0),{u0=0,v0=0,u1=1,v1=1}=s,o=b.p.length/3
    for(let j=0;j<=h;j++){const f=j/h*Math.PI,sy=Math.cos(f),sr=Math.sin(f)
      for(let i=0;i<=n;i++){const g=i/n*Math.PI*2,sx=sr*Math.sin(g),sz=sr*Math.cos(g)
        this.put(b,t,sx*rx,sy*ry,sz*rz,sx/rx,sy/ry,sz/rz,u0+(u1-u0)*(.5+sx*.49),v0+(v1-v0)*(.5+sy*.49))}}
    for(let j=0;j<h;j++)for(let i=0;i<n;i++){const k=o+j*(n+1)+i;if(j)b.i.push(k,k+n+1,k+1);if(j<h-1)b.i.push(k+1,k+n+1,k+n+2)}
  }
  geo(s,g){
    const b=this.bin(s),t=this.m.elements,o=b.p.length/3,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,{u0=0,v0=0,u1=1,v1=1}=s
    for(let i=0;i<P.count;i++)this.put(b,t,P.getX(i),P.getY(i),P.getZ(i),N.getX(i),N.getY(i),N.getZ(i),u0+(u1-u0)*(U?U.getX(i):.5),v0+(v1-v0)*(U?U.getY(i):.5))
    if(g.index)for(const k of g.index.array)b.i.push(o+k);else for(let i=0;i<P.count;i++)b.i.push(o+i)
  }
  tube(s,pts,r,seg=20,n=6,closed=false){this.geo(s,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new V(...v)),closed),seg,r,n,closed))}
  // Bent glass or wire with crisp corners.
  wire(s,pts,r,n=6){for(let i=1;i<pts.length;i++)this.cyl(s,...pts[i-1],...pts[i],r,n,r,i===1||i===pts.length-1)}
  static geometry(b){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(b.u,2));if(b.f.length)g.setAttribute('fx',new T.Float32BufferAttribute(b.f,2));g.setIndex(b.i);return g
  }
  flush(root){let n=0;for(const [m,b] of this.bins){root.add(new T.Mesh(Builder.geometry(b),m));n+=b.i.length/3}this.bins.clear();return n}
}

// Clean artwork of 2026, reused as the base of the aged 2126 sheets instead of being drawn twice.
export const drawn=new Map()
// One canvas that many small pictures share. cell() returns a skin for Builder.
export class Sheet{
  constructor(w,h,glow=0,rough=.55,bg='#888',defer=false){
    if(defer)this.queue=[]
    this.w=w;this.h=h;this.sky=new Uint16Array(w/8);this.cells=new Map()
    // A CPU canvas: thousands of small strokes flush far quicker than through the GPU process.
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=this.c=cv.getContext('2d',{willReadFrequently:true});c.fillStyle=bg;c.fillRect(0,0,w,h)
    this.mat=label(1,1,()=>{},glow,rough);this.cv=this.mat.userData.canvas=cv;this.keep=true
  }
  cell(name,w,h,draw){
    if(this.cells.has(name))return this.cells.get(name)
    const r={mat:this.mat,asp:w/h};this.cells.set(name,r)
    if(this.queue)this.queue.push({name,w,h,draw,r});else this.place(name,w,h,draw,r)
    return r
  }
  // Queued cells are placed tallest first, which wastes far less canvas.
  pack(){const q=this.queue.sort((a,b)=>b.h-a.h||b.w-a.w);this.queue=null;for(const {name,w,h,draw,r} of q)this.place(name,w,h,draw,r)}
  // Skyline packing in 8 px columns: the lowest place that is wide enough.
  find(w,h){
    const n=Math.ceil(w/8),K=this.sky;let best=null
    for(let i=0;i+n<=K.length;i++){let y=0;for(let j=i;j<i+n;j++)if(K[j]>y)y=K[j];if(y+h<=this.h&&(!best||y<best.y))best={i,n,x:i*8,y}}
    return best
  }
  place(name,w,h,draw,r){
    const s=this.find(w,h);if(!s){console.warn('shops sheet full: '+name+' '+w+'x'+h);Object.assign(r,{u0:0,u1:.01,v0:.99,v1:1});return}
    const {x,y,i,n}=s,c=this.c;this.sky.fill(y+h,i,i+n)
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);const k=w+'/'+name,old=drawn.get(k);if(old)c.drawImage(old.cv,old.x,old.y,w,h,0,0,w,h);else{draw(c,w,h);if(this.keep&&!draw.once)drawn.set(k,{cv:this.cv,x,y})}
    draw.age?.(c,w,h);c.restore()
    r.u0=(x+1)/this.w;r.u1=(x+w-1)/this.w;r.v1=1-(y+1)/this.h;r.v0=1-(y+h-1)/this.h
  }
  // Applies age to everything drawn so far.
  wash(f){this.c.save();f(this.c,this.w,this.h);this.c.restore()}
}

export const rect=(c,f,x,y,w,h,r=0)=>{c.fillStyle=f;if(r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}else c.fillRect(x,y,w,h)}
export const line=(c,s,w,...p)=>{c.strokeStyle=s;c.lineWidth=w;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke()}
export const circle=(c,f,x,y,r,s,w)=>{c.beginPath();c.arc(x,y,r,0,7);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
export function text(c,s,x,y,size,color='#222',{w=700,f=HEI,a='center',max,sx=1,ls=0}={}){
  c.font=`${w} ${size}px ${f}`;c.fillStyle=color;c.textAlign=a;c.textBaseline='middle';if(ls)c.letterSpacing=ls+'px'
  if(max){const m=c.measureText(s).width*sx;if(m>max)sx*=max/m}
  if(sx!==1){c.save();c.translate(x,y);c.scale(sx,1);c.fillText(s,0,size*.04);c.restore()}else c.fillText(s,x,y+size*.04)
  if(ls)c.letterSpacing='0px'
}
// Fills a box with a line of lettering, stretching the glyphs as sign painters do.
export function fill(c,s,x,y,w,h,color,o={}){
  c.font=`${o.w||900} ${h}px ${o.f||HEI}`;c.letterSpacing=(o.ls||0)+'px';const m=c.measureText(s).width;c.letterSpacing='0px'
  const k=Math.min(1.32,w/m),size=k<.68?h*k/.68:h
  text(c,s,x+w/2,y+h/2,size,color,{w:o.w||900,f:o.f,sx:Math.min(1.32,w/(m*size/h)),ls:o.ls?o.ls*size/h:0})
}
// One glyph per row, each stretched into its share of the column.
export function column(c,s,x,y,w,h,color,o={}){
  const g=[...s],k=h/g.length,size=Math.min(k*.97,w*1.3);c.textAlign='center'
  g.forEach((t,i)=>text(c,t,x+w/2,y+k*(i+.5),size,color,{w:o.w||900,f:o.f,sx:Math.min(1.3,w/size)}))
}
export function gradient(c,x0,y0,x1,y1,...s){const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach((v,i)=>g.addColorStop(i/(s.length-1),v));return g}

// Simple pictograms, drawn in a circle of radius r.
export function icon(c,k,x,y,r,f='#fff',b='#c00'){
  c.save();c.translate(x,y);c.scale(r/50,r/50);c.lineCap=c.lineJoin='round';c.fillStyle=f;c.strokeStyle=f;c.lineWidth=7
  const P=(...p)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])}
  const O=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,7)}
  if(k==='cross'){c.fillRect(-15,-44,30,88);c.fillRect(-44,-15,88,30)}
  else if(k==='bowl'){c.beginPath();c.arc(0,0,42,0,Math.PI);c.fill();c.fillRect(-18,40,36,7);P(-10,-8,26,-46);c.stroke();P(4,-8,38,-40);c.stroke();for(const i of[-28,-12]){c.beginPath();c.moveTo(i,-10);c.bezierCurveTo(i-10,-20,i+10,-28,i,-40);c.stroke()}}
  else if(k==='cup'){P(-26,-20,26,-20,18,44,-18,44);c.closePath();c.fill();c.fillRect(-32,-28,64,9);P(4,-28,14,-50);c.stroke();c.fillStyle=b;for(const[u,v]of[[-9,34],[2,36],[10,30],[-3,25],[-12,22]]){O(u,v,4.4);c.fill()}}
  else if(k==='glasses'){O(-24,0,19);c.stroke();O(24,0,19);c.stroke();P(-6,-4,6,-4);c.stroke();P(-42,-6,-49,-14);c.stroke();P(42,-6,49,-14);c.stroke()}
  else if(k==='clock'){O(0,0,42);c.stroke();P(0,-26,0,0,19,11);c.stroke()}
  else if(k==='scissors'){O(-20,30,12);c.stroke();O(20,30,12);c.stroke();P(-14,20,18,-44);c.stroke();P(14,20,-18,-44);c.stroke()}
  else if(k==='claw'){c.fillRect(-5,-50,10,26);O(0,-20,13);c.fill();P(-9,-14,-32,8,-18,40);c.stroke();P(9,-14,32,8,18,40);c.stroke();P(0,-8,0,34);c.stroke()}
  else if(k==='gear'){for(let i=0;i<8;i++){c.rotate(Math.PI/4);c.fillRect(-9,-48,18,24)}O(0,0,34);c.fill();c.fillStyle=b;O(0,0,15);c.fill()}
  else if(k==='book'){P(0,-28,-44,-38,-44,30,0,42,44,30,44,-38);c.closePath();c.fill();c.strokeStyle=b;c.lineWidth=5;P(0,-26,0,40);c.stroke()}
  else if(k==='leaf'){c.beginPath();c.moveTo(-34,38);c.bezierCurveTo(-50,-30,10,-46,42,-42);c.bezierCurveTo(46,8,16,44,-22,28);c.fill();c.strokeStyle=b;c.lineWidth=4;P(-40,46,22,-22);c.stroke()}
  else if(k==='bubble'){O(-12,10,30);c.stroke();O(24,-22,17);c.stroke();O(28,24,9);c.stroke();c.beginPath();c.arc(-12,10,19,3.4,4.5);c.stroke()}
  else if(k==='fruit'){O(0,8,36);c.fill();c.fillRect(-3,-42,7,18);c.beginPath();c.ellipse(18,-34,17,8,-.4,0,7);c.fill()}
  else if(k==='wheel'){O(0,0,40);c.lineWidth=11;c.stroke();c.lineWidth=5;for(let i=0;i<6;i++){c.rotate(Math.PI/3);P(0,0,0,-36);c.stroke()}O(0,0,9);c.fill()}
  else if(k==='mic'){O(14,-20,21);c.fill();P(2,-6,-34,40);c.lineWidth=13;c.stroke()}
  else if(k==='coin'){O(0,0,44);c.fill();c.fillStyle=b;c.fillRect(-14,-14,28,28)}
  else if(k==='incense'){for(const i of[-16,0,16]){P(i,44,i*.7,-14);c.stroke();c.beginPath();c.moveTo(i*.7,-20);c.bezierCurveTo(i-12,-30,i+12,-38,i*.6,-50);c.lineWidth=4;c.stroke();c.lineWidth=7}c.fillRect(-32,32,64,16)}
  else if(k==='tooth'){P(-34,-30,-16,-42,0,-34,16,-42,34,-30,32,4,18,44,8,14,-8,14,-18,44,-32,4);c.closePath();c.fill()}
  else if(k==='moon'){O(0,0,42);c.fill();c.fillStyle=b;O(18,-10,34);c.fill()}
  else if(k==='star'){c.beginPath();for(let i=0;i<10;i++){const g=i*Math.PI/5,R=i%2?19:47;c.lineTo(R*Math.sin(g),-R*Math.cos(g))}c.fill()}
  else if(k==='nut'){c.beginPath();c.ellipse(0,6,28,38,0,0,7);c.fill();c.fillStyle=b;P(-20,-20,0,-46,20,-20,0,-8);c.fill()}
  c.restore()
}
export {random}
