// "Look at it and use it". ctx.use(item) registers:
//   {id, x,y,z, r:.28 (size), reach:2, label:'推開窗' | ()=>text, act(){}, when:()=>bool, zone:[x0,z0,x1,z1,y]}
// An item with `zone` is offered while standing there, whatever the view direction; looked-at items win over zones.
const {hypot,acos,atan2,min,max,abs}=Math
// Does the segment a->b pass through a box [x0,y0,z0,x1,y1,z1]?
function crosses(a,b,s){
  let t0=0,t1=1
  for(let i=0;i<3;i++){
    const d=b[i]-a[i]
    if(abs(d)<1e-9){if(a[i]<s[i]||a[i]>s[i+3])return false;continue}
    const u=(s[i]-a[i])/d,v=(s[i+3]-a[i])/d;t0=max(t0,min(u,v));t1=min(t1,max(u,v));if(t0>=t1)return false
  }
  return true
}
// eye [x,y,z], dir unit view direction, feet {x,y,z}, items, solids. Pure, so that tests can call it.
export function choose(eye,dir,feet,items,solids){
  let best=null,score=1e9
  for(const it of items){
    if(it.when&&!it.when())continue
    if(it.zone){const [x0,z0,x1,z1,y=0]=it.zone;if(feet.x>=x0&&feet.x<=x1&&feet.z>=z0&&feet.z<=z1&&abs(feet.y-y)<1&&score>50){best=it;score=50}continue}
    const v=[it.x-eye[0],it.y-eye[1],it.z-eye[2]],d=hypot(...v);if(d>(it.reach||2)||d<1e-3)continue
    const off=acos(min(1,max(-1,(v[0]*dir[0]+v[1]*dir[1]+v[2]*dir[2])/d)))-atan2(it.r||.28,d);if(off>.14||off>=score)continue
    const k=max(0,1-((it.r||.28)+.08)/d),end=[eye[0]+v[0]*k,eye[1]+v[1]*k,eye[2]+v[2]*k]
    if(solids.some(s=>crosses(eye,end,s)))continue
    best=it;score=off
  }
  return best
}
// How far it is to whatever lies in the centre of the view: walls, things in the way (waist-high unless they say otherwise), floors.
export function ahead(eye,dir,feet,w,far=60){
  let best=far
  const box=(x0,y0,z0,x1,y1,z1)=>{
    let a=0,b=best;const lo=[x0,y0,z0],hi=[x1,y1,z1]
    for(let i=0;i<3;i++){
      if(abs(dir[i])<1e-9){if(eye[i]<lo[i]||eye[i]>hi[i])return;continue}
      const u=(lo[i]-eye[i])/dir[i],v=(hi[i]-eye[i])/dir[i];a=max(a,min(u,v));b=min(b,max(u,v));if(a>=b)return
    }
    if(a>.05)best=a
  }
  for(const s of w.solids)box(...s)
  for(const o of w.obstacles)box(o[0],o[4]??feet,o[1],o[2],o[5]??feet+1.4,o[3])
  const slope=(x0,z0,x1,z1,a,b)=>{
    const k=(b-a)/(z1-z0),t=(a+k*(eye[2]-z0)-eye[1])/(dir[1]-k*dir[2]),x=eye[0]+dir[0]*t,z=eye[2]+dir[2]*t
    if(t>.05&&t<best&&x>=x0&&x<=x1&&z>=z0&&z<=z1)best=t
  }
  if(w.floors.length)for(const f of w.floors)slope(...f);else slope(-1e3,-1e3,1e3,1e3,feet,feet)
  return best
}
export function createUse({camera,ui,mover,world}){
  // A little patience: a press just before the thing is in view, or just after it left it, still counts.
  let best=null,wait=0,seen=null,ago=9,early=0
  const e=[0,0,0],d=[0,0,0]
  return{
    get current(){return best},
    ahead:()=>ahead(e,d,mover.y??mover.floor,world()),
    // frozen: during the crossing nothing can be used.
    update(dt,frozen){
      wait-=dt
      const w=world(),{x,y,z,w:k}=camera.quaternion
      e[0]=camera.position.x;e[1]=camera.position.y;e[2]=camera.position.z;d[0]=-2*(x*z+k*y);d[1]=-2*(y*z-k*x);d[2]=2*(x*x+y*y)-1
      best=frozen?null:choose(e,d,{x:mover.x,z:mover.z,y:mover.y??mover.floor},w.uses,w.solids)
      const l=best&&(typeof best.label==='function'?best.label():best.label);if(!l)best=null
      ui.prompt?.(l||null)
      ago+=dt;early-=dt;if(frozen){seen=null;early=0}else if(best){seen=best;ago=0;if(early>0)this.fire()}
    },
    fire(){
      const it=best||(ago<.2&&seen&&(!seen.when||seen.when())&&(typeof seen.label==='function'?seen.label():seen.label)?seen:null)
      if(!it||wait>0){early=.22;return false}
      wait=.16;early=0;seen=null;it.act();ui.used?.(it);return true
    },
    run(id){const it=world().uses.find(u=>u.id===id);if(it&&(!it.when||it.when()))it.act();return!!it}
  }
}
