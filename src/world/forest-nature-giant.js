// The old cedar at the deck, some two thousand years, hollow towards the walker; and in 2126 the young one that came up through the platform.
import {random} from '../kit.js'
import {deck,giant,platform,sapling} from './forest-plan.js'
import {skin} from './forest-nature-cedar.js'
import {dress,loadWood,onSkin,stand} from './forest-carve.js'
import {clip,lerp,noise,smooth,tau} from './nature-parts.js'
import {curve} from './nature-tree.js'

const wooden=await loadWood(['forest-giant','forest-young'])
const turn=a=>((a%tau)+tau*1.5)%tau-Math.PI // -PI..PI
export function oldCedar(env){
  const {wood,bough,put,R,r,later}=env,cx=giant.x,cz=giant.z-.35,y0=deck.y??4.8,H=25
  // Up to 8.8 m carved in Blender (tools/blender/forest-giant.py, same numbers for the stem); above that a plain furrowed stem.
  const model=wooden['forest-giant'],mid=h=>[cx+.35*Math.sin(h*.13),cz-.25*Math.sin(h*.11)]
  const rad=(a,h)=>(1.36-.036*h)*(1+.06*Math.sin(3*a+.7+h*.15)+.045*Math.sin(5*a+2.1-h*.1)+.03*Math.sin(8*a+h*.2))
  stand(env.ctx,dress(model,(x,h,z,i,m)=>{const d=m.wide[i],low=smooth(-.5,.3,h);return[m.shade[i]*lerp(.05,1,d**1.3)*lerp(.6,1,low),clip(lerp(.80,.30,h/7)-m.bare[i]*.55-(1-d)*.25,0,1),lerp(.62,.2,m.bare[i]*(1-d))]},[cx,y0,cz]),'giant')
  // Where the old outline had its hollow; the dice of the plants depend on it.
  const hole=(a,h)=>{const d=Math.abs(turn(a-Math.PI/2+.10*Math.sin(h*1.4))),w=.40*Math.sqrt(clip(1-(Math.max(0,h)/2.45)**2.4))+.02;return h>2.5?0:smooth(w+.10,w-.10,d)*smooth(2.45,2.0,h)}
  const Y=[];for(let i=0;i<=14;i++)Y.push(lerp(8.62,H,(i/14)**1.2));const y=j=>{const i=Math.min(Y.length-2,j|0);return lerp(Y[i],Y[i+1],j-i)}
  skin(wood,40,Y.length-1,(a,j)=>{const h=y(j),c=mid(h),e=rad(a,h)-.05*smooth(9.2,8.6,h)+.10*(noise(a*7,h*1.1)-.5);return[c[0]+Math.cos(a)*e,y0+h,c[1]+Math.sin(a)*e]},(a,j)=>[.95,clip(.5-y(j)*.03,.1,1),.55],{across:7})
  const o=wood.count,c=mid(H),e=wood.v(c[0],y0+H+.4,c[1],0,1,0,0,0,.6,.5,.9,0);for(let s=0;s<40;s++)wood.i.push(o-41+s,e,o-40+s)
  const tint=(t,w)=>[.75+.25*Math.max(0,Math.sin(w)),.7-t*.2,.5,0],limb=(p,n=16)=>{const l=curve(p,n);wood.tube(l,9,tint,{flute:.12,phase:p[0][1]});return l}
  // Great arms, each a tree of its own, and roots that grip the slope. The tag rail to the right stays free.
  const arms=[limb([[cx+.9,y0+7.6,cz+.3,.62],[cx+2.6,y0+8.8,cz+.7,.48],[cx+4,y0+11,cz+.8,.36],[cx+4.4,y0+15,cz+.5,.2],[cx+4.3,y0+18.5,cz+.3,.05]]),limb([[cx-1,y0+9.5,cz+.2,.5],[cx-2.8,y0+10.4,cz+.9,.36],[cx-4.2,y0+12.4,cz+1.1,.24],[cx-4.5,y0+16,cz+1,.05]]),
    limb([[cx-.3,y0+12.5,cz+.8,.36],[cx-.6,y0+13.2,cz+2.6,.24],[cx-1.2,y0+14.2,cz+4.2,.13],[cx-1.5,y0+14.6,cz+5.4,.04]]),limb([[cx+.4,y0+5.6,cz+1,.26],[cx+1.1,y0+6.1,cz+2.6,.17],[cx+2.2,y0+6.3,cz+3.9,.10],[cx+3,y0+6.6,cz+4.9,.03]]),limb([[cx-.6,y0+6.7,cz+1,.24],[cx-1.8,y0+7.2,cz+2.3,.16],[cx-3.2,y0+7.3,cz+3.3,.08],[cx-4.2,y0+7.6,cz+3.9,.025]])]
  arms.forEach((l,k)=>{const n=l.length-1;for(let i=k<3?4:5;i<=n;i++){const q=l[i],b=l[i-1],d=Math.atan2(q[2]-b[2],q[0]-b[0]);for(let j=0;j<(k<2?2:2);j++)bough(q,d+(j%2?1:-1)*R(.5,1.5)+(k<2?R(-1.5,1.5):0),R(1.5,2.7)*lerp(1,.62,i/n),R(-.1,.3))}
    put('nest',0,l[3][0],l[3][1]+l[3][3]*.8,l[3][2],R(.7,1.05));for(let i=1;i<8;i++)put(i%2?'fern':'moss',i%2,l[i][0],l[i][1]+l[i][3]*.9,l[i][2],i%2?R(.35,.6):R(.14,.24))})
  for(let i=0;i<34;i++){const h=lerp(11,H,i/33),a=i*2.4,m=mid(h);bough([m[0]+Math.cos(a)*.7,y0+h,m[1]+Math.sin(a)*.7],a,lerp(4,1.4,(h-11)/14)*R(.8,1.1),R(-.05,.25))}
  // What lives on it: ferns in the folds of the bark, cushions of moss on the buttresses.
  for(let i=0;i<(later?46:30);i++){const a=R(0,tau),h=R(.1,1)**1.6*6,f=Math.sin(a);if(hole(a,h)>.02||f>.55&&h<2.6)continue;const {p,n}=onSkin(model,a,h);put(i%3?'fern':'moss',i%2,cx+p[0]-n[0]*.03,y0+p[1],cz+p[2]-n[2]*.03,i%3?R(.3,.62):R(.10,.22),{rz:-n[0]*.9,rx:n[2]*.9})}
}
export function youngCedar(env){
  const {wood,bough,R,put}=env,{x,z}=sapling,y=platform.y??.9,H=13.5
  const rad=(a,h)=>.36*(1-Math.max(0,h)/H*.93)*(1+.06*Math.sin(a*5+1))+Math.exp(-Math.max(0,h+.1)*4)*(.06+.26*(.5+.5*Math.sin(a*5+1))**2),mid=h=>[x+.12*Math.sin(h*.5),z+.08*Math.sin(h*.4+1)-.08*Math.sin(1)]
  // Up to 2.9 m carved in Blender with the roots that run over the planks and dive between them (tools/blender/forest-wood.py young).
  env.timber.push(dress(wooden['forest-young'],(X,h,Z,i,m)=>[m.shade[i]*lerp(.2,1,m.wide[i])*lerp(.6,1,smooth(-.15,.15,h)),clip(.74-h*.17-(1-m.wide[i])*.2,.1,1),.9],[x,y,z]))
  const Y=[2.86,4,6,8,10,12,H],yy=j=>{const i=Math.min(Y.length-2,j|0);return lerp(Y[i],Y[i+1],j-i)}
  skin(wood,20,Y.length-1,(a,j)=>{const h=yy(j),c=mid(h),e=rad(a,h)-.012;return[c[0]+Math.cos(a)*e,y+h,c[1]+Math.sin(a)*e]},()=>[1,.2,.9],{across:2})
  for(let i=0;i<74;i++){const t=(i+.5)/74,h=lerp(2.75,H-.25,t**.92),a=i*2.4+R(-.2,.2),m=mid(h);bough([m[0],y+h,m[1]],a,lerp(2.5,.42,t**.85)*R(.86,1.12),lerp(-.06,.75,t*t))}
  for(let i=0;i<14;i++){const a=R(0,tau),q=R(.42,.8);put(i%2?'fern':'moss',i%2,x+Math.cos(a)*q,y,z+Math.sin(a)*q,i%2?R(.25,.5):R(.08,.16))}
}
