// Test street for engine captures only: ?rig=1 (not loaded otherwise).
import {box,paint,label,glass,ball,rod,sheet,finishes,drawVertical,drawText,random} from '../kit.js'
const on=new URLSearchParams(location.search).has('rig')
export function rigMeshes(root){
  if(!on)return
  const r=random(4),cols=[0xb9b2a4,0xa9a59b,0x9fb0a8,0x8c8f90,0x7f8f92,0x7a4b2c,0x9a948a,0x8d4630,0xc9c0a8,0x7a4a30,0x8a3b26,0x9b9b96]
  box(root,paint(0x55565a,.9,0,{finish:'asphalt'}),0,-.05,0,8,.1,124)
  for(const s of[-1,1]){
    box(root,paint(0xa8a196,.5,0,{finish:'terrazzo'}),s*5.75,.075,0,3.5,.15,90)
    for(let i=0;i<18;i++){
      const z=-42.5+5*i,h=9+Math.floor(r()*3)*3.1,k=(i+(s>0?5:0))%12
      box(root,paint(cols[k],.7,k===4?.6:0,{finish:finishes[k]}),s*7.25,3.5+h/2,z,6.5,h,5)
      box(root,paint(cols[k],.7,0,{finish:finishes[k]}),s*4.3,1.75,z-2.5,.45,3.5,.45)
      box(root,paint(0x777f80,.4,0,{finish:'mosaic'}),s*9,1.75,z-2.5,3,3.5,.2)
      box(root,paint(0xdfe8ff,.5,0,{glow:7}),s*5.7,3.4,z,.12,.06,1.5)
      box(root,paint(0xe8dcc0,.8),s*10.4,1.8,z,.1,3.4,4.8);sheet(root,glass(),s*7.5,1.6,z,4.6,2.9,0,Math.PI/2*-s)
      const hue=['#ff4a6a','#ffb347','#39d0ff','#7dff9a','#ff7be0'][i%5],n=['福來茶行','老街牙科','金滿堂','雨夜書房','阿明豆花'][i%5]
      const m=label(256,1024,(g,w,h)=>{g.fillStyle=i%2?'#f8f2e2':'#a01822';g.fillRect(0,0,w,h);g.strokeStyle=hue;g.lineWidth=16;g.strokeRect(16,16,w-32,h-32);drawVertical(g,n,w/2,60,h-60,170,i%2?'#b0121c':'#ffe9a8')},2.6)
      if(i%2===0||s>0){box(root,m,s*3.3,6,z+.8,1.1,3.6,.25)}
    }
  }
  for(let i=0;i<8;i++){ball(root,paint(i%2?0xcccccc:0xb02a20,.05+i*.12,i%2),-2.4+i*.6,.35,8,.25);rod(root,paint(0x888888,.3,.9),3.6,0,2+i*2,3.6,1,2+i*2,.04)}
  // Two full atlas pages: each picture must show its own number.
  if(on&&location.search.includes('pages'))for(let i=0;i<6;i++)sheet(root,label(2000,2000,(g,w,h)=>{g.fillStyle=['#a22','#2a2','#22a','#aa2','#2aa','#a2a'][i];g.fillRect(0,0,w,h);drawText(g,'第'+(i+1)+'張',w/2,h/2,560)},.6),(i-2.5)*1.25,1.6,12,1.15,1.15)
  box(root,paint(0x9a9a94,.85,0,{finish:'concrete'}),0,8.15,-52,40,1.3,9)
}
export function rigLights(lamps,solids,T){
  if(!on)return
  const cols=['#ff4a6a','#ffb347','#39d0ff','#7dff9a','#ff7be0'],add=(pos,c,power,o)=>lamps.push({pos,color:new T.Color(c),power,...o})
  const sol=(x,y,z,a,b,c)=>solids.push([x-a/2,y-b/2,z-c/2,x+a/2,y+b/2,z+c/2])
  for(const s of[-1,1])for(let i=0;i<18;i++){const z=-42.5+5*i
    sol(s*7.25,8.5,z,6.5,10,5);sol(s*4.3,1.75,z-2.5,.45,3.5,.45);sol(s*9,1.75,z-2.5,3,3.5,.2);sol(s*10.4,1.8,z,.2,3.4,4.8)
    add([s*5.7,3.2,z],'#dfe8ff',.35,{dir:[0,-1,0],size:[1.5,.2]});add([s*9,2.8,z],i%3?'#ffd9a0':'#cfe6ff',.8)
    if(i%2===0||s>0)add([s*3.3,6,z+.8],i%2?'#f8f2e2':'#a01822',1.2,{size:[1,3.6]});add([s*3.2,6,z+.8],cols[i%5],.8,{size:[1,3.6]})}
}
