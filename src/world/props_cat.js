// A ginger cat loafing on a warm scooter seat: body, head and tail move separately.
import * as T from 'three/webgpu'
import {mesh,paint} from '../kit.js'
import {TAU,hull,lerp,proto,quad,skin,smooth,surf,tube} from './props_lib.js'
const fur=paint(0xb5733a,.92),dark=paint(0x85491d,.94),cream=paint(0xeae4d6,.92),nose=paint(0xb8645c,.5),eye=paint(0xb9b23a,.12,0,{glow:.12}),slit=paint(0x080808,.2),glint=paint(0xffffff,.1,0,{glow:1.6}),pink=paint(0xa8655a,.8),whisk=paint(0xe9e4d8,.6)
const egg=(x,y,z,a,b,c,nu=14,nv=9)=>skin((u,v)=>{const p=u*TAU,q=v*Math.PI;return[x+a*Math.sin(q)*Math.cos(p),y+b*Math.sin(q)*Math.sin(p),z-c*Math.cos(q)]}).geo(nu,nv)
export function cat(ctx,x,y,z,ry){
  const root=new T.Group();root.position.set(x,y,z);root.rotation.y=ry;root.scale.setScalar(1.06)
  const part=(build,px,py,pz)=>{const g=new T.Group();g.position.set(px,py,pz);for(const[geo,m]of proto(build)){const q=new T.Mesh(geo,m);q.userData.dynamic=true;q.castShadow=true;g.add(q)}root.add(g);return g}
  const body=part(g=>{
    // White underneath, ginger cape over the back with faint tabby bars.
    const b=hull([[-.2,.034,.128,.09,.05],[-.165,.062,.156,.088,.012],[-.09,.074,.158,.08,0],[0,.082,.156,.075,0],[.09,.098,.166,.075,0],[.16,.094,.15,.068,0],[.215,.058,.108,.055,.004],[.24,.018,.07,.05,.02]],.95);mesh(g,b.geo(28,22),cream)
    const cape=(s,t)=>{const v=lerp(.1,.985,t),e=.035*Math.sin(v*21)+.03*Math.sin(v*47+1);return[lerp(-.02-e+.16*(1-v)**2,.52+e-.16*(1-v)**2,s),v]};mesh(g,b.patch(cape,.0022,22,22,.03),fur)
    for(let i=0;i<6;i++)for(const s of[0,1])mesh(g,b.patch((p,q)=>{const u=lerp(.235,.05+.03*(i%2),p),w=.013*Math.sin(Math.PI*Math.min(1,p*.9+.08));return[s?.5-u:u,.3+i*.1+.03*p+(q-.5)*w]},.0032,9,1,.05),dark)
    for(const s of[-1,1]){mesh(g,egg(s*.074,.058,.125,.036,.058,.088),fur);mesh(g,egg(s*.07,.016,.075,.02,.016,.045,10,7),cream);mesh(g,egg(s*.034,.017,-.215,.019,.017,.046,12,8),cream);mesh(g,egg(s*.05,.066,-.135,.03,.055,.045,12,8),s>0?fur:cream)}
    mesh(g,egg(0,.085,-.178,.045,.056,.04),cream)
  },0,0,0)
  const head=part(g=>{
    const h=skin((u,v)=>{const a=u*TAU,b=v*Math.PI,c=-Math.cos(b);return[.058*Math.sin(b)*Math.cos(a)*(1+.08*c),.05*Math.sin(b)*Math.sin(a),.052*c]});mesh(g,h.geo(24,16),fur)
    for(let i=-1;i<=1;i++)mesh(g,h.patch((s,t)=>[.25+i*.055+(s-.5)*.022,lerp(.3,.56,t)],.0014,2,6,.15),dark)
    for(const s of[-1,1]){
      mesh(g,egg(s*.013,-.018,-.047,.0175,.0135,.0165,12,8),cream);mesh(g,egg(s*.024,-.02,-.018,.03,.027,.031,10,8),cream)
      const ear=(k,o)=>surf((u,v)=>{const a=(u-.5)*2,w=.023*(1-v)**.85*k;return[s*(.033+.01*v)+a*w,.03+.05*v*k,-.004+o+.012*a*a-.005*v]},8,6,{two:true});mesh(g,ear(1,0),fur);mesh(g,ear(.72,-.0035),pink)
      mesh(g,egg(s*.0235,.008,-.0405,.0108,.0093,.0085,12,8),eye);mesh(g,egg(s*.0235,.008,-.0405,.0028,.007,.0098,8,8),slit);mesh(g,egg(s*.0235+.003,.0125,-.0488,.0017,.0017,.0012,6,5),glint)
      for(let i=0;i<3;i++)tube(g,whisk,[[s*.026,-.014+i*.004,-.055],[s*.06,-.014+i*.008,-.058],[s*.088,-.022+i*.013,-.05]],.0005,5,3)
    }
    mesh(g,egg(0,-.006,-.0625,.0062,.0045,.004,8,6),nose)
  },0,.186,-.212)
  // Eyelids: closed for a slow blink, out of sight otherwise.
  const lids=part(g=>{for(const s of[-1,1])mesh(g,egg(s*.0235,0,-.0405,.0118,.0103,.0099,12,8),fur)},0,0,0);head.add(lids);lids.position.set(0,.008,0)
  const tail=part(g=>{
    const c=new T.CatmullRomCurve3([[0,0,0],[.07,-.02,.03],[.125,-.05,-.04],[.12,-.075,-.13],[.08,-.09,-.2]].map(p=>new T.Vector3(...p)))
    const s=skin((u,v)=>{const p=c.getPoint(v),d=c.getTangent(v),a=u*TAU,r=.0185*Math.sqrt(Math.max(0,1-v**9)),n=new T.Vector3(-d.z,0,d.x).normalize(),b=n.clone().cross(d);p.addScaledVector(n,Math.cos(a)*r).addScaledVector(b,Math.sin(a)*r);return[p.x,p.y,p.z]});mesh(g,s.geo(10,24),fur);for(let i=0;i<5;i++)mesh(g,s.patch(quad(0,1,.2+i*.15,.24+i*.15),.0014,10,1,.02),dark)
  },.03,.095,.2)
  ctx.root.add(root)
  ctx.update(t=>{
    const c=(t*.302)%1,b=c<.42?smooth(0,.42,c)*2-1:1-smooth(.42,1,c)*2;body.scale.set(1+.012*b,1+.016*b,1);head.position.y=.186+.0022*b
    const look=Math.sin(t*.21)+.6*Math.sin(t*.37+2);head.rotation.y=.55*Math.tanh(look*1.6);head.rotation.x=.08+.05*Math.sin(t*.31);head.rotation.z=.06*Math.sin(t*.17)
    const w=(t*.13+.2*Math.sin(t*.07))%1,shut=smooth(0,.035,w)*smooth(.1,.055,w);lids.visible=shut>.03;lids.scale.y=Math.max(.05,shut);tail.rotation.z=.03*b
    tail.rotation.y=.1*Math.sin(t*.9)+.12*Math.max(0,Math.sin(t*.43))**6*Math.sin(t*5)
  })
}
