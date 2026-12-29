// Neighbours in the dark: closed houses beyond the tea house and at the ends of the lane. Not walkable.
import {random} from '../kit.js'
import {side,stone,clad,mix,blot,boxOn} from './tea-house-mesh.js'
const V=[0,0,1]
export function neighbours(K,ctx,M){
  const {now,later}=ctx
  const list=[
    {x0:9.35,x1:13.9,z0:5.2,z1:13.2,y0:2.6,ys:5.2,ye:7.9,h:1.05,seed:301,win:[['x',13.2,1,10.4,11.7,6.1,7.1,0],['x',5.2,-1,10.6,11.6,6.75,7.5,0]]},
    {x0:9.75,x1:13.95,z0:15.4,z1:20.6,y0:2.4,ys:3.9,ye:5.75,h:.95,seed:302,win:[['z',9.75,-1,17.3,18.3,4.45,5.25,1],['z',9.75,-1,19.1,19.7,4.45,5.25,0]]},
    {x0:-13.9,x1:-9.7,z0:18.7,z1:23,y0:-.5,ys:3.3,ye:5.3,h:.9,seed:303,win:[['z',-9.7,1,20.2,21,4,4.8,0],['x',18.7,-1,-12.2,-11.2,4,4.8,0]]},
  ]
  for(const o of list){
    const r=random(o.seed),mid=(o.z0+o.z1)/2,half=(o.z1-o.z0)/2,k=o.h/half,top=z=>o.ye+o.h-k*Math.abs(z-mid),live=later?(u,v)=>blot(u*1.1+o.seed,v*1.4)>mix(.25,.62,(v-o.ys)/(o.ye-o.ys)):undefined
    for(const f of [side('x',o.z0,-1),side('x',o.z1,1),side('z',o.x0,-1),side('z',o.x1,1)]){
      if(f.axis==='z'&&f.out>0&&o.x1>13.5)continue
      const a=f.axis==='x'?o.x0:o.z0,b=f.axis==='x'?o.x1:o.z1,h=o.win.filter(w=>w[0]===f.axis&&w[1]===f.at&&w[2]===f.out)
      stone(K,f,a,b,o.y0,o.ys,[],M.stones2,o.seed+f.out+a|0,{size:.36});clad(K,f,a,b,o.ys,o.ye,h.map(w=>w.slice(3,7)),[M.wall,M.fresh],o.seed,{row:.2,alive:live});boxOn(K,f,M.core,a,b,o.y0,later?o.ys+.6:o.ye,-.1,-.05)
      if(f.axis==='z')clad(K,f,a,b,o.ye,o.ye+o.h-.05,[],[M.wall],o.seed+3,{row:.2,top:z=>top(z)-.04,alive:live}),!later&&K.prism(M.core,[[o.z0,o.ye],[o.z1,o.ye],[mid,o.ye+o.h-.06]],(p,q,c)=>f.P(p,q,-.05-c),0,.03)
      for(const u of [a+.06,b-.06])K.plank(M.beam,f.P(u,o.ys,.02),f.P(u,o.ye,.02),.12,.12,V)
      for(const [,,,p,q,c,d,on] of h){boxOn(K,f,now&&on?M.weak:M.black,p,q,c,d,-.04,-.03);for(const [e,g,i,j] of [[p-.05,q+.05,c-.06,c],[p-.05,q+.05,d,d+.06],[p-.05,p,c,d],[q,q+.05,c,d]])boxOn(K,f,M.beam,e,g,i,j,-.03,.05);for(let i=1;i<6;i++)boxOn(K,f,M.wall,mix(p,q,i/6)-.012,mix(p,q,i/6)+.012,c,d,-.02,.01);boxOn(K,f,M.wall,p,q,(c+d)/2-.015,(c+d)/2+.015,-.02,.01)
        if(now&&on)ctx.lamp(...f.P((p+q)/2,(c+d)/2,.3),0xffa95c,.12,{dir:f.axis==='x'?[0,-.1,f.out]:[f.out,-.1,0],size:[1,.8],range:5})}
    }
    // Felt roof in lapped sheets, stones along the edge.
    const X0=o.x0-.3,X1=o.x1+.2,E=half+.35,n=Math.round(E/.85)
    for(const s of [-1,1])for(let i=0;i<n;i++)for(let c=0;c<2;c++){if(later&&blot(i*1.7+c*3.1+o.seed,s*2.3)<.55)continue;const a=c?mix(X0,X1,.48):X0,b=c?X1:mix(X0,X1,.5);K.surf(M.felt[(i+c)%3],10,4,(u,v)=>{const x=mix(a,b,s>0?u:1-u),t=(n-1-i+(1-v)*1.08)*E/n,z=mid+s*t;return[x,top(z)+.03+(1-v)*.014+Math.sin(x*3+i)*.008,z]},later)}
    for(const s of [-1,1]){const z=mid+s*E;for(let i=0;i<8;i++){const x=mix(X0,X1,(i+.5)/8);if(!later||r()<.6)K.plank(M.beam,[x,top(mid)-.05,mid],[x,top(z)-.05,z],.07,.09)}if(!later){K.plank(M.wall,[X0,top(z)-.04,z],[X1,top(z)-.04,z],.025,.12);K.iron(M.rust,[X0+.2,top(z-s*.9)+.045,z-s*.9],[X1-.2,top(z-s*.9)+.045,z-s*.9])
      for(let i=0;i<9;i++){const q=.07+r()*.07,Z=z-s*(.75+r()*.1);K.rock(M.stones[r()*6|0],mix(X0+.2,X1-.2,r()),top(Z)+.05,Z,q*1.3,q*.7,q)}}}
    if(!later)for(let z=o.z0+.25;z<o.z1;z+=.5)ctx.solid((o.x0+Math.min(14,o.x1))/2,top(z)-.13,z,Math.min(14,o.x1)-o.x0+.3,.25,.5)
    ctx.solid((o.x0+o.x1)/2,(o.y0+(later?o.ys:o.ye))/2,mid,o.x1-o.x0,(later?o.ys:o.ye)-o.y0,o.z1-o.z0)
  }
}
