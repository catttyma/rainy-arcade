// OWNER: forest-built. One palette per era for terrain, station and train: timber as pictures, stone, iron, enamel.
import {paint} from '../kit.js'
import {Kit,grain} from './tea-house-mesh.js'
const made=new Map()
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
    bark:grain(c('#3b2f25','#4a4234'),114,{dark:1.5,wear:1.5}),cut:paint(c(0xb08a5c,0x7f7762),.9,0,{finish:'wood'}),rope:paint(c(0x9a8055,0x777059),.95)
  }
  made.set(era,M);return M
}
// Kit without the split at z 15 of the tea house: sectors of 15 m, like engine/bake.js.
export class Frame extends Kit{
  at(m,z){let s=this.map.get(m);if(!s)this.map.set(m,s=new Map());const k=Math.floor(z/15);let b=s.get(k);if(!b){const t=new Kit(1);b=t.at(m,0);s.set(k,b)}return b}
  // Peeled or barked log with pale ends.
  trunk(M,a,b,r,{bark=true,n=11,r2=r*.92}={}){
    const k=this.r()*6,d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d),P=Array.from({length:5},(_,i)=>{const t=i/4,w=Math.sin(t*4+k)*r*.09;return[a[0]+d[0]*t,a[1]+d[1]*t+w,a[2]+d[2]*t+w*.5]})
    this.tube(bark?M.bark:M.fresh,P,n,(t,j)=>(r+(r2-r)*t)*(1+.06*Math.sin(j*2.1+k)+.04*Math.sin(j*3.3+t*9)))
    for(const e of [0,1]){const p=P[e*4],q=e?r2:r,u=d.map(v=>v/l*(e?1:-1)),s=Math.abs(u[1])<.9?[u[2],0,-u[0]]:[1,0,0],h=Math.hypot(...s),x=s.map(v=>v/h),y=[u[1]*x[2]-u[2]*x[1],u[2]*x[0]-u[0]*x[2],u[0]*x[1]-u[1]*x[0]]
      this.fan(M.cut,Array.from({length:n},(_,i)=>{const t=i/n*Math.PI*2,f=q*.97;return p.map((v,j)=>v+(x[j]*Math.cos(t)+y[j]*Math.sin(t))*f+u[j]*.004)}))}
  }
}
