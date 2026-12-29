// OWNER: engine agent. Weak GPUs draw fewer pixels than they show. This enlarges the finished picture along its edges
// instead of blurring across them (the idea of AMD FSR 1, EASU and RCAS in one pass, written from scratch in TSL).
import {Fn,If,abs,clamp,dot,float,floor,fract,max,min,mix,screenUV,select,sqrt,vec2,vec3,vec4} from 'three/tsl'
// `tex` holds display values 0..1, `size` its size in pixels, `finish` runs on the result (grain).
export const upscale=(tex,size,finish)=>Fn(()=>{
  const at=screenUV.mul(size).sub(.5),base=floor(at).add(.5).toVar(),f=fract(at).toVar(),tap={}
  // Twelve texels around the point: a 4 x 4 block without its corners.
  const T=(x,y)=>{const k=x+','+y;if(!tap[k]){const c=tex.sample(base.add(vec2(x,y)).div(size)).level(float(0)).rgb.toVar();tap[k]={x,y,c,l:dot(c,vec3(.3,.6,.1)).toVar()}}return tap[k]}
  const near=[T(0,0).c,T(1,0).c,T(0,1).c,T(1,1).c],lo=min(min(near[0],near[1]),min(near[2],near[3])).toVar(),hi=max(max(near[0],near[1]),max(near[2],near[3])).toVar()
  const c=mix(mix(near[0],near[1],f.x),mix(near[2],near[3],f.x),f.y).toVar(),range=hi.sub(lo).toVar()
  // Where the nearest four agree (sky, walls, wet road) there is no edge to follow.
  If(max(max(range.r,range.g),range.b).greaterThan(.03),()=>{
  for(let y=-1;y<3;y++)for(let x=-1;x<3;x++)if((x===0||x===1)||(y===0||y===1))T(x,y)
  const dir=vec2(0).toVar(),len=float(0).toVar()
  // Edge direction and strength at the four nearest texels, weighted by nearness.
  for(const [x,y] of[[0,0],[1,0],[0,1],[1,1]]){
    const w=(x?f.x:f.x.oneMinus()).mul(y?f.y:f.y.oneMinus()),c=T(x,y).l,side=(a,b)=>{const d=b.sub(a).toVar();return[d,clamp(abs(d).div(max(max(abs(b.sub(c)),abs(c.sub(a))),1e-4)),0,1)]}
    const [dx,lx]=side(T(x-1,y).l,T(x+1,y).l),[dy,ly]=side(T(x,y-1).l,T(x,y+1).l)
    dir.addAssign(vec2(dx,dy).mul(w));len.addAssign(lx.mul(lx).add(ly.mul(ly)).mul(w))
  }
  const d2=dot(dir,dir).toVar(),n=select(d2.lessThan(1e-6),vec2(1,0),dir.div(sqrt(max(d2,1e-9)))).toVar(),k=len.mul(.5).mul(len.mul(.5)).toVar()
  // Long and narrow along a clear edge, round elsewhere.
  const reach=float(1).div(max(abs(n.x),abs(n.y))),sx=reach.sub(1).mul(k).add(1),sy=k.mul(-.5).add(1),lobe=k.mul(-.29).add(.5).toVar(),end=float(1).div(lobe).toVar()
  const sum=vec3(0).toVar(),total=float(0).toVar(),around=vec3(0).toVar()
  for(const {x,y,c} of Object.values(tap)){
    const o=vec2(x,y).sub(f),v=vec2(dot(o,n).mul(sx),dot(o,vec2(n.y.negate(),n.x)).mul(sy)),r=min(dot(v,v),end).toVar(),a=r.mul(.4).sub(1),b=lobe.mul(r).sub(1),w=a.mul(a).mul(25/16).sub(9/16).mul(b.mul(b)).toVar()
    sum.addAssign(c.mul(w));total.addAssign(w);around.addAssign(c)
  }
  c.assign(clamp(sum.div(total),lo,hi))
  // Sharpening may not leave the range of the neighbours by more than a trace, so no edge grows a halo.
  c.assign(clamp(c.add(clamp(c.sub(around.div(12)).mul(.3),vec3(-.07),vec3(.07))),max(lo.sub(.025),0),min(hi.add(.025),1)))
  })
  return vec4(finish(c),1)
})()
