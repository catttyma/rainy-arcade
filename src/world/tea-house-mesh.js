// Modelling helpers of the tea house: timbers with grain along their length, dry stone, weatherboards, wall frames.
import * as T from 'three/webgpu'
import {paint,label,random} from '../kit.js'
import {Builder} from './buildings-mesh.js'
export const mix=(a,b,t)=>a+(b-a)*t
export const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
// Soft value noise, about 0..1: where a century ate through a surface. Same answer in every module and era.
const h2=(i,j)=>{let t=Math.imul(i*374761+j*668265+1013,1274126177);t^=t>>>13;t=Math.imul(t,1103515245);return((t^t>>>16)>>>0)/4294967296}
export function blot(x,y){const i=Math.floor(x),j=Math.floor(y),a=smooth(0,1,x-i),b=smooth(0,1,y-j);return mix(mix(h2(i,j),h2(i+1,j),a),mix(h2(i,j+1),h2(i+1,j+1),a),b)}
// Roof planes. The lookout looks over them: ridge <= 10.5 and <= 9.8.
export const roofY=z=>10.44-.284*Math.abs(z-9.8),bridgeY=z=>9.42-.225*Math.abs(z-13)

export class Kit extends Builder{
  constructor(seed=1){super();this.r=random(seed)}
  at(m,z){let s=this.map.get(m);if(!s)this.map.set(m,s=new Map());const k=z<15.06?0:1;let b=s.get(k);if(!b)s.set(k,b=super.at.call({map:new Map()},m,0));return b}
  box(m,x,y,z,sx,sy,sz){this.rbox(m,x,y,z,sx,sy,sz)}
  span(m,x0,x1,y0,y1,z0,z1){if(x1-x0>.001&&y1-y0>.001&&z1-z0>.001)this.rbox(m,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0)}
  // Squared timber from a to b: h along `up`, w across. The grain texture (3.2 m x .8 m) runs along it, cut at random.
  plank(m,a,b,w,h,up=[0,1,0]){
    let tx=b[0]-a[0],ty=b[1]-a[1],tz=b[2]-a[2];const l=Math.hypot(tx,ty,tz);if(l<.004)return;tx/=l;ty/=l;tz/=l
    let sx=ty*up[2]-tz*up[1],sy=tz*up[0]-tx*up[2],sz=tx*up[1]-ty*up[0];const k=Math.hypot(sx,sy,sz)||1;sx/=k;sy/=k;sz/=k
    const nx=sy*tz-sz*ty,ny=sz*tx-sx*tz,nz=sx*ty-sy*tx,q=this.at(m,(a[2]+b[2])/2),us=Math.min(1,l/3.2),u0=this.r()*(1-us);q.room(24,36)
    for(let i=0;i<4;i++){
      const c=[1,0,-1,0][i],s=[0,1,0,-1][i],fx=c*sx+s*nx,fy=c*sy+s*ny,fz=c*sz+s*nz,gx=-s*sx+c*nx,gy=-s*sy+c*ny,gz=-s*sz+c*nz,d=c?w/2:h/2,e=c?h/2:w/2,deck=m.userData.boards&&e>d,vs=deck?.25:Math.min(1,e*2.5),v0=deck?(this.r()*4|0)/4:this.r()*(1-vs),o=q.n
      for(let j=0;j<4;j++){const p=j===1||j===2?b:a,g=j<2?-e:e;q.v(p[0]+fx*d+gx*g,p[1]+fy*d+gy*g,p[2]+fz*d+gz*g,fx,fy,fz,u0+(p===b?us:0),v0+(j<2?0:vs))}
      q.f(o,o+1,o+2);q.f(o,o+2,o+3)
    }
    for(const e of [1,-1]){const p=e>0?b:a,o=q.n;for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]])q.v(p[0]+(sx*i*w+nx*j*h)/2,p[1]+(sy*i*w+ny*j*h)/2,p[2]+(sz*i*w+nz*j*h)/2,tx*e,ty*e,tz*e,.004,.5+j*.1);e>0?(q.f(o,o+2,o+1),q.f(o,o+3,o+2)):(q.f(o,o+1,o+2),q.f(o,o+2,o+3))}
  }
  log(m,a,b,r,n=10){const k=this.r()*6;this.tube(m,Array.from({length:5},(_,i)=>{const t=i/4,w=Math.sin(t*5+k)*r*.12;return[mix(a[0],b[0],t),mix(a[1],b[1],t)+w,mix(a[2],b[2],t)+w*.6]}),n,(t,j)=>r*(1.05-.12*t+.05*Math.sin(j*2.1+k)),true)}
  // Rounded lump of stone.
  rock(m,x,y,z,a,b=a,c=a,n=8){const k=this.r()*9,s=this.r()*3;this.surf(m,n,n>>1,(u,v)=>{const t=-u*Math.PI*2,e=(v-.5)*Math.PI,f=1+.16*Math.sin(t*2+k)+.1*Math.sin(t*3+e*3+k*2),q=Math.cos(e);return[x+Math.cos(t+s)*q*a*f,y+Math.sin(e)*b*(1+.08*Math.sin(t*2+k)),z+Math.sin(t+s)*q*c*f]})}
  // Old light railway iron.
  iron(m,a,b,k=1){const up=[0,1,0],at=d=>[[a[0],a[1]+d*k,a[2]],[b[0],b[1]+d*k,b[2]]];this.plank(m,...at(.006),.072*k,.012*k,up);this.plank(m,...at(.036),.014*k,.05*k,up);this.plank(m,...at(.069),.038*k,.02*k,up)}
  chain(m,pts,size=.052){ // links along a polyline
    const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),false,'catmullrom',.2),L=c.getLength(),n=Math.max(2,Math.round(L/(size*1.35))),t=new T.Vector3(),p=new T.Vector3()
    for(let i=0;i<n;i++){c.getPointAt((i+.5)/n,p);c.getTangentAt((i+.5)/n,t);const flat=i%2;let s=[-t.z,0,t.x],l=Math.hypot(...s);s=l<.05?[1,0,0]:s.map(v=>v/l);if(!flat)s=[s[1]*t.z-s[2]*t.y,s[2]*t.x-s[0]*t.z,s[0]*t.y-s[1]*t.x]
      this.tube(m,Array.from({length:9},(_,j)=>{const a=j/8*Math.PI*2,q=Math.cos(a)*size*.95,w=Math.sin(a)*size*.5;return[p.x+t.x*q+s[0]*w,p.y+t.y*q+s[1]*w,p.z+t.z*q+s[2]*w]}),4,size*.17)}
  }
  // Upright picture on a wall side, seen from outside of it.
  pic(m,S,u,v,d,w,h){const k=S.rev?-w/2:w/2;this.quad(m,S.P(u-k,v-h/2,d),S.P(u+k,v-h/2,d),S.P(u+k,v+h/2,d),S.P(u-k,v+h/2,d))}
}
// One face of a wall. axis: the world axis it runs along; `u` is that world coordinate, v world height, d metres out of the face.
export const side=(axis,at,out)=>axis==='x'?{axis,at,out,rev:out<0,P:(u,v,d)=>[u,v,at+out*d]}:{axis,at,out,rev:out>0,P:(u,v,d)=>[at+out*d,v,u]}
export const boxOn=(K,S,m,u0,u1,v0,v1,d0,d1)=>{const a=S.P(u0,v0,d0),b=S.P(u1,v1,d1);K.span(m,Math.min(a[0],b[0]),Math.max(a[0],b[0]),v0,v1,Math.min(a[2],b[2]),Math.max(a[2],b[2]))}
export const bands=(v0,v1,holes)=>[...new Set([v0,v1,...holes.flatMap(h=>[h[2],h[3]])])].filter(v=>v>=v0&&v<=v1).sort((a,b)=>a-b)
export function segs(u0,u1,holes,v){let s=[[u0,u1]];for(const h of holes)if(v>h[2]&&v<h[3])s=s.flatMap(([a,b])=>h[1]<=a||h[0]>=b?[[a,b]]:[[a,h[0]],[h[1],b]].filter(q=>q[1]-q[0]>.01));return s}
export const rects=(u0,u1,v0,v1,holes,f)=>{const b=bands(v0,v1,holes);for(let i=1;i<b.length;i++)for(const [p,q] of segs(u0,u1,holes,(b[i-1]+b[i])/2))f(p,q,b[i-1],b[i])}

// Coursed stone, every block a rounded pillow. holes: [u0,u1,v0,v1].
export function stone(K,S,u0,u1,v0,v1,holes,mats,seed,{size=.27,keep}={}){
  const r=random(seed),g=[0,.09,.36,.68,.92,1],B=bands(v0,v1,holes)
  for(let i=1;i<B.length;i++){
    const n=Math.max(1,Math.round((B[i]-B[i-1])/size));let y=B[i-1];const w=Array.from({length:n},()=>.55+r()),sum=w.reduce((a,b)=>a+b)
    // Beds wander: neighbouring courses share the same wavy line.
    const bed=(u,q,k)=>k>0&&k<n?q+(blot(u*1.9+k*7.3,seed+k*3.7)-.5)*size*.62:q
    for(let k=0;k<n;k++){
      const h=w[k]/sum*(B[i]-B[i-1]),y1=y+h,Y=y
      for(const [p,q] of segs(u0,u1,holes,y+h/2)){
        let a=p,first=k%2,lean=0;while(a<q-.01){
          let l=first?.2+r()*.1:.13+h*(.5+r()*1.9);first=0;if(q-a-l<.18)l=q-a
          const b=a+l,slant=b<q-.01?(r()-.5)*.09:0,was=lean,out=.012+r()*.04,jit=()=>(r()-.5)*.03,J=Array.from({length:4},()=>[jit(),jit()]),t1=(r()-.5)*.05,t2=(r()-.5)*.04,m=mats[r()*mats.length|0],ph=r()*9
          if(!keep||keep((a+b)/2,y+h/2))K.surf(m,5,5,(s,t)=>{
            const e=g[Math.round(s*5)],f=g[Math.round(t*5)],E=e===0||e===1,F=f===0||f===1,c=(1-e)*(1-f),z=e*(1-f),x=e*f,o=(1-e)*f
            const u=mix(a+.006+was*(f-.5),b-.006+slant*(f-.5),e)+(E?0:J[0][0]*c+J[1][0]*z+J[2][0]*x+J[3][0]*o),v=mix(bed(mix(a,b,e),Y,k)+.005,bed(mix(a,b,e),y1,k+1)-.005,f)+(F?0:J[0][1]*c+J[1][1]*z+J[2][1]*x+J[3][1]*o)
            return S.P(S.rev?a+b-u:u,v,E||F?(E&&F?-.045:-.028):out+t1*(e-.5)+t2*(f-.5)+Math.sin(e*7+f*5+ph)*.006)
          })
          lean=slant;a=b
        }
      }
      y=y1
    }
  }
}
// Lapped weatherboards. alive(u,v) decides what is left of them; top(u) optionally cuts them under a roof slope.
export function clad(K,S,u0,u1,v0,v1,holes,mats,seed,{alive=()=>true,top,row=.165,d=.02}={}){
  const r=random(seed),B=bands(v0,v1,holes),up=S.axis==='x'?[0,1,-.1*S.out]:[-.1*S.out,1,0]
  for(let i=1;i<B.length;i++){
    const n=Math.max(1,Math.round((B[i]-B[i-1])/row)),h=(B[i]-B[i-1])/n
    for(let k=0;k<n;k++){
      const v=B[i-1]+(k+.5)*h;let s=segs(u0,u1,holes,v)
      if(top){const e=[];for(const [a,b] of s){let p=null;for(let u=a;u<=b+.001;u+=.05){const ok=top(u)>v+h*.45;if(ok&&p===null)p=u;if((!ok||u+.05>b)&&p!==null){if(u-p>.08)e.push([p,Math.min(u,b)]);p=null}}}s=e}
      for(const [a,b] of s){let p=a+0;while(p<b-.01){let q=p+1.3+r()*1.8;if(b-q<.6)q=b;const m=mats[r()<.07?1:0]||mats[0],t=(r()-.5)*.012,x=r(),e=q-.004
        // What is left of a rotten board: the pieces between the bites.
        let c=null;const step=(q-p)/6;for(let j=0;j<=6;j++){const u=p+j*step,on=j<6&&alive(u+step/2,v);if(on&&c===null)c=u;if(!on&&c!==null){const f=Math.min(u,e);K.plank(m,S.P(c,v+(x<.1?t*2:0),d),S.P(f,v+t,d),.02,h*1.16,up);c=null}}
        p=q}}
    }
  }
}
// Weathered timber as a picture, 3.2 m x .8 m, grain along u.
export function grain(base,seed,{dark=1,wear=.5,nails=0,boards=false}={}){
  const m=label(1024,256,(c,W,H)=>{
    const r=random(seed);c.fillStyle=base;c.fillRect(0,0,W,H);c.lineCap='round'
    for(let i=0;i<40;i++){c.fillStyle=r()<.55?`rgba(8,5,3,${.1*dark*r()})`:`rgba(255,226,180,${.07*r()})`;c.fillRect(0,r()*H,W,4+r()*30)}
    for(let i=0;i<520;i++){
      const y=r()*H,x=r()*W-200,l=120+r()*700,a=r()*6,k=.4+r()*2.2,t=r();c.strokeStyle=t<.62?`rgba(10,6,3,${(.08+r()*.26)*dark})`:`rgba(255,232,196,${.03+r()*.1})`;c.lineWidth=.4+r()*r()*2.6
      c.beginPath();for(let j=0;j<=6;j++){const u=x+l*j/6;c.lineTo(u,y+Math.sin(u*.011+a)*k+Math.sin(u*.031+a*2)*k*.4)}c.stroke()
    }
    for(let i=0;i<7;i++){const x=r()*W,y=r()*H,q=3+r()*5;for(let j=5;j;j--){c.strokeStyle=`rgba(12,6,3,${.16*dark})`;c.lineWidth=1.6;c.beginPath();c.ellipse(x,y,q*j*.75+2,q*j*.34+1,0,0,7);c.stroke()}c.fillStyle=`rgba(14,7,3,${.6*dark})`;c.beginPath();c.ellipse(x,y,q,q*.6,0,0,7);c.fill()}
    for(let i=0;i<30*wear;i++){const x=r()*W,y=r()*H,g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,r()<.5?`rgba(255,228,186,${.13*r()})`:`rgba(6,4,3,${.24*r()*dark})`);g.addColorStop(1,'rgba(0,0,0,0)');c.save();c.translate(x,y);c.scale(60+r()*160,8+r()*26);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}
    for(let i=0;i<26;i++){c.strokeStyle=`rgba(5,3,2,${.5*dark})`;c.lineWidth=.7+r();const x=r()*W,y=r()*H;c.beginPath();c.moveTo(x,y);c.lineTo(x+40+r()*150,y+(r()-.5)*4);c.stroke()}
    for(let i=0;i<nails;i++){const x=r()*W,y=r()*H;c.fillStyle='rgba(60,24,10,.35)';c.fillRect(x-1,y,26,2.4);c.fillStyle='rgba(10,6,5,.85)';c.beginPath();c.arc(x,y,1.7,0,7);c.fill()}
    // Four floorboards: seams belong to the picture, so that they blur with distance instead of flickering.
    if(boards)for(let i=0;i<4;i++){c.fillStyle=`rgba(${r()<.5?'10,6,3':'255,220,170'},${.16*r()})`;c.fillRect(0,i*64,W,64);for(const [y,h,a] of [[0,.8,.75],[.8,1.6,.2],[61.6,1.6,.2],[63.2,.8,.75]]){c.fillStyle=`rgba(8,5,3,${a})`;c.fillRect(0,i*64+y,W,h)}}
  },0,.7)
  m.userData.boards=boards;return m
}
const old=new T.Color(0x77756a),tmp=new T.Color()
export function palette(ctx){
  const L=ctx.later,f=(c,k=.45)=>L?tmp.set(c).lerp(old,k).getHex():c,p=(c,r,m,o)=>paint(f(c),r,m,o)
  return{
    beam:grain(L?'#5d564b':'#543a27',3,{dark:L?.9:1.1}),floor:grain(L?'#7d7566':'#94683f',4,{wear:1.4,nails:22}),deck:grain(L?'#7d7566':'#8c6239',14,{wear:1.6,nails:26,boards:true}),deck2:grain(L?'#857d6d':'#9c7650',15,{wear:.9,dark:.8,nails:14,boards:true}),wall:grain(L?'#6d695f':'#665140',5,{dark:1.15,wear:1.3,nails:16}),fresh:grain(L?'#857d6d':'#8a6b48',6,{dark:.7,nails:10}),
    stones:[0x67625a,0x716a5c,0x5b5a56,0x7a6b55,0x565450,0x6b5f50].map(c=>p(c,.86,0,{finish:'concrete'})),mortar:paint(L?0x3b3a32:0x26241f,.95),earth:p(0x4b4037,.95,0,{finish:'concrete'}),
    plaster:p(0xc9bda2,.92,0,{finish:'plaster'}),lath:p(0x8a7147,.8),core:paint(L?0x4a463b:0x1c1712,.95),
    felt:[0x4a4a4d,0x3b3b3e,0x55524e].map(c=>paint(L?tmp.set(c).lerp(old,.22).getHex():c,.86,0,{finish:'asphalt'})),tar:paint(L?0x25241f:0x101012,L?.8:.3),rust:paint(0x6e3b22,.85,.3,{finish:'rust'}),iron:paint(L?0x5a3b28:0x2a2a2b,.6,.5,{finish:L?'rust':'plain'}),
    brass:paint(L?0x5f6a50:0xa98544,.4,.8),jar:[0x8a5a38,0x55644f,0x3c4d58,0xb9a883,0x6d3b2a].map(c=>p(c,.28)),tin:[0x7c2f22,0x2f5548,0xa57a35,0x31465a].map(c=>p(c,.42,.35)),paper:p(0xd9cba8,.95),cloth:[0x30486a,0x7a7463,0x5c3830].map(c=>p(c,.95)),
    charcoal:paint(L?0x24231f:0x0f0f10,.72),bamboo:[0xa98a52,0x8d6d3c,0x6d5533].map(c=>p(c,.7)),enamel:p(0x24473d,.3),white:p(0xd8d4c4,.4),bulb:paint(0xffc37a,.3,0,{glow:9}),bulbDim:paint(0xffb060,.3,0,{glow:4}),dead:paint(0x9a9788,.2),
    stones2:[0x706b62,0x80766a,0x625f5a].map(c=>p(c,.88,0,{finish:'concrete'})),black:paint(0x0b0c0d,.5),dirty:paint(0x3b4038,.35),weak:paint(0xffb562,.6,0,{glow:.34}),
  }
}
