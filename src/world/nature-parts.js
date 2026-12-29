// Shared pieces of the nature module: plant atlas, foliage and bark materials, mesh builder.
import {partLeaves} from '../engine/walker.js'
import {gustAt,windDir} from '../engine/wind.js'
import {noiseA,noiseB,seconds,sunVector} from '../engine/shared.js'
import {stage} from '../engine/light.js'
import {place} from '../place.js'
import {leafAspect,leafNet,paintLeaves} from './plants-maps.js'
import {barkMaps,barks} from './plants-maps-bark.js'
import * as T from 'three/webgpu'
import {Fn,If,attribute,cameraViewMatrix,clamp,cross,dFdx,dFdy,diffuseColor,dot,faceDirection,float,floor,fract,int,length,log2,max,min,mix,normalLocal,normalView,normalWorldGeometry,positionLocal,positionView,positionViewDirection,positionWorld,pow,property,sin,smoothstep,step,texture,transformNormalToView,uv,varying,vec2,vec3,vec4} from 'three/tsl'
import {random} from '../kit.js'

export const tau=Math.PI*2,water=.22
export const lerp=(a,b,t)=>a+(b-a)*t,clip=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
export const smooth=(a,b,x)=>{const t=clip((x-a)/(b-a));return t*t*(3-2*t)}
// Cheap smooth 1D/2D value noise for shaping (0..1).
const hash=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)}
export const noise=(x,y=0)=>{const i=Math.floor(x),j=Math.floor(y),f=smooth(0,1,x-i),g=smooth(0,1,y-j),h=(a,b)=>hash(a+b*57.31)
  return lerp(lerp(h(i,j),h(i+1,j),f),lerp(h(i,j+1),h(i+1,j+1),f),g)}

// ---------------------------------------------------------------- atlas (4 x 6 cells of 512 px)
const S=512,cols=4,rows=6
export {barks,leafAspect}
export const cell={banyan:0,banyan2:1,fern:2,pothos:3,strap:4,fig:5,taro:6,bougain:7,ginger:8,liana:9,fringe:10,bits:11,
  // One single leaf each for plants built leaf by leaf: stem at the bottom centre, tip at the top.
  oneBanyan:12,oneBroad:13,oneTea:14,oneCamphor:15,oneFern:16,oneGrass:17,onePothos:18,oneFig:19,oneGinger:20,oneDry:21,oneBamboo:22,oneTwig:23}
let atlasTexture,reliefTexture
function drawAtlas(){
  const cv=document.createElement('canvas');cv.width=S*cols;cv.height=S*rows
  let c=cv.getContext('2d'),k=1;const r=random(7717),R=(a,b)=>a+(b-a)*r()
  const hsl=(h,s,l,a=1)=>`hsla(${h},${s}%,${l}%,${a})`
  c.lineCap='round';c.lineJoin='round'
  const at=(i,f)=>{c.save();c.scale(k,k);c.translate(i%cols*S,(i/cols|0)*S);c.beginPath();c.rect(3,3,S-6,S-6);c.clip();f();c.restore()}
  // One blade pointing along angle a (0 = up), two-tone halves with midrib.
  const blade=(x,y,a,h,w,hue,sat,lum,pointed=1,gloss=.0)=>{
    c.save();c.translate(x,y);c.rotate(a)
    const bend=R(-.12,.12)*h
    for(const s of[-1,1]){
      c.fillStyle=hsl(hue+s*2,sat,lum+s*3.2);c.beginPath();c.moveTo(0,0)
      c.bezierCurveTo(s*w*.75,-h*.12,s*w*.62+bend*.4,-h*.72,bend,-h*(.94+.06*pointed));c.quadraticCurveTo(bend*.3,-h*.5,0,0);c.fill()
    }
    if(gloss){c.strokeStyle=hsl(hue-4,sat*.6,lum+22,gloss);c.lineWidth=w*.13;c.beginPath();c.moveTo(w*.2,-h*.25);c.quadraticCurveTo(w*.28,-h*.5,bend*.7+w*.1,-h*.76);c.stroke()}
    c.strokeStyle=hsl(hue-12,sat*.8,lum+13,.8);c.lineWidth=Math.max(1,w*.05);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(bend*.25,-h*.5,bend,-h*.93);c.stroke()
    c.restore()
  }
  const spray=(open,seed)=>{
    const twig=(x,y,a,l,k)=>{
      const n=k?(open?3:4):open?6:7,bend=R(-.22,.22);let px=x,py=y,q=a
      c.strokeStyle=k?'#57462e':'#6b6a35';c.lineWidth=1.6+k*1.5
      for(let i=1;i<=n;i++){
        q+=bend/n+R(-.05,.05);const nx=px+Math.sin(q)*l/n,ny=py-Math.cos(q)*l/n
        c.beginPath();c.moveTo(px,py);c.lineTo(nx,ny);c.stroke();px=nx;py=ny
        if(k)for(const s of i===n?[-1,1,0]:[i%2?1:-1])twig(px,py,q+s*R(.45,.95),l*R(.58,.82),k-1)
        else{const s=i%2?1:-1,young=i>n-2;blade(px,py,q+s*R(.55,1.1),R(34,50),R(12,17),young?R(72,84):R(92,112),R(46,62),young?R(38,46):R(17,35),1,.3)}
      }
      if(!k)blade(px,py,q,R(40,56),R(14,20),R(70,82),58,R(42,50),1,.2)
    }
    for(const s of[-1,1,0])twig(256,506,s*R(.5,.75),s?150:215,2)
  }
  at(0,()=>spray(false));at(1,()=>spray(true))
  at(2,()=>{ // bipinnate tree-fern frond, base at the bottom
    for(let i=0;i<25;i++){
      const t=i/24,y=486-t*466,w=246*Math.pow(Math.sin(Math.PI*Math.min(1,.2+t*.8)),.8)*(1-t*.25)+8
      for(const s of[-1,1]){
        c.save();c.translate(256,y);c.scale(s,1);c.rotate(-.34-t*.5);const hue=R(84,106),lum=R(24,37)
        c.strokeStyle=hsl(hue-14,40,lum+10);c.lineWidth=2.2;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(w*.6,-4,w,9);c.stroke()
        for(let k=1;k<22;k++){const u=k/22,h=(12.5*(1-u*.78)*(1-t*.45)+1.5);for(const d of[-1,1]){c.fillStyle=hsl(hue+d*3,R(46,60),lum+R(-3,6));c.beginPath();c.ellipse(w*u+2,d*h*.6+u*u*9-4*u*(1-u)*2,h*.62,Math.min(3,w/62),d*1.2,0,7);c.fill()}}
        c.restore()
      }
    }
    c.strokeStyle='#8a7c42';c.lineWidth=6;c.beginPath();c.moveTo(256,510);c.lineTo(256,20);c.stroke()
  })
  const heart=(w,h,hue,sat,lum,veins,lobes)=>{ // stem joint at (256, lobe) pointing up
    const y0=lobes?395:440
    c.beginPath();c.moveTo(256,y0)
    for(const s of[-1,1]){c.moveTo(256,y0);c.bezierCurveTo(256+s*w*.35,y0+(lobes?120:62),256+s*w*1.06,y0+(lobes?70:30),256+s*w,y0-h*.26);c.bezierCurveTo(256+s*w*.93,y0-h*.62,256+s*w*.26,y0-h*.86,256,y0-h);c.lineTo(256,y0)}
    c.fillStyle=hsl(hue,sat,lum);c.fill();c.save();c.clip()
    for(const s of[-1,1]){const g=c.createLinearGradient(256,0,256+s*w,0);g.addColorStop(0,hsl(hue+6,sat,lum-9,.75));g.addColorStop(.5,hsl(hue-4,sat,lum+4,.5));g.addColorStop(1,hsl(hue-12,sat,lum+9,.6));c.fillStyle=g;c.fillRect(s<0?0:256,0,256,512)
      for(let i=0;i<veins;i++){const t=i/veins,a=lobes?lerp(2.5,.5,t):lerp(1.9,.6,t),y=y0-(lobes?Math.max(0,t-.3)*h*1.05:t*h*.8)
        const line=(w,k)=>{c.lineWidth=w;c.strokeStyle=k;c.beginPath();c.moveTo(256,y);c.quadraticCurveTo(256+s*w0*.55*Math.sin(a),y-w0*.5*Math.cos(a),256+s*w0*1.1*Math.sin(a*.88),y-w0*1.12*Math.cos(a*.88));c.stroke()},w0=w
        line(17,hsl(hue+12,sat,lum-14,.42));line(9,hsl(hue+6,sat,lum-9,.35));line(3.4,hsl(hue-22,sat*.75,lum+30,.9))
        for(let k=1;k<9;k++){const u=k/9,p=256+s*w*(1.1*u)*Math.sin(a*.94),q=y-w*1.05*u*Math.cos(a*.94);c.strokeStyle=hsl(hue-14,sat*.8,lum+18,.42);c.lineWidth=1.4;for(const d of[-1,1]){c.beginPath();c.moveTo(p,q);c.lineTo(p+s*24*Math.sin(a+d*.8),q-24*Math.cos(a+d*.8));c.stroke()}}}
    }
    for(let i=0;i<1100;i++){c.fillStyle=r()<.5?hsl(hue-20,60,60,.09):hsl(hue+15,60,12,.1);c.fillRect(r()*512,r()*512,1+r()*5,1+r()*4)}
    for(let i=0;i<16;i++){const g=r()*tau;c.fillStyle=hsl(hue-34,62,46,.22);c.beginPath();c.ellipse(256+Math.sin(g)*w*.97,y0-h*.42+Math.cos(g)*h*.56,R(8,30),R(6,16),g,0,7);c.fill()}
    // Fine net and a tapered midrib: taro is looked at from half a metre.
    c.globalAlpha=.2;const net=c.createPattern(leafNet(),'repeat');net.setTransform(new DOMMatrix([.62,0,0,.62,0,0]));c.fillStyle=net;c.fillRect(0,0,512,512);c.globalAlpha=1
    c.restore();c.fillStyle=hsl(hue-22,sat*.8,lum+26);c.beginPath();c.moveTo(250,y0);c.lineTo(255,y0-h*.97);c.lineTo(257,y0-h*.97);c.lineTo(262,y0);c.fill()
  }
  const pothos=()=>{heart(196,412,92,58,34,8,false);c.strokeStyle='#8a9a48';c.lineWidth=9;c.beginPath();c.moveTo(256,508);c.lineTo(256,438);c.stroke()};at(3,pothos)
  const strap=()=>{ // strap leaf of the bird's-nest fern, wavy edge
    c.beginPath();c.moveTo(243,510);for(let i=0;i<=40;i++){const t=i/40;c.lineTo(256-(16+150*Math.pow(Math.sin(Math.PI*Math.min(1,t*.86+.05)),.8))-6*Math.sin(i*1.7),510-t*500)}
    for(let i=40;i>=0;i--){const t=i/40;c.lineTo(256+(16+150*Math.pow(Math.sin(Math.PI*Math.min(1,t*.86+.05)),.8))+6*Math.sin(i*1.3),510-t*500)}
    c.closePath();c.fillStyle=hsl(88,58,38);c.fill();c.save();c.clip()
    for(let i=0;i<70;i++){const y=520-i*7.6;for(const s of[-1,1]){c.strokeStyle=hsl(90+R(-8,8),55,R(26,46),.5);c.lineWidth=3;c.beginPath();c.moveTo(256,y);c.quadraticCurveTo(256+s*90,y-16,256+s*190,y-46);c.stroke()}}
    // Close parallel veins, a paler wavy rim and a dark rib that thins out; own numbers, so the cells after it stay as they were.
    const q=random(41);for(let i=0;i<230;i++){const y=530-i*2.4+q()*2,k=q();for(const s of[-1,1]){c.strokeStyle=hsl(80+k*12,50,k<.5?50:24,.3);c.lineWidth=1.1;c.beginPath();c.moveTo(256,y);c.quadraticCurveTo(256+s*90,y-15,256+s*190,y-44+q()*4);c.stroke()}}
    for(const [w,a]of[[46,.12],[24,.16]]){c.strokeStyle=hsl(96,55,20,a);c.lineWidth=w;c.beginPath();c.moveTo(256,512);c.lineTo(256,30);c.stroke()}
    c.restore();c.fillStyle='#3b2e1c';c.beginPath();c.moveTo(250,510);c.lineTo(255,40);c.lineTo(257,40);c.lineTo(262,510);c.fill();c.fillStyle='#6b5836';c.beginPath();c.moveTo(254,510);c.lineTo(256,120);c.lineTo(257.5,510);c.fill()
  };at(4,strap)
  at(5,()=>{ // creeping fig mat seen from the front
    for(let i=0;i<9;i++){c.strokeStyle='#5a4a30';c.lineWidth=R(2,4);c.beginPath();let x=R(180,330),y=R(200,320);c.moveTo(x,y);const a=i*.7;for(let k=0;k<9;k++){x+=Math.sin(a+R(-.5,.5))*26;y+=Math.cos(a+R(-.5,.5))*26;c.lineTo(x,y)}c.stroke()}
    for(let i=0;i<560;i++){const a=r()*tau,q=Math.pow(r(),.62)*(200+46*Math.sin(a*3+1)+22*Math.sin(a*7)),y=256+Math.cos(a)*q,k=1-i/560;blade(256+Math.sin(a)*q,y,R(-1.1,1.1)+Math.PI*(r()<.7?1:0),R(26,40),R(15,21),r()<.08?60:R(78,108),R(34,50),lerp(34,15,k)+R(-4,5),.4,.25)}
  })
  const taro=()=>heart(214,360,104,46,33,9,true);at(6,taro)
  at(7,()=>{ // bougainvillea: papery bracts over sparse leaves
    for(let i=0;i<70;i++){const t=r(),a=R(-1,1)*(.25+t*.55);blade(256+Math.sin(a)*t*430,500-Math.cos(a)*t*430,a+R(-1.2,1.2),R(38,58),R(20,28),R(88,108),48,R(25,36))}
    for(let i=0;i<92;i++){const t=.16+.82*Math.sqrt(r()),a=R(-1,1)*(.22+t*.5),x=256+Math.sin(a)*t*450,y=494-Math.cos(a)*t*450,q=r()*tau,h=R(312,332),l=R(34,60);for(let k=0;k<3;k++)blade(x,y,q+k*tau/3+R(-.3,.3),R(23,36),R(17,25),h,R(66,86),l+R(-5,5),.5);c.fillStyle='#fff3c8';c.beginPath();c.arc(x,y,2.8,0,7);c.fill()}
  })
  at(8,()=>{ // white ginger lily head
    for(let i=0;i<12;i++){const a=R(-.35,.35);blade(256+a*70,500-i*24,a*2.4,R(80,110),R(38,48),R(84,96),44,R(28,38))}
    for(let i=0;i<8;i++){const x=256+R(-120,120),y=R(70,300),q=R(-.5,.5);for(const a of[-1.9,-.95,0,.95,1.9]){c.save();c.translate(x,y);c.rotate(q+a);const g=c.createLinearGradient(0,0,0,-86);g.addColorStop(0,'#e8e2a0');g.addColorStop(.35,'#fffdf0');g.addColorStop(1,'#f2f4ff');c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(34,-26,30,-78,0,-84);c.bezierCurveTo(-30,-78,-34,-26,0,0);c.fill();c.strokeStyle='rgba(150,155,170,.35)';c.lineWidth=2;c.beginPath();c.moveTo(0,-8);c.lineTo(0,-72);c.stroke();c.restore()}}
  })
  at(9,()=>{ // liana spray hanging: top of the cell is the attachment
    for(let k=0;k<5;k++){let x=256+(k-2)*34,y=4,q=(k-2)*.10;const n=17-Math.abs(k-2)*2
      for(let i=0;i<n;i++){const nx=x+Math.sin(q)*27+R(-3,3),ny=y+27;c.strokeStyle='#5c5a2e';c.lineWidth=3.2-i*.12;c.beginPath();c.moveTo(x,y);c.lineTo(nx,ny);c.stroke();x=nx;y=ny;q+=R(-.13,.13);for(const s of[-1,1])if(r()<.93)blade(x,y,Math.PI+s*R(.5,1.2),R(34,50)*(1.1-i/n*.5),R(20,29),R(74,100),R(38,52),R(20,37),1,.2)}}
  })
  at(10,()=>{ // aerial root fringe, attached at the top
    for(let i=0;i<54;i++){let x=R(60,452),y=2;const l=R(.35,1)*500,w=r()<.2?R(5,9):R(1.8,3.6);c.strokeStyle=hsl(R(24,36),R(18,32),R(24,46));let q=0
      while(y<l){const nx=x+Math.sin(q)*12,ny=y+20;c.lineWidth=w*(1-y/l*.72);c.beginPath();c.moveTo(x,y);c.lineTo(nx,ny);c.stroke();x=nx;y=ny;q=q*.8+R(-.16,.16);if(r()<.1){c.lineWidth=1.4;c.beginPath();c.moveTo(x,y);c.lineTo(x+R(-16,16),y+R(30,60));c.stroke()}}
      if(r()<.6){c.strokeStyle='#c8b184';c.lineWidth=w*.6;c.beginPath();c.moveTo(x,y);c.lineTo(x,y+7);c.stroke()}}
  })
  at(11,()=>{ // four quarters: yellow leaf, brown leaf, small daisies, seed fluff
    blade(128,240,0,220,82,48,78,54);blade(384,240,0,214,74,28,48,30)
    for(let i=0;i<9;i++){const x=R(45,211),y=R(300,440);c.strokeStyle='#5f8a35';c.lineWidth=4;c.beginPath();c.moveTo(128,508);c.quadraticCurveTo(x,470,x,y);c.stroke();for(let k=0;k<9;k++){c.save();c.translate(x,y);c.rotate(k*tau/9);c.fillStyle='#fffdf4';c.beginPath();c.ellipse(0,-17,6.5,14,0,0,7);c.fill();c.restore()}c.fillStyle='#f5b91c';c.beginPath();c.arc(x,y,8,0,7);c.fill()}
    for(let i=0;i<44;i++){const a=i/44*tau;c.strokeStyle='rgba(255,252,238,.95)';c.lineWidth=4;c.beginPath();c.moveTo(384,384);c.lineTo(384+Math.cos(a)*R(70,108),384+Math.sin(a)*R(70,108));c.stroke()}
  })
  reliefTexture=paintLeaves(cv,S,cols,cell,h=>{const was=c;c=h;k=.5;at(3,pothos);at(4,strap);at(6,taro);c=was;k=1})
  // Premultiplied storage keeps mip edges free of dark fringes; the shader divides and decodes.
  const t=new T.CanvasTexture(cv);t.colorSpace=T.NoColorSpace;t.premultiplyAlpha=true;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=8;return t
}
export const atlas=()=>atlasTexture||=drawAtlas()
export const leafRelief=()=>(atlas(),reliefTexture)
// Middle of the white strip beside the twig bark: plain colours come from the tint alone.
export const white=[1-26/(S*cols),.5/rows]
export const cellUV=(i,u,v)=>[(i%cols+.008+(i===cell.oneTwig?.86:.984)*u)/cols,1-((i/cols|0)+.008+.984*(1-v))/rows]

// ---------------------------------------------------------------- foliage material
// Weight: whole part = number of the leaf (its own rhythm), fraction = flexibility in metres. It grows from nothing at the
// root of a leaf to its tip, so every leaf turns about its own root.
// force: strength of the wind, a constant of the year, because both years are in memory at once. In a crown the twigs hardly
// move and mostly the outer part of each leaf stirs.
// Leaves of trees stir twice over: the bough they sit on gives way to the gust, and every leaf turns about its own stem in its own
// time, more so in the gust. On the light forms further away, where one card carries many leaves, a small wave runs through the card.
// w: flexibility, own: number of the leaf. Up to two or three centimetres at the tips; the plants on the ground hardly get any of it.
export const stir=(p,a,force,crown)=>{
  const w=fract(a),own=floor(a.add(.001)),t=seconds,g=gustAt(p).toVar(),row=uv().y.mul(6).sub(2),single=step(0,row).mul(step(row,1)),tip=fract(row),loose=smoothstep(.002,.02,w)
  const q=p.x.mul(5).add(p.z.mul(3)).add(p.y.mul(4)),f1=sin(t.mul(own.mul(.07).add(3.9)).add(own.mul(2.4)).add(q)),f2=sin(t.mul(own.mul(.05).add(6.3)).add(own.mul(4.1)).sub(q.mul(1.7)))
  const leaf=mix(loose.mul(crown?.55:.2),tip.mul(tip),single).mul(f1.mul(.72).add(f2.mul(.28))).mul(g.mul(1.15).add(.2)).mul(crown?.026:.017)
  const flutter=normalLocal.mul(leaf).add(vec3(windDir[1],0,-windDir[0]).mul(leaf.mul(.45)))
  if(!crown)return flutter.mul(place.tea?1:p.y.sub(2).mul(.5).clamp(0,2).add(1)).mul(force) // vines on the fronts of houses hang free
  const slow=sin(t.mul(1.25).add(p.x.mul(.55)).add(p.y.mul(.4)).add(p.z.mul(.45))),cross=sin(t.mul(.9).add(p.x.mul(.4)).sub(p.z.mul(.5)).add(1.7)),lean=g.mul(slow.mul(.55).add(.6))
  return flutter.add(vec3(lean.mul(windDir[0]).sub(cross.mul(g).mul(.3)),lean.mul(-.2),lean.mul(windDir[1]).add(cross.mul(g).mul(.4))).mul(loose).mul(place.id==='tea'?float(.058):p.y.mul(.25).clamp(0,3.2).add(1).mul(.042))).mul(force)
}
export const sway=(p,a,force,crown=false)=>{const w=fract(a);return swing(p,crown?w.sub(.01).max(0).mul(1.2):w,a.sub(w),float(force)).add(partLeaves(p,w))}
const swing=Fn(([p,w,id,force])=>{
  const g=gustAt(p).mul(force).toVar(),t=seconds,k=id.mul(1.7)
  const slow=sin(t.mul(.95).add(k).add(p.x.mul(1.1)).add(p.z.mul(.9))),quick=sin(t.mul(2.3).add(k.mul(2.3)).add(p.x.mul(1.7)).add(p.z.mul(1.3)))
  const lean=g.mul(slow.mul(.3).add(.85)),cross=slow.mul(.35).add(quick.mul(.12)).mul(g.add(.075))
  return vec3(lean.mul(windDir[0]).sub(cross.mul(windDir[1])),quick.mul(.16).mul(g).sub(lean.mul(.22)),lean.mul(windDir[1]).add(cross.mul(windDir[0]))).mul(w)
})
const breath=wet=>wet?.36:.45 // 2026 is wet and stands between houses
const leafThrough=()=>pow(clamp(diffuseColor.rgb,0,1),vec3(.78)).mul(vec3(.92,1.14,.4)) // light that went through a leaf comes out yellower
// What the colour stage finds out about a leaf, for the stages after it: tilt of the surface, roughness, light let through, shine.
const leafTilt=property('vec3','leafTilt'),leafRough=property('float','leafRough'),leafThin=property('float','leafThin'),leafGloss=property('float','leafGloss')
class LeafLight extends T.PhysicalLightingModel{
  constructor(wet){super();this.wet=wet}
    // Skylight also passes through thin leaves, so shaded foliage keeps its colour.
  indirect(b){
    super.indirect(b);const {irradiance,reflectedLight}=b.context
    reflectedLight.indirectDiffuse.addAssign(irradiance.mul(leafThrough()).mul(leafThin).mul(this.wet?.03:.11))
  }
  direct(o,b){
    const spec=o.reflectedLight.directSpecular,before=spec.toVar()
    super.direct(o,b)
    spec.assign(mix(before,spec,leafGloss))
    const back=max(0,dot(normalView,o.lightDirection).negate().add(.3)).div(1.3),toward=max(0,dot(positionViewDirection,o.lightDirection).negate())
    // Diffuse transport plus a forward lobe that makes leaves glow against the sun; veins stay dark in it.
    o.reflectedLight.directDiffuse.addAssign(o.lightColor.mul(leafThrough()).mul(leafThin).mul(back.mul(.5).add(pow(toward,6).mul(.5))).mul(1/Math.PI))
  }
}
// Gradients of u and v over the surface, in view space and per metre.
const slopes=q=>{
  const a=dFdx(positionView).toVar(),b=dFdy(positionView).toVar(),s=dFdx(q).toVar(),t=dFdy(q).toVar(),n=cross(a,b).toVar(),k=max(dot(n,n),1e-20),A=cross(b,n).toVar(),B=cross(n,a).toVar()
  return[A.mul(s.x).add(B.mul(t.x)).div(k).toVar(),A.mul(s.y).add(B.mul(t.y)).div(k).toVar()]
}
const lod=(u,size=vec2(S*cols,S*rows))=>{const s=u.mul(size),a=dFdx(s),b=dFdy(s);return max(0,log2(max(dot(a,a),dot(b,b))).mul(.5))}
// `tint` vertex attribute: rgb multiplier, a = sway weight in metres. `away` (optional, per instance): canopy normal.
// Near the eye a second map adds veins, blisters, wax and dull spots. It fades with the size of its texels on screen, before they
// could sparkle. detail:false leaves it out, for plants that are never near.
export function leafMaterial(ctx,{canopy=false,light=null,wet=false,atlasMap=true,detail=atlasMap}={}){
  const m=new T.MeshStandardNodeMaterial({side:T.DoubleSide,roughness:wet?.34:.7,metalness:0})
  const tint=attribute('tint','vec4'),q=uv(),t=texture(atlas(),q),far=wet?.34:.7
  const base=atlasMap?pow(clamp(t.rgb.div(max(t.a,.02)),0,1),vec3(2.2)):vec3(1)
  const raw=base.mul(varying(tint.rgb))
  // Real leaves are olive rather than pure green; their undersides are paler and duller.
  const olive=vec3(raw.r.add(raw.g.mul(.05)),raw.g.mul(.88),raw.b.add(raw.g.mul(.04))),grey=dot(olive,vec3(.3,.6,.1)),under=faceDirection.mul(-.5).add(.5)
  const col=mix(olive,vec3(grey).mul(vec3(1.12,1.2,.9)),under.mul(.35)).mul(wet?vec3(.34,.43,.46):vec3(1))
  m.colorNode=Fn(()=>{
    leafTilt.assign(vec3(0));leafRough.assign(far);leafThin.assign(1);leafGloss.assign(wet?1:.3)
    if(!atlasMap)return vec4(col,1)
    // Small mips lose thin tips; the more so where a cell holds many small leaves.
    const L=lod(q).toVar(),a=t.a.mul(L.mul(q.y.lessThan(.5).select(.03,.22)).add(1)),c=col.toVar()
    if(detail){
      const near=smoothstep(3.1,1.3,L).mul(q.x.greaterThan(1-52/(S*cols)).and(q.y.lessThan(1/rows)).select(0,1)).toVar(),[U,V]=slopes(q),leafNo=varying(floor(tint.a.add(.01)))
      If(near.greaterThan(.004),()=>{
        const g=texture(leafRelief(),q).level(max(L.sub(1),0)).toVar(),back=under,lu=length(U).max(1e-6),s=g.xy.sub(.502).mul(2)
        // Each leaf of a plant has its own pale and dull patches, though all share one drawing.
        const own=texture(noiseA,q.mul(vec2(.9,1.35)).add(leafNo.add(.5).mul(vec2(.377,.619)))).level(max(L.sub(1),0)).toVar(),patch=smoothstep(.5,.72,own.r.mul(.6).add(own.b.mul(.4)))
        leafTilt.assign(U.mul(s.x).add(V.mul(s.y)).div(lu).mul(faceDirection).mul(near.mul(wet?.8:.95)))
        leafThin.assign(mix(1,g.a.mul(2),near))
        c.mulAssign(mix(vec3(1),mix(vec3(.93,.95,.95),vec3(1.16,1.06,.86),patch),near.mul(.8)))
        const dull=g.b.sub(.5)
        if(wet){
          // A film of water fills the hollows; dry, matt islands stay between.
          const film=smoothstep(.34,.6,own.b.mul(.75).add(own.g.mul(.1)).add(s.y.mul(.1)))
          leafRough.assign(mix(far,clamp(mix(.5,.19,film).add(dull.mul(.35)).add(back.mul(.12)),.12,.8),near))
          c.mulAssign(mix(1,mix(1.12,.9,film),near))
        }else{leafRough.assign(mix(far,clamp(dull.mul(.7).add(.52).add(patch.mul(.1)).add(back.mul(.22)),.3,.95),near));leafGloss.assign(mix(.3,back.oneMinus().mul(.34).add(.3),near))}
        // A few still drops, two or three millimetres wide on any leaf, drawn from numbers alone.
        if(wet&&!stage.weak){
          const n=vec2(8*cols,13*rows),h=q.mul(n),id=floor(h),k=fract(sin(dot(id.add(leafNo.mul(17.3)),vec2(127.1,311.7))).mul(43758.5453)).toVar(),k2=fract(k.mul(91.7)).toVar(),d=fract(h).sub(vec2(k2,fract(k.mul(37.3))).mul(.4).add(.3)).div(n)
          const du=U.div(dot(U,U).max(1e-9)),dv=V.div(dot(V,V).max(1e-9)),w=du.mul(d.x).add(dv.mul(d.y)).toVar(),room=min(length(du).div(n.x),length(dv).div(n.y)).mul(.3),rad=min(k2.mul(.0011).add(.0007),room).toVar(),e=length(w).div(rad).toVar(),px=length(dFdx(positionView)).add(length(dFdy(positionView))).mul(.5)
          const drop=smoothstep(1,.82,e).mul(k.step(.42).oneMinus().oneMinus()).mul(smoothstep(.55,.25,px.div(rad))).mul(back.oneMinus()).mul(near).toVar()
          leafTilt.assign(mix(leafTilt,w.div(rad).mul(-1.25),drop));leafRough.assign(mix(leafRough,.07,drop));c.mulAssign(mix(1,e.mul(.5).add(.55),drop))
        }
      })
    }
    return vec4(c,a)
  })()
  m.roughnessNode=leafRough
  if(atlasMap)m.alphaTest=.45
  m.positionNode=positionLocal.add(sway(positionLocal,tint.a,breath(wet),canopy)).add(stir(positionLocal,tint.a,wet?.8:1,canopy))
  const tilted=n=>n.sub(leafTilt).normalize()
  if(canopy){
    const away=varying(transformNormalToView(attribute('away','vec3')))
    m.normalNode=tilted(normalView2().add(away.mul(.85)).normalize())
  }else if(detail)m.normalNode=tilted(normalView2())
  m.setupLightingModel=()=>new LeafLight(wet)
  m.userData.foliage=true
  if(light)light(m)
  return m
}
const normalView2=()=>varying(transformNormalToView(normalLocal)).normalize().mul(faceDirection)

// ---------------------------------------------------------------- bark
export const barkGrain=()=>noiseA // plain tiling noise for others
const dark=[[.125,.108,.088],[.05,.036,.026],[.030,.020,.013],[.115,.092,.052]],pale=[[.43,.39,.325],[.43,.35,.26],[.31,.225,.14],[.32,.275,.18]]
// Wood `tint`: r occlusion, g moss amount, b tone 0...99, a sway. kind: 'banyan', 'camphor', 'fern' (trunk of a tree fern), 'twig'.
// Several kinds in one mesh: add the number of the kind (barks) to the tone.
export function barkMaterial(ctx,{light=null,wet=false,sways=false,kind='banyan'}={}){
  const m=new T.MeshStandardNodeMaterial({roughness:.86}),a=attribute('tint','vec4'),q=uv(),p=positionWorld
  const code=a.b.add(barks[kind]??0),k=clamp(floor(code.add(.002)),0,3).toVar(),lift=code.sub(k),layer=int(k.add(.5))
  // Streaks run down in the rain of 2026; moss and lichen grow in patches.
  const n=texture(noiseA,wet?vec2(p.x.add(p.z.mul(.7)).mul(1.35),p.z.sub(p.x.mul(.6)).mul(1.35).add(p.y.mul(.16))):vec2(p.x.add(p.y.mul(.31)),p.z.sub(p.y.mul(.43))).mul(.47)).toVar()
  // The same tile laid twice with a shift that keeps the scars of the tree fern in line; patches of noise choose, so nothing repeats.
  const map=o=>texture(barkMaps(),q.add(o)).depth(layer),s=Fn(()=>{
    const s=mix(map(vec2(0)),map(vec2(.4,.2)),smoothstep(.44,.56,texture(noiseA,p.xz.add(p.y.mul(vec2(.23,-.37))).mul(.9)).b)).toVar(),near=smoothstep(1.6,.5,length(positionView))
    // Within arm's reach a fine grain takes over where the map runs out of detail.
    if(!stage.weak)If(near.greaterThan(.004),()=>{const f=texture(noiseB,q.mul(vec2(3,2))).level(lod(q.mul(vec2(3,2)),512));s.addAssign(vec4(f.rg.sub(.5).mul(.34),f.b.sub(.5).mul(.3),0).mul(near))})
    return s
  })().toVar()
  const pick=l=>{const v=l.map(c=>vec3(...c));return mix(mix(v[0],v[1],k.min(1)),mix(v[2],v[3],k.sub(2).max(0)),k.sub(1).clamp(0,1))}
  const tone=mix(pick(dark),pick(pale),s.b).mul(n.r.mul(.7).add(.65)).mul(lift.mul(.8).add(.6))
  const g=normalWorldGeometry,soak=smoothstep(.85,.24,p.y),wood=k.greaterThan(2.5).select(.35,1)
  let col=tone,rough=s.a
  if(wet){
    const run=smoothstep(.47,.66,n.r.mul(.65).add(n.b.mul(.35)).add(g.y.mul(.18))).mul(wood).toVar()
    col=tone.mul(mix(1.02,.5,run));rough=mix(s.a.mul(.5).add(.28),.26,run)
  }else{
    // Moss on top and on the side away from the sun, in the hollows first; crusts of lichen on the drier, brighter side.
    const damp=g.y.mul(.5).sub(g.x.mul(sunVector.x).add(g.z.mul(sunVector.z)).mul(.24)).add(.22)
    const moss=smoothstep(.62,.86,n.r.mul(.5).add(n.b.mul(.22)).add(damp.mul(.42)).add(a.g.mul(.5)).add(s.b.mul(-.16)).add(.13)).mul(clamp(a.g.mul(1.6).add(.25),0,1)).mul(wood).toVar()
    const crust=smoothstep(.6,.67,n.b.mul(.72).add(s.b.mul(.16)).add(n.g.mul(.12)).sub(damp.mul(.12))).mul(moss.oneMinus()).mul(wood).mul(.5)
    const green=mix(vec3(.035,.055,.014),vec3(.17,.215,.05),clamp(s.b.mul(.6).add(n.b.mul(.75)).sub(.2),0,1))
    col=mix(mix(tone,vec3(.36,.39,.31).mul(n.b.mul(.8).add(.45)),crust),green,moss);rough=mix(s.a.mul(.4).add(.62),.95,moss)
  }
  m.colorNode=col.mul(a.r).mul(soak.mul(.5).oneMinus())
  m.roughnessNode=mix(rough,.38,soak)
  m.normalNode=Fn(()=>{const [U,V]=slopes(q),e=s.xy.sub(.502).mul(2);return normalView2().sub(U.mul(e.x).add(V.mul(e.y)).div(length(U).max(1e-6)).mul(1.15)).normalize()})()
  if(sways)m.positionNode=positionLocal.add(sway(positionLocal,a.a,breath(wet)))
  m.userData.bark=true
  if(light)light(m)
  return m
}

// ---------------------------------------------------------------- growable mesh with tube, card and strip primitives
export class Mesher{
  constructor(){this.leaves=0;this.p=[];this.n=[];this.u=[];this.t=[];this.i=[]}
  get count(){return this.p.length/3}
  v(x,y,z,nx,ny,nz,u,v,r,g,b,a){this.p.push(x,y,z);this.n.push(nx,ny,nz);this.u.push(u,v);this.t.push(r,g,b,a);return this.p.length/3-1}
  // path: [[x,y,z,radius],...]; tint(t,angle,point)->[ao,moss,tone,sway]
  tube(path,sides,tint,{flute=.14,phase=0,cap=false,uw=1,solid=false}={}){
    const m=path.length;let nx=1,ny=0,nz=0,d=0,V=phase;const o=this.count,L=Math.max(1,Math.round(tau*path[0][3]/.5*uw))
    for(let j=0;j<m;j++){
      const a=path[Math.max(0,j-1)],b=path[Math.min(m-1,j+1)],q=path[j];let tx=b[0]-a[0],ty=b[1]-a[1],tz=b[2]-a[2];const l=Math.hypot(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l
      if(j===0&&Math.abs(tx)>.8){nx=0;nz=1}
      let k=nx*tx+ny*ty+nz*tz;nx-=k*tx;ny-=k*ty;nz-=k*tz;k=Math.hypot(nx,ny,nz)||1;nx/=k;ny/=k;nz/=k
      const bx=ty*nz-tz*ny,by=tz*nx-tx*nz,bz=tx*ny-ty*nx
      // Bark keeps its proportions along a taper: a tile is as long as it is wide around the wood.
      if(j){const h=Math.hypot(q[0]-path[j-1][0],q[1]-path[j-1][1],q[2]-path[j-1][2]);d+=h;V+=h*L/Math.max(.16,Math.PI*(q[3]+path[j-1][3]))}
      for(let s=0;s<=sides;s++){
        const w=s/sides*tau,f=flute*(Math.sin(w*3+phase+d*.7)*.6+Math.sin(w*5-phase*2+d*.4)*.4),R=q[3]*(1+f),ca=Math.cos(w),sa=Math.sin(w),e=-flute*(Math.cos(w*3+phase+d*.7)*1.8+Math.cos(w*5-phase*2+d*.4)*2)*.7
        let ox=nx*ca+bx*sa,oy=ny*ca+by*sa,oz=nz*ca+bz*sa;const vx=q[0]+ox*R,vy=q[1]+oy*R,vz=q[2]+oz*R
        ox+=e*(bx*ca-nx*sa);oy+=e*(by*ca-ny*sa);oz+=e*(bz*ca-nz*sa);const g=Math.hypot(ox,oy,oz)
        const c=tint(j/(m-1),w,vx,vy,vz);this.v(vx,vy,vz,ox/g,oy/g,oz/g,solid?white[0]:s/sides*L,solid?white[1]:V,c[0],c[1],c[2],c[3])
        if(j&&s){const A=o+(j-1)*(sides+1)+s-1,B=A+sides+1;this.i.push(A,A+1,B,A+1,B+1,B)}
      }
    }
    if(cap){const e=this.count-sides-1,q=path[m-1],c=this.v(q[0],q[1],q[2],0,1,0,0,0,.8,0,.5,0);for(let s=0;s<sides;s++)this.i.push(e+s,e+s+1,c)}
  }
  // Leaf strip from a point along yaw/pitch, curving down. cellId picks the atlas cell; fold lifts the edges.
  leaf(x,y,z,yaw,pitch,len,wid,{bend=.6,fold=.12,roll=0,seg=3,cross=2,id=0,rgb=[1,1,1],s0=0,s1=.03,ao=.55,flip=false,quarter=-1,ruffle=0}={}){
    const cy=Math.cos(yaw),sy=Math.sin(yaw),o=this.count,own=this.leaves++%8;let px=x,py=y,pz=z,q=pitch
    for(let j=0;j<=seg;j++){
      const t=j/seg;if(j){const h=len/seg;px+=Math.cos(q)*cy*h;py+=Math.sin(q)*h;pz+=Math.cos(q)*sy*h;q-=bend/seg}
      const fx=Math.cos(q)*cy,fy=Math.sin(q),fz=Math.cos(q)*sy,ux=-Math.sin(q)*cy,uy=Math.cos(q),uz=-Math.sin(q)*sy
      const cr=Math.cos(roll),sr=Math.sin(roll),rx=-sy*cr+ux*sr,ry=uy*sr,rz=cy*cr+uz*sr,vx=ux*cr+sy*sr,vy=uy*cr,vz=uz*cr-cy*sr
      for(let k=0;k<=cross;k++){
        const e=k/cross*2-1,l=Math.abs(e)*fold*wid+(ruffle?e*e*Math.sin(t*9+e*2.3+roll*7)*ruffle*wid:0),w=e*wid*.5,n=e*fold*1.6,sh=lerp(ao,1.08,t)
        let U=k/cross,V=flip?1-t:t;if(quarter>=0){U=(U*.94+.03+quarter%2)/2;V=(V*.94+.03+(quarter<2?1:0))/2}
        const c=cellUV(id,U,V);let a=vx-rx*n,b=vy-ry*n,d=vz-rz*n;const g=Math.hypot(a,b,d)
        this.v(px+rx*w+vx*l,py+ry*w+vy*l,pz+rz*w+vz*l,a/g,b/g,d/g,c[0],c[1],rgb[0]*sh,rgb[1]*sh,rgb[2]*sh,own+lerp(s0,s1,t*t))
        if(j&&k){const A=o+(j-1)*(cross+1)+k-1,B=A+cross+1;this.i.push(A,A+1,B,A+1,B+1,B)}
      }
    }
    return[px,py,pz]
  }
  geometry(){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(this.p),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(this.n),3))
    g.setAttribute('uv',new T.BufferAttribute(new Float32Array(this.u),2));g.setAttribute('tint',new T.BufferAttribute(new Float32Array(this.t),4));g.setIndex(new T.BufferAttribute(new Uint32Array(this.i),1));return g
  }
}
// Many copies of one geometry. items: {m:Matrix4, c:[r,g,b], a:[x,y,z] canopy normal}
export function scatter(scene,geo,mat,items,{cast=true,receive=true,reflect=true,name=''}={}){
  if(!items.length)return null
  const g=new T.BufferGeometry();g.index=geo.index;for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k])
  if(items[0].a){const w=new Float32Array(items.length*3);items.forEach((q,i)=>w.set(q.a,i*3));g.setAttribute('away',new T.InstancedBufferAttribute(w,3))}
  const m=new T.InstancedMesh(g,mat,items.length),col=new Float32Array(items.length*3)
  items.forEach((q,i)=>{m.setMatrixAt(i,q.m);col.set(q.c||[1,1,1],i*3)});m.instanceColor=new T.InstancedBufferAttribute(col,3)
  m.castShadow=cast;m.receiveShadow=receive;m.userData.noReflect=!reflect;m.name=name;m.matrixAutoUpdate=false;m.computeBoundingSphere();m.boundingSphere.radius+=.3;scene.add(m);if(tally)tally.push([name,items.length,geo.index.count/3|0,(geo.index.count/3*items.length/1e3|0)+'k',cast?'C':'',reflect?'R':'']);return m
}
export const tally=location.search.includes('natdebug')?[]:null

// Distance thinning: every plant has its own reach; far ones drop out of the instance buffer one by one.
export function thinning(ctx,meshes){
  const list=meshes.map(({m,near,far},s)=>{const n=m.count,all=m.instanceMatrix.array.slice(),col=m.instanceColor.array.slice(),reach=new Float32Array(n);for(let i=0;i<n;i++){const h=hash(i*1.37+s*9.1);reach[i]=lerp(near,far,h*h)}
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.instanceColor.setUsage(T.DynamicDrawUsage);return{m,n,all,col,reach}})
  let px=1e9,pz=1e9
  ctx.update(()=>{
    const {x,z}=ctx.camera.position;if(Math.hypot(x-px,z-pz)<.7)return;px=x;pz=z
    for(const {m,n,all,col,reach} of list){
      const a=m.instanceMatrix.array,c=m.instanceColor.array;let k=0
      for(let i=0;i<n;i++){const o=i*16,d=Math.hypot(all[o+12]-x,all[o+14]-z),r=reach[i];if(d>r)continue
        const s=Math.min(1,(r-d)/3+.05),q=k*16;for(let j=0;j<16;j++)a[q+j]=j<12?all[o+j]*s:all[o+j];c[k*3]=col[i*3];c[k*3+1]=col[i*3+1];c[k*3+2]=col[i*3+2];k++}
      m.count=k;m.visible=k>0;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
    }
  })
}
