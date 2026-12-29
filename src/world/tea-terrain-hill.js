// The hill: earth in level bands that melt into a natural slope towards the sides, retaining walls on every step between
// bands, natural rock beside flight two and behind the lookout. `height(x,z)` is the visible ground outside the paved floors.
import {backing,bedrock,boulder,clip,crag,dryWall,hash,lattice,noise,smooth,stone,upright} from './tea-terrain-stone.js'
import {area,fall,gap,stairs} from './tea-plan.js'

const mix=(a,b,k)=>a+(b-a)*k
// Natural slope without any building, z -> y.
const slope=[[-50,33],[-20,13.8],[-17,11.8],[-9.4,9.5],[-3,7.6],[4.6,6.7],[15,4],[21.6,2.6],[28,.4],[34,-.6],[42,-5.5],[70,-25]]
const natural=z=>{for(let i=1;i<slope.length;i++)if(z<slope[i][0]){const a=slope[i-1],b=slope[i];return mix(a[1],b[1],(z-a[0])/(b[0]-a[0]))}return-25}
const eastBank=z=>4.4+(15-z)/10.4*1.98
// Bands from the valley up: south edge, north edge, level at the edges (south, north), inner ends west and east (null: whole width).
const lip=x=>noise(x*.5,4,8)*.5+noise(x*1.7,4,9)*.14
export const bands=[
  {z1:70,z0:34.1,y:z=>-.05-(z-34.1)*.5-Math.max(0,z-41)*.2,w:null},
  {z1:34.1,z0:28,y:()=>-.02,w:-5,e:5},
  {z1:28,z0:26,y:()=>1.03,w:-1.3,e:1.6},{z1:26,z0:23.8,y:()=>2.08,w:-1.3,e:1.6},{z1:23.8,z0:21.6,y:()=>3.06,w:-1.3,e:1.6},
  {z1:21.6,z0:15,y:()=>3.17,w:-9,e:9},
  {z1:15,z0:4.6,y:(z,x)=>x<0?8.56:eastBank(z),w:-1.95,e:9},
  {z1:4.6,z0:-3,y:()=>6.36,w:-7,e:9},
  {z1:-3,z0:-5.2,y:()=>7.48,w:-1.1,e:1.4},{z1:-5.2,z0:-7.4,y:()=>8.58,w:-1.1,e:1.4},{z1:-7.4,z0:-9.4,y:()=>9.47,w:-1.1,e:1.4},
  {z1:-9.4,z0:-17.9,y:()=>9.56,w:-5,e:5},
  {z1:-17.5,z0:-50,y:(z,x)=>12.9+(-17.5-z)*.6+lip(x)*smooth(-23,-17.5,z),w:null}
]
export const well={x:-12.25,z:12.4,r:1.75,y:8.45,slid:1.75} // the slide of the slope carried its shaft `slid` metres downhill and bared it
let late=false
// Edge between two bands: straight where it borders a floor, wandering elsewhere.
function edge(z,x){
  const a=Math.abs(x),n=noise(x*.33,z*1.7,4)
  if(z===26||z===23.8||z===-5.2||z===-7.4)return z+smooth(2.2,4,a)*n*.3
  if(z===28)return z-(.5+n*.5)*.3*smooth(1.8,3,a)
  if(z===15)return x<0?14.5:z
  if(z===-3)return z-(.5+n*.5)*.3*smooth(1.8,3,a)
  return z
}
function slip(x,z){
  if(!late)return 0
  const west=smooth(9.2,11.8,-x)*smooth(14.4,16.4,z)*smooth(30,25.5,z)*2.5
  return z<15?smooth(11,14.2,z)*smooth(9.5,10.7,-x)*smooth(20,15,-x)*4.9:west
}
function level(b,x,z){
  const a=Math.abs(x),k=b.w===null?smooth(10,20,a)*.35:smooth(10.5,17,a)
  return mix(b.y(z,x),natural(z),k)+noise(x*.9,z*.9,2)*.045+noise(x*.21,z*.24,3)*1.1*smooth(12,24,a)+noise(x*.07,z*.08,6)*3.2*smooth(16,40,a)-slip(x,z)
}
export function height(x,z){const b=bands.find(b=>z<=b.z1&&z>=b.z0)||bands[bands.length-1];return level(b,x,z)}

export function hill(B,M,later){
  late=later
  const xs=(from,to)=>{const o=[from],s=Math.sign(to-from);let x=from,d=.55;while(s*(to-x)>d*.6){if(Math.abs(x)>14)d*=1.17;x+=s*d;o.push(x)}o[o.length-1]=to;return o}
  const scar=(x,y,z)=>{const k=noise(x*.8,y*.9+z*.5,12)*.5+.5;return M.scar[k*M.scar.length|0]}
  const soil=(x,y,z)=>slip(x,z)>.35+noise(x*2,z*2,5)*.25?scar(x,y,z):M.soil
  for(const b of bands){
    const n=Math.max(2,Math.round((b.z1-b.z0)/(b.w===null?1.3:.6)))
    for(const X of b.w===null?[[...xs(-0,-48)].reverse().concat(xs(0,48).slice(1))]:[xs(b.w,-48).reverse(),xs(b.e,48)])
      lattice(B,X.length-1,n,(i,j)=>{const x=X[i],z=mix(edge(b.z1,x),edge(b.z0,x),j/n);return[x,level(b,x,z),z]},soil)
  }
  // Raw earth behind the walls, from the band below up to the band above.
  for(let i=1;i<bands.length;i++){
    const lo=bands[i-1],hi=bands[i],up=hi.z1===-17.5,Z=hi.z1
    for(const s of [-1,1]){
      const d=i===1?0:up?14:Math.max(Math.abs(s<0?hi.w:hi.e),Z===15&&s<0?1.6:0),X=xs(s*d,s*48);if(s<0)X.reverse()
      const back=Z===4.6 // here the southern band is the higher one, and its face looks uphill
      lattice(B,X.length-1,4,(i,j)=>{const x=X[i],z=edge(Z,x),a=level(lo,x,z)-(back?0:.3),b=level(hi,x,z)-(back?.3:0),lift=Math.max(0,b-a-1),k=j/4;return[x,mix(a,b,k),z+(up?.65-k*.5:0)+(back?.12:-.14)+Math.sin(k*Math.PI)*lift*.4*crag(x,k*3,z,1.1,3)*smooth(9,11,Math.abs(x))]},(x,y,z)=>Math.abs(x)>9.2?scar(x,y,z):M.dark)
    }
  }
}

// Every retaining wall. Segments are short, so that lines wander, and differ in pattern, corner piers and cap stones.
export function walls(B,M,later){
  const S=M.stone,lost=later?.035:0,rough=later?1.5:1
  const put=(x0,z0,x1,z1,y,top,bot,o={})=>{
    const F=upright(x0,z0,x1,z1,y,o.lean??.05),t=a=>top(a)-y,b=a=>bot(a)-y;backing(B,M.dark,F,F.L,t,b)
    dryWall(B,o.pale?M.pale:S,F,F.L,{lost,rough,...o,top:t,bot:b})
  }
  // Terraces beside flights one and three: fronts.
  const run=(z,s,x0,x1,i0,cut)=>{
    const lo=bands[i0],hi=bands[i0+1];let x=x0,k=0
    while(s*(x1-x)>.4){
      const l=Math.min(s*(x1-x),2.6+hash(z*10,k,s+3)*2.1),e=s*(x1-x)-l<1.2?x1:x+s*l,h=hash(z*10,k,s+8);if(cut?.(x+(e-x)/2)){x=e;k++;continue}
      const a=s>0?x:e,b=s>0?e:x,za=edge(z,a)+.05+h*.05,zb=edge(z,b)+.05+h*.05,X=t=>a+(b-a)*t/Math.hypot(b-a,zb-za)
      put(a,za,b,zb,level(lo,(a+b)/2,z)-.1,t=>level(hi,X(t),z-.1)+.05+h*.1,t=>level(lo,X(t),z+.1),{seed:Math.round(z*7+k*13+s*50+400),kind:k%3===1?'course':'tail',ends:(s>0?'0':'1')+(h>.6?(s>0?'1':'0'):''),pale:h<.2,w:.25+h*.05,row:.38+h*.08,near:Math.abs(x)<6});x=e;k++
    }
  }
  const slid=x=>later&&x<-9.2
  run(28,-1,-1.24,-13.5,1,slid);run(28,1,1.54,13.5,1);run(26,-1,-1.24,-12.5,2,slid);run(26,1,1.54,12.5,2);run(23.8,-1,-1.24,-12,3,slid);run(23.8,1,1.54,12,3)
  run(-3,-1,-1.04,-13,7);run(-3,1,1.34,13,7);run(-5.2,-1,-1.04,-12,8);run(-5.2,1,1.34,12,8);run(-7.4,-1,-1.04,-11.5,9);run(-7.4,1,1.34,11.5,9)
  run(15,1,9.1,14.5,5)
  // Walls along the flights; the east side leaves room for the drain.
  const saw=(s,ys,cuts)=>a=>{let i=0;while(i<cuts.length&&a>cuts[i])i++;return ys[i]}
  for(const [s,ys,cuts,n] of [[stairs.one,[1.05,2.1,3.1],[2,4.2],1],[stairs.three,[7.5,8.6,9.52],[2.2,4.4],2]]){
    const top=saw(s,ys,cuts),end=s.z-6.4,line=a=>s.y+a*.5-.3
    put(s.x0-.05,s.z,s.x0-.05,end,s.y,a=>top(a)+.06,line,{seed:60+n,ends:'0',lean:.02,rough:.7*rough,row:.38})
    put(s.x1+.35,end,s.x1+.35,s.z,s.y,a=>top(6.4-a)+.06,a=>line(6.4-a),{seed:70+n,ends:'1',lean:.02,rough:.7*rough,row:.38})
  }
  // The great wall of the lane: two stages with a planted shelf between them, one projecting pier.
  const shelf=x=>x>-5.2?5.7:6.35,deep=x=>later&&x<-9.2?level(bands[5],x,15.2)-.3:3.1
  for(const [a,b,k,kind] of [...(later?[]:[[-14,-9.6,0,'course']]),[-9.6,-5.2,1,'tail'],[-5.2,-1.52,2,'tail']]){
    put(a,14.94,b,14.94,3.1,()=>shelf((a+b)/2),t=>deep(a+t),{seed:20+k,kind,ends:k===2?'01':'0',lean:.035,row:.44,w:.29,capDeep:.42})
    put(a,14.62,b,14.62,shelf((a+b)/2)-.1,t=>8.6+noise((a+t)*.5,1)*.12-(later?Math.max(0,noise((a+t)*.7,2,15)+.1)*1.1:0),()=>shelf((a+b)/2)-.1,{seed:30+k,kind:k===1?'course':'tail',ends:k===2?'1':'',lean:.05,pale:k===1})
  }
  for(const [a,b] of [[-14,-9.6],[-9.6,-5.2],[-5.2,-1.52]]){const y=shelf((a+b)/2)-.05;B.flat(M.earth[3],a,14.3,b,14.9,y)}
  B.quad(M.dark,[-1.58,6,14.5],[-1.58,6,10.9],[-1.58,8,10.9],[-1.58,8,14.5]);B.flat(M.earth[2],-2.05,10.9,-1.56,14.5,8) // hidden by the bridge room
  put(-1.54,15,-1.54,11,3.1,()=>6.12,()=>3.1,{seed:41,ends:'0',lean:0,cap:0,rough:.6})
  // Forecourt: the wall under the wood, facing uphill; it runs from the head of flight two to the west.
  put(-1.24,4.66,-6.2,4.66,6.3,a=>a<.34?7.3:8.62+noise(a*.5,2)*.1,()=>6.3,{seed:44,ends:'0',lean:.03});put(-6.2,4.7,-13,4.7,6.3,a=>8.6+noise(a*.5,5)*.14,()=>6.3,{seed:45,kind:'course',ends:'0',lean:.05})
  // Masonry that holds the rock beside the lower end of flight two, and a short piece at its head.
  put(-1.26,11,-1.26,9.35,3.1,a=>7+noise(a*2,7)*.2-a*.35,a=>3.1+a*.5-.2,{seed:47,ends:'1',lean:.02,rough:.7})
  put(-1.26,5.5,-1.26,4.62,5.8,a=>7.3,a=>5.7+a*.5,{seed:48,ends:'0',lean:.01,rough:.7,kind:'course'})
}

// How strongly iron-bearing water has stained a point beside or in flight two (2126), 0..1.
const stain=(z,y,n)=>smooth(2.1,.6,Math.abs(z-fall.z+n*.5))*smooth(2.5,5,y+n)
export function rocks(B,M,later){
  const shade=(k,n)=>M.rock[Math.max(0,Math.min(M.rock.length-1,(k*.5+.5+n*.25)*M.rock.length|0))]
  const ochre=k=>M.ochre[Math.max(0,Math.min(M.ochre.length-1,k*M.ochre.length|0))]
  // Left of flight two: recessed where the 2126 waterfall comes down, with a lip at its head.
  const nz=30,nv=30
  lattice(B,nz,nv,(i,j)=>{
    const z=11.05-i/nz*6.5,near=smooth(1.7,.8,Math.abs(z-fall.z)),top=8.62+smooth(1.6,.5,Math.abs(z-fall.z))*.5+noise(z*1.3,2,7)*.14,foot=3.2+(11-z)*.5-.7,v=Math.min(1,j/(nv-6)),over=Math.max(0,j-(nv-6))/6
    const y=mix(foot,top,v)-over*over*(top-8.5),d=-.09+crag(z,y,0,.95,21)*.05,ends=smooth(4.5,5.3,z)*smooth(11.05,10.5,z)
    const x=-1.36-near*.26-v*v*.18-over*.75+Math.min(d*(1-over)*ends,.1);return[x,y,z]
  },(x,y,z)=>{const n=noise(z*1.6,y*1.6,31),k=later?stain(z,y,n)*(.75+n*.5):0;return k>.12?ochre(k):shade(noise(z*.9,y*2.3,33),n)},{facet:true})
  {const F=upright(-1.36,11.05,-1.36,4.55,2.9,0),lip=z=>8.55+smooth(1.6,.5,Math.abs(z-fall.z))*.5+noise(z*1.3,2,7)*.14
    bedrock(B,F,F.L,6.4,{seed:3,size:.72,flat:.62,out:.17,max:.09,top:a=>lip(11.05-a)-2.9,at:(a,b)=>{const v=Math.min(1,b/5.7);return-smooth(1.7,.8,Math.abs(11.05-a-fall.z))*.24-v*v*.16},
      mat:(a,b,h)=>{const z=11.05-a,y=b+2.9,n=h*2-1,k=later?stain(z,y,n*.6)*(.7+n*.35):0;return k>.12?ochre(k):shade(noise(z*.9,y*1.6,33),n)}})}
  // Behind the lookout, melting into the slope at both sides.
  const nx=90,nh=16
  lattice(B,nx,nh,(i,j)=>{
    const x=-18+i/nx*36,q=Math.abs(x),v=Math.min(1,j/(nh-5)),over=Math.max(0,j-(nh-5))/5,lo=level(bands[11],x,-17)-.4,hi=level(bands[12],x,-17.6),Y=mix(lo,hi,v)
    const d=-.2+crag(x,Y,0,1.5,23)*.1;const z=-17.42+Math.min(.36,d)*(1-over)-v*.25-over*1.1-smooth(9,20,q)*noise(x*.3,1,4)*.6;return[x,over?level(bands[12],x,Math.min(z,-17.5))+.05:Y,z]
  },(x,y,z)=>{const n=noise(x*1.4,y*1.4,34);return shade(noise(x*.6,y*2.1,35),n)},{facet:true})
  {const F=upright(-15,-17.4,15,-17.4,9.2,0);bedrock(B,F,30,4.6,{seed:5,size:1.75,flat:.3,out:.36,max:.36,dip:.055,parts:3,soft:.5,top:a=>level(bands[12],a-15,-17.6)-9.18,at:(a,b)=>.02-b*b*.02+noise((b+(a-15)*.055)*1.5,a*.12,41)*.24-smooth(9,20,Math.abs(a-15))*noise((a-15)*.3,1,4)*.6,mat:(a,b,h)=>shade(noise(a*.35,b*1.3,35),h*2-1)})}
  if(!later)return
  // Bedrock laid bare under the washed-out steps.
  const s=stairs.two,line=z=>s.y+(s.z-z)*.5
  lattice(B,26,38,(i,j)=>{
    const x=-1.55+i/26*3.1,z=mix(gap[1]+.55,gap[0]-.6,j/38),c=smooth(1.35,.2,Math.abs(x)),mid=Math.min(smooth(gap[1]+.5,gap[1]-.5,z),smooth(gap[0]-.5,gap[0]+.4,z))
    return[x,line(z)-.24-mid*(.12+(1-c)*.12)+crag(x,z*.9,z*.6,.62,25)*.13*mid+crag(x,2,z,.24,26)*.03,z]
  },(x,y,z)=>{const n=noise(x*1.9,z*1.9,36);return ochre(.42+smooth(1.4,.2,Math.abs(x+.2))*.35+n*.3)})
  for(let i=0;i<30;i++){ // stones of the lost steps, pushed to the sides and against the broken edges
    const h=hash(i,1,90),side=i%3===0?-1:1,z=mix(gap[0]+.1,gap[1]-.05,hash(i,2,90)),x=side>0?.62+h*.72:-1.15+h*.28,r=.09+hash(i,3,90)*.17
    boulder(B,i%4?[ochre(.2+h*.5)]:M.stone,x,line(z)-.2+r*.3,z,r,200+i,.62)
  }
  for(let i=0;i<7;i++){const h=hash(i,4,91),z=mix(gap[0]+.4,gap[1]-.3,hash(i,5,91)),x=.35+h*.8;B.rbox(M.stone[i%M.stone.length],x,line(z)-.06,z,.5+h*.3,.13,.3,(hash(i,6,91)-.5)*.9-.2,h*6,(hash(i,7,91)-.5)*.8)}
  for(let i=0;i<9;i++){const x=-1.1+i*.28+hash(i,1,94)*.1,z=gap[0]+.12+hash(i,2,94)*.22;boulder(B,i%3?M.stone:[ochre(.3)],x,line(z)-.22,z,.13+hash(i,3,94)*.12,240+i,.7)}
  // Landslide debris west of the lane, around the bared well shaft.
  for(let i=0;i<54;i++){
    const x=-9.9-hash(i,1,92)*5.5,z=15.2+hash(i,2,92)**1.3*12.3,r=.14+hash(i,3,92)**2.4*.85;if(z>18.2&&z<23.5&&x>-14.4||Math.hypot(x-well.x,z-well.z-well.slid)<well.r+r*.6)continue // a neighbour's house, the well
    boulder(B,hash(i,4,92)<.4?M.scar:M.rock,x,height(x,z)+r*.25,z,r,300+i,.75)
  }
}

// Steps of one flight: two to four long slabs each, worn in the middle, with their drain on the east side.
export function flightOf(B,M,s,n,later){
  const w=s.x1-s.x0,S=(a,b,k)=>hash(a,b,n*400+k),two=later&&n===2,line=z=>s.y+(s.z-z)*.5
  for(let i=0;i<20;i++){
    const z1=s.z-i*.32,y=s.y+(i+1)*.16;if(two&&z1>gap[0]&&z1-.32<gap[1])continue
    const edgeUp=two&&z1<=gap[0]&&z1>gap[0]-.33,edgeLow=two&&z1-.32>=gap[1]&&z1-.64<gap[1],cuts=S(i,0,1)<.45?[.5]:S(i,0,1)<.9?[.34,.68]:[.26,.52,.77]
    const X=[s.x0-.02,...cuts.map((c,k)=>s.x0+w*c+(S(i,k,2)-.5)*.3),s.x1+.01]
    for(let k=0;k<X.length-1;k++){
      const h=S(i,k,3),q=()=>0,sk=(S(i,k,4)-.5)*.03,sk2=(S(i,k+1,4)-.5)*.03,m=M.step[S(i,k,5)*M.step.length|0],mid=Math.abs((X[k]+X[k+1])/2-(s.x0+s.x1)/2)<w*.3
      if((edgeUp||edgeLow)&&S(i,k,9)<.3)continue
      let P=[[X[k]+sk,-z1-.014-S(i,k,6)*.012],[(X[k]+X[k+1])/2,-z1-.012+(mid?.008:0)],[X[k+1]+sk2,-z1-.014-S(i,k,7)*.012],[X[k+1]-sk2,-z1+.37],[X[k]-sk,-z1+.37]]
      const o={gap:.004+h*.003,bev:.02+h*.012,front:-.002-S(i,k,8)*.011,deep:.19,swell:mid?-.007:-.002,round:.05,ta:(S(i,k,10)-.5)*.012,tb:(S(i,k,11)-.5)*.02}
      const F={P:(a,b,d)=>[a,y+d,-b],u:[1,0,0],v:[0,0,-1],n:[0,1,0]}
      if(later){
        const dz=(S(i,k,12)-.5)*.06,da=(S(i,k,13)-.5)*.05,cx=(X[k]+X[k+1])/2;P=P.map(([a,b])=>[a+(S(i,k,14)-.5)*.03,b+dz+(a-cx)*da]);o.ta*=2.2;o.tb*=2.4;o.front-=S(i,k,15)*.014;o.bev+=.008
        if(edgeUp||edgeLow)P=clip(P,(S(i,k,16)-.5)*.6,edgeUp?-1:1,(S(i,k,16)-.5)*.6*cx+(edgeUp?z1-.06:-z1+.24))
        if(S(i,k,17)<.3){const a=(S(i,k,18)-.5)*.9,c=cx+(S(i,k,19)-.5)*.3;stone(B,m,F,clip(P,1,a,c-a*z1),o);stone(B,m,F,clip(P,-1,-a,-c+a*z1),{...o,front:o.front-.012,ta:-o.ta});continue}
      }
      stone(B,m,F,P,o)
    }
  }
  // Bed under the steps, then the drain: a sloping gutter with stone lining and a lintel at both ends.
  const parts=two?[[s.z,gap[1]],[gap[0],s.z-6.4]]:[[s.z,s.z-6.4]],a=s.x1+.02,b=s.x1+.31
  for(const [p,q] of parts){
    B.quad(M.dark,[s.x0-.05,line(p)-.05,p],[s.x1,line(p)-.05,p],[s.x1,line(q)-.05,q],[s.x0-.05,line(q)-.05,q])
    B.quad(M.dark,[s.x1,line(p)-.24,p],[b+.2,line(p)-.24,p],[b+.2,line(q)-.24,q],[s.x1,line(q)-.24,q])
    B.quad(M.dark,[s.x0-.05,line(p)-.6,p+.0],[s.x1,line(p)-.6,p],[s.x1,line(p)-.03,p],[s.x0-.05,line(p)-.03,p])
  }
  for(let i=0;i<20;i++){
    const z=s.z-i*.32,y=line(z)-.15;if(two&&z>gap[0]-.1&&z<gap[1]+.1&&hash(i,3,77)<.7)continue
    const t=later?(hash(i,1,78)-.5)*.1:0
    B.rbox(M.step[hash(i,1,77)*M.step.length|0],(a+b)/2,y-.06+t*.3,z-.16,b-a,.1,.34,.16+t,0,t)
    B.box(M.stone[hash(i,2,77)*M.stone.length|0],s.x1+.03,line(z)+.0,z-.16,.055,.3,.316)
  }
}
