// Two original 125cc scooter bodies built from profile tables. Local forward is -Z, ground is y 0.
import * as T from 'three/webgpu'
import {ball,box,drawText,group,label,mesh,paint,sheet} from '../kit.js'
import {TAU,circle,clamp,decay,detail,isFar,isLow,extrude,hull,lathe,lerp,noise,proto,quad,quad4,rod,skin,slab,tube,smooth,stamp,surf,track} from './props_lib.js'

// Placeholders, replaced per machine by stamp(swap).
export const BODY=paint(0x123451,.26,.12),TRIM=paint(0x123452,.3,.1),SEAT=paint(0x123453,.55),PLATE=paint(0x123454,.5),SHINE=paint(0x123455,.08,1)
const black=paint(0x17181a,.62),satin=paint(0x24262a,.42,.1),rubber=paint(0x101112,.86),tread=paint(0x1b1c1d,.8),alloy=paint(0xa9adb0,.34,.85),
  steel=paint(0x74787c,.38,.8),iron=paint(0x3a3c3f,.5,.6),chrome=paint(0xd6dadd,.12,1),lens=paint(0xc9d6dc,.08,.25),bowl=paint(0xeef3f5,.16,.8),
  amber=paint(0xe8820f,.18),red=paint(0xa40d12,.16),spring=paint(0xc22a1e,.4,.2),brass=paint(0xb08a45,.35,.8),drl=paint(0xdfeaff,.2,0,{glow:.0})
const R=.232,FZ=-.655,RZ=.61

function wheel(g,z,w,disc){
  const n=isFar()?18:isLow()?30:54,prof=[[-.5,.62],[-.52,.78],[-.44,.92],[-.3,.985],[-.12,1.005],[0,1.01],[.12,1.005],[.3,.985],[.44,.92],[.52,.78],[.5,.62]],q=group(g,0,R,z)
  mesh(q,surf((u,v)=>{
    const i=Math.round(v*10),k=Math.round(u*n),[x,r]=prof[i],a=u*TAU,lug=i>1&&i<9&&i!==5&&(k+Math.abs(i-5))%3===0?.965:i===5?.985:1
    return[x*w,Math.cos(a)*r*lug*R,Math.sin(a)*r*lug*R]
  },n,10,{c:[0,0,0],raw:true}),tread)
  // Drop-centre rim, hub and twisted spokes.
  for(const s of[-1,1])mesh(q,lathe([[.155,.0],[.143,w*.18],[.146,w*.4],[.1545,w*.5],[.15,w*.52],[.139,w*.42],[.132,w*.2],[.132,0]],26),alloy,0,0,0,0,0,-s*Math.PI/2)
  rod(q,alloy,-w*.55,0,0,w*.55,0,0,.036,18);rod(q,steel,-w*.95,0,0,w*.95,0,0,.012,8);for(const s of[-1,1])rod(q,chrome,s*w*.85,0,0,s*w*1.05,0,0,.017,6)
  for(let i=0;i<5;i++)for(const d of isFar()?[0]:[-1,1]){
    const a=i/5*TAU
    mesh(q,surf((u,v)=>{const r=lerp(.028,.142,v),b=a+d*.2*Math.sin(v*2.2),k=u*TAU,t=lerp(.012,.0085,v);const e=Math.cos(k)*t;return[Math.sin(k)*w*lerp(.24,.16,v),Math.cos(b)*r-Math.sin(b)*e,Math.sin(b)*r+Math.cos(b)*e]},6,3,{c:[0,Math.cos(a)*.085,Math.sin(a)*.085]}),alloy)
  }
  if(disc){
    const holes=[];if(!isLow())for(let i=0;i<14;i++)holes.push(circle(.005,5,...circle(i%2?.092:.077,14)[i]))
    mesh(q,extrude(circle(.105,28),.0035,{bevel:0,holes:[circle(.055,14).reverse(),...holes]}),chrome,-w*.72,0,0,0,Math.PI/2)
    slab(q,brass,-w*.74,.052,.088,.042,.075,.046,.012,.7)
  }else rod(q,iron,w*.3,0,0,w*.72,0,0,.078,20)
}

// Bars, levers, mirrors, instruments. Shared by both bodies.
function controls(g,y,z,span,round,dash){
  for(const s of[-1,1]){
    const at=x=>[s*x,y+.012+(x-.18)*.05,z+(x-.18)*.34]
    rod(g,steel,...at(.12),...at(.35),.011);const a=at(.225),b=at(.345)
    rod(g,rubber,...a,...b,.0175,12);if(!isLow())for(let i=0;i<6;i++){const p=at(.232+i*.02),q=at(.24+i*.02);rod(g,rubber,...p,...q,.0192,12)}
    rod(g,chrome,...at(.345),...at(.366),.0155,12)
    const c=at(.2);slab(g,black,c[0],c[1],c[2],.052,.046,.05,.012,0,-s*.33);for(let i=0;i<3;i++)box(g,i===1?spring:steel,c[0]+s*(i-1)*.013,c[1]+.012,c[2]+.026,.008,.007,.004)
    tube(g,alloy,[[s*.19,y+.008,z-.045],[s*.23,y+.006,z-.075],[s*.29,y+.01,z-.055],[s*.352,y+.012,z-.02]],.0055,10,5);ball(g,alloy,s*.353,y+.012,z-.019,.0085)
    slab(g,black,s*.183,y+.03,z-.02,.05,.028,.045,.008)
    // Mirror: tapered stem and a real shell with inset glass, facing the rider.
    const m=[s*(round?.3:.29),y+(round?.2:.185),z+.02]
    tube(g,round?chrome:black,[[s*.185,y+.03,z-.01],[s*.2,y+.1,z-.01],[s*.26,y+.16,z+.004],[m[0],m[1]-(round?.045:.012),m[2]-.012]],.0062,12,6)
    const rx=round?.052:.076,ry=round?.052:.044,sh=group(g,m[0],m[1],m[2]);sh.rotation.set(-.1,s*.12,round?0:s*.12)
    const pt=(a,k)=>{const e=round?1:.72;return[rx*k*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**e,ry*k*Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**e]}
    mesh(sh,surf((u,v)=>{const k=Math.max(0,Math.cos(v*Math.PI/2))**.55,[x,yy]=pt(u*TAU,k);return[x,yy,-.03*Math.sin(v*Math.PI/2)]},24,6,{c:[0,0,.2]}),round?chrome:black)
    mesh(sh,surf((u,v)=>{const[x,yy]=pt(u*TAU,lerp(1,.9,v));return[x,yy,.005*v]},24,1,{c:[0,0,-1]}),round?chrome:black)
    mesh(sh,surf((u,v)=>{const[x,yy]=pt(u*TAU,v*.91);return[x,yy,.003]},24,1,{c:[0,0,-1]}),SHINE)
    tube(g,black,[[s*.17,y+.0,z-.03],[s*.13,y-.03,z-.1],[s*.07,y-.12,z-.09],[s*.05,y-.22,z-.03]],.005,10,5)
  }
  const d=group(g,0,y+(round?.052:span),z+(round?.05:.018));d.rotation.x=.62
  if(round){mesh(d,lathe([[0,-.03],[.044,-.03],[.052,.004],[.049,.011],[.044,.007],[0,.006]],22),chrome);sheet(d,dash,0,.0075,0,.074,.064,-Math.PI/2);return}
  slab(d,satin,0,0,0,round?.13:.17,.028,round?.12:.095,.014);sheet(d,dash,0,.0148,0,round?.105:.145,round?.1:.075,-Math.PI/2)
}
const dashArt=round=>label(160,96,(c,w,h)=>{
  c.fillStyle='#101418';c.fillRect(0,0,w,h);c.strokeStyle='#dfe6ea';c.lineWidth=2.5;const R=round?42:38,x=round?80:52
  c.beginPath();c.arc(x,50,R,2.4,7);c.stroke();for(let i=0;i<=12;i++){const a=2.4+i*.383;c.beginPath();c.moveTo(x+R*Math.cos(a),50+R*Math.sin(a));c.lineTo(x+(R-(i%2?5:9))*Math.cos(a),50+(R-(i%2?5:9))*Math.sin(a));c.stroke()}
  c.strokeStyle='#ff5a2a';c.lineWidth=3;c.beginPath();c.moveTo(x,50);c.lineTo(x+30*Math.cos(2.6),50+30*Math.sin(2.6));c.stroke();drawText(c,'km/h',x,70,10,'#aab')
  if(!round){c.fillStyle='#7d9079';c.fillRect(98,20,52,30);drawText(c,'21:40',124,36,17,'#1c251c');drawText(c,'E ▮▮▮▯ F',124,66,10,'#cfd6d8')}
})

function running(g,type){
  wheel(g,FZ,.1,true);wheel(g,RZ,.115,false)
  // Telescopic fork.
  for(const s of[-1,1]){
    rod(g,alloy,s*.077,R-.02,FZ+.012,s*.077,R+.17,FZ+.075,.019,12);rod(g,chrome,s*.077,R+.16,FZ+.071,s*.077,.62,FZ+.155,.0125,10);rod(g,black,s*.077,R+.16,FZ+.071,s*.077,R+.19,FZ+.081,.0215,12)
  }
  box(g,black,0,.6,FZ+.163,.185,.036,.05,.3);rod(g,black,0,.58,FZ+.14,0,1.0,-.43,.028,12)
  for(const s of[-1,1])ball(g,amber,s*.103,R+.12,FZ+.052,.004,.012,.018)
  // Frame, left-hand transmission case with cooling fins, starter lever, air box.
  for(const s of[-1,1]){tube(g,iron,[[s*.06,.5,-.38],[s*.1,.24,-.28],[s*.12,.215,0],[s*.12,.27,.18],[s*.12,.52,.42],[s*.1,.62,.82]],.016,22,7);rod(g,iron,s*.12,.225,0,-s*.12,.225,0,.013)}
  const zy=(z,y)=>[z,y],c1=[.17,.265,.082],c2=[RZ,R,.108],out=[]
  for(let i=0;i<=12;i++){const a=Math.PI*(1.5-i/12);out.push(zy(c1[0]+c1[2]*Math.cos(a),c1[1]+c1[2]*Math.sin(a)))}
  for(let i=0;i<=14;i++){const a=Math.PI*(.5-i/14);out.push(zy(c2[0]+c2[2]*Math.cos(a),c2[1]+c2[2]*Math.sin(a)))}
  const side=(geo,mat,x)=>mesh(g,geo,mat,x,0,0,0,-Math.PI/2)
  side(extrude(out,.06,{bevel:.012}),steel,-.125)
  side(extrude(out.map(([z,y])=>[lerp(.4,z,.84),lerp(.25,y,.78)]),.012,{bevel:.006}),satin,-.17)
  for(let i=0;i<9;i++)box(g,steel,-.181,.25-i*.001,.2+i*.038,.007,.085-i*.002,.008,.25)
  side(extrude(circle(.05,20,c2[0],c2[1]),.012,{bevel:.005}),alloy,-.168);for(let i=0;i<6;i++){const p=circle(.09,6,c2[0],c2[1])[i];rod(g,chrome,-.165,p[1],p[0],-.176,p[1],p[0],.006,6)}
  rod(g,chrome,-.18,.275,.2,-.215,.275,.2,.012,8);tube(g,chrome,[[-.208,.275,.2],[-.212,.23,.3],[-.212,.245,.38]],.0075,8,6);rod(g,rubber,-.212,.245,.38,-.25,.245,.38,.0125,8)
  slab(g,iron,.0,.3,.15,.16,.14,.17,.025);for(let i=0;i<6;i++)box(g,steel,.0,.255+i*.02,.075,.19,.006,.13)
  slab(g,black,-.13,.41,.56,.085,.12,.29,.03);for(let i=0;i<4;i++)box(g,satin,-.175,.385+i*.018,.56,.006,.007,.2)
  // Coil-over shock.
  for(const s of[-1,1]){
    const a=[s*.125,R+.05,RZ+.055],b=[s*.115,.575,RZ-.05],h=[];for(let i=0;i<=48;i++){const t=i/48,q=t*7*TAU;h.push([lerp(a[0],b[0],lerp(.22,.86,t))+.025*Math.cos(q),lerp(a[1],b[1],lerp(.22,.86,t)),lerp(a[2],b[2],lerp(.22,.86,t))+.025*Math.sin(q)])}
    rod(g,chrome,...a,...b,.0095,8);rod(g,black,...a,lerp(a[0],b[0],.24),lerp(a[1],b[1],.24),lerp(a[2],b[2],.24),.02,10);if(isFar())rod(g,spring,lerp(a[0],b[0],.24),lerp(a[1],b[1],.24),lerp(a[2],b[2],.24),lerp(a[0],b[0],.84),lerp(a[1],b[1],.84),lerp(a[2],b[2],.84),.027,7);else if(s<0||type)tube(g,spring,h,.0052,isLow()?72:48,4)
  }
  // Exhaust with slotted heat shield.
  tube(g,steel,[[.04,.24,.1],[.07,.15,.16],[.14,.14,.26],[.165,.2,.38]],.018,16,8)
  const muffler=hull([[0,.018,.02,0,-.02],[.035,.052,.056,0,-.056],[.12,.06,.066,0,-.066],[.36,.062,.068,0,-.068],[.425,.05,.054,0,-.054],[.45,.03,.03,0,-.03]],.9),m=group(g,.185,.212,.35);m.rotation.x=-.2
  mesh(m,muffler.geo(22,14),satin);mesh(m,muffler.patch(quad(-.13,.13,.2,.86),.009,10,8,.05),chrome);for(let i=0;i<5;i++)mesh(m,muffler.patch(quad(-.075,.075,.28+i*.1,.32+i*.1),.0105,4,2,.1),black)
  rod(m,chrome,.012,-.01,.44,.018,-.018,.485,.0135,12);rod(m,black,.018,-.018,.486,.0175,-.0175,.48,.0095,10);rod(g,iron,.13,.25,.62,.18,.3,.66,.012)
  // Centre stand on the ground.
  for(const s of[-1,1]){tube(g,black,[[s*.07,.2,.23],[s*.1,.1,.26],[s*.145,.008,.3]],.0105,8,6);box(g,black,s*.158,.007,.302,.05,.014,.032)}rod(g,black,-.1,.1,.26,.1,.1,.26,.009);tube(g,black,[[-.13,.03,.29],[-.17,.05,.34],[-.19,.09,.37]],.007,6,5)
}

function rearEnd(g,y,z){ // splash guard, plate, reflector
  mesh(g,surf((u,v)=>{const a=lerp(.1,1.45,v),r=R+.045;return[(u-.5)*.17,R+Math.cos(a)*r+.02*(1-v),RZ+Math.sin(a)*r+.012-.02*Math.abs(u-.5)]},6,10,{two:true}),black)
  const p=group(g,0,y,z);p.rotation.x=-.3
  box(p,black,0,.03,-.018,.11,.2,.012);slab(p,black,0,0,-.004,.275,.155,.008,.003);sheet(p,PLATE,0,0,.0006,.262,.142);for(const s of[-1,1])rod(p,chrome,s*.09,.052,0,s*.09,.052,.004,.006,6)
  slab(p,black,0,.092,.01,.09,.022,.03,.006);slab(p,red,0,-.1,.002,.075,.03,.012,.004)
}
function rail(g,y,z0,z1,w,mat){
  tube(g,mat,[[-w,y-.05,z0],[-w-.008,y,z0+.06],[-w,y+.012,lerp(z0,z1,.6)],[-w*.6,y+.018,z1],[0,y+.02,z1+.02],[w*.6,y+.018,z1],[w,y+.012,lerp(z0,z1,.6)],[w+.008,y,z0+.06],[w,y-.05,z0]],.0115,36,8)
}
const cushion=(g,rows,pipe)=>{
  const s=hull(rows,.62);mesh(g,s.geo(20,24),SEAT);for(const a of[.012,.488])mesh(g,s.patch(quad(a-.005,a+.005,.03,.97),.0035,1,30,.1),pipe)
  for(const v of[.2,.5])mesh(g,s.patch(quad(.05,.45,v-.0025,v+.0025),.0012,14,1,.1),black)
}

function sport(g){
  running(g,1)
  // Front fender hugging the wheel.
  const fen=skin((u,v)=>{const a=lerp(-.12,2.45,v),b=lerp(-1.75,1.75,u),end=smooth(0,.16,v)*smooth(1,.9,v),w=lerp(.03,.076,end),r=R+.012+.03*Math.cos(b)*lerp(.4,1,end)-(Math.abs(b)>1.2?(Math.abs(b)-1.2)*.06:0);return[w*Math.sin(clamp(b,-1.57,1.57)),R+Math.sin(a)*r,FZ-Math.cos(a)*r]},{c:[0,R,FZ]})
  mesh(g,fen.geo(14,22),BODY);mesh(g,fen.patch(quad(.36,.64,.1,.55),.003,6,14,.04),TRIM)
  // Leg shield / nose.
  const K=track([[.27,.1,-.37,-.3],[.36,.19,-.41,-.3],[.5,.24,-.475,-.325],[.62,.252,-.6,-.35],[.7,.242,-.665,-.37],[.79,.212,-.645,-.385],[.88,.165,-.565,-.405],[.96,.1,-.49,-.42]]),Y=v=>lerp(.27,.96,v)
  const nose=skin((u,v)=>{const y=Y(v),[w,f,b]=K(y),a=(u-.5)*Math.PI,c=Math.cos(a);return[w*Math.sin(a)*(1-.06*Math.sin(a*2)**2),y,b-(b-f)*c**lerp(.72,1.25,smooth(.1,.6,v))]})
  mesh(g,nose.geo(28,22),BODY)
  const inner=skin((u,v)=>{const y=Y(v),[w,,b]=K(y),x=u*2-1;return[w*x*.99,y,b+.004-.035*(1-x*x)*(1-v)+.012*Math.cos(x*9)*smooth(.1,.3,v)*smooth(1,.8,v)]},{c:[0,.6,-2]})
  mesh(g,inner.geo(22,18),satin);mesh(g,inner.patch(quad(.56,.86,.36,.66),.012,6,6,.06),black);mesh(g,inner.patch(quad(.66,.76,.6,.625),.02,3,1,.1),steel)
  rod(g,steel,-.07,.8,-.41,-.07,.8,-.365,.017,12);box(g,chrome,-.07,.8,-.355,.005,.026,.03);rod(g,chrome,.02,.72,-.4,.02,.71,-.33,.006);ball(g,chrome,.02,.725,-.33,.008)
  // Angry twin headlamps, running strips, indicators, grille.
  for(const s of[-1,1]){
    const m=(u,v)=>[.5+s*u,v],q=(a,b,c,d)=>quad4(m(...a),m(...b),m(...c),m(...d))
    mesh(g,nose.patch(q([.035,.505],[.25,.6],[.3,.76],[.05,.63]),.003,10,5,.05),black)
    mesh(g,nose.patch(q([.055,.535],[.235,.618],[.268,.715],[.066,.61]),.007,10,5,.07),lens)
    for(const u of[.095,.15,.2]){const p=nose.at(.5+s*u,.545+u*.52,.0085),o=nose.normal(.5+s*u,.6);const b=mesh(g,lathe([[.0,.0],[.012,.001],[.0165,.004],[.018,.0]],14),bowl,...p);b.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...o))}
    mesh(g,nose.patch(q([.06,.645],[.29,.775],[.292,.795],[.06,.665]),.007,10,1,.1),drl)
    mesh(g,nose.patch(q([.27,.52],[.4,.6],[.405,.665],[.3,.6]),.008,8,4,.08),amber)
    mesh(g,nose.patch(q([.1,.2],[.36,.3],[.39,.43],[.17,.35]),.002,10,4,.05),black);for(let i=0;i<3;i++)mesh(g,nose.patch(q([.13+i*.02,.235+i*.035],[.355+i*.006,.32+i*.035],[.355+i*.006,.335+i*.035],[.13+i*.02,.25+i*.035]),.006,8,1,.1),TRIM)
    mesh(g,nose.patch(q([.03,.79],[.2,.83],[.17,.93],[.03,.92]),.003,6,4,.06),TRIM)
  }
  mesh(g,nose.patch(quad(.475,.525,.725,.755),.005,6,3,.1),chrome)
  // Belly, flat floor with ribs.
  const belly=hull([[-.4,.12,.325,.29,.24],[-.3,.2,.325,.29,.2],[.05,.215,.325,.285,.185],[.2,.2,.36,.3,.2],[.34,.16,.42,.33,.27]],.42)
  mesh(g,belly.geo(28,14),satin);for(const s of[0,.5])mesh(g,belly.patch(quad(s-.07,s+.055,.08,.8),.004,5,10,.04),BODY)
  slab(g,black,0,.325,-.12,.36,.012,.36,.004);for(let i=0;i<11;i++)box(g,rubber,0,.333,-.28+i*.032,.33,.007,.013)
  for(const s of[-1,1]){box(g,alloy,s*.215,.3,.2,.05,.014,.1);for(let i=0;i<4;i++)box(g,rubber,s*.222,.309,.17+i*.02,.034,.006,.008)}
  // Rear body rising to a sharp tail.
  const B=hull([[.075,.1,.66,.5,.33],[.12,.155,.7,.5,.31],[.28,.188,.712,.53,.33],[.45,.194,.722,.6,.43],[.6,.178,.752,.665,.515],[.76,.142,.795,.735,.625],[.88,.094,.826,.782,.715],[.97,.034,.84,.815,.785]],.66,1.35)
  mesh(g,B.geo(30,22),BODY)
  mesh(g,B.patch(quad(.56,.94,0,.09),.004,8,5,.05),satin);mesh(g,B.patch(quad(.06,.44,0,.075),.004,8,4,.05),satin)
  for(const s of[0,1]){
    const m=u=>s?.5-u:u,q=(a,b,c,d)=>quad4([m(a[0]),a[1]],[m(b[0]),b[1]],[m(c[0]),c[1]],[m(d[0]),d[1]])
    mesh(g,B.patch(q([-.13,.1],[-.03,.1],[-.035,.62],[-.1,.46]),.0035,5,14,.05),satin)
    mesh(g,B.patch(q([.01,.12],[.04,.1],[.028,.86],[.014,.86]),.003,2,18,.05),TRIM);mesh(g,B.patch(q([.058,.16],[.066,.16],[.05,.74],[.046,.74]),.0028,1,14,.1),TRIM)
    for(let i=0;i<3;i++)mesh(g,B.patch(q([-.105+i*.022,.2+i*.02],[-.095+i*.022,.2+i*.02],[-.082+i*.016,.4+i*.03],[-.09+i*.016,.4+i*.03]),.008,1,6,.1),black)
    mesh(g,B.patch(q([.0,.86],[.1,.84],[.09,.955],[.03,.95]),.007,5,5,.08),amber)
  }
  const tail=hull([[0,.09,.028,0,-.026],[.03,.1,.03,0,-.03],[.052,.075,.02,0,-.02],[.058,.03,.008,0,-.008]],.6),t=group(g,0,.782,.925);mesh(t,tail.geo(24,8),red);mesh(t,tail.patch(quad(.07,.43,.2,.7),.002,8,2,.1),black)
  cushion(g,[[.04,.05,.735,.715,.69],[.08,.112,.766,.726,.695],[.2,.148,.768,.732,.7],[.35,.16,.77,.737,.705],[.41,.152,.808,.752,.712],[.47,.142,.835,.77,.725],[.62,.122,.85,.802,.755],[.76,.09,.862,.828,.79],[.83,.045,.856,.836,.81]],paint(0x9a2320,.6))
  rail(g,.838,.6,.93,.135,satin);rearEnd(g,.545,.965)
  // Handlebar cowl and fly screen.
  const bar=skin((u,v)=>{const x=lerp(-.205,.205,v),k=Math.abs(x)/.205,ry=lerp(.052,.022,k**1.4),rz=lerp(.088,.03,k**1.3),a=u*TAU;return[x,1.0+ry*Math.sin(a)+k*.012,-.44+k*k*.03+rz*Math.cos(a)]})
  mesh(g,bar.geo(20,18),BODY);mesh(g,bar.patch(quad(.36,.62,.22,.78),.004,6,10,.06),black)
  mesh(g,surf((u,v)=>{const x=(u-.5)*2;return[x*lerp(.1,.062,v**2),1.02+v*.075,-.53+x*x*.05+v*.085]},12,6,{two:true}),paint(0x20262b,.1,.2))
  controls(g,1.0,-.43,.045,false,dashA)
}

function retro(g){
  running(g,0)
  const fen=skin((u,v)=>{const a=lerp(.02,2.55,v),b=lerp(-1.95,1.95,u),end=Math.sqrt(Math.sin(clamp(v*1.02,0.02,1)*Math.PI)),w=.092*lerp(.35,1,end),r=R+.018+.05*Math.cos(b)*end;return[w*Math.sin(clamp(b,-1.57,1.57))*(Math.abs(b)>1.57?1-.0*(Math.abs(b)-1.57):1),R+Math.sin(a)*(r-(Math.abs(b)>1.57?(Math.abs(b)-1.57)*.16:0)),FZ-Math.cos(a)*(r-(Math.abs(b)>1.57?(Math.abs(b)-1.57)*.16:0))]},{c:[0,R,FZ]})
  mesh(g,fen.geo(16,24),BODY);mesh(g,fen.patch(quad(.488,.512,.08,.6),.007,2,16,.15),chrome)
  const K=track([[.27,.14,-.35,-.3],[.4,.215,-.4,-.32],[.55,.235,-.545,-.345],[.7,.222,-.585,-.37],[.82,.18,-.56,-.395],[.92,.11,-.5,-.41],[.985,.055,-.475,-.415]]),Y=v=>lerp(.27,.985,v)
  const shell=skin((u,v)=>{const y=Y(v),[w,f,b]=K(y),a=(u-.5)*Math.PI;return[w*Math.sin(a),y,b-(b-f)*Math.cos(a)**.85]})
  mesh(g,shell.geo(26,20),BODY)
  const inner=skin((u,v)=>{const y=Y(v),[w,,b]=K(y),x=u*2-1;return[w*x,y,b-.03*(1-x*x)*(1-v)]},{c:[0,.6,-2]});mesh(g,inner.geo(18,14),BODY);mesh(g,inner.patch(quad(.12,.88,.06,.86),.004,12,12,.04),satin);mesh(g,inner.patch((a,b)=>[lerp(.27+.05*b,.73-.05*b,a),lerp(.34,.6,b)],.034,8,5,.08),black);mesh(g,inner.patch(quad(.47,.53,.545,.57),.038,3,2,.1),chrome)
  // Bright edge beading, horn cover, badges.
  for(const s of[0,1]){const e=[];for(let i=0;i<=18;i++){const p=shell.f(s,i/18);e.push([p[0]*1.012,p[1],p[2]+.002])}tube(g,chrome,e,.0062,30,6)}
  mesh(g,shell.patch((s,t)=>[lerp(.5-.055*(1-.55*t),.5+.055*(1-.55*t),s),lerp(.4,.84,t)],.012,8,12,.07),TRIM);for(let i=0;i<5;i++)mesh(g,shell.patch(quad(.475,.525,.48+i*.032,.492+i*.032),.0165,4,1,.15),chrome)
  mesh(g,shell.patch(quad(.485,.515,.72,.755),.018,4,3,.12),chrome)
  for(const s of[-1,1]){const p=shell.at(.5+s*.24,.57,.012),o=shell.normal(.5+s*.24,.57),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...o));
    const a=mesh(g,lathe([[.034,-.014],[.034,.004],[.03,.008]],18),chrome,...p);a.quaternion.copy(q);const b=mesh(g,lathe([[0,.019],[.016,.017],[.027,.01],[.03,.003]],18),amber,...p);b.quaternion.copy(q)}
  rod(g,chrome,.07,.76,-.4,.07,.755,-.33,.006);ball(g,chrome,.07,.76,-.33,.009)
  const belly=hull([[-.4,.12,.325,.29,.25],[-.28,.19,.325,.29,.205],[.05,.2,.325,.285,.195],[.2,.18,.36,.3,.21],[.34,.15,.42,.33,.28]],.5)
  mesh(g,belly.geo(26,14),BODY);slab(g,black,0,.325,-.12,.33,.012,.36,.004);for(let i=0;i<7;i++)box(g,rubber,(i-3)*.044,.333,-.12,.018,.007,.34);for(const s of[-1,1])rod(g,chrome,s*.19,.318,-.3,s*.198,.318,.08,.0055)
  const core=hull([[.07,.09,.66,.52,.33],[.12,.13,.705,.54,.32],[.4,.15,.722,.59,.4],[.65,.142,.738,.63,.51],[.84,.112,.742,.66,.56],[.94,.07,.73,.665,.585],[.985,.022,.705,.665,.62]],.7,1.05)
  mesh(g,core.geo(24,20),BODY)
  // Bulbous side pods.
  for(const s of[-1,1]){
    const pod=skin((u,v)=>{const a=u*TAU,r=Math.sin(v*Math.PI/2),x=Math.cos(v*Math.PI/2),z=.52+.34*Math.cos(a)*r**.8*(Math.cos(a)>0?1.0:.95),y=.565+(.125+.02*Math.cos(a))*Math.sin(a)*r**.8+.05*Math.cos(a)*r;return[s*(.118+.075*x**.55),y,z]},{c:[0,.56,.52]})
    mesh(g,pod.geo(34,12),BODY);const e=[];for(let i=0;i<=26;i++){const p=pod.f(.53+i/26*.44,.62);e.push([p[0]+s*.003,p[1],p[2]])}tube(g,chrome,e,.0045,34,5)
    for(let i=0;i<4;i++)mesh(g,pod.patch((a,b)=>{const t=lerp(.38,.62,a);return[t,lerp(.36+i*.09,.395+i*.09,b)]},.003,5,1,.12),satin)
  }
  cushion(g,[[.05,.045,.735,.718,.7],[.09,.11,.768,.73,.7],[.24,.146,.782,.74,.706],[.4,.152,.786,.746,.71],[.48,.15,.808,.752,.714],[.62,.14,.816,.76,.722],[.72,.11,.808,.762,.73],[.76,.05,.79,.764,.745]],paint(0xe4dcc8,.55))
  rail(g,.775,.66,1.0,.112,chrome)
  const t=group(g,0,.662,.972);mesh(t,hull([[-.03,.05,.036,0,-.036],[0,.052,.038,0,-.038],[.022,.044,.03,0,-.03],[.032,.012,.008,0,-.008]],.9).geo(22,8),red);mesh(t,new T.TorusGeometry(.045,.0055,6,22),chrome,0,0,-.002).scale.set(1.16,.86,1)
  for(const s of[-1,1]){rod(g,chrome,s*.06,.64,.9,s*.13,.64,.915,.008);ball(g,amber,s*.145,.64,.92,.026,.026,.03)}
  rearEnd(g,.5,.965)
  // Round headlamp in the handlebar head.
  const head=skin((u,v)=>{const a=u*TAU,k=track([[0,.064],[.15,.077],[.5,.072],[.85,.045],[1,.004]])(v)[0];return[k*1.12*Math.cos(a),1.035+k*Math.sin(a)+v*.006,-.565+v*.2]});mesh(g,head.geo(26,14),BODY)
  mesh(g,new T.TorusGeometry(.07,.0085,8,28),chrome,0,1.035,-.566).scale.x=1.1
  mesh(g,surf((u,v)=>[.069*1.1*Math.cos(u*TAU)*v,1.035+.069*Math.sin(u*TAU)*v,-.592+.024*v*v],26,6,{c:[0,1.035,0]}),lens);for(let i=-2;i<=2;i++)box(g,bowl,i*.022,1.035,-.587+i*i*.002,.0022,.11-i*i*.012,.003)
  const bar=skin((u,v)=>{const x=lerp(-.205,.205,v),k=Math.abs(x)/.205,a=u*TAU;return[x,1.01+k*.012+lerp(.042,.022,k)*Math.sin(a),-.43+k*k*.03+lerp(.055,.027,k)*Math.cos(a)]});mesh(g,bar.geo(16,16),BODY)
  controls(g,1.012,-.42,.07,true,dashB)
}

function helmetProto(g){
  const shell=skin((u,v)=>{const a=u*TAU,b=lerp(.02,1,v),face=smooth(.55,1,Math.cos(a)),end=lerp(1.95,1.28,face),t=b*end,r=.128;return[r*.93*Math.sin(t)*Math.sin(a),r*1.03*Math.cos(t),-r*1.12*Math.sin(t)*Math.cos(a)]},{c:[0,0,0]})
  mesh(g,shell.geo(32,14),BODY);mesh(g,shell.patch(quad(.44,.56,.12,.95),.003,4,10,.06),TRIM);mesh(g,surf((u,v)=>{const p=shell.f(u,1),k=lerp(1,.86,v);return[p[0]*k,p[1]+.004*Math.sin(v*3),p[2]*k]},32,2,{c:[0,.2,0]}),black)
  mesh(g,surf((u,v)=>{const p=shell.f(u,1),k=.86*v;return[p[0]*k,p[1]+.09*(1-v*v),p[2]*k]},24,4,{c:[0,.6,0]}),paint(0x2d2b2a,.95))
  mesh(g,surf((u,v)=>{const a=lerp(-1.15,1.15,u),r=lerp(.146,.15,v);return[r*.95*Math.sin(a),lerp(.062,-.075,v),-r*1.1*Math.cos(a)]},18,5,{two:true}),paint(0x2b3439,.08,.3))
  for(const s of[-1,1]){rod(g,satin,s*.112,.04,-.035,s*.128,.04,-.035,.013,12);tube(g,black,[[s*.1,-.045,0],[s*.08,-.12,-.03],[0,-.155,-.05]],.005,8,4)}
}
// A rain cape thrown over the seat: cloth hangs in deepening folds from the seat line.
function ponchoProto(g,seed){
  const f=(u,v)=>{
    const z=lerp(.02,.98,v),x=u*2-1,k=Math.abs(x),top=lerp(.8,.88,smooth(.28,.5,z))-.012*smooth(.86,.95,z)-.03*smooth(.12,.02,z),w=.18-.02*smooth(.6,.9,z)
    const over=clamp(k/.42),drop=clamp((k-.42)/.58),len=.3+.09*noise(v*5+seed,x*2+4,seed),fold=Math.sin(v*31+seed*3+x*2)*.5+Math.sin(v*17+seed)*.5
    return[Math.sign(x)*(w*Math.sin(over*1.45)+drop*(.035+.028*fold)),top+.012-.06*(1-Math.cos(over*1.45))-drop*len+.006*Math.sin(v*23+x*9),z+.018*drop*Math.sin(v*13+seed)+(v<.02||v>.98?.0:0)]
  }
  mesh(g,surf(f,26,40,{two:true}),BODY);for(const s of[0,1]){const h=[];for(let i=0;i<=40;i++){const p=f(s,i/40);h.push([p[0],p[1]+.004,p[2]])}tube(g,TRIM,h,.0035,40,3)}
}
let protos,dashA,dashB
export function scooterProtos(){
  dashA??=dashArt(false);dashB??=dashArt(true)
  return protos??={sport:proto(sport),retro:proto(retro),sportLo:detail(.36,()=>proto(sport)),retroLo:detail(.36,()=>proto(retro)),sportFar:detail(.25,()=>proto(sport)),retroFar:detail(.25,()=>proto(retro)),sportMid:detail(.58,()=>proto(sport)),retroMid:detail(.58,()=>proto(retro)),helmet:proto(helmetProto),poncho:proto(g=>ponchoProto(g,1)),poncho2:proto(g=>ponchoProto(g,4))}
}
const plateNames=['MXK-0417','NQA-8306','EWB-2951','PLU-6638','NKT-1072','MRZ-5529','QAB-3380','NVU-7714']
export const plates=()=>plateNames.map((s,i)=>label(176,96,(c,w,h)=>{
  c.fillStyle='#e9ebe6';c.fillRect(0,0,w,h);c.strokeStyle='#23282b';c.lineWidth=4;c.strokeRect(5,5,w-10,h-10);drawText(c,s.slice(0,3)+'·'+s.slice(4),w/2,54,37,'#1b2125',{font:'"Arial Narrow",Arial,sans-serif',max:156});for(const x of[36,140]){c.fillStyle='#666';c.beginPath();c.arc(x,16,4,0,7);c.fill()}
  if(i%3===0){c.fillStyle='rgba(90,70,40,.18)';c.fillRect(0,70,w,26)}
}))
const mirrorNow=paint(0x9fb0c2,.06,1),mirrorOld=paint(0x4d5550,.5,.3)
// [body, trim, seat]
export const liveries=[[0xe8e9e6,0x1f2326,0x1a1b1d],[0xa3161b,0x191a1c,0x1b1b1c],[0x20242a,0xc9502a,0x17181a],[0x2f5f8f,0xdfe4e6,0x191a1c],[0x9aa0a4,0x26292c,0x1a1a1b],[0xe0b21f,0x202224,0x18191a],[0x6d7f73,0x1e2220,0x1b1c1c],[0x31343a,0x8f959b,0x222326]]
export const pastels=[[0xe9e0c9,0xd8ccb0,0x7a4526],[0x8fc3b8,0xe8e4d8,0x5b3a2a],[0xc98f95,0xeee6da,0x3a2a28],[0x4e6b52,0xd9d3be,0x8a5a34],[0x7ea6c4,0xeae7dc,0x4a332a]]
export function livery([b,t,s],plate){return new Map([[BODY,paint(b,.25,.12)],[TRIM,paint(t,.3,.1)],[SEAT,paint(s,.5)],[PLATE,plate],[SHINE,mirrorNow]])}

// Wrecks share the outline of the living machine: sheet metal eaten, plastics bleached, chrome gone.
const wrecks=new Map()
const oldBlack=paint(0x33332c,.92),scale=paint(0x5f3a26,.92,.15,{finish:'rust'}),dead=paint(0x4b2f22,.94,.15,{finish:'rust'})
export function wreckProto(type,variant,near=''){
  const k=type+variant+near;if(!wrecks.has(k)){
    const src=scooterProtos()[type+(near||'Far')].filter(([,m])=>m!==amber||variant%2)
    const p=decay(src,3+variant*5,{holes:.52+.1*variant,rust:.5,bend:.03,keep:m=>m===tread||m===rubber||m===PLATE||m===dashA||m===dashB,both:m=>m===BODY||m===SEAT})
    wrecks.set(k,p)
  }
  return wrecks.get(k)
}
export function wreckLivery([b],plate){
  const c=new T.Color(b).lerp(new T.Color(0x9b9078),.5);const m=new Map([[BODY,paint(c,.85,0,{finish:'rust'})],[TRIM,oldBlack],[SEAT,paint(0x3a3128,.95)],[PLATE,plate],[SHINE,mirrorOld],[black,oldBlack],[satin,oldBlack]])
  for(const x of[steel,iron,spring])m.set(x,scale);for(const x of[alloy,chrome,brass])m.set(x,dead);m.set(lens,mirrorOld);m.set(bowl,mirrorOld);m.set(red,paint(0x5c221d,.6));m.set(amber,paint(0x7d5a2c,.6));m.set(drl,mirrorOld)
  return m
}
export {stamp}
