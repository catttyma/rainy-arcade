// Washing on three lines over roof c: sheets, shirts, trousers, towels. Every piece is a damped pendulum that answers the gusts and
// bends round whoever walks through it; the ripples along the cloth are drawn by the shader. Taken in, it folds itself into the basket.
import * as T from 'three/webgpu'
import {abs,attribute,cos,cross,exp,float,fract,frontFacing,int,mix,select,sin,smoothstep,texture,transformNormalToView,uniformArray,uv,varying,vec3} from 'three/tsl'
import {random} from '../kit.js'
import {translate} from '../app/ui.js'
import {seconds} from '../engine/shared.js'
import {gust,gustAt,windDir} from '../engine/wind.js'
import {lines,roof} from './roofs-plan.js'
import {blot,clamp,mix1,TAU} from './roofs-huts-kit.js'
translate({'收衣服':'Take in the washing','晾衣服':'Hang out the washing'})
const Y=roof.c.y,BASKET=[-4.3,Y+.2,-1.05]
// Sixteen textiles on one sheet.
function textiles(later){
  const S=256,c=document.createElement('canvas');c.width=c.height=S*4;const g=c.getContext('2d'),r=random(19)
  const flower=(x,y,q,a,b)=>{for(let k=0;k<6;k++){const t=k/6*TAU;g.fillStyle=a;g.beginPath();g.ellipse(x+Math.cos(t)*q*.55,y+Math.sin(t)*q*.55,q*.42,q*.34,t,0,7);g.fill()}g.fillStyle=b;g.beginPath();g.arc(x,y,q*.24,0,7);g.fill()}
  const stripes=(w,col,gap,v)=>{g.fillStyle=col;for(let x=gap/2;x<S;x+=gap)v?g.fillRect(x,0,w,S):g.fillRect(0,x,S,w)}
  const cells=[
    ['#b3262e',()=>{for(let i=0;i<13;i++){const x=r()*S,y=r()*S,q=22+r()*17;for(let k=0;k<4;k++){const t=k*1.57+r();g.fillStyle='#2f6b4a';g.beginPath();g.ellipse(x+Math.cos(t)*q,y+Math.sin(t)*q,q*.45,q*.18,t,0,7);g.fill()}flower(x,y,q,i%3?'#e88ba0':'#f0d9c4',i%2?'#e2b040':'#b3262e')}}],
    ['#dfe4e2',()=>stripes(10,'#5b86a8',44)],['#8c3a3a',()=>{stripes(26,'rgba(30,40,70,.5)',64,1);stripes(26,'rgba(30,40,70,.5)',64);stripes(4,'rgba(240,220,170,.7)',64,1);stripes(4,'rgba(240,220,170,.7)',64)}],
    ['#2d4260',()=>{for(let i=0;i<900;i++){g.fillStyle=`rgba(190,210,235,${r()*.12})`;g.fillRect(r()*S,r()*S,1.5,8+r()*18)}}],['#e6e5df'],['#9fc0d6'],['#dba0ae',()=>{stripes(16,'rgba(255,255,255,.4)',32,1);stripes(16,'rgba(255,255,255,.4)',32)}],
    ['#3f7560',()=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){g.fillStyle='#d9e3c4';g.beginPath();g.arc(i*32+(j%2)*16+8,j*32+14,5,0,7);g.fill()}}],['#c4b48e'],['#6e2a34'],['#ddd6c4',()=>{for(let i=0;i<9;i++)flower(20+r()*216,20+r()*216,15,'#6f93b8','#e2c56a')}],['#51555c'],['#e0a53a'],['#3d6d8e',()=>stripes(7,'#dfe6e6',30,1)],['#1b1c1e'],['#c8573a']]
  cells.forEach(([base,draw],i)=>{g.save();g.translate(i%4*S,(i>>2)*S);g.beginPath();g.rect(0,0,S,S);g.clip();g.fillStyle=base;g.fillRect(0,0,S,S);draw?.();for(let k=0;k<70;k++){g.fillStyle=`rgba(${k%2?'0,0,0':'255,255,255'},.025)`;g.fillRect(r()*S,0,r()*20,S)}if(later){g.fillStyle='rgba(150,142,120,.5)';g.fillRect(0,0,S,S);for(let k=0;k<12;k++){g.fillStyle='rgba(90,96,50,.13)';g.beginPath();g.arc(r()*S,r()*S,10+r()*44,0,7);g.fill()}}g.restore()})
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
class Cloth{
  constructor(old){this.old=old;this.p=[];this.u=[];this.w=[];this.i=[]}
  // Patch of piece k: depth d0..d1, for each v the span along the line [s0,s1]; puff: how far it bellies out, to side e.
  patch(k,cell,d0,d1,span,nu,nv,{puff=0,e=0,round=0}={}){
    const o=this.p.length/3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,[a,b]=span(v);this.p.push(e*(.006+puff*Math.sin(u*Math.PI)**.6),mix1(d0,d1-(this.old&&d1>.5?.2*(d1-d0)*blot(i*.9+k*5,d1*9):0),v)+round*Math.sin(u*Math.PI)*v,mix1(a,b,u));this.u.push((cell%4+.03+.94*u)/4,1-((cell>>2)+.03+.94*v)/4);this.w.push(k)}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const q=o+j*(nu+1)+i;this.i.push(q,q+1,q+nu+2,q,q+nu+2,q+nu+1)}
  }
  strip(k,cell,a,b,w=.004){const o=this.p.length/3,dx=b[1]-a[1],dy=b[0]-a[0],l=Math.hypot(dx,dy)||1;for(const [q,s] of [[a,-1],[a,1],[b,1],[b,-1]]){this.p.push(0,q[0]+dx/l*w*s,q[1]-dy/l*w*s);this.u.push((cell%4+.5)/4,1-((cell>>2)+.5)/4);this.w.push(k)}this.i.push(o,o+1,o+2,o,o+2,o+3)}
  hanger(k,w){const y=.085;this.strip(k,14,[-.02,0],[.05,0]);this.strip(k,14,[.05,0],[y+.09,-w]);this.strip(k,14,[.05,0],[y+.09,w]);this.strip(k,14,[y+.09,-w],[y+.09,w])}
  peg(k,s,c){for(const e of [-1,1]){const o=this.p.length/3;for(const [d,z] of [[-.025,-.007],[-.025,.007],[.05,.007],[.05,-.007]]){this.p.push(e*.012,d,s+z);this.u.push((c%4+.5)/4,1-((c>>2)+.5)/4);this.w.push(k)}this.i.push(o,o+1,o+2,o,o+2,o+3)}}
}
const kinds={
  sheet(C,k,c,w,h){C.patch(k,c,0,h,()=>[-w/2,w/2],Math.round(w*14),12);C.patch(k,c,0,h*.8,()=>[-w/2+.01,w/2-.01],Math.round(w*10),9,{e:1});for(let s=-w/2+.05;s<w/2;s+=.42)C.peg(k,s,[12,15,7,13][(s*7+9|0)%4])},
  towel(C,k,c,w,h){C.patch(k,c,0,h,()=>[-w/2,w/2],6,9);C.patch(k,c,0,h*.72,()=>[-w/2,w/2],5,7,{e:1});for(const s of [-w/2+.04,w/2-.04])C.peg(k,s,15)},
  shirt(C,k,c){const top=.1,b=v=>{const w=v<.12?.09+(.235-.09)*(v/.12):v<.3?.235-.02*(v-.12)/.18:.215+.02*v;return[-w,w]};C.hanger(k,.2);for(const e of [-1,1]){C.patch(k,c,top,top+.72,b,8,10,{e,puff:.045,round:.02});for(const s of [-1,1])C.patch(k,c,top+.045,top+.36,v=>s<0?[-.225-.115*v,-.215+.02*v-.02]:[.235-.02*v,.225+.115*v],3,4,{e,puff:.028})}},
  trousers(C,k,c,w=.4,h=1){for(const e of [-1,1]){C.patch(k,c,0,h*.3,()=>[-w/2,w/2],8,3,{e,puff:.035});for(const s of [-1,1])C.patch(k,c,h*.3,h,v=>s<0?[-w/2-.015*v,-.012-.02*v]:[.012+.02*v,w/2+.015*v],4,8,{e,puff:.032})}for(const s of [-.15,.15])C.peg(k,s,12)},
  sock(C,k,c){for(const e of [-1,1]){C.patch(k,c,0,.22,()=>[-.042,.042],2,4,{e,puff:.012});C.patch(k,c,.2,.28,v=>[-.045,.11-.03*v],3,2,{e,puff:.012})}C.peg(k,0,7)}
}
export function washing(ctx,K,M){
  const {now,later,shared}=ctx,floor=float(Y+.03)
  // --- posts, wires, basket ---
  for(const [x,z0,,z1,y] of lines){for(const [z,s] of [[z0,1],[z1,-1]]){const lean=later&&x<-6&&s<0?.16:0;K.rod(M.galv,x,Y,z,x+lean,y+.05,z,.027,9);K.rod(M.galv,x-.24+lean,y-.02,z,x+.24+lean,y-.02,z,.018,7);K.beam(M.galv,[x,y-.35,z],[x+.2+lean,y-.03,z],.018);K.span(M.cement2,x-.13,x+.13,Y,Y+.1,z-.13,z+.13);ctx.obstacles.push([x-.05,z-.05,x+.05,z+.05,Y,y])}if(!later||x>-6)K.wire(M.steel,[x,y,z0],[x,y,z1],.035,.006,14,5);else K.wire(M.rust,[x,y,z0],[x+.4,Y+.03,z1-.9],.5,.006,14,5)}
  const [bx,by,bz]=BASKET;K.surf(later?M.wood:M.blue,24,5,(u,v)=>{const a=-u*TAU,k=.24+.055*v;return[bx+Math.cos(a)*k*.82,Y+.01+v*.27,bz+Math.sin(a)*k*1.15]},true);for(const q of [0,.27])K.tube(later?M.wood:M.blue,Array.from({length:25},(_,i)=>{const a=i/24*TAU,k=.24+q*.2;return[bx+Math.cos(a)*k*.82,Y+.012+q,bz+Math.sin(a)*k*1.15]}),6,q?.013:.008);K.surf(later?M.soil:M.blue,16,1,(u,v)=>{const a=-u*TAU;return[bx+Math.cos(a)*.2*(1-v),Y+.02,bz+Math.sin(a)*.28*(1-v)]},true);ctx.obstacles.push([bx-.24,bz-.34,bx+.24,bz+.34,Y,Y+.3])
  // --- the pieces: line, middle along it, kind, textile, size ---
  const list=now?[[0,-4.95,'sheet',0,1.95,1.3],[0,-2.7,'sheet',10,1.75,1.28],[1,-5.85,'shirt',4],[1,-5.2,'shirt',5],[1,-4.55,'shirt',2],[1,-3.85,'trousers',3,.42,1.02],[1,-3.2,'trousers',11,.42,.98],[1,-2.55,'shirt',13],[1,-1.95,'shirt',9],[2,-5.8,'towel',6,.46,.85],[2,-5.2,'towel',1,.44,.8],[2,-4.65,'towel',7,.44,.78],[2,-4.2,'sock',11],[2,-3.98,'sock',11],[2,-3.72,'sock',12],[2,-3.5,'sock',12],[2,-2.4,'sheet',8,1.3,1.22]]
    :[[1,-5.2,'shirt',5],[1,-3.4,'sheet',8,1.1,.95],[2,-4.7,'towel',1,.44,.8],[2,-2.6,'towel',6,.46,.6]]
  const C=new Cloth(later),N=list.length,poses=Array.from({length:N*2},()=>new T.Vector4()),arr=uniformArray(poses,'vec4'),S=[]
  list.forEach(([l,z,kind,cell,w,h],k)=>{kinds[kind](C,k,cell,w,h);const x=lines[l][0],y=lines[l][4]-.035*Math.sin((z-lines[l][1])/(lines[l][3]-lines[l][1])*Math.PI),H={shirt:.85,sock:.28}[kind]||h;S.push({k,x,y,z,H,half:(w||(kind==='sock'?.1:.62))/2,a:0,v:0,push:0,pv:0,at:0,g:0,gv:0,side:0,heavy:kind==='sheet'?.8:kind==='sock'?1.5:1.15})})
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(C.p,3));G.setAttribute('normal',new T.Float32BufferAttribute(new Float32Array(C.p.length),3));G.setAttribute('uv',new T.Float32BufferAttribute(C.u,2));G.setAttribute('who',new T.Float32BufferAttribute(C.w,1));G.setIndex(C.i)
  // --- shape of the cloth; local x across, y depth below the line, z along it ---
  const m=new T.MeshStandardNodeMaterial({side:T.DoubleSide,roughness:.93}),who=attribute('who','float'),id=int(who.add(.5)).mul(2),A=arr.element(id).toVar(),B=arr.element(id.add(1)).toVar(),blow=gustAt(A.xyz).toVar(),t=seconds
  const shape=q=>{
    const a=q.x,d=q.y,s=q.z,H=B.w,k=d.div(H).clamp(0,1),z=A.z.add(s),phase=who.mul(1.7)
    const wave=sin(d.mul(4.1).sub(t.mul(2.5)).add(z.mul(1.9)).add(phase)).mul(d).mul(blow).mul(.045).add(sin(z.mul(3.3).sub(t.mul(1.9)).add(phase)).mul(k).mul(blow).mul(.022)),fold=sin(s.mul(19).add(phase.mul(3)).add(d.mul(.8))).mul(k.mul(.7).add(.3)).mul(.011)
    const give=B.y.mul(exp(s.sub(B.z).div(.4).pow(2).negate())).mul(smoothstep(0,.85,d)),x=a.add(sin(B.x).mul(d)).add(wave).add(fold).add(give)
    const hung=vec3(A.x.add(x),A.y.sub(cos(B.x).mul(d)).add(give.mul(give).mul(.3)),z)
    // Folded: the depth goes to and fro over the basket, one piece upon the other.
    const f=d.div(H).mul(2),zig=abs(fract(f.mul(.5)).mul(2).sub(1)),laid=vec3(float(BASKET[0]).add(zig.sub(.5).mul(.3)).add(a.mul(.2)),float(BASKET[1]).add(who.mul(.012)).add(k.mul(.02)),float(BASKET[2]).add(s.mul(float(.4).div(H.mul(.2).add(.8)).min(1)).clamp(-.27,.27)))
    // First it gathers where it hangs, then the bundle is carried over: no thread is ever drawn out.
    const g=smoothstep(0,.5,A.w),far=smoothstep(.34,1,A.w),off=vec3(A.x.sub(BASKET[0]),A.y.sub(.42).sub(BASKET[1]),A.z.sub(BASKET[2])).mul(far.oneMinus()),p=mix(hung,laid.add(off),g).add(vec3(0,sin(far.mul(Math.PI)).mul(.3),0));return vec3(p.x,p.y.max(floor),p.z)
  }
  const P=attribute('position','vec3'),p0=shape(P).toVar(),e=.02,n=cross(shape(P.add(vec3(0,0,e))).sub(p0),shape(P.add(vec3(0,e,0))).sub(p0)).normalize()
  m.positionNode=p0;m.normalNode=transformNormalToView(varying(n)).normalize().mul(select(frontFacing,float(1),float(-1)));const col=texture(textiles(later),uv()).rgb;m.colorNode=col
  const o=new T.Mesh(G,m);o.frustumCulled=false;o.castShadow=false;o.receiveShadow=true;o.userData.dynamic=true;o.name='washing';ctx.scene.add(o)
  // --- behaviour ---
  let goal=0,clock=0;const [wx]=windDir
  if(now)ctx.use({id:'wash',x:lines[1][0],y:3.95,z:-1.6,r:.45,reach:2.4,label:()=>goal?'晾衣服':'收衣服',act:()=>{goal=1-goal;clock=0;shared.audio?.use('cloth',{x:lines[1][0],y:3.6,z:-3.5,on:!goal})}})
  ctx.update((time,dt)=>{
    if(!(dt>0))return;dt=Math.min(dt,.05);clock+=dt;const w=shared.walker,steps=Math.ceil(dt*120),h=dt/steps
    for(const s of S){
      // One after another, each with its own weight; may be turned round half way.
      const on=clock>(goal?s.k:N-1-s.k)*.17,want=on?clamp((goal-s.g)*3.2,-1.05,1.05):0;s.gv+=(want-s.gv)*(1-Math.exp(-dt*7));s.g=clamp(s.g+s.gv*dt);if(Math.abs(goal-s.g)<.003&&on){s.g=goal;s.gv=0}
      let push=0,touch=false
      if(w&&s.g<.3&&Math.abs(w.y-Y)<1.2){const dx=w.x-s.x,dz=w.z-s.z,near=Math.abs(dz)<s.half+.24&&s.y-s.H<w.y+1.72;if(!near||Math.abs(dx)>.95)s.side=Math.abs(dx)>.02?Math.sign(dx):1
        if(near){const need=dx*s.side<.3?dx-s.side*.3:0;if(Math.abs(need)>.72){s.side=-s.side}else if(need){push=need;touch=true}}if(touch)s.at+=(clamp(dz,-s.half,s.half)-s.at)*(1-Math.exp(-dt*(Math.abs(s.push)<.03?60:14)))}
      const f=gust(time,s.x,s.z)*wx*1.5*s.heavy,W=9.8/(s.H*.62+.12)
      for(let i=0;i<steps;i++){s.v+=(f*Math.cos(s.a)-W*Math.sin(s.a)-1.5*s.v+(touch?push*3:0))*h;s.a=clamp(s.a+s.v*h,-.9,.9);s.pv+=((push-s.push)*(touch?190:58)-(touch?24:5.5)*s.pv)*h;s.push+=s.pv*h}
      poses[s.k*2].set(s.x,s.y,s.z,s.g);poses[s.k*2+1].set(s.a*(1-s.g),s.push,s.at,s.H)
    }
  })
  return S
}
