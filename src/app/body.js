// The walker's own body as the camera feels it: the head is a small mass on a damped spring above the feet. Steps carry it, a wall stops it,
// a kicked thing passes its impulse on, and it swings out within half a second. Only place and tilt of the camera change;
// the picture itself is never bent. Position and numbers only, no DOM, so that body-test.js can drive it.
const {exp,sin,cos,PI,min,max,abs,hypot,sqrt,sign}=Math
const damp=(a,b,k,dt)=>b+(a-b)*exp(-k*dt)
const soft=(v,top)=>top*Math.tanh(v/top) // never beyond `top`, without a corner
export function createBody(){
  const W=15,Z=.34                       // rad/s and damping: two or three visible swings
  const s={f:0,r:0,u:0,p:0,q:0},v={f:0,r:0,u:0,p:0,q:0} // forward, right, up in metres; pitch, roll in radians
  let press=0,leanF=0,leanR=0,lastF=0,lastR=0,weight=0
  const out={f:0,r:0,u:0,pitch:0,roll:0,jolt:0}
  // A blow: change of speed (m/s) in the direction the head is thrown, forward and to the right.
  function blow(f,r){
    const n=hypot(f,r);if(!(n>.02))return
    v.f+=f*.26;v.r+=r*.24;v.u-=n*.09;v.p-=f*.21;v.q-=r*.24;out.jolt=max(out.jolt,min(1,n/3))
  }
  const spring=(k,dt)=>{ // exact step, the same at any frame rate
    const wd=W*sqrt(1-Z*Z),e=exp(-Z*W*dt),c=cos(wd*dt),n=sin(wd*dt),x=s[k],y=v[k],b=(y+Z*W*x)/wd
    s[k]=e*(x*c+b*n);v[k]=e*(y*c-(Z*W*y+W*W*x)/wd*n)
  }
  // m: mover (vx, vz, lostX, lostZ: speed the walls took this frame), knock: {x,z} impulse in Ns from loose things, yaw, phase of the
  // steps (whole numbers are footfalls), fast 0..1 from walk to run, pace 0..1 of walking speed, gain: 0 off .. 1.
  out.update=(dt,m,knock,yaw,phase,fast,pace,gain)=>{
    out.jolt=0;if(!(dt>0))return out
    const S=sin(yaw),C=cos(yaw),ahead=(x,z)=>-x*S-z*C,right=(x,z)=>x*C-z*S
    // Walls: only the arrival counts, not the leaning that follows.
    const lx=m.lostX||0,lz=m.lostZ||0,lost=hypot(lx,lz),hit=lost-press;press=max(lost,press*exp(-dt*2.2))
    if(hit>.25)blow(ahead(lx,lz)/lost*hit,right(lx,lz)/lost*hit)
    // Loose things: heavy ones stop the foot, light ones are only felt. The root keeps a tin noticeable and a crate bearable.
    const j=knock?hypot(knock.x,knock.z):0
    if(j>.05){const k=min(1.5,.2*sqrt(j))/j;blow(-ahead(knock.x,knock.z)*k,-right(knock.x,knock.z)*k)}
    // Gathering speed leans the body into it, stopping lets it swing back; sidesteps tilt it a little.
    const F=ahead(m.vx,m.vz),R=right(m.vx,m.vz);leanF=damp(leanF,soft((F-lastF)/dt,9),7,dt);leanR=damp(leanR,soft((R-lastR)/dt,9),7,dt);lastF=F;lastR=R
    for(const k in s)spring(k,dt)
    weight=damp(weight,min(1,pace),8,dt)
    const w=weight*gain,a=2*PI*(phase-.1),step=max(0,1-(phase-Math.floor(phase))*5)**2 // the heel strikes
    out.f=soft(s.f,.07)*gain
    out.r=soft(s.r,.05)*gain+w*(.014+.008*fast)*sin(PI*phase)
    out.u=soft(s.u,.05)*gain-w*(.021+.024*fast)*cos(a)-w*(.002+.005*fast)*step
    out.pitch=soft(s.p,.05)*gain-w*(.0022+.0034*fast)*cos(a+.9)-leanF*.0011*gain
    out.roll=soft(s.q,.05)*gain-w*(.0042+.0062*fast)*sin(PI*phase+.35)-leanR*.0021*gain
    return out
  }
  out.reset=()=>{for(const k in s)s[k]=v[k]=0;press=leanF=leanR=lastF=lastR=weight=0;out.f=out.r=out.u=out.pitch=out.roll=0}
  return out
}
