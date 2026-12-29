// Single leaves of the plant atlas, painted in code, and a second map of the same layout drawn by the same strokes:
// slope of the relief (r, g), dullness (b, .5 is average) and how much light passes through (a, .5 is average).
import * as T from 'three/webgpu'
import {random} from '../kit.js'

const tau=Math.PI*2,lerp=(a,b,t)=>a+(b-a)*t,clip=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
// Width of a leaf over its length, as painted. Each leaf fills its cell, so model it `len` long and `len*leafAspect.oneTea` wide.
export const leafAspect={oneBanyan:.5,oneBroad:.5,oneTea:.42,oneCamphor:.48,oneFern:.26,oneGrass:.045,onePothos:.8,oneFig:.7,oneGinger:.19,oneDry:.5,oneBamboo:.13}
// Kept in main memory: reading a canvas back from the graphics card stalls for a tenth of a second each time.
const board=(w,h)=>{const v=document.createElement('canvas');v.width=w;v.height=h;return v.getContext('2d',{willReadFrequently:true})}
const hsl=(h,s,l,a=1)=>`hsla(${h},${s}%,${l}%,${a})`

// Net of the finest veins: borders of a Voronoi pattern, tiling, white on nothing.
let netOnce
export const leafNet=()=>netOnce||=tinted(netTile(random(4451)),'hsl(76,45%,56%)')
function netTile(r){
  const n=192,g=16,c=board(n,n),d=c.createImageData(n,n),P=Float32Array.from({length:g*g*2},()=>.12+.76*r()),k=g/n
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const u=x*k,v=y*k,i=u|0,j=v|0;let a=9,b=9
    for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const o=(((j+q+g)%g)*g+(i+p+g)%g)*2,e=i+p+P[o]-u,f=j+q+P[o+1]-v,s=e*e+f*f;if(s<a){b=a;a=s}else if(s<b)b=s}
    const o=(y*n+x)*4;d.data[o]=d.data[o+1]=d.data[o+2]=255;d.data[o+3]=255*clip(1-(Math.sqrt(b)-Math.sqrt(a))/.2)
  }
  c.putImageData(d,0,0);return c.canvas
}
const tinted=(tile,colour)=>{const c=board(tile.width,tile.height);c.drawImage(tile,0,0);c.globalCompositeOperation='source-in';c.fillStyle=colour;c.fillRect(0,0,tile.width,tile.height);return c.canvas}
// Soft blotches in two tones for uneven green.
function blotTile(r){
  const s=board(24,24),d=s.createImageData(24,24);for(let i=0;i<576;i++){const l=r()<.5;d.data.set(l?[12,40,14]:[205,215,95],i*4);d.data[i*4+3]=r()*255}
  s.putImageData(d,0,0);const c=board(256,256);c.imageSmoothingQuality='high';c.drawImage(s.canvas,0,0,256,256);return c.canvas
}

// profile(t): half width 0..1 from the stem to the tip. Numbers below are in leaf space: 503 long, true to shape.
const oval=(a,b)=>{const p=a/(a+b),m=p**a*(1-p)**b;return t=>t**a*(1-t)**b/m}
const ease=t=>t*t*(3-2*t),drip=(f,at,w)=>t=>Math.hypot(t<at?f(t/at):0,w*ease(clip((t-at+.3)/.3))*Math.min(1,(1-t)/(1-at)))
const heart=(low,wide,p)=>t=>{if(t<wide)return low+(1-low)*Math.sqrt(1-((wide-t)/(wide-.015))**2);const u=(t-wide)/(1-wide);return(1-u**p)*(1-.4*u**4)}
// again(h): draws the old cells that hold one large leaf once more, small, because reading the colour canvas back is slow.
export function paintLeaves(cv,S,cols,cell,again){
  const c=cv.getContext('2d'),h=board(cv.width/2,cv.height/2),r=random(4451),R=(a,b)=>a+(b-a)*r(),L=S-9
  const net=netTile(r),blot=blotTile(r),netDark=tinted(net,'rgb(40,190,40)'),netPale=tinted(net,'hsl(76,45%,56%)')
  again(h)
  const X=i=>i%cols*S,Y=i=>(i/cols|0)*S
  h.fillStyle='rgb(150,128,128)';h.fillRect(0,h.canvas.height/2,h.canvas.width,h.canvas.height/2)
  // Runs f for the colour and for the relief with the same transform; paths are made once, so both agree.
  const both=(i,k,f)=>{for(const g of[c,h]){const s=g===c?1:.5;g.save();g.setTransform(s,0,0,s,X(i)*s,Y(i)*s);g.beginPath();g.rect(3,3,S-6,S-6);g.clip();g.translate(S/2,S-4);g.scale(k,1);g.lineCap=g.lineJoin='round';f(g,g===c);g.restore()}}
  const line=(g,p,w,s)=>{g.lineWidth=w;g.strokeStyle=s;g.stroke(p)}
  // Relief strokes: height in red, dullness in green, light let through in blue.
  const relief=(a,b,d,q)=>`rgba(${a},${b},${d},${q})`

  function leaf(name,o){
    const i=cell[name],W=L*leafAspect[name]/2,k=(S/2-12)/W/(1+(o.wave??.02)+Math.abs(o.bend||0)*.7),neck=(o.neck??7)/k,{hue,sat,lum}=o,n=o.teeth?o.teeth*5:110,bend=o.bend||0
    const mid=t=>bend*W*Math.sin(Math.PI*Math.min(1,t*1.02))*t,joint=o.notch||0
    const rag=Array.from({length:40},()=>r()),ragged=(t,s)=>{const q=t*18+(s>0?20:0),a=q|0;return lerp(rag[a%40],rag[(a+1)%40],ease(q-a))-.5}
    const half=(t,s)=>{let w=o.profile(t)*W;if(o.teeth&&t>.1&&t<.96)w-=o.bite*W*(1-(t*o.teeth%1))*Math.min(1,(1-t)*4);w*=1+(o.wave??.02)*ragged(t,s)*2;return Math.max(w,t<.05&&!joint?neck*(1.35-t*7):0)}
    const pt=(t,s,q=1)=>[mid(t)+s*q*half(t,s),-L*t],shape=new Path2D(),t0=joint?.016:0
    if(joint){shape.moveTo(-neck,0);shape.lineTo(-neck,-L*joint);shape.quadraticCurveTo(-W*.16,-L*.03,...pt(t0,-1))}
    for(let j=joint?1:0;j<=n;j++)shape.lineTo(...pt(lerp(t0,1,j/n),-1))
    for(let j=n-1;j>=(joint?1:0);j--)shape.lineTo(...pt(lerp(t0,1,j/n),1))
    if(joint){shape.lineTo(...pt(t0,1));shape.quadraticCurveTo(W*.16,-L*.03,neck,-L*joint);shape.lineTo(neck,0)}
    shape.closePath()
    const rib=new Path2D(),spine=[1.3,.5].map(w=>{const p=new Path2D(),z=(o.rib??6)*w/2*(o.thick||1)/Math.sqrt(k);for(let j=0;j<=20;j++)p.lineTo(mid(j/20)-z*(1-j/20),-L*j/20*.97);for(let j=20;j>=0;j--)p.lineTo(mid(j/20)+z*(1-j/20),-L*j/20*.97);return p}),side=new Path2D(),sideIn=new Path2D(),third=new Path2D();rib.moveTo(0,0)
    for(let j=1;j<=24;j++){const t=j/24*.985;rib.lineTo(mid(t),-L*t)}
    // Side veins leave the midrib, bend towards the tip and end just inside the edge.
    const m=o.pairs||0,vein=(u,s)=>{
      const a=lerp(o.from??.07,o.to??.86,u**(o.crowd||1)),e=clip(a+(o.rise??.16)*(1-a*.5)+(o.low||0)*(u-.6)*(u<.6?1:0),.03,.985),p=[mid(a),-L*a],q=pt(e,s,.93);if(o.rise>.3)q[0]=mid(e)+s*half(e,s)*(.8+.13*(1-u))
      return[p,[lerp(p[0],q[0],o.arch??.6),lerp(p[1],q[1],.32)],q]},at=(v,f)=>[0,1].map(k=>(1-f)**2*v[0][k]+2*f*(1-f)*v[1][k]+f*f*v[2][k])
    for(const s of[-1,1]){let was=null
      for(let j=0;j<m;j++){const v=vein(clip((j+(s>0?.32:0)+R(-.12,.12))/m),s);side.moveTo(...v[0]);side.quadraticCurveTo(...v[1],...v[2]);const f=at(v,.45);sideIn.moveTo(...v[0]);sideIn.quadraticCurveTo(lerp(v[0][0],v[1][0],.5),lerp(v[0][1],v[1][1],.5),...f)
        if(was&&o.ladder)for(let q=1;q<=o.ladder;q++){const f=(q-.5+R(-.25,.25))/o.ladder,A=at(was,f),B=at(v,clip(f+R(-.08,.08)));third.moveTo(...A);third.quadraticCurveTo((A[0]+B[0])/2+R(-4,4)/k,(A[1]+B[1])/2+R(-4,4),...B)}
        // Neighbours join in loops along the edge.
        if(was&&o.loops){const A=at(was,.99),B=at(v,.8);third.moveTo(...A);third.quadraticCurveTo(lerp(A[0],B[0],-.1),lerp(A[1],B[1],.5),...B)}
        was=v}}
    const long=new Path2D();for(let j=1;j<(o.long||0);j++)for(const s of[-1,1]){const q=j/o.long;for(let e=0;e<=36;e++){const t=lerp(.01,.97,e/36);long[e?'lineTo':'moveTo'](mid(t)+s*q*half(t,s)*.97,-L*t)}}
    const basal=new Path2D();for(const [e,b]of o.basal||[])for(const s of[-1,1]){basal.moveTo(0,-L*(joint||.03));const q=pt(e,s,.86);basal.bezierCurveTo(q[0]*b,-L*(joint||.03)-L*e*.16,q[0]*.95,-L*lerp(joint||.03,e,.42),...q)}
    const spots=Array.from({length:o.spots||0},()=>{const t=R(.1,.9),s=r()<.5?-1:1,p=pt(t,s,Math.sqrt(r())*.95);return[...p,R(1.5,1)**6*.35+1.2,R(.5,1)]})
    const holes=(o.holes||[]).map(([t,q,z])=>{const p=new Path2D(),[x,y]=pt(t,Math.sign(q),Math.abs(q)),f=R(0,9);for(let e=0;e<=14;e++){const a=e/14*tau,w=z*(1+.22*Math.sin(a*3+f)+.12*Math.sin(a*5+f*2));p[e?'lineTo':'moveTo'](x+Math.cos(a)*w/k**.5,y+Math.sin(a)*w)}p.closePath();return p})
    const slim=v=>v/Math.sqrt(k)*(o.thick||1)
    both(i,k,(g,colour)=>{
      g.fillStyle=colour?hsl(hue,sat,lum):relief(170,o.dull??112,o.thin??140,1);g.fill(shape);g.save();g.clip(shape)
      if(colour){
        // Tips are young and lighter, the blade darkens towards the midrib, no half is quite like the other.
        const y=g.createLinearGradient(0,0,0,-L);y.addColorStop(0,hsl(hue-10,sat,lum+6,.55));y.addColorStop(.3,hsl(hue,sat,lum,0));y.addColorStop(1,hsl(hue-14,sat,lum+7,.5));g.fillStyle=y;g.fillRect(-W*1.1,-L,W*2.2,L)
        g.fillStyle=hsl(hue+5,sat,lum-5,.18);g.fillRect(0,-L,W*1.1,L)
        if(o.core){const f=g.createRadialGradient(0,-L*.42,W*.1,0,-L*.42,L*.52);f.addColorStop(0,hsl(hue+8,sat,lum-13,o.core));f.addColorStop(.6,hsl(hue+6,sat,lum-9,o.core*.6));f.addColorStop(1,hsl(hue,sat,lum,0));g.fillStyle=f;g.fillRect(-W*1.1,-L,W*2.2,L)}
        g.globalAlpha=o.mottle??.13;g.drawImage(blot,R(-1.6,-1.1)*W,-L*1.3,W*3.2,L*1.5);g.globalAlpha=1
      }else{g.globalAlpha=.16;g.drawImage(blot,-W*1.3,-L*1.2,W*3.2,L*1.5);g.globalAlpha=1}
      // Blade puffs up between the veins: wide soft valleys along them.
      for(const [w,a]of[[30,.16],[19,.2],[10,.26]])for(const p of[side,basal])line(g,p,slim(w*(o.puff??1)),colour?hsl(hue+9,sat,lum-11,a*.8):relief(60,128,118,a*(o.deep??1)))
      for(const [w,a]of[[34,.2],[18,.3]])line(g,rib,slim(w),colour?hsl(hue+8,sat,lum-10,a*.8):relief(70,128,120,a))
      if(o.net!==0){
        const z=o.fine||.55,f=g.createPattern(colour?netPale:netDark,'repeat');f.setTransform(new DOMMatrix([z/k**.5,0,0,z,0,0]));g.fillStyle=f;g.globalAlpha=(o.net??.2)*(colour?.8:1);g.fillRect(-W*1.1,-L,W*2.2,L);g.globalAlpha=1
      }
      const V=(p,w,a,deep=20)=>line(g,p,slim(w),colour?hsl(o.veinHue??hue-16,sat*.8,lum+(o.pale??12),a):relief(deep,200,o.veinThin??56,a))
      V(third,1.3,.42);V(long,1.5,o.longA??.4);V(side,1.7,.62);V(sideIn,2.8,.55);V(basal,3,.8);V(rib,2.4,.9,10);g.fillStyle=colour?hsl(o.veinHue??hue-16,sat*.8,lum+(o.pale??12)):relief(10,190,o.veinThin??56,1);g.fill(spine[0])
      if(colour){g.fillStyle=hsl((o.veinHue??hue)-6,sat*.7,lum+(o.pale??12)*1.9,.6);g.fill(spine[1]);line(g,shape,slim(o.rim??5),hsl(o.edge??hue-20,sat*.8,lum+(o.edgeLum??9),o.rim?.8:.55))}
      else line(g,shape,slim(6),relief(120,150,150,.5))
      for(const [x,y,z,a]of spots){g.save();g.translate(x,y);g.scale(1/k**.5,1);if(colour){g.fillStyle=hsl(48,45,lum+14,a*.35);g.beginPath();g.arc(0,0,z*1.9,0,7);g.fill()}g.fillStyle=colour?hsl(28,45,19,a*.7):relief(120,225,70,a);g.beginPath();g.arc(0,0,z,0,7);g.fill();g.restore()}
      // Browned tip and stretches of the edge.
      for(const [t,q,z]of o.burn||[]){const[x,y]=pt(t,Math.sign(q)||1,Math.abs(q)),f=g.createRadialGradient(0,0,0,0,0,z);g.save();g.translate(x,y);g.scale(1/k**.5,1);if(colour){f.addColorStop(0,hsl(30,45,27,.95));f.addColorStop(.62,hsl(33,50,33,.85));f.addColorStop(.8,hsl(50,55,46,.5));f.addColorStop(1,hsl(56,50,42,0))}else{f.addColorStop(0,relief(140,230,70,1));f.addColorStop(1,relief(140,200,100,0))}g.fillStyle=f;g.fillRect(-z,-z,z*2,z*2);g.restore()}
      if(colour)for(const p of holes){line(g,p,slim(9),hsl(50,50,44,.6));line(g,p,slim(5),hsl(28,45,21,.9))}
      g.restore();if(colour){g.globalCompositeOperation='destination-out';for(const p of holes)g.fill(p)}
    })
  }
  leaf('oneBanyan',{profile:drip(oval(.72,.68),.965,.09),hue:99,sat:52,lum:27,pairs:9,from:.08,to:.85,rise:.13,arch:.55,loops:1,ladder:3,net:.2,fine:.5,bend:.05,puff:.8,deep:.7,spots:5})
  leaf('oneBroad',{profile:oval(.75,.98),hue:93,sat:50,lum:28,pairs:9,rise:.17,arch:.62,ladder:7,loops:1,net:.26,bend:-.07,wave:.035,spots:12,holes:[[.62,.62,9]],burn:[[.35,1.02,20]],rib:7})
  leaf('oneTea',{profile:oval(.85,1),teeth:26,bite:.055,hue:96,sat:50,lum:27,pairs:8,from:.1,to:.84,rise:.12,arch:.6,loops:1,ladder:5,net:.24,fine:.6,puff:1.25,deep:1.35,spots:4,rib:7})
  leaf('oneCamphor',{profile:drip(oval(.85,1.25),.99,.03),hue:90,sat:54,lum:31,pairs:5,from:.3,to:.8,rise:.18,arch:.6,ladder:5,basal:[[.72,.72]],net:.24,wave:.03,bend:.06,spots:4,pale:15,rib:7,puff:1.2})
  leaf('oneGrass',{profile:t=>(.6+.4*Math.sin(Math.min(1,t/.4)*Math.PI/2))*(1-t**2.4)**.85,hue:86,sat:46,lum:32,long:7,net:0,neck:0,longA:.5,burn:[[1,0,34]],edgeLum:12,rib:12,thick:.36,bend:.03,mottle:.1,thin:150})
  leaf('onePothos',{profile:heart(.44,.27,1.6),notch:.12,neck:9,hue:91,sat:55,lum:32,pairs:7,from:.2,to:.8,rise:.2,low:.3,arch:.72,ladder:4,basal:[[.06,.75],[.2,.8]],net:.14,fine:.7,wave:.02,spots:6,rib:10,puff:1.5,deep:.9,mottle:.2})
  leaf('oneFig',{profile:heart(.36,.32,1.65),notch:.07,neck:9,hue:96,sat:46,lum:28,pairs:5,from:.16,to:.78,rise:.22,arch:.68,ladder:4,basal:[[.2,.75]],net:.38,fine:.95,wave:.02,spots:3,rib:8,puff:1.4,deep:1.5,pale:16,rim:15,edgeLum:17,core:.5})
  leaf('oneGinger',{profile:oval(.5,1.02),hue:90,sat:50,lum:31,pairs:32,from:.01,to:.8,rise:.34,arch:.42,net:.07,puff:.28,deep:.9,bend:.04,wave:.02,spots:5,burn:[[1,0,20]],rib:12,thick:.6,pale:9,thin:150})
  leaf('oneDry',{profile:oval(.7,.9),hue:32,sat:42,lum:34,pairs:9,rise:.17,arch:.6,ladder:6,loops:1,net:.24,wave:.1,bend:.12,spots:22,holes:[[.3,-.7,8],[.55,.5,11],[.78,-.95,14]],veinHue:26,pale:-12,dull:205,thin:112,veinThin:40,edge:24,edgeLum:-10,mottle:.2,deep:1.4})
  leaf('oneBamboo',{profile:oval(.36,1.12),hue:84,sat:48,lum:33,long:9,longA:.42,net:.05,burn:[[1,0,24]],rib:10,thick:.5,neck:16,mottle:.12,thin:155})
  { // one pinna of a tree fern: toothed leaflets, joined at their feet, along a brown stalk
    const i=cell.oneFern,W=L*leafAspect.oneFern/2,k=(S/2-12)/W,N=21,feet=[],ribs=new Path2D(),twigs=new Path2D(),stem=new Path2D()
    for(let j=0;j<N;j++)for(const s of[-1,1]){
      const t=(j+(s>0?.35:.1))/N,y=-L*(.012+t*.955),w=W*(t<.12?.72+t*2.3:Math.max(.05,(1-((t-.12)/.88)**1.9))),hgt=L/N*.6,p=new Path2D(),up=.3+.5*t,X=(u,v)=>[s*(u*w),y-u*w*up-v+Math.sin(u*3)*hgt*.12],half=u=>hgt*(1-u**2.4)*(.8+.2*Math.cos(u*tau*6))
      p.moveTo(...X(0,-hgt*1.05));for(let e=1;e<=36;e++)p.lineTo(...X(e/36,-half(e/36)));for(let e=36;e>=0;e--)p.lineTo(...X(e/36,half(e/36)));p.closePath();feet.push([p,r(),s])
      ribs.moveTo(...X(0,0));ribs.lineTo(...X(.5,0));ribs.lineTo(...X(.94,0));for(let e=1;e<9;e++)for(const d of[-1,1]){twigs.moveTo(...X((e-.3)/9.5,0));twigs.lineTo(...X((e+.45)/9.5,d*half(e/9.5)*.85))}
    }
    stem.moveTo(0,0);stem.lineTo(0,-L*.975)
    both(i,k,(g,colour)=>{
      for(const [p,q,s]of feet){g.fillStyle=colour?hsl(94+q*8+s*2,50,25+q*6):relief(165,120,140,1);g.fill(p);line(g,p,slimF(3),colour?hsl(84,45,38,.45):relief(110,140,150,.4))}
      line(g,ribs,slimF(12),colour?hsl(104,50,19,.4):relief(80,128,110,.4));line(g,twigs,slimF(1.6),colour?hsl(84,42,42,.5):relief(40,190,70,.6));line(g,ribs,slimF(3),colour?hsl(76,42,46,.85):relief(20,200,56,.9))
      line(g,stem,slimF(9),colour?'#4d4220':relief(200,190,30,1));line(g,stem,slimF(3.4),colour?'#8a7a42':relief(245,180,30,1))
    })
    function slimF(v){return v/Math.sqrt(k)}
  }
  { // bark for thin twigs, closed around; the strip on the right stays white for plain colours
    const i=cell.oneTwig,w=S-60;for(const g of[c,h]){const s=g===c?1:.5,col=g===c;g.save();g.setTransform(s,0,0,s,X(i)*s,Y(i)*s);g.fillStyle=col?'#6d5c40':relief(140,170,20,1);g.fillRect(0,0,w,S);g.beginPath();g.rect(0,0,w,S);g.clip()
      const q=random(88);for(let j=0;j<330;j++){let x=q()*w,y=q()*S*1.2-S*.1;const l=60+q()*170,b=q(),p=new Path2D(),z=1+q()*5;p.moveTo(x,y);p.bezierCurveTo(x+q()*14-7,y+l*.3,x+q()*14-7,y+l*.6,x+q()*18-9,y+l);for(const e of[0,-w,w]){g.save();g.translate(e,0);line(g,p,z,col?hsl(34,b<.5?26:20,b<.5?18:45,.4):relief(b<.5?60:215,170,20,.45));g.restore()}}
      for(let j=0;j<26;j++){const x=q()*w,y=q()*S;g.fillStyle=col?hsl(38,24,56,.7):relief(230,200,20,.8);g.beginPath();g.ellipse(x,y,6+q()*7,3,0,0,7);g.fill()}
      g.restore()}
    c.fillStyle='#fff';c.fillRect(X(i)+w,Y(i),60,S)
  }
  return relieve(h)
}
function relieve(h){
  const w=h.canvas.width,H=h.canvas.height,s=h.getImageData(0,0,w,H).data,out=new Uint8Array(w*H*4),z=new Float32Array(w*H),q=H/2
  // Old cells: the drawing itself is the relief, light ribs stand out. Only inside the blade, never across its outline.
  for(let i=0,p=0;p<z.length;p++,i+=4)z[p]=p<q*w?(s[i+3]<250?-1:s[i]*.3+s[i+1]*.6+s[i+2]*.1):s[i]
  // Rows from the bottom up, like texture coordinates.
  for(let y=0;y<H;y++)for(let x=0,p=y*w,i=(H-1-y)*w*4;x<w;x++,p++,i+=4){
    const old=y<q;if(old&&s[p*4+3]<250){out[i]=out[i+1]=out[i+2]=out[i+3]=128;continue}
    let a=0,b=0
    if(x&&y&&x<w-1&&y<H-1&&y!==q&&y!==q-1){const A=z[p-w-1],B=z[p-w],C=z[p-w+1],D=z[p-1],E=z[p+1],F=z[p+w-1],G=z[p+w],K=z[p+w+1]
      if(!old||Math.min(A,B,C,D,E,F,G,K)>=0){const g=old?.32:.9;a=(C+2*E+K-A-2*D-F)*g;b=(A+2*B+C-F-2*G-K)*g}}
    out[i]=clip(128+a,0,255);out[i+1]=clip(128+b,0,255);out[i+2]=old?128:s[p*4+1];out[i+3]=old?128:s[p*4+2]
  }
  const t=new T.DataTexture(out,w,H);t.flipY=false;t.generateMipmaps=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4;t.needsUpdate=true;return t
}
