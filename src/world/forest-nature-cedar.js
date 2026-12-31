// The cedar: its foliage and bark as textures, the two materials, and the shapes of trunk, bough and crown.
// Foliage of a cedar is not leaves but ropes: thin shoots set all round with short curved needles.
import * as T from 'three/webgpu'
import {Fn,attribute,cross,dFdx,dFdy,dot,faceDirection,float,fract,length,log2,max,mix,normalLocal,normalWorldGeometry,output,positionLocal,positionView,positionWorld,pow,clamp,sin,smoothstep,texture,transformNormalToView,uniform,uv,varying,vec2,vec3,vec4} from 'three/tsl'
import {noiseA,seconds,sunVector} from '../engine/shared.js'
import {partLeaves} from '../engine/walker.js'
import {gustAt,windDir} from '../engine/wind.js'
import {random} from '../kit.js'
import {Mesher,clip,leafMaterial,lerp,smooth,stir,tau} from './nature-parts.js'

// ---------------------------------------------------------------- textures
const S=512
let leaves,bark
// Four cells: 0 a whole bough from above, 1 a looser hanging one, 2 one shoot (right) and plain twig bark (left), 3 a dense clump of tips.
export function cedarLeaves(){
  if(leaves)return leaves
  const cv=document.createElement('canvas');cv.width=cv.height=S*2;const c=cv.getContext('2d'),r=random(4711),R=(a,b)=>a+(b-a)*r();c.lineCap='round'
  const at=(i,f)=>{c.save();c.translate(i%2*S,(i>>1)*S);c.beginPath();c.rect(3,3,S-6,S-6);c.clip();f();c.restore()}
  const hsl=(h,s,l)=>`hsl(${h},${s}%,${l}%)`
  // Shoot from (x,y) along angle a (0 up), curling towards `to`: a rope of needles, darker inside, fresh at the tip.
  const shoot=(x,y,a,len,w,to,dark=0,step=3.3,fine=1.45)=>{
    const n=Math.max(4,len/step|0),hue=R(86,112),pts=[];let px=x,py=y,q=a
    for(let i=0;i<=n;i++){pts.push([px,py,q]);q+=(to-a)/n+R(-.03,.03);px+=Math.sin(q)*len/n;py-=Math.cos(q)*len/n}
    c.strokeStyle=hsl(hue-20,28,17-dark*4);c.lineWidth=Math.max(1.4,w*.32);c.beginPath();pts.forEach(([u,v],i)=>i?c.lineTo(u,v):c.moveTo(u,v));c.stroke()
    pts.forEach(([u,v,g],i)=>{const t=i/n;for(let k=0;k<4;k++){const s=k%2?1:-1,o=g+s*R(.35,.95),l=w*R(.7,1.3)*(1-t*.45),L=lerp(19,34,t*t*.6+r()*.4)-dark*7+(k>1?4:0)
      c.strokeStyle=hsl(hue+R(-8,8)-t*12,R(34,50),L);c.lineWidth=fine;c.beginPath();c.moveTo(u,v);c.quadraticCurveTo(u+Math.sin(o)*l*.7,v-Math.cos(o)*l*.7,u+Math.sin(o-s*.35)*l,v-Math.cos(o-s*.35)*l);c.stroke()}})
    return pts}
  const bough=droop=>{
    c.strokeStyle='#4a3626';c.lineWidth=8;c.beginPath();c.moveTo(256,510);c.quadraticCurveTo(250,300,258,60);c.stroke()
    // Air between the sprays: from afar the card must still read as a bough and not as one broad leaf.
    for(let i=0;i<15;i++){const pass=1,t=(i+.4)/15,y=492-t*420,s=i%2?1:-1,L=lerp(205,64,Math.pow(t,1.15))*(t<.12?.75:1)*R(.86,1.08),a=s*lerp(1.12,.55,t),x=256+s*3
      const p=shoot(x,y,a,L,11,a*(droop?.55:.72),pass?0:.6)
      for(let k=1;k<9;k++){const u=k/9,b=p[u*(p.length-1)|0],e=k%2?1:-1;shoot(b[0],b[1],b[2]+e*R(.5,.8),L*lerp(.33,.13,u)*R(.8,1.2),8,b[2]+e*.25,pass?0:.6)}}
    shoot(256,130,0,112,12,.06)}
  at(0,()=>bough(false));at(1,()=>bough(true))
  at(2,()=>{const g=c.createLinearGradient(0,0,130,0);g.addColorStop(0,'#33231a');g.addColorStop(.5,'#7a5a42');g.addColorStop(1,'#33231a');c.fillStyle=g;c.fillRect(0,0,130,512);for(let i=0;i<160;i++){c.fillStyle=r()<.5?'rgba(20,12,8,.35)':'rgba(170,140,110,.25)';c.fillRect(r()*130,r()*512,2+r()*3,20+r()*70)}
    for(let k=0;k<2;k++)shoot(340,506,0,470,k?84:104,.04,k?0:.7,4.6,k?4:4.6)})
  at(3,()=>{for(let i=0;i<105;i++){const k=i/105,a=R(-1.5,1.5),q=Math.sqrt(r())*190,x=256+Math.sin(a*2.1)*q,y=270+Math.cos(i)*q*.95;shoot(x,y,a*.8,R(70,135),12,a*.35,(1-k)*.9)}})
  const t=new T.CanvasTexture(cv);t.colorSpace=T.NoColorSpace;t.premultiplyAlpha=true;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=8;return leaves=t
}
const rect=[[0,.5,.5,1],[.5,.5,1,1],[.17,0,.4995,.5],[.5,0,1,.5]],twigUV=[.025,.02,.105,.48],inset=.004
const at=(i,u,v)=>{const [a,b,c,d]=i<0?twigUV:rect[i];return[lerp(a+inset,c-inset,u),lerp(b+inset,d-inset,v)]}
// Bark in long fibrous strips: rg slope, b tone, a depth of the cracks. One tile: a metre around, two and a half up.
export function cedarBark(){
  if(bark)return bark
  const N=512,r=random(815),z=new Float32Array(N*N),tone=new Float32Array(N*N),gap=new Float32Array(N*N),d=new Uint8Array(N*N*4)
  const field=(nx,ny)=>{const g=Float32Array.from({length:nx*ny},r),o=new Float32Array(N*N);for(let y=0,p=0;y<N;y++){const v=y*ny/N,j=v|0,f=v-j,s=f*f*(3-2*f),a=j*nx,b=(j+1)%ny*nx;for(let x=0;x<N;x++,p++){const u=x*nx/N,i=u|0,e=u-i,t=e*e*(3-2*e),k=(i+1)%nx,m=g[a+i]+(g[a+k]-g[a+i])*t;o[p]=m+(g[b+i]+(g[b+k]-g[b+i])*t-m)*s}}return o}
  const warp=field(7,5),w2=field(16,11),A=field(26,5),B=field(47,9),fib=field(128,14),grit=field(128,100),low=field(5,4)
  const get=(f,x,y)=>{const i=Math.floor(x),t=x-i,b=(y&N-1)*N;return f[b+(i&N-1)]*(1-t)+f[b+(i+1&N-1)]*t}
  for(let y=0,p=0;y<N;y++)for(let x=0;x<N;x++,p++){const s=x+(warp[p]-.5)*62+(w2[p]-.5)*22,a=1-Math.abs(get(A,s,y)*2-1),b=1-Math.abs(get(B,s,y)*2-1),c=Math.max(smooth(.72,.99,a),smooth(.8,1,b)*.62),f=get(fib,s,y)
    gap[p]=c;z[p]=(1-c)*30+f*9+low[p]*8+grit[p]*1.5;tone[p]=clip(.2+(1-c)*.42+(f-.5)*.5+(low[p]-.5)*.32+(grit[p]-.5)*.12)}
  for(let y=0,p=0;y<N;y++)for(let x=0;x<N;x++,p++){const o=p*4,l=y*N+(x-1&N-1),e=y*N+(x+1&N-1),u=(y+1&N-1)*N+x,w=(y-1&N-1)*N+x,q=v=>Math.max(0,Math.min(255,v));d[o]=q(128+(z[e]-z[l])*5);d[o+1]=q(128+(z[u]-z[w])*3);d[o+2]=q(tone[p]*255);d[o+3]=q(gap[p]*255)}
  const t=new T.DataTexture(d,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return bark=t
}

// ---------------------------------------------------------------- materials
export const feet=uniform(0) // height of the ground under the walker: plants give way on every level
const breeze=(p,w,k)=>{const g=gustAt(p).toVar(),b=sin(seconds.mul(1.1).add(p.x.mul(1.1)).add(p.y.mul(.7)).add(p.z.mul(.9))),c=sin(seconds.mul(.8).add(p.x.mul(.6)).sub(p.z.mul(.8)))
  return vec3(g.mul(windDir[0]).add(b.mul(g).mul(.35)),b.mul(g).mul(-.18),g.mul(windDir[1]).add(c.mul(g).mul(.4))).mul(w).mul(k)}
// The whole part of the weight is only the number of the leaf.
const bends=(m,k,crown)=>{const p=positionLocal,w=attribute('tint','vec4').a;m.positionNode=p.add(breeze(p,fract(w),k)).add(stir(p,w,.9,crown)).add(partLeaves(vec3(p.x,p.y.sub(feet),p.z),fract(w)));return m}
export const herbMaterial=(ctx,detail=true)=>{const m=bends(leafMaterial(ctx,{wet:ctx.now,detail}),.8,false);m.colorNode=m.colorNode.mul(ctx.now?vec3(.7,.7,.7):vec3(.80,.66,.72));return cool(ctx,m)}
// Outside the light grid its last cell and the lamp-lit reflection carry on for ever; at night leaves out there get their brightness in moonlight's colour.
const cool=(ctx,m)=>{if(ctx.now){const p=positionWorld,out=max(smoothstep(-19.5,-23.5,p.z),smoothstep(20,24,p.x.abs()),smoothstep(18,22,p.z)),l=dot(output.rgb,vec3(.3,.6,.1));m.outputNode=vec4(mix(output.rgb,vec3(.26,.40,.52).mul(l),out),output.a)}return m}
export function cedarMaterial(ctx){
  const m=bends(leafMaterial(ctx,{wet:ctx.now,canopy:true,atlasMap:false}),1.25,true),t=texture(cedarLeaves(),uv()),c=m.colorNode,s=uv().mul(S*2),a=dFdx(s),b=dFdy(s),L=max(0,log2(max(dot(a,a),dot(b,b))).mul(.5))
  m.colorNode=vec4(c.rgb.mul(pow(clamp(t.rgb.div(max(t.a,.02)),0,1),vec3(2.2))).mul(ctx.now?vec3(.64,.66,.62):vec3(.76,.66,.62)),t.a.mul(L.min(3).mul(.10).add(1)));m.alphaTest=.45;return cool(ctx,m)
}
// Wood of cedars. tint: r occlusion, g moss, b tone 0..1. uv in tiles of the bark.
export function cedarWood(ctx){
  const wet=ctx.now,m=new T.MeshStandardNodeMaterial(),a=attribute('tint','vec4'),q=uv(),p=positionWorld,g=normalWorldGeometry
  const s=texture(cedarBark(),q).toVar(),n=texture(noiseA,vec2(p.x.add(p.y.mul(.23)),p.z.sub(p.y.mul(.31))).mul(.41)).toVar(),f=texture(noiseA,vec2(p.x.add(p.z),p.y).mul(1.7)).toVar()
  const tone=mix(mix(vec3(.028,.017,.012),vec3(.21,.118,.074),s.b),vec3(.27,.225,.185).mul(s.b.mul(.8).add(.25)),smoothstep(.35,.75,n.b).mul(.62)).mul(a.b.mul(.7).add(.65))
  // Moss climbs from the foot on the damp side, thick in the cracks; crusts of pale lichen higher up.
  const side=g.x.mul(-sunVector.x).add(g.z.mul(-sunVector.z)).mul(.16),moss=smoothstep(.5,.74,n.r.mul(.42).add(f.b.mul(.2)).add(a.g.mul(.62)).add(g.y.mul(.3)).add(side).add(s.a.mul(.07))).mul(clamp(a.g.mul(3),0,1)).toVar()
  const crust=smoothstep(.58,.68,f.r.mul(.5).add(n.b.mul(.5))).mul(moss.oneMinus()).mul(.38),green=mix(vec3(.022,.038,.010),vec3(.115,.155,.036),clamp(f.b.mul(.9).add(s.b.mul(.3)).sub(.15),0,1))
  const col=mix(mix(tone,vec3(.27,.31,.25).mul(f.b.mul(.7).add(.4)),crust),green,moss)
  m.colorNode=col.mul(a.r).mul(wet?.62:1);m.roughnessNode=mix(float(wet?.58:.88).sub(s.b.mul(.12)),wet?.8:.96,moss)
  m.normalNode=Fn(()=>{
    const A=dFdx(positionView).toVar(),B=dFdy(positionView).toVar(),u=dFdx(q).toVar(),v=dFdy(q).toVar(),N=cross(A,B).toVar(),k=max(dot(N,N),1e-20),X=cross(B,N).toVar(),Y=cross(N,A).toVar(),U=X.mul(u.x).add(Y.mul(v.x)).div(k),V=X.mul(u.y).add(Y.mul(v.y)).div(k)
    const e=s.xy.sub(.502).mul(2),base=varying(transformNormalToView(normalLocal)).normalize().mul(faceDirection)
    return base.sub(U.normalize().mul(e.x).add(V.normalize().mul(e.y)).mul(mix(1.15,.45,moss)).mul(smoothstep(26,8,length(positionView)))).normalize()})()
  return m
}

// Stem of a tree fern: a felt of dark roots. The shared bark maps would take long to paint for ten thin stems.
export function stemMaterial(ctx){
  const m=new T.MeshStandardNodeMaterial({roughness:ctx.now?.6:.9}),a=attribute('tint','vec4'),q=uv(),n=texture(noiseA,vec2(q.x.mul(3),q.y.mul(.55))),f=texture(noiseA,q.mul(vec2(5,2.2)).add(.4))
  m.colorNode=mix(mix(vec3(.018,.011,.007),vec3(.115,.068,.040),smoothstep(.3,.75,n.r.mul(.6).add(f.b.mul(.4)))),vec3(.07,.10,.025),smoothstep(.55,.8,a.g.add(f.r.mul(.5)))).mul(a.r).mul(ctx.now?.6:1);return m
}
// ---------------------------------------------------------------- shapes
// A closed surface over (angle, row): P(a,j) -> [x,y,z], tint(a,j,p) -> [ao,moss,tone]. Normals come from the surface itself.
export function skin(m,sides,rows,P,tint,{across=1,up=y=>y/2.5}={}){
  const o=m.count,e=.02,sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
  for(let j=0;j<=rows;j++)for(let s=0;s<=sides;s++){const a=s/sides*tau,p=P(a,j),u=sub(P(a+e,j),P(a-e,j)),h=.05,v=sub(P(a,Math.min(rows,j+h)),P(a,Math.max(0,j-h))),n=[v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0]],l=Math.hypot(...n)||1,c=tint(a,j,p)
    m.v(p[0],p[1],p[2],n[0]/l,n[1]/l,n[2]/l,s/sides*across,up(p[1],j),c[0],c[1],c[2],0);if(j&&s){const A=o+(j-1)*(sides+1)+s-1,B=A+sides+1;m.i.push(A,B,A+1,A+1,B,B+1)}}
}
// Trunk of a cedar of the wood, 30 m high, .46 m thick at the root; its foot spreads into roots, the stem is never quite round.
export function trunk(v,near,from=0){
  const m=new Mesher(),r=random(90+v*7),q=(a,b)=>a+(b-a)*r(),H=30,R=.46,ph=r()*9,k=4+v%3,lean=[q(-.5,.5),q(-.5,.5)],sides=near?22:9,Y=near?[-.5,-.15,0,.12,.28,.5,.8,1.2,1.8,2.6,3.6,5,7,9.5,13,17,22,30]:[-.6,.05,.5,1.4,5,12,20,30]
  if(from)Y.splice(0,Y.findIndex(y=>y>from),from) // what lies below is carved: forest-carve.js
  const y=j=>{const i=Math.min(Y.length-2,j|0);return lerp(Y[i],Y[i+1],j-i)},mid=h=>{const t=Math.max(0,h)/H;return[lean[0]*t**1.5+.05*Math.sin(h*.5+ph),lean[1]*t**1.5+.05*Math.cos(h*.43+ph)]}
  const rad=(a,h)=>{const f=Math.exp(-Math.max(0,h+.1)*2.1),w=.5+.5*Math.sin(a*k+ph+.4*Math.sin(a*2+ph));return R*((1-Math.max(0,h)/H*.86)*(1+.045*Math.sin(a*5+ph+h*.12)+.03*Math.sin(a*9-ph))+f*(.22+.85*w**2))}
  skin(m,sides,Y.length-1,(a,j)=>{const h=y(j),c=mid(h),e=rad(a,h);return[c[0]+Math.cos(a)*e,h,c[1]+Math.sin(a)*e]},(a,j,p)=>[lerp(.55,1,smooth(-.1,.9,p[1]))*lerp(1,.8,smooth(9,20,p[1])),clip(.95-p[1]*.16,.12,.95),.5+.2*Math.sin(v*3)],{across:3})
  if(near)for(let i=0;i<9;i++){const h=q(1.7,10),a=r()*tau,c=mid(h),e=R*(1-h/H*.86)*.92,L=q(.12,.75),d=[Math.cos(a),q(-.35,.25),Math.sin(a)],w=q(.012,.026),P=t=>[c[0]+d[0]*(e+L*t),h+d[1]*L*t-.12*L*t*t,c[1]+d[2]*(e+L*t),w*(1.4-t)];m.tube([P(0),P(.5),P(1)],5,()=>[.75,.25,.75,0],{flute:.1})}
  return m.geometry()
}
// Strip along points with an upper side N; w: width.
function strip(m,p,N,w,id,c,s0,s1,own=0,d0=.6,d1=1.08,thin=0){
  const o=m.count,n=p.length-1
  p.forEach((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(n,i+1)],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1,x=(d[1]*N[2]-d[2]*N[1])/l,y=(d[2]*N[0]-d[0]*N[2])/l,z=(d[0]*N[1]-d[1]*N[0])/l,k=Math.hypot(x,y,z)||1,t=i/n,W=w*.5/k*(1-thin*t*t),s=lerp(d0,d1,t),f=own+lerp(s0,s1,t*t)
    for(const e of[-1,1]){const u=at(id,e*.5+.5,t);m.v(q[0]+x*W*e,q[1]+y*W*e,q[2]+z*W*e,N[0]+x*e*.3,N[1]+y*e*.3,N[2]+z*e*.3,u[0],u[1],c[0]*s,c[1]*s,c[2]*s,f)}
    if(i){const A=o+i*2-2;m.i.push(A,A+1,A+2,A+1,A+3,A+2)}})
}
const twig=(m,p,w,c,s0,s1)=>{for(const N of[[0,1,0],[.7,.1,.7]])strip(m,p,N,w,-1,c,s0,s1,0,.8,1)}
// A bough one unit long from the trunk along +X: it leaves the stem level, sinks and lifts its tip.
const way=(t,v)=>[t,(v%2?-.34:-.2)*Math.sin(t*2.2)+.10*t*t*t,.05*Math.sin(t*3+v)]
export function bough(v,near){
  const m=new Mesher(),r=random(660+v*3+(near?1:0)),q=(a,b)=>a+(b-a)*r(),line=n=>Array.from({length:n+1},(_,i)=>way(i/n,v))
  if(!near){ // three crossed cards that sag to both sides, and hanging ends
    const P=line(4);strip(m,P,[0,1,0],.86,v%2,[1,1,1],.02,.13)
    for(const s of[-1,1]){strip(m,P.map(([x,y,z],i)=>[x,y-.02-.03*i,z+s*.05*i]),[0,.86,s*.5],.8,(v+1)%2,[.9,.92,.9],.02,.13)
      for(let i=0;i<3;i++){const b=way(.34+i*.2,v),L=.34-.05*i;strip(m,[[b[0],b[1],b[2]+s*.02],[b[0]+L*.45,b[1]-.02,b[2]+s*L*.55],[b[0]+L*.75,b[1]-.15,b[2]+s*L*.95]],[0,.9,s*.4],.34,3,[.95,.97,.95],.05,.15)}}
    return m.geometry()}
  m.tube(line(7).map((p,i)=>[...p,.017*(1-i/8.5)]),5,()=>[.16,.11,.08,0],{flute:0});for(let i=0;i<m.count;i++){const u=at(-1,.5,.5);m.u[i*2]=u[0];m.u[i*2+1]=u[1];m.t[i*4]=.42;m.t[i*4+1]=m.t[i*4+2]=.5;m.t[i*4+3]=.02+.10*clip(m.p[i*3])**2}
  const rope=(a,b,sag,s0,s1,c,w)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],mid=[(a[0]+b[0])/2,(a[1]+b[1])/2+sag,(a[2]+b[2])/2],p=[a,mid,b],l=Math.hypot(d[0],d[2])||1,o=m.leaves++%37;strip(m,p,[0,1,0],w,2,c,s0,s1,o,.6,1.08,.62);strip(m,p,[-d[2]/l*.9,.3,d[0]/l*.9],w,2,c,s0,s1,o,.6,1.08,.62)}
  const n=19;for(let i=0;i<n;i++){const t=lerp(.12,.97,i/(n-1)),b=way(t,v),s=i%2?1:-1,L=lerp(.46,.13,t**1.2)*(t<.25?.8:1)*q(.85,1.12),g=lerp(1.1,.6,t),k=q(.8,1.2),c=r()<.05?[2.1,1.1,.6]:[k,k,k],w=x=>.02+.11*clip(x)**2
    const e=u=>[b[0]+Math.cos(g)*L*u,b[1]+.03*u-.13*u*u*(1-t*.6),b[2]+s*Math.sin(g)*L*u*(1-.12*u)];twig(m,[b,e(.5),e(.92)],.007,[.8,.8,.8],w(t),w(t)+.012)
    const M=L>.3?10:L>.2?8:5;for(let j=0;j<M;j++){const u=lerp(.2,.9,j/(M-1)),a=e(u),h=j%2?1:-1,G=g*s+h*q(.55,.85),l=L*lerp(.42,.26,u)*q(.85,1.2);rope(a,[a[0]+Math.cos(G)*l,a[1]-l*q(.05,.32),a[2]+Math.sin(G)*l],.02*l,w(t)+.004,w(t)+.02,c.map(x=>x*lerp(.78,1.08,u)),.036)}
    rope(e(.86),e(1.2),.01,w(t)+.012,w(t)+.024,c.map(x=>x*1.12),.040)}
  rope(way(.93,v),way(1.07,v),.01,.11,.14,[1.1,1.1,1.05],.056)
  return m.geometry()
}
// Crown of a tall cedar: tiers of boughs that shorten to a pointed top, from height y0 to 31 m. Cards all through.
export function crown(v,full){
  const m=new Mesher(),r=random(330+v*11),q=(a,b)=>a+(b-a)*r(),away=[],y0=[9.5,12.5,10.5,14][v],n=full?64:30
  for(let i=0;i<n;i++){const t=(i+r()*.7)/n,h=lerp(y0,30.4,t),a=i*2.4+q(-.3,.3),L=lerp(3.5,.65,t**1.25)*(t<.1?.75:1)*q(.72,1.12)*(full?1:1.12),c=Math.cos(a),s=Math.sin(a),k=lerp(.58,1.06,t)*q(.84,1.16),up=lerp(-.02,.5,t),P=[];for(let j=0;j<=3;j++){const u=j/3;P.push([c*L*u,h+L*u*up-.26*L*u*u+.09*L*u**3,s*L*u])}
    for(const e of full?[-1,1]:[0]){const b=m.count;strip(m,P.map((p,j)=>[p[0]-s*e*.05*j,p[1]-Math.abs(e)*.05*j,p[2]+c*e*.05*j]),[-c*.25-s*e*.45,1,-s*.25+c*e*.45],L*(full?.8:.95),e<0?i%2:3,[k,k,k],.02,.10,0,.55,1.1);for(let j=b;j<m.count;j++)away.push(c*.9,.45,s*.9)}}
  for(let i=0;i<3;i++){const a=i*2.1,b=m.count;strip(m,[[0,28.6,0],[0,30,0],[.05,31.6,0]],[Math.cos(a),.1,Math.sin(a)],1.3,3,[1,1,1],.05,.12);for(let j=b;j<m.count;j++)away.push(Math.cos(a)*.6,.7,Math.sin(a)*.6)}
  const g=m.geometry();g.setAttribute('away',new T.Float32BufferAttribute(away,3));return g
}
// Seedling a hand high: a thin stem with three whorls of soft shoots. One unit = its height.
export function seedling(){
  const m=new Mesher(),r=random(77),q=(a,b)=>a+(b-a)*r();twig(m,[[0,-.05,0],[.02,.5,0],[0,.95,.01]],.03,[1.1,.9,.7],0,.05)
  for(let i=0;i<13;i++){const t=.2+.75*i/12,a=i*2.4,L=lerp(.42,.16,t)*q(.85,1.15),c=Math.cos(a),s=Math.sin(a),u=lerp(.15,.8,t),o=i%37,p=[[.01,t,0],[c*L*.5,t+L*u*.5,s*L*.5],[c*L,t+L*u*.75,s*L]];for(const N of[[0,1,0],[-s,.2,c]])strip(m,p,N,.13,2,[1.35,1.3,1],.02,.05,o)}
  return m.geometry()
}
