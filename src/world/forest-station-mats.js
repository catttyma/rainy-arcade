// OWNER: forest-built. One palette per era for terrain, station and train: timber as pictures, stone, iron, enamel.
import {paint,label,random} from '../kit.js'
import {Kit,grain} from './tea-house-mesh.js'
const made=new Map()
// Sawn end of a small log: bark, pale sapwood, uneven years round a heart that is not in the middle, checks, marks of the saw.
const sawn=(L,seed)=>label(256,256,c=>{
  const r=random(seed),R=(a,b)=>a+(b-a)*r(),hx=118,hy=134,ring=(q,k)=>{c.beginPath();for(let i=0;i<=48;i++){const a=i/48*Math.PI*2,e=q*(1+.035*Math.sin(a*3+1+q*.02)+.02*Math.sin(a*5+k)),m=q/116;c.lineTo(hx+(128-hx)*m+Math.cos(a)*e,hy+(128-hy)*m+Math.sin(a)*e)}}
  c.fillStyle=L?'#3f3a30':'#2c2119';c.fillRect(0,0,256,256);ring(114,0);c.fillStyle=L?'#8b8470':'#c39a68';c.fill();ring(82,0);c.fillStyle=L?'#756c59':'#a3714a';c.fill()
  for(let q=6;q<112;q+=R(2.6,7)){ring(q,1);c.strokeStyle=`rgba(${L?'46,40,30':'82,44,22'},${R(.18,.5)})`;c.lineWidth=R(1,2.4);c.stroke()}
  for(let i=0;i<9;i++){const a=R(0,6.28),q=R(40,108);c.strokeStyle='rgba(24,15,9,.6)';c.lineWidth=R(1,2.6);c.beginPath();c.moveTo(hx+Math.cos(a)*R(2,16),hy+Math.sin(a)*R(2,16));c.lineTo(128+Math.cos(a+.05)*q,128+Math.sin(a+.05)*q);c.stroke()}
  for(let i=0;i<34;i++){c.fillStyle=i%2?'rgba(255,232,196,.06)':'rgba(30,18,10,.07)';c.fillRect(0,R(0,256),256,R(1,5))}
  if(L)for(let i=0;i<60;i++){c.fillStyle=`rgba(84,96,44,${R(.1,.4)})`;c.beginPath();c.arc(R(0,256),R(0,256),R(3,16),0,7);c.fill()}
},0,.85)
export function mats({era,later:L}){
  if(made.has(era))return made.get(era)
  const c=(a,b)=>L?b:a,stone=l=>l.map(v=>paint(v,.88,0,{finish:'concrete'}))
  const M={
    beam:grain(c('#4d3828','#5b554a'),103,{dark:1.05}),wall:grain(c('#6d5138','#77705f'),105,{dark:1.1,wear:1.2,nails:18}),trim:grain(c('#3f5148','#6c7365'),106,{dark:.75,wear:1.4}),
    floor:grain(c('#8c6845','#7f7867'),104,{wear:1.4,nails:26,boards:true}),plat:grain(c('#7a6450','#7b7565'),107,{wear:1.7,nails:30,boards:true}),plat2:grain(c('#8a7259','#867f6d'),108,{wear:1,dark:.8,nails:16,boards:true}),
    fresh:grain(c('#a37d50','#8c8470'),109,{dark:.65,nails:6}),bench:grain(c('#91653b','#7d705a'),110,{dark:.8,wear:1.6}),shingle:grain(c('#52473c','#5f594a'),111,{dark:1.2,wear:2}),
    car:grain(c('#5a2f22','#6d5648'),112,{dark:.8,wear:.7}),cream:grain(c('#b9a47c','#928a73'),113,{dark:.4,wear:1.4}),
    stone:stone(c([0x75736b,0x69696a,0x7f7a6c,0x5f605d,0x74695c],[0x69665d,0x5e5c55,0x726d60,0x58574d,0x665f52])),step:stone(c([0x85827a,0x78766f,0x8e897c],[0x6e6c64,0x65635b,0x767268])),
    rock:stone(c([0x474846,0x515250,0x5c5b56,0x666359,0x6f6b60],[0x57534a,0x625e53,0x6d685b,0x78725f,0x827b68])),dark:paint(c(0x1c1a16,0x302b20),1,0,{finish:'concrete'}),gravel:stone(c([0x6b6862,0x56544f,0x7c776c],[0x605c51,0x524f46,0x6c6757])),
    iron:paint(c(0x2b2d2f,0x5a3a28),.5,c(.6,.25),{finish:c('plain','rust')}),rail:paint(c(0x6a6662,0x6a3f28),c(.32,.9),c(.85,.2),{finish:c('plain','rust')}),railside:paint(c(0x4a3428,0x64402b),.85,.2,{finish:'rust'}),
    black:paint(c(0x15171a,0x3a322a),c(.36,.85),c(.35,.2),{finish:c('plain','rust')}),red:paint(c(0x7a1f17,0x6b4032),c(.42,.85),0),green:paint(c(0x1f4337,0x566253),c(.4,.8),0),brass:paint(c(0xb58a42,0x6b7355),c(.28,.6),c(.85,.3)),copper:paint(c(0x9c5a34,0x5f7a68),c(.35,.7),c(.8,.2)),
    enamel:paint(c(0x23443c,0x5c6a58),.35),white:paint(c(0xd6d0bd,0xa29c88),c(.4,.8)),bulb:paint(0xffbd74,.4,0,{glow:8}),dim:paint(0xffa95c,.4,0,{glow:3.4}),dead:paint(0x8d8a7c,.3),paper:paint(c(0xd8caa6,0x8e8770),.95),cloth:paint(c(0x37543f,0x5e6553),.95),leather:paint(c(0x5a3322,0x5b5042),.6),coal:paint(0x141315,.8),
    bark:grain(c('#3b2f25','#4a4234'),114,{dark:1.5,wear:1.5}),cut:sawn(L,29),rope:paint(c(0x9a8055,0x777059),.95)
  }
  made.set(era,M);return M
}
// Kit without the split at z 15 of the tea house: sectors of 15 m, like engine/bake.js.
export class Frame extends Kit{
  at(m,z){let s=this.map.get(m);if(!s)this.map.set(m,s=new Map());const k=Math.floor(z/15);let b=s.get(k);if(!b){const t=new Kit(1);b=t.at(m,0);s.set(k,b)}return b}
  // Faces that nothing can see: while K.skip(nx,ny,nz,from,to) is set, planks go without the faces it names.
  plank(m,a,b,w,h,up){
    super.plank(m,a,b,w,h,up);if(!this.skip||Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])<.004)return
    const q=this.at(m,(a[2]+b[2])/2),V=q.n-24,I=q.k-36;let n=V;q.k=I
    for(let f=0;f<6;f++){const s=V+f*4;if(this.skip(q.q[s*3],q.q[s*3+1],q.q[s*3+2],a,b))continue;if(n!==s){q.p.copyWithin(n*3,s*3,s*3+12);q.q.copyWithin(n*3,s*3,s*3+12);q.t.copyWithin(n*2,s*2,s*2+8)}const e=f===5;e?(q.f(n,n+1,n+2),q.f(n,n+2,n+3)):f===4?(q.f(n,n+2,n+1),q.f(n,n+3,n+2)):(q.f(n,n+1,n+2),q.f(n,n+2,n+3));n+=4}
    q.n=n
  }
  // Without touching the row of random numbers that the rest of the place counts on.
  quiet(f,v=.37){const r=this.r;this.r=()=>v;try{f()}finally{this.r=r}}
  // Squared timber with its arrises taken off by the drawknife, e metres wide.
  timber(m,a,b,w,h,up=[0,1,0],e=.014){
    const t=b.map((v,i)=>v-a[i]),l=Math.hypot(...t);t.forEach((v,i)=>t[i]=v/l);const X=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],k=X(t,up),c=Math.hypot(...k),s=k.map(v=>v/c),n=X(s,t),W=w/2,H=h/2
    const q=this.at(m,(a[2]+b[2])/2),P=[[W,e-H],[W,H-e],[W-e,H],[e-W,H],[-W,H-e],[-W,e-H],[e-W,-H],[W-e,-H]],us=Math.min(1,l/3.2),u0=this.r()*(1-us),V=[0,1,2,3].map(()=>this.r()*.6);q.room(48,84)
    for(let i=0;i<8;i++){const A=P[i],B=P[(i+1)%8],d=[B[1]-A[1],A[0]-B[0]],g=Math.hypot(...d),N=s.map((v,j)=>(v*d[0]+n[j]*d[1])/g),v0=V[i>>1],o=q.n;for(const [p,u,C,v] of [[a,u0,A,0],[b,u0+us,A,0],[b,u0+us,B,1],[a,u0,B,1]])q.v(...p.map((z,j)=>z+s[j]*C[0]+n[j]*C[1]),...N,u,v0+v*Math.min(.4,g*1.25));q.f(o,o+1,o+2);q.f(o,o+2,o+3)}
    for(const f of [-1,1]){const p=f>0?b:a,o=q.n;for(const C of P)q.v(...p.map((z,j)=>z+s[j]*C[0]+n[j]*C[1]),...t.map(v=>v*f),.004,.5+C[0]);for(let i=1;i<7;i++)f>0?q.f(o,o+i+1,o+i):q.f(o,o+i,o+i+1)}
  }
  // Peeled or barked log with pale ends.
  trunk(M,a,b,r,{bark=true,n=11,r2=r*.92}={}){
    const k=this.r()*6,d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d),P=Array.from({length:5},(_,i)=>{const t=i/4,w=Math.sin(t*4+k)*r*.09;return[a[0]+d[0]*t,a[1]+d[1]*t+w,a[2]+d[2]*t+w*.5]})
    const skin=this.at(bark?M.bark:M.fresh,P[2][2]),v0=skin.n,us=Math.min(1,l/3.2),u0=(k*.37%1)*(1-us)
    this.tube(bark?M.bark:M.fresh,P,n,(t,j)=>(r+(r2-r)*t)*(1+.06*Math.sin(j*2.1+k)+.04*Math.sin(j*3.3+t*9)))
    for(let i=v0;i<skin.n;i++){const t=skin.t[i*2+1];skin.t[i*2+1]=skin.t[i*2];skin.t[i*2]=u0+t*us} // the grain runs along the log
    for(const e of [0,1]){const p=P[e*4],q=e?r2:r,u=d.map(v=>v/l*(e?1:-1)),s=Math.abs(u[1])<.9?[u[2],0,-u[0]]:[1,0,0],h=Math.hypot(...s),x=s.map(v=>v/h),y=[u[1]*x[2]-u[2]*x[1],u[2]*x[0]-u[0]*x[2],u[0]*x[1]-u[1]*x[0]]
      const o=this.at(M.cut,p[2]);o.room(n+1,n*3);const c=o.v(p[0]+u[0]*.01,p[1]+u[1]*.01,p[2]+u[2]*.01,...u,.5,.5),turn=k*3;for(let i=0;i<n;i++){const t=i/n*Math.PI*2,C=Math.cos(t),S=Math.sin(t);o.v(...p.map((v,j)=>v+(x[j]*C+y[j]*S)*q*.99+u[j]*.004),...u,.5+.485*Math.cos(t+turn),.5+.485*Math.sin(t+turn))}for(let i=0;i<n;i++)o.f(c,c+1+i,c+1+(i+1)%n)}
  }
}
