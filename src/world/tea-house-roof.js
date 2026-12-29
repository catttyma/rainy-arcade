// The black felt roof: rafters and boarding inside, laps, patches, tar, mine rails, stones and chains outside; its ruin.
import {random} from '../kit.js'
import {blot,mix,smooth,roofY,bridgeY} from './tea-house-mesh.js'
const V=[0,0,1]
// What still lies on the rafters in 2126: the north-west corner, a rag by the east gable, a little at the ridge.
const keepMain=(x,z)=>Math.max(1-Math.hypot((x-1.4)/2.3,(z-5.2)/2.6),1-Math.hypot((x-9.2)/1.9,(z-12.6)/3),.75-Math.hypot((x-6.2)/1.5,(z-4.5)/1.4))+(blot(x*1.7,z*1.7)-.5)*.75
const keepBridge=(x,z)=>1.05-Math.hypot((x+1.4)/2.3,(z-11.2)/2.1)+(blot(x*2+9,z*2)-.5)*.6

export function roof(K,ctx,M){
  const {later}=ctx,r=random(1050)
  const skin=(top,X0,X1,Z0,Z1,ridge,alive,seed,{sky}={})=>{
    const R=random(seed),wob=(x,z)=>Math.sin(x*3.1+z*1.3+seed)*.006+Math.sin(x*1.3-z*4.1)*.006-.012*Math.abs(Math.sin((x-X0)/.48*Math.PI)),slope=s=>(s<0?ridge-Z0:Z1-ridge)
    const droop=(x,z)=>later?-.5*smooth(.32,0,alive(x,z))**2:0,ok=later?(a,b)=>alive((a[0]+b[0])/2,(a[2]+b[2])/2)>.02:undefined
    for(const s of [-1,1]){
      const L=slope(s),n=Math.round(L/.86),h=L/n
      // Felt laid from the eaves upwards, each sheet lapping the one below.
      for(let i=0;i<n;i++){
        const cuts=[X0];while(cuts[cuts.length-1]<X1-.1){const x=cuts[cuts.length-1]+3+R()*2.6;cuts.push(X1-x<1.2?X1:x)}
        for(let c=1;c<cuts.length;c++){
          const a=cuts[c-1]-(c>1?.08:0),b=cuts[c],m=M.felt[R()*3|0],lift=.004*c+R()*.004,f=(u,v,d=0)=>{const x=mix(a,b,s>0?u:1-u),t=(1-v)*h*1.09+(n-1-i)*h-(i===n-1?0:0),z=ridge+s*Math.max(0,t-.02),curl=(1-v)**6*.018*(.6+.6*Math.sin(x*2.3+i));return[x,top(z)+.013+lift+(1-v)*.012+curl+wob(x,z)+droop(x,z)+d,z]}
          const nx=Math.max(6,Math.round((b-a)*(later?9:7)));K.surf(m,nx,later?8:6,(u,v)=>f(u,v),later,ok)
          if(!later){ // tar brushed along the laps, and nails
            const q=()=>.03+R()*.03;let w=Array.from({length:nx+1},q);K.surf(M.tar,nx,2,(u,v)=>{const j=Math.round(u*nx),p=f(u,.0+v*(w[j]*2.2)+.0,.004+.004*Math.sin(v*3.1));return p})
            if(c>1)K.surf(M.tar,2,8,(u,v)=>{const z=f(s>0?0:1,v)[2],x=a+(u-.5)*(.12+.05*Math.sin(v*19+i)),y=top(z)+.026+wob(x,z)+(1-v)*.012;return s>0?[x,y,z]:[2*a-x,y,z]})
          }
        }
      }
      // Patches: squares of newer felt, tarred round the edge.
      if(!later)for(let k=0,N=Math.round((X1-X0)*1.5);k<N;k++){
        const w=.3+R()*.9,l=.25+R()*.6,cx=mix(X0+.6,X1-.6,R()),cz=ridge+s*mix(.5,L-.4,R()),a=(R()-.5)*.5,m=R()<.35?M.tar:M.felt[R()*3|0],P=(q,d,rag)=>(u,v)=>{let p=(u-.5)*w*q,t=(v-.5)*l*q;if(rag){p+=Math.sin(v*23+k)*.02;t+=Math.sin(u*29+k*2)*.02}const x=cx+(p*Math.cos(a)-t*Math.sin(a)),z=cz+(p*Math.sin(a)+t*Math.cos(a))*1;return[x,top(z)+d+wob(x,z),z]}
        const flip=f=>(u,v)=>f(u,1-v);K.surf(M.tar,8,8,flip(P(1.16,.034,1)));K.surf(m,6,6,flip(P(1,.038)))
      }
      // Loose tar runs down the slope.
      if(!later)for(let k=0;k<X1-X0;k++){const x=mix(X0+.3,X1-.3,R()),z0=ridge+s*R()*L*.6,l=.4+R()*1.2,w=.03+R()*.05;K.surf(M.tar,2,8,(u,v)=>{const z=z0+s*v*l,q=x+(s>0?-1:1)*(u-.5)*w*(1.3-v*.9)*2+Math.sin(v*7+k)*.03;return[q,top(z)+.036+wob(q,z)-(Math.abs(u-.5)*.012),z]})}
    }
    // Boarding and rafters, seen from the rooms.
    for(const s of [-1,1]){
      const L=slope(s),n=Math.round(L/.21)
      for(let i=0;i<n;i++){const z=ridge+s*(i+.5)*L/n;let x=X0+.03;while(x<X1-.05){let e=x+1.5+R()*1.5;if(X1-.03-e<.7)e=X1-.03;const y=top(z)-.012;if(!later||alive((x+e)/2,z)>.12)K.plank(R()<.1?M.fresh:M.wall,[x,y,z],[e-.004,y,z],L/n-.005,.02,[0,1,s*(top(ridge)-top(ridge+1))]);x=e}}
      for(let i=0,k=Math.round((X1-X0-.1)/.48);i<=k;i++){
        const x=mix(X0+.05,X1-.05,i/k),z1=ridge+s*(L-.02);let a=.02,b=1;const gone=R(),q=R()
        if(later&&alive(x,mix(ridge,z1,.55))<.12){if(gone<.5)continue;if(gone<.72)b=.3+q*.4;else if(gone<.86)a=.45+q*.2}
        const P=t=>{const z=mix(ridge,z1,t);return[x,top(z)-.075,z]},p=P(a),e=P(b);if(later){e[1]-=q*.09;if(b<1)e[1]-=.12*q}K.plank(M.beam,p,e,.065,.1)
      }
      // Fascia and gutter.
      const zE=ridge+s*L
      if(later){for(const [a,b,d] of [[X0,mix(X0,X1,.36),.05],[mix(X0,X1,.7),X1,.25]])gutter(a,b,zE,s,top,d)}
      else{K.plank(M.wall,[X0,top(zE)-.07,zE-.01*s],[X1,top(zE)-.07,zE-.01*s],.022,.13);gutter(X0,X1,zE,s,top,0)}
    }
    // Ridge: a doubled strip, well tarred.
    if(!later){const nx=Math.round((X1-X0)*7);for(const [w,d,m] of [[.24,.034,M.tar],[.19,.041,M.felt[1]]])K.surf(m,nx,6,(u,v)=>{const x=mix(X0-.01,X1+.01,u),z=ridge+(.5-v)*2*w*(1+.06*Math.sin(x*5));return[x,Math.min(top(z)+d+wob(x,z),top(ridge)+.035),z]})}
  }
  const gutter=(a,b,z,s,top,drop)=>{const n=24,y0=top(z)-.1;K.surf(M.rust,n,8,(u,v)=>{const x=mix(a,b,u),t=Math.PI*(s>0?v:1-v),y=y0-.02*Math.sin(u*Math.PI*3)**2-drop*u*u*2;return[x,y-Math.sin(t)*.055,z+s*.065-Math.cos(t)*.06]},true);for(let x=a+.3;x<b;x+=.95)K.rod(M.iron,x,y0+.05,z,x,y0,z+s*.13,.008,4)}

  // --- frames: posts, tie beams, king posts, purlins ---
  for(const [x,mid] of [[1.6,1],[4.1,1],[7.52,1],[8.86,1]]){
    const sag=later&&x===4.1?.16:0,y=8.71
    if(sag){K.plank(M.beam,[x,y,4.65],[x,y-sag,9.8],.15,.18);K.plank(M.beam,[x,y-sag,9.8],[x,y,14.95],.15,.18)}else K.plank(M.beam,[x,y,x>1.7?4.65:4.65],[x,y,14.95],.15,.18)
    if(x!==1.6&&x!==8.86){K.plank(M.beam,[x,6.38,9.8],[x,y-.09-sag,9.8],.15,.15,V);for(const s of [-1,1])K.plank(M.beam,[x,8.05-sag,9.8+s*.06],[x,8.64-sag,9.8+s*.62],.08,.09)}
    const top=roofY(9.8)-.2;if(!later||x!==4.1)K.plank(M.beam,[x,y+.09,9.8],[x,top-.1,9.8],.13,.13,V);for(const s of [-1,1])if(!later||x!==4.1||s<0){K.plank(M.beam,[x,y+.12,9.8+s*.1],[x,roofY(7.4)-.28,9.8+s*2.2],.09,.1);K.plank(M.beam,[x,y+.09,9.8+s*2.5],[x,roofY(7.3)-.2,9.8+s*2.5],.1,.1,V)}
  }
  ctx.obstacles.push([4,9.7,4.2,9.9,6.4,8.7])
  const purlin=(z,top,x0,x1,b)=>{const y=top(z)-.2;if(!later||!b)K.plank(M.beam,[x0,y,z],[x1,y,z],.12,.15);else{K.plank(M.beam,[x0,y,z],[b,y-.07,z],.12,.15);K.plank(M.beam,[b+.5,y-.45,z+.12],[x1,y,z],.12,.15)}}
  purlin(9.8,roofY,1.3,9.2,4.3);purlin(7.3,roofY,1.3,9.2);purlin(12.3,roofY,1.6,9.2,5.4);purlin(4.68,z=>roofY(z)+.04,1.3,9.2);purlin(14.92,z=>roofY(z)+.04,1.45,9.2)
  K.plank(M.beam,[1.6,8.6,11.02],[1.6,8.6,14.95],.2,.26);for(const z of [11.1,14.84])K.plank(M.beam,[1.6,6.38,z],[1.6,8.5,z],.19,.17,V)  // the opening to the bridge room
  for(const [z,s] of [[11.2,1],[14.74,-1]])K.plank(M.beam,[1.6,7.95,z],[1.6,8.5,z+s*.5],.09,.09)
  purlin(13,bridgeY,-1.65,1.55);purlin(11.1,z=>bridgeY(z)+.05,-1.65,1.5);purlin(14.9,z=>bridgeY(z)+.05,-1.65,1.5);K.plank(M.beam,[0,8.74,11.05],[0,8.74,14.95],.12,.15);K.plank(M.beam,[0,8.8,13],[0,9.16,13],.1,.1,V)

  skin(roofY,1.24,9.3,4.12,15.48,9.8,keepMain,31);skin(bridgeY,-1.78,1.47,10.66,15.36,13,keepBridge,57)
  // Occluders, one cell thick. They also keep the rain out.
  const cover=(top,x0,x1,z0,z1,alive)=>{for(let z=z0;z<z1;z+=.5)for(let x=x0;x<x1;x+=later?.5:x1-x0){const e=later?Math.min(x1,x+.5):x1,y=top(z+.25)+.12;if(!later||alive((x+e)/2,z+.25)>.05)ctx.solid((x+e)/2,y-.31,z+.25,e-x,.62,.5)}}
  cover(roofY,1.25,9.25,4.25,15.25,keepMain);cover(bridgeY,-1.75,1.5,10.75,15.25,keepBridge)

  // --- weights ---
  const ry=x=>x
  const irons=[[1.5,8.9,5.35],[2.2,9.1,7.45],[1.35,8.4,12.05],[2.0,9.2,14.35]]
  if(!later){
    for(const [a,b,z] of irons){const y=roofY(z)+.045,m=a+(b-a)*(.45+r()*.2);K.iron(M.rust,[a,y,z],[m,y,z+.03]);K.iron(M.rust,[m+.02,y,z+.05],[b,y,z-.02]);K.span(M.rust,m-.18,m+.2,y+.02,y+.055,z-.015,z+.075)}
    K.iron(M.rust,[-1.6,bridgeY(14.4)+.045,14.4],[1.3,bridgeY(14.4)+.045,14.42]);K.iron(M.rust,[-1.7,bridgeY(11.6)+.045,11.6],[1.2,bridgeY(11.6)+.045,11.58])
    for(let i=0;i<46;i++){const [a,b,z]=irons[i%4],up=z<9.8?-1:1,x=mix(a,b,r()),Z=r()<.72?z-up*(.1+r()*.05):mix(4.5,15,r()),q=.06+r()*.08;K.rock(M.stones[r()*6|0],x,roofY(Z)+.03+q*.42,Z,q*1.35,q*.66,q)}
    for(let i=0;i<9;i++){const z=i%2?14.27:11.72,q=.06+r()*.06;K.rock(M.stones[r()*6|0],mix(-1.5,1.2,r()),bridgeY(z)+.03+q*.42,z,q*1.3,q*.66,q)}
    // Chains over the ridge, down to rings in the wall.
    for(const x of [1.86,7.32]){
      const over=[];for(let z=4.1;z<=15.5;z+=.55)over.push([x+Math.sin(z*1.7+x)*.04,roofY(z)+.055+(Math.abs(z-5.35)<.3||Math.abs(z-7.45)<.3||Math.abs(z-12.05)<.3||Math.abs(z-14.35)<.3?.06:0),z])
      K.chain(M.rust,[[x+.05,7.0,4.52],[x+.04,8.2,4.2],...over,[x+.02,8.3,15.42],[x+.05,6.9,15.12]]);for(const z of [4.54,15.08]){K.lathe(M.rust,x+.05,6.9,z,[[.001,-.02],[.05,-.02],[.05,.02],[.001,.02]],8)}
    }
    K.chain(M.rust,[[-.6,7.0,10.95],[-.58,8.4,10.72],[-.6,8.95,10.7],[-.6,9.3,12],[-.6,9.48,13],[-.6,9.28,14],[-.6,9.0,15.3],[-1.32,7.6,15.32],[-1.34,6.8,15.08]])
    // A glass pane let into the felt, lit from the room; it shows the roof its own shape.
    {const x=4.95,z=7.75,k=[0,1,-.284],P=(a,b,d)=>[x+a,roofY(z+b)+d,z+b];K.plank(M.weak,P(0,-.36,.05),P(0,.36,.05),.5,.01,k);for(const a of [-.27,0,.27])K.plank(M.beam,P(a,-.42,.065),P(a,.42,.065),a?.05:.025,.05,k);for(const b of [-.39,0,.39])K.plank(M.beam,P(-.28,b,.065),P(.28,b,.065),b?.05:.025,.05,k);K.surf(M.tar,10,10,(u,v)=>P((u-.5)*.86,(.5-v)*1.1,.034))}
    if(ctx.now){ctx.lamp(4.95,roofY(7.75)+.45,7.6,0xffa860,.2,{range:4});ctx.lamp(4.4,14.6,7.5,0x8fa3c4,6,{range:15})} // the second: what the fog gives back
    // Stove pipe and a pane of glass let into the felt over the counter.
    K.rod(M.rust,6.9,8.9,5.6,6.9,10.02,5.6,.075,12);K.lathe(M.rust,6.9,10.02,5.6,[[.15,.06],[.001,.16]],12);for(const s of [0,2,4])K.rod(M.iron,6.9+.07*Math.cos(s),9.98,5.6+.07*Math.sin(s),6.9+.13*Math.cos(s),10.09,5.6+.13*Math.sin(s),.007,4);K.surf(M.tar,14,3,(u,v)=>{const a=u*6.283,q=.08+v*.13*(1+.2*Math.sin(a*3)),x=6.9+Math.cos(a)*q,z=5.6+Math.sin(a)*q;return[x,roofY(z)+.045+(1-v)*.05,z]},true)
  }else{
    // The iron outlasts the timber: rails across the gap, one hanging into the room, chains slack.
    K.iron(M.rust,[1.4,roofY(5.35)-.02,5.35],[4.9,roofY(5.35)-.08,5.2]);K.iron(M.rust,[5.4,roofY(7.3)-.09,7.35],[9.1,roofY(7.45)-.09,7.45]);K.iron(M.rust,[8.5,8.86,12.0],[5.5,6.46,10.6]);K.iron(M.rust,[6.4,roofY(12.3)-.09,12.33],[9.2,roofY(12.3)-.09,12.3])
    K.chain(M.rust,[[2.6,7,4.5],[2.6,8.7,4.05],[2.65,9.1,5.2],[2.6,8.7,6.3],[2.5,7.7,6.7]]);K.chain(M.rust,[[8.15,6.9,15.1],[8.15,8.9,15.5],[8.2,9.3,13.6],[8.1,8.6,12.4],[8.05,7.9,12.3]])
  }
  // Downpipes: to the drain beside flight two, and to the lane.
  for(const p of [[[1.36,8.62,4.05],[1.38,8.4,4.3],[1.4,8.1,4.55],[1.4,6.4,4.7],[1.4,4.4,5.2],[1.4,3.6,6]],[[9.12,8.6,15.55],[9.08,8.35,15.35],[8.86,8.1,15.13],[8.86,5,15.13],[8.86,3.3,15.14]]])K.tube(M.rust,p,9,.042)
}
