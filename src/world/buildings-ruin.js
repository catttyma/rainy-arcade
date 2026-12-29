// What a century does: shared decisions (which houses break) and broken-edge modelling.
import * as T from 'three/webgpu'
const cache=new Map(),dirt=new T.Color(0x7c786a),q=new T.Color()
const holes={'-1':[5,12],1:[2,9]},crowns={'-1':{2:1,8:2,13:1},1:{4:1,10:2,15:1}}
export const later={
  ceilingOf:holes,
  ceiling:()=>false,
  // Storeys missing from the top of a house.
  crown:(s,i)=>crowns[s][i]||0,
  fade(on,c){if(!on)return c;if(!cache.has(c)){q.set(c).lerp(dirt,.42);cache.set(c,q.getHex())}return cache.get(c)},
  setup(isLater){later.ceiling=isLater?(s,i)=>holes[s].includes(i):()=>false},
  // Pile of broken concrete with a few bars standing out of it.
  rubble(B,[x,y,z],rx,h,n,r,mats,rebar,rz=rx){
    for(let k=0;k<n;k++){const a=r()*6.283,q=Math.sqrt(r()),t=1-q,size=.1+r()*r()*.42*(.5+t);B.rbox(mats[r()*mats.length|0],x+Math.cos(a)*q*rx,y+t*h*(.4+r()*.6)+size*.15,z+Math.sin(a)*q*rz,size*1.5,size*(.35+r()*.5),size*1.1,r()*1.2-.6,r()*6,r()*1.2-.6)}
    for(let k=0;k<n/6;k++){const a=r()*6.283,q=r()*.7,X=x+Math.cos(a)*q*rx,Z=z+Math.sin(a)*q*rz,b=r()*6.283,l=.4+r()*.7;B.tube(rebar,[[X,y,Z],[X+Math.cos(b)*l*.3,y+h*.7+l*.3,Z+Math.sin(b)*l*.3],[X+Math.cos(b)*l*.8,y+h*.8+l*.45,Z+Math.sin(b)*l*.8]],4,.009)}
  },
  // Polygon u0..u1, v0 up to a ragged top around v1.
  ragged(u0,u1,v0,v1,r,rough=.35,step=.22){
    const p=[[u0,v0],[u1,v0]],n=Math.max(2,Math.round((u1-u0)/step));let w=(r()-.5)*rough
    for(let k=0;k<=n;k++){w=w*.6+(r()-.5)*rough;p.push([u1-(u1-u0)*k/n,Math.max(v0+.05,v1+w)])}return p
  },
}
