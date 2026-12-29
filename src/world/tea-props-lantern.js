// Paper lanterns on eave hooks, a sagging cable and iron arms. Three in the forecourt are dark until somebody lights them;
// in 2126 those have grown a flowering fern, the others are bare ribs.
import * as T from 'three/webgpu'
import {Fn,If,attribute,cameraPosition,cameraWorldMatrix,cross,dot,exp,float,length,normalView,normalWorld,normalize,positionGeometry,positionViewDirection,positionWorld,renderGroup,roughness,smoothstep,uniform,uv,vec3,vec4} from 'three/tsl'
import {box,group,mesh,paint,random,rod} from '../kit.js'
import {deeds} from '../deeds.js'
import {lanterns,litLanterns} from './tea-plan.js'
import {roofY} from './tea-house-mesh.js'
import {TAU,lathe,surf,tube} from './props_lib.js'
import {damp,ease,fern,fuse,holder,leafy,paper,part,pendulum,clamp} from './tea-props-kit.js'

const iron=paint(0x26221f,.6,.55),wire=paint(0x2b2927,.55,.6),cap=paint(0x2e1d14,.55),pale=paint(0x9a8360,.6),flame=paint(0xffc070,.5,0,{glow:9})
const RED=0x9c3323,OCHRE=0xb0702f,WHITE=0xcdbb98,WARM=0xffa04c
// Body shapes: [v, radius] from the bottom ring to the top ring, height, ribs. `six` is a wooden frame with flat paper.
const forms={
  melon:{h:.3,n:18,rows:[[0,.085],[.12,.145],[.3,.188],[.5,.2],[.7,.186],[.88,.142],[1,.08]]},
  drum:{h:.42,n:12,rows:[[0,.1],[.08,.128],[.3,.142],[.6,.143],[.92,.128],[1,.1]]},
  jar:{h:.4,n:14,rows:[[0,.072],[.15,.1],[.45,.137],[.72,.168],[.88,.15],[1,.085]]},
  six:{h:.36,n:6,rows:[[0,.115],[1,.15]]}
}
const radius=(f,v)=>{const r=f.rows;let i=0;while(i<r.length-2&&v>r[i+1][0])i++
  const g=(a,k)=>r[Math.min(r.length-1,Math.max(0,a))][k],s=a=>a<1||a>r.length-2?(g(a+1,1)-g(a-1,1))/(g(a+1,0)-g(a-1,0)||1):(g(a+1,1)-g(a-1,1))/(g(a+1,0)-g(a-1,0)),h=r[i+1][0]-r[i][0],t=(v-r[i][0])/h
  return(2*t**3-3*t*t+1)*r[i][1]+(t**3-2*t*t+t)*h*s(i)+(3*t*t-2*t**3)*r[i+1][1]+(t**3-t*t)*h*s(i+1)}
const ring=(g,m,r,y,k=.007)=>{const o=mesh(g,new T.TorusGeometry(r,k,5,26),m,0,y,0,Math.PI/2);return o}
// Origin at the pivot; the body hangs `drop` below it (to its centre).
function lantern(kind,color,row,drop){
  const f=forms[kind],top=-drop+f.h/2,at=v=>-drop+f.h*(v-.5)
  return fuse(g=>{
    if(kind==='six'){
      for(let i=0;i<6;i++){const a=i/6*TAU,b=(i+1)/6*TAU,R=v=>radius(f,v),m=paper(color,.001,row),u0=i/6
        const q=surf((u,v)=>{const x=Math.cos(a)+(Math.cos(b)-Math.cos(a))*u,z=Math.sin(a)+(Math.sin(b)-Math.sin(a))*u;return[x*R(v)*.985,at(v),z*R(v)*.985]},3,4,{c:[0,-drop,0],raw:true})
        const U=q.attributes.uv;for(let k=0;k<U.count;k++)U.setX(k,1-(u0+U.getX(k)/6)*1+.085);mesh(g,q,m)
        rod(g,cap,Math.cos(a)*R(0),at(-.02),Math.sin(a)*R(0),Math.cos(a)*R(1),at(1.02),Math.sin(a)*R(1),.0075,5)
        for(const v of [0,.5,1])rod(g,cap,Math.cos(a)*R(v),at(v),Math.sin(a)*R(v),Math.cos(b)*R(v),at(v),Math.sin(b)*R(v),v===.5?.0032:.0085,5)}
      mesh(g,lathe([[.0,.05],[.03,.048],[.17,.004],[.178,-.006],[.02,-.004]],6),cap,0,top+.008,0)
    }else{
      const m=paper(color,f.n,row),geo=surf((u,v)=>{const a=-u*TAU+1.2,r=radius(f,v)*(1-.05*Math.abs(Math.sin(Math.PI*f.n*u)));return[Math.cos(a)*r,at(v),Math.sin(a)*r]},f.n*4,16,{c:[0,-drop,0],raw:true});mesh(g,geo,m)
      ring(g,cap,radius(f,0),at(0)+.002,.009);ring(g,cap,radius(f,1),at(1)-.002,.009)
      mesh(g,lathe([[0,.016],[.02,.016],[radius(f,1)+.012,.004],[radius(f,1)+.012,-.006],[0,-.004]],18),cap,0,top+.004,0)
    }
    const b=at(.12);box(g,cap,0,at(0),0,radius(f,0)*2,.008,.014);rod(g,paint(0xe8dfc8,.6),0,at(0),0,0,b,0,.012,8);const d=mesh(g,new T.SphereGeometry(1,8,8),flame,0,b+.028,0);d.scale.set(.0085,.024,.0085)
    for(const s of [-1,1])tube(g,wire,[[s*radius(f,1)*.8,top,0],[s*radius(f,1)*.55,top+.05,0],[0,top+.085,0]],.0022,8,4)
    rod(g,wire,0,top+.085,0,0,0,0,.0028,5);ring(g,wire,.012,-.006,.0025).rotation.set(0,0,0)
  })
}
// Cord, knot and silk threads below a lantern; origin where the cord is tied, so it can swing on its own.
function tassel(k){
  const silk=paint(0x8e2a1a,.85),n=11
  return fuse(g=>{
    rod(g,pale,0,0,0,0,-.055*k,0,.0022,4);mesh(g,lathe([[0,0],[.009,.003],[.013,.013],[.009,.024],[0,.027]],8),cap,0,-.08*k,0)
    for(let i=0;i<n;i++){const a=i/n*TAU,l=(.1+(i*7%5)*.004)*k;tube(g,silk,[[Math.cos(a)*.006,-.078*k,Math.sin(a)*.006],[Math.cos(a)*.0115,-.078*k-l*.4,Math.sin(a)*.0115],[Math.cos(a)*.014,-.078*k-l,Math.sin(a)*.014]],.0026,4,4)}
  })
}
// What a century leaves: ribs, rings and a few rags of paper.
function ribs(kind,drop,seed,rags=2){
  const f=kind==='six'?forms.drum:forms[kind],at=v=>-drop+f.h*(v-.5),r=random(seed),bamboo=paint(0x8b7650,.9),rag=paper(0xb09a78,.001,3)
  return fuse(g=>{
    const n=Math.min(14,f.n);for(let i=0;i<n;i++){if(r()<.12)continue;const a=i/n*TAU,cut=r()<.2?.35+r()*.4:1,w=(r()-.5)*.12,p=[];for(let k=0;k<=7;k++){const v=k/7*cut;p.push([Math.cos(a+w*v)*radius(f,v),at(v),Math.sin(a+w*v)*radius(f,v)])}tube(g,bamboo,p,.0034,10,4)}
    ring(g,cap,radius(f,0),at(0),.008).rotation.x+=.1;ring(g,cap,radius(f,1),at(1),.008);ring(g,bamboo,radius(f,.5)*.99,at(.5),.0028)
    for(let i=0;i<rags;i++){const a=r()*TAU,v0=r()*.5,wd=.35+r()*.5;mesh(g,surf((u,v)=>{const q=a+wd*(u-.5)*(1-.5*v),y=v0+v*.42,k=radius(f,y)*(1.01+.05*Math.sin(u*7+v*5)*v);return[Math.cos(q)*k,at(y),Math.sin(q)*k]},7,7),rag)}
    const top=-drop+f.h/2;for(const s of [-1,1])tube(g,wire,[[s*radius(f,1)*.8,top,0],[s*radius(f,1)*.5,top+.05,0],[0,top+.085,0]],.0024,8,4)
    rod(g,wire,0,top+.085,0,0,0,0,.003,5)
  })
}
// Iron arm from a wall at z = zw to the hook at (x, y, z).
function arm(p,x,y,z,zw){
  const s=Math.sign(z-zw);box(p,iron,x,y-.05,zw+s*.012,.05,.3,.024);rod(p,iron,x,y+.045,zw,x,y+.045,z+s*.03,.011,8);tube(p,iron,[[x,y-.17,zw+s*.02],[x,y-.13,zw+s*Math.abs(z-zw)*.35],[x,y+.03,zw+s*Math.abs(z-zw)*.72]],.008,10,6)
  tube(p,iron,[[x,y+.045,z+s*.03],[x,y+.03,z+s*.05],[x,y-.004,z+s*.03],[x,y-.008,z],[x,y+.012,z-s*.012]],.005,12,5);for(const d of [-.12,.06])rod(p,iron,x,y+d-.02,zw,x,y+d-.02,zw+s*.034,.009,6)
}
// Flat iron strap nailed to the felt, reaching over the gutter to the hook. `edge`: z of the fascia.
function strap(p,x,y,z,edge){
  const s=Math.sign(z-edge),a=edge-s*.42,h=edge+s*.03,Y=q=>roofY(q)+.034;for(const d of [-.011,.011])tube(p,iron,[[x+d,Y(a),a],[x+d,Y(edge-s*.1),edge-s*.1],[x+d,Math.max(y+.03,Y(h)),h+s*.05],[x+d*.4,y+.045,z+s*.02],[x,y+.03,z+s*.05],[x,y-.004,z+s*.03],[x,y-.008,z],[x,y+.012,z-s*.012]],.0065,30,5)
  for(const k of [.05,.2])rod(p,iron,x-.02,Y(a+s*k),a+s*k,x+.02,Y(a+s*k),a+s*k,.012,6)
}
// The three lanterns one can light, as one light source. Three PointLights cost 13 ms a frame on an Intel iGPU even while dark;
// this one is skipped wherever no burning lantern reaches, and stays in front of the house wall.
const burn=[0,1,2].map(()=>uniform(new T.Vector4()).setGroup(renderGroup)),RANGE=8.5
const near=(p,n,gloss)=>Fn(()=>{
  const sum=vec3(0).toVar(),N=vec3(n).toVar()
  If(burn[0].w.add(burn[1].w).add(burn[2].w).greaterThan(.001).and(p.z.lessThan(4.68)).and(p.z.greaterThan(-5.5)).and(p.y.greaterThan(5.9)),()=>{
    for(const l of burn){const v=l.xyz.sub(p).toVar(),d2=dot(v,v).toVar(),c=dot(v,N).max(0).div(d2.sqrt()),w=d2.div(RANGE*RANGE).oneMinus().clamp(0,1)
      sum.addAssign((gloss?c.pow(gloss).mul(gloss.add(1)).div(Math.PI*2):c).mul(l.w).mul(w).mul(w).div(d2.add(.03)))}
    sum.mulAssign(vec3(...new T.Color(WARM).toArray()).mul(smoothstep(4.68,4.6,p.z)))
  })
  return sum
})()
class PaperLight extends T.Light{constructor(){super(0xffffff,1);this.isPaperLight=true}}
class PaperLightNode extends T.AnalyticLightNode{
  static get type(){return'PaperLightNode'}
  setup(b){const c=b.context,p=positionWorld,r=positionViewDirection.negate().reflect(normalView).transformDirection(cameraWorldMatrix);c.irradiance.addAssign(near(p,normalWorld));c.radiance.addAssign(near(p,r,roughness.pow(4).add(.004).reciprocal().mul(2).clamp(2,220)))}
}
PaperLight.registerNode(PaperLightNode)

export function buildLanterns(ctx){
  const {now,later,root,shared}=ctx,all=[],walker=()=>shared.walker
  // kind, colour, paper row, wire length above the body
  const mine=[['melon',RED,0,.34],['six',WHITE,1,.1],['drum',OCHRE,0,.1]].map((q,i)=>({at:lanterns[i],dark:i,q})),
    others=[['six',WHITE,0,.42],['jar',OCHRE,2,.17],['melon',OCHRE,3,.44],['drum',OCHRE,3,.5],['jar',RED,1,.1],['drum',WHITE,2,.12]].map((q,i)=>({at:litLanterns[i],q}))
  others[1].at=[4.6,8.4,15.79]
  // --- what they hang from ---
  const old=later?paint(0x55504a,.95,0,{finish:'wood'}):paint(0x4a382a,.85,0,{finish:'wood'}),hang=o=>o.at[1]+forms[o.q[0]].h/2+.085+o.q[3]
  for(const o of [...mine,...others])o.top=hang(o)
  { // the cable over the forecourt, from a pole to the corner of the house
    const a=[-6.72,9.55,2.7],b=[1.29,8.93,4.09],t0=(mine[0].at[0]-a[0])/(b[0]-a[0]),y0=a[1]+(b[1]-a[1])*t0,sag=(y0-mine[0].top)/(4*t0*(1-t0)),P=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t]
    mine[0].at=[...mine[0].at];mine[0].at[2]=P(t0)[2];tube(root,wire,Array.from({length:15},(_,k)=>P(k/14)),.0052,48,5)
    rod(root,old,a[0]-.03,6.2,a[2],a[0],9.75,a[2],.052,9);rod(root,old,a[0],7.0,a[2],a[0]-.3,6.4,a[2]-.55,.03,7);ctx.obstacles.push([a[0]-.08,a[2]-.08,a[0]+.06,a[2]+.06,6.4,9]);rod(root,iron,a[0]-.07,9.55,a[2],a[0]+.08,9.55,a[2],.012,6)
    mesh(root,lathe([[0,0],[.018,.002],[.026,.02],[.014,.032],[.026,.046],[.014,.06],[0,.06]],10),paint(0xd8d2c4,.3),a[0]+.07,9.52,a[2]);box(root,iron,1.3,8.84,4.1,.05,.18,.03)
  }
  for(const o of [mine[1],mine[2],others[4]])strap(root,o.at[0],o.top,o.at[2],4.12);strap(root,others[1].at[0],others[1].top,others[1].at[2],15.48)
  arm(root,others[0].at[0],others[0].top,others[0].at[2],15);arm(root,others[2].at[0],others[2].top,others[2].at[2],15)
  {const o=others[3];o.top=6.08;rod(root,iron,o.at[0],6.1,o.at[2],o.at[0],6.06,o.at[2],.014,8)}
  { // bamboo-like post at the head of flight three
    const o=others[5],x=1.32,z=o.at[2];rod(root,old,x,9.4,z,x-.02,12.35,z,.045,9);rod(root,old,x+.08,o.top+.05,z,o.at[0]-.1,o.top+.05,z,.024,8);rod(root,old,x,o.top-.3,z,x-.22,o.top+.04,z,.016,7);tube(root,wire,[[o.at[0],o.top+.075,z],[o.at[0],o.top+.02,z],[o.at[0],o.top,z]],.004,6,4);ctx.obstacles.push([x-.05,z-.05,x+.05,z+.05,9.6,12])
  }
  const usable=(o,label,id)=>ctx.use({id,x:o.at[0],y:o.at[1],z:o.at[2],r:.3,reach:2.35,label,act:()=>{
    if(o.kindle&&!o.lit){o.lit=true;o.fire=0;deeds.set('lantern'+o.dark);shared.audio?.use('match',{x:o.at[0],y:o.at[1],z:o.at[2]});}
    const w=walker(),dx=o.at[0]-(w?.x??o.at[0]),dz=o.at[2]-(w?.z??o.at[2]-1),d=Math.hypot(dx,dz);const k=o.fire===0?.3:1.25;o.turn=-(o.turn||1);o.swing.push(d>.15?dx/d*k:k*.3,d>.15?dz/d*k:k,o.turn*k*.9)
    if(o.fire!==0)shared.audio?.use('paper',{x:o.at[0],y:o.at[1],z:o.at[2]})
  }})
  const add=(o,geo,i)=>{o.g=holder(ctx,o.at[0],o.top,o.at[2]);o.m=part(ctx,geo,o.g,0,0,0,{cast:now});o.m.rotation.y=i*1.13+.4;o.swing=pendulum(o.top-o.at[1]+.05,i*2.7+1,{wind:o===others[3]?.15:1});if(now){const f=forms[o.q[0]];o.silk=part(ctx,tassel(f.h/.36),o.g,0,o.at[1]-o.top-f.h/2,0,{cast:false});o.tx=o.tz=o.vx=o.vz=o.px=o.pz=o.ux=o.uz=0};all.push(o)}
  if(now){
    mine.forEach((o,i)=>{const q=o.q;add(o,lantern(q[0],q[1],q[2],o.top-o.at[1]),i);o.kindle=true;o.lit=deeds.has('lantern'+i);o.glow=o.lit?1:0;usable(o,()=>o.lit?'輕推燈籠':'點燈籠','lantern'+i)})
    ctx.scene.add(new PaperLight())
    others.forEach((o,i)=>{const q=o.q;add(o,lantern(q[0],q[1],q[2],o.top-o.at[1]),i+3);o.glow=1;o.lit=true;o.m.userData.lit=1;usable(o,'輕推燈籠','sway'+i)
      ctx.lamp(...o.at,q[1]===RED?0xff7a38:WARM,[.75,.8,.62,.4,.6,.7][i],{range:[7,8,7,5,7,7][i]})})
    halos(ctx,all,mine)
  }else{
    const r=random(5);mine.forEach((o,i)=>{const drop=o.top-o.at[1],f=forms[o.q[0]]
      add(o,ribs(o.q[0],drop,40+i),i);o.leaf=leafy(ctx,fern(60+i,{n:13,len:[.44,.4,.48][i],droop:1.9,up:1.0,flowers:6,spread:.05}),o.g,0,-drop-f.h*.3,0);o.leaf.visible=deeds.has('lantern'+i);usable(o,'輕推燈籠','lantern'+i)})
    deeds.on(k=>{const i=/^lantern(\d)$/.exec(k)?.[1];if(i)mine[i].leaf.visible=true})
    // The others: one still hangs in rags, the rest lie where they fell.
    add(others[0],ribs('six',others[0].top-others[0].at[1],70,4),3);add(others[4],ribs('jar',others[4].top-others[4].at[1],71,1),4)
    for(const [i,x,y,z,a,b] of [[1,4.95,3.29,16.2,1.35,.4],[2,-5.7,3.3,16.5,1.2,2],[3,2.6,3.3,13.6,1.5,.9],[5,1.5,9.7,-10.4,1.3,2.2]]){
      const q=group(root,x,y,z,b);q.rotation.x=a;const f=forms[others[i].q[0]===`six`?'drum':others[i].q[0]],bam=paint(0x7f6c4b,.95),rag=paint([OCHRE,0x9a7f5a,0xa09a88,0x9c8a72][r()*4|0],.95)
      for(let k=0;k<11;k++){if(r()<.2)continue;const t=k/11*TAU,s=.75+r()*.3;tube(q,bam,Array.from({length:6},(_,j)=>[Math.cos(t)*radius(f,j/5)*s,f.h*(j/5-.5)*.9,Math.sin(t)*radius(f,j/5)]),.0036,8,4)}
      ring(q,cap,radius(f,0),-f.h*.45,.008);ring(q,cap,radius(f,1),f.h*.45,.008);for(let k=0;k<2;k++){const t=r()*6;mesh(q,surf((u,v)=>{const e=t+u*.8,j=v*.5+.2;return[Math.cos(e)*radius(f,j)*1.02,f.h*(j-.5)*.9,Math.sin(e)*radius(f,j)*1.02]},6,5,{two:true}),rag)}
    }
  }
  ctx.update((t,dt)=>{
    for(const o of all){
      o.swing.step(dt,t,o.at[0],o.at[1],o.at[2],walker());o.swing.pose(o.g);o.g.rotation.y=o.swing.tw
      if(o.silk&&dt>0){ // the tassel hangs from the moving lantern: it stays behind, then swings past
        const h=Math.min(dt,.033),ux=(o.swing.ax-o.px)/dt,uz=(o.swing.az-o.pz)/dt,kick=(u,b)=>clamp((u-b)*1.4,-.6,.6)
        o.vx+=-kick(ux,o.ux)-(o.tx*58+o.vx*2.6)*h;o.vz+=-kick(uz,o.uz)-(o.tz*58+o.vz*2.6)*h;o.tx=clamp(o.tx+o.vx*h,-.7,.7);o.tz=clamp(o.tz+o.vz*h,-.7,.7);o.px=o.swing.ax;o.pz=o.swing.az;o.ux=ux;o.uz=uz
        o.silk.rotation.z=o.tx-o.swing.ax;o.silk.rotation.x=o.swing.az-o.tz
      }
      if(!o.kindle)continue
      // Match, small flame, one breath while the wick takes, then the paper fills with light. It burns steadily afterwards.
      if(o.fire>=0){o.fire+=dt;const f=o.fire;o.glow=f<.2?0:f<.5?.42*ease((f-.2)/.3):f<.8?.42-.14*ease((f-.5)/.3):f<1.9?.28+.72*ease((f-.8)/1.1):1;if(f>=1.9)o.fire=-1}
      const k=o.glow*o.glow*(3-2*o.glow),l=o.top-o.at[1];o.m.userData.lit=k;burn[o.dark].value.set(o.at[0]+Math.sin(o.swing.ax)*l,o.at[1],o.at[2]+Math.sin(o.swing.az)*l,k*12);all.halo.value.setComponent(o.dark,k)
    }
  })
  return all
}
// Light caught by the drizzle around the three lanterns: one draw.
// (tea-air.js does the same for the ones that always burn.)
function halos(ctx,all,mine){
  const n=mine.length,site=new Float32Array(n*4),who=new Float32Array(n*4),tint=new Float32Array(n*3),g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry();g.index=q.index;for(const k of ['position','uv'])g.setAttribute(k,q.attributes[k]);g.instanceCount=n
  mine.forEach((o,i)=>{site.set([...o.at,1.7],i*4);who[i*4+o.dark]=1;const c=new T.Color(0xffa050);tint.set([c.r,c.g,c.b],i*3)})
  g.setAttribute('site',new T.InstancedBufferAttribute(site,4));g.setAttribute('who',new T.InstancedBufferAttribute(who,4));g.setAttribute('tint',new T.InstancedBufferAttribute(tint,3))
  const on=all.halo=uniform(new T.Vector4(0,0,0,1)),m=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}),s=attribute('site','vec4'),k=dot(attribute('who','vec4'),on).toVarying('vHalo')
  m.positionNode=Fn(()=>{const v=normalize(s.xyz.sub(cameraPosition)).toVar(),r=normalize(vec3(v.z.negate(),0,v.x)),u=cross(r,v);return s.xyz.sub(v.mul(.25)).add(r.mul(positionGeometry.x).add(u.mul(positionGeometry.y)).mul(s.w))})()
  const d=length(uv().sub(.5)).mul(2);m.colorNode=attribute('tint','vec3').mul(exp(d.mul(-4.2)).sub(.015).max(0)).mul(smoothstep(1,.6,d)).mul(k).mul(.12);m.opacityNode=float(1)
  const o=new T.Mesh(g,m);o.frustumCulled=false;o.castShadow=false;o.renderOrder=6;o.userData.noReflect=true;ctx.scene.add(o)
}
