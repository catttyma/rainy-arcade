// The MRT viaduct, the cross street below it and the hazy city beyond. In later the centre span is down.
import {paint,label,random,drawText} from '../kit.js'
import {later as L} from './buildings-ruin.js'
const TAU=Math.PI*2

function cityFace(later,seed,cols,rowsN){
  return label(256,512,(c,w,h)=>{
    const r=random(seed),q=later?['#8d8a7c','#7f8478','#96907e','#737a74'][seed%4]:['#171a24','#1b1c22','#14181f','#1d1a1d'][seed%4];c.fillStyle=q;c.fillRect(0,0,w,h)
    const a=w/cols,b=h/rowsN;for(let j=0;j<rowsN;j++){c.fillStyle=later?'rgba(40,40,32,.35)':'rgba(0,0,0,.5)';c.fillRect(0,j*b+b*.86,w,b*.14)
      for(let i=0;i<cols;i++){const on=!later&&r()<.2,k=r();c.fillStyle=later?(k<.6?'#2d332f':'#4c5149'):on?(k<.55?'#ffc981':k<.8?'#dfeaff':'#ffe3b3'):(k<.5?'#0a0d13':'#11151d');c.globalAlpha=on?.35+r()*.5:1;c.fillRect(i*a+a*.12,j*b+b*.16,a*.76,b*.58);c.globalAlpha=1;if(k<.4){c.fillStyle=later?'#5d5d50':'#0d1016';c.fillRect(i*a+a*.48,j*b+b*.2,1.5,b*.5)}}}
    if(later)for(let i=0;i<26;i++){c.fillStyle=`rgba(${50+r()*20},${62+r()*26},${40+r()*14},.3)`;const x=r()*w;c.fillRect(x,0,3+r()*16,h*(.15+r()*.7))}
  },later?0:.4,.8)
}

export function buildViaduct(B,ctx,M){
  const {now,later}=ctx,r=random(6621),R=(a,b)=>a+(b-a)*r(),f=c=>L.fade(later,c)
  const conc=paint(f(0xa09e95),.85,0,{finish:'concrete'}),conc2=paint(f(0x8c8a82),.9,0,{finish:'concrete'}),deck=paint(f(0x6e6d68),.9,0,{finish:'concrete'}),rail=paint(later?0x7a4c32:0x9b9c9a,later?.9:.25,later?.2:.9),third=paint(f(0xc9a23a),.5),steel=paint(f(0x6d7a80),.5,.5),rebar=M.rebar,rubber=paint(0x1c1c1c,.7),stripe=paint(f(0x2f7fa0),.5),white=paint(f(0xc9c8be),.6),yellow=paint(f(0xc79a2b),.6),asphalt=paint(later?0x46473f:0x232427,.85,0,{finish:'asphalt'})
  // Box-girder section, z about the centre line.
  const sec=[[-4.5,8.8],[-4.5,8.5],[-3.0,8.25],[-2.15,7.5],[2.15,7.5],[3.0,8.25],[4.5,8.5],[4.5,8.8]]
  const girder=(x0,x1)=>{B.prism(conc,sec,(a,b,c)=>[c,b,-52+a],x0,x1);for(const s of [-1,1]){B.box(conc2,(x0+x1)/2,8.46,-52+s*4.42,x1-x0,.05,.05);B.box(rubber,(x0+x1)/2,7.62,-52+s*2.38,x1-x0,.05,.05)}
    for(let x=x0+3.1;x<x1-1;x+=3.1)for(const s of [-1,1])B.box(conc2,x,8.36,-52+s*3.78,.035,.03,1.35)}
  const top=(x0,x1)=>{ // parapet, barriers, tracks and third rail
    const w=x1-x0,m=(x0+x1)/2
    for(const s of [-1,1]){const z=-52+s*4.4
      for(let x=x0;x<x1-.01;x+=2.5){const e=Math.min(x1,x+2.5);if(later&&r()<.09)continue;B.box(conc,(x+e)/2,9.2,z,e-x-.03,.82,.16);B.box(conc2,(x+e)/2,9.64,z,e-x,.08,.24);B.box(stripe,(x+e)/2,9.35,z+s*.083,e-x-.03,.09,.006)
        if(Math.abs(m)>9.5){B.box(steel,x+.05,10.5,z,.1,1.75,.12);if(!(later&&r()<.4))B.quad(M.glass,...(s>0?[[x+.1,9.7,z],[e,9.7,z],[e,11.3,z],[x+.1,11.3,z]]:[[e,9.7,z],[x+.1,9.7,z],[x+.1,11.3,z],[e,11.3,z]]));B.box(steel,(x+e)/2,11.33,z,e-x,.07,.13);B.box(steel,(x+e)/2,10.5,z,e-x,.05,.08)}
        else{for(const y of [9.85,10.05])B.rod(steel,x,y,z,e,y,z,.025,6);B.rod(steel,x+.05,9.64,z,x+.05,10.08,z,.03,6)}}
      const t=-52+s*2;B.box(deck,m,8.86,t,w,.12,2.4);for(const e of [-1,1]){B.box(rail,m,9.0,t+e*.7175,w,.15,.07);B.box(rail,m,8.93,t+e*.7175,w,.02,.15)}
      B.box(third,m,9.12,t-s*1.45,w,.07,.2);B.box(rail,m,9.03,t-s*1.45,w,.09,.08);for(let x=x0+.6;x<x1;x+=1.2){B.box(deck,x,8.94,t,.22,.05,2.1);if(Math.round(x/1.2)%3===0)B.box(white,x,8.98,t-s*1.45,.08,.2,.1)}
      for(const y of [8.62,8.72])B.rod(rubber,x0,y,z+s*.12,x1,y,z+s*.12,.022,6)
    }
  }
  const pier=x=>{
    ctx.block(x,-52,2.4,3);const rr=(q,y)=>{const p=[];for(let k=0;k<20;k++){const a=k/20*TAU,c=Math.cos(a),s=Math.sin(a),n=Math.pow(Math.abs(c)**5+Math.abs(s)**5,-.2);p.push([x+c*n*1.0,y,-52+s*n*(1.15+q)])}return p}
    const ys=[[0,0],[5.2,0],[5.9,.25],[6.5,.85],[7.05,1.25],[7.38,1.3]],rings=ys.map(([y,q])=>rr(q,y));B.surf(conc,20,ys.length-1,(u,v)=>rings[Math.round(v*(ys.length-1))][(20-Math.round(u*20))%20])
    B.box(conc2,x,.25,-52,2.5,.5,2.8);for(const s of [-1,1])for(const e of [-1,1])B.box(rubber,x+e*.6,7.44,-52+s*1.5,.5,.14,.5)
    if(!later)for(let k=0;k<6;k++)B.box(k%2?paint(0x1f1f1f,.5):yellow,x,.62+k*.2,-52,2.04,.2,2.34);B.rod(steel,x+1.04,0,-51.2,x+1.04,7.3,-51.2,.07,8)
    const no=label(128,96,c=>{c.fillStyle=later?'#8a9088':'#e4e6df';c.fillRect(0,0,128,96);c.fillStyle='#1d5f80';c.fillRect(0,0,128,28);drawText(c,'榕線',64,15,20,'#fff');drawText(c,'P'+(Math.round(x/25)+47),64,62,44,'#23282a')});B.quad(no,[x-.4,2.3,-50.84],[x+.4,2.3,-50.84],[x+.4,2.9,-50.84],[x-.4,2.9,-50.84])
  }
  const xs=[-109,-84,-59,-34,-9,9,34,59,84,109];xs.forEach(pier)
  for(let k=0;k<xs.length-1;k++){
    const a=xs[k],b=xs[k+1];if(later&&k===4)continue;girder(a+.03,b-.03);top(a+.03,b-.03)
    ctx.solid((a+b)/2,8.3,-52,b-a,1.2,8.6)
  }
  if(later)collapse()
  else for(const x of [-4.2,4.2]){B.box(steel,x,7.42,-50.6,.9,.1,.28);B.box(paint(0xe8f2ff,.3,0,{glow:7}),x,7.36,-50.6,.8,.03,.2);ctx.lamp(x,7.1,-50.4,0xdfeaff,3,{dir:[0,-1,0],size:[.8,.2],range:14})}
  for(const x of xs.slice(4,6))ctx.solid(x,3.7,-52,1.8,7.4,2.3)

  function collapse(){
    // Left half still hooked on its pier, sloping to the road; right end sheared off.
    const A=[-9.6,8.15],E=[5.2,.55],len=Math.hypot(E[0]-A[0],E[1]-A[1]),ang=Math.atan2(E[1]-A[1],E[0]-A[0]),ca=Math.cos(ang),sa=Math.sin(ang)
    const at=(c,b,a)=>[A[0]+c*ca-(b-8.15)*sa,A[1]+c*sa+(b-8.15)*ca,-52+a+c*.05],rand=sec.map(()=>R(-.7,.5))
    const N=12;for(let j=0;j<sec.length;j++){const k=(j+1)%sec.length;for(let i=0;i<N;i++){const q=t=>i+t===N?1:0,c0=len*i/N,c1=len*(i+1)/N,d=i===N-1?1:0;B.quad(j===7?deck:conc,at(c0,sec[j][1],sec[j][0]),at(c0,sec[k][1],sec[k][0]),at(c1+d*rand[k],sec[k][1],sec[k][0]),at(c1+d*rand[j],sec[j][1],sec[j][0]))}}
    B.fan(conc2,sec.map(([a,b],j)=>at(len+rand[j],b,a)));B.fan(conc2,sec.map(([a,b],j)=>at(len+rand[j],b,a)).reverse());B.fan(conc2,sec.map(([a,b])=>at(0,b,a)));B.fan(conc2,sec.map(([a,b])=>at(0,b,a)).reverse())
    for(const s of [-1,1]){
      for(let i=0;i<6;i++){if(r()<.35)continue;const p=at(1.2+i*2.4,9.2,s*4.4);B.rbox(conc,...p,2.36,.82,.16,R(-.06,.06),0,ang)}
      for(const e of [-1,1]){const pts=[];for(let k=0;k<=10;k++){const c=len*k/10,p=at(c,8.98,s*2+e*.7175);pts.push([p[0]+(k>8?(k-8)*.5:0),p[1]+(k>8?(k-8)*.5:0),p[2]+(k>7?(k-7)*.12*e:0)])}B.tube(rail,pts,5,.05)}
      const t=[];for(let k=0;k<=8;k++)t.push(at(len*k/9,9.05,s*.5+Math.sin(k)*.06));B.tube(third,t,5,.06)
    }
    for(let k=0;k<44;k++){const j=k%7,m=r(),a=sec[j][0]+(sec[j+1][0]-sec[j][0])*m,b=sec[j][1]+(sec[j+1][1]-sec[j][1])*m,l=R(.4,1.5),p=at(len-.2,b,a),q=at(len+l*.6,b+R(-.2,.3),a+R(-.2,.2)),w=at(len+l,b+R(-.5,.6),a+R(-.5,.5));B.tube(rebar,[p,q,w],4,.016)}
    // Stub left on the right pier.
    B.prism(conc,sec,(a,b,c)=>[c,b,-52+a],7.6,8.97);for(let k=0;k<12;k++){const a=-4.3+k*.75;B.rbox(conc,7.5+R(-.3,.2),8.3+R(-.3,.3),-52+a,R(.4,1),R(.3,.6),R(.5,.9),r(),r(),r())}
    for(let k=0;k<30;k++){const a=R(-4.3,4.3),y=Math.abs(a)<2.2?R(7.55,8.7):R(8.5,8.75),l=R(.5,1.7);B.tube(rebar,[[7.6,y,-52+a],[7.2-l*.5,y+R(-.1,.1),-52+a],[7.1-l*.8,y-l*.6,-52+a+R(-.2,.2)]],4,.016)}
    L.rubble(B,[5.2,-.1,-52],3.6,1.5,150,r,[conc,conc2,M.chunk],rebar,4.6);L.rubble(B,[-1.5,-.1,-47.5],2.6,.55,50,r,[conc,conc2],rebar,1.2)
    // Rails still bolted to the far deck, sagging across the gap.
    for(const [z,l,e] of [[-53.28,.2,2.4],[-54.7,-.3,1.5],[-50.72,.35,2.9],[-49.28,-.15,1.9]])B.tube(rail,[[8.9,9,z],[7.4,8.95,z],[6.2,8.5,z+l*.3],[5.2,7.3,z+l*.8],[4.6,5.6,z+l*1.3],[4.5,4.1-e*.3,z+l*1.9],[4.9,3.2-e*.4,z+l*2.3]],5,.055)
    for(const z of [-53.6,-50.4])for(let k=0;k<3;k++)B.rbox(deck,6.5-k*.55,8.6-k*k*.42-k*.2,z,.24,.08,2.0,0,R(-.2,.2),.5+k*.3)
    for(let k=0;k<5;k++)B.tube(rubber,[[9,8.6,-47.7-k*.08],[7,8.2,-47.6],[5.2-k*.5,6.1-k*.3,-47.5+k*.05],[2-k*.6,5.6-k*.35,-47.4],[-2.6,6.2-k*.1,-47.4],[-5.5,7.2,-47.6]],4,.022)
    L.rubble(B,[1.6,-.1,-47.6],1.9,.8,44,r,[conc,conc2,M.chunk],rebar,1.0)
    for(const [x,y,z,a,b] of [[2.6,.5,-47.4,.5,.3],[6.7,.9,-48,-.4,.9],[-4,.35,-46.9,.15,-.4]])B.rbox(conc,x,y,z,2.4,.5,1.3,a,b,a*.7)
    ctx.block(2,-49,12,4);ctx.solid(-4,5,-52,8,2,8)
  }
  crossStreet();city()

  function crossStreet(){
    B.box(asphalt,0,-.06,-53,240,.12,14.1);for(const [x0,x1,z0] of [[-120,-4,-45.95],[4,120,-45.95],[-120,-4.5,-60.2],[4.5,120,-60.2]])B.box(M.concrete,(x0+x1)/2,.02,z0-(z0<-50?1.4:.0),x1-x0,.26,z0<-50?2.8:.5)
    B.box(asphalt,0,-.06,-95,9,.12,70)
    for(let x=-60;x<60;x+=4)if(Math.abs(x)>7){B.flat(yellow,x,-52.9,x+2.2,-52.78,.008);B.flat(white,x,-48.1,x+3.2,-48.0,.008);B.flat(white,x,-58,x+3.2,-57.9,.008)}
    for(let x=-3.4;x<3.4;x+=.86)B.flat(white,x,-60,x+.45,-57.6,.008)
    // Signal masts: horizontal heads, countdown figure, street-name blades.
    const box=paint(f(0x24433a),.5,.2),off=[0x3a1512,0x3a2f10,0x0f2f22].map(c=>paint(c,.4)),on=paint(0x31ffb0,.4,0,{glow:7}),red=paint(0xff3322,.4,0,{glow:7})
    for(const [x,z,dir,go] of [[4.75,-46.1,1,0],[-4.9,-60.4,-1,1],[-15,-46.4,1,1],[15.5,-60,-1,1]]){
      const t=later?R(-.12,.12):0,sd=x>0?-1:1;B.rod(steel,x,0,z,x+t*6,6,z,.09,10,.07);B.rod(steel,x+t*5.8,5.7,z,x+t*5.8+sd*3.4,5.95-(later?.6:0),z,.06,8,.04)
      const X=x+t*5.8+sd*2.7,Y=5.75-(later?.5:0);B.rbox(box,X,Y,z+.05*dir,1.25,.42,.22,0,0,later?R(-.4,.4):0);if(!later)for(let k=0;k<3;k++){const lx=X+(k-1)*.38*dir,lz=z+dir*.17;B.ball(k===(go?2:0)?(go?on:red):off[k],lx,Y,lz,.14,.14,.04,10,5);B.tube(box,Array.from({length:7},(_,q)=>{const a=q/6*Math.PI;return[lx+Math.cos(a)*.17,Y+Math.sin(a)*.17,lz+dir*.08]}),4,.02)}
      if(!later)ctx.lamp(X,Y,z+dir*.6,go?0x31ffb0:0xff3a28,.55,{dir:[0,-.3,dir],range:10})
      B.box(box,x,2.6,z+dir*.14,.32,.62,.2)
      if(!later){const m=label(48,96,c=>{c.fillStyle='#07100c';c.fillRect(0,0,48,96);c.fillStyle=go?'#ff4030':'#3dffa0';c.beginPath();c.arc(25,16,6,0,7);c.fill();c.lineWidth=6;c.strokeStyle=c.fillStyle;c.lineCap='round';c.beginPath();c.moveTo(24,24);c.lineTo(22,40);c.lineTo(go?22:32,56);c.moveTo(22,40);c.lineTo(go?28:12,54);c.moveTo(24,28);c.lineTo(35,36);c.moveTo(24,28);c.lineTo(13,38);c.stroke();drawText(c,'28',24,78,24,go?'#ff4030':'#ffd34a',{font:'Consolas,monospace'})},3);B.quad(m,[x-dir*.13,2.33,z+dir*.245],[x+dir*.13,2.33,z+dir*.245],[x+dir*.13,2.87,z+dir*.245],[x-dir*.13,2.87,z+dir*.245])}
    }
    const nm=label(384,96,c=>{c.fillStyle=later?'#53705f':'#0f6b45';c.fillRect(0,0,384,96);c.strokeStyle='#e9f1ea';c.lineWidth=4;c.strokeRect(6,6,372,84);drawText(c,'榕蔭街',192,36,42,'#f0f5ef');drawText(c,'Rongyin St.',192,73,22,'#f0f5ef',{weight:500})},later?0:.18)
    B.box(steel,4.1,4.5,-46.1,1.36,.38,.03);B.quad(nm,[3.44,4.33,-46.08],[4.76,4.33,-46.08],[4.76,4.67,-46.08],[3.44,4.67,-46.08])
  }
  function city(){
    const faces=[0,1,2,3].map(k=>cityFace(later,k+20,[4,5,4,6][k],[8,9,7,10][k])),roof=paint(later?0x7a7a6c:0x181a20,.9),dark=paint(later?0x6d7065:0x14161c,.9,0,{finish:'concrete'})
    const block=(x,z,w,h,d,k)=>{const y=h;B.box(dark,x,y/2,z,w,h,d);const m=faces[k%4],hx=w/2+.02,hz=d/2+.02
      const put=(a,b,c,e)=>B.quad(m,a,b,c,e),tall=Math.max(1,Math.round(h/30));for(let q=0;q<tall;q++){const y0=h*q/tall,y1=h*(q+1)/tall
        z>0?put([x+hx,y0,z-hz],[x-hx,y0,z-hz],[x-hx,y1,z-hz],[x+hx,y1,z-hz]):put([x-hx,y0,z+hz],[x+hx,y0,z+hz],[x+hx,y1,z+hz],[x-hx,y1,z+hz]);const s=x>0?-1:1;s<0?put([x-hx,y0,z-hz],[x-hx,y0,z+hz],[x-hx,y1,z+hz],[x-hx,y1,z-hz]):put([x+hx,y0,z+hz],[x+hx,y0,z-hz],[x+hx,y1,z-hz],[x+hx,y1,z+hz])}
      B.box(roof,x+w*.1,h+1.2,z,w*.4,2.4,d*.4);if(h>26){B.rod(roof,x,h,z,x,h+R(4,9),z,.12,4);if(!later)B.ball(paint(0xff2a1a,.4,0,{glow:6}),x,h+4,z,.22)}}
    // Shophouses across the junction: real relief, since they close the view at eye level.
    const sheet=[0x5a6d66,0x6b5a50,0x5d6470].map(c=>paint(f(c),.6,.2,{finish:'corrugated'})),wall=[0xb3a48b,0x8fa09a,0x9c6a56,0xa7a79c].map(c=>paint(f(c),.6,0,{finish:'mosaic'})),lit=[0xffcf8c,0xe2ecff,0xffb45e].map(c=>paint(c,.5,0,{glow:1.1})),pane=paint(later?0x23292a:0x0e1417,.1),sill=paint(f(0x99968b),.85,0,{finish:'concrete'})
    // Late shops seen from the street: shelves, people-high doors and lettered boards instead of bare light.
    const names=[['平安西藥房','#0f7a56','#f4fff2'],['阿土伯滷味','#a8241c','#ffe9a8'],['星河文具','#1b5f9c','#eef7ff'],['榕樹麵包','#8a5a1e','#fff1cf']]
    const boards=now?names.map(([s,b,f])=>label(384,60,c=>{c.fillStyle=b;c.fillRect(0,0,384,60);c.strokeStyle=f;c.lineWidth=2;c.strokeRect(5,5,374,50);drawText(c,s,192,31,38,f,{weight:900})},1.5)):[]
    const fronts=now?[0,1,2].map(k=>label(384,200,(c,w,h)=>{const q=random(700+k),g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,['#ffe6b4','#e9f1ff','#ffd9a0'][k]);g.addColorStop(.7,['#c98f4d','#8fa6bf','#b97b3c'][k]);g.addColorStop(1,'#4a3524');c.fillStyle=g;c.fillRect(0,0,w,h)
      for(let j=0;j<4;j++){const y=52+j*34;for(let x=8;x<w-120;){const a=4+q()*9,b=9+q()*17;c.fillStyle=`hsl(${q()*360},${30+q()*35}%,${24+q()*36}%)`;c.fillRect(x,y-b,a,b);x+=a+1+q()*4}c.fillStyle='rgba(40,26,18,.8)';c.fillRect(4,y,w-118,4)}
      c.fillStyle='rgba(255,250,235,.95)';for(const x of [40,150,270])c.fillRect(x,8,70,6) // tubes on the ceiling
      c.fillStyle='rgba(60,40,26,.75)';c.fillRect(8,166,150,34) // counter
      c.fillStyle='#24211f';for(const x of [0,126,254,300,w-6])c.fillRect(x,0,6,h);c.fillRect(0,0,w,6);c.fillRect(260,96,40,4)
      c.fillStyle='rgba(20,16,14,.35)';c.fillRect(306,h*.4,w-312,h*.6);drawText(c,['營業中','歡迎光臨','外帶'][k],343,70,22,'#a02318')},1.15)):[]
    for(const s of [-1,1])for(let i=0;i<7;i++){
      const x=s*(8+i*6.2),n=3+(r()*3|0),h=3.6+(n-1)*3.1,z=-66,m=wall[(i*3+(s>0?1:0))%4];if(later&&i===2){L.rubble(B,[x,0,z],3.2,2.2,60,r,[M.chunk,m,M.brick],rebar);continue}
      B.box(m,x,h/2+1.8,z-3,6.1,h-3.6,9);B.box(sill,x,3.5,z+.3,6.15,.3,3);for(const e of [-1,1])B.box(m,x+e*2.9,1.75,z+1.4,.4,3.5,.5);B.box(dark,x,1.75,z-1.6,6.1,3.5,.2)
      const open=now&&r()<.6;const front=open?r()*3|0:0;if(open&&i<4)B.quad(fronts[front],[x-2.6,.1,z-1.37],[x+2.6,.1,z-1.37],[x+2.6,2.8,z-1.37],[x-2.6,2.8,z-1.37]);else B.box(open?lit[front]:sheet[i%3],x,1.45,z-1.4,5.2,2.7,.06);if(open&&i<3)ctx.lamp(x,2.2,z+1,0xffd09a,1.7,{range:13});if(now&&i<5){B.quad(boards[(i+(s>0?2:0))%4],[x-2.2,3.76,z+1.82],[x+2.2,3.76,z+1.82],[x+2.2,4.44,z+1.82],[x-2.2,4.44,z+1.82]);B.box(steel,x,4.1,z+1.75,4.5,.76,.12)}
      for(let q=1;q<n;q++){const y=3.8+(q-1)*3.1;B.box(sill,x,y,z+1.62,6.1,.14,.3);for(const e of [-1.45,1.45]){const on=now&&r()<.4;B.box(sill,x+e,y+.86,z+1.56,2.2,.08,.2);B.box(on?lit[r()*3|0]:pane,x+e,y+1.6,z+1.51,2,1.35,.04);for(let k=0;k<4;k++)B.box(steel,x+e-1+k*.667,y+1.6,z+1.55,.05,1.4,.05);if(r()<.6)for(let k=0;k<11;k++)B.box(rail,x+e-1+k*.2,y+1.6,z+1.75,.02,1.4,.02)}}
      B.box(m,x,h+.45,z+1.45,6.1,.9,.15);if(r()<.6){B.box(sheet[(i+1)%3],x-.6,h+1.3,z-1,4,2.5,3.4);B.rbox(sheet[(i+2)%3],x-.6,h+2.65,z-1,4.4,.05,4,.08)}else B.rod(steel,x+1,h+.6,z-1,x+1,h+2.1,z-1,.65,14)
    }
    for(let k=0;k<44;k++){const row=k%3,s=k%2?-1:1,x=s*(9+R(0,8)+(k>>1)*R(3.6,5.6)*(row?1:.8)),z=-82-row*24-R(0,12);block(x,z,R(9,15),(row+1)*R(9,17)+(k%7===0?16:0),R(9,14),k)}
    for(const [x,z,h,k] of [[-7,-150,58,1],[9,-168,76,3],[1,-190,44,0],[-22,-175,88,3]])block(x,z,13,h,12,k)
    // Low blocks behind both rows and flanking the temple.
    for(const s of [-1,1])for(let k=0;k<9;k++)block(s*R(21,25),-46+k*12.5+6,10,R(9,24),11.5,k+(s>0?1:0))
    for(let k=0;k<12;k++)block(-60+k*11+R(-1,1),R(80,95),10,R(12,34),10,k)
  }
}
