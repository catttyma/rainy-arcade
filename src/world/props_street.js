// Street hardware: utility poles and their cables, lamps, air conditioners, cameras, mailboxes, barriers.
import * as T from 'three/webgpu'
import {ball,box,drawText,drawVertical,group,label,mesh,paint,random,sheet} from '../kit.js'
import {TAU,detail,lathe,lerp,noise,proto,rod,slab,stamp,surf,tube} from './props_lib.js'
const crete=paint(0x8c8a83,.88,0,{finish:'concrete'}),galv=paint(0x8f9698,.5,.65),dark=paint(0x202224,.7),cable=paint(0x131416,.75),cableB=paint(0x24282b,.7),porcelain=paint(0x6b3f2a,.3),can=paint(0x838b8c,.55,.25),lampGlow=paint(0xffe1b0,.4,0,{glow:8}),off=paint(0x9ba09a,.5),
  yellow=paint(0xd9a514,.55),rust=paint(0x6b3c23,.93,.12,{finish:'rust'}),red=paint(0xad2018,.4),green=paint(0x1d6b45,.42),white=paint(0xe6e4dc,.55),orange=paint(0xd9571b,.5)
export const acWhite=paint(0xcfcdc0,.6)

const sagPts=(a,b,s,n=9)=>Array.from({length:n},(_,i)=>{const t=i/(n-1);return[lerp(a[0],b[0],t),lerp(a[1],b[1],t)-s*4*t*(1-t),lerp(a[2],b[2],t)]})
const line=(g,a,b,s,r,m=cable)=>tube(g,m,sagPts(a,b,s,7),r,10,3)
const numbers={}
// Pole at the kerb. `side` is the sign of x; the lamp arm reaches over the road.
function pole(g,ctx,x,z,side,i){
  const later=ctx.later,metal=later?rust:galv,q=group(g,x,0,z),tilt=later?[.05,-.12,.03,.09,-.04,.14,-.07,.03,.06][i%9]:0;q.rotation.z=tilt;q.rotation.x=later?tilt*.6:0
  mesh(q,lathe([[.165,0],[.158,.5],[.118,9.4],[.105,9.6],[0,9.62]],20),crete)
  if(!later){for(let k=0;k<5;k++)mesh(q,lathe([[.166-.0006*k,.55+k*.18],[.1655-.0006*k,.64+k*.18]],20),yellow);for(let k=0;k<5;k++)mesh(q,lathe([[.166-.0006*k,.64+k*.18],[.1655-.0006*k,.73+k*.18]],20),dark)}
  numbers[i]??=label(96,256,(c,w,h)=>{c.fillStyle='#dfe3da';c.fillRect(0,0,w,h);drawVertical(c,'榕蔭街',w/2,12,150,38,'#1d3c2c');drawText(c,String(10+i),w/2,186,40,'#1d3c2c');drawText(c,'E'+(2107+i*13),w/2,230,24,'#1d3c2c')})
  const np=group(q,-side*.156,2.05,0,-side*Math.PI/2);sheet(np,numbers[i],0,0,.004,.12,.32)
  for(let k=0;k<14;k++){const y=2.6+k*.42,s=k%2?1:-1;rod(q,metal,0,y,s*.12,0,y,s*.27,.009,5)}
  // Crossarms with pin insulators.
  for(const[y,l]of[[9.15,1.7],[8.35,1.5]]){const w=group(q,0,y,0);if(later&&y<9)w.rotation.z=.5;box(w,metal,-side*.25,0,.13,l,.09,.09);for(const k of[-.62,-.05,.52]){const X=-side*.25+k*l*.72;mesh(w,lathe([[0,.05],[.018,.05],[.02,.08],[.05,.09],[.028,.11],[.045,.125],[.02,.15],[.03,.17],[0,.185]],10),porcelain,X,0,.13)}for(const s of[-1,1])rod(w,metal,-side*.25+s*.5,-.02,.13,0,-.42,.12,.012,5)}
  if(i%2===0)for(const s of later?[-1]:[-1,1]){ // transformer cans
    const t=group(q,s*.0-side*.02,6.75,s*.42);mesh(t,lathe([[0,0],[.2,0],[.215,.03],[.215,.62],[.225,.63],[.225,.66],[.16,.72],[0,.73]],20),later?rust:can);for(let k=0;k<12;k++){const a=k/12*TAU;box(t,later?rust:can,.235*Math.cos(a),.32,.235*Math.sin(a),.05,.46,.008,0,-a)}for(const k of[-.08,.08])mesh(t,lathe([[.022,.7],[.022,.76],[.04,.77],[.024,.8],[.036,.815],[.02,.84],[0,.87]],8),porcelain,k,0,0);box(q,metal,0,6.95,s*.18,.12,.08,.2);if(!later)tube(g,cable,[[x+.08,7.6,z+s*.42],[x,8,z+s*.3],[x-side*.3,8.42,z+.13]],.007,8,4)}
  // Telecom clutter: splice boxes, riser conduits and spare loops.
  slab(q,later?rust:dark,-side*.2,5.15,0,.14,.34,.24,.02);slab(q,later?rust:off,side*.0,4.55,.2,.26,.4,.13,.02);rod(q,metal,side*.05,.0,.17,side*.03,4.4,.155,.024);rod(q,metal,-side*.05,.0,.165,-side*.03,5,.15,.016);for(const y of[1.2,2.4,3.6])mesh(q,lathe([[.166-.005*y,y],[.17-.005*y,y+.01],[.166-.005*y,y+.035]],16),metal)
  if(!later)for(let k=0;k<4;k++){const m=mesh(q,new T.TorusGeometry(.19+k*.012,.0085,5,22),k%2?cable:cableB,-side*.2,5.62-k*.03,.05+k*.02,.15*k,Math.PI/2+.2*k);m.scale.y=1.2}
  // Street lamp on every pole.
  const w=group(q,0,6.15,0);if(later)w.rotation.z=side*(.25+.2*(i%3));tube(w,metal,[[0,-.35,0],[-side*.35,-.02,0],[-side*.9,.12,0],[-side*1.35,.12,0]],.027,14,8);const h=group(w,-side*1.55,.12,0);h.rotation.z=side*.06
  mesh(h,surf((u,v)=>{const a=u*TAU,s=v*2-1,e=Math.sqrt(Math.max(0,1-Math.abs(s)**3));return[s*.32,.05*Math.sin(a)*e*(Math.sin(a)>0?1:.35),.12*Math.cos(a)*e]},16,12),later?rust:galv);if(!later||i%3)box(h,later?off:lampGlow,0,-.02,0,.42,.012,.15)
  if(ctx.now)ctx.lamp(x-side*1.55,6.15,z,'#ffd39a',.9,{dir:[0,-1,0],range:11})
  if(i%3===0){const c=group(q,-side*.2,3.7,-.12,side*.7);camera(c,later)}
  ctx.block(x,z,.34,.34)
  const s=Math.sin(tilt);return{x,z,side,at:(dx,y,dz=0)=>[x+dx-s*y,y-(later?.05:0),z+dz+s*.6*y]}
}
export function camera(g,later){const m=later?rust:white;rod(g,m,0,0,-.1,0,.04,.04,.014);const q=group(g,0,.03,.12);q.rotation.x=.28;slab(q,m,0,0,0,.085,.08,.24,.015);slab(q,m,0,.05,.02,.105,.012,.28,.005);rod(q,dark,0,0,.115,0,0,.128,.032,14);if(!later)ball(q,paint(0x5a0d0d,.1,0,{glow:.6}),.025,-.022,.128,.005)}

export function network(root,ctx,poles){
  const r=random(404),g=group(root),ps=detail(.6,()=>poles.map((p,i)=>pole(g,ctx,p[0],p[1],Math.sign(p[0]),i))),later=ctx.later
  for(const side of[-1,1]){
    const l=ps.filter(p=>p.side===side).sort((a,b)=>a.z-b.z),o=[[-side*.25-.76,9.32],[-side*.25-.06,9.32],[-side*.25+.64,9.32],[-side*.25-.67,8.5],[-side*.25-.05,8.5],[-side*.25+.56,8.5]]
    const ends=[{at:(dx,y,dz=0)=>[side*3.75+dx,y+.1,-47+dz]},...l,{at:(dx,y,dz=0)=>[side*3.75+dx,y+.1,47+dz]}]
    for(let k=0;k<ends.length-1;k++){
      const a=ends[k],b=ends[k+1],cut=later&&(k+(side>0))%2===0
      o.forEach(([dx,y],j)=>{
        if(!cut||j===1){if(!later||j%2)line(g,a.at(dx,y,.13),b.at(dx,y,.13),.28+.1*r()+(later?.7:0),.0085)}
        else if(k>0&&k<ends.length-1){ // snapped: hangs from the arm and curls in the water
          const p=a.at(dx,y,.13),L=2+3*r(),e=(r()-.5)*1.4;tube(g,cable,[p,[p[0]-side*.1,p[1]-1.2,p[2]+.5],[p[0]-side*.3+e*.4,p[1]-4,p[2]+.8],[p[0]-side*.5+e,Math.max(.16,p[1]-8.6),p[2]+1.2],[p[0]-side*.8+e,.14,p[2]+1.2+L*.5],[p[0]-side*.4,.1,p[2]+1.2+L]],.0085,64,4)}
      })
      for(let j=0;j<(later?4:9);j++){const y=5.35+j*.085+.05*r(),d=-side*(.16+.05*(j%3));if(later&&cut&&j>1)continue;line(g,a.at(d,y,.04*(j%2)),b.at(d,y+.1*r(),0),.3+.45*r()+(later?.55:0),[.018,.011,.008,.024][j%4],j%3?cable:cableB)}
    }
  }
  // Across the street, pole to pole and pole to facade, always above y 5.
  for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){
    const a=ps[i],b=ps[j];if(a.side===b.side||Math.abs(a.z-b.z)>13)continue
    for(let k=0;k<(later?2:6);k++){const y=6.3+k*.34+.2*r();line(g,a.at(-a.side*.13,y,.1*(k%2)),b.at(-b.side*.13,y+.3*(r()-.5),0),.35+.4*r()+(later?.5:0),[.012,.02,.008][k%3],k%2?cable:cableB)}
  }
  for(const p of ps)for(let k=0;k<(later?2:6);k++){const s=k%3===2?p.side:-p.side,z=p.z+(r()-.5)*11,y=5.9+r()*3;line(g,p.at(s*.13,5.6+k*.36,.05),[s*3.97,Math.max(5.7,y),z],.15+.3*r(),[.007,.01][k%2],k%2?cable:cableB)}
  return ps
}

export const acProto=()=>proto(g=>{ // faces +Z, back at z 0
  const z=.2;slab(g,acWhite,0,0,z,.8,.55,.29,.018)
  mesh(g,lathe([[.232,0],[.24,.012],[.225,.018],[.215,.006]],28),acWhite,-.12,0,z+.144,Math.PI/2);rod(g,dark,-.12,0,z+.142,-.12,0,z+.1465,.218,26)
  for(let i=0;i<5;i++){const a=i/5*TAU;box(g,galv,-.12+.1*Math.cos(a),.1*Math.sin(a),z+.149,.17,.055,.003,.25,0,a)}
  for(let i=1;i<4;i++)mesh(g,new T.TorusGeometry(i*.055,.0024,3,18),galv,-.12,0,z+.158);for(let i=0;i<6;i++){const a=i/6*TAU;rod(g,galv,-.12,0,z+.16,-.12+.225*Math.cos(a),.225*Math.sin(a),z+.158,.0025,3)}rod(g,acWhite,-.12,0,z+.155,-.12,0,z+.165,.032,12)
  for(let i=0;i<9;i++)box(g,dark,.29,-.16+i*.04,z+.1455,.13,.012,.004);box(g,acWhite,0,.285,z,.82,.015,.31)
  for(const s of[-1,1]){box(g,galv,s*.28,-.295,.2,.035,.03,.4);rod(g,galv,s*.28,-.3,.36,s*.28,-.58,.01,.012,5);box(g,galv,s*.28,-.42,.012,.035,.4,.02)}
  tube(g,white,[[.41,-.12,z],[.5,-.14,z-.04],[.52,-.05,.05],[.52,.35,.03],[.4,.5,.02],[.4,.55,-.05]],.024,18,7)
})
export function airCon(root,ctx,p,{x,y,z,len=2.2,i=0}){ // on the facade plane |x| 4
  const s=Math.sign(x),later=ctx.later,g=group(root,s*4,y,z,-s*Math.PI/2)
  if(later&&i%4===1)return
  const swap=later?new Map([[acWhite,paint([0x9b8d73,0x8a7358,0x94907f][i%3],.9)],[galv,rust],[white,paint(0x8d8570,.95)]]):i%3===1?new Map([[acWhite,paint(0xb9b196,.7)]]):undefined
  stamp(g,p,{rz:later?[0,.0,.16,-.28][i%4]:0,y:later&&i%4===3?-.18:0,swap})
  const L=Math.min(len,y-3.65);tube(g,later?paint(0x77705f,.95):paint(0xa9aca6,.65),[[-.2,-.3,.12],[-.22,-.42,.05],[-.22,-.7,.03],[-.22+.03*(i%3-1),-L*.7,.03],[-.22,-L,.045]],.011,14,5)
}

export function mirror(root,ctx,x,z,ry){
  const l=ctx.later,g=group(root,x,0,z,ry);if(l)g.rotation.set(.1,ry,.16);rod(g,l?rust:orange,0,0,0,0,2.75,0,.038,12);const q=group(g,0,2.45,.09);q.rotation.x=.16
  mesh(q,surf((u,v)=>[.385*v*Math.cos(u*TAU),.385*v*Math.sin(u*TAU),.085*(1-v*v)],32,8,{c:[0,0,-2]}),paint(l?0x6a7069:0x93a7b5,l?.45:.04,1));mesh(q,new T.TorusGeometry(.395,.024,8,36),l?rust:orange);mesh(q,surf((u,v)=>[.4*v*Math.cos(u*TAU),.4*v*Math.sin(u*TAU),-.03*(1-v*v)-.012],24,4,{c:[0,0,2]}),l?rust:orange)
  mesh(q,surf((u,v)=>{const a=lerp(.35,Math.PI-.35,u);return[.43*Math.cos(a),.43*Math.sin(a),v*.17]},20,2,{two:true}),l?rust:orange);ctx.block(x,z,.2,.2)
}
export function hydrant(root,ctx,x,z,ry=0){
  const m=ctx.later?rust:red,g=group(root,x,.0,z,ry);mesh(g,lathe([[0,0],[.15,0],[.15,.03],[.1,.045],[.095,.42],[.125,.44],[.125,.47],[.1,.485],[.095,.56],[.065,.62],[.03,.65],[.03,.69],[0,.69]],20),m);for(let i=0;i<8;i++){const a=i/8*TAU;rod(g,galv,.125*Math.cos(a),.03,.125*Math.sin(a),.125*Math.cos(a),.045,.125*Math.sin(a),.012,6)}
  for(const s of[-1,1]){rod(g,m,s*.08,.36,0,s*.17,.36,0,.045,14);rod(g,ctx.later?rust:yellow,s*.17,.36,0,s*.2,.36,0,.055,8)}rod(g,m,0,.33,.08,0,.33,.16,.06,16);rod(g,ctx.later?rust:yellow,0,.33,.16,0,.33,.195,.07,8);ctx.block(x,z,.35,.35)
}
const post={}
export function postboxes(root,ctx,x,z,ry){ // the pair leans on each other after an old typhoon
  const later=ctx.later,g=group(root,x,.15,z,ry);ctx.block(x,z,.6,1.25)
  ;[[-.3,green,'平信',.13],[.3,red,'限時',.09]].forEach(([dx,mat,t,k],i)=>{
    const m=later?paint(i?0x7d4334:0x55614b,.92):mat,q=group(g,dx,0,0);q.rotation.z=(later?1.9:1)*k*(i?1:1)
    box(q,later?rust:dark,0,.12,0,.08,.24,.08);slab(q,later?rust:dark,0,.01,0,.3,.02,.3,.004);slab(q,m,0,.62,0,.46,.8,.42,.035);mesh(q,surf((u,v)=>{const a=lerp(0,Math.PI,u);return[.235*Math.cos(a),1.01+.13*Math.sin(a),lerp(-.215,.215,v)]},20,1,{two:true,c:[0,.9,0]}),m);for(const s of[-1,1])mesh(q,surf((u,v)=>{const a=lerp(0,Math.PI,u);return[.235*Math.cos(a)*v,1.01+.13*Math.sin(a)*v,s*.213]},20,1,{c:[0,1,0]}),m)
    slab(q,dark,0,.9,.212,.3,.028,.012,.004);slab(q,m,0,.93,.222,.34,.02,.04,.004,.4);post[t]??=label(192,240,(c,w,h)=>{c.fillStyle='#ece9da';c.fillRect(0,0,w,h);drawText(c,'郵筒',w/2,58,58,i?'#a51d16':'#17603c',{weight:900});drawText(c,t,w/2,122,40,'#222');drawText(c,'收件時間',w/2,170,24,'#444');drawText(c,'10:30　17:00',w/2,206,24,'#444')});sheet(q,post[t],0,.6,.2125,.24,.3);slab(q,m,0,.36,.212,.34,.12,.012,.004);ball(q,galv,.12,.37,.222,.012)
  })
}
export function utilityBox(root,ctx,x,z,ry,w=1.0,h=1.25){
  const l=ctx.later,m=l?paint(0x6f7461,.92,0,{finish:'rust'}):paint(0x6d8375,.6,.1),g=group(root,x,.15,z,ry);if(l)g.rotation.z=.07;box(g,crete,0,.05,0,w+.1,.1,.52);slab(g,m,0,.1+h/2,0,w,h,.44,.012);slab(g,m,0,.12+h,0,w+.06,.04,.5,.01)
  for(const s of[-1,1]){slab(g,m,s*w*.245,.1+h/2,.222,w*.465,h-.1,.014,.005);for(let i=0;i<7;i++)box(g,dark,s*w*.245,.25+i*.028,.2305,w*.3,.008,.004)}rod(g,galv,.03,.1+h*.5,.23,.03,.1+h*.62,.25,.01);post.warn??=label(160,160,(c,w,h)=>{c.fillStyle='#f2c61d';c.beginPath();c.rect(0,0,w,h);c.fill();drawText(c,'⚡',w/2,58,70,'#1a1a1a');drawText(c,'高壓危險',w/2,122,34,'#1a1a1a')});if(!l)sheet(g,post.warn,-w*.245,.1+h*.68,.231,.17,.17)
  if(!l){post.flyer??=label(180,240,(c,w,h)=>{c.fillStyle='#f3efe2';c.fillRect(0,0,w,h);drawText(c,'尋貓啟事',w/2,34,34,'#b3271e',{weight:900});c.fillStyle='#c57a3a';c.beginPath();c.ellipse(90,108,44,36,0,0,7);c.moveTo(52,92);c.lineTo(58,56);c.lineTo(82,78);c.moveTo(128,92);c.lineTo(122,56);c.lineTo(98,78);c.fill();drawText(c,'橘貓「米糕」',w/2,174,25,'#222');drawText(c,'已找到，謝謝大家',w/2,210,20,'#222')});sheet(g,post.flyer,w*.27,.1+h*.62,.231,.2,.27,0,0,.04)}
  ctx.block(x,z,Math.abs(Math.sin(ry))>.7?.5:w,Math.abs(Math.sin(ry))>.7?w:.5)
}
export const coneProto=()=>proto(g=>{slab(g,orange,0,.015,0,.36,.03,.36,.008);mesh(g,lathe([[.135,.03],[.125,.05],[.032,.68],[.026,.7],[.02,.7],[.02,.66]],22),orange);for(const[a,b]of[[.24,.36],[.46,.55]]){const r=y=>.1325-.148*(y-.03);mesh(g,lathe([[r(a),a],[r(b),b]],22),white)}})
export const barrelProto=()=>{const t=label(320,200,(c,w,h)=>{c.fillStyle='#f0eee6';c.fillRect(0,0,w,h);drawText(c,'請勿停車',w/2,70,70,'#b51d16',{weight:900});drawText(c,'車庫出入口',w/2,146,42,'#222')});return proto(g=>{
  mesh(g,surf((u,v)=>{const a=u*TAU,n=5,c=Math.cos(a),s=Math.sin(a),l=(Math.abs(c)**n+Math.abs(s)**n)**(1/n),y=v*.86,k=lerp(1,.62,v)*(v<.03?.97:1);return[c/l*.36*lerp(1,.86,v),y,s/l*.21*k]},36,14,{c:[0,.4,0]}),orange);slab(g,orange,0,.86,0,.58,.05,.23,.02);rod(g,dark,.18,.88,0,.18,.905,0,.035,12);slab(g,dark,0,.02,0,.76,.04,.46,.01)
  sheet(g,t,0,.5,.182,.44,.27,-.095);slab(g,white,0,.5,.172,.46,.29,.012,.004,-.095);sheet(g,t,0,.5,-.182,.44,.27,.095,Math.PI);slab(g,white,0,.5,-.172,.46,.29,.012,.004,.095)})}
export {orange as ORANGE}
