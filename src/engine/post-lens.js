// OWNER: engine agent. Depth of field for photo mode, from shared.lens={focus:metres,blur:0..1}. Nothing is allocated or
// drawn before a lens is first used. A thin lens: the blur circle grows with |1/focus - 1/distance|, so far things reach a
// limit and near things keep growing. A round aperture is gathered in a golden-angle spiral, denser inside for the small circles, then its gaps are closed.
import * as T from 'three/webgpu'
import {Fn,Loop,abs,clamp,cos,float,max,min,mix,screenUV,sin,smoothstep,texture,uniform,vec2,vec3,vec4} from 'three/tsl'
const TAPS=88,WIDEST=.026 // largest circle, as a share of the picture height
export function createLens({quad,pass,zAt}){
  const rt=()=>new T.RenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false}),wide=rt(),out=rt(),src=texture(wide.texture),mid=texture(wide.texture)
  const focus=uniform(3),power=uniform(0),shape=uniform(new T.Vector2(1,1)),L0=float(0)
  const circle=z=>clamp(abs(float(1).div(focus).sub(float(1).div(z))).mul(power),0,WIDEST)
  const gather=quad(Fn(()=>{
    const u=screenUV,z0=zAt(u).toVar(),r0=circle(z0).toVar(),sum=src.sample(u).level(L0).rgb.toVar(),n=float(.02).toVar()
    sum.mulAssign(.02)
    Loop(TAPS,({i})=>{
      const k=float(i).add(.5).div(TAPS),a=float(i).mul(2.39996),d=k.mul(WIDEST).toVar(),area=k.mul(2),q=clamp(u.add(vec2(cos(a),sin(a)).mul(d).mul(shape)),vec2(.001),vec2(.999)).toVar(),z=zAt(q).toVar(),r=circle(z).toVar()
      // Something behind may not spill over a sharper thing in front of it.
      r.assign(z.greaterThan(z0.mul(1.02)).select(min(r,r0.mul(1.6)),r))
      const w=smoothstep(d.sub(.0016),d.add(.0016),r)
      sum.addAssign(mix(sum.div(n),min(src.sample(q).level(L0).rgb,vec3(24)),w).mul(area));n.addAssign(area)
    })
    return vec4(sum.div(n),r0)
  })())
  const fill=quad(Fn(()=>{
    const u=screenUV,c=mid.sample(u).level(L0).toVar(),sum=c.rgb.toVar(),n=float(1).toVar(),s=c.a.mul(.17)
    for(let i=0;i<8;i++){const t=mid.sample(u.add(vec2(Math.cos(i*Math.PI/4+.3),Math.sin(i*Math.PI/4+.3)).mul(s).mul(shape))).level(L0),w=smoothstep(.3,.8,min(t.a,c.a).div(max(max(t.a,c.a),1e-5)));sum.addAssign(t.rgb.mul(w));n.addAssign(w)}
    return vec4(sum.div(n),1)
  })())
  return(from,lens)=>{
    if(wide.width!==from.width||wide.height!==from.height)for(const t of[wide,out])t.setSize(from.width,from.height)
    focus.value=Math.max(.15,lens.focus);power.value=Math.min(1,lens.blur)*.075;shape.value.set(from.height/from.width,1)
    src.value=from.texture;mid.value=wide.texture;pass(gather,wide,'lens');pass(fill,out,'lens');return out
  }
}
