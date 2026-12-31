// Bicycle and small delivery truck. Forward is -Z, ground is y 0.
import * as T from 'three/webgpu'
import {ball,box,drawText,group,label,mesh,paint,sheet} from '../kit.js'
import {TAU,clamp,decay,lathe,lerp,noise,proto,quad,quad4,rect,rod,skin,slab,surf,track,tube} from './props_lib.js'
import {pick,put} from './street-carved.js'
// What lies in the crates of the truck: cabbages, pomelos, pumpkins.
const LOAD=[pick('street-fruit',11,paint(0x7fa04c,.7),0xb9c98a,0x4f7a34),pick('street-fruit',20,paint(0xc6a03a,.6),0xb48a28,0x5c6b2a),pick('street-fruit',21,paint(0xb5562c,.6),0xc97a35,0x6b7a3a)]
export const FRAME=paint(0x123461,.35,.2),CAB=paint(0x123462,.32,.12),DARKGLASS=paint(0x11181c,.06,.3)
const black=paint(0x18191b,.65),rubber=paint(0x131414,.86),chrome=paint(0xcfd4d6,.15,1),steel=paint(0x7b8084,.4,.8),tan=paint(0x6e4526,.6),wire=paint(0x9ea3a5,.35,.8),amber=paint(0xe8820f,.18),red=paint(0xa40d12,.16),lens=paint(0xd5dfe3,.08,.3),grey=paint(0x55595c,.6,.3)
const Rw=.325
export const bicycle=()=>proto(g=>{
  for(const z of[-.54,.5]){mesh(g,new T.TorusGeometry(Rw-.016,.017,7,34),rubber,0,Rw,z,0,Math.PI/2);mesh(g,new T.TorusGeometry(Rw-.037,.009,5,34),chrome,0,Rw,z,0,Math.PI/2);rod(g,chrome,-.05,Rw,z,.05,Rw,z,.016,8)
    for(let i=0;i<24;i++){const a=i/24*TAU,s=i%2?1:-1,b=a+s*(i%4<2?.9:-.9)*.35;rod(g,wire,s*.028,Rw+.02*Math.sin(b),z+.02*Math.cos(b),0,Rw+(Rw-.04)*Math.sin(a),z+(Rw-.04)*Math.cos(a),.0011,3)}
    mesh(g,surf((u,v)=>{const a=lerp(z<0?-.1:.1,z<0?2.3:2.9,v),b=(u-.5)*2.6,r=Rw+.018+.012*Math.cos(b);return[.03*Math.sin(b),Rw+r*Math.sin(a),z+(z<0?-1:1)*r*Math.cos(a)]},6,18,{two:true,c:[0,Rw,z]}),FRAME)}
  const H=[0,.86,-.4],B=[0,.3,.06],S=[0,.8,.24]
  for(const s of[-1,1]){rod(g,FRAME,s*.045,Rw,.5,s*.02,.31,.08,.009);rod(g,FRAME,s*.045,Rw,.5,s*.02,.74,.22,.008);tube(g,FRAME,[[s*.05,Rw,-.54],[s*.045,.62,-.45],[s*.03,.7,-.43]],.011,8,7)}
  tube(g,FRAME,[[0,.7,-.425],[0,.52,-.25],[0,.39,-.05],B],.02,12,8);rod(g,FRAME,...B,...S,.016);rod(g,FRAME,0,.66,-.435,...H,.021);rod(g,chrome,...S,0,.9,.27,.012)
  rod(g,chrome,0,.86,-.4,0,1,-.36,.012);tube(g,chrome,[[-.28,1.0,-.14],[-.26,1.03,-.24],[-.12,1.02,-.36],[0,1,-.37],[.12,1.02,-.36],[.26,1.03,-.24],[.28,1,-.14]],.0105,24,7);for(const s of[-1,1]){rod(g,rubber,s*.27,1.02,-.2,s*.283,.995,-.1,.016,9);tube(g,chrome,[[s*.25,1.0,-.27],[s*.26,.985,-.2],[s*.27,.97,-.14]],.005,6,4)}
  mesh(g,skin((u,v)=>{const a=u*TAU,z=lerp(.08,.34,v),w=lerp(.022,.095,clamp((v-.25)/.5)**1.4)*Math.sqrt(Math.sin(clamp(v,.01,.99)*Math.PI))**.4;return[w*Math.cos(a),.93+.012*Math.cos(v*5)+.028*Math.sin(a),z]}).geo(16,12),tan)
  mesh(g,lathe([[.095,-.004],[.1,0],[.095,.004]],24),steel,.05,.3,.06,0,0,Math.PI/2);for(const s of[-1,1]){rod(g,steel,s*.07,.3,.06,s*.08,.3+s*.16,.06-s*.05,.008);slab(g,black,s*.125,.3+s*.165,.06-s*.055,.085,.022,.06,.005)}slab(g,FRAME,.066,.315,.26,.012,.09,.5,.005)
  // Rack and wire basket.
  for(const s of[-1,1]){rod(g,steel,s*.06,.72,.28,s*.06,.72,.74,.005);rod(g,steel,s*.05,Rw,.5,s*.06,.72,.62,.005)}for(let i=0;i<5;i++)rod(g,steel,-.06,.72,.34+i*.09,.06,.72,.34+i*.09,.004)
  const p=(s,t,y)=>{const k=lerp(.8,1,y);return[s*.18*k,.7+y*.24,-.6+t*.13*k]};for(let j=0;j<=5;j++){const y=j/5,q=[p(-1,-1,y),p(1,-1,y),p(1,1,y),p(-1,1,y)];for(let i=0;i<4;i++)rod(g,wire,...q[i],...q[(i+1)%4],j===5?.004:.0017,4)}
  for(let i=0;i<=9;i++){const s=i/4.5-1;for(const t of[-1,1])rod(g,wire,...p(s,t,0),...p(s,t,1),.0017,3);rod(g,wire,...p(s,-1,0),...p(s,1,0),.0017,3)}for(let i=1;i<6;i++){const t=i/3-1;for(const s of[-1,1])rod(g,wire,...p(s,t,0),...p(s,t,1),.0017,3)}
  mesh(g,lathe([[0,0],[.028,.004],[.036,.03],[.036,.045],[0,.045]],14),chrome,0,.64,-.52,-Math.PI/2);tube(g,steel,[[-.04,.3,.42],[-.08,.12,.45],[-.12,.004,.47]],.008,6,6);slab(g,red,0,.62,.8,.05,.035,.012,.005)
  for(const s of[-1,1])tube(g,black,[[s*.24,1.02,-.26],[s*.1,.94,-.42],[0,.78,-.47],[0,.66,-.46]],.0035,10,4)
})
const cabKeys=track([[.4,.7,-1.85,-.72],[.5,.735,-1.925,-.7],[.95,.74,-1.93,-.7],[1.06,.735,-1.9,-.7],[1.62,.672,-1.6,-.71],[1.76,.63,-1.5,-.73],[1.83,.5,-1.36,-.82]])
export function truck(){
  const door=label(384,256,(c,w,h)=>{c.fillStyle='#2b62a6';c.fillRect(0,0,w,h);drawText(c,'青禾蔬果行',w/2,92,64,'#f2f1e6',{weight:900});drawText(c,'產地直送 · 每日現配',w/2,158,30,'#f2f1e6');drawText(c,'榕蔭街 27 號',w/2,206,28,'#ffe08a')},0,.35)
  const plate=label(176,96,(c,w,h)=>{c.fillStyle='#e9ebe6';c.fillRect(0,0,w,h);drawText(c,'BVX·6092',w/2,52,36,'#17633b',{font:'"Arial Narrow",Arial',max:156})})
  return proto(g=>{
    const Y=v=>lerp(.4,1.83,v),V=y=>(y-.4)/1.43,f=(u,v)=>{const[w,a,b]=cabKeys(Y(clamp(v)));const[x,z]=rect(u,w,a,b,9);return v>1?[x*.01,1.845,-1.09+(z+1.09)*.01]:[x,Y(v),z]}
    const s=skin(f);mesh(g,surf(f,64,24,{c:[0,1,-1.3],vs:[...Array.from({length:25},(_,i)=>i/24),2]}),CAB)
    const P=(m,mat,h=.004,a=10,b=5,e=.05)=>mesh(g,s.patch(m,h,a,b,e),mat)
    P(quad(.012,.238,V(1.1),V(1.64)),black,.004,14,6,.03);P(quad(.02,.23,V(1.12),V(1.62)),DARKGLASS,.008,14,6,.03)
    for(const k of[0,1]){const m=(u,y)=>[k?1-(u-.25):u,V(y)],q=(a,b,c,d)=>quad4(m(...a),m(...b),m(...c),m(...d))
      P(q([.285,1.12],[.43,1.12],[.425,1.62],[.31,1.62]),black);P(q([.292,1.14],[.423,1.14],[.418,1.6],[.316,1.6]),DARKGLASS,.008)
      for(const[a,b,c,d]of[[.278,.281,.5,1.66],[.44,.443,.5,1.66],[.278,.443,.495,.51]])P(q([a,c],[b,c],[b,d],[a,d]),black,.0015,a<.3&&b>.4?10:1,12,.2)
      P(q([.4,.98],[.428,.98],[.428,1.02],[.4,1.02]),black,.02,3,2,.15)
      const d=group(g,(k?-1:1)*.748,.79,-1.28);d.rotation.y=(k?-1:1)*Math.PI/2;sheet(d,door,0,0,0,.42,.28)
      // Door mirrors on tube arms.
      const e=k?-1:1;tube(g,black,[[e*.7,1.15,-1.74],[e*.86,1.2,-1.86],[e*.88,1.42,-1.86],[e*.7,1.5,-1.68]],.009,12,6);slab(g,black,e*.885,1.32,-1.87,.13,.21,.035,.015);box(g,chrome,e*.885,1.32,-1.85,.11,.185,.002)
      slab(g,black,e*.55,.79,-1.94,.27,.2,.03,.03);mesh(g,surf((u,v)=>[e*.55+(u-.5)*.235,.79+(v-.5)*.165,-1.958-.012*Math.sin(u*Math.PI)*Math.sin(v*Math.PI)],10,6,{c:[0,.8,0]}),lens);mesh(g,lathe([[.0,.0],[.05,.014],[.062,.03]],18),chrome,e*.55,.79,-1.955,-Math.PI/2);slab(g,amber,e*.695,.79,-1.915,.05,.17,.07,.012,0,e*-.3)
      tube(g,black,[[e*.05+.1,1.105,-1.9],[e*.16+.1,1.3,-1.795],[e*.2+.1,1.45,-1.71]],.006,6,4)
    }
    slab(g,black,0,.8,-1.935,.72,.13,.02,.01);for(let i=0;i<4;i++)box(g,grey,0,.76+i*.027,-1.95,.68,.008,.012)
    slab(g,paint(0xd9dad4,.5),0,.47,-1.96,1.46,.17,.12,.035);slab(g,black,0,.46,-2.022,.7,.06,.01,.004);sheet(g,plate,0,.56,-2.023,.32,.16,0,Math.PI);slab(g,black,0,.56,-2.015,.34,.18,.012,.003);for(const e of[-1,1])ball(g,amber,e*.52,.48,-2.02,.05,.03,.012)
    // Wheels, chassis.
    for(const z of[-1.3,1.12])for(const e of[-1,1]){const w=group(g,e*.62,.275,z);w.rotation.y=e*Math.PI/2
      mesh(w,surf((u,v)=>{const a=u*TAU,[r,x]=[[.17,-.075],[.235,-.085],[.265,-.072],[.275,-.04],[.27,-.037],[.27,-.028],[.276,-.024],[.276,.024],[.27,.028],[.27,.037],[.275,.04],[.265,.072],[.235,.085],[.17,.075]][Math.round(v*13)];return[r*Math.cos(a),r*Math.sin(a),x]},36,13,{raw:true,c:[0,0,0]}),rubber)
      mesh(w,lathe([[.172,.075],[.165,.07],[.155,.03],[.12,.022],[.105,.045],[.05,.05],[.045,.07],[0,.072]],24),paint(0xb7bab7,.45,.5),0,0,0,Math.PI/2);for(let i=0;i<8;i++){const a=i/8*TAU;rod(w,black,.138*Math.cos(a),.138*Math.sin(a),.02,.138*Math.cos(a),.138*Math.sin(a),.028,.014,8)}for(let i=0;i<4;i++){const a=i/4*TAU+.4;rod(w,chrome,.075*Math.cos(a),.075*Math.sin(a),.04,.075*Math.cos(a),.075*Math.sin(a),.062,.009,6)}
      mesh(g,surf((u,v)=>{const a=v*Math.PI;return[e*lerp(.5,.755,u),.29+.33*Math.sin(a)*.95,z+.34*Math.cos(a)]},2,14,{two:true}),black)}
    for(const e of[-1,1])box(g,black,e*.34,.48,.55,.07,.12,2.8);for(const z of[-1.3,1.12])rod(g,black,-.6,.275,z,.6,.275,z,.03);slab(g,black,.5,.42,-.1,.3,.24,.5,.04);slab(g,grey,-.5,.42,.0,.25,.24,.36,.01)
    // Bed with pressed ribs and drop sides.
    const F=.66;box(g,CAB,0,F-.03,.66,1.52,.06,2.62);for(const e of[-1,1]){box(g,CAB,e*.75,F+.15,.66,.028,.3,2.6);for(let i=0;i<9;i++)box(g,CAB,e*.77,F+.15,-.5+i*.29,.018,.22,.07);box(g,CAB,e*.75,F+.305,.66,.05,.03,2.62);for(const z of[-.35,.66,1.7])box(g,black,e*.785,F+.02,z,.02,.1,.05)
      slab(g,red,e*.58,.5,1.955,.22,.09,.03,.01);slab(g,amber,e*.72,.5,1.955,.07,.09,.03,.01)}
    box(g,CAB,0,F+.15,1.96,1.52,.3,.028);for(let i=0;i<6;i++)box(g,CAB,-.6+i*.24,F+.15,1.98,.07,.22,.018);box(g,CAB,0,F+.305,1.96,1.52,.03,.05);sheet(g,plate,0,.5,1.968,.3,.15);slab(g,black,0,.5,1.955,.36,.17,.02,.004)
    for(const e of[-1,1])rod(g,CAB,e*.7,F,-.62,e*.7,1.72,-.62,.02);for(const y of[1.2,1.46,1.7])rod(g,CAB,-.7,y,-.62,.7,y,-.62,.016)
    // Cargo: slatted produce crates, cartons, tied-down striped tarpaulin.
    const crate=(x,y,z,m,k)=>{const q=group(g,x,y,z,(k%3-1)*.03);for(const e of[-1,1]){for(let i=0;i<4;i++){box(q,m,e*.24,.035+i*.065,0,.014,.04,.36);box(q,m,0,.035+i*.065,e*.18,.48,.04,.014)}box(q,m,e*.24,.13,.15,.022,.26,.03);box(q,m,e*.24,.13,-.15,.022,.26,.03)}box(q,m,0,.012,0,.48,.018,.36)
      for(let i=0;i<8;i++)put(q,LOAD[k%3],-.165+(i%4)*.11,.125+.015*((i*7)%3),i<4?-.075:.08,(i%3-1)*.2,i*2,(i%2-.5)*.3,k%3?1.7:1.02)}
    const cols=[paint(0x2f7f52,.6),paint(0x2d69a8,.6),paint(0xc9b13a,.6)];for(let i=0;i<6;i++)crate(-.42+(i%3)*.52-.1,F+Math.floor(i/3)*.27,-.3,cols[i%3],i);for(let i=0;i<3;i++)crate(-.42+i*.42,F,.12,cols[(i+1)%3],i+1)
    mesh(g,surf((u,v)=>{const x=(u-.5)*2,k=Math.abs(x),z=lerp(.36,1.9,v),e=Math.sin(clamp(v*1.04,0,1)*Math.PI)**.35;return[x*.735,F+.02+(k>.92?0:1)*.0+(.62*e*(1-k**7)+.05*noise(x*3,v*7,2))*1,z]},24,24,{c:[0,F-1,1.1]}),paint(0x3b6fa8,.55))
    for(let i=0;i<5;i++)mesh(g,surf((u,v)=>{const v2=.08+i*.18+v*.06,x=(u-.5)*2,k=Math.abs(x),e=Math.sin(clamp(v2*1.04)*Math.PI)**.35;return[x*.737,F+.026+.62*e*(1-k**7)+.05*noise(x*3,v2*7,2),lerp(.36,1.9,v2)]},24,2,{c:[0,F-1,1.1]}),paint(i%2?0xc0392f:0xe9e7de,.55))
    for(const z of[.75,1.45])tube(g,paint(0xd8c25a,.8),[[-.78,F+.28,z],[-.7,F+.52,z],[-.35,F+.675,z],[0,F+.69,z],[.35,F+.675,z],[.7,F+.52,z],[.78,F+.28,z]],.006,20,4)
  })
}
export function truckWreck(p){const old=new Map();return decay(p.filter(([,m])=>m!==DARKGLASS&&m!==lens&&m!==red&&m!==amber),12,{holes:.55,rust:.55,bend:.035,keep:m=>m===rubber||m.userData.kind==='label'&&false})}
