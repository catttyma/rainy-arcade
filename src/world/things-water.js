// Standing water: buoyancy, drag and slow eddies for whatever lies in it, and the wave a walker pushes ahead of him.
const G=9.81,P={x:0,y:0,z:0},J={x:0,y:0,z:0}
export function water(ctx,items,level){
  const {shared,physics}=ctx,wet=items.filter(b=>b.k.float)
  physics.force((dt,time)=>{
    const w=shared.walker,wx=w?.vx||0,wz=w?.vz||0,pace=w?Math.hypot(wx,wz):0
    for(const b of wet){
      const r=b.h.rb,p=b.h.pos,dx=w?p.x-w.x:99,dz=w?p.z-w.z:99,d=Math.hypot(dx,dz)
      // Afloat near the walker it never rests; far away it may sleep.
      if(r.isSleeping()){if(b.drift&&d<26||d<1.1&&pace>.3)r.wakeUp();else continue}
      if(p.y>level+.6)continue
      const q=b.h.quat,v=r.linvel(),s=r.angvel(),m=b.k.mass
      // Water moves: a faint eddy that leads back home, and the bow wave.
      let ux=0,uz=0
      if(b.drift){ux=.022*Math.sin(p.z*.7+time*.09+b.i)+.010*Math.sin(time*.31+b.i*2);uz=.022*Math.cos(p.x*.8-time*.07+b.i*1.7)
        const hx=b.x0-p.x,hz=b.z0-p.z,h=Math.hypot(hx,hz);if(h>1.2){const k=.035/h;ux+=hx*k;uz+=hz*k}}
      if(d<1.25&&pace>.05){const k=(1-d/1.25)**2*pace*.95/(d+.05),ahead=Math.max(.35,(dx*wx+dz*wz)/(d*pace+1e-4));ux+=dx*k*ahead+wx*.25*(1-d/1.25);uz+=dz*k*ahead+wz*.25*(1-d/1.25)}
      const n=b.k.float.length,bob=.0035*Math.sin(time*1.05+p.x*1.9+p.z*1.3)+.002*Math.sin(time*1.7+p.z*2.3+b.i)
      for(const [x,y,z,litres,hh] of b.k.float){
        // The point in the world, relative to the origin of the body: v + 2 q x (q x v + w v).
        const a=q.y*z-q.z*y+q.w*x,c=q.z*x-q.x*z+q.w*y,e=q.x*y-q.y*x+q.w*z,X=x+2*(q.y*e-q.z*c),Y=y+2*(q.z*a-q.x*e),Z=z+2*(q.x*c-q.y*a)
        const deep=Math.min(1,Math.max(0,(level+bob-p.y-Y+hh)/(2*hh)));if(deep<=0)continue
        const drag=Math.min(.4,dt*2.6*deep)*Math.min(m/n,litres*1.3),lift=Math.min(.5,dt*7*deep)*Math.min(m/n,litres)
        const px=v.x+s.y*Z-s.z*Y,py=v.y+s.z*X-s.x*Z,pz=v.z+s.x*Y-s.y*X
        J.x=(ux-px)*drag;J.y=litres*G*deep*dt-py*lift;J.z=(uz-pz)*drag;P.x=p.x+X;P.y=p.y+Y;P.z=p.z+Z
        r.applyImpulseAtPoint(J,P,false)
      }
    }
  })
}
