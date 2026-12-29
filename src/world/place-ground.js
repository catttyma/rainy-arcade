// What one walks on and bumps into, for the places added after the tea house; numbers come from their plan files. Draws only with ?grey=1.
//   floors:[x0,z0,x1,z1,y,surface]                stairs:[x0,x1,zLow,zHigh,yLow,yHigh,surface]   flights run along Z only
//   rocks:[x0,y0,z0,x1,y1,z1]  stop walker and light          walls: the same, but only the walker (their module adds the occluders)
//   rails:[x0,z0,x1,z1,y]      a metre high        Each list may be a function of ctx.now.
// Surfaces: stone, wood, earth, stream (sound of the steps). The highest floor within a step of the feet wins; more than .45 m down is an edge.
import {box,paint} from '../kit.js'
export function ground(ctx,plan){
  const grey=new URLSearchParams(location.search).has('grey'),c=grey&&[0x8a8a86,0x6f7378,0x9a7c58,0x5d6a55].map(k=>paint(k,.85)),of=k=>(typeof plan[k]==='function'?plan[k](ctx.now):plan[k])||[]
  const draw=(m,x0,y0,z0,x1,y1,z1)=>{if(grey)box(ctx.root,c[m],(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0)}
  const tone={stone:0,wood:2,earth:3,stream:1},base=plan.base??-1
  for(const [x0,z0,x1,z1,y,s='stone'] of of('floors')){ctx.floor(x0,z0,x1,z1,y,y,s);ctx.solid((x0+x1)/2,y-.16,(z0+z1)/2,x1-x0,.28,z1-z0);draw(tone[s],x0,Math.min(base,y-.3),z0,x1,y,z1)}
  for(const [x0,x1,a,b,ya,yb,s='stone'] of of('stairs')){
    if(a>b)ctx.floor(x0,b,x1,a,yb,ya,s);else ctx.floor(x0,a,x1,b,ya,yb,s)
    const n=Math.round((yb-ya)/.16),d=(b-a)/n;for(let i=0;i<n;i++){const z0=a+i*d,z1=z0+d,y=ya+(i+1)*(yb-ya)/n;draw(tone[s],x0,y-.5,Math.min(z0,z1),x1,y,Math.max(z0,z1))}
    ctx.solid((x0+x1)/2,(ya+yb)/2-.5,(a+b)/2,x1-x0,.5,Math.abs(b-a))
  }
  for(const r of of('rocks')){ctx.wall(...r);draw(1,...r)}
  for(const r of of('walls')){ctx.obstacles.push([r[0],r[2],r[3],r[5],r[1],r[4]]);draw(2,...r)}
  for(const [x0,z0,x1,z1,y] of of('rails')){ctx.obstacles.push([x0,z0,x1,z1,y,y+1.05]);draw(2,x0,y+.95,z0,x1,y+1.05,z1)}
}
