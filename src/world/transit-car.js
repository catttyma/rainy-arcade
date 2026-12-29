// One car of the fictional 榕線 metro, modelled along X (length 19.6 m), floor at y 0, built from kit parts.
import * as T from 'three/webgpu'
import {box,drawText,group,label,mesh,paint,random,rod,sheet,slab,glass} from '../kit.js'

export const carLength=19.6,pitch=20.1,half=1.45
const steel=paint(0xb9bec0,.34,.7),steelDark=paint(0x73797c,.45,.65),trim=paint(0xd9dcdb,.3,.6),black=paint(0x14171a,.5,.2),under=paint(0x24272a,.75,.35)
const stripe=paint(0x1f7c9c,.38,.1),amber=paint(0xe39a1c,.4,.1),cream=paint(0xe9e6da,.4,.05)
// Interior surfaces carry their own light so that a passing train needs no lamps.
const lit=(c,g,r=.7)=>paint(c,r,0,{glow:g})
const I={wall:lit(0xffe2ac,1.15),floor:lit(0x6a6f74,.5),ceil:lit(0xffe6b8,1.9),tube:lit(0xfff1d6,11,.3),seat:lit(0x2b62a0,.9),seat2:lit(0xb23a62,.9),pole:lit(0xf0e2c4,1.4,.3),ring:lit(0xe8c24a,1.3),advert:lit(0xffffff,1.4)}
const skin=[0x9c6f55,0x8b5e46,0xa97c60],cloth=[0x1f2836,0x3a2f3f,0x51616b,0x6e2f33,0x2f4a3f,0x8b8577,0x22252b,0x7a6236]

// Body section, y -> half width: tucked skirt, tumblehome sides, rounded cant rail.
const section=[[-.34,1.33],[-.2,1.40],[.15,1.445],[.75,1.45],[1.5,1.44],[1.95,1.415],[2.12,1.38],[2.3,1.27],[2.42,1.08],[2.5,.78],[2.54,.4],[2.55,0]]
const widthAt=y=>{for(let i=1;i<section.length;i++)if(y<=section[i][0]){const [a,b]=[section[i-1],section[i]],t=(y-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*t}return 0}
// Curved panel between two heights on side s.
function skinPanel(p,mat,s,x0,x1,y0,y1,out=0,cut=0){
  const ys=[y0,...section.map(q=>q[0]).filter(y=>y>y0+.001&&y<y1-.001),y1],pos=[],nor=[],uv=[],ix=[]
  for(const [i,y] of ys.entries()){
    const e=.03,dy=(widthAt(Math.min(2.549,y+e))-widthAt(Math.max(-.33,y-e)))/(Math.min(2.549,y+e)-Math.max(-.33,y-e)),k=Math.hypot(1,dy)
    for(const x of [x0+cut*Math.max(0,y-.9),x1-cut*Math.max(0,y-.9)]){pos.push(x,y-dy/k*out,s*(widthAt(y)+out/k));nor.push(0,-dy/k,s/k);uv.push(x===x0?0:1,i/(ys.length-1))}
    if(i){const a=i*2;ix.push(...(s>0?[a-2,a-1,a,a,a-1,a+1]:[a-2,a,a-1,a,a+1,a-1]))}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix)
  return mesh(p,g,mat)
}

let art
function pictures(on){
  const led=(w,h,f)=>label(w,h,(c)=>{
    c.fillStyle='#090a0b';c.fillRect(0,0,w,h);f(c)
    c.fillStyle='rgba(4,4,5,.62)';for(let i=0;i<w;i+=4)c.fillRect(i,0,1.4,h);for(let i=0;i<h;i+=4)c.fillRect(0,i,w,1.4)
  },on?5:0)
  return{
    front:led(512,96,c=>{drawText(c,'榕線',92,50,54,'#6fd0ff');drawText(c,'往 星河灣',338,50,66,'#ffc04a')}),
    side:led(512,72,c=>{drawText(c,'往 星河灣',150,37,50,'#ffc04a');drawText(c,'Xinghe Bay',384,38,36,'#ffc04a',{weight:500})}),
    number:n=>label(192,64,c=>{c.fillStyle='#e9e6da';c.fillRect(0,0,192,64);drawText(c,'H20'+(n+1),96,34,44,'#1d5f80')}),
    map:label(512,64,c=>{c.fillStyle='#f6f3ea';c.fillRect(0,0,512,64);c.fillStyle='#1f6f90';c.fillRect(20,28,472,7);['舊港','媽祖埕','榕蔭街','雨廊','星河灣','東岬'].forEach((s,i)=>{const x=36+i*88;c.fillStyle='#fff';c.beginPath();c.arc(x,31,8,0,7);c.fill();c.strokeStyle='#1f6f90';c.lineWidth=4;c.stroke();drawText(c,s,x,52,15,'#333')})},on?.9:0),
    poster:[['夜行','#1d4f63','#ffd98a'],['海風','#c4562f','#fff2da'],['茶山','#3f6b3a','#f4f0d0']].map(([s,b,f])=>label(96,128,c=>{c.fillStyle=b;c.fillRect(0,0,96,128);c.fillStyle=f;c.beginPath();c.arc(48,44,24,0,7);c.fill();drawText(c,s,48,98,34,f)},on?.8:0))
  }
}

function person(p,x,z,face,sit,R){
  const g=group(p,x,0,z,face),c=lit(cloth[R()*cloth.length|0],.55),s=lit(skin[R()*3|0],.7),h=lit([0x15110f,0x241a14,0x4a4643][R()*3|0],.3),k=.92+R()*.14,y=sit?.44:.86*k
  const blob=(m,x,y,z,a,b,c)=>{const q=mesh(g,small,m,x,y,z);q.scale.set(a,b,c);return q}
  const torso=blob(c,0,y+.3,0,.2,.33,.13);torso.rotation.x=sit?.08:0
  blob(s,0,y+.72*k,.02,.085,.115,.095);blob(h,0,y+.75*k,-.018,.098,.115,.1)
  if(sit){for(const q of[-1,1]){rod(g,c,q*.09,y+.05,.02,q*.1,y+.04,.4,.075,5);rod(g,c,q*.1,y+.04,.4,q*.1,.06,.42,.055,5)}
    if(R()<.6)box(g,lit(0x9fd2ff,2.2),0,y+.22,.27,.075,.13,.01,-.9,0,0) // phone
  }else{for(const q of[-1,1])rod(g,c,q*.085,y+.08,0,q*.09,.05,0,.075,5)
    if(R()<.75)rod(g,c,.19,y+.5,0,.2,1.72,.05,.04,5);else rod(g,c,.2,y+.5,0,.2,y+.1,.1,.045,5)}
}

// options: lit, cab (-1, 0, 1), index, people, open (doors ajar), seed
export function car(p,{on=true,cab=0,index=0,people=22,broken=false,seed=1}={}){
  art??={};const A=art[on]??=pictures(on),R=random(seed*97+13),M=on?I:Object.fromEntries(Object.entries(I).map(([k,m])=>[k,paint(m.color.getHex(),.85,0,{finish:k==='floor'?'rust':'plain'})]))
  const L=carLength/2,doors=[-7.15,-2.4,2.4,7.15],dw=.72,skinMat=on?steel:paint(0x8f938d,.6,.4,{finish:'rust'}),pane=glass(0x86a0a6,.2)
  const wx0=-L+(cab<0?1.9:.15),wx1=L-(cab>0?1.9:.15)
  // Shell
  for(const s of[-1,1]){
    let from=-L
    for(const d of[...doors,99]){
      const a=from,b=d===99?L:d-dw
      if(b>a+.05){
        skinPanel(p,skinMat,s,a,b,-.34,.86);skinPanel(p,skinMat,s,a,b,1.83,2.12)
        skinPanel(p,stripe,s,a,b,.42,.62,.006);skinPanel(p,amber,s,a,b,.655,.69,.006)
        const w0=Math.max(a+.3,wx0+.2),w1=Math.min(b-.3,wx1-.2)
        if(w1-w0>.6){
          skinPanel(p,skinMat,s,a,w0,.86,1.83);skinPanel(p,skinMat,s,w1,b,.86,1.83)
          // black window band with rounded-looking mullions; glass sits inside the frame
          for(const [u,v,y0,y1]of[[w0,w1,.86,.91],[w0,w1,1.78,1.83],[w0,w0+.05,.86,1.83],[w1-.05,w1,.86,1.83],[(w0+w1)/2-.025,(w0+w1)/2+.025,.86,1.83]])skinPanel(p,black,s,u,v,y0,y1,.008)
          skinPanel(p,black,s,w0,w1,1.55,1.575,.004)
          if(!broken||R()<.35)skinPanel(p,pane,s,w0+.03,w1-.03,.89,1.8,-.012)
        }else skinPanel(p,skinMat,s,a,b,.86,1.83)
      }
      from=d+dw
    }
    skinPanel(p,skinMat,s,-L,L,2.12,2.55);skinPanel(p,trim,s,-L,L,2.115,2.14,.012)
    for(const d of doors){
      skinPanel(p,skinMat,s,d-dw,d+dw,-.34,-.02);skinPanel(p,skinMat,s,d-dw,d+dw,1.97,2.12)
      skinPanel(p,black,s,d-dw,d+dw,1.93,1.97,-.02)
      for(const q of[-1,1])box(p,black,d+q*(dw-.004),.96,s*1.405,.03,2.02,.075);box(p,black,d,-.03,s*1.405,dw*2,.03,.08)
      for(const q of[-1,1]){
        const gap=broken&&R()<.5?.42*R():0,c=d+q*(dw/2+gap),e=dw/2
        const leaf=[c-e+.008,c+e-.008]
        skinPanel(p,skinMat,s,leaf[0],leaf[1],-.02,.68,-.035);skinPanel(p,skinMat,s,leaf[0],leaf[1],1.8,1.93,-.035)
        skinPanel(p,stripe,s,leaf[0],leaf[1],.42,.62,-.03)
        for(const [u,v]of[[leaf[0],leaf[0]+.1],[leaf[1]-.1,leaf[1]]])skinPanel(p,skinMat,s,u,v,.68,1.8,-.035)
        skinPanel(p,black,s,q<0?leaf[1]-.016:leaf[0],q<0?leaf[1]:leaf[0]+.016,-.02,1.93,-.026)
        if(!broken||R()<.4)skinPanel(p,pane,s,leaf[0]+.1,leaf[1]-.1,.68,1.8,-.042)
      }
      box(p,black,d,2.045,s*(widthAt(2.045)+.012),.2,.06,.03);box(p,on?lit(0xffa030,1.4):amber,d,2.045,s*(widthAt(2.045)+.03),.06,.035,.02)
      box(p,steelDark,d,-.05,s*1.47,1.4,.035,.09)
    }
    const sign=sheet(p,A.side,s*.01-4.78,1.985,s*(widthAt(1.985)+.016),1.25,.18,0,s>0?0:Math.PI);sign.rotation.x=-.12*s*(s>0?1:-1)
    sheet(p,A.number(index),s*8.4*(cab?-cab*s:1),.2,s*(widthAt(.2)+.012),.48,.16,0,s>0?0:Math.PI)
  }
  // Interior
  box(p,M.floor,0,-.01,0,wx1-wx0,.05,2.72);box(p,M.ceil,0,2.2,0,wx1-wx0,.03,2.3)
  for(const s of[-1,1]){
    box(p,M.tube,0,2.165,s*.52,wx1-wx0-.4,.035,.11);box(p,M.wall,0,2.05,s*1.24,wx1-wx0,.24,.05,s*-.35,0,0)
    let from=wx0
    for(const d of[...doors,99]){
      const a=from,b=Math.min(wx1,d===99?wx1:d-dw)
      if(b>a+.2)box(p,M.wall,(a+b)/2,.42,s*1.375,b-a,.86,.04)
      if(b-a>2){
        const n=Math.round((b-a-.5)/.47),w=(b-a-.5)/n,mid=(a+b)/2
        box(p,M.wall,mid,.2,s*1.16,b-a-.5,.36,.4)
        for(let i=0;i<n;i++){const x=a+.25+w*(i+.5),m=R()<.2&&(i<1||i>n-2)?M.seat2:M.seat;box(p,m,x,.42,s*1.12,w-.03,.07,.46);box(p,m,x,.68,s*1.3,w-.03,.46,.07,s*.12,0,0)
          if(on&&R()<people/42)person(p,x,s*1.12,s>0?Math.PI:0,true,R)}
        for(const q of[a+.2,b-.2]){box(p,M.pole,q,.68,s*1.13,.03,1.05,.5);rod(p,M.pole,q,1.2,s*.88,q,2.18,s*.88,.017,6);rod(p,M.pole,q,.1,s*.88,q,1.2,s*.88,.017,6)}
        rod(p,M.pole,a+.2,1.88,s*.86,b-.2,1.88,s*.86,.014,6)
        for(let i=0;i<5;i++){const x=a+.6+i*(b-a-1.2)/4;rod(p,M.pole,x,1.88,s*.86,x,1.72,s*.86,.008,4);const h=mesh(p,ring,M.ring,x,1.65,s*.86,0,Math.PI/2);h.scale.setScalar(1)}
        const po=A.poster[(index+(d<0?0:1)+(s>0?1:0))%3];for(const q of[-1,1])sheet(p,po,mid+q*.9,1.96,s*1.2,.34,.24,s*.35,s>0?Math.PI:0)
      }
      if(d!==99)sheet(p,A.map,d,2.04,s*1.215,1.3,.16,s*.35,s>0?Math.PI:0)
      from=d+dw
    }
  }
  for(const d of doors){rod(p,M.pole,d,.02,0,d,2.18,0,.019,8);if(on)for(let i=0;i<people/11;i++)person(p,d+(R()-.5)*1.7,(R()-.5)*1.25,R()*6.3,false,R)}
  // Ends, gangway, cab
  for(const e of[-1,1]){
    if(e===cab){nose(p,e,A,on,skinMat);box(p,M.wall,e*(L-1.85),1.1,0,.06,2.2,2.6);box(p,black,e*(L-1.81),1.35,0,.02,.7,1.6);continue}
    const cap=new T.Shape();section.forEach(([y,w],i)=>i?cap.lineTo(w,y):cap.moveTo(w,y));[...section].reverse().forEach(([y,w])=>cap.lineTo(-w,y))
    const hole=new T.Path();hole.moveTo(-.62,.02);hole.lineTo(-.62,1.95);hole.lineTo(.62,1.95);hole.lineTo(.62,.02);cap.holes.push(hole)
    mesh(p,new T.ShapeGeometry(cap),steelDark,e*L,0,0,0,e*Math.PI/2)
    for(let i=0;i<3;i++){const x=e*(L+.04+i*.075);for(const z of[-1,1])box(p,black,x,.98,z*.72,.045,2.06,.1);box(p,black,x,2.02,0,.045,.1,1.5);box(p,black,x,-.03,0,.045,.1,1.5)}
  }
  // Roof: air conditioners, ribs, antenna
  for(const x of[-5,5]){slab(p,on?trim:skinMat,x,2.62,0,3.5,.2,1.7,.06);for(let i=-7;i<=7;i++)box(p,steelDark,x+i*.21,2.725,0,.1,.02,1.3);for(const q of[-.8,.8])mesh(p,fan,black,x+q,2.735,0)}
  for(let i=-8;i<=8;i+=2)if(Math.abs(Math.abs(i)-5)>1.9)box(p,skinMat,i,2.54,0,.06,.03,1.5)
  // Underframe and bogies
  box(p,under,0,-.22,0,18.6,.2,2.2)
  for(const [x,w,h]of[[-2.6,1.8,.46],[-.3,2.1,.4],[2.2,1.5,.48]]){slab(p,under,x,-.52,0,w,h,2.3,.04);for(const s of[-1,1])for(let i=0;i<4;i++)box(p,steelDark,x-w*.32+i*w*.21,-.5,s*1.16,w*.14,h*.6,.015)}
  for(const x of[-6.8,6.8]){
    for(const s of[-1,1]){slab(p,under,x,-.62,s*1.02,2.9,.2,.15,.05);mesh(p,spring,steelDark,x,-.42,s*1.0)
      for(const q of[-1,1]){mesh(p,wheel,steelDark,x+q*1.05,-.75,s*.74,Math.PI/2);box(p,under,x+q*1.05,-.72,s*1.03,.28,.26,.16)}
      box(p,amber,x,-.8,s*1.28,.5,.04,.2)} // third-rail shoe
    for(const q of[-1,1])rod(p,under,x+q*1.05,-.75,-.9,x+q*1.05,-.75,.9,.07,8)
  }
}
const small=new T.SphereGeometry(1,7,5)
const ring=new T.TorusGeometry(.07,.012,4,9),fan=new T.CylinderGeometry(.42,.42,.03,14),wheel=new T.CylinderGeometry(.42,.42,.13,16),spring=new T.CylinderGeometry(.16,.2,.26,8)

function nose(p,e,A,on,skinMat){
  const g=group(p,e*carLength/2,0,0,e>0?Math.PI/2:-Math.PI/2) // +Z is forward
  // Lofted front: the section shrinks and the windscreen rakes back.
  const rings=6,pos=[],uv=[],ix=[],outline=[...section.map(([y,w])=>[w,y]),...[...section].reverse().map(([y,w])=>[-w,y])],m=outline.length
  const push=y=>.95-.62*Math.max(0,(y-.55)/2)**1.55-.14*Math.max(0,(.3-y)/.6)
  for(let r=0;r<=rings;r++){const t=r/rings;for(const [x,y]of outline){const k=1-.16*t**3,yy=1.0+(y-1.0)*(1-.05*t**3);pos.push(x*k,yy,push(yy)*Math.sin(t*Math.PI/2));uv.push(0,0)}}
  for(let r=0;r<rings;r++)for(let i=0;i<m;i++){const a=r*m+i,b=r*m+(i+1)%m;ix.push(a,b,a+m,b,b+m,a+m)}
  const loft=new T.BufferGeometry();loft.setAttribute('position',new T.Float32BufferAttribute(pos,3));loft.setAttribute('uv',new T.Float32BufferAttribute(uv,2));loft.setIndex(ix);loft.computeVertexNormals()
  mesh(g,loft,on?cream:skinMat)
  const face=(mat,w0,w1,y0,y1,out)=>{ // panel following the rake
    const a=[],n=10,o=8,id=[];for(let j=0;j<=o;j++)for(let i=0;i<=n;i++){const v=j/o,y=y0+(y1-y0)*v,w=w0+(w1-w0)*v,x=(i/n*2-1)*w;a.push(x,y,push(y)+out-.05*(x/1.2)**2)}
    for(let j=0;j<o;j++)for(let i=0;i<n;i++){const q=j*(n+1)+i;id.push(q,q+1,q+n+1,q+1,q+n+2,q+n+1)}
    const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(a,3));q.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(a.length/3*2),2));q.setIndex(id);q.computeVertexNormals();return mesh(g,q,mat)
  }
  const fw=y=>widthAt(y)*.84
  face(on?cream:skinMat,1.12,1.2,-.32,.2,.0);face(stripe,1.2,1.21,.2,.62,.004);face(amber,1.21,1.21,.64,.68,.006)
  face(on?cream:skinMat,1.21,1.21,.68,.95,.0);face(paint(0x0d1418,.08,.4),1.2,.98,.93,2.3,.012);face(on?cream:skinMat,.98,.6,2.3,2.5,.0)
  sheet(g,A.front,0,2.1,push(2.1)+.05,1.3,.24,-.42)
  const lamp=on?paint(0xfff0d2,.2,0,{glow:14}):paint(0x59605c,.3),tail=on?paint(0xff2418,.3,0,{glow:3}):paint(0x4a1512,.5)
  for(const s of[-1,1]){slab(g,black,s*.86,.42,push(.42)-.0,.46,.17,.08,.04);for(const q of[-.1,.08])mesh(g,eye,lamp,s*.86+q,.42,push(.42)+.045,Math.PI/2);box(g,tail,s*.86+s*.17,.42,push(.42)+.043,.05,.1,.01)
    rod(g,black,s*.3,1.0,push(1.0)+.05,s*.62,1.62,push(1.62)+.035,.014,6)}
  slab(g,under,0,-.5,.62,2.3,.3,.5,.06);slab(g,under,0,-.42,.98,.34,.26,.42,.05)
}
const eye=new T.CylinderGeometry(.062,.062,.02,18)
